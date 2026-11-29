---
title: Go 实战技巧
date: 2026-11-29
category: Golang
tags: [Go, 实战, 工程实践]
summary: Go 工程实战技巧：错误处理、Context、并发同步、性能优化的最佳实践。
---

# Go 实战技巧

> 整理自 [go-practical-tips](https://github.com/honlu/go-practical-tips)，聚焦「怎么写出干净、高效、可维护的 Go 代码」—— 和面试题互补的工程质量维度。

## 目录

- [错误处理](/notes/golang/practical/error-handling.html) — 错误定义时机、fmt.Errorf 与 %w 包装、errors.Join、多返回值、单点错误处理
- [Context 正确使用](/notes/golang/practical/context.html) — 避免滥用 Background、WithoutCancel/AfterFunc、context key 设计、goroutine 生命周期
- [并发与同步](/notes/golang/practical/concurrency.html) — chan struct{} 信号、缓冲 channel 信号量、singleflight、sync.Once、errgroup、GOMAXPROCS、sync.Pool
- [性能优化](/notes/golang/practical/performance.html) — 切片预分配、字符串拼接、内存分配、GC 友好的编码习惯

## 与面试题的区别

```text
go-interview/  → 「面试会问什么」（知识点 + 原理）
practical/     → 「实际怎么写好」（工程实践 + 代码质量）
```

建议：面试前刷 go-interview，日常写代码时参考 practical 提升代码质量。
