---
id: the-sandbox-stopped-itself
title: 沙箱自行停止运行
card: scenarios
kind: incident
level: 1
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, debugging]
tags: [sandbox, lifecycle, auto-stop, daemon-log]
minutes: 15
lessons: []
manuals: [docker-sandboxes-101#s-sbx-run-create-stop-and-rm, docker-sandboxes-101#s-kit-tck-diagnose-and-the-claims-this-manual-checked]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: sbx v0.47.0
  model: none; shell commands inside the sandbox
  hardware: one Mac with the microVM runtime
source:
  - manuals/docker-sandboxes-101/capture/out/04-auto-stop.txt
  - manuals/docker-sandboxes-101/capture/out/04-prune.txt
  - manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md
  - manuals/docker-sandboxes-101/sections/7-4-kit-tck-diagnose-and-the-claims-this-manual-checked.md
---

## Situation

一名开发者在仓库里打开一个 Shell 沙箱，启动了一个耗时较长的依赖安装任务，然后合上终端去开会。一小时后，`sbx ls` 显示该沙箱状态为 `stopped`。安装没有完成，开发者查看的各处也都没有打印任何报错。开发者断定守护进程崩溃了，或者有人把沙箱删掉了，准备推倒重建。

你手上有两次列出的状态输出、该沙箱对应的守护进程日志行，以及另一天执行显式停止和清理命令的输出。

## Evidence

- [最后一个会话关闭前后的 sbx ls 输出](evidence/running-then-stopped.txt)
- [m101-demo 守护进程日志中的两条自动停止记录](evidence/the-daemon-log.txt)
- [一次显式停止、一次清理以及清理后的空列表](evidence/stop-prune-and-the-empty-list.txt)

## Questions

1. 沙箱是崩溃了、被删除了，还是正常停止了？哪份列表输出能够确定？
2. 守护进程日志里的两行分别说明发生了什么，日志级别是什么？
3. 停止之后哪些状态会保留下来，哪些不会？
4. 如何重新进入这个沙箱？如果执行 prune 会造成什么后果？
5. 如何在断开连接后让任务继续运行？

## Walkthrough

1. **查看状态。** 第一份列表显示 `running`，第二份显示 `stopped`。被删除的沙箱不会出现在列表里，而崩溃的守护进程也不可能正常响应 `sbx ls`。所以沙箱只是停止了。
2. **阅读守护进程日志。** 两行日志的级别都是 `INFO`，而不是错误。第一行说明自动停止的宽限期已到，运行时正在停止；第二行说明最后一个会话断开后，运行时已自动停止。触发条件正是关闭终端，因为那是最后一个活跃会话。每行日志都带有守护进程版本号，方便确认是哪个版本的行为。
3. **分清停止会保留什么。** 显式停止时输出了 `state preserved` 以及重新启动的命令。手册列出了停止后重启仍然保留的内容：已安装的软件包、Docker 镜像、配置变更、命令历史以及不在挂载点上的工作区文件。正在运行的进程并不在这个清单里，因此安装任务随微虚拟机（microVM）一起终止了。
4. **用正确的方式恢复。** 执行 `sbx run --name m101-demo` 即可重新连接并启动已停止的沙箱。执行 `sbx prune` 则会彻底删掉它：采集记录显示 prune 移除了两个已停止的沙箱并留下空列表，而且 `rm` 和 `prune` 还会一并删除绑定到该沙箱的密钥。
5. **有意识地保持后台运行。** 对已有沙箱执行 `sbx run -d`，就能在所有会话断开后依然保持运行，直到你主动停止或删除它。套件也可以声明 `long-running@1` 能力来达到同样效果。手册的声明台账将自动停止标注为"已实测但未见于文档"，因此不要指望官方文档页会提前提醒你。

## Resolution

守护进程是在最后一个会话关闭且经过宽限期后主动停止了沙箱，并在日志中以 INFO 级别如实记录。既没有发生崩溃，也没有人删除沙箱。开发者用 `sbx run --name` 重新进入沙箱，发现此前已安装完成的那部分软件包依然还在，于是继续完成安装即可。下次运行长任务时，改用分离模式（Detached）启动沙箱，这样就不会有"最后一个会话"断开触发停止。在真正决定销毁沙箱之前，不要把 prune 写进日常操作流程。

## Wrong turns

- "运行 sbx prune 清理干净，再重新创建沙箱。" prune 会把所有已停止的沙箱连同其状态和密钥一并删除。而你真正想找回的恰恰就是那个已停止的沙箱。
- "守护进程崩溃了。" 它不仅写下了两条 INFO 日志，还正常响应了列表查询。真崩溃的话根本不会有第二份列表输出。
- "用同样的名字新建一个沙箱。" 这个名字还属于那个已停止的沙箱，而且新建沙箱会丢失先前已安装的环境状态。应当直接重新连接它。

## Generalize

当你启动的某个环境不见运行时，先追问它是停止了、失败了还是被删除了，在动手重建之前先查看掌管其生命周期的组件日志。一个会自动停止空闲任务的平台下次依然会这么做。找到将其标记为长期运行的参数或能力声明，并在需要时显式启用。

## Taught in

[生命周期页](../../../manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md)记录了自动停止机制及停机保留的状态，[声明核查台账页](../../../manuals/docker-sandboxes-101/sections/7-4-kit-tck-diagnose-and-the-claims-this-manual-checked.md)给出了实测观察到但并无官方说明页背书的行为。
