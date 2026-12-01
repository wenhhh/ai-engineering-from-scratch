# 该使用哪一个路由器

> 路由器负责把 rollout 请求分发到各个推理引擎；一旦你使用多个引擎或多轮对话，它的选择就会直接影响运行表现。

每一条 rollout 请求在抵达推理引擎之前，都会先经过路由器。在单卡单引擎环境下，路由器只有一个目标可发；而当你拥有多个引擎或运行多轮智能体会话时，请求被派往哪一个引擎，直接决定了引擎前缀缓存的命中率。

读完本节后，你将能够说明路由器在 Miles 运行中承担的角色，以及何时需要切换路由器。

## 两个可选路由器 {#s-which-router-to-use-the-two-routers}

| 路由器 | 选择方式 | 路由依据 | 说明 |
|---|---|---|---|
| SGLang 路由器（Rust 服务） | 默认启用 | 词元序列 | 支持预填充与解码分离（split prefill and decode） |
| Miles 路由器（Python 服务） | `--use-miles-router` | 文本请求，总是发往当前未完成请求数最少的引擎 | 不支持预填充与解码分离；默认连续 3 次健康检查失败后将引擎标为不健康 |

Miles 会为运行中的每个模型单独启动一个路由器，且路由器本身不占用 GPU。自 v0.1.1 版本起，Miles 总是自行拉起路由器，你无法把任务指向一个你自己在外部预先启动的路由器。

默认的 SGLang 路由器来自 Miles 团队专门维护的定制构建版。该构建会把强化学习所需的专用字段经由路由器透传给引擎并原样带回，例如采样重放所需的采样词元集合以及 top 对数概率。

我们的全部实验均使用默认路由器。日志中的启动命令行即体现了这一点：

```listing
title: 我们实验中启动的路由器命令行
source: capture/gpu/out-gb10/router-launch.txt
lang: text
note: 摘自 e6a-base 运行日志中的一行。
---
sglang_router.launch_router --log-level warn --prometheus-port 20036 --request-timeout-secs 14400 --host 172.17.0.3 --port 20034
```

## 面向智能体会话的路由策略 {#s-which-router-to-use-routing-for-agent-sessions}

开启 `--use-session-server` 后，路由器会保证同一段对话的所有轮次始终落在同一个推理引擎上，从而让每一轮都能直接复用前面轮次留下的前缀缓存。在此模式下，Miles 会自动配置对应的路由策略。

当推理引擎开启注意力数据并行（attention data parallelism）时，Miles 还会让路由器感知各个数据并行 rank，从而能够直接把请求调度到某个引擎内部的特定 rank 上。

## 何时需要更换路由器 {#s-which-router-to-use-when-to-change-the-router}

- 单引擎下保持默认即可，此时不存在负载均衡问题。
- 多引擎配合单轮提示词时保持默认即可。
- 遇到智能体多轮会话时，开启会话服务器并交由 Miles 自动配置路由策略。
- 只有在明确需要发送纯文本请求时才考虑改用 Miles 路由器；它无法路由预填充与解码分离架构的请求。

当请求发生失败时，请将路由器日志与推理引擎日志对照查看——在路由器层就失败的请求根本不会到达任何引擎。

```takeaways
- 单引擎以及单轮提示词场景保持默认的 SGLang 路由器即可。
- 智能体任务请开启会话服务器，让同一会话的所有轮次固定落在同一引擎上。
- 当请求在抵达引擎前就失败时，务必检查路由器日志。
```

Sources: 本节参考 Miles main 08752a12 路由器参数、路由规范与会话服务器设置；Miles 发布说明 v0.1.1；Miles 路由器构建仓库；capture/gpu/out-gb10/router-launch.txt。
