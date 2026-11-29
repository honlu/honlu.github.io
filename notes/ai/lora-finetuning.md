---
title: LoRA 微调实战
date: 2026-11-29
category: Notes
tags: [AI, LoRA, 微调, QLoRA, PEFT]
summary: LoRA 微调完整实战：原理图解、数据准备、训练参数、QLoRA 显存优化、权重合并与部署。
---

# LoRA 微调实战

> 🎯 **这篇解决什么问题**：当 Prompt 写到极致、RAG 也接了，模型还是不懂你的「行话」、输出风格不对、领域知识总出错 — 这时候该动模型本身了。LoRA 让你用**一张消费级显卡**就能微调开源大模型。

## 一、先想清楚：你真的需要微调吗

微调不是万能药，先过一遍决策树：

```text
模型不懂私有知识（公司文档、内部数据）？
└── 用 RAG，别微调 —— 微调灌输知识效率低、易幻觉

模型输出格式/风格不对（不会写你的行业报告腔）？
└── 微调有效 ✅ —— 这是微调最擅长的「对齐风格」

特定任务准确率低（医疗实体抽取、代码补全）？
└── 微调有效 ✅ —— 垂直任务专项优化

只是想让它「更聪明」？
└── 换更大的模型，微调救不了推理能力
```

**一句话总结**：RAG 给模型「知识」，微调给模型「习惯」。知识靠检索，习惯靠训练。

## 二、LoRA 原理：不动主模型，只训练「补丁」

全量微调一个 7B 模型，需要更新全部 70 亿参数，显存轻松破 100GB。LoRA（Low-Rank Adaptation）的思路非常巧妙：

```text
原始权重矩阵 W（冻结不动）：     d × d，比如 4096 × 4096

LoRA 不直接改 W，而是学一个「低秩修正量」：
  W' = W + ΔW = W + B·A

  B: d × r   （4096 × 16）
  A: r × d   （16 × 4096）

  r 通常取 8~64，远小于 d
```

**直观理解**：把权重的变化量分解成两个「瘦长」矩阵的乘积。原本要训练 4096×4096 = 1678 万个参数，现在只训 4096×16 + 16×4096 = 13 万个 — **参数量减少约 128 倍**，7B 模型的可训练参数通常只剩 0.1%~1%。

为什么可以这样？研究表明大模型在适配下游任务时，权重的变化量本身就是「低秩」的 — 即真正重要的调整方向很少，用一个小矩阵就能近似。

**推理时**：`W + B·A` 可以合并成一个矩阵，**零额外延迟**。这是 LoRA 相比 Adapter 类方法的一大优势。

## 三、QLoRA：显存再砍一刀

LoRA 省的是「可训练参数」，但**冻结的主模型权重**还是得完整加载进显存（7B 半精度约 14GB）。QLoRA 在此基础上：

1. **4-bit 量化加载主模型**（NF4 格式）：14GB → 约 4GB
2. **计算时反量化回 BF16**：保证训练精度
3. **分页优化器（Paged Optimizer）**：防止梯度峰值撑爆显存

| 方案 | 7B 模型显存需求 | 13B | 34B |
|------|---------------|-----|-----|
| 全量微调 | ~60GB+ | ~120GB+ | 多卡起步 |
| LoRA（BF16） | ~16GB | ~28GB | ~70GB |
| **QLoRA（4-bit）** | **~6-8GB** ✅ | ~10-12GB | ~24GB |

> ✅ **结论**：RTX 3060 12G 就能 QLoRA 微调 7B，RTX 4090 24G 可以摸到 34B。2026 年的今天，微调早已不是大厂专利。

## 四、数据准备：质量 > 数量

**微调效果的上限由数据决定，不是由参数决定的**。

### 4.1 数据格式

主流用指令微调格式（Alpaca / ShareGPT 风格）：

```json
[
  {
    "instruction": "将以下客户反馈分类",
    "input": "物流太慢了，等了一周才到，但东西质量不错",
    "output": "{\"物流\": \"negative\", \"质量\": \"positive\"}"
  },
  {
    "instruction": "将以下客户反馈分类",
    "input": "客服态度特别好，问题秒解决",
    "output": "{\"服务\": \"positive\"}"
  }
]
```

多轮对话场景用 ShareGPT 格式：

```json
{
  "conversations": [
    {"from": "human", "value": "帮我写个请假条"},
    {"from": "gpt", "value": "请问请假事由和时长？"},
    {"from": "human", "value": "感冒，请一天"},
    {"from": "gpt", "value": "尊敬的领导：\n本人因感冒身体不适..."}
  ]
}
```

### 4.2 数据量参考

| 任务类型 | 建议数据量 | 说明 |
|---------|-----------|------|
| 风格对齐 | 200-1000 条 | 学「腔调」不需要太多 |
| 格式/任务对齐 | 1000-5000 条 | 最常见的微调场景 |
| 领域知识注入 | 1 万条以上 | 但通常不如 RAG 划算 |

**黄金法则**：500 条精标数据 > 5000 条脏数据。常见脏数据来源：
- 直接拿 GPT 批量生成、没人工抽检（模型会把坏习惯学得一模一样）
- 输出格式不统一（有的带解释有的不带，模型会学会随机发挥）
- 重复样本过多（模型过拟合到某几个 pattern）

## 五、最小可运行训练脚本

用 `transformers` + `peft` + `trl` 三件套，QLoRA 微调 Qwen 模型：

