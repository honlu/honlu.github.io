---
title: TTS 语音合成选型与实战
date: 2026-11-29
category: Notes
tags: [AI, TTS, 语音合成, CosyVoice, Fish-Speech, 声音克隆]
summary: TTS 语音合成完整选型：Edge-TTS 云端免费方案、CosyVoice/Fish-Speech 开源自部署、声音克隆与流式合成实战。
---

# TTS 语音合成选型与实战

> 🎯 **这篇解决什么问题**：有了 ASR（耳朵）和 LLM（大脑），语音助手还差一张「嘴」。这篇讲 TTS（Text-to-Speech）怎么选、怎么部署、怎么克隆声音，以及流式合成怎么把延迟压下去。

## 一、TTS 技术路线速览

```text
传统拼接合成（已淘汰）
  → 参数合成（Tacotron + WaveNet，2017-2020）
  → 端到端神经网络（VITS，2021-2023）
  → LLM 化 TTS（2023 至今）✅ 主流
     文本 → LLM 生成「音频 token」→ 声码器还原波形
     代表：CosyVoice、Fish-Speech、GPT-SoVITS、XTTS
```

**为什么 LLM 化是趋势**：把语音也变成 token 序列后，TTS 模型继承了 LLM 的「上下文理解」— 自动处理多音字、语气停顿、情感起伏，合成的声音自然度大幅提升，而且**几秒参考音频就能克隆音色**（zero-shot voice cloning）。

## 二、选型决策树

```text
不想部署、快速出活？
├── 中文 + 免费 → Edge-TTS（微软 edge 朗读接口，质量超预期）✅
└── 商用高质量 → 火山引擎 / Azure / OpenAI TTS API

要私有化部署？
├── 中文为主、要情感控制 → CosyVoice 2（阿里）✅ 首选
├── 多语言、社区活跃 → Fish-Speech ✅
├── 重点玩声音克隆（少样本）→ GPT-SoVITS ✅
└── 树莓派/嵌入式 → Piper（轻量，质量一般）

要实时语音对话（低延迟）？
└── 选支持流式输出的：CosyVoice 2 / Fish-Speech，配合流式声码器
```

## 三、方案对比表

| 方案 | 部署 | 中文质量 | 声音克隆 | 流式 | 资源需求 |
|------|------|---------|---------|------|---------|
| **Edge-TTS** | 无需部署 | ⭐⭐⭐⭐ | ❌ | ✅ | 零 |
| **CosyVoice 2** | 自部署 | ⭐⭐⭐⭐⭐ | ✅ 3s 样本 | ✅ | ~4G 显存 |
| **Fish-Speech** | 自部署 | ⭐⭐⭐⭐ | ✅ 10s 样本 | ✅ | ~4-6G 显存 |
| **GPT-SoVITS** | 自部署 | ⭐⭐⭐⭐ | ✅ 5s 样本，微调更强 | 部分 | ~4G 显存 |
| **OpenAI TTS** | API | ⭐⭐⭐⭐ | ❌ | ✅ | 按量付费 |
| **Piper** | 自部署 | ⭐⭐ | ❌ | ✅ | CPU 可跑 |

> 💡 **个人项目性价比之王是 Edge-TTS**：免费、无需 GPU、中文音色（晓晓、云希）质量吊打很多自部署方案。缺点是要联网、不能克隆声音、稳定性取决于微软接口政策。

## 四、Edge-TTS：5 分钟跑通

```bash
pip install edge-tts
```

```python
import asyncio
import edge_tts

async def main():
    # 中文常用音色：
    # zh-CN-XiaoxiaoNeural（女声·温暖）
    # zh-CN-YunxiNeural（男声·青年）
    # zh-CN-XiaoyiNeural（女声·活泼）
    tts = edge_tts.Communicate(
        text="你好，我是你的语音助手，今天想聊点什么？",
        voice="zh-CN-XiaoxiaoNeural",
        rate="+0%",      # 语速
        pitch="+0Hz",    # 音调
    )
    await tts.save("hello.mp3")

asyncio.run(main())
```

**流式版本**（边合成边写文件，配合播放器实现边合成边播）：

```python
async def stream_tts(text: str):
    tts = edge_tts.Communicate(text, "zh-CN-XiaoxiaoNeural")
    with open("output.mp3", "wb") as f:
        async for chunk in tts.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])   # 拿到一块就能播一块
```

## 五、CosyVoice 2：开源自部署首选

阿里 2024 底开源，2025 年迭代到 CosyVoice 2，中文自然度和情感表达在开源里属于第一梯队。

### 5.1 部署

