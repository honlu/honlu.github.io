---
title: 模型量化与推理加速
date: 2026-11-29
category: Notes
tags: [AI, 量化, GGUF, vLLM, Ollama, 推理优化]
summary: 模型推理性能优化：量化原理（INT8/INT4/NF4）、GGUF 格式、vLLM 连续批处理、Ollama 本地部署全攻略。
---

# 模型量化与推理加速

> 🎯 **这篇解决什么问题**：同一个 7B 模型，为什么有人跑起来要 24G 显存、有人 8G 就够？为什么别人的服务一秒出字、你的三秒卡一下？这篇讲清楚**量化**和**推理引擎**这两件省显存、提速度的核心武器。

## 一、量化：用精度换资源

### 1.1 原理一句话

模型参数默认用 FP16/BF16 存储（每个参数 2 字节）。**量化 = 用更少的比特表示每个参数**：

| 精度 | 每参数字节 | 7B 模型权重体积 | 相对质量损失 |
|------|-----------|----------------|-------------|
| FP16 | 2 字节 | ~14 GB | 基准 |
| **INT8** | 1 字节 | ~7 GB | <1%，几乎无感 ✅ |
| **INT4 / NF4** | 0.5 字节 | ~3.5 GB | 1-3%，多数场景可接受 ✅ |
| INT3 及以下 | <0.4 字节 | ~2.6 GB | 明显变傻，慎用 ⚠️ |

**直觉理解**：FP16 能表示 6 万多个数值，INT4 只有 16 个 — 就像把高清照片压成 16 色图片。大模型对参数精度意外地不敏感，所以 4-bit 量化后效果往往还过得去。

### 1.2 量化方案速查

| 方案 | 类型 | 特点 |
|------|------|------|
| **GPTQ** | 训练后量化（GPU） | 老牌方案，4-bit GPU 推理常用 |
| **AWQ** | 训练后量化（GPU） | 保留「重要权重」高精度，小模型上比 GPTQ 稳 |
| **GGUF + llama.cpp** | CPU/混合推理 | 本地部署事实标准，Ollama 底层就是它 |
| **NF4 + bitsandbytes** | 训练/推理通用 | QLoRA 御用，训练场景首选 |
| **FP8** | 新硬件原生支持 | H100/4090 起，质量几乎无损 |

**怎么选**：本地跑 → GGUF；服务器 GPU 推理 → AWQ/GPTQ + vLLM；微调 → NF4（见上篇）。

## 二、GGUF：本地部署的通用格式

GGUF 是 llama.cpp 定义的模型文件格式，**一个文件打包权重 + 分词器 + 元信息**，配合多种量化等级：

```text
Qwen2.5-7B-Instruct-GGUF/
├── qwen2.5-7b-instruct-q2_k.gguf      2.7GB  （极限压缩，质量差）
├── qwen2.5-7b-instruct-q4_k_m.gguf    4.7GB  （甜点位 ✅ 推荐）
├── qwen2.5-7b-instruct-q5_k_m.gguf    5.4GB
├── qwen2.5-7b-instruct-q6_k.gguf      6.6GB
└── qwen2.5-7b-instruct-q8_0.gguf      7.5GB  （接近无损）
```

**命名规则**：`q4_k_m` = 4-bit、k-quants 分组量化算法、m=Medium 混合精度（关键层用更高精度）。

**经验**：`q4_k_m` 是体积/质量的甜点位，预算够就上 `q5_k_m` 或 `q6_k`。

## 三、Ollama：一行命令跑模型

```bash
# 安装后，直接跑（自动下载 GGUF）
ollama run qwen2.5:7b

# 常用管理命令
ollama list                # 已下载的模型
ollama ps                  # 正在运行
ollama rm qwen2.5:7b       # 删除
ollama show qwen2.5:7b     # 查看模型信息
```

### 3.1 API 调用（OpenAI 兼容）

Ollama 默认在 `localhost:11434` 起服务，兼容 OpenAI SDK：

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama"  # 随便填，本地不校验
)

response = client.chat.completions.create(
    model="qwen2.5:7b",
    messages=[{"role": "user", "content": "用一句话解释什么是量化"}],
)
print(response.choices[0].message.content)
```

这意味着你所有基于 OpenAI SDK 的代码，**改两行就能切到本地模型**。

### 3.2 性能调优

```bash
# 环境变量控制
OLLAMA_NUM_GPU=99          # 尽可能多层卸载到 GPU（显存不够就自动部分卸载）
OLLAMA_NUM_PARALLEL=4      # 并发请求数（默认 1）
OLLAMA_MAX_LOADED_MODELS=2 # 同时驻留的模型数
```

**关键认知**：Ollama/llama.cpp 可以「部分卸载」— 显存装不下整个模型时，把一部分层放 GPU、其余放 CPU。速度会慢，但能跑起来。**全 CPU 推理 7B q4 模型大约 5-15 token/s**（取决于 CPU 和内存带宽），勉强可用。

## 四、vLLM：生产级推理引擎

Ollama 适合本地开发和单机小流量，**高并发生产服务用 vLLM**。它的两个杀手锏：

### 4.1 PagedAttention（显存管理革命）

传统推理框架为每个请求预分配一大块连续 KV Cache 显存，浪费严重（就像酒店按「最长可能入住天数」预留房间）。

PagedAttention 借鉴操作系统的**分页内存管理**：把 KV Cache 切成固定大小的 block，按需分配、非连续存储。**显存利用率从 ~40% 提到 ~95%**，同样的卡能塞下 2-4 倍的并发。

### 4.2 Continuous Batching（连续批处理）

传统批处理：等一批请求全部生成完才处理下一批（快的请求陪慢的干等）。

连续批处理：**每生成一个 token 就检查一次**，有请求完成就立刻塞进新请求。吞吐量轻松翻倍。

### 4.3 最小部署示例

```bash
pip install vllm

