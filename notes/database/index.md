---
title: Database
date: 2026-08-31
category: Database
tags: [数据库, MySQL, Redis]
summary: 数据库笔记总入口：MySQL 基础/索引/优化与 Redis 数据结构/持久化/高可用。
---

# Database

> 数据库学习笔记与面试题集。整理自 [Go-Interview](https://github.com/honlu/Go-Interview) 仓的 MySQL 与 Redis 模块。

## MySQL

- [MySQL 面试题：基础、锁、事务、分库分表、SQL 优化](/notes/database/mysql/fundamentals.html) — 事务 ACID、隔离级别、锁机制、分库分表策略、慢查询优化
- [MySQL 索引连环 18 问](/notes/database/mysql/index-18.html) — 索引原理、B+ 树、最左前缀、覆盖索引、索引失效场景
- [MySQL 常问面试题汇总](/notes/database/mysql/qa.html) — 高频考点速查

## Redis

- [Redis 面试题：数据结构、持久化、高可用、缓存问题](/notes/database/redis/redis.html) — 五种数据结构、RDB/AOF、主从复制、哨兵、缓存穿透/击穿/雪崩

## 学习建议

1. MySQL 先看 fundamentals 建立整体框架，再用 index-18 专攻索引（面试最高频）
2. Redis 重点掌握「数据结构应用场景」和「缓存三大问题」—— 后端面试必考
