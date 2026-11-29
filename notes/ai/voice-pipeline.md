---
title: 语音交互流水线实战
date: 2026-11-29
category: Notes
tags: [AI, 语音助手, VAD, 流式处理, ASR, TTS, 全双工]
summary: ASR → LLM → TTS 完整语音对话系统实战：VAD 端点检测、流式管道、打断机制、延迟优化，搭建可实时对话的语音助手。
---

# 语音交互流水线实战

> 🎯 **这篇解决什么问题**：ASR、LLM、TTS 单个都会用了，但拼成一个「像人一样对话」的语音助手是另一回事 — 怎么判断用户说完了？怎么边说边识别？用户打断怎么办？这篇把全链路的工程细节讲透。

## 一、整体架构

```text
┌──────────────────────────────────────────────────┐
│ 麦克风音频流                                       │
│   ↓                                               │
│ VAD（语音活动检测）── 判断「开始说话 / 说完了」      │
│   ↓                                               │
│ 流式 ASR ── 边听边出字（FunASR streaming）         │
│   ↓ 识别出完整句子                                  │
│ LLM（流式生成）── 边想边出 token                   │
│   ↓ 按句切分                                       │
│ 流式 TTS ── 出一句合成一句                          │
│   ↓                                               │
│ 播放器（边下边播）→ 扬声器                          │
└──────────────────────────────────────────────────┘

打断机制：播放期间持续检测 VAD，用户开口 → 停止播放 + 中断 LLM
```

**核心原则：全链路流式**。任何一个环节「等全部完成再传下一步」，延迟就会叠加到无法接受。

## 二、VAD：对话的节奏大师

VAD（Voice Activity Detection）负责两件事：**什么时候开始听、什么时候算说完**。它是语音助手「跟不跟得上节奏」的关键。

### 2.1 选型

| 方案 | 特点 |
|------|------|
| **Silero VAD** | 主流首选 ✅ 轻量（2MB 模型）、CPU 实时、准确率高 |
| **FunASR 内置 FSMN-VAD** | 中文场景好，和 FunASR 无缝配合 |
| WebRTC VAD | 老牌，基于信号特征非深度学习，噪声环境较差 |

### 2.2 Silero VAD 使用

```python
import torch
import numpy as np

vad_model, utils = torch.hub.load('snakers4/silero-vad', 'silero_vad')
(get_speech_timestamps, _, _, _, _) = utils

# 音频要求：16kHz 单声道 float32
def is_speech(audio_chunk: np.ndarray) -> bool:
    """输入 30ms 音频块，返回是否人声"""
    tensor = torch.from_numpy(audio_chunk)
    prob = vad_model(tensor, 16000).item()
    return prob > 0.5
```

### 2.3 端点检测的状态机（最重要的一段逻辑）

VAD 原始输出只是「这 30ms 有没有人声」，要变成对话逻辑需要状态机：

```python
class EndpointDetector:
    def __init__(self):
        self.speech_frames = 0
        self.silence_frames = 0
        self.in_speech = False

    def process(self, chunk_is_speech: bool) -> str:
        """返回事件：speech_start / speech_end / ongoing"""
        if chunk_is_speech:
            self.speech_frames += 1
            self.silence_frames = 0
            # 连续 3 帧（90ms）人声才判定开始说话（防抖）
            if not self.in_speech and self.speech_frames >= 3:
                self.in_speech = True
                return "speech_start"
        else:
            self.silence_frames += 1
            self.speech_frames = 0
            # 连续 500-800ms 静音判定「说完了」
            if self.in_speech and self.silence_frames >= 20:  # 20×30ms=600ms
                self.in_speech = False
                return "speech_end"
        return "ongoing"
```

**参数权衡**：
- 静音阈值太短（300ms）：用户思考停顿会被误判为「说完」，助手抢话
- 太长（1500ms）：用户说完要等 1.5 秒助手才开始处理，反应迟钝
- **600-800ms 是常用甜点位**，电话场景可以更长

## 三、流式 ASR：边听边识别

