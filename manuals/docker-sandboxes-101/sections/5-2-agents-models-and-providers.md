# 智能体、模型与提供商

> `agents` 是唯一必需的顶级配置块，模型引用可写为 `provider/model` 或引用 `models` 中的名称，而 `providers` 用于定义可复用的端点（如 Docker Model Runner）。

打开 `capture/fixtures/agents/files.yaml`，你会看到智能体上写着 `model: local`，`models` 下定义了 `local`，其中又指明 `provider: dmr`。而另一份文件 `dmr.yaml` 额外增加了带有 URL 的 `providers` 块，它的运行却从未经过录像代理。

读完本节后，你可以从智能体的 `model` 值一路追踪到最终调用的端点，并准确预测 `auto` 会选中哪款模型。

## 智能体文件及其 Schema {#s-agents-models-and-providers-the-file-and-its-schema}

**智能体文件（Agent file）：** 符合 Docker Agent v16 `agent-schema.json` 规范的 YAML 或 HCL 文档。其根对象允许 16 个键，且仅强制要求一个：`agents`，即至少包含一个智能体的配置映射 {{schema agents}}。拼写错误的顶级键会导致加载直接失败，因为解析器会拒绝所有未知顶级键 {{docs-agent Configuration Overview}}。

`version` 在 schema 枚举中取值为 `"0"` 至 `"16"`，不过同一份文档页面目前仍写着当前版本为 `15` {{docs-agent Configuration Overview}}。实录文件声明 `"16"` 且能正常加载，因此本手册以 schema 为准。加载旧版配置时，Docker Agent 会自动迁移到最新 schema {{docs-agent Configuration Overview}}；通过 `share pull` 从 `agentcatalog/pirate` 拉取的智能体声明的便是 `version: "2"` 并内联了 `openai/gpt-4.1`（`16-share-pull-agent.yaml`）。

```listing
title: 单智能体实录使用的智能体文件
source: capture/fixtures/agents/files.yaml
lang: yaml
note: 全文完整未删节。会话、评估与分享章节均复用同一文件。
---
version: "16"

agents:
  root:
    model: local
    description: Lists the files of a small repository and counts lines.
    instruction: |
      You answer questions about the files in the working directory.
      Use the tools to look; never guess. Answer in one sentence that
      names the files and gives the line count.
    max_iterations: 8
    toolsets:
      - type: filesystem
      - type: shell

models:
  local:
    provider: dmr
    model: ai/qwen3:4b
    temperature: 0
```

## 智能体配置键 {#s-agents-models-and-providers-agent-keys}

**智能体（Agent）：** `agents` 下的一个条目，以键名作为标识。除非通过 `--agent` 另行指定，默认启动团队中的第一个智能体 {{help-agent docker-agent run}}。Schema 的 `AgentConfig` 定义了全部可用键，以下是实录文件用到或依赖的核心键：