# 一行命令起 OpenAI 兼容服务
vllm serve Qwen/Qwen2.5-7B-Instruct \
  --quantization awq \              # 用 AWQ 量化版（需对应权重）
  --gpu-memory-utilization 0.85 \   # 显存占用上限
  --max-model-len 8192 \            # 最大上下文
  --port 8000
```

客户端代码和 Ollama 完全一样（都是 OpenAI 兼容），只改 `base_url` 和端口。

### 4.4 推理引擎对比

| 引擎 | 定位 | 吞吐 | 易用性 |
|------|------|------|--------|
| **Ollama** | 本地开发/个人 | 低（单流为主） | ⭐⭐⭐⭐⭐ |
| **llama.cpp** | 边缘设备/CPU | 中 | ⭐⭐⭐⭐ |
| **vLLM** | GPU 服务器高并发 | 高 ✅ | ⭐⭐⭐⭐ |
| **SGLang** | 复杂生成流程（结构化输出、多轮） | 高 | ⭐⭐⭐ |
| **TensorRT-LLM** | NVIDIA 极限优化 | 最高 | ⭐⭐（配置繁琐） |

**推荐路径**：开发用 Ollama → 上线用 vLLM → 极限性能再考虑 TensorRT-LLM。

## 五、显存估算与硬件选型

### 5.1 推理显存公式

```text
总显存 ≈ 模型权重 + KV Cache + 激活值（开销）

模型权重：参数量 × 每参数字节（7B FP16 = 14GB，q4 = 3.5GB）
KV Cache：与「并发数 × 上下文长度」成正比，长上下文高并发时可能超过权重本身！
```

**实用参考**（7B q4 量化，8K 上下文）：
- 单并发：~6GB（GTX 1660 都能跑）
- 4 并发：~10GB（RTX 3060 12G）
- 16 并发：~20GB+（RTX 4090 / A10）

### 5.2 常见硬件能跑什么

| 硬件 | 显存 | 舒适区 |
|------|------|--------|
| Mac M 系列 16G | 统一内存 | 7B q4 流畅，14B q4 可用（Metal 加速） |
| RTX 3060 12G | 12GB | 7B q4 + 小并发 |
| RTX 4090 24G | 24GB | 14B FP16 / 32B q4 / 7B 高并发 |
| A100 80G | 80GB | 70B q4 / 多实例 |

> 💡 **Mac 用户**：统一内存架构对本地推理很友好，M 系列芯片用 Ollama（Metal 后端）跑 7B 体验相当不错。

## 六、延迟优化 checklist

除了量化和换引擎，这些细节也影响体感速度：

1. **首 token 延迟（TTFT）**：主要由 prefill（处理输入）决定。输入越长越慢，控制 context 长度
2. **流式输出**：`stream=True` 让 token 边生成边返回，体感速度翻倍（总耗时没变，但用户立刻看到字）
3. **投机采样（Speculative Decoding）**：用小模型草拟、大模型验证，vLLM 支持，提速 1.5-2 倍
4. **Prefix Caching**：多轮对话的 system prompt 等公共前缀缓存复用，vLLM 开启 `--enable-prefix-caching`
5. **限制 max_tokens**：让模型「想说多少说多少」会拖慢平均响应时间

## 七、常见坑

1. ❌ **量化后模型变傻** → 先确认是不是用了 q2/q3 这种极限压缩；换 q4_k_m 或 q5 再试
2. ❌ **Ollama 跑得慢就怪模型** → `ollama ps` 看 GPU 卸载比例，100% CPU 说明没吃到显卡
3. ❌ **vLLM 启动 OOM** → 降 `--gpu-memory-utilization` 或 `--max-model-len`，KV Cache 是大头
4. ❌ **混用量化格式** → AWQ 权重必须配 `--quantization awq`，GGUF 只能 llama.cpp 系用，不能乱搭
5. ❌ **忽略上下文长度对显存的影响** → 32K 上下文的 KV Cache 可能是 8K 的 4 倍，OOM 常客

## 参考

1. [llama.cpp](https://github.com/ggerganov/llama.cpp) & GGUF 格式
2. [vLLM: PagedAttention 论文 (Kwon et al., 2023)](https://arxiv.org/abs/2309.06180)
3. [AWQ: Activation-aware Weight Quantization](https://arxiv.org/abs/2306.00978)
4. [Ollama 官方文档](https://github.com/ollama/ollama)
5. [SGLang](https://github.com/sgl-project/sglang)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 5 篇，上一篇：[LoRA 微调实战](/notes/ai/lora-finetuning.html)。下一篇预告：**本地 LLM 服务搭建** — 把前面所有零件组装成一个完整的私有 AI 服务。
