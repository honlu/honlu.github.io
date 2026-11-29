---
title: 端到端语音大模型
date: 2026-11-29
category: Notes
tags: [AI, 语音大模型, Qwen-Omni, Realtime API, Speech-to-Speech, 全双工]
summary: 端到端语音模型：音频直接进音频出的新范式，Qwen-Omni、GPT Realtime API、全双工对话与级联方案的取舍。
next: false
---

# 端到端语音大模型

> 🎯 **这篇解决什么问题**：上一篇的「ASR → LLM → TTS」级联管道能用，但延迟高、韵律丢失（语气、停顿、情绪在转文字时全丢了）。端到端语音模型让音频**直接进、直接出**，是语音交互的下一站。

## 一、为什么级联管道有天花板

```text
级联管道的信息损失：
  用户语音（含语气、情绪、语速、停顿）
    ↓ ASR
  纯文字（"好吧。"）        ← 情绪信息全丢，无奈？敷衍？真诚？
    ↓ LLM
  文字回复
    ↓ TTS
  合成语音（语气靠猜）
```

一个经典例子：「你真行」三个字，ASR 识别出来 LLM 不知道是夸还是讽刺。**语音里的副语言信息（paralinguistics）在级联中被丢弃了**。

另外级联的延迟是叠加的：VAD 600ms + ASR 300ms + LLM 400ms + TTS 300ms ≈ 1.6s，端到端模型可以压到 300ms 级。

## 二、端到端的技术原理

核心思路：**把音频也变成 token，和文本 token 放进同一个模型里训**。

```text
音频 → 音频编码器（Audio Encoder / Audio Tokenizer）
     → 离散的音频 token 序列
     → 与文本 token 拼接进 LLM（统一多模态建模）
     → LLM 直接生成音频 token
     → 声码器（Vocoder）→ 波形
```

两个流派：

| 流派 | 做法 | 代表 |
|------|------|------|
| **离散 token 派** | 音频量化成 codebook token（SoundStream/EnCodec 思路），统一进 LLM | Qwen-Audio/Omni、Moshi |
| **连续特征派** | 音频编码成连续向量，接 projector 对齐到 LLM 空间 | GPT-4o（未公开，业界推测）、Gemini Live |

**训练关键**：需要海量「音频-文本」对齐数据做联合训练，模型同时学会「听懂」和「说」。这也是为什么端到端模型都是大厂先做出来 — 数据和算力门槛比级联高得多。

## 三、Qwen-Omni：开源端到端标杆

阿里 Qwen2.5-Omni（2025）是目前开源阵营最完整的端到端方案：文本、图像、音频、视频输入，文本 + 语音流式输出。

### 3.1 部署体验

```bash
pip install transformers qwen-omni-utils soundfile
```

```python
from transformers import Qwen2_5OmniForConditionalGeneration, Qwen2_5OmniProcessor
from qwen_omni_utils import process_mm_info

model = Qwen2_5OmniForConditionalGeneration.from_pretrained(
    "Qwen/Qwen2.5-Omni-7B", torch_dtype="auto", device_map="auto"
)
processor = Qwen2_5OmniProcessor.from_pretrained("Qwen/Qwen2.5-Omni-7B")

# 音频直接作为输入，模型输出文字 + 语音
conversation = [{
    "role": "user",
    "content": [
        {"type": "audio", "audio": "question.wav"},
    ],
}]

text = processor.apply_chat_template(conversation, add_generation_prompt=True)
audios, images, videos = process_mm_info(conversation, use_audio_in_video=False)
inputs = processor(text=text, audio=audios, images=images, videos=videos,
                   return_tensors="pt").to(model.device)

# return_audio=True：直接生成语音回答（含韵律和情感）
text_ids, audio = model.generate(**inputs, return_audio=True, speaker="Chelsie")
```

### 3.2 能力特点

- **流式语音输出**：边生成边出音频，首音延迟低
- **情感感知**：能识别用户语音中的情绪并做出情感化回应
- **多说话人**：内置 Chelsie（女）、Ethan（男）等音色
- **Thinker-Talker 架构**：Thinker 负责理解生成文本，Talker 负责把文本流式转语音 — 相当于把级联「内化」到了一个模型里，但共享了完整的语义和韵律信息

> ⚠️ 7B 模型本地跑需要 16G+ 显存，实时流式对算力要求高。适合研究和高配服务器，普通个人项目落地级联管道更实际。

## 四、GPT Realtime API：商用全双工体验

OpenAI 的 Realtime API（WebSocket）是目前商用端到端的最成熟产品：

