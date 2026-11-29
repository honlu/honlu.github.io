---
title: ASR 语音识别选型与实战
date: 2026-09-21
category: Notes
tags: [AI, ASR, 语音识别, FunASR, Whisper, 流式识别]
summary: ASR 语音识别完整指南：技术原理、FunASR/Faster-Whisper/Vosk 选型、离线部署、流式识别与热词优化实战。
next:
  text: TTS 语音合成选型与实战
  link: /notes/ai/tts
prev: false
---

# ASR 语音识别选型与实战

> 🎯 **这篇解决什么问题**：ASR（Automatic Speech Recognition）是语音链路的「耳朵」— 把声音变成文字。这篇讲清楚怎么选方案、怎么部署、怎么提升中文识别准确率，以及流式识别怎么做。

## 一、ASR 技术原理速览

```text
音频波形（16kHz 采样）
  → 特征提取（梅尔频谱 / Fbank：把声音变成「图片」）
  → 声学编码器（Conformer/Transformer：理解语音特征）
  → 解码输出文字
```

**三种主流解码范式**（选型时理解这个有帮助）：

| 范式 | 原理 | 代表 | 特点 |
|------|------|------|------|
| **CTC** | 逐帧输出字符，对齐去重 | 传统方案、Vosk | 快但准确率一般 |
| **Transducer (RNN-T)** | CTC + 语言模型联合 | 流式场景常用 | 适合流式 |
| **Attention Encoder-Decoder** | Transformer  seq2seq，逐字生成 | Whisper、Paraformer ✅ | 准确率最高，当前主流 |

> 💡 不需要自己训练模型，但要知道：**Whisper/Paraformer 这类 Attention 方案识别质量高的原因，是它们自带「语言模型」能力**，能根据上下文纠正同音字（"公式" vs "公事"）。

## 二、选型决策

```text
主要是中文？
├── 是 → FunASR（Paraformer）✅ 首选
│        中文识别率开源最强、阿里出品、自带标点/时间戳/VAD
└── 否（多语言/英文）→ Faster-Whisper ✅ 首选
         多语言通吃、社区生态最好

资源非常有限（树莓派/手机）？
└── Vosk —— 模型 50MB 级别，纯 CPU 实时

不想写代码，要图形界面？
└── Buzz / MacWhisper（都是 Whisper 的 GUI 封装）

要云端 API（不想管部署）？
└── 阿里云一句话识别 / OpenAI Whisper API / 讯飞
```

### 方案对比表

| 方案 | 中文准确率 | 速度 | 流式 | 显存需求 | 特点 |
|------|-----------|------|------|---------|------|
| **FunASR Paraformer-large** | ⭐⭐⭐⭐⭐ | 快 | ✅ streaming 版 | ~2G | 中文首选，功能全家桶 |
| **Faster-Whisper large-v3** | ⭐⭐⭐⭐ | 中（CTranslate2 加速） | 伪流式 | ~3G（int8） | 多语言最强 |
| **Faster-Whisper small** | ⭐⭐⭐ | 很快 | 伪流式 | ~1G | 英文场景性价比 |
| **SenseVoice**（FunASR 系） | ⭐⭐⭐⭐⭐ | 极快 | ❌ | ~1G | 带情感/事件检测，非流式 |
| **Vosk** | ⭐⭐ | 极快 | ✅ | 无（CPU） | 嵌入式专用 |

> 📌 **SenseVoice 值得单独说**：阿里 2024 开源，识别速度比 Whisper-large 快 15 倍，还能输出情感标签（开心/生气）和音频事件（掌声/BGM）。做会议分析、对话情绪感知时很好用，但不支持流式。

## 三、FunASR 实战（中文首选）

### 3.1 安装与最小 Demo

```bash
pip install funasr modelscope
# 中文需要 torchaudio，按 PyTorch 官网装对应版本
```

```python
from funasr import AutoModel

# paraformer-zh：非流式高精度版
model = AutoModel(
    model="paraformer-zh",
    vad_model="fsmn-vad",        # 自动切长音频
    punc_model="ct-punc",        # 自动加标点
)

result = model.generate(input="meeting.wav")
print(result[0]["text"])
# 输出带标点、按 VAD 分段的完整转写
```

### 3.2 流式识别（实时场景）

