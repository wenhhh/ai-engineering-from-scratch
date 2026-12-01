---
id: tracker-without-a-group
title: 一个让运行在启动时中止的追踪器参数
card: scenarios
kind: incident
level: 1
roles: [inference-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [screen, debugging]
tags: [rl, tracking, dashboard, secrets, miles]
minutes: 15
lessons: []
manuals: [miles-101#s-read-the-run]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: Miles main 08752a12 with its own SGLang 0.5.22 build
  model: Qwen/Qwen3-0.6B
  hardware: one GB10 with 128 GB of unified memory
source:
  - manuals/miles-101/capture/gpu/out-gb10/tracker-eval-checks.txt
  - manuals/miles-101/sections/5-1-read-the-run.md
---

## Situation

一支团队此前一直用 `grep` 从日志里查看最初几次运行的结果。在跑第一次长时间训练时，他们想要一个可视化仪表盘，于是在运行的额外参数中加上了 `--use-wandb --wandb-mode offline --wandb-project miles-lab`。结果任务一启动就因为 `NoneType` 和 `str` 的 `TypeError` 中止了，一行训练步日志都没来得及写出来。

一名队友把问题归咎于容器镜像，要求彻底删掉追踪器；另一名队友则想把团队的 API 密钥直接粘贴进额外参数里强行开启在线模式，理由是"就是离线模式把它弄坏的"。

## Evidence

- [开启追踪器但未填分组名称时的运行报错](evidence/the-crash.txt)
- [加上分组名称后的同一次运行](evidence/with-the-group.txt)
- [改用另一款追踪器运行同一配方](evidence/tensorboard.txt)
- [手册使用的追踪器参数及关于分组的规则](evidence/the-command-and-the-rule.txt)
- [在线运行所需密钥的正确存放位置](evidence/the-key-rule.txt)
- [另一款追踪器的启动参数](evidence/tensorboard-command.txt)

## Questions

1. 哪类代码缺陷会触发这种 `TypeError`，它能说明 GPU、推理引擎或镜像出了问题吗？
2. 究竟漏掉了哪个参数，日志里的哪两个迹象证明追踪器随后正常工作了？
3. 队友想把 API 密钥粘贴进运行参数里。说出这个密钥最终会暴露在其中的两个位置。
4. 哪款追踪器既不需要账号也不需要网络，它真正需要提供的是什么？
5. 团队现在有了仪表盘。他们为什么同时还要保留原始日志？

## Walkthrough

1. **先读懂报错信息。** `TypeError: unsupported operand type(s) for +: 'NoneType' and 'str'` 表示 Python 正在把一个字符串和 `None` 值拼接。也就是说，某个没人传入的配置项正在被拼进名称字符串里。这一行跟 GPU、引擎或模型权重毫无关系。运行甚至没走到第一步，因此当时执行的只有追踪器初始化代码。
2. **查看跑通的那次运行。** 同样的配方加上 `--wandb-group plain` 后，顺利记录下了 `step 0` 和 `step 1`。日志打印出 `W&B offline mode enabled. Data will be saved locally.`，追踪器目录中也与调试日志并排生成了 `offline-run-` 文件夹。手册明确规定了这条规则：必须保留 `--wandb-group`，否则运行就会在启动阶段以完全相同的报错终止。
3. **查看另一款追踪器。** 同样的配方改用 `-e TENSORBOARD_DIR=/root/lab/runs/plain/tb` 和 `--use-tensorboard` 后，日志打印 `Saving tensorboard log to /root/lab/runs/plain/tb.`，并写出了两个事件文件。这款追踪器只需要一个目录和一个开关参数，不需要账号也不需要联网，直接在宿主机用 `tensorboard --logdir` 就能查看。
4. **阅读密钥存放规则。** 如果确实需要在线运行，只需去掉 `--wandb-mode offline`。千万别把密钥写进命令行，因为命令会进入 Shell 历史记录和进程列表，而且启动器还会把完整命令行打印进日志。正确的做法是把 `WANDB_API_KEY=<your key>` 放进权限为 600 的文件，通过 `--env-file` 传入。额外参数恰恰是绝对不能放密钥的地方。

## Resolution

这次崩溃纯粹是因为漏了一个参数：`--wandb-group`。补上这个参数，在需要联网账号之前继续使用离线模式，并核对日志里的 `W&B offline mode enabled` 提示行与 `offline-run-` 文件夹这两个迹象。随后运行就能像检查记录那样顺利走到 `step 0` 和 `step 1`。如果团队没有追踪器账号，只需改用 TensorBoard（配好目录和单个参数），并在宿主机打开对应目录即可。

无论采用哪种方案，都要保留原始日志。手册里引用的每一项数值都来自日志，而当运行中断时，第一个异常堆栈也正躺在日志里。

## Wrong turns

- "镜像坏了，把追踪器删掉。" 同一个镜像跑同一套配方，只多加了一个参数就顺利运行到了 `step 1`。报错指出的是缺少配置值，不是缺少依赖库。
- "把 API 密钥粘贴到额外参数里强行开启在线模式。" 离线模式根本不是诱因，而且启动器会把完整命令写进日志，这么做会让密钥同时暴露在日志、Shell 历史和进程列表里。
- "有了仪表盘就不需要日志了。" 仪表盘展示的是训练指标，而启动信息、引擎输出以及异常中断时的第一现场堆栈都保存在日志中。

## Generalize

启动时因 `None` 引发的类型错误通常是漏填配置所致，最快的排查方式就是把自己的命令和文档里的示例命令逐项对照。机密信息必须放进只有本人可读的文件里并通过环境变量注入进程，绝不要放进会被启动器回显的命令行参数中。仪表盘只是多了一个观测视图，日志才是完整的事实记录。

## Taught in

Miles 手册在[解读运行结果页](../../../manuals/miles-101/sections/5-1-read-the-run.md)给出了追踪器命令、分组参数规则与密钥存放规范。
