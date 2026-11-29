---
title: Transformer 架构精讲
date: 2026-11-29
category: Notes
tags: [AI, Transformer, 注意力机制, 架构, 论文精读]
summary: Transformer 底层原理：注意力机制手推、自注意力计算、位置编码、Encoder-Decoder 与现代 LLM 架构演进。
next: false
---

# Transformer 架构精讲

> 🎯 **这篇解决什么问题**：前面 7 篇都在讲「怎么用 LLM」，这篇回到原点讲「LLM 为什么能工作」。手推一遍注意力计算，搞懂每个模块存在的意义，以后看任何新模型架构都不慌。

## 一、为什么是 Transformer

2017 年《Attention Is All You Need》之前，序列建模靠 RNN/LSTM：

```text
RNN 的致命伤：
1. 必须逐词串行计算（第 t 步依赖第 t-1 步）→ 无法并行，训练慢
2. 长距离信息衰减（第 1 个词的信息传到第 100 个词已经很弱）→ 长文本理解差
```

Transformer 的破局：**抛弃递归，全程注意力**。所有词同时计算、任意两个词直接交互 — 并行度拉满，长距离依赖一步到位。

## 二、注意力机制：一句话本质

**注意力 = 用「查询」去「检索」相关的「内容」，检索方式是软性的加权求和**。

类比查字典：
- 普通字典：关键词精确匹配 → 找到唯一词条（硬检索）
- 注意力：Query 和每个 Key 算「相似度」→ 按相似度对所有 Value 加权平均（软检索）

### 2.1 手推一遍计算

公式：`Attention(Q, K, V) = softmax(QK^T / √d_k) · V`

用 3 个词的例子（假设每个词的向量维度 d=4）：

```text
输入：「我 爱 北京」，每个词一个向量
Q = K = V = [[1,0,1,0],    # 我
             [0,1,0,1],    # 爱
             [1,1,0,0]]    # 北京

第 1 步：算相似度 QK^T（每个词对其他词的关注度）
         [[2, 0, 1],
          [0, 2, 1],
          [1, 1, 2]]
         含义：词1 对自己的相似度是 2，对词2 是 0，对词3 是 1

第 2 步：除以 √d_k = √4 = 2（缩放，防止数值过大导致 softmax 饱和）

第 3 步：softmax 逐行归一化（变成「注意力权重」，每行和为 1）
         [[0.70, 0.09, 0.21],
          [0.09, 0.70, 0.21],
          [0.27, 0.27, 0.46]]

第 4 步：权重 × V（加权求和，得到每个词的新表示）
         「北京」的新向量 = 0.27×我 + 0.27×爱 + 0.46×北京
```

**核心洞察**：经过注意力后，每个词的向量**融合了上下文信息**。「北京」不再只是「北京」，而是「我爱北京」语境下的北京。

**为什么要除以 √d_k**：维度越大，点积结果越大，softmax 会进入梯度接近 0 的饱和区。缩放让训练稳定。

### 2.2 用 PyTorch 实现（30 行）

```python
import torch
import torch.nn.functional as F

def scaled_dot_product_attention(Q, K, V, mask=None):
    d_k = Q.size(-1)
    scores = Q @ K.transpose(-2, -1) / (d_k ** 0.5)  # 相似度 + 缩放

    if mask is not None:
        scores = scores.masked_fill(mask == 0, float('-inf'))  # 因果掩码

    weights = F.softmax(scores, dim=-1)  # 注意力权重
    return weights @ V, weights

# 测试：batch=1, 3 个词, 维度 4
x = torch.tensor([[[1.,0,1,0], [0,1,0,1], [1,1,0,0]]])
output, weights = scaled_dot_product_attention(x, x, x)
print(weights)  # 每个词对其他词的注意力分布
```

## 三、多头注意力：多角度看问题

一组 Q/K/V 只能学一种「关注模式」。**多头（Multi-Head）= 把向量切成 h 份，各自独立做注意力，最后拼接**：

```text
输入向量 (d=512)
   ↓ 切成 8 个头，每个头 64 维
   ├─ 头1：可能学会关注「语法关系」（主谓宾）
   ├─ 头2：可能学会关注「指代关系」（它→前文哪个名词）
   ├─ 头3：可能学会关注「位置关系」（相邻词）
   └─ ...
   ↓ 8 个头输出拼接，过线性层融合
最终表示
```

**工程细节**：Q/K/V 都是输入 x 乘不同的可学习矩阵得到的（`Q = x·W_q`），这让模型可以学到「查询视角」和「内容视角」不同的表示空间。

## 四、位置编码：告诉模型词的顺序

注意力本身**不含顺序信息** —「我爱你」和「你爱我」算出来的注意力权重一样。必须额外注入位置信息。

### 4.1 正弦位置编码（原版）

```text
PE(pos, 2i)   = sin(pos / 10000^(2i/d))
PE(pos, 2i+1) = cos(pos / 10000^(2i/d))
```

不同频率的 sin/cos 组合，让每个位置有独特的「指纹」，且相对位置关系可被线性表示。优点：无需训练、可外推到任意长度。

### 4.2 现代方案：RoPE（旋转位置编码）

Llama、Qwen 等主流模型已全面转向 **RoPE**：把位置信息编码为向量的「旋转角度」，直接作用在 Q/K 上，让注意力分数天然携带相对位置信息。

**你不需要手写 RoPE**，但要知道它的两个工程意义：
- 相对位置编码，长文本外推能力更好
- 配合「位置插值 / NTK 缩放」可以把模型的上下文从 4K 扩展到 128K+（长上下文模型的一个核心技术）