离线 ASR（说完再整段识别）会引入「说完 → 等识别」的额外延迟。流式 ASR 在说话过程中就出字：

```python
# FunASR 流式（Paraformer-streaming）
from funasr import AutoModel

model = AutoModel(model="paraformer-zh-streaming")

# 每收到 600ms 音频喂一次
cache = {}
for audio_chunk in microphone_stream():
    result = model.generate(
        input=audio_chunk,
        cache=cache,           # 缓存上下文，流式关键
        is_final=False,
        chunk_size=[0, 10, 5], # 流式配置：实时块 + 回溯块
        encoder_chunk_look_back=4,
        decoder_chunk_look_back=1,
    )
    if result[0]['text']:
        print("部分识别:", result[0]['text'])  # 会随更多音频修正
```

**实用策略**：流式结果用于「提前展示字幕」，VAD 判定 speech_end 后再用离线模型（paraformer-large）对完整音频做一次**精修识别**，把精修结果送 LLM。流式管速度、离线管准确率。

## 四、LLM 环节：流式 + 按句切分

```python
from openai import OpenAI
import re

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")

def stream_llm_sentences(user_text: str):
    """流式调 LLM，按完整句子 yield（给 TTS 用）"""
    stream = client.chat.completions.create(
        model="qwen2.5:7b",
        messages=[
            {"role": "system", "content":
             "你是语音助手。回答口语化、简短，第一句尽量短（不超过15字）。"
             "不要用 markdown、列表、表情符号——这些没法读出来。"},
            {"role": "user", "content": user_text}
        ],
        stream=True,
    )

    buffer = ""
    for chunk in stream:
        token = chunk.choices[0].delta.content or ""
        buffer += token
        # 遇到句末标点且长度够，就切一句送 TTS
        if re.search(r'[。！？；\n]', buffer) and len(buffer) >= 8:
            sentence, buffer = split_first_sentence(buffer)
            yield sentence
    if buffer.strip():
        yield buffer.strip()
```

**语音场景的 Prompt 要点**（和文字聊天很不一样）：
- 回答要**短**：用户听 30 秒语音会烦，阅读 30 秒文字不会
- **第一句短**：让 TTS 尽快出声，掩盖后续处理时间
- 禁止 markdown/列表/链接：TTS 会读出「星号星号」这种灾难
- 数字口语化：「2026」要读「二零二六」还是「两千零二十六」视场景，必要时让 LLM 直接输出读法

## 五、TTS 与播放：边合成边播

接上一篇的流式 TTS，播放端关键是**音频队列 + 可中断**：

```python
import queue
import threading
import sounddevice as sd

class AudioPlayer:
    def __init__(self):
        self.queue = queue.Queue()
        self.interrupt = threading.Event()   # 打断信号
        threading.Thread(target=self._play_loop, daemon=True).start()

    def add(self, pcm_chunk: bytes):
        self.queue.put(pcm_chunk)

    def stop(self):
        """用户打断：清空队列 + 停止当前播放"""
        self.interrupt.set()
        with self.queue.mutex:
            self.queue.queue.clear()

    def _play_loop(self):
        while True:
            chunk = self.queue.get()
            if self.interrupt.is_set():
                self.interrupt.clear()
                continue
            play_pcm(chunk)  # 实际播放，分成小块以便及时响应打断
```

**为什么用队列**：TTS 合成速度和播放速度不一致（通常合成快），队列做缓冲，播放端匀速消费，听感平滑不卡顿。

## 六、打断机制：从「对讲机」到「对话」

没有打断的语音助手是对讲机 — 它说话时你只能干等。实现打断：

```python
async def conversation_loop():
    while True:
        # 监听状态：即使在播放 TTS，VAD 也在跑
        event = vad_detector.process(get_mic_chunk())

        if event == "speech_start" and player.is_playing():
            # 用户打断！
            player.stop()              # 1. 停止播放
            llm_abort.set()            # 2. 中断 LLM 流
            tts_queue.clear()          # 3. 清空待合成文本
            # 4. 新的语音进入 ASR，开启新一轮

        if event == "speech_end":
            text = asr_finalize()
            asyncio.create_task(respond(text))  # 异步处理，不阻塞监听
```

