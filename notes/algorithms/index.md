---
title: Algorithms
date: 2026-08-31
category: Algorithms
tags: [算法, 概览]
summary: 算法笔记总入口：刷题框架、Hot100/代码随想录专题题解、数据结构手写与面试题单。
next: false
---

# Algorithms

> 代码仓：[GoDailycode](https://github.com/honlu/GoDailycode) — 1000+ Go 题解的源码实现，本分区是它的「教学视图」：按题型组织，讲透一类题，而不是罗列题目。

## 学习路径

```text
第 1 步：建立框架思维
  └─ Labuladong 刷题框架（遍历框架 + 七大套路）

第 2 步：专题突破（配 Go 实现）
  ├─ Hot100 专题 —— 面试覆盖面最广的 100 题
  └─ 代码随想录专题 —— 二刷笔记，重点专题深度总结

第 3 步：基础手写能力
  └─ 数据结构手写（十大排序 / LRU）—— 面试官让你徒手写

第 4 步：面试冲刺
  └─ 公司高频题单（CodeTop 字节）+ 剑指 Offer 精选
```

## 分区目录

| 分区 | 内容 | 适合阶段 |
|------|------|---------|
| [Labuladong 框架](/notes/algorithms/labuladong/) | 刷题框架思维 + 七大套路（Go 版） | 入门建立心智模型 |
| [Hot100 专题](/notes/algorithms/hot100/) | 按 17 类题型的精选题解 | 系统刷题 |
| [代码随想录专题](/notes/algorithms/code-carl/) | 11 个专题的二刷精华 | 巩固与查漏 |
| [数据结构手写](/notes/algorithms/datastruct/) | 十大排序、LRU（含两种实现对比） | 基础功 |
| [面试题单](/notes/algorithms/interview/) | CodeTop 公司高频、剑指 Offer | 面试前冲刺 |

## 刷题心得（真实踩坑记录）

- **回溯、贪心、动态规划最容易忘**，需要定期重刷 — 不是看一遍就懂的
- 链表题先想清楚「直接操作原链表 vs 虚拟头节点」两种方式的取舍
- 哈希表题先问自己：key 存什么、value 存什么，想清楚再动手
- 二刷比一刷重要：一刷学思路，二刷优化代码、总结题型识别信号
