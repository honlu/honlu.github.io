---
title: 数据结构手写
date: 2026-11-29
category: Algorithms
tags: [数据结构, 排序, LRU, Go]
summary: 面试手写代码的基础功：十大排序算法与 LRU 缓存淘汰的 Go 实现。
---

# 数据结构手写

> 面试「徒手写代码」的高频考点。代码仓：[GoDailycode/datastruct](https://github.com/honlu/GoDailycode)

## 目录

- [十大排序算法（Go 实现）](/notes/algorithms/datastruct/sort.html) — 冒泡/选择/插入/希尔/归并/快排/堆排/计数/桶/基数，含复杂度与稳定性对比
- [LRU 缓存淘汰（两种 Go 实现）](/notes/algorithms/datastruct/lru.html) — 从 O(n) 纯链表到 O(1) 哈希+链表的演进，LeetCode 146 标准解

## 使用建议

1. 排序先掌握「快排、归并、堆排」三个面试最高频的，其他理解思想即可
2. LRU 务必练到「不看答案 10 分钟默写」的程度，链表指针操作是手写重灾区
