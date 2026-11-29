---
title: 多模态模型与 VLM 入门
date: 2026-11-29
category: Notes
tags: [AI, 多模态, VLM, CLIP, 跨模态对齐]
summary: 视觉语言模型入门：视觉编码器、文本编码器、跨模态对齐、VLM 推理数据流，以及 CLIP 与 LLaVA 的架构差异。
---

# 多模态模型与 VLM 入门

> 🎯 **这篇解决什么问题**：文本 LLM 只能读文字，多模态模型则把图片、音频、视频也变成模型可处理的输入。这篇先搞清楚 VLM（Vision-Language Model）的核心数据流：图像怎样变成 token，又如何和文本一起进入语言模型。

## 一、多模态模型到底是什么

多模态不是简单地把「图像模型 + 文本模型」放在一起，而是让不同模态的信息进入**可共同计算、相互对齐的表示空间**。

```text
文本：我 → 爱 → 北京
图像：视觉 patch / region → 视觉特征
音频：帧 / 频谱 patch → 音频特征
视频：多帧图像 + 时间信息 → 时空特征

编码后经过投影或对齐模块，进入统一的序列模型。
```

典型任务包括：

- **图文检索**：用「一只在草地上的狗」搜索图片
- **图像描述**：给图片生成自然语言说明
- **视觉问答（VQA）**：「图中有几个人？」
- **文档理解**：识别表格、票据、截图和 PDF 版面
- **视觉推理与工具调用**：根据截图定位问题或操作界面

## 二、CLIP：先把图文对齐

CLIP（Contrastive Language–Image Pre-training）是理解多模态的重要起点。它的核心目标不是直接生成文字，而是让**匹配的图片和文本在向量空间中更接近**。

### 2.1 双塔结构

```text
图片 → Image Encoder → 图片向量 ┐
                               ├─ 相似度计算
文本 → Text Encoder  → 文本向量 ┘

训练目标：
  匹配的图文对 → 相似度高
  不匹配的图文对 → 相似度低
```

一个 batch 中有 N 对图文，正确配对是 N 个正样本，其余组合可视为负样本。通过对比学习，模型学到「哪些文字和图片表达的是同一件事」。

### 2.2 CLIP 能做什么、不能做什么

| 能做 | 不适合直接做 |
|------|-------------|
| 图文检索 | 长篇图像描述 |
| 图片分类（把类别写成 Prompt） | 复杂多轮视觉问答 |
| 相似图片搜索 | 精确数字推理与复杂文档生成 |

CLIP 的局限也正是 VLM 的下一步：**把「对齐后的视觉信息」接入能生成语言的 LLM**。

## 三、VLM 的典型架构

主流 VLM 大多可以拆成三个部分：

```text
图片
 ↓
视觉编码器（ViT / SigLIP 等）
 ↓ 得到视觉特征
投影层 / Adapter / Q-Former
 ↓ 映射到语言模型的表示空间
视觉 token + 文本 token
 ↓
LLM（自回归生成答案）
```

### 3.1 视觉编码器

图片通常先被切分成固定大小的 patch，再由 Vision Transformer 编码。

```text
224×224 图片，patch=14×14
→ 16×16 = 256 个 patch
→ 每个 patch 变成一个视觉向量
```

实际模型可能使用不同分辨率、动态切图或额外视觉 token；不要简单认为所有 VLM 都只输出 256 个 token。

### 3.2 投影与对齐模块

视觉编码器和 LLM 的维度、表示分布不同，因此需要中间层做转换：

- **线性投影 / MLP**：结构简单，LLaVA 系列采用这种直观路线
- **Q-Former**：用固定数量的 query 从视觉特征中抽取信息，BLIP-2 的代表方案
- **Perceiver Resampler**：把大量视觉特征压缩为较少数量的 latent token

### 3.3 文本与视觉如何拼接

概念上可理解为：

```text
用户文本 token：  请描述这张图片：
视觉 token：      [img_1][img_2]...[img_N]
                 ↓
LLM 输入序列：    [文本前缀][视觉 token][问题文本]
                 ↓
输出：            自回归生成回答
```

不同实现会在 embedding 层融合、使用特殊占位符，或通过 cross-attention 接入视觉信息。**不要把「图片变成 token」理解成把图片转成一句文字描述**；它是可学习的连续向量，不是天然可读的文本。

## 四、从预训练到指令微调

