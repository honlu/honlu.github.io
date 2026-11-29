---
title: 代码随想录专题
date: 2026-11-29
category: Algorithms
tags: [算法, 代码随想录, Go]
summary: 代码随想录 11 个专题的二刷精华笔记，Go 实现，含题型识别信号与易错点总结。
---

# 代码随想录专题

> 跟随[代码随想录](https://www.programmercarl.com/)系统刷题，完成一刷 + 二刷。代码仓：[GoDailycode/problems/code_carl](https://github.com/honlu/GoDailycode)（152 题 Go 实现，11 个专题）。
>
> 本分区沉淀二刷时的精华总结：不只是题解，更是「题型识别信号」。

## 二刷重点（真实笔记）

- **数组**：双指针法是核心
- **链表**：两种操作方式 —— 直接操作原链表 vs **虚拟头节点**（重要！）
- **哈希表**：动手前先想清楚 key 存什么、value 存什么
- **字符串**：strings 包 + 双指针优化；KMP 匹配
- **回溯 / 贪心 / 动态规划**：**最容易遗忘，需要定期重刷** ⚠️

## 精选内容

- [代码随想录精选专题](/notes/algorithms/code-carl/selected.html) ✅ — 与 Hot100 不重叠的经典题 + 二刷心得（虚拟头节点对比、有序数组平方、滑窗求最短、快乐数判循环等）

## 各专题去哪看

代码随想录和 Hot100 有大量重叠题。为避免重复整理，各专题的去向如下：

| 专题 | 去哪看 | 说明 |
|------|--------|------|
| 数组 | [精选篇](/notes/algorithms/code-carl/selected.html) | 有序数组平方、长度最小子数组、螺旋矩阵 II |
| 链表 | [精选篇](/notes/algorithms/code-carl/selected.html) + [Hot100 链表](/notes/algorithms/hot100/07-linked-list.html) | 虚拟头节点对比在精选篇；反转/环形/K组在 Hot100 |
| 哈希表 | [精选篇](/notes/algorithms/code-carl/selected.html) + [Hot100 数组字符串](/notes/algorithms/hot100/01-hash-sliding-window.html) | 快乐数/交集在精选篇；两数之和/异位词在 Hot100 |
| 栈与队列 / 单调栈 | [Hot100 栈堆贪心](/notes/algorithms/hot100/12-stack-heap-greedy.html) | 有效括号、每日温度、柱状图等 |
| 二叉树 | [Hot100 二叉树](/notes/algorithms/hot100/08-binary-tree.html) | 递归三要素、遍历、LCA、构造等 |
| 回溯 | [Hot100 回溯](/notes/algorithms/hot100/10-backtrack.html) | 排列组合模板、N皇后（易忘重点） |
| 贪心 | [Hot100 栈堆贪心](/notes/algorithms/hot100/12-stack-heap-greedy.html) | 股票、跳跃游戏、划分字母区间（易忘重点） |
| 动态规划 | [Hot100 动态规划](/notes/algorithms/hot100/15-dp.html) + [多维 DP](/notes/algorithms/hot100/09-graph-dp2-misc.html) | 背包、LCS、编辑距离（易忘重点） |
| 字符串 | [Hot100 数组字符串](/notes/algorithms/hot100/01-hash-sliding-window.html) | 滑窗类字符串题；KMP 可单独补 |
| 图论 | [Hot100 图论](/notes/algorithms/hot100/09-graph-dp2-misc.html) | 岛屿、腐烂橘子、拓扑排序 |

> 💡 **建议**：Hot100 为主线（题解更细），代码随想录精选篇补充不重叠题和二刷心得。回溯、贪心、DP 三个「易遗忘」专题记得定期重刷。
