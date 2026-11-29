---
title: 本地 LLM 服务搭建
date: 2026-11-29
category: Notes
tags: [AI, Ollama, Open WebUI, One API, LiteLLM, 私有化部署]
summary: 从零搭建私有 AI 服务：Ollama + Open WebUI 聊天界面、One API/LiteLLM 网关、鉴权限流与监控，完整可落地的架构。
---

# 本地 LLM 服务搭建

> 🎯 **这篇解决什么问题**：前面的零件都有了 — 模型会选了、量化懂了、Ollama 会跑了。这篇把它们**组装成一个完整的私有 AI 服务**：带聊天界面、API 网关、多模型管理、鉴权限流，个人用或小团队用都够。

## 一、整体架构

一个实用的私有 LLM 服务分四层：

```text
┌─────────────────────────────────────────┐
│  应用层：Open WebUI（聊天）/ 你的业务代码     │
├─────────────────────────────────────────┤
│  网关层：One API / LiteLLM               │
│  （统一入口、Key 管理、限流、多模型路由）      │
├─────────────────────────────────────────┤
│  推理层：Ollama（本地）/ vLLM（GPU 服务器）  │
│         + 可选：OpenAI 等云端 API 兜底      │
├─────────────────────────────────────────┤
│  模型层：Qwen / Llama / DeepSeek GGUF     │
└─────────────────────────────────────────┘
```

**为什么需要网关层**：Ollama 自带 API 没有鉴权、没有限流、没有用量统计。裸奔到公网等于请客。网关把「模型能力」包装成「可管理的服务」。

## 二、第一步：Ollama 推理底座

```bash
# macOS / Linux 安装
curl -fsSL https://ollama.com/install.sh | sh

# 拉两个模型：一个对话、一个 Embedding（给 RAG 用）
ollama pull qwen2.5:7b
ollama pull bge-m3

# 常驻服务（默认 11434 端口）
ollama serve
```

**生产建议**：用 systemd / launchd 托管 `ollama serve`，开机自启、崩溃自拉起。

```ini
# /etc/systemd/system/ollama.service 关键配置
[Service]
Environment="OLLAMA_HOST=0.0.0.0"        # 允许局域网访问
Environment="OLLAMA_NUM_PARALLEL=4"       # 并发数
Environment="OLLAMA_KEEP_ALIVE=30m"       # 模型常驻内存时长
```

## 三、第二步：Open WebUI 聊天界面

给自己/团队一个 ChatGPT 式的界面，支持多模型切换、RAG 文档上传、对话历史。

```bash
# Docker 一把梭，连到本机 Ollama
docker run -d \
  --name open-webui \
  -p 3000:8080 \
  -e OLLAMA_BASE_URL=http://host.docker.internal:11434 \
  -v open-webui:/app/backend/data \
  --restart always \
  ghcr.io/open-webui/open-webui:main
```

打开 `http://localhost:3000`，首个注册的账号自动成为管理员。

**实用功能**：
- 📄 文档上传自动建 RAG（内部就是 Embedding + 向量库，和本系列第 1 篇讲的一致）
- 🔌 支持 Function Calling（Tools）和 MCP
- 👥 多用户与权限组（团队场景）

> 💡 **轻量替代**：嫌 Open WebUI 重，可以用 **Chatbox**（桌面客户端）或 **NextChat**（纯前端），填上 Ollama 地址就能用。

## 四、第三步：API 网关

两个主流选择：

| 网关 | 语言 | 特点 | 适合 |
|------|------|------|------|
| **One API** | Go | 国产、Web 管理界面、Key/额度/渠道管理完善 | 团队分发 Key、看用量 ✅ |
| **LiteLLM** | Python | 100+ 模型统一成 OpenAI 格式、路由/重试/fallback 强 | 多云模型混合调度 ✅ |

### 4.1 One API 部署（团队场景推荐）

```bash
docker run -d \
  --name one-api \
  -p 3001:3000 \
  -v $PWD/one-api-data:/data \
  --restart always \
  justsong/one-api
```

配置流程：
1. 登录后台（默认账号 root / 123456，**立刻改密码**）
2. 「渠道」添加 Ollama：类型选 Ollama，地址 `http://host.docker.internal:11434`
3. 「令牌」创建 API Key，设额度
4. 之后所有人统一走 `http://你的IP:3001/v1`，用法和 OpenAI 完全一样

### 4.2 LiteLLM 配置（多云路由推荐）

```yaml
# config.yaml
model_list:
  - model_name: smart-model          # 对外统一名字
    litellm_params:
      model: ollama/qwen2.5:7b
      api_base: http://localhost:11434

  - model_name: smart-model          # 同名 = 负载均衡/fallback 组
    litellm_params:
      model: openai/gpt-4o-mini
      api_key: os.environ/OPENAI_API_KEY

router_settings:
  fallbacks: [{"smart-model": ["gpt-4o-mini"]}]  # 本地挂了切云端
```

