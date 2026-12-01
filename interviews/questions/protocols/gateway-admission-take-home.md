---
id: gateway-admission-take-home
title: 构建 MCP 网关的准入控制门禁
card: protocols
kind: take-home
level: 4
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [take-home, coding]
tags: [mcp, gateway, admission, pagination, x-mcp-header, take-home]
minutes: 60
lessons: [phases/13-tools-and-protocols/15-mcp-security-tool-poisoning, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content, phases/19-capstone-projects/13-mcp-server-with-registry]
manuals: []
practice: [tool-call-parser]
cheatsheet: [mcp-gateways-operations, mcp-security-auth]
related: [protocols/descriptor-pin-rug-pull, protocols/empty-cursor-stops-early, protocols/header-body-mismatch-order]
updated: 2026-11-03
---

课后作业。为一台 MCP 网关构建准入模块。它接收多台服务器的 `tools/list` 结果，产出已准入集合、已拒绝集合以及一份审计追踪。它必须完整遍历所有分页、固定每个描述符的哈希、在合并前先限定工具名称、拒绝将敏感参数映射到请求头或把 `x-mcp-header` 放在直接顶层属性之外位置的描述符、在调用路径上依据输出 schema 校验结构化结果，并发送仅包含请求头名称而绝不包含值的审计事件。请阐述你的设计、随附的测试，以及审查员应当看到的证据。

## Short answer

按顺序执行五道门禁并保持各自职责分离。通过不透明游标循环完成发现，仅在 `nextCursor` 缺失或为 `null` 时停止；针对完整描述符规范化摘要、`x-mcp-header` 的完整 schema 树遍历以及敏感字段名策略对每个描述符做准入校验；在合并前将每个工具限定为 `<server>.<tool>`；并在结果到达模型前依据已发布的输出 schema 校验 `structuredContent`。测试要证明单个被拒描述符不会阻塞同服合法工具、空字符串游标会继续拉取、位于 `oneOf`、`items` 或 `$ref` 下的注解会被拒绝，以及改动 `inputSchema` 会触发固定校验失败。审计证据包括分页追踪、准入与拒绝集合、摘要台账和脱敏后的审计事件。

## Full answer

### 模块划分

| 模块 | 职责 |
|---|---|
| `discover` | 按服务器执行不透明游标循环，将每次请求记入分页追踪 |
| `admit` | 规范化摘要、schema 树遍历、请求头策略、扫描器绊线 |
| `namespace` | 限定名称、后端映射、冲突处理策略 |
| `consume` | 调用前参数校验、送交模型前结果校验 |
| `audit` | 请求头名称、拒绝类别、摘要，绝不记录值 |

### 准入规则

1. 使用排序键与紧凑分隔符对描述符做规范化并计算哈希，将摘要连同发布者证据及审批时间存入限定名下。遇到未知键立即隔离；摘要变化属于抽地毯攻击，隔离直至重新批准。
2. 遍历整棵 `inputSchema` 树。`x-mcp-header` 仅在作为 `inputSchema.properties` 的直接成员时合法，类型须为 string、integer 或 boolean，带有非空、忽略大小写后唯一的令牌请求头名称，且整数值须处于 JavaScript 安全整数范围内。凡出现在嵌套对象、`oneOf` 分支、`items`、`$ref` 目标或任何输出 schema 中的情况一律拒绝。
3. 若被映射的属性名为 `password`、`secret`、`token`、`api_key` 或 `authorization`，拒绝该描述符。
4. 运行静态扫描器检测角色标签、指令覆盖、隐藏企图、密钥访问与隐蔽目的地。将命中视为审查线索，而非直接裁决。
5. 缺少输入 schema 对象的描述符一律拒绝；无参数工具应声明 `{"type": "object", "additionalProperties": false}`。
6. 将已验证的发布者命名空间和实时 `server/discover` 身份随已批准记录一并保存。后续刷新时，即使所有描述符摘要仍匹配，只要服务器的命名空间或实时身份发生变化，也必须隔离。

### 命名空间与合并

限定名称即为对外网关名称，后端映射单独存储。合并前先排序，使本地注册表顺序不依赖进程启动时序。绝不由发现顺序来决定名称冲突的归属。

### 调用路径

调用前先校验参数。将映射到请求头的值编码为纯可见 ASCII 或精确的 base64 UTF-8 哨兵格式。把 `structuredContent` 当作任意 JSON 值依据输出 schema 进行校验，包括带有 `isError: true` 的结果。审计时只记录请求头名称与编码决策，绝不记录请求头的值。

### 应当交付的测试

- 首页返回 `""` 作为游标的两页列表能够触发两次请求。
- 单个不安全描述符被拒绝时，同一服务器上的所有合法描述符仍正常准入。
- 位于 `oneOf`、`items`、嵌套 `properties` 或 `$ref` 定义下的注解即使分支从未被触发也会被拒绝。
- 不改描述文本仅修改 `inputSchema` 会导致哈希固定校验失败。
- 描述符未变但背后的 `server/discover` 身份发生变化时触发隔离。
- 两台同时暴露 `search` 的服务器会生成两个限定名称和两份摘要。
- 数组结果能够通过数组输出 schema，而对象结果则会校验失败。
- 请求头审计事件只包含名称而不含值，并用 grep 查找测试值的方式加以验证。

### 给审查员看的证据

综合实践按准入证据评分：已验证的发布者命名空间与实时 `server/discover` 身份、确定且完整的分页发现、暴露给模型前的描述符校验、经过校验的结构化输出，以及保留授权边界的路由元数据。留存完整描述符、分页追踪、已准入集合、逐条附带拒绝原因的已拒绝集合、摘要台账以及一条经过校验的结果。绝不能仅凭一次成功的 `tools/call` 就宣称网关具备兼容性。

## Follow-ups

- **Level 3:** 为什么不能在某一页的 `tools` 数组为空时停止分页？ Expected: 是否返回空页由服务器决定；只要 `nextCursor` 存在且不为 `null` 就必须继续。
- **Level 4:** 两台服务器在不同名称下返回了字节完全一致的描述符，台账里会记录什么？ Expected: 记录两个限定键和两份摘要；不同键下出现相同摘要没有问题，同一键下摘要不同才是抽地毯攻击。
- **Level 4:** 扫描器在某条工具描述的正常警告句中触发了告警，该如何处理？ Expected: 转入人工审查而非自动拒绝；扫描器只是绊线，由人工核准完整描述符。
- **Level 4:** 某描述符通过了所有自动化检查，但从第一天起就被投毒了，靠什么拦住它？ Expected: 自动化检查无法发现；架构必须在首次固定前设置人工审查队列，因为哈希相等只证明稳定性而非安全性。

## Wrong answers

- "只对描述计算哈希，schema 很少变动。" schema 和注解的改动正是抽地毯攻击的手法，必须固定完整的规范化描述符。
- "相信服务器返回的确定性顺序，省掉排序步骤。" 本地注册表顺序绝不能受进程启动时序影响，合并前必须先排序。
- "把请求头的值记入日志方便排障。" 被映射的值可能是路由数据，在恶意描述符里更可能是敏感凭据；审计只记名称和拒绝类别。

## Taught in

[工具投毒安全课程](../../../phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/)给出了哈希固定与扫描器规则，[工具契约与内容课程](../../../phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/)规定了请求头与游标规则，而[MCP 服务器与注册表实战课](../../../phases/19-capstone-projects/13-mcp-server-with-registry/)列明了准入证据清单。
