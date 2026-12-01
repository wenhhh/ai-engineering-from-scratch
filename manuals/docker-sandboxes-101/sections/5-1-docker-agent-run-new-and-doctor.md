# docker-agent run、new 与 doctor

> `docker-agent run` 加载智能体文件并在带或不带终端的情况下驱动执行循环，`doctor` 告知 `auto` 将会选用哪个模型，而 `new` 则依赖终端。

同事发给你一份智能体文件与一条运行命令。你手头没有 API 密钥，只有装好 Model Runner 的 Docker Desktop，你想在打开聊天窗口之前先验证该文件能否跑通。

读完本节后，你可以无终端运行智能体文件、读懂它的事件流，并查询 `doctor` 会为 `auto` 选择哪款模型。

## run 接收的参数 {#s-docker-agent-run-new-and-doctor-what-run-takes}

**智能体引用（Agent reference）：** `docker-agent run` 的第一个参数，可以是 `.yaml`、`.yml` 或 `.hcl` 文件、镜像仓库引用、别名，或留空不传 {{help-agent docker-agent run}}。留空时，`run` 会依次读取当前目录的 `docker-agent.yaml`、`docker-agent.yml` 或 `docker-agent.hcl`，若均不存在则使用内置默认智能体 {{docs-agent CLI Reference}}。`coder` 是第二个内置智能体，而 `alias add` 可以把文件或引用连同 `--safety` 等运行选项一起存为别名 {{help-agent docker-agent alias add}}。