```bash
git clone https://github.com/FunAudioLLM/CosyVoice.git
cd CosyVoice
pip install -r requirements.txt

# 下载模型（ModelScope）
from modelscope import snapshot_download
snapshot_download('iic/CosyVoice2-0.5B', local_dir='pretrained_models/CosyVoice2-0.5B')
```

### 5.2 基本合成 + 声音克隆

```python
from cosyvoice.cli.cosyvoice import CosyVoice2
from cosyvoice.utils.file_utils import load_wav
import torchaudio

model = CosyVoice2('pretrained_models/CosyVoice2-0.5B')

# 方式 1：预置音色
for out in model.inference_sft('你好，欢迎使用语音合成', '中文女'):
    torchaudio.save('sft.wav', out['tts_speech'], 22050)

# 方式 2：zero-shot 声音克隆（3 秒参考音频）
ref_audio = load_wav('reference.wav', 16000)  # 你的声音样本
for out in model.inference_zero_shot(
    '这段文字会用参考音频的音色读出来',
    '参考音频里说的内容',   # 参考音频的转写文本
    ref_audio
):
    torchaudio.save('clone.wav', out['tts_speech'], 22050)

# 方式 3：指令控制（情感/方言）
for out in model.inference_instruct2(
    '今天真的太过分了！',
    '用生气的语气说',     # 自然语言控制情感
    ref_audio
):
    torchaudio.save('angry.wav', out['tts_speech'], 22050)
```

### 5.3 流式合成（实时对话关键）

```python
for out in model.inference_zero_shot(
    text, ref_text, ref_audio, stream=True   # 开启流式
):
    # 每个 out 是一小段音频，立刻送播放器/websocket
    play_chunk(out['tts_speech'])
```

> ⚠️ **克隆合规提醒**：声音克隆只能用于自己的声音或获得明确授权的声音。未经授权克隆他人声音做语音内容，在国内可能违反《生成式 AI 服务管理暂行办法》，别踩线。

## 六、声音克隆实战建议

想克隆出高质量音色，参考音频的质量决定一切：

| 要求 | 标准 |
|------|------|
| 时长 | 3-10 秒（zero-shot），微调则 1-5 分钟 |
| 环境 | 安静、无混响、无背景音乐 |
| 内容 | 语速平稳、发音清晰的陈述句 |
| 设备 | 手机录音够用，别用通话录音（8kHz 音质太烂） |

**常见翻车**：参考音频有情绪（大笑/耳语），克隆出来所有文本都带那个情绪。想要多情感，用 CosyVoice 的 instruct 模式单独控制。

## 七、TTS 服务化

自部署后暴露 API 给全链路用：

```python
# FastAPI 简易封装（流式）
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

@app.get("/tts")
async def tts(text: str):
    def generate():
        for out in model.inference_sft(text, '中文女', stream=True):
            yield out['tts_speech'].numpy().tobytes()
    return StreamingResponse(generate(), media_type="audio/raw")
```

生产注意：
- **GPU 推理串行化**：TTS 模型通常不是线程安全的，加队列串行处理或做模型实例池
- **文本预处理**：数字、英文缩写、标点要先归一化（"2026年" 读作 "二零二六年" 还是 "二零二六 年"？CosyVoice 内置了前端处理，自研 Pipeline 要注意）
- **长文本切句**：按句号/逗号切分逐句合成，边合边播 — 这是降低首音延迟最有效的手段

## 八、延迟优化（为下一篇全链路铺垫）

语音对话的体感延迟 = ASR 延迟 + LLM 首 token + TTS 首音。TTS 侧能优化的：

1. **流式输入 + 流式输出**：LLM 出一个句子就送 TTS，别等整段回复完
2. **首句短一点**：Prompt 里让 LLM 第一句尽量简短（"好的" / "让我想想"），用户更快听到回应
3. **声码器加速**：CosyVoice 2 的流式声码器、或换用更快的 hifigan
4. **音频格式**：WebSocket 传 PCM/Opus，别传 WAV 大文件

## 参考

1. [CosyVoice 2 论文与代码](https://github.com/FunAudioLLM/CosyVoice)
2. [Fish-Speech](https://github.com/fishaudio/fish-speech)
3. [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS)
4. [edge-tts Python 库](https://github.com/rany2/edge-tts)
5. [Piper TTS](https://github.com/rhasspy/piper)

---

> 🔗 **系列导航**：本篇是「语音链路」系列第 2 篇（第 1 篇为 [ASR 语音识别选型](/notes/ai/asr.html)）。下一篇：**语音交互流水线实战** — 把 ASR + LLM + TTS 拼成一个能对话的语音助手，VAD、打断、流式全搞定。