```python
import torch
from datasets import load_dataset
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig

MODEL_ID = "Qwen/Qwen2.5-7B-Instruct"

# 1. 4-bit 量化配置（QLoRA 核心）
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,  # 计算时用 BF16
)

# 2. 加载模型和分词器
model = AutoModelForCausalLM.from_pretrained(
    MODEL_ID, quantization_config=bnb_config, device_map="auto"
)
tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
model = prepare_model_for_kbit_training(model)

# 3. LoRA 配置
lora_config = LoraConfig(
    r=16,                    # 秩：越大表达能力越强，参数越多
    lora_alpha=32,           # 缩放系数，常用 2*r
    lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj",
                    "gate_proj", "up_proj", "down_proj"],  # 作用在哪些层
    task_type="CAUSAL_LM",
)

# 4. 数据（JSON 文件，instruction/input/output 格式）
dataset = load_dataset("json", data_files="train.json", split="train")

def format_sample(sample):
    text = f"""<|im_start|>user
{sample['instruction']}
{sample['input']}<|im_end|>
<|im_start|>assistant
{sample['output']}<|im_end|>"""
    return {"text": text}

dataset = dataset.map(format_sample)

# 5. 训练
trainer = SFTTrainer(
    model=model,
    peft_config=lora_config,
    train_dataset=dataset,
    args=SFTConfig(
        output_dir="./lora-output",
        per_device_train_batch_size=2,
        gradient_accumulation_steps=8,   # 等效 batch size = 16
        learning_rate=2e-4,              # LoRA 常用 1e-4 ~ 3e-4
        num_train_epochs=3,
        logging_steps=10,
        save_strategy="epoch",
        bf16=True,
        max_seq_length=1024,
    ),
    formatting_func=lambda x: x["text"],
)
trainer.train()
```

### 5.1 关键参数怎么调

| 参数 | 常用值 | 调参经验 |
|------|--------|---------|
| `r`（秩） | 8 / 16 / 32 | 简单任务 8 就够，复杂任务 32-64。不是越大越好，太大易过拟合 |
| `lora_alpha` | 2 × r | 控制 LoRA 更新的幅度 |
| `learning_rate` | 1e-4 ~ 3e-4 | 比全量微调大 10 倍左右。loss 不降就调大，loss 震荡就调小 |
| `target_modules` | 注意力 + MLP 全选 | 只选 q/v 最省参数但效果弱；全选效果更好 |
| `epochs` | 2-3 | 数据少就多训几轮，观察验证集 loss 防过拟合 |

### 5.2 训练时看什么

- **loss 曲线**：缓慢下降为健康。暴跌到接近 0 = 过拟合信号；纹丝不动 = 学习率太小或数据有问题
- **抽测**：每训完一轮，拿 3-5 个训练集**之外**的 case 手动测一下，看输出是否符合预期
- **灾难性遗忘**：微调后模型通用能力可能下降。如果通用问答明显变傻，减少 epoch 或混入 10-20% 通用指令数据

## 六、推理与部署

### 6.1 方式一：LoRA 挂载（灵活）

```python
from peft import PeftModel

base = AutoModelForCausalLM.from_pretrained(MODEL_ID, device_map="auto")
model = PeftModel.from_pretrained(base, "./lora-output/checkpoint-xxx")
# 推理
```

优点：底座只加载一次，多个 LoRA 随时切换（A 客户用客服 LoRA，B 客户用法律 LoRA）。

### 6.2 方式二：合并权重（部署友好）

```python
merged = model.merge_and_unload()  # 把 B·A 合进主权重
merged.save_pretrained("./merged-model")
tokenizer.save_pretrained("./merged-model")
```

合并后就是一个完整的模型，可以直接用 vLLM / Ollama 部署，**推理零额外开销**。

```bash
# 转 GGUF 给 Ollama 用
ollama create my-qwen -f Modelfile
```

## 七、常见坑

1. **训完没效果** → 先检查数据格式是否和模型 chat template 匹配（Qwen 的 `<|im_start|>`、Llama 的 `[INST]` 各不同，套错模板等于白训）
2. **输出复读机/停不下来** → 训练数据没带 EOS token，模型没学会「结束」
3. **过拟合** → 训练集表现完美、新 case 拉胯。减少 epoch、加大 dropout、增加数据多样性
4. **显存爆了** → 先砍 `max_seq_length`（影响最大），再降 batch size 加 gradient accumulation
5. **基座选错** → 在 Base 模型上微调对话能力要大量数据；直接选 **Instruct 版本**做二次微调事半功倍

## 八、工具生态

| 工具 | 定位 | 适合谁 |
|------|------|--------|
| **LLaMA-Factory** | 一站式微调框架（WebUI + CLI） | 不想写训练脚本，主流模型全支持 ✅ |
| **unsloth** | 训练加速库 | 同显存下速度提升 2 倍、显存省 30% |
| **Axolotl** | 配置文件驱动的微调 | 喜欢 YAML 管理实验 |
| **ms-swift** | 魔搭社区微调框架 | 国产模型生态（Qwen 等） |

> ✅ **推荐路径**：理解原理后用 **LLaMA-Factory** 或 **unsloth** 提效，手写脚本适合学习阶段和特殊定制。

## 参考

1. [LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., 2021)](https://arxiv.org/abs/2106.09685)
2. [QLoRA: Efficient Finetuning of Quantized LLMs (Dettmers et al., 2023)](https://arxiv.org/abs/2305.14314)
3. [LLaMA-Factory](https://github.com/hiyouga/LLaMA-Factory)
4. [unsloth](https://github.com/unslothai/unsloth)
5. [PEFT 库文档](https://huggingface.co/docs/peft)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 4 篇，上一篇：[Function Calling 与 Agent 工具调用](/notes/ai/function-calling.html)。下一篇预告：**模型量化与推理加速** — GGUF、vLLM、Ollama，让模型跑得快又省。
