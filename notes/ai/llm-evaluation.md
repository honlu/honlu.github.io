---
title: LLM 应用评估体系
date: 2026-11-29
category: Notes
tags: [AI, 评估, LLM-as-Judge, Ragas, 回归测试]
summary: LLM 应用质量保障：评估数据集构建、自动化指标、LLM-as-Judge、Ragas 实战与 CI 回归测试流程。
---

# LLM 应用评估体系

> 🎯 **这篇解决什么问题**：改了句 Prompt，效果变好了还是变坏了？换了个模型，线上会不会炸？靠「试了几个 case 感觉不错」是玄学。这篇讲怎么给 LLM 应用建立**可量化、可回归、可自动化**的评估体系。

## 一、为什么 LLM 评估这么难

传统软件测试：输入确定 → 输出确定 → assert 就完了。

LLM 应用：**同一个输入，每次输出都不一样**，而且「好」与「坏」往往是主观的。

```text
传统测试：assert add(1, 2) == 3           ✅ 确定
LLM 测试：assert 回答质量 >= 良好？        ❓ 怎么量化
```

**破局思路**：不追求单次输出的精确匹配，而是建立三层评估：
1. **客观指标**：格式正确率、延迟、成本（可精确计算）
2. **统计指标**：在测试集上的平均分、通过率（看趋势）
3. **模型裁判**：用强模型给弱模型的输出打分（LLM-as-Judge）

## 二、第一步：构建评估数据集

**没有评估集，一切免谈**。这是整个体系里最重要也最枯燥的一步。

### 2.1 数据集结构

```json
[
  {
    "id": "case_001",
    "input": "你们退货政策是什么？",
    "context": ["退货政策：签收后 7 天内可无理由退货..."],
    "expected_output": "支持 7 天无理由退货",
    "tags": ["客服", "事实型"],
    "difficulty": "easy"
  },
  {
    "id": "case_002",
    "input": "我买的手机用了半个月就坏了，我要退货！",
    "expected_output": "超过 7 天，不符合无理由退货，应引导保修流程",
    "tags": ["客服", "边界case"],
    "difficulty": "hard"
  }
]
```

### 2.2 数据集从哪来

| 来源 | 说明 |
|------|------|
| **线上真实 case** | 最有价值 ✅ 从日志里捞，覆盖真实分布 |
| **人工构造边界 case** | 空输入、超长输入、对抗性提问、多语言混杂 |
| **模型批量生成 + 人工筛选** | 快速扩量，但必须人工过一遍 |

**规模建议**：起步 50-100 条，覆盖核心场景 + 已知坑。太少没有统计意义，太多跑一轮太贵。

> ⚠️ **防止评估集泄漏**：评估集别拿去微调/优化 Prompt 时反复过拟合。留一部分作为「保留集（held-out set）」，只在重大变更时用。

## 三、客观指标：能算数的先算起来

这些不需要任何模型参与，纯代码可算：

```python
@dataclass
class EvalResult:
    case_id: str
    # 格式类
    json_valid: bool          # JSON 是否可解析
    schema_match: bool        # 字段是否齐全
    # 性能类
    latency_ms: float         # 端到端延迟
    ttft_ms: float            # 首 token 延迟
    # 成本类
    prompt_tokens: int
    completion_tokens: int
    cost_usd: float
```

**格式正确率是结构化输出场景的生命线**：如果业务要求 JSON，那「JSON 可解析率 < 99%」就是 P0 问题，比回答质量重要得多。

## 四、LLM-as-Judge：用模型评模型

开放式回答没法精确匹配，业界主流做法是**让一个强模型（如 GPT-4o、Claude）当裁判**。

### 4.1 打分 Prompt 模板

```text
你是一个严格的评估专家。请根据以下维度给「助手回答」打分：

【用户问题】
{question}

【参考资料】（如有）
{context}

【助手回答】
{answer}

请从三个维度评分（1-5 分）：
1. 正确性：回答内容是否事实正确，有无编造
2. 相关性：是否真正回答了用户问题，有无跑题
3. 完整性：关键信息是否遗漏

只输出 JSON：
{"correctness": x, "relevance": x, "completeness": x, "reason": "扣分原因一句话"}
```

### 4.2 让 Judge 可靠的要点

1. **给评分细则**：「1 分=完全错误，3 分=部分正确但有遗漏，5 分=完全正确且完整」，不然模型打分全凭感觉
2. **要求先给理由再给分**（CoT）：先写分析再打分，比直接出分更准
3. **防位置偏见**：做 A/B 对比评估时，交换 A/B 顺序各评一次取平均（模型偏爱排在前面的答案是公认现象）
4. **裁判要够强**：Judge 模型的能力必须 ≥ 被评模型，不然就是「差生改好生的卷子」
5. **定期人工校准**：抽 10-20% 人工复核 Judge 的打分，计算人机一致率，低于 80% 说明 Judge Prompt 要改

