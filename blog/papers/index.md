---
title: 论文精读
date: 2026-12-01
category: Blog
tags: [论文精读, AI, 信息检索]
summary: 用三遍阅读法精读 AI 与信息检索领域的核心论文，记录问题、方法、实验与自己的思考。
---

# 论文精读

这个分类记录我读论文的过程与收获。和 [笔记区](/notes/) 的体系化知识整理不同，这里每篇围绕一篇论文展开：它解决什么问题、怎么解决、效果如何，以及我自己的理解与质疑。

## 阅读方法：三遍阅读法

1. **第一遍（定位）**：只看标题、摘要、结论，再扫一眼关键图表，判断这篇论文和自己的研究是否相关、值不值得深读。
2. **第二遍（抓主干）**：忽略部分细节，看懂重要图表里的每个词、方法对比和实验数字，圈出关键参考文献。读完要能回答：针对什么问题、用了什么方法、效果怎么样。
3. **第三遍（吃透）**：逐段逐句过，知道每段在论证链里的作用；脑补实验过程，换位思考作者为什么这么设计、哪些地方可以质疑。

## 文章列表

### 编程范式与系统

**Cordis：时空可组合性系列**（arXiv 2026，北大 / DeepSeek-AI）——插件系统与自演化 Agent 框架的动态组合理论，三篇从概念读到工程：

- [上篇：为什么卸载一个插件这么难？](/blog/papers/cordis-1-core-concepts.html) - 时间/空间两个维度，effect 与 coeffect 的大白话解释，可逆效应与响应式依赖
- [中篇：一堆插件同时装卸，怎么做到互不打扰？](/blog/papers/cordis-2-lifecycle.html) - 观测等价、操作交换性、生命周期状态机，「先摘牌后清场」与异步竞态解法
- [下篇：从数学到工程——实现、HMR 与架构设计干货](/blog/papers/cordis-3-engineering.html) - Cordis 实现、HMR 事务协议、循环依赖与版本兼容、十条架构原则
- [番外：200 行 Go 写一个迷你 Cordis](/blog/papers/cordis-4-go-mini.html) - 可运行代码 + 真实输出：可逆效应、依赖快照、先摘牌后清场，附技术栈映射与练手清单

### AI 与信息检索

- [DPR：开放域问答的稠密段落检索](/blog/papers/dpr-dense-passage-retrieval.html) - 双塔 + in-batch negatives，稠密检索首次大幅超越 BM25，RAG 的检索器源头（EMNLP 2020）

## 计划阅读

围绕 RAG 与信息检索主线，按脉络顺延：

- **RAG**（Lewis et al., 2020）：DPR + BART，检索增强生成的开山之作
- **ColBERT**（Khattab & Zaharia, 2020）：late interaction，双塔与 cross-encoder 之间的折中
- **ANCE**（Xiong et al., 2020a）：用上一轮模型挖掘 hard negatives，DPR 的直接后续
- **FiD**（Izacard & Grave, 2020）：检索 + 生成式阅读器的融合方式
