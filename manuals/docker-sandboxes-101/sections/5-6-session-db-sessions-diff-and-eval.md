# session.db、sessions diff 与 eval

> 每次运行都会作为记录存入同一个 SQLite 文件，录像带可重放其中的模型调用，`sessions diff` 用于定位首个产生分歧的工具调用，而 `eval` 则在容器中对已保存的会话进行评分。

你修改了智能体指令中的一行内容，想知道它是否还能完成同样的工作。实时模型每次回答的措辞都不尽相同，因此你需要能够重放和比对的运行记录。

学完本节后，你可以从录像带重放一次运行、按工具调用比对两次运行，并使用 `eval` 为智能体评分。

## 会话数据库 session.db {#s-session-db-sessions-diff-and-eval-session-db}

**会话（Session）:** 一次对话的完整记录，包含每条消息、工具调用、子智能体运行以及费用 {{docs-agent Sessions}}。除非通过 `--data-dir` 或 `-s` 指定其他位置，否则它位于数据目录下的 `session.db`（默认 `~/.cagent`）{{help-agent docker-agent run}}。`--session -1` 会按创建时间恢复最新的一次会话 {{docs-agent Sessions}}。

```listing
title: 本部分所有运行结束后生成的会话存储
source: capture/out/21-session-db.txt
lang: text
note: 节选了表清单、sessions 表的列定义，以及最新的五条标题记录。
---
$ sqlite3 work/data/session.db .tables  (python sqlite3)
generated_media_blobs generated_media_manifest migrations session_items sessions sqlite_sequence
…
$ sqlite3 work/data/session.db 'pragma table_info(sessions)'  (12 rows)
id created_at tools_approved input_tokens output_tokens title cost send_user_message max_iterations working_dir starred permissions agent_model_overrides custom_models_used thinking parent_id instruction_context safety_policy attributes origin

$ sqlite3 work/data/session.db 'select id, title from sessions order by created_at desc limit 5'
<uuid> | Running agent
…
```

该表共记录了 12 个会话：10 次独立运行，以及团队运行中产生的 2 个 `Transferred task` 子会话（带有父会话 ID，`19-transcript.txt`）。每个会话都会保存自身的 `safety_policy`，消息则存放在 `session_items` 中。最新的五条记录均为 `--exec` 运行，它们的标题都是 `Running agent`，而不是文档所描述的由首条消息生成标题 {{docs-agent Sessions}}。

## 录像带：--record 与 --fake {#s-session-db-sessions-diff-and-eval-cassettes-record-and-fake}

**录像带（Cassette）:** 一个 YAML 文件，记录 `docker-agent` 与模型之间的 HTTP 往返交互。`--record` 负责写入录像带，`--fake` 则在不调用任何真实模型的情况下进行重放 {{help-agent docker-agent run}}。`18-cassette-head.txt` 展示了其格式：顶层为 `version: 2`，随后是 `interactions`，每一项都包含发往 `localhost:12434` 的请求和流式返回结果。

```listing
title: 实录套件用于录制与重放的命令行标志
source: capture/run.py
lang: python
note: Kit 类的一个方法与一个模块级函数，中间部分已省略。DMR_URL 为 http://localhost:12434。
---
    def start_recording(self, name):
        if not self.record_cassettes and os.path.exists(cassette_path(name)):
            return None
        self.recorded.append(name)
        return ["--models-gateway", f"{DMR_URL}/engines", f"--record={CASSETTE_WORK}/{name}"]
…
def replay(name):
    return ["--fake", f"{CASSETTE_WORK}/{name}"]
```

实录过程中发现了四条帮助文本未写明的规则（[实录套件说明](manuals/docker-sandboxes-101/capture/README.md)）。`--record` 只能写成 `--record=PATH` 的形式；如果写成空格分隔的两个参数，后面的路径会被当成智能体引用。该路径相对于 `--working-dir` 解析，并会自动追加 `.yaml` 后缀。使用 `dmr` 提供商时，除非同时传入 `--models-gateway http://localhost:12434/engines`，否则录制代理会返回 400。

重放时会按请求体（body）精确匹配每一次请求。如果单轮对话同时发出两个工具调用，运行时会并行执行它们，并按完成顺序追加结果。这样下一次请求的请求体就会发生变化，导致重放返回 500（“requested interaction not found”）。因此，实录套件会要求每条消息只发起一次工具调用。

## 会话差异对比 sessions diff {#s-session-db-sessions-diff-and-eval-sessions-diff}

该命令比对的是工具调用序列，而不是助手回复的自然语言措辞 {{help-agent docker-agent sessions diff}}，报告会在出现第一处分歧时停止。

```listing
title: 帮助文档的示例写法、实际可用写法以及一次分歧比对
source: capture/out/21-sessions-diff.txt
lang: text
note: 未作删减。
---
$ docker-agent sessions diff -1 -2
Error: unknown shorthand flag: '1' in -1
[exit 1]

$ docker-agent sessions diff -- -1 -2
Comparing -1 (5 turns) against -2 (5 turns)

✅ Identical behaviour across all 5 turns.
[exit 0]

$ docker-agent sessions diff --fail-on-divergence -- -1 -3
Comparing -1 (5 turns) against -3 (6 turns)

❌ First divergence at turn 0 (after 0 matching turn(s)).
   -1 called:
     list_directory({"path": "."})
   -3 called:
     shell({"cmd": "echo m101-ok"})

Everything after this point is downstream of the divergence and is not compared.
Error: sessions diverged
[exit 1]
```