VLM 通常需要多阶段训练：

1. **视觉预训练**：视觉编码器先从大量图片或图文对中学习。
2. **跨模态对齐**：让投影层学会把视觉信息映射到 LLM 可理解的空间。
3. **视觉指令微调**：使用「图片 + 指令 + 答案」训练问答、描述、OCR 等能力。
4. **偏好优化或强化学习（可选）**：进一步改善回答质量、减少幻觉、增强任务遵循。

**为什么数据质量重要**：如果训练答案经常凭空补全图片不存在的内容，模型就会学到视觉幻觉，而不是只学会「描述」。

## 五、最小可运行 Demo：Qwen2.5-VL 图文问答

下面示例使用 Hugging Face Transformers，模型首次下载较大，且需要合适的 GPU/内存；它不是 CPU 上即时出结果的小 Demo。

```python
import torch
from transformers import Qwen2_5_VLForConditionalGeneration, AutoProcessor
from qwen_vl_utils import process_vision_info

model_id = "Qwen/Qwen2.5-VL-7B-Instruct"
model = Qwen2_5_VLForConditionalGeneration.from_pretrained(
    model_id,
    torch_dtype=torch.bfloat16,
    device_map="auto",
)
processor = AutoProcessor.from_pretrained(model_id)

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": "demo.jpg"},
        {"type": "text", "text": "请描述图片中的主要内容，并说明你能看到的文字。"},
    ],
}]

text = processor.apply_chat_template(
    messages, tokenize=False, add_generation_prompt=True
)
images, videos = process_vision_info(messages)
inputs = processor(
    text=[text], images=images, videos=videos,
    padding=True, return_tensors="pt",
).to(model.device)

with torch.inference_mode():
    generated = model.generate(**inputs, max_new_tokens=256)

# 只解码新生成的 token，避免把输入 Prompt 一起打印出来。
new_tokens = generated[:, inputs.input_ids.shape[1]:]
print(processor.batch_decode(new_tokens, skip_special_tokens=True)[0])
```

> ⚠️ 模型加载工具函数与参数可能随版本调整，实际运行以所选 Qwen-VL 模型卡说明为准。视觉模型不要只看参数量，还要考虑图片分辨率带来的额外显存与计算开销。

## 六、VLM 的关键能力边界

### 6.1 OCR 不等于文档理解

模型能读出文字，不代表它理解了表格结构、字段关系和业务含义。票据识别、财报问答需要额外处理版面与结构。

### 6.2 看得清不等于看得准

低分辨率、模糊截图、小字号、密集表格会显著影响识别。工程上常需要裁剪、放大、分块和多轮确认。

### 6.3 视觉幻觉

VLM 可能把「常见场景」当作图片中真实存在的内容。例如图片里只有一个人，模型却按场景习惯补出「人群」。应要求模型引用可见区域、给出不确定提示，并设计人工抽查。

### 6.4 长图与视频的 token 成本

图片越大、帧数越多，视觉 token 越多，计算与上下文成本越高。视频理解通常需要抽帧、分段、摘要或事件定位，不能简单把整段视频全部塞入模型。

## 七、怎么选模型和方案

```text
快速验证 / 通用图像问答
  → 云端多模态 API

中文 OCR、票据与文档理解、私有化
  → Qwen-VL 系列等支持中文的开源模型

研究视觉对齐与训练流程
  → LLaVA / BLIP-2 / CLIP 等开源架构

生产级文档处理
  → OCR/版面分析 + VLM 复核 + 结构化校验
  不建议只依赖一次端到端生成
```

## 参考

1. [Learning Transferable Visual Models From Natural Language Supervision（CLIP）](https://arxiv.org/abs/2103.00020)
2. [BLIP-2: Bootstrapping Language-Image Pre-training](https://arxiv.org/abs/2301.12597)
3. [Visual Instruction Tuning（LLaVA）](https://arxiv.org/abs/2304.08485)
4. [Qwen2.5-VL 模型与代码](https://github.com/QwenLM/Qwen2.5-VL)
5. [SigLIP: Sigmoid Loss for Language Image Pre-Training](https://arxiv.org/abs/2303.15343)

---

> 🔗 **系列导航**：本篇是「多模态模型」系列第 1 篇。下一篇：**主流多模态模型选型与实战** — Qwen-VL、LLaVA 与云端 API 的图像理解、OCR 和文档处理。
