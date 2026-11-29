---
title: AI / ML
date: 2026-09-21
category: Notes
tags: [AI, ML, DL, RL, 概览]
summary: 机器学习、深度学习、强化学习及 AI 应用的学习笔记总入口。
next: false
---

# AI / ML

## 概述

记录机器学习、深度学习、强化学习及 AI 应用的学习笔记，围绕「理论理解 + 工程实践」两条线展开：先跑通开源 Demo，再精读核心论文理解架构，最后做微调、二次开发或完整业务链路。

## 学习路线

按从易到难分为四个阶段：

1. **基础文本模型**：Transformer、LLM、LoRA 微调、量化、RAG、Function Calling、Prompt，以及 NMT 机器翻译。
2. **语音链路模型**：语音基础、ASR、TTS，搭建「ASR → LLM → TTS」的完整语音交互流水线。
3. **通用多模态模型**：VLM、Audio MLLM、跨模态对齐，实践图文问答、音频对话和混合多模态交互。
4. **具身智能模型**：VLN、VLA、Diffusion Policy、World Model 与机器人仿真，面向高阶机器人研究实践。

## 目录

### 第一阶段：基础文本模型（LLM 应用工程系列）

- [RAG 从入门到生产](/notes/ai/rag.html) - 检索增强生成：Embedding 选型、向量库、检索优化、评估体系
- [Prompt Engineering 实战](/notes/ai/prompt-engineering.html) - 结构化输出、Few-shot、思维链、Prompt 工程化与注入防护
- [Function Calling 与 Agent 工具调用](/notes/ai/function-calling.html) - 工具调用原理、ReAct 模式、多步 Agent、MCP 协议
- [LoRA 微调实战](/notes/ai/lora-finetuning.html) - 低秩适配原理、QLoRA 显存优化、数据准备、训练调参与部署
- [模型量化与推理加速](/notes/ai/quantization-inference.html) - INT4/NF4 量化、GGUF、vLLM 连续批处理、Ollama 本地部署
- [本地 LLM 服务搭建](/notes/ai/local-llm-service.html) - Ollama + Open WebUI + 网关的完整私有 AI 服务架构
- [LLM 应用评估体系](/notes/ai/llm-evaluation.html) - 评估集构建、LLM-as-Judge、Ragas 实战、CI 回归测试
- [Transformer 架构精讲](/notes/ai/transformer.html) - 注意力机制手推、多头注意力、RoPE、Decoder-only 与 KV Cache

### 第二阶段：语音链路模型

- [ASR 语音识别选型与实战](/notes/ai/asr.html) - FunASR / Faster-Whisper 对比、流式识别、热词优化、幻觉处理
- [TTS 语音合成选型与实战](/notes/ai/tts.html) - Edge-TTS / CosyVoice / Fish-Speech 对比、声音克隆、流式合成
- [语音交互流水线实战](/notes/ai/voice-pipeline.html) - VAD 端点检测、流式管道、打断机制、延迟优化全链路
- [端到端语音大模型](/notes/ai/speech-llm.html) - Qwen-Omni、Realtime API、全双工对话与级联方案取舍

### 第三阶段：通用多模态模型

- [多模态模型与 VLM 入门](/notes/ai/vlm-foundations.html) - 视觉编码器、跨模态对齐、CLIP/LLaVA 架构与图文问答实战
- [主流多模态模型选型与实战](/notes/ai/vlm-in-practice.html) - Qwen-VL/LLaVA/云端API、OCR与表格文档处理
- [多模态 RAG：图片、表格与 PDF 问答](/notes/ai/multimodal-rag.html) - 文档结构保留、文本/视觉双路检索、来源定位与评估
- [多模态 Agent：视觉理解与工具执行](/notes/ai/multimodal-agent.html) - GUI观察-动作循环、结构化工具、人工确认与安全评估

### 第四阶段：具身智能模型

- [具身智能入门：从 VLM 到 VLN 与 VLA](/notes/ai/embodied-ai-foundations.html) - 感知-规划-行动闭环、导航与操作、动作表示与模仿/强化学习
- [VLA 模型与机器人学习实战](/notes/ai/vla-robot-learning.html) - 轨迹数据、动作归一化、行为克隆、动作分块与OpenVLA/π0
- [Diffusion Policy 与 World Model](/notes/ai/diffusion-policy-world-model.html) - 多模态动作生成、潜在世界模型、想象规划与安全控制
- [机器人仿真与评估实战](/notes/ai/robot-simulation-evaluation.html) - ManiSkill/Isaac/LIBERO选型、域随机化、基准评估与Sim-to-Real

