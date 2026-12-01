---
id: eval-failed-with-zero-cost
title: 两项评估全部失败，实际一项都没跑起来
card: scenarios
kind: incident
level: 3
roles: [ai-evaluation-reliability-engineer, agentic-ai-engineer]
rounds: [debugging, design-review]
tags: [agents, evals, judge-model, containers, model-runner]
minutes: 25
lessons: []
manuals: [docker-sandboxes-101#s-session-db-sessions-diff-and-eval, docker-sandboxes-101#s-dmr-compose-models-and-the-mcp-gateway-service]
practice: []
cheatsheet: []
related: [scenarios/first-divergence-at-turn-zero]
updated: 2026-11-03
system:
  version: docker-agent v1.149.0 and sbx v0.47.0
  model: ai/qwen3:4b through the local model runner, as the subject and as the judge
  hardware: one Mac, no GPU
source:
  - manuals/docker-sandboxes-101/capture/out/22-eval.txt
  - manuals/docker-sandboxes-101/capture/out/22-eval-run.json
  - manuals/docker-sandboxes-101/capture/out/22-eval-gateway.txt
  - manuals/docker-sandboxes-101/capture/out/22-eval-container-env.txt
  - manuals/docker-sandboxes-101/capture/out/22-eval-run-container-env.json
  - manuals/docker-sandboxes-101/capture/fixtures/evals/list-files.json
  - manuals/docker-sandboxes-101/sections/5-6-session-db-sessions-diff-and-eval.md
  - manuals/docker-sandboxes-101/sections/6-5-dmr-compose-models-and-the-mcp-gateway-service.md
---

## Situation

一项夜间任务使用本地模型作为裁判（judge），针对两份已保存的评估会话对文件操作智能体打分。昨晚任务打印出 `Errors: 2/2 evaluations failed` 以及总成本为零，并直接拦截了一个拉取请求（PR）。PR 作者被告知智能体能力发生了回退；作者回复称自己仅仅修改了指令中的一个词，要求查看失败会话，结果却一份会话都找不到。

值班工程师随后在命令上加了模型网关参数并重试，将其指向容器用来访问模型运行器的地址。但那次尝试还没开始运行任何评估就以退出码 1 中止，最后一行显示 HTTP 403。第三次尝试改用环境变量把同一地址传进评估容器内部，两次评估终于跑通。现在你来复盘这三次运行以及第三次输出的两项得分。

## Evidence

- [拦截拉取请求的首次评估运行输出](evidence/the-first-run.txt)
- [首次评估运行的汇总数据块](evidence/the-first-run-summary.txt)
- [第二次尝试：在命令行上直接指定模型网关参数](evidence/the-gateway-flag.txt)
- [第三次尝试：通过容器环境变量传递模型网关地址](evidence/the-container-variable.txt)
- [list-files 评估期望的工具调用清单](evidence/the-expected-tool-calls.txt)
- [智能体在 list-files 评估中额外发起的第二次工具调用](evidence/the-extra-call.txt)
- [不同调用方访问模型运行器使用的基础 URL](evidence/five-base-urls.txt)

## Questions

1. 首次运行输出称两项评估失败。输出里的哪些信息能告诉你究竟有没有任何评估真正运行过？
2. 为什么第二次尝试在第一项评估开始前就停了下来，那个 403 指向哪个组件？
3. 第三次尝试把命令行参数换成了环境变量。谁会读取这个变量，谁又不会读取它？
4. 第三次运行中的哪个数字真正反映了智能体的行为，智能体做了什么才得到这个分数？
5. 重写发布门禁，使“根本没跑起来”的评估无法被误判为能力回退并拦截拉取请求。

## Walkthrough

1. **查看每项判定结果下方的原因行。** 两项评估失败的原因完全一致：智能体容器以退出状态 1 失败，其标准错误输出称在路径中找不到 `docker` 可执行文件，因此无法获取模型列表。评估镜像里的智能体试图通过 docker 命令行寻找模型运行器，而固定版本的发布镜像中根本没有打包 docker 命令行。智能体从未回答过任何提示词，没有任何内容进入评分环节。
2. **阅读汇总数据块。** `failed_evals` 为 2，而其余所有计数全为 0：`total_cost`、`sizes_total`、`tools_count`、`relevance_total`，且 `sessions` 为 null。失败计数非零但汇总计数全零且没有会话记录，表明评估根本没有启动，而不是智能体答得不好。
3. **分析加网关参数的第二次尝试。** 命令行参数改写了整个命令的模型访问地址。然而系统会先校验裁判模型，且裁判运行在宿主机上而不是容器内。宿主机无法解析仅限容器使用的内部域名，导致裁判检查收到 HTTP 403，整条命令在还没创建任何容器前就以退出码 1 退出。403 报错指向的是裁判请求，而不是被测智能体。
4. **分析注入容器变量的第三次尝试。** `-e DOCKER_AGENT_MODELS_GATEWAY=...` 仅在评估容器内部生效，裁判依然沿用它的宿主机地址。于是两项评估全部跑了起来：sizes 2 项通过 2 项，relevance 2 项通过 2 项，工具调用平均 F1 达到百分之 83.3。不过其中一项评估仍然判定未通过，原因是 `tool calls score 0.67`。
5. **对照期望调用与多出的那次调用。** `list-files` 评估期望一轮助手回复中包含一次 `list_directory` 调用。智能体先发起了这次调用，紧接着又发起了第二次调用，用 `shell` 执行 `wc -l README.md`。期望 1 次调用、实际 2 次调用，F1 恰好是 0.67。这是三次运行中唯一真正说明智能体行为的数字：它比已保存的基线会话多做了一步。
6. **核对基础 URL 对照表。** 同一个模型运行器针对不同调用方有不同的基础 URL：宿主机进程使用 `localhost:12434`，普通容器使用 `model-runner.docker.internal`，而沙箱内智能体则经由沙箱代理转发。裁判与被测对象运行在两个不同的网络空间里，因此必须各自使用对应的地址。

## Resolution

拦截拉取请求其实是一起基础设施故障。评估容器找不到模型运行器，第一次运行根本没有打出任何有效分数。修复方式正是第三次命令：用 `-e` 把网关地址单独传给评估容器，同时让宿主机上的裁判保留自己的本地地址。第三次运行的数据证明修复有效：两项评估全部执行完毕，sizes 2/2、relevance 2/2、工具调用 F1 为百分之 83.3；总成本仍显示零只是因为本地模型本身不产生计费，在本地运行器上不能用成本判断评估是否执行，而必须看各项总量与会话列表。

发布门禁也随之做出两项调整：只要错误计数大于 0，就直接将任务判定为环境故障（broken），绝不报作能力回退；门禁只依据真正跑通的评估结果判断是否回退。至于剩下的那个 0.67 分，则需要人工做出产品决策：智能体在列目录后主动用 `shell` 统计了文件行数。如果这是预期行为，就把第二次调用加入基线会话的期望列表；如果不希望它多做这一步，就修改指令约束。无论哪种选择，这次评估都完美履行了职责：精准抓出了与基线会话不一致的额外调用。

## Wrong turns

- "智能体能力回退了，直接回退这个拉取请求。" 评估根本没有运行。两项失败都是容器环境错误，汇总里所有统计总量均为 0，且 `sessions` 为 null。
- "在命令上加上网关参数，好让容器找到运行器。" 该命令行参数会同时改写裁判模型的地址，而裁判跑在宿主机上无法访问仅容器可见的主机名，导致评估还没起步就先报 403。
- "把 docker 命令行打进重编的评估镜像里。" 发布镜像版本是锁定的，而且容器缺的不是二进制文件，而是服务地址。评估命令本来就提供了 `-e` 用于向容器传入地址。
- "直接把那次 shell 调用加进期望列表算了。" 在改动测试预期前，必须先确认这个额外动作究竟是不是业务想要的。评估存在的意义正是捕获偏离预期的行为。

## Generalize

评估结果包含两个层面：评估本身是否成功跑完，以及被测对象得了多少分。总量全零与会话为空意味着第一层已经失败，因此看判定结果前必须先读它下面的报错原因，并在发布门禁中严格区分“环境错误（error）”与“能力失败（failure）”。同时牢记裁判模型与被测智能体可能位于不同运行位置，各自需要适配其网络位置的访问地址。

## Taught in

[评估章节](../../../manuals/docker-sandboxes-101/sections/5-6-session-db-sessions-diff-and-eval.md#eval)记录了这三次尝试，而[模型运行器章节](../../../manuals/docker-sandboxes-101/sections/6-5-dmr-compose-models-and-the-mcp-gateway-service.md#docker-model-runner-on-port-12434)则给出了各类调用方对应的基础 URL 映射表。
