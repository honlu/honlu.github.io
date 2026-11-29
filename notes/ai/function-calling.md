---
title: Function Calling 与 Agent 工具调用
date: 2026-11-29
category: Notes
tags: [AI, Function Calling, Agent, MCP, 工具调用]
summary: 让 LLM 从「会说」到「会做」：Function Calling 原理、工具设计、ReAct 模式、多步 Agent 与 MCP 协议。
---

# Function Calling 与 Agent 工具调用

> 🎯 **这篇解决什么问题**：纯文本的 LLM 只能「说」，不能「做」— 查不了实时天气、订不了机票、操作不了数据库。Function Calling 让模型学会「调用工具」，是构建 Agent（智能体）的地基。

## 一、Function Calling 的本质

一个常见误解：以为模型真的「执行」了函数。**实际上模型只负责「决定调用哪个函数、传什么参数」，真正的执行在你的代码里**。

```text
用户：「北京今天天气怎么样？」

第 1 步：模型判断需要调工具
  → 输出：{"function": "get_weather", "arguments": {"city": "北京"}}

第 2 步：你的代码真正执行 get_weather("北京")
  → 拿到结果：{"temp": 22, "condition": "晴"}

第 3 步：把结果塞回对话，模型生成自然语言回答
  → 「北京今天晴天，气温 22°C，适合出门。」
```

**核心价值**：把自然语言翻译成**结构化的函数调用**，让 LLM 成为连接人类意图和软件系统的「翻译层」。

## 二、最小可运行 Demo

用 OpenAI 兼容 API 实现一次完整的工具调用：

```python
import json
from openai import OpenAI

client = OpenAI()

# 1. 定义工具（JSON Schema 描述）
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "获取指定城市的实时天气",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {
                        "type": "string",
                        "description": "城市名，如：北京、上海"
                    },
                    "unit": {
                        "type": "string",
                        "enum": ["celsius", "fahrenheit"],
                        "description": "温度单位，默认 celsius"
                    }
                },
                "required": ["city"]
            }
        }
    }
]

# 2. 真正的函数实现
def get_weather(city: str, unit: str = "celsius") -> dict:
    # 实际项目中这里调用真实天气 API
    return {"city": city, "temp": 22, "condition": "晴", "unit": unit}

# 3. 第一轮：让模型决定是否调用工具
messages = [{"role": "user", "content": "北京今天天气怎么样？"}]
response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=messages,
    tools=tools,
    tool_choice="auto"  # auto=模型自己决定，none=禁用，required=强制调用
)

msg = response.choices[0].message
messages.append(msg)

# 4. 执行模型要求的工具调用
if msg.tool_calls:
    for tool_call in msg.tool_calls:
        args = json.loads(tool_call.function.arguments)
        result = get_weather(**args)

        # 把工具结果追加到对话历史
        messages.append({
            "role": "tool",
            "tool_call_id": tool_call.id,
            "content": json.dumps(result, ensure_ascii=False)
        })

    # 5. 第二轮：模型基于工具结果生成最终回答
    final = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=messages
    )
    print(final.choices[0].message.content)
```

**关键细节**：
- `tool_call_id` 必须正确回传，模型靠它关联「哪次调用对应哪个结果」
- 工具返回的内容建议用 JSON 字符串，模型解析起来最稳
- `tool_choice="required"` 可以强制模型必须调工具（做信息提取时有用）

## 三、工具设计的艺术

工具定义写得好不好，直接决定 Agent 的准确率。**把工具 Schema 当 API 文档来写**：

### 3.1 命名与描述

```text
❌ 差的定义：
  name: "process"
  description: "处理数据"

✅ 好的定义：
  name: "search_customer_orders"
  description: "根据客户手机号查询其历史订单。仅当用户明确询问订单信息时使用。
               不适用于查询商品库存（请用 check_inventory）。"
```

**description 里写清楚「什么时候用、什么时候不用」**，模型靠这个做路由决策。

### 3.2 参数设计原则

| 原则 | 说明 |
|------|------|
| 参数要少 | 超过 5 个参数，模型填错率明显上升 |
| 枚举优于自由文本 | `status: ["pending", "paid", "shipped"]` 比让模型自由写靠谱 |
| 提供默认值 | 减少模型必填的负担 |
| 复杂结构嵌套要浅 | 嵌套超过 2 层，出错率飙升 |
| required 只放真正必须的 | 可选参数多了模型会「脑补」填值 |

### 3.3 错误信息要能「喂回」给模型

工具执行失败时，错误信息会进入对话历史，模型会基于它决定下一步。**写给人看的报错和写给模型看的报错是两回事**：

```python
# ❌ 模型看不懂，只能放弃
return {"error": "ERR_5001"}

# ✅ 模型能读懂并自我纠正
return {
    "error": "未找到手机号为 138xxxx 的客户。请确认手机号是否正确，或尝试用客户 ID 查询（工具：search_customer_by_id）"
}
```

## 四、从单次调用到 Agent：ReAct 模式

真实任务往往需要**多步**工具调用：「查一下我最近的订单，如果还没发货就帮我催单」— 需要先查订单、判断状态、再决定要不要催单。

**ReAct（Reasoning + Acting）** 是最经典的 Agent 范式：模型在「思考 → 行动 → 观察」的循环中逐步逼近目标。

