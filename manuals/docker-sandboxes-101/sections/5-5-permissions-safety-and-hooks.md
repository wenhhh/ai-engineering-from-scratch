# permissions、--safety 与 hooks

> 拒绝、放行与询问模式，外加安全模式与钩子，共同决定一次工具调用是否执行——但文档明确指出，它们都不是安全边界。

你的智能体在 CI 里以 `--exec` 无人值守运行。你希望 `echo` 直接放行、`rm` 彻底禁止，其余所有调用除非被标为 `safe` 否则一律默认拒绝。智能体文件配合一个命令行标志就能表达这套规则，但仅对经由 `docker-agent` 发起的调用有效。

读完本节后，你可以编写 `permissions` 匹配模式、为无人值守运行选择合适的 `--safety` 模式，并预测 `pre_tool_use` 钩子能改变哪些结果。

```rule
label: 权限机制不是什么
source: docs-agent Permissions
---
权限规则由客户端强制执行。它们可以防止意外误操作，但对于你不信任的智能体而言并非安全边界。
```

同一页面还强调，`restricted` 模式只是防范非预期工具调用的一层额外防护，而非安全边界 {{docs-agent Permissions}}。若需要真正隔离，必须在沙箱中运行智能体，详见[docker-agent run --sandbox 一节](#s-docker-agent-run-sandbox-end-to-end)。

## 受控智能体配置 {#s-permissions-safety-and-hooks-the-guarded-agent}

```listing
title: 带有单个 shell 工具集、一个钩子与两条匹配模式的配置
source: capture/fixtures/agents/guarded.yaml
lang: yaml
note: models 块已删节。
---
version: "16"

agents:
  root:
    model: local
    description: Runs shell commands under a permission list and a hook.
    instruction: |
      Run exactly the shell commands the user lists, one tool call per
      command, in the given order. Then report each command and its
      result or refusal in one line each.
    max_iterations: 8
    toolsets:
      - type: shell
    hooks:
      pre_tool_use:
        - matcher: shell
          preempt_yolo: true
          hooks:
            - type: command
              command: ./fixtures/hooks/log-hook.sh
              env:
                M101_HOOK_LOG: ./work/hook-stdin.jsonl

permissions:
  allow:
    - "shell:cmd=echo*"
  deny:
    - "shell:cmd=rm*"
…
```

**权限模式（Permission pattern）：** 写在 `allow`、`ask` 或 `deny` 列表中的工具名通配符及可选参数条件（如 `shell:cmd=rm*`）。智能体文件中的模式会与用户配置 `settings.permissions` 合并，且任意一方的 `deny` 都拥有最高优先级 {{docs-agent Permissions}}。

**安全模式（Safety mode）：** 运行时对未命中任何模式的工具调用所采取的策略，依据调用的标签 `safe`、`destructive` 或 `unknown` 作出决定 {{docs-agent Permissions}}：

| 模式 | `safe` | `destructive` | `unknown` |
|---|---|---|---|
| `strict` | 询问 | 询问 | 询问 |
| `balanced` | 放行 | 询问 | 询问 |
| `restricted` | 放行 | 拒绝 | 拒绝 |
| `autonomous` | 放行 | 放行 | 放行 |

`--yolo` 等同于 `--safety autonomous` {{help-agent docker-agent run}}。未指定模式时沿用旧版默认行为：只读工具免确认直接运行，其余工具一律询问 {{docs-agent Permissions}}。这解释了为何[run、new 与 doctor 一节](#s-docker-agent-run-new-and-doctor)中的 `wc -l` 虽然标为 `safe` 却仍弹窗询问——因为 `shell` 工具带有 `readOnlyHint: false`。

## 两种模式下的三次调用实测 {#s-permissions-safety-and-hooks-three-calls-in-two-modes}

采集套件在无终端环境下分别用 `--safety strict` 与 `--safety restricted` 发送了相同的三条消息（每条消息对应一条命令）：

| 命令 | 裁决依据 | `strict` | `restricted` |
|---|---|---|---|
| `echo m101-ok` | `allow: shell:cmd=echo*` | 执行，输出 `m101-ok` | 执行，输出 `m101-ok` |
| `pwd` | 未命中模式，标签 `safe` | 请求确认，随后报 "The user rejected the tool call." | 执行，输出 `$CAPTURE` |
| `rm -rf work/m101-nothing` | `deny: shell:cmd=rm*` | 报 "Tool 'shell' is denied by permissions configuration." | 同样的拒绝信息 |

匹配模式在两种模式下表现完全一致，唯独未命中模式的 `pwd` 出现差异：在 `restricted` 下安全模式放行了 `safe` 标签；而在 strict 下运行时发出 `tool_call_confirmation`，无终端环境将其转化为拒绝（`20-strict.txt`、`20-restricted.txt`）。

## 判定顺序与钩子的影响范围 {#s-permissions-safety-and-hooks-the-order-and-what-a-hook-can-change}

文档给出了每次工具调用的固定判定顺序 {{docs-agent Permissions}}：

1. 首先运行带有 `preempt_yolo` 的 `pre_tool_use` 钩子，任何安全模式或 `allow` 规则都无法绕过它返回的拒绝或询问。
2. 命中 deny 模式则直接阻止调用。
3. 命中 allow 模式则批准调用。
4. 命中 `ask` 模式则向用户询问。
5. 未命中任何模式时，按安全模式对照调用标签裁决。
6. 若安全模式决定询问，默认 `pre_tool_use` 钩子可以放行、拒绝或维持询问。
7. 仍无最终决定时，向用户询问。

**钩子（Hook）：** 在指定生命周期事件触发的 `command`、`builtin`、`model` 或 `evaluator` 条目 {{schema HookDefinition}}。`command` 钩子从标准输入读取一个 JSON 对象，并可通过标准输出返回 JSON 响应；退出码 2 表示拦截，默认超时 60 秒 {{docs-agent Hooks}}。

```listing
title: 钩子针对 rm 调用收到的标准输入
source: capture/out/20-hook-stdin.jsonl
lang: jsonl
note: restricted 运行中三条调用记录的第三行。
---
{"agent_name": "root", "cwd": "$CAPTURE", "hook_event_name": "pre_tool_use", "safety_policy": "restricted", "session_id": "<uuid>", "tool_input": {"cmd": "rm -rf work/m101-nothing"}, "tool_name": "shell", "tool_use_id": "<call-id>"}
```

`log-hook.sh` 将该 JSON 行追加进日志文件并输出 `"permission_decision":"allow"`。事件流中三次调用都出现了带有 `"allowed": true` 的 `pre_tool_use_pre_yolo`，但 `rm` 依然被拒绝，且 `strict` 下 `pwd` 依然触发确认。对于抢占式钩子（preempting hook），其返回放行仅仅是一条建议 {{schema HookMatcherConfig}}，只有它的拒绝或询问才具备一票否决权。

每次调用还会触发另外两个隐藏钩子：`tool_input_transform` 与 `tool_response_transform` 出现在每条事件流中，即便配置文件并未声明它们——因为默认开启的 `redact_secrets`（默认 `true`）会在这些事件上自动安装内置钩子 {{schema AgentConfig}}。钩子也可能被并发触发多次：当单条消息同时请求三条命令时，钩子并发执行了三次并同时向同一日志文件追加写入（[见采集说明](manuals/docker-sandboxes-101/capture/README.md)），因此每条记录应保证单次写入完成。

```figure
id: fig-5-5
kind: decision
title: 三次 shell 调用穿越审批链的裁决路径
claim: 抢占式钩子的放行仅作建议，权限模式直接决定 `rm` 与 `echo`，而唯独 `pwd` 交由安全模式裁决。
caption: 请自上而下阅读。左侧每个问题框代表判定顺序中的一个阶段，右侧方框为实录观测到的结果；玫瑰色表示拒绝或驳回，橄榄色表示命令实际执行。来自 capture/fixtures/agents/guarded.yaml、capture/out/20-strict.ndjson、20-restricted.ndjson 与 20-hook-stdin.jsonl。
```

```takeaways
- 无人值守运行请使用 `--safety restricted`，让未命中的非安全调用默认关闭拦截。
- 将破坏性命令写入 `deny`，因为任何安全模式或钩子放行都无法覆盖 `deny`。
- `preempt_yolo` 钩子只用来做拒绝或询问，切勿指望用它授权放行。
- 面对不信任的智能体仍需放进沙箱运行，因为权限检查仅在客户端执行。
```

Sources: 参考来源：docs-agent Permissions, Hooks (research/sources/docs-docker-agent.md, pages configuration/permissions, configuration/hooks); schema AgentConfig, HookMatcherConfig, HookDefinition (research/sources/agent-schema.json); help-agent docker-agent run (research/sources/help-docker-agent.md); capture/README.md; capture/fixtures/agents/guarded.yaml; capture/fixtures/hooks/log-hook.sh; capture/out/18-transcript.txt, 20-strict.txt, 20-strict.ndjson, 20-restricted.txt, 20-restricted.ndjson, 20-hook-stdin.jsonl