| 键名 | 实录中的写法 | Schema 规则 |
|---|---|---|
| `model` | `local`、`qwen`、`dmr/ai/qwen3`、`openai/gpt-4.1` | 模型名称或 `provider/model` {{schema AgentConfig}} |
| `instruction` | 所有文件中均为多行块字符串 | 系统提示词：单个字符串，或用空行拼接的字符串列表 |
| `max_iterations` | `files.yaml` 中为 `8`，`writer` 为 `3` | 不小于 0 的整数 |
| `max_consecutive_tool_calls` | 未显式设置 | 中止前允许连续相同调用的次数，0 表示默认值为 5 |
| `redact_secrets` | 未显式设置 | 默认 `true`：内置钩子会在三个钩子事件上脱敏密钥 |
| `toolsets`、`sub_agents`、`handoffs`、`hooks` | 见 `files.yaml`、`team.yaml`、`guarded.yaml` | 详见[工具集](#s-toolsets-and-mcps)、[委派](#s-sub-agents-transfer-task-and-background-agents)与[权限](#s-permissions-safety-and-hooks) |

## 模型引用方式 {#s-agents-models-and-providers-model-references}

**模型引用（Model reference）：** 智能体上 `model` 字段的值，支持五种写法：

- 内联 `provider/model`，例如 `greeter.yaml` 中的 `dmr/ai/qwen3` {{docs-agent Models}}。
- `models` 下的具名条目（如 `local`），集中配置 `provider`、`model` 及 `temperature: 0` 等参数。
- `first_available` 列表：在加载时选取第一个已配置好凭据的候选模型 {{docs-agent Models}}。
- 合金模式（alloy）：用逗号分隔两个模型引用，运行时在同一次对话中交替使用。
- `auto`：优先选用第一个已配置凭据的云端提供商，否则选用已拉取的 Model Runner 模型 {{docs-agent Set Up a Model}}。

`run --model [agent=]provider/model` 可在单次运行中临时替换模型引用 {{help-agent docker-agent run}}。在实录 Mac 上仅拉取了 4B 标签时，`doctor` 将 `auto` 解析为 `dmr/docker.io/ai/qwen3:4b`（`25-doctor.txt`）；没有 Model Runner 时则指向 `dmr/ai/qwen3:latest` 并报错没有可用模型（`16-doctor.txt`）。

## providers 与 Model Runner 端点 {#s-agents-models-and-providers-providers-and-the-model-runner-endpoint}

**提供商定义（Provider definition）：** `providers` 下的条目，指定底层 `provider`（默认为 `openai`）、`base_url`、`token_key` 以及供其下模型继承的默认参数 {{docs-agent Provider Definitions}}。

```listing
title: 指向 Docker Model Runner 的具名提供商
source: capture/fixtures/agents/dmr.yaml
lang: yaml
note: agents 块已删节。
---
version: "16"

providers:
  runner:
    provider: dmr
    base_url: http://localhost:12434/engines/llama.cpp/v1

models:
  qwen:
    provider: runner
    model: ai/qwen3:4b
    temperature: 0
…
```

`files.yaml` 只写了 `provider: dmr` 而省略 `base_url`，此时 Docker Agent 会自动探测 DMR 端点 {{docs-agent Docker Model Runner}}——它通过运行 `docker model status --json` 实现，当没有 Docker 守护进程响应时，`16-dry-run.txt` 就在错误信息里打印出了这条命令。由于 eval 容器内没有 `docker` CLI，同一套自动探测在评估容器中也会失败，详见[评估一节](#s-session-db-sessions-diff-and-eval)。

显式指定 `base_url` 的 `dmr.yaml` 正常回答了 `Hello`（[见实录](manuals/docker-sandboxes-101/capture/out/25-run-dmr.txt)）。但该运行在每次采集中都只能实时请求，因为显式 `base_url` 会绕过 `--record` 代理导致录像带为空（[见采集说明](manuals/docker-sandboxes-101/capture/README.md)）。因此，只有在无法自动发现时才配置 `base_url`，需要录制录像带时请留空。

部分提供商 ID 也发生过变动：`doctor` 打印的是 `fireworks-ai`、`togetherai` 与 `moonshotai`，而文档 Models 表格写的仍是 `fireworks`、`together` 与 `moonshot`。本手册采用 `doctor` 实际输出的 ID（[冲突 C58](#s-ref-sources-and-the-conflicts-register)），其余条目见[提供商参考表](#s-ref-providers-and-models)。`flavors` 下的具名补丁可在运行时通过 `--flavor` 覆写上述任意配置块 {{help-agent docker-agent run}}，采集套件未作实测。

```figure
id: fig-5-2
kind: structure
title: 模型引用通往 Model Runner 的两条解析路径
claim: `files.yaml` 将 `local` 解析到 `dmr` 提供商并由程序自行发现端点，而 `dmr.yaml` 则通过 `providers.runner` 解析到固定 URL。
caption: 请沿每一列自上而下阅读，从智能体一路追踪到端点。紫色框表示智能体条目，梅红色框表示模型与提供商条目，最底行展示 `doctor` 打印的 `auto` 决策结果。来自 capture/fixtures/agents/files.yaml、capture/fixtures/agents/dmr.yaml、capture/out/16-doctor.txt、16-dry-run.txt 与 25-doctor.txt。
```

```takeaways
- 为每份智能体文件写明 `version` 字符串，且顶级键只能选用 schema 允许的名称。
- 在 `models` 下具名定义模型，将 `temperature` 等参数集中管理。
- 仅在无法自动发现端点时才设置 `base_url`，因为它会绕过 `--record`。
- 依赖 `auto` 前先看一眼 `docker-agent doctor` 的 `auto` 判定行。
```

Sources: 参考来源：schema agents, AgentConfig (research/sources/agent-schema.json); docs-agent Configuration Overview, Models, Set Up a Model, Provider Definitions, Docker Model Runner (research/sources/docs-docker-agent.md, pages configuration/overview, concepts/models, getting-started/set-up-a-model, providers/custom, providers/dmr); help-agent docker-agent run (research/sources/help-docker-agent.md); conflict C58 (research/conflicts-register.md); capture/README.md; capture/fixtures/agents/files.yaml, dmr.yaml, greeter.yaml; capture/out/16-doctor.txt, 16-dry-run.txt, 16-share-pull-agent.yaml, 25-doctor.txt, 25-run-dmr.txt