```text
用户：查一下我最近的订单，没发货就催单

Thought: 需要先查订单状态
Action: search_customer_orders(phone="138xxxx")
Observation: [{"order_id": "A001", "status": "pending"}]

Thought: 订单 A001 还未发货，需要催单
Action: urge_delivery(order_id="A001")
Observation: {"success": true, "message": "已通知仓库加急"}

Thought: 任务完成，向用户汇报
Answer: 您最近的订单 A001 目前还在备货，我已帮您催单，仓库会加急处理。
```

**手写 ReAct 循环**（不依赖框架）：

```python
MAX_STEPS = 10  # 防止无限循环，必须设上限

def run_agent(user_query: str):
    messages = [
        {"role": "system", "content": "你是订单助手。通过调用工具完成用户任务，"
                                       "任务完成后直接给出最终回答，不要再调工具。"},
        {"role": "user", "content": user_query}
    ]

    for step in range(MAX_STEPS):
        response = client.chat.completions.create(
            model="gpt-4o-mini", messages=messages, tools=tools
        )
        msg = response.choices[0].message
        messages.append(msg)

        # 没有工具调用 = 模型给出最终回答，结束
        if not msg.tool_calls:
            return msg.content

        # 执行所有工具调用，结果回喂
        for tc in msg.tool_calls:
            result = dispatch_tool(tc.function.name,
                                   json.loads(tc.function.arguments))
            messages.append({
                "role": "tool", "tool_call_id": tc.id,
                "content": json.dumps(result, ensure_ascii=False)
            })

    return "任务步数超限，请人工介入"
```

> ⚠️ **Agent 三大纪律**：① 必须设最大步数；② 必须有超时；③ 高危操作（删除、支付、发送）必须人工确认，**永远不要让模型自主执行不可逆操作**。

## 五、并行工具调用与多工具选择

现代模型支持两种进阶用法：

**并行调用**：一次返回多个 tool_call（比如同时查北京和上海的天气），你的执行器可以并发跑，把结果一起回喂，省一轮往返。

**多工具路由**：挂载几十上百个工具时，不要把全部 Schema 塞给模型（占 context、干扰选择）。正确做法：
1. 先用 Embedding 对工具描述做检索，筛出 Top-10 相关工具
2. 只把这 10 个 Schema 给模型选

这就是「**工具 RAG**」，和上一篇的文档 RAG 思路完全一致。

## 六、MCP：工具调用的标准化协议

2024 年底 Anthropic 推出 **MCP（Model Context Protocol）**，2025 年起成为事实标准。解决什么问题：

```text
没有 MCP：每个应用各自实现一套工具接入（N 个应用 × M 个工具 = N×M 种集成）
有了 MCP：工具方实现一次 MCP Server，所有支持 MCP 的客户端直接用（N+M）
```

**MCP 核心概念**：

| 概念 | 作用 | 类比 |
|------|------|------|
| MCP Server | 暴露工具/资源/提示词的服务端 | 一个「工具商店」 |
| MCP Client | 宿主应用里的连接器 | 购物的顾客 |
| Tools | 可执行的函数（查天气、读写文件） | 商品 |
| Resources | 可读取的数据（文件、数据库记录） | 商品说明书 |
| Prompts | 预置的提示词模板 | 推荐套餐 |

**什么时候该用 MCP**：做通用 Agent 平台、需要接入第三方工具生态时。**自己内部两三个工具的简单项目，直接 Function Calling 就够了**，没必要上协议。

## 七、生产环境的坑

1. **参数幻觉**：模型会编造参数值（比如用户没说日期，模型自己填一个）。**关键参数必须在业务代码里二次校验**，别信模型
2. **循环调用**：工具报错 → 模型重试 → 又报错 → 死循环。除了最大步数，还可以检测「连续 3 次相同调用」直接熔断
3. **上下文膨胀**：多轮工具调用后 messages 越来越长。定期压缩：把早期的 tool 结果替换成摘要
4. **权限越界**：Agent 拿着管理员 token 调 API 是大忌。工具层要做权限收敛，模型能触达的范围 ≤ 当前用户的权限
5. **可观测性**：每次工具调用记录日志（输入参数、返回、耗时、token 消耗），不然线上出问题根本没法排查

## 八、框架怎么选

| 框架 | 适合场景 | 备注 |
|------|---------|------|
| **原生 API + 手写循环** | 工具少、流程简单 | 最可控，推荐入门先手写一遍 |
| **LangGraph** | 复杂状态机式 Agent | 图结构编排，学习曲线陡 |
| **OpenAI Agents SDK** | OpenAI 生态、快速搭建 | 轻量，自带 tracing |
| **AutoGen** | 多 Agent 协作场景 | 微软出品，适合研究 |
| **Dify / Coze** | 低代码、非工程团队 | 可视化编排，牺牲灵活性 |

> ✅ **建议**：入门先手写 ReAct 循环理解原理，再按需选框架。**不要一上来就用重型框架**，不然出了问题你都不知道是框架的 bug 还是你的。

## 参考

1. [OpenAI Function Calling 文档](https://platform.openai.com/docs/guides/function-calling)
2. [ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al., 2022)](https://arxiv.org/abs/2210.03629)
3. [Model Context Protocol 官方规范](https://modelcontextprotocol.io/)
4. [Anthropic: Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) — Agent 工程实践最佳读物
5. [OpenAI Agents SDK](https://github.com/openai/openai-agents-python)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 3 篇，上一篇：[Prompt Engineering 实战](/notes/ai/prompt-engineering.html)。下一篇预告：**LoRA 微调实战** — 当 Prompt 和 RAG 都不够时，该动模型本身了。
