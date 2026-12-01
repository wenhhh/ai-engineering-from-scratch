---
id: sigterm-to-the-process-group
title: 丢弃所有运行中回答的滚动更新
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, design-review]
tags: [shutdown, sigterm, drain, rolling-update, kubernetes, grace-period]
minutes: 20
lessons: [phases/17-infrastructure-and-production/23-sre-for-ai]
manuals: [sglang-101#s-operating-sglang]
practice: []
cheatsheet: [sre-for-ai, sglang-serving]
related: [scenarios/health-probes-add-load]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 on its MLX path
  model: mlx-community/Qwen3-0.6B-4bit
  hardware: one laptop with unified memory, which captures no CUDA graphs
source:
  - manuals/sglang-101/capture/out/server-default.log
  - manuals/sglang-101/capture/out/shutdown-exploratory.log
  - manuals/sglang-101/capture/out/shutdown-exploratory.txt
  - manuals/sglang-101/sections/7-1-operating-sglang.md
---

## Situation

一个平台团队用滚动更新方式部署 SGLang Pod。容器通过一个简短的包装脚本启动服务。当编排器通知 Pod 停止时，包装脚本会把它收到的信号转发给整个进程组。于是每次上线发布都会引发一波请求失败暴涨。正在接收回答的用户会遭遇连接流突然中断，而每个被停掉的 Pod 日志里都报告发生崩溃，尽管模型本身毫无问题。

值班工程师查看了一段日志结尾，在里面看到了崩溃信息。团队于是提出两个方案：把优雅终止宽限期从 30 s 拉长到五分钟，并在网关层为中断的流式请求加上自动重试。你在任一方案上线前审查了现场证据。

## Evidence

- [被停止服务端日志的末尾，即团队看到的报错片段](evidence/group-signal.txt)
- [主进程收到 SIGTERM 时服务端内部的排空流程](evidence/how-the-drain-works.txt)
- [在有请求运行的情况下仅向主进程发送 SIGTERM](evidence/main-process-signal.txt)
- [运行中请求完成并返回后服务端正常退出](evidence/drain-finishes.txt)
- [排空全过程中客户端侧观测到的现象](evidence/what-the-client-saw.txt)
- [跳过排空直接退出的两种情形以及宽限期计算规则](evidence/two-exits-skip-the-drain.txt)

## Questions

1. 日志报告某个子进程以退出码 -15 崩溃。这个退出码代表什么，是谁发出的信号？
2. 阅读排空流程描述。哪个进程必须收到该信号，排空期间健康检查端点会如何响应？
3. 第二组采集在有请求运行时仅向单个进程发送信号。请从收到信号到进程退出，完整追踪这个请求的经历。
4. 团队提议拉长终止宽限期。是什么决定了合理的宽限期数值，为什么必须先设定输出长度上限？
5. 说出服务端跳过排空的两种情况，以及当前版本中环境变量名称上的陷阱。

## Walkthrough

1. **读懂退出码。** 负数退出码代表触发退出的信号编号，而 15 正是 SIGTERM。在第一份证据中，父进程刚记录自己收到 SIGTERM 并准备开始排空，同一秒内它的调度器子进程也死于同一个信号。两个进程不可能在同一瞬间收到同一信号，除非发送方针对的是整个进程组。罪魁祸首正是那个包装脚本。调度器先死一步，父进程发现子进程意外死亡，只能走崩溃路径：休眠 5 秒收集诊断信息后强杀整棵进程树。所有正在处理的请求都随着调度器一起死掉了。日志里的“崩溃”只是包装脚本制造的后果，并非服务端本身的故障。
2. **确认谁负责执行排空。** 手册描述了正确路径。收到 SIGTERM 时，HTTP 服务端设置 `gracefully_exit`，`/health` 随即开始返回 503。分词器管理器中的看门狗每 5 s 检查一次该标志，并每 5 s 打印一次剩余请求数，直到归零。随后它才向调度器发送 `ShutdownReq`，并留给它们 15 s 自行退出，超时再强杀。排空逻辑住在主进程里。一旦调度器自己先吃了 SIGTERM，它根本等不到关闭请求，排空也就无从谈起。
3. **跟踪干净的停机过程。** 在第二组采集中，探针在一个生成 3000 词元的请求正在运行期间，仅向服务主进程发送 SIGTERM。信号行出现后，解码批次依然继续推进；一秒后日志记下在停机期间收到健康检查并返回了 503。这个 503 正是编排器需要的信号：别再把新流量导进来了，这个 Pod 正在下线。十秒后请求顺利返回 200，看门狗记下剩余请求数为零，随后主进程正常退出。
4. **核对客户端侧的观测结果。** 信号发出前健康检查为 200，排空期间为 503，请求在 14.2 s 后完整收齐了全部 3000 个词元（完成原因为 `length`），且进程退出码为 0。没有任何数据丢失，整个服务在收到信号约十三秒后体面离场。
5. **排查跳过排空的两种退路。** 已经处于 `UnHealthy` 状态的服务会立即退出，设置了 `SGL_FORCE_SHUTDOWN` 的服务同样会立即退出。环境变量模块里声明了新名字 `SGLANG_FORCE_SHUTDOWN`，但兼容代码只把旧名字单向复制到新名字，导致这个版本里的看门狗仍然只认旧名字。只设置新名字毫无效果。手册通过阅读源码发现了这一点（并未实际运行验证），并将其标为疑似缺陷。同一份证据也给出了宽限期公式：必须大于单个请求达到输出上限的耗时，例如按每秒 30 词元生成 32K 词元回答就需要超过十八分钟。

## Resolution

引发故障的正是那个包装脚本。它把编排器发来的一个 SIGTERM 转发给了组内每个进程，导致调度器在父进程启动排空前先行死亡，迫使父进程报告了一起并非自己引起的崩溃。修复方式是让 `sglang serve` 直接成为容器的 1 号主进程（在脚本里用 `exec` 拉起，或直接设为容器入口点），确保编排器的信号只发给主服务进程。采集记录已经给出了证明：当信号只送达主进程时，那条 3000 词元的请求完整跑完，排空期间 `/health` 返回 503，最终退出码为 0。

接着按规矩设定停机时长。先限制 `max_tokens`，再把终止宽限期设得比单个满上限请求的耗时更长。如果不设输出上限，光把宽限期加到五分钟依然会切断所有耗时超过五分钟的回答。若需要在测试环境强制停机，请设置 `SGL_FORCE_SHUTDOWN=1`，不要只设新名字。至于网关重试方案应当放弃：正常排空是在已经持有 KV 缓存的 Pod 上把回答写完，而网关重试只会把请求送到另一个 Pod 上从第一个词元重头算起。

## Wrong turns

- "把终止宽限期拉长到五分钟。" 信号直接打中了调度器子进程，排空压根没启动。排空都没开始，给再长宽限期也没用；况且在不限制输出长度的前提下，宽限期只要短于单条最长回答还是会截断。
- "在网关层重试断开的流式请求。" 重试意味着在另一台 Pod 上把提示词和已生成词元全部重新算一遍，而优雅排空原本就能在原 Pod 上原地跑完。
- "在预发环境设置 SGLANG_FORCE_SHUTDOWN=1 来快速停机。" 在当前版本中看门狗读取的是 SGL_FORCE_SHUTDOWN，新名字不会生效；而且强制停机直接跳过排空，恰好复现了本次事故。
- "调度器崩溃了，去给推理引擎提缺陷单。" 退出码 -15 是被信号杀死的标志，不是内部异常。日志清楚记录了谁先死以及谁发的信号。

## Generalize

优雅停机是单发送方与单接收方之间的一份协议。先弄清哪个进程负责执行排空，确保信号只送达那个进程，再按系统允许的最长单个任务耗时来配置宽限期。最后一定要在有请求正在执行时实测一次停机并核对退出码，因为在空闲服务器上能正常退出的服务什么都证明不了。

## Taught in

SGLang 手册在[运维章节的停机部分](../../../manuals/sglang-101/sections/7-1-operating-sglang.md#graceful-shutdown-signal-the-main-process-only)记录了两种退出路径与环境变量命名陷阱，而[AI 的 SRE 课程](../../../phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md#runbooks-as-code)则给出了把这类日志解读固化为可重复检查的运维手册模板。
