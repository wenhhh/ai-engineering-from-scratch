---
id: reward-module-not-found-run-hangs
title: 奖励模块导入报错后永不停止的任务
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging]
tags: [rl, custom-reward, pythonpath, watchdog, run-queue, miles]
minutes: 20
lessons: []
manuals: [miles-101#s-write-a-custom-reward, miles-101#s-troubleshoot-by-symptom, miles-101#s-add-a-watchdog, miles-101#s-read-your-first-ten-steps]
practice: []
cheatsheet: []
related: [scenarios/dead-engine-and-watchdog]
updated: 2026-11-03
system:
  version: Miles main 08752a12 with its own SGLang 0.5.22 build
  model: Qwen/Qwen3-0.6B
  hardware: one GB10 with 128 GB of unified memory
source:
  - manuals/miles-101/capture/gpu/out-gb10/custom-rm-noenv-hang.txt
  - manuals/miles-101/capture/gpu/watchdog.sh
  - manuals/miles-101/sections/3-5-write-a-custom-reward.md
  - manuals/miles-101/sections/7-1-troubleshoot-by-symptom.md
  - manuals/miles-101/sections/1-2-add-a-watchdog.md
---

## Situation

一个团队向 GRPO 训练任务接入了自定义奖励函数。该函数位于宿主机实验目录下的一个文件里，启动命令通过 `--custom-rm-path my_rewards.custom_rm` 指定它。任务队列在夜间拉起了作业。次日早上队列记录显示，作业因触及时间上限而以退出码 124 终止，且已完成步数为零。容器足足运行了大约两小时。

这台宿主机上还跑着之前事故留下来的看门狗脚本，用于在推演引擎挂死时自动停掉任务。这次看门狗并没有触发。一位同事据此认为引擎一切健康，把问题归咎于 GPU 太慢，并提议把超时限制翻倍后重跑。

## Evidence

- [任务队列为本次运行记下的记录](evidence/queue-record.txt)
- [带有时间戳的首尾日志行以及日志总行数](evidence/log-span-and-size.txt)
- [日志中每一分钟出现的 503 报错统计](evidence/errors-by-minute.txt)
- [推演执行器抛出的异常](evidence/the-exception.txt)
- [采集套件为本次运行生成的摘要](evidence/kit-summary.txt)
- [看门狗脚本的计数判定规则](evidence/watchdog-rule.txt)

## Questions

1. 退出码是 124 且完成步数为零。在打开日志之前，这两个数字组合能告诉你什么信息？
2. 日志高达 183,248 行。这属于卡死、崩溃还是其他情况？你应当先看日志的哪一段？
3. 按分钟统计 503 行数并手工推演一遍看门狗规则。看门狗没有停掉这个任务，是它的判断失误吗？
4. 阅读异常堆栈。是哪个进程抛出的异常，为什么少传一个环境变量会影响到那个进程？
5. 报错之后 Miles 依然继续空转。哪道第二防线本可以拦下这次运行，它盯住的是什么指标？
6. 在下次尝试启动前需要先跑什么检查，哪一行日志能证明修复已经生效？

## Walkthrough

1. **查看队列记录。** 队列在 00:19:01 启动作业，在 02:17:10 记下 `RC 124` 与 `steps=0`。退出码 124 是队列在自身超时上限到达时强行杀掉作业写下的状态码。这说明任务既没有自行退出，也在两小时内一步都没跑完。再给更多时间，步数也绝不会增加。
2. **查看首尾时间与日志体积。** 第一条带时间戳的日志在 00:19:02，最后一条在 02:17:06，整份日志长达 183,248 行。一个连续两小时写出十几万行日志的任务显然不是睡着了，而是在忙着做某件非训练的事。真正的病根在日志开头，而不是结尾。
3. **亲手算一遍看门狗计数。** 整份日志一共只有 44 行 `503 Service Unavailable`，其中 40 行集中在 00:24 这一分钟，另外 4 行在 00:25 这一分钟。看门狗每隔 30 s 检查最近 60 s 的日志，只有计数超过 100 才会记一次违例，并且需要连续 10 次违例才会杀进程。这次运行连一次违例都没触发。看门狗没出错：推演引擎根本没死，健康的引擎也完全可能偶尔冒出这种短时毛刺。
4. **阅读异常信息。** 在 00:21:09，推演执行器记下某个推演任务抛出了 `ModuleNotFoundError: No module named 'my_rewards'`。对回答进行打分的逻辑运行在 Ray 工作进程中，导入正是从那里失败的。这行之后再也没有出现过 `rollout 0`，因为没有任何回答能完成评分。三分钟后那波 503 爆发跟这行根本没关系，只是干扰视线。
5. **找出漏传的配置项。** 套件摘要一针见血：启动命令传了 `--custom-rm-path my_rewards.custom_rm`，却漏掉了 `-e PYTHONPATH=/root/lab`。容器内部把实验目录挂载在 `/root/lab`，但如果环境变量里没写，Python 就不会去搜那个目录。启动器会把该环境变量透传给 Ray 工作进程，因此加上这一个设置就能在真正需要导入的进程里修好路径。
6. **看清为何没有任何机制拦停任务。** 手册记录了完全一致的实测现象：报出该错误后作业挂着空跑了两小时、零推演步进，而看门狗因为引擎只写了 44 行错误而未动手。看门狗盯的是单一故障模式，即死掉的引擎。无法给回答打分的任务表现完全不同：几乎不怎么报引擎错误，但训练步数毫无进展。

## Resolution

本次训练任务在第一次推演阶段就因为工作进程搜索路径里找不到奖励模块而直接卡死失效，原因是 Ray 工作进程的 Python 搜索路径缺少模块路径。停掉容器，在 `MILES_EXTRA_ARGS` 旁边补上 `-e PYTHONPATH=/root/lab` 后重启。动手前，先按手册里的单行命令在容器内实测一次导入与打分，正常应当打印 `1.0`；再用十个手工标注过分数的回答测试该函数，测试集里要包含空回答以及在长度上限处被截断的回答。

证明修复生效的那一行日志是第一条 `rollout 0`，上面应当带有你的函数算出的 `rollout/raw_reward`。接着给任务队列补充两条规则：将带有 `steps=0` 的超时退出直接归类为故障而非运行缓慢；凡是启动十分钟内仍未打印 `rollout 0` 的任务一律强行终止，手册已指出这是引擎或训练器根本没跑起来的信号。

## Wrong turns

- "看门狗漏掉了死掉的引擎，把它的阈值调低。" 整个两小时里日志只写了 44 行错误，还全挤在两分钟内。而每条提示词生成 16 个回答的健康运行曾在一分钟里写出过 2,209 行。把阈值压低到能抓住 44 行，不仅会让看门狗在健康突发流量下误杀，而且依然抓不住这个后半程彻底安静的空转任务。
- "把超时时间翻倍再重跑一次。" 日志都已经滚到 183,248 行却一步没完。多给时间只会多攒几倍垃圾日志，步数照旧是零。
- "把奖励文件打包重新构建进镜像里。" 下次只要改一下奖励函数就得重打镜像。启动器本来就会把 `PYTHONPATH` 透传给 Ray 工作进程，启动命令里加一个环境变量就够了。
- "把奖励函数改成普通同步函数，这样导入更简单。" 导入是在解析模块名阶段就失败的，压根没执行到函数。况且改成普通函数会在后续以另一种方式报错，因为 Miles 会对返回值执行异步等待。

## Generalize

无法启动核心工作却又不会自行退出的作业是代价最高的故障，因为它会吃光整段配额却不给出任何有效信号。每一道守卫脚本都只针对一种故障形态：死引擎守卫盯着报错计数，而导入失败几乎不产生这类报错。务必为进度本身加上守卫（比如限定截止时间前必须跑出第一步），把队列退出码当作诊断数据来读，并且永远从日志开头去读，第一条关键异常就躺在那里。

## Taught in

Miles 手册在[自定义奖励章节](../../../manuals/miles-101/sections/3-5-write-a-custom-reward.md)给出了自定义奖励所需的两项配置并记录了这次空转挂起，在[故障排查章节](../../../manuals/miles-101/sections/7-1-troubleshoot-by-symptom.md)收录了该症状，在[看门狗章节](../../../manuals/miles-101/sections/1-2-add-a-watchdog.md)建立了错误计数规则，并在[前十步观测章节](../../../manuals/miles-101/sections/1-3-read-your-first-ten-steps.md)提出了首步缺失的十分钟终止原则。
