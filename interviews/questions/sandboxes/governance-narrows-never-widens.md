---
id: governance-narrows-never-widens
title: 全员笔记本统一白名单：谁有权限放宽、审计记了什么
card: sandboxes
kind: tradeoff
level: 3
roles: [forward-deployed-ai-engineer, agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [system-design, design-review]
tags: [sandbox, governance, audit-log, network-policy, compliance]
minutes: 10
lessons: []
manuals: [docker-sandboxes-101#s-org-policies-profiles-and-the-audit-log, docker-sandboxes-101#s-sbx-policy-init-allow-deny-and-check-network]
practice: []
cheatsheet: [sandbox-policy, ai-governance]
related: [sandboxes/deny-wins-and-the-two-scopes]
updated: 2026-11-03
---

安全团队要求每台开发者笔记本使用同一套放行清单、记录智能体触达的每一个主机，并证明任何开发者都无法私自扩大清单。请对比单机本地策略与来自治理产品的组织级策略：组织策略一旦生效，笔记本上会立刻发生什么变化？单条审计记录里又包含哪些字段？

## Short answer

本地策略让每台电脑各自管理预设与规则，只保留单机 `policy log`，开发者随时可以添加全局放行，因此无法满足第三条要求。组织策略集中编写并在 5 分钟内下发到守护进程；一旦生效，只有组织放行规则能授予权限，所有本地与工具包放行均告失效，而本地与工具包拒绝规则依然有效（本地拒绝甚至能直接否决组织策略里的审批弹窗）。此后守护进程每做一次裁决就写入一条 JSONL 审计记录，内含裁决结果、资源、拒绝原因、动作类型和智能体名称等元数据，绝不包含提示词正文、智能体输出或参数值；代价是需要付费订阅，且覆盖范围仅限本地沙箱。

## Full answer

### 组织管理员可以下发的三类策略

共包含三类：网络访问、文件系统访问与 MCP 访问。网络规则可以是带方法和路径模式的单目标 HTTP 规则，也可以覆盖 TCP、UDP 或双协议的全部流量，动作可选允许或拒绝，并可设为需审批（让每个放行目标首次使用前等待开发者确认）。MCP 策略采用 `MCP` 命名空间下的 Cedar 语法，默认拒绝，且 `forbid` 压倒一切 `permit`。每个组织最多可设 100 份策略，每份最多 250 条规则、400 KB 上限。网络规则在下一条请求立即生效，文件系统规则仅在新建沙箱时生效，MCP 注册规则在下次 `sbx mcp add` 时生效。

### 笔记本端失去与保留的权限

| 规则类型 | 治理生效时是否评估 |
|---|---|
| 组织放行 | 是 |
| 组织拒绝 | 是 |
| 本地放行 | 否 |
| 本地拒绝 | 是 |
| 工具包放行 | 否 |
| 工具包拒绝 | 是 |

执行 `sbx policy reset` 可以强制立即拉取最新策略，代价是清空所有本地规则与历史审批记录。检验组织策略是否激活的方法是查看 `sbx policy ls` 中是否出现 `Governance: Managed by <org>`；在未受管机器上，`check network` 会返回 `"governance": {"active": false}`（实录采集输出正是如此）。受管配置文件还可设置 `allowedOrgs` 强制登录校验，`sbx login` 会据此吊销非授权账号凭据。

### 审计记录的格式与内容

只有持有治理许可并已登录且处于强制策略下的用户，其守护进程才会写入审计文件，CLI 自身从不写记录。文件命名为 `audit-<utc-timestamp>-<process-uuid>-<seq>.jsonl`，每 5 分钟、每 1000 条事件或满 50 MiB 从 `.tmp` 落盘定稿一次，且永不自动删除。关键字段中 `category` 为 management、evaluation 或 execution；`decision` 从 allow 到 approval-deny 共五种取值；`action_type` 标明载荷类型，例如 `network_egress`、`http_request`（含方法、主机、端口、路径）或 `tool_invocation`。样本记录的 `deny_reason` 字符串与本地 `policy log` 一脉相承，例如 `no applicable policies for op(action=net:connect:tcp, resource=net:domain:example.com:443)`。云端投递通道支持 90 天检索并转发至 SIEM。

### 治理能力的边界

组织治理仅覆盖本地沙箱；云沙箱使用的是云端独立账号体系与策略库。在宿主机通过 `--command` 注册的 MCP 服务以宿主用户权限运行在代理之外。此外，一条单纯放行主机名的规则若不加 HTTP 规则收窄，依然放行发往该主机的任何请求。

## Follow-ups

- **Level 3:** 组织治理生效后，一名开发者在本地加了一条新主机的全局放行规则，智能体能连上去吗？ Expected: 不能；治理生效期间所有本地放行规则全部失效，只有组织放行规则能够授予权限。
- **Level 3:** 组织收紧了一条文件系统访问规则，哪些沙箱会受影响？ Expected: 只有新建的沙箱；文件系统规则在创建期生效，运行中的旧沙箱必须删除重建。
- **Level 4:** SIEM 日志解析管线绝不能指望从这些审计记录里读到什么？ Expected: 提示词文本、模型输出或调用参数值；应当按 `schema_version` 映射字段，并只采集已定稿的 `.jsonl` 文件。
- **Level 4:** 如果攻击者已经控制了笔记本本身，还能从哪里扩大出站通路？ Expected: 通过策略本身无处可扩；但宿主机侧用 `--command` 运行的 MCP 服务或另一个账号下的云沙箱都落在受管代理边界之外。

## Wrong answers

- "组织策略会叠加在本地放行清单之上。" 治理激活后组织白名单会替代本地清单，本地和工具包放行规则一律停止生效。
- "每台装了工具的笔记本都会生成审计日志。" 只有已登录、持有治理许可且策略处于强制状态的用户才会产生审计记录，实录中未受管机器并未生成日志。
- "治理环境下的本地拒绝规则会弹出审批窗口。" 它会直接静默阻断而绝不弹窗，因为拒绝永远优先于审批要求。

## Taught in

手册中的 [治理章节](../../../manuals/docker-sandboxes-101/sections/7-2-org-policies-profiles-and-the-audit-log.md) 展示了评估优先级表与样本审计记录，[策略章节](../../../manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md) 展示了 `check network` 中的治理标记字段。
