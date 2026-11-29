---
title: RAG 从入门到生产
date: 2026-11-29
category: Notes
tags: [AI, RAG, LLM, Embedding, 向量检索]
summary: RAG（检索增强生成）完整实践：核心原理、Embedding 选型、向量库对比、检索优化策略与评估体系。
prev:
  text: AI / ML 概览
  link: /notes/ai/
---

# RAG 从入门到生产

> 🎯 **这篇解决什么问题**：让 LLM 回答它「不知道」的内容 — 公司内部文档、最新资讯、私有知识库。不微调、不重训，用检索把相关知识「喂」给模型。

## 一、为什么需要 RAG

LLM 有两个硬伤：

1. **知识截止**：训练数据有时间边界，2026 年的事模型不知道
2. **幻觉**：不知道的内容会「一本正经地胡说八道」

微调能解决一部分，但成本高、更新慢。**RAG 的思路是：不改模型，改输入** — 提问时先去知识库检索相关段落，塞进 Prompt，让模型「开卷考试」。

```text
传统 LLM：  用户问题 → LLM → 回答（可能瞎编）
RAG：      用户问题 → 检索知识库 → 相关段落 + 问题 → LLM → 回答（有据可依）
```

## 二、RAG 核心流程

一个完整的 RAG 系统分两条链路：

### 2.1 离线索引（建库）

```text
原始文档 → 清洗 → 切分(Chunking) → Embedding → 存入向量库
```

**切分策略**是最容易被忽视但影响最大的环节：

| 策略 | 做法 | 适用场景 |
|------|------|----------|
| 固定长度 | 每 512 token 切一刀 | 快速验证，但会切断语义 |
| 按段落 | 以 `\n\n` 为边界 | Markdown / 文章类文档 ✅ |
| 按标题层级 | 以 H2/H3 为最小单元 | 技术文档、手册 ✅✅ |
| 语义切分 | 用 Embedding 相似度找语义断点 | 效果最好但成本高 |
| 滑动窗口 | 切分时保留 10-15% 重叠 | 避免答案恰好跨在两个 chunk 边界 |

> ⚠️ **踩坑经验**：chunk 不是越小越好。太小（<128 token）上下文不全，检索出来模型看不懂；太大（>2048 token）噪声多，关键信息被稀释。**中文文档 300-500 字是个甜点位**。

### 2.2 在线检索（查询）

```text
用户问题 → Embedding → 向量库 Top-K 检索 → (可选)Rerank → 拼 Prompt → LLM 生成
```

## 三、Embedding 模型选型

Embedding 模型决定「检索质量的上限」，选错了后面怎么优化都白搭。

| 模型 | 中文能力 | 维度 | 特点 |
|------|---------|------|------|
| **BGE-M3** | ⭐⭐⭐⭐⭐ | 1024 | 智源开源，支持稠密+稀疏+多向量，多语言首选 |
| **bge-large-zh-v1.5** | ⭐⭐⭐⭐⭐ | 1024 | 纯中文场景性价比高 |
| **text-embedding-3-large** (OpenAI) | ⭐⭐⭐⭐ | 3072 | 商用 API，英文最强，中文够用 |
| **m3e-base** | ⭐⭐⭐⭐ | 768 | 轻量，本地 CPU 能跑 |

**选型建议**：
- 中文为主、要私有化部署 → **BGE-M3**（一个模型搞定稠密+稀疏检索）
- 快速验证、不想管运维 → OpenAI API
- 资源极度有限 → m3e-base

## 四、向量数据库对比

| 方案 | 定位 | 优点 | 缺点 |
|------|------|------|------|
| **Chroma** | 嵌入式 | 零配置、Python 一把梭 | 单机，不适合大规模 |
| **FAISS** | 算法库 | Meta 出品，检索速度极快 | 只是库，没有持久化/服务层 |
| **Milvus** | 分布式向量库 | 功能全、可水平扩展 | 运维重 |
| **Qdrant** | 向量数据库 | Rust 写的，性能/易用平衡好 | 生态比 Milvus 小 |
| **pgvector** | PG 插件 | 复用现有 PostgreSQL，事务+向量一把抓 | 百万级以下够用，再往上性能一般 |

> ✅ **推荐路径**：原型用 Chroma（10 行代码跑起来）→ 小规模生产用 **pgvector**（如果已有 PG）或 **Qdrant** → 千万级以上再考虑 Milvus。

## 五、最小可运行 Demo

用 Chroma + BGE 实现一个 30 行的 RAG：

