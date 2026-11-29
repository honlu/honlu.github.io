---
title: Go 全栈项目架构实践（DevHub 案例）
date: 2026-11-29
category: System Design
tags: [系统设计, Go, Gin, 架构, 全栈, 项目实战]
summary: 以 DevHub 真实项目为例，讲透 Go 全栈应用的架构设计：前后端分离、目录分层、数据库设计、部署方案。
---

# Go 全栈项目架构实践（DevHub 案例）

> 🎯 这篇不讲抽象理论，用一个真实项目 [DevHub](https://github.com/honlu/go-dev-hub) 讲清楚：**一个 Go 全栈应用从零到部署，架构该怎么设计**。技术博客 + 题库的统一平台。

## 一、技术选型与理由

| 层 | 选型 | 为什么 |
|----|------|--------|
| 前端 | Vue3 + Vite + Element Plus | 组合式 API 灵活、Vite 快、组件库成熟 |
| 后端 | **Go + Gin + GORM** | Gin 轻量高性能、GORM 提高 CRUD 效率 |
| 数据库 | PostgreSQL | 支持数组类型（tags）、JSON、全文检索，比 MySQL 更适合内容平台 |
| 部署 | Docker Compose | 一键起前端 + 后端 + 数据库 |

**选型思路**：小团队/个人项目，优先「开发效率 + 部署简单」，不盲目上微服务。单体 + 前后端分离是这个规模的最优解。

## 二、整体架构

```text
┌──────────────────┐     ┌──────────────────┐
│  管理后台 (Vue3)  │     │  只读展示 (Vue3)  │
└────────┬─────────┘     └────────┬─────────┘
         │    RESTful API         │
         └───────────┬────────────┘
                     ▼
            ┌─────────────────┐
            │  后端 (Go/Gin)   │
            │  ├─ 路由层       │
            │  ├─ 业务逻辑层   │
            │  └─ 数据访问层   │
            └────────┬────────┘
                     ▼
            ┌─────────────────┐
            │   PostgreSQL    │
            └─────────────────┘
```

**为什么拆两个前端**：管理后台（增删改、权限）和只读展示（SEO、首屏速度）诉求不同，分开部署互不影响。

## 三、后端目录分层（Go 项目的标准结构）

```text
backend/
├── main.go              # 入口：初始化路由、DB、中间件
├── config/              # 配置加载（环境变量）
├── models/              # GORM 数据模型（对应表结构）
├── handlers/            # HTTP 处理器（控制器层）
│   ├── blog.go          # 博客相关接口
│   └── question.go      # 题库相关接口
├── services/            # 业务逻辑层（复杂逻辑下沉到这里）
├── middleware/          # 中间件（鉴权、CORS、日志、限流）
├── routes/              # 路由注册
└── database/            # DB 连接、迁移
```

**分层职责**：
- **handlers**：只处理「解析请求 → 调用 service → 返回响应」，不写业务逻辑
- **services**：真正的业务逻辑（校验、组合多个 model 操作、事务）
- **models**：纯数据结构 + GORM 标签

> 💡 **最常见的坑**：把所有逻辑堆在 handlers 里，几百行一个函数。handlers 应该很薄，业务逻辑下沉到 services，这样才好测试、好维护。

## 四、数据库设计要点

DevHub 的核心是「博客」和「题库」两个实体，都支持「分类 + 标签」：

```text
blogs（博客）
  ├─ id / title / content_md / content_html
  ├─ category（分类，单选）
  └─ tags（标签，多选，用 PostgreSQL 数组）

questions（题目）
  ├─ id / title / answer / difficulty
  └─ tags

blog_tags / question_tags（标签关联表，用于按标签聚合查询）
```

**设计决策**：
- **Markdown + HTML 双存储**：存原始 MD 便于编辑，存渲染后的 HTML 便于展示（不用每次请求都渲染）
- **tags 用数组 + 关联表**：数组方便存取，关联表方便「按标签查所有文章」的反向查询
- **status 字段**：草稿/发布/归档，内容管理必备

## 五、关键工程实践

### 1. 配置管理
- 用 `.env` 文件 + 环境变量，**敏感信息（DB 密码）绝不进 git**
- 提供 `.env.example` 模板，新人复制即用

### 2. 接口设计
- RESTful 风格：`GET /api/blogs`、`POST /api/blogs`、`GET /api/blogs/:id`
- 统一响应格式：`{code, message, data}`，前端好处理
- 列表接口加分页：`?page=1&size=20`

### 3. 鉴权
- 管理接口走 JWT，只读接口公开
- 中间件统一校验，handlers 不用重复写

### 4. 部署
```yaml
# docker-compose.yml 一键起三个服务
services:
  backend:    # Go 服务
  web-frontend:  # 只读前端
  postgres:   # 数据库
```

## 六、这类项目的通用经验

从 DevHub 提炼的可复用经验：

1. **小项目别过度设计**：单体 + 前后端分离就够，别一上来微服务、K8s
2. **目录分层要清晰**：handlers 薄、services 厚、models 纯数据
3. **内容双存储**：MD + HTML，编辑和展示都兼顾
4. **部署从简**：Docker Compose 一键起，比手动配环境省 90% 的坑
5. **文档先行**：overview/db/api 三个文档写清楚，协作和交接都顺畅

## 七、适合参考的场景

如果你想做这类项目，DevHub 的架构可以直接抄：
- 个人博客 / 技术文档站
- 内部知识库 / 题库系统
- 小型内容管理平台（CMS）
- 前后端分离的 CRUD 应用

## 参考

1. [DevHub 项目仓](https://github.com/honlu/go-dev-hub) — 完整代码与文档
2. [Gin 官方文档](https://gin-gonic.com/)
3. [GORM 指南](https://gorm.io/)
4. [系统架构设计师备考](/notes/system-design/arch-exam-prep.html)（本站配套）
