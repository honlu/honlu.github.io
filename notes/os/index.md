---
title: OS
date: 2026-08-31
category: OS
tags: [操作系统, 进程, 内存]
summary: 操作系统笔记总入口：进程与线程、内存管理、文件系统、IO 模型。
---

# OS

> 操作系统学习笔记与面试题集。整理自 [Go-Interview](https://github.com/honlu/Go-Interview) 仓的操作系统模块。

## 面试题集

- [操作系统面试题：进程、内存、文件系统、IO 模型](/notes/os/os-interview/os.html) — 进程与线程区别、进程间通信、虚拟内存、页面置换、死锁、IO 多路复用
- [进程与线程](/notes/os/process.html) — 进程/线程/协程的核心概念与对比

## 学习建议

操作系统是后端面试的基础盘。重点掌握「进程 vs 线程」「虚拟内存」「IO 模型（BIO/NIO/多路复用）」三大块，它们和 Go 的 goroutine 调度、网络编程直接相关。