**工程细节**：
- **回声消除（AEC）**：扬声器播放的助手声音会被麦克风收进去，造成「自己打断自己」。需要 AEC（WebRTC AEC / speexdsp），或者播放时把 VAD 阈值调高 + 做参考信号对消。这是实际项目里最大的坑之一
- **误打断**：环境噪音（咳嗽、关门声）触发打断很烦人，可以要求「打断必须持续 300ms 以上人声」
- **打断后的上下文**：把「助手没说完的话」也记入对话历史（标记为被截断），不然 LLM 会失忆

## 七、延迟预算与优化清单

人类对话的自然响应间隔约 200-500ms。语音助手做到 **1 秒内出声**体验就不错，分解一下：

| 环节 | 目标延迟 | 优化手段 |
|------|---------|---------|
| VAD 判说完 | 600ms | 阈值权衡（见 2.3） |
| ASR 精修 | 200-400ms | 流式期间已预识别，精修很快 |
| LLM 首句 | 200-500ms | 小模型/量化/流式/首句短 |
| TTS 首音 | 200-400ms | 流式合成、短首句、声码器加速 |
| **合计** | **~1.2-2s** | 优化好可进 1s |

**进一步压缩的招数**：
1. **预测性响应**：ASR 流式识别到「今天天气怎么…」就可以提前检索天气数据，不等说完
2. **填充语**：识别完成后立刻播「嗯」「好的」（预合成音频），为 LLM 争取时间
3. **双工架构**：ASR/LLM/TTS 常驻三个进程，管道通信，避免反复初始化

## 八、最小项目结构

```text
voice-assistant/
├── vad.py            # VAD + 端点检测状态机
├── asr_stream.py     # 流式 ASR + 精修
├── llm_client.py     # 流式 LLM + 按句切分
├── tts_client.py     # 流式 TTS
├── player.py         # 音频队列播放器（可打断）
├── main.py           # 主循环 + 打断逻辑
└── requirements.txt
```

**现成框架**：不想从零搭，可以看 [LiveKit Agents](https://github.com/livekit/agents)（Python，把 VAD/ASR/LLM/TTS/打断都封装好了，插件化）或 [Pipecat](https://github.com/pipecat-ai/pipecat)。自己写一遍再上用框架，理解会深很多。

## 九、端到端方案：未来的另一条路

GPT-4o Realtime、Qwen-Omni 这类**端到端语音模型**（音频进、音频出，中间不转文字）正在改变格局：

| 对比 | 级联管道（本篇） | 端到端 |
|------|----------------|--------|
| 延迟 | 1-2s | 可低至 300ms |
| 可控性 | 每环节可调 ✅ | 黑盒 |
| 成本 | 可全本地免费 ✅ | API 贵/模型大 |
| 情感韵律 | 弱 | 强（语调自然）✅ |
| 隐私 | 全私有 ✅ | 看部署方式 |

**当前建议**：私有化和可控场景用级联管道；追求极致对话体验且能接受 API 的场景用端到端。两条路 2026 年都在快速演进，级联管道的基础知识（VAD、流式、打断）在端到端时代依然是底层必修课。

## 参考

1. [Silero VAD](https://github.com/snakers4/silero-vad)
2. [FunASR 流式识别](https://github.com/modelscope/FunASR)
3. [LiveKit Agents](https://github.com/livekit/agents)
4. [Pipecat](https://github.com/pipecat-ai/pipecat)
5. [WebRTC AEC 回声消除](https://webrtc.org/)

---

> 🔗 **系列导航**：本篇是「语音链路」系列第 3 篇，前两篇：[ASR 选型](/notes/ai/asr.html)、[TTS 实战](/notes/ai/tts.html)。下一篇（阶段终章）：**端到端语音大模型** — Qwen-Omni、Realtime API，语音交互的下一站。
