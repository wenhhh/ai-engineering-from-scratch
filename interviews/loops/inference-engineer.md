---
role: inference-engineer
title: 推理工程师面试轮次（Inference engineer loop）
minutes: 240
updated: 2026-11-03
---

面向开源模型服务岗位的面试轮次安排。每一轮对应一张主题卡片。interview-prep 技能按以下顺序推进各轮面试。

- **screen**, 30 minutes: 围绕 KV 缓存、批处理与推理服务引擎指标的筛选轮问题，题目来自[推理与服务系统](../questions/inference-serving/README.md)。 (card: inference-serving)
- **ml-depth**, 45 minutes: 显存占用、量化与长上下文成本。 (card: gpu-memory-quantization)
- **debugging**, 45 minutes: 一道基于实测数据的线上事故，每次读取一条证据清单，题目来自[线上事故与实战场景](../scenarios/README.md)。 (card: scenarios)
- **system-design**, 60 minutes: 针对给定负载与延迟目标设计批处理推理 API。 (card: system-design)
- **coding**, 45 minutes: 一道实现推理服务链路核心组件的编程实践题。 (card: coding)
- **behavioral**, 15 minutes: 分享一次因为实测结果与预期不符而改变技术决策的经历。 (card: behavioral)