帮助文本自身的示例 `sessions diff -1 -2` 会失败，因为参数解析器会把 `-1` 当成命令行标志。必须在会话引用前加上 `--`。`-1` 和 `-2` 是 `files.yaml` 的两次重放（`21-two-runs.txt`），各有 5 个轮次，对应 `18-transcript.txt` 中的每次模型回复。`-3` 是 `guarded.yaml` 在受限模式下的运行，它首先调用了 `shell`。对完全一致的那对会话执行 `--json` 会输出 `{"turns_a": 5, "turns_b": 5, "turns_matched": 5}`（`21-sessions-diff.json`）。

## eval {#s-session-db-sessions-diff-and-eval-eval}

**评估会话（Eval session）:** 一种 JSON 格式的会话文件，包含用户消息、期望的工具调用序列以及一个 `evals` 配置块 {{docs-agent Evaluation}}。该配置块包含 `relevance` 相关性断言、`size` 规模限制和 `working_dir`。`eval` 会在容器中逐个重放这些会话，并计算工具调用 F1 分数、由裁判模型评估的相关性以及规模指标。

实录过程使用 `--judge-model dmr/ai/qwen3:4b` 尝试了三次才成功。不加额外参数时，两项评估均因 `exec: "docker": executable file not found in $PATH` 而失败，因为镜像 `docker/docker-agent:1.149.0` 内没有可用于定位 Model Runner 的 `docker` CLI（`22-eval.txt`）。加上 `--models-gateway http://model-runner.docker.internal/engines` 后，裁判模型校验首先返回 HTTP 403。文档解释了原因：LLM 裁判运行在宿主机上，而不是在评估容器内 {{docs-agent Evaluation}}，而宿主机无法解析该内部域名（`22-eval-gateway.txt`）。改用 `-e DOCKER_AGENT_MODELS_GATEWAY=…` 后，仅容器内部配置被改写，两项评估均顺利运行。

```listing
title: 成功跑通的 eval 命令与结果
source: capture/out/22-eval-container-env.txt
lang: text
note: 省略了加载日志与输出目录路径。
---
$ docker-agent eval fixtures/agents/files.yaml fixtures/evals --judge-model dmr/ai/qwen3:4b -c 1 -e DOCKER_AGENT_MODELS_GATEWAY=http://model-runner.docker.internal/engines --output work/eval-results-container-env
…
✓ Count the lines of README.md ($0.000000)
  ✓ size S
  ✓ tool calls
  ✓ relevance 1/1
✗ List the files in the working directory ($0.000000)
  ✓ size S
  ✓ relevance 1/1
  ✗ tool calls score 0.67
…
✅          Sizes: 2/2 passed (100.0%)
✅     Tool Calls: 83.3% avg F1 (2 evals)
✅      Relevance: 2/2 passed (100.0%)
…
```

第二项评估期望只调用一次 `list_directory`，但模型在后面又追加了一次 `shell` 调用，导致 F1 降至 0.67（`22-eval-run-container-env.json`）。两项评估会话均以 `"safety_policy": "autonomous"` 运行。帮助文本中的默认值为 `-c 10`，裁判模型为 `openai/gpt-5.6-terra`，而文档表格写的是 CPU 核心数和 `anthropic/claude-opus-5`。本手册以帮助文本为准（[冲突 C65](#s-ref-sources-and-the-conflicts-register)）。输出目录中生成了 `<run>.db`、`<run>.json` 和 `<run>.log`，但没有文档中提到的 `-sessions.json` 文件（`22-eval-results-ls-container-env.txt`）。

```figure
id: fig-5-6
kind: timeline
title: 同一轮次轴上的两次运行对比与两项 eval 评分
claim: `files.yaml` 的两次重放在全部 5 个轮次上完全一致，受保护配置在轮次 0 即出现分歧，而 `eval` 按工具调用为同一智能体打分。
caption: 上方三条轨迹请沿着轮次轴从左向右阅读，每个单元格对应一次模型回复；玫红色单元格表示首次出现分歧的位置，虚线单元格表示不再继续比对。下方各行展示 eval 评分结果。来自 capture/out/18-transcript.txt、20-restricted.txt、21-sessions-diff.txt 与 22-eval-container-env.txt。
```

```takeaways
- 使用相对会话引用时在其前面加上 `--`，例如 `sessions diff -- -1 -2`。
- 录制时使用 `--record=PATH` 并搭配 `--models-gateway`，并提示模型每条消息只调用一个工具。
- 在 CI 任务中使用 `sessions diff --fail-on-divergence` 作为门禁，它只比对工具调用而忽略文本措辞。
- 通过 `-e` 向评估容器传入模型网关地址，因为裁判模型仍留在宿主机上执行。
```

Sources: docs-agent Sessions, Evaluation (research/sources/docs-docker-agent.md，页面 features/sessions、features/evaluation); help-agent docker-agent run, sessions diff, eval (research/sources/help-docker-agent.md); 冲突 C65 (research/conflicts-register.md); capture/README.md; capture/run.py; capture/fixtures/agents/files.yaml, guarded.yaml; capture/fixtures/evals/count-lines.json, list-files.json; capture/out/18-cassette-head.txt, 18-transcript.txt, 19-transcript.txt, 20-restricted.txt, 21-session-db.txt, 21-sessions-diff.txt, 21-sessions-diff.json, 21-two-runs.txt, 22-eval.txt, 22-eval-gateway.txt, 22-eval-container-env.txt, 22-eval-run.json, 22-eval-run-container-env.json, 22-eval-results-ls-container-env.txt