## 五、整体架构：Encoder-Decoder 与 Decoder-only

### 5.1 原版 Transformer（2017，为机器翻译设计）

```text
Encoder（理解原文）：
  输入 → 多头自注意力 → 前馈网络(FFN) → ×N 层
  每层都有：残差连接 + LayerNorm

Decoder（生成译文）：
  已生成的译文 → 带掩码的自注意力（不能偷看未来）
              → 交叉注意力（去查 Encoder 的输出）
              → FFN → ×N 层
```

- **掩码自注意力（Causal Mask）**：生成第 t 个词时，把 t 之后的位置 mask 成 -inf，softmax 后权重为 0 — 保证「不偷看答案」
- **交叉注意力**：Q 来自 Decoder，K/V 来自 Encoder — 生成时「回看」原文

### 5.2 现代 LLM 为什么都是 Decoder-only

GPT 系列、Llama、Qwen 全部只用 Decoder 堆叠，去掉了交叉注意力：

1. **架构简单 = 好 scale**：统一任务形式「预测下一个词」，万亿 token 预训练直接怼
2. **统一理解与生成**：Encoder 的理解能力，Decoder 堆够深也能学会
3. **工程友好**：KV Cache 机制让自回归生成高效（下面讲）

**代表分支**：
- Encoder-only（BERT 系）：擅长理解任务（分类、NER），不能生成
- Encoder-Decoder（T5 系）：seq2seq 任务
- **Decoder-only（GPT/Llama/Qwen）**：当前绝对主流 ✅

## 六、两个容易被忽视但关键的组件

### 6.1 残差连接 + LayerNorm

```text
x = x + Attention(LayerNorm(x))    # Pre-Norm 结构
x = x + FFN(LayerNorm(x))
```

- **残差连接**：让梯度可以「抄近路」回传，百层网络能训练的根本原因
- **LayerNorm**：把每层的数值分布稳住，防训练爆炸。现代模型多用 **RMSNorm**（更简单更快）

### 6.2 FFN（前馈网络）

```text
FFN(x) = W2 · activation(W1 · x)
典型：维度 4096 → 升维到 11008 → 激活(SwiGLU) → 降回 4096
```

**FFN 才是参数大头**（约占 2/3），被认为是模型存储「知识」的地方；注意力层负责「信息路由」。这个分工对理解 MoE（混合专家，把 FFN 换成多个专家 + 路由）很关键 — DeepSeek、Mixtral 的核心创新就在 FFN 侧。

## 七、推理时为什么需要 KV Cache

自回归生成：每生成一个新词，都要把整段序列重新过一遍注意力？那也太浪费了。

**观察**：第 t 步时，前 t-1 个词的 K/V 已经算过且不会变。于是：

```text
无 Cache：生成第 100 个词，要重算前 99 个词的 K/V → O(n²) 浪费
有 Cache：只算新词的 Q，和历史 K/V 做注意力 → 每步 O(n)
```

**代价**：KV Cache 占显存（这就是第 5 篇说的「长上下文高并发时 KV Cache 超过权重」的原因）。

```text
KV Cache 大小 ≈ 2(K和V) × 层数 × 头维度 × 序列长度 × batch × 2字节
```

vLLM 的 PagedAttention、各种量化 KV Cache 方案，都是在优化这块显存。

## 八、从 Transformer 到现代 LLM 的演进清单

| 组件 | 2017 原版 | 2026 主流（Llama/Qwen/DeepSeek） |
|------|----------|--------------------------------|
| 位置编码 | 正弦绝对位置 | **RoPE** 相对旋转 |
| 归一化 | Post-LN + LayerNorm | **Pre-Norm + RMSNorm** |
| 激活函数 | ReLU | **SwiGLU** |
| 注意力 | 标准多头 MHA | **GQA/MQA**（K/V 共享头，省 KV Cache） |
| FFN | 单一 FFN | 部分模型用 **MoE**（多专家路由） |
| 词表 | 3 万左右 | 10 万+（多语言友好） |

**看新模型发布时的套路**：架构都是在上面这张表里做排列组合 + 规模/数据/训练策略的创新。骨架从未变过。

## 九、动手建议

想真正吃透，按这个顺序：

1. ✅ 手推一遍 2.1 的注意力计算（本篇已给数字，拿纸笔算）
2. ✅ 跑通 2.2 的 PyTorch 代码，改改输入看权重变化
3. 精读 Karpathy 的 **nanoGPT**（约 300 行完整 GPT 实现）— 最好的学习材料没有之一
4. 跟着 Karpathy 的视频「Let's build GPT: from scratch, in code」敲一遍

## 参考

1. [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762) — 一切的开始
2. [The Illustrated Transformer (Jay Alammar)](https://jalammar.github.io/illustrated-transformer/) — 最佳图解
3. [nanoGPT (Karpathy)](https://github.com/karpathy/nanoGPT)
4. [RoFormer: RoPE 旋转位置编码](https://arxiv.org/abs/2104.09864)
5. [GQA: Training Generalized Multi-Query Transformer](https://arxiv.org/abs/2305.13245)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 8 篇（终章），上一篇：[LLM 应用评估体系](/notes/ai/llm-evaluation.html)。系列回顾：[RAG](/notes/ai/rag.html) → [Prompt](/notes/ai/prompt-engineering.html) → [Function Calling](/notes/ai/function-calling.html) → [LoRA](/notes/ai/lora-finetuning.html) → [量化推理](/notes/ai/quantization-inference.html) → [服务搭建](/notes/ai/local-llm-service.html) → [评估](/notes/ai/llm-evaluation.html) → 本篇。第一阶段完结 🎉