### 4.3 常见 Judge 维度

| 维度 | 评估什么 |
|------|---------|
| **Faithfulness（忠实度）** | 回答是否忠于参考资料，有没有幻觉（RAG 核心指标） |
| **Answer Relevancy** | 回答是否切题 |
| **Context Precision** | 检索回来的内容是否相关（评估检索环节） |
| **Harmlessness** | 有无有害/越权内容 |

## 五、Ragas 实战：RAG 评估开箱即用

[Ragas](https://github.com/explodinggradients/ragas) 把上面这些指标封装好了：

```python
from datasets import Dataset
from ragas import evaluate
from ragas.metrics import (
    faithfulness,           # 忠实度：答案有没有脱离资料瞎编
    answer_relevancy,       # 答案相关性
    context_precision,      # 检索精确率
    context_recall,         # 检索召回率（需要标准答案）
)

# 准备评估数据（跑你的 RAG 系统收集）
data = {
    "question":     ["RAG 解决什么问题？"],
    "answer":       ["RAG 通过检索知识库让 LLM 基于事实回答，减少幻觉。"],
    "contexts":     [["RAG 的核心是检索增强生成..."]],   # 检索到的段落
    "ground_truth": ["解决知识截止和幻觉问题"],           # 标准答案
}

result = evaluate(
    Dataset.from_dict(data),
    metrics=[faithfulness, answer_relevancy, context_precision, context_recall],
)
print(result)
# {'faithfulness': 0.95, 'answer_relevancy': 0.88,
#  'context_precision': 0.90, 'context_recall': 1.0}
```

**怎么用结果定位问题**：

```text
context_recall 低     → 检索环节有问题：调切分/换 Embedding/加混合检索
context_precision 低  → 检索噪声大：加 Rerank、减 Top-K
faithfulness 低       → 生成环节幻觉：改 Prompt、降温度、强制引用
answer_relevancy 低   → 答非所问：检查 Query 改写和 Prompt
```

**这就是评估的价值：把「效果不好」拆成可定位的具体环节**。

## 六、CI 回归：每次变更自动跑评估

评估不自动化 = 做一次就再也不做了。把它接进开发流程：

```text
改 Prompt / 换模型 / 调参数
        ↓
跑评估集（50-100 case）
        ↓
对比 baseline 指标
        ↓
核心指标下降 > 阈值？→ 阻断合入 / 报警
        ↓
通过 → 记录指标历史，合入
```

```python
# 简化的回归检查逻辑
BASELINE = {"faithfulness": 0.90, "json_valid_rate": 0.99}
THRESHOLD = 0.03  # 允许 3% 以内的波动

def check_regression(current: dict) -> bool:
    for metric, base in BASELINE.items():
        if current[metric] < base - THRESHOLD:
            print(f"❌ {metric} 回归：{base} → {current[metric]}")
            return False
    return True
```

**工程细节**：
- 评估结果存起来（SQLite / Langfuse），画长期趋势图，能发现「缓慢劣化」
- 跑评估要花钱（Judge 调用），可以 PR 时跑 30 条抽样， nightly 跑全量
- 固定随机性：评估时 temperature=0，减少「评估本身的噪声」

## 七、人工评估：不可完全替代的部分

自动化再好，这些场景仍需人来：

1. **风格/调性**：「像不像我们品牌的口吻」模型裁判判不准
2. **新场景探索**：没有标准答案时，人是最快的 judge
3. **A/B 盲测**：两个版本让用户/同事盲选偏好，最简单可靠的对比方法

**高效人工评估法**：不要让人「给回答打分」（标准不一），而是「**两个回答你选哪个**」（ pairwise 对比），一致性好得多，还能直接换算成 Elo 分数排名。

## 八、评估体系落地 checklist

- [ ] 有 50+ 条覆盖核心场景的评估集（含边界 case）
- [ ] 客观指标自动化（JSON 正确率、延迟、成本）
- [ ] LLM-as-Judge 跑通，且人工校准过一致率
- [ ] RAG 场景接入 Ragas 四指标
- [ ] 每次改 Prompt/模型必跑评估，结果留档
- [ ] 线上采样评估（真实流量抽 1% 进 Judge 管道）

## 参考

1. [Ragas: 开源 RAG 评估框架](https://github.com/explodinggradients/ragas)
2. [Judging LLM-as-a-Judge (Zheng et al., 2023)](https://arxiv.org/abs/2306.05685) — MT-Bench 与裁判偏见研究
3. [Langfuse 评估文档](https://langfuse.com/docs/evaluation)
4. [OpenAI Evals](https://github.com/openai/evals)
5. [DeepEval: 单元测试风格的 LLM 评估](https://github.com/confident-ai/deepeval)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 7 篇，上一篇：[本地 LLM 服务搭建](/notes/ai/local-llm-service.html)。下一篇（系列终章）：**Transformer 架构精讲** — 回到一切的起点，把底层原理彻底讲透。