```python
# paraformer-zh-streaming：边说边出字
model = AutoModel(model="paraformer-zh-streaming")

import soundfile as sf
speech, sr = sf.read("audio.wav")   # 需 16kHz

cache = {}
chunk_size = 9600  # 600ms 一个块
for i in range(0, len(speech), chunk_size):
    chunk = speech[i:i+chunk_size]
    is_final = (i + chunk_size >= len(speech))

    result = model.generate(
        input=chunk,
        cache=cache,              # 跨块缓存上下文
        is_final=is_final,
        chunk_size=[0, 10, 5],    # 流式窗口配置
        encoder_chunk_look_back=4,
        decoder_chunk_look_back=1,
    )
    if result and result[0]["text"]:
        print("流式输出:", result[0]["text"])
```

### 3.3 热词（领域词汇优化）

医疗、法律、公司内部术语识别不准？**热词功能强制提升指定词汇的权重**：

```python
model = AutoModel(model="paraformer-zh")
result = model.generate(
    input="product_demo.wav",
    hotword="通义千问 百炼 灵积 Paraformer"  # 空格分隔
)
# 这些词被正确识别的概率显著提升
```

**适用场景**：产品名、人名、专业术语。**这是中文 ASR 最实用的调优手段**，不用训练就能见效。

## 四、Faster-Whisper 实战（多语言首选）

原版 Whisper 慢，**Faster-Whisper 用 CTranslate2 重写推理，速度快 4 倍、显存减半**，API 不变：

```bash
pip install faster-whisper
```

```python
from faster_whisper import WhisperModel

# large-v3 质量最好；small/base 速度快
# device="cuda", compute_type="int8_float16" 显存减半
model = WhisperModel("large-v3", device="cuda", compute_type="int8_float16")

segments, info = model.transcribe(
    "audio.mp3",
    language="zh",              # 不填自动检测
    beam_size=5,
    vad_filter=True,            # 内置 VAD 过滤静音段，加速且防幻觉
    initial_prompt="以下是中文普通话内容，包含技术术语。"  # 引导模型
)

print(f"检测语言: {info.language}, 置信度: {info.language_probability:.2f}")
for seg in segments:
    print(f"[{seg.start:.1f}s → {seg.end:.1f}s] {seg.text}")
```

**关键参数**：
- `vad_filter=True`：**必开**。Whisper 在长时间静音/纯噪音段会产生幻觉文本（无故输出「谢谢大家」「字幕由...」），VAD 过滤能根治大部分
- `initial_prompt`：可以塞领域词汇做引导（类似热词），也能指定简繁体
- `condition_on_previous_text=False`：长音频时防止「前文错误滚雪球」

## 五、常见坑与优化

| 问题 | 原因与解决 |
|------|-----------|
| 识别结果重复刷屏（"的的的的..."） | 音频采样率不对 → 必须重采样到 **16kHz 单声道** |
| Whisper 输出「感谢大家观看」等幻觉 | 静音段导致 → 开 `vad_filter=True` |
| 中文输出繁体 | Whisper 训练数据问题 → `initial_prompt="以下是简体中文"` |
| 长音频内存爆炸 | 没分段 → FunASR 用 `vad_model` 自动切；Whisper 用 vad_filter |
| 实时场景延迟高 | 用了离线模型 → 换 paraformer-streaming，或分段伪流式 |
| 数字/英文混杂识别差 | 中英文混合是开源 ASR 通病 → 热词引导 + 后处理规则修正 |

## 六、选型速查（按场景）

```text
会议记录（离线长音频）  → FunASR paraformer-zh + VAD + 标点
实时语音助手           → paraformer-zh-streaming（详见语音流水线篇）
多语言播客转写         → Faster-Whisper large-v3
情感分析 + 转写        → SenseVoice
嵌入式设备             → Vosk
快速验证不想部署       → 云端 API
```

## 参考

1. [FunASR GitHub 仓库](https://github.com/modelscope/FunASR)
2. [Faster-Whisper](https://github.com/SYSTRAN/faster-whisper)
3. [SenseVoice](https://github.com/FunAudioLLM/SenseVoice)
4. [Whisper 原始论文 (OpenAI, 2022)](https://arxiv.org/abs/2212.04356)
5. [Vosk 离线识别](https://alphacephei.com/vosk/)

---

> 🔗 **系列导航**：本篇是「语音链路」系列第 1 篇。下一篇：[TTS 语音合成选型与实战](/notes/ai/tts.html) — 给语音助手装上「嘴」。