镜像仓库引用的行为与本地文件一致。`24-run-ref.txt` 运行 `localhost:15000/m101/agent:v1` 并打印出与本地文件完全相同的回答，详见[share push 与 share pull 一节](#s-share-push-and-share-pull)。后续每个位置参数都是一条用户消息，按顺序作为多轮对话输入；传入 `-` 则从标准输入读取消息 {{help-agent docker-agent run}}。

## --exec、--json 与 --last {#s-docker-agent-run-new-and-doctor-exec-json-and-last}

**无头运行（Headless run）：** 即 `run --exec`，将结果写入标准输出且不启动 TUI 界面。`--json` 按每行一个 JSON 事件输出，`--last` 则只打印最终回答 {{help-agent docker-agent run}}。采集脚本使用上述几种组合分别运行了[文件智能体](manuals/docker-sandboxes-101/capture/fixtures/agents/files.yaml)并传入相同的两条消息。

```listing
title: 携带两条消息的 run --exec --last 输出
source: capture/out/18-run-last.txt
lang: text
note: 全文完整未删节。--fake 标志会回放已录制的模型回答，具体机制见会话一节。
---
$ docker-agent run --exec --working-dir fixtures/repo --last --fake work/cassettes/18-files fixtures/agents/files.yaml 'List the files in the working directory.' 'How many lines does README.md have? Count them with a shell command.'
README.md has 1 line.
[exit 0]
```

```listing
title: 同一次运行启用 --json 后 67 条事件中的三条
source: capture/out/18-run-json.ndjson
lang: jsonl
note: 节选自文件第 5、13 与 24 行，tool_call 事件在调用体之后、tool_definition 之前截断。
---
{"message": "List the files in the working directory.", "session_id": "<uuid>", "session_position": 0, "timestamp": "<ts>", "type": "user_message"}
{"agent_name": "root", "timestamp": "<ts>", "tool_call": {"function": {"arguments": "{\"path\": \".\"}", "name": "list_directory"}, "id": "<call-id>", "type": "function"}, "tool_definition": …
{"agent_name": "root", "content": "The working directory contains 1 file: README.md (1 line).", "message_id": "<uuid>", "session_id": "<uuid>", "timestamp": "<ts>", "type": "agent_choice"}
```

该文件还包含 `team_info`、`toolset_info`、`tool_call_response`、`token_usage` 与 `stream_stopped` 等事件类型。第二轮对话暴露了无头运行的边界：模型请求调用 `shell` 执行 `wc -l README.md`，运行时触发了 `tool_call_confirmation`；由于没有交互终端予以确认，工具返回了 "The user rejected the tool call."，模型随后改用 `read_file` 完成任务（[见对话记录](manuals/docker-sandboxes-101/capture/out/18-transcript.txt)）。[权限、--safety 与钩子一节](#s-permissions-safety-and-hooks)将解释该调用为何触发确认。

## 贯穿全部实录的模型 {#s-docker-agent-run-new-and-doctor-the-model-in-every-recording}

文档称 Docker Agent 默认使用 `ai/qwen3` {{docs-agent Set Up a Model}}。未检测到 Model Runner 时，`doctor` 会把 `auto` 解析为 8B 标签 `ai/qwen3:latest`（`16-doctor.txt`）。但在实录 Mac 上两次拉取该标签都在最后一个 5.03 GB 数据块后因摘要不匹配而失败（`25-model-pull-latest.txt`）。因此采集套件的所有智能体文件均改用同一仓库的 4B 标签 `ai/qwen3:4b`。它是一个推理模型，会在每次作答前流式输出数千个思考 token；`--exec` 会将它们打印出来，采集脚本已将其折叠为单行提示，例如 `[... 299 lines of model reasoning cut by run.py ...]`（`18-run-exec.txt`）。

## doctor 与 models {#s-docker-agent-run-new-and-doctor-doctor-and-models}

`doctor` 负责检查提供商凭据、Docker Model Runner 是否可达、`auto` 选择结果，以及当传入智能体文件时该文件所需的环境变量；发现问题时以非零退出码结束 {{help-agent docker-agent doctor}}。采集套件分别在无 Docker 守护进程和 Model Runner 就绪两种情况下运行了该命令。

```listing
title: 无 Docker 守护进程时的 doctor 输出
source: capture/out/16-doctor.txt
lang: text
note: 全部显示为 not set 的 20 行提供商记录与完整的 runner 错误信息已删节。
---
$ docker-agent doctor
…
Docker Model Runner
  Status: unreachable: docker --config=$HOME/.docker --context=m101-no-daemon model status --json: …
…
Model auto-selection
  auto -> dmr/ai/qwen3:latest

Issues
  - no usable model: no provider credential was found and Docker Model Runner is unreachable; …
Error: 1 issue(s) found
[exit 1]
```

```listing
title: Model Runner 就绪且已拉取一个模型时的 doctor 输出
source: capture/out/25-doctor.txt
lang: text
note: 用户配置行与 20 行提供商记录已删节。
---
$ docker-agent doctor
…
Docker Model Runner
  Status: reachable, 1 model(s) pulled:
    - docker.io/ai/qwen3:4b

Model auto-selection
  auto -> dmr/docker.io/ai/qwen3:4b

No issues found.
[exit 0]
```

没有运行器时，`auto` 仍显示 `dmr/ai/qwen3:latest` 并列出不可用原因；当运行器就绪时，`auto` 选中已拉取的模型，这符合提供商文档的规则：自动选择优先使用本地已安装的模型 {{docs-agent Docker Model Runner}}。即使没有守护进程，`models list` 也会打印一行 `dmr ai/qwen3:latest`（`16-models.txt`）。`setup` 是交互式配置向导，提供四条路径：写入 `~/.config/cagent/.env` 的提供商密钥、拉取 Model Runner 模型、自定义 OpenAI 兼容端点，以及 Claude Code 运行时 {{help-agent docker-agent setup}}。

## new {#s-docker-agent-run-new-and-doctor-new}

`new` 通过问答生成智能体文件，传入描述参数可跳过初始提示词问答 {{help-agent docker-agent new}}。其 `--model` 接受 anthropic、openai、google、dmr 或自定义提供商，DMR 的 `--max-iterations` 默认为 20（[冲突 C66](#s-ref-sources-and-the-conflicts-register)）。实录中在无控制终端下带描述运行 `new` 时，命令因无法打开 `/dev/tty` 而中止，未生成任何文件（`17-new-agent.yaml`）。

```listing
title: 无终端条件下带描述运行 new
source: capture/out/17-new.txt
lang: text
note: 欢迎横幅与遥测提示已删节。
---
$ docker-agent new --model dmr/ai/qwen3:4b 'an agent that greets the user and names one fact about Docker sandboxes'  (in work/, without a controlling terminal)
…
Error: bubbletea: error opening TTY: bubbletea: could not open TTY: open /dev/tty: device not configured
[exit 1]
```

[图 5.1](#fig-5-1) 将单次运行的全部环节汇总在一页之中。

```figure
id: fig-5-1
kind: flow
title: 一次 docker-agent run 从配置文件到各项产物的完整流程
claim: `run` 加载智能体文件后在同一循环中交替执行模型调用与工具调用，并产出回答文本、事件流、会话记录以及（启用 `--record` 时的）录像带。
caption: 请自左上角开始阅读。梅红色实线表示模型调用，橄榄色虚线表示工具副作用，靛蓝色点线表示事件流，青色实线表示持久化存储记录；启用 `--fake` 时由录像带代替 Model Runner 应答。来自 capture/fixtures/agents/files.yaml、capture/out/18-run-json.ndjson 与 capture/out/18-cassette-head.txt。
```

```takeaways
- 运行前先跑 `docker-agent doctor`，核对 `auto` 行与退出码。
- 脚本自动化中使用 `--exec --json`，并预期需要审批的工具调用会默认失败。
- 在 CI 环境中请手工编写智能体文件，因为 `docker-agent new` 会尝试打开 `/dev/tty`。
- 在智能体文件中显式写明模型标签，不要在共享机器上依赖 `auto`。
```

Sources: 参考来源：help-agent docker-agent run, setup, doctor, new, alias add (research/sources/help-docker-agent.md); docs-agent CLI Reference, Set Up a Model, Docker Model Runner (research/sources/docs-docker-agent.md, pages features/cli, getting-started/set-up-a-model, providers/dmr); conflict C66 (research/conflicts-register.md); capture/README.md; capture/fixtures/agents/files.yaml; capture/out/16-doctor.txt, 16-models.txt, 17-new.txt, 17-new-agent.yaml, 18-run-exec.txt, 18-run-last.txt, 18-run-json.ndjson, 18-transcript.txt, 18-cassette-head.txt, 24-run-ref.txt, 25-doctor.txt, 25-model-pull-latest.txt
