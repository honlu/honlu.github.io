---
title: Golang
date: 2026-08-31
category: Golang
tags: [Go, 概览]
summary: Golang 笔记总入口：基础语法、并发、sync、GC、实现原理、代码输出题，一站式复习。
---

# Golang

> Go 后端学习笔记与面试题集。整理自 [Go-Interview](https://github.com/honlu/Go-Interview) 仓，按主题分类，适合系统复习或面试突击。

## 学习路径

```text
入门：基础语法（上/下）→ 数据类型 → 基础应用
进阶：并发基础 → sync 包 → 实现原理
冲刺：GC → 代码输出题（面试高频）
```

## 基础语法

- [Go 基础语法面试题（上）](/notes/golang/go-interview/syntax-1.html) — 变量与作用域、Slice 底层、Map 原理、函数与方法
- [Go 基础语法面试题（下）](/notes/golang/go-interview/syntax-2.html) — 指针、接口、错误处理、并发基础
- [Go 数据类型面试题](/notes/golang/go-interview/types.html) — Slice、Map、Channel、goroutine 基础
- [Go 基础应用面试题](/notes/golang/go-interview/usage.html) — HTTP、JSON、Context、测试框架

## 并发与运行时

- [Go 并发面试题](/notes/golang/go-interview/concurrency.html) — goroutine、channel、select、context、GMP 模型
- [Go sync 包面试题](/notes/golang/go-interview/sync.html) — Mutex、RWMutex、WaitGroup、Pool、Once
- [Go GC 面试题](/notes/golang/go-interview/gc.html) — 三色标记法、STW、GC 调优与演进
- [Go 实现原理面试题](/notes/golang/go-interview/internals.html) — init 执行顺序、逃逸分析、内存分配

## 面试高频

- [Go 代码输出题汇总](/notes/golang/go-interview/code-output.html) — 变量、循环、defer、闭包的执行结果（面试官最爱考的「这段代码输出什么」）

## 工程实战（代码质量）

> 整理自 [go-practical-tips](https://github.com/honlu/go-practical-tips)，和面试题互补的「怎么写好 Go 代码」维度。

- [错误处理](/notes/golang/practical/error-handling.html) — 错误定义、%w 包装、errors.Join、单点错误处理
- [Context 正确使用](/notes/golang/practical/context.html) — 取消/超时、WithoutCancel、goroutine 生命周期
- [并发与同步](/notes/golang/practical/concurrency.html) — 信号量、singleflight、errgroup、sync.Pool
- [性能优化](/notes/golang/practical/performance.html) — 切片预分配、字符串拼接、内存分配