```bash
litellm --config config.yaml --port 4000
```

**典型用法**：默认走本地免费模型，本地 OOM 或宕机自动 fallback 到云端 — 省钱和高可用兼得。

## 五、第四步：安全加固（要暴露给团队必看）

1. **绝不裸奔**：Ollama 的 11434 端口不要直接暴露公网，只监听内网/本机，对外只开网关端口
2. **HTTPS**：网关前面套一层 Caddy / Nginx 反代 + 自动证书
3. **Key 分级**：个人 Key 设小额度，服务 Key 单独创建，泄露了能单独吊销
4. **限流**：网关层设置 RPM/TPM 限制，防止一个用户打爆显卡
5. **审计**：开启请求日志（注意脱敏，对话内容可能涉密）

Caddy 最简配置：

```caddyfile
llm.yourdomain.com {
    reverse_proxy localhost:3001
}
```

## 六、第五步：可观测性

上线后至少盯三个指标：

| 指标 | 含义 | 怎么看 |
|------|------|--------|
| **TTFT** | 首 token 延迟，体感流畅度 | Langfuse / OpenTelemetry |
| **tokens/s** | 生成速度 | Ollama 日志、vLLM metrics |
| **显存占用** | OOM 预警 | `nvidia-smi` + node_exporter |

**推荐 Langfuse**（开源 LLM 可观测平台）：记录每次调用的输入输出、延迟、token 消耗，还能做 Prompt 版本管理和用户反馈收集。Docker Compose 一键起，接入只需改 SDK 两行。

## 七、一键起全套：Docker Compose

把上面拼在一起，一个文件起完整服务：

```yaml
# docker-compose.yml
services:
  ollama:
    image: ollama/ollama:latest
    ports: ["11434:11434"]
    volumes: ["ollama-models:/root/.ollama"]
    restart: always
    # GPU 机器加上：
    # deploy:
    #   resources:
    #     reservations:
    #       devices:
    #         - capabilities: [gpu]

  one-api:
    image: justsong/one-api
    ports: ["3001:3000"]
    volumes: ["./one-api-data:/data"]
    depends_on: [ollama]
    restart: always

  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports: ["3000:8080"]
    environment:
      - OPENAI_API_BASE_URL=http://one-api:3000/v1   # 走网关而非直连
      - OPENAI_API_KEY=你的网关Key
    volumes: ["open-webui:/app/backend/data"]
    depends_on: [one-api]
    restart: always

volumes:
  ollama-models:
  open-webui:
```

```bash
docker compose up -d
docker exec -it <ollama容器> ollama pull qwen2.5:7b   # 初始化模型
```

## 八、与前面章节的串联合成

这套架构就是前面知识的组装：

- **RAG**（第 1 篇）→ Open WebUI 文档问答，或你的业务系统通过网关 + bge-m3 自建
- **Prompt 工程**（第 2 篇）→ 业务侧调网关时应用
- **Function Calling**（第 3 篇）→ Ollama 支持 tools 参数的模型（Qwen2.5、Llama3.1+），Agent 直接对接
- **LoRA 微调**（第 4 篇）→ 微调合并后的模型 `ollama create` 导入，无缝接入
- **量化推理**（第 5 篇）→ Ollama/vLLM 的选型依据

## 九、常见坑

1. **Docker 里连不上 Ollama** → 容器内 `localhost` 指容器自己，要用 `host.docker.internal`（Mac/Win）或宿主机内网 IP（Linux 加 `--add-host=host.docker.internal:host-gateway`）
2. **响应越来越慢** → 多模型来回切换导致反复加载，设 `OLLAMA_KEEP_ALIVE` 让常用模型常驻
3. **One API 调 Ollama 报模型不存在** → 渠道的模型列表里要手动填 `qwen2.5:7b` 这种带标签的全名
4. **Mac 上 Docker 性能差** → Mac 跑 Ollama 建议直接装宿主机版（Metal 加速），别套 Docker（虚拟化层吃性能）
5. **多人用卡顿** → Ollama 单流架构扛不住高并发，超过 5-10 并发就该换 vLLM 了

## 参考

1. [Ollama 官方文档](https://github.com/ollama/ollama)
2. [Open WebUI](https://github.com/open-webui/open-webui)
3. [One API](https://github.com/songquanpeng/one-api)
4. [LiteLLM](https://github.com/BerriAI/litellm)
5. [Langfuse](https://github.com/langfuse/langfuse)

---

> 🔗 **系列导航**：本篇是「LLM 应用工程」系列第 6 篇，上一篇：[模型量化与推理加速](/notes/ai/quantization-inference.html)。下一篇预告：**LLM 应用评估体系** — 没有评估的优化都是玄学。