```python
import chromadb
from sentence_transformers import SentenceTransformer

# 1. 加载 Embedding 模型（首次运行自动下载）
model = SentenceTransformer('BAAI/bge-small-zh-v1.5')

# 2. 建库
client = chromadb.Client()
collection = client.create_collection("knowledge_base")

docs = [
    "RAG 的全称是 Retrieval-Augmented Generation，即检索增强生成。",
    "BGE-M3 是智源研究院开源的多语言 Embedding 模型。",
    "Chroma 是一个嵌入式向量数据库，无需单独部署服务。",
]
collection.add(
    documents=docs,
    embeddings=model.encode(docs).tolist(),
    ids=[f"doc_{i}" for i in range(len(docs))]
)

# 3. 检索
query = "BGE-M3 是哪个公司出的？"
results = collection.query(
    query_embeddings=model.encode([query]).tolist(),
    n_results=2
)

# 4. 拼 Prompt 给 LLM
context = "\n".join(results['documents'][0])
prompt = f"""基于以下资料回答问题，如果资料中没有答案请直接说不知道：

资料：
{context}

问题：{query}
"""
print(prompt)  # 交给任意 LLM API
```

**关键细节**：bge 系列模型官方建议给 query 加指令前缀 `"为这个句子生成表示以用于检索相关文章："`，能提升检索效果（中文模型专用，英文不需要）。

## 六、生产级优化策略

Demo 跑通只是开始，真正上线要过这几关：

### 6.1 检索质量优化

- **混合检索（Hybrid Search）**：向量检索擅长语义，但搜专有名词、型号、ID 时不如关键词。**BM25 + 向量双路召回，再合并结果**，是工业界标配
- **Rerank（重排序）**：向量召回 Top-50 → 用 Rerank 模型（如 `bge-reranker-v2-m3`）精排取 Top-5。检索管「召回率」，Rerank 管「精确率」
- **Query 改写**：用户原始问题往往不适合直接检索。让 LLM 先把「它怎么用？」改写成「RAG 系统如何使用？」再检索

### 6.2 上下文组装

- **Parent Document Retriever**：索引用小 chunk（精确匹配），返回时带上它所属的父级大段落（保证上下文完整）
- **上下文压缩**：检索结果先过一个小模型做摘要，只留和问题相关的句子再进大模型，省 token 且降噪

### 6.3 降低幻觉

- Prompt 里**强制要求引用来源**（"回答末尾标注引用了哪段资料"）
- 明确告诉模型「资料里没有就说不知道」，比让它自由发挥靠谱得多
- 温度（temperature）调低到 0.1-0.3

## 七、评估体系

不看评估指标的 RAG 优化都是玄学。三个层面：

| 层面 | 指标 | 含义 |
|------|------|------|
| 检索 | **召回率@K** | 正确答案相关文档是否出现在 Top-K |
| 检索 | **MRR**（平均倒数排名） | 第一个相关结果排得越靠前分越高 |
| 生成 | **Faithfulness** | 回答是否忠于检索到的资料（有没有编） |
| 生成 | **Answer Relevancy** | 回答是否真正解决了用户问题 |

**工具**：Ragas 框架可以自动化跑这些指标，配合人工抽查 20-50 条 case 建立 baseline，之后每次改切分策略/换模型都跑一遍对比。

## 八、踩坑清单

1. ❌ 直接把整篇 PDF 扔给 Embedding → 必须切分，且处理表格/图片的解析（推荐 `unstructured` 或 `docling`）
2. ❌ 检索不到就怪 Embedding 模型 → 先检查切分是否把答案切碎了
3. ❌ 所有文档一套切分参数 → 技术文档按标题切，对话记录按轮次切，要分场景
4. ❌ 忽略文档更新 → 建立增量索引机制，文档变更时同步更新向量库
5. ❌ Top-K 设成固定值 → 不同问题需要不同数量的上下文，可以做动态 K（按相似度阈值截断）

## 参考

1. [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401) - RAG 开山论文
2. [BGE-M3: Multi-Lingual, Multi-Functionality, Multi-Granularity Text Embeddings](https://arxiv.org/abs/2402.03216)
3. [Ragas: RAG 评估框架](https://github.com/explodinggradients/ragas)
4. [LangChain RAG 教程](https://python.langchain.com/docs/tutorials/rag/)
5. [Chroma 官方文档](https://docs.trychroma.com/)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 1 篇。下一篇预告：**Prompt Engineering 实战** — 结构化输出、Few-shot、思维链，让模型输出稳定可控。