```python
import asyncio
import websockets
import json

async def realtime_chat():
    async with websockets.connect(
        "wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview",
        extra_headers={"Authorization": f"Bearer {API_KEY}"}
    ) as ws:
        # 1. 配置会话：开启服务端 VAD + 自动打断
        await ws.send(json.dumps({
            "type": "session.update",
            "session": {
                "modalities": ["text", "audio"],
                "voice": "alloy",
                "turn_detection": {
                    "type": "server_vad",       # VAD 在服务端做
                    "threshold": 0.5,
                    "silence_duration_ms": 500  # 说完判定
                },
                "input_audio_transcription": {"model": "whisper-1"}  # 附赠转写
            }
        }))

        # 2. 麦克风音频直接 base64 流式推送
        async for chunk in mic_stream():
            await ws.send(json.dumps({
                "type": "input_audio_buffer.append",
                "audio": base64_encode(chunk)
            }))

        # 3. 接收事件流：音频块 / 转写 / 打断通知
        async for message in ws:
            event = json.loads(message)
            if event["type"] == "response.audio.delta":
                play(base64_decode(event["delta"]))   # 边收边播
            elif event["type"] == "input_audio_buffer.speech_started":
                stop_playback()   # 用户打断，停止播放
```

**相比自建级联，它帮你解决了**：
- 服务端 VAD + 自动打断（不用自己写状态机）
- 音频直进直出（无级联延迟叠加）
- Function Calling 集成（工具调用照常支持）
- 全双工：模型说话时也能听，支持自然插话

**代价**：按音频时长计费（价格不低）、数据出境、定制化空间有限。

## 五、其他值得关注的方案

| 方案 | 特点 |
|------|------|
| **Moshi**（Kyutai） | 全开源全双工模型，理论上支持持续对话流，研究价值高 |
| **Gemini Live** | Google 系，多模态 Live API，与安卓生态深度整合 |
| **Step-Audio**（阶跃星辰） | 国产开源端到端，中文语音对话效果不错 |
| **Mini-Omni / LLaMA-Omni** | 学术轻量版，适合学习端到端原理 |

## 六、级联 vs 端到端：2026 年怎么选

| 维度 | 级联管道 | 端到端 |
|------|---------|--------|
| 延迟 | 1-2s | 300-800ms ✅ |
| 情感韵律理解 | 弱 | 强 ✅ |
| 全双工/自然打断 | 要自己实现 | 原生支持 ✅ |
| 私有化部署 | 容易，全开源 ✅ | 可选少、算力要求高 |
| 单环节可控可换 | 强 ✅（ASR/TTS 随意换最佳） | 黑盒 |
| 成本（个人项目） | 可零成本 ✅ | API 贵 / 自部署重 |
| 可调试性 | 每步可查 ✅ | 出错难定位 |

**我的建议**：

1. **学习/个人项目/私有化** → 级联管道（上一篇），零件全开源、每步可控，延迟 1.5s 对多数场景够用
2. **产品级实时对话、预算够** → Realtime API / Gemini Live，体验差距用户能明显感知
3. **研究/二次开发** → Qwen-Omni 开源版，能自己改 Thinker/Talker
4. **混合策略**：日常对话走级联（省钱），检测到复杂情感交互场景切端到端 — 网关路由思路，和第 6 篇 LiteLLM 的 fallback 一脉相承

## 七、趋势判断

端到端是明确的未来方向，但**级联管道不会消失**，原因：
- 企业私有化需求长期存在（数据不出内网）
- 垂直场景要换专用 ASR（医疗术语）/专用音色，端到端不支持这种「换零件」
- 成本敏感的大规模部署，级联的每一环都能独立压成本

和微服务 vs 单体一个道理：**端到端赢体验，级联赢可控**。两个都得会。

## 参考

1. [Qwen2.5-Omni 技术报告与代码](https://github.com/QwenLM/Qwen2.5-Omni)
2. [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime)
3. [Moshi: 全双工语音模型](https://github.com/kyutai-labs/moshi)
4. [Step-Audio](https://github.com/stepfun-ai/Step-Audio)
5. [LLaMA-Omni](https://github.com/ictnlp/LLaMA-Omni)

---

> 🔗 **系列导航**：本篇是「语音链路」系列终章。回顾：[ASR 选型](/notes/ai/asr.html) → [TTS 实战](/notes/ai/tts.html) → [全链路实战](/notes/ai/voice-pipeline.html) → 本篇。第二阶段完结 🎉 下一阶段预告：**多模态模型** — VLM、跨模态对齐，让模型同时看懂世界。
