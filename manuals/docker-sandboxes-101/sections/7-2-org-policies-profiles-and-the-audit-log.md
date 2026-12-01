# sbx policy ls --source org、--profile 与审计 JSONL

> 组织在 Docker Home 中编写策略，守护进程在五分钟内拉取生效，本地规则只能收窄权限，每一次裁决都会写入按周期轮转的 JSONL 文件。

安全团队问你：上周智能体访问过哪些主机、是谁放行的，以及开发者有没有可能私自放宽过名单。在单台笔记本上，答案在 `sbx policy log` 里；而在整个公司范围内，答案在于由审计日志支撑的组织策略。学完本节后，你可以说清组织策略在开发者机器上改变了什么，并能读懂一条审计记录。

## 组织可以配置的内容 {#s-org-policies-profiles-and-the-audit-log-what-an-organization-can-set}

**组织策略（Organization policy）:** 在 Docker Home 中编写的具名规则集合，应用于所属组织或指定团队下的所有本地沙箱 {{docs-sbx Organization policies}}。共有三类：网络访问（Network access）、文件系统访问（Filesystem access）与 MCP 访问（MCP access）。网络规则分为两类：HTTP（针对单个目标配置方法与路径模式）或全流量（TCP、UDP 或两者，配置 Allow 或 Deny）{{docs-sbx Organization policies}}。网络策略还可要求人工审批，使每个被放行的目标在首次访问时等待开发者确认。MCP 策略基于 `MCP` 命名空间下的 Cedar 语法编写，默认拒绝，且任何 `forbid` 都会压倒一切 `permit` {{docs-sbx Policy concepts}}。一个组织最多可创建 100 条策略，每条策略上限为 250 条规则、400 KB {{docs-sbx Policy concepts}}。

策略变更会在 5 分钟内送达开发者机器；执行 `sbx policy reset` 可强制立即拉取，代价是清空所有本地规则与已记录的审批 {{docs-sbx Organization policies}}。网络规则对下一次请求立即生效，文件系统规则仅在创建新沙箱时生效，MCP 注册规则则在下次执行 `sbx mcp add` 时生效。强制登录通过配置 `allowedOrgs` 实现：macOS 使用受管 `com.docker.sbx` 描述文件，Windows 使用注册表键 `HKLM\SOFTWARE\Policies\Docker\SBX`，Linux 使用 `/etc/docker-sbx/config.json` {{docs-sbx Sign-in enforcement}}。配置后 `sbx login` 会吊销任何非指定账号的凭据。以上全部治理能力均属于独立付费订阅 Docker AI Governance，本地个人使用仍然免费 {{docs-sbx FAQ}}。

## 组织策略的边界与单向收窄原则 {#s-org-policies-profiles-and-the-audit-log-what-an-organization-cannot-do}

治理规则只会收窄、绝不放宽。当组织策略生效时，只有组织的 allow 规则才能授予访问权限，而所有来源的 deny 规则依然全部有效 {{docs-sbx Policy concepts}}。本地与套件（kit）的 allow 规则均处于失效状态。`--deny-network` 的帮助文本也印证了这一点：

```rule
label: 单向收窄规则
source: help-sbx sbx create --deny-network
---
在集中治理下添加本地拒绝规则是安全的，因为它只会让出站边界更窄，绝不会更宽。
```

本地拒绝规则甚至优先于组织策略的审批要求，因此匹配到拒绝规则的请求会被直接拦截，不会弹出确认提示 {{docs-sbx Policy concepts}}。

| 规则来源 | 在组织治理下是否参与求值 |
|---|---|
| 组织 allow | 是 |
| 组织 deny | 是 |
| 本地 allow | 否 |
| 本地 deny | 是 |
| 套件定义 allow | 否 |
| 套件定义 deny | 是 |

组织治理仅覆盖本地沙箱；云沙箱使用各自独立的账号与沙箱策略，见 [云沙箱一节](#s-sbx-cloud-run-move-and-ttl) {{docs-sbx Governance}}。审计记录只保存元数据，绝不记录提示词正文、智能体输出或参数值 {{docs-sbx AI Governance Audit Logs}}。

## 本次实录环境未启用组织治理 {#s-org-policies-profiles-and-the-audit-log-this-capture-has-no-organization}

```listing
title: 未启用治理的机器上执行组织过滤的结果
source: capture/out/03-policy-org.txt
lang: text
note: 两条命令均按实录原样保留；第二条仅输出了一条本地策略且没有 STATUS 列，因为当前没有任何策略处于失效状态。
---
$ sbx policy ls --source org
No policies match the selected filters.
[exit 0]

$ sbx policy ls --include-inactive
POLICY         SOURCE   APPLIES TO   SUMMARY
local-policy   local    all          network: 194 allow; filesystem read: 1 allow; filesystem write: 1 allow
[exit 0]
```

```listing
title: 远程治理未返回任何策略配置文件
source: capture/out/03-policy-profile-ls.txt
lang: json
note: 仅展示 JSON 格式；文本格式会输出 "No policy profiles found"。
---
{
  "profiles": [],
  "policy_rules_unavailable": false
}
```

输出中没有出现 `Governance: Managed by <org>` 行，而文档正是以该行作为策略生效的判断标志 {{docs-sbx Local audit logs}}。本次实录中的每次 `policy check` 均报告 `"governance": {"active": false}`（[实录输出](manuals/docker-sandboxes-101/capture/out/09-check-verbose.json)）。**配置文件（Profile）:** 开发者在创建沙箱时通过 `--profile` 指定的一组具名组织策略，可通过 `sbx policy profile ls` 列出 {{help-sbx sbx policy profile ls}}。当无任何规则匹配且机器未受组织治理时，代理会请求人工审批。其 403 响应体提到了 `sbx policy approval ls`（[实录输出](manuals/docker-sandboxes-101/capture/out/09-blocked.txt)），但 v0.47.0 的帮助命令树并未列出该命令（[冲突 C16](#s-ref-sources-and-the-conflicts-register)）。

## 审计记录格式 {#s-org-policies-profiles-and-the-audit-log-the-audit-record}

**审计记录（Audit record）:** 针对每一次策略裁决或守护进程会话事件生成的单条 JSON 对象，仅由守护进程写入、绝不由 CLI 写入 {{docs-sbx Local audit logs}}。该记录格式自 v0.32.0 起引入 {{rel-sbx v0.32.0}}。守护进程仅在用户已登录、持有 AI Governance 许可且受强制组织策略约束时才落盘写入。因此本次实录未生成任何审计文件，原计划编号为 K32 的目录清单也未录制（[冲突 C37](#s-ref-sources-and-the-conflicts-register)）。不过文档中的示例记录包含了与 `sbx policy log` 为 `m101-policy` 打印出的完全一致的原因字符串：

```listing
title: 策略日志中的拦截原因字符串
source: capture/out/09-policy-log.json
lang: json
note: 仅展示 blocked_hosts 中的一条记录，在 reason 字段后截断。
---
  "blocked_hosts": [
    {
      "host": "example.com:443",
      "vm_name": "m101-policy",
      "proxy_type": "forward",
      "rule": "no applicable policies for op(action=net:connect:tcp, resource=net:domain:example.com:443)",
      …
      "reason": "No matching allow rule (default deny)"
```

```listing
title: 文档示例审计记录中的一次拒绝连接
source: research/sources/docs-sandboxes.md
lang: json
note: 取自 Local audit logs 页面的示例记录，保留正文提到的字段，省略了 user、organization 与 session 字段。
---
{
  "audit_event_id": "95e7257f-93c9-4f29-bde7-88830e2dae80",
  "timestamp": "2026-05-28T19:15:00.728933Z",
  "schema_version": "1.82.0",
  "category": "AUDIT_CATEGORY_EVALUATION",
  "decision": "AUDIT_DECISION_DENY",
  …
  "resource_id": "example.com:443",
  "os": "macos",
  "app_version": "v0.31.0",
  "client_name": "sbx",
  "hostname": "host-machine",
  "deny_reason": [
    "no applicable policies for op(action=net:connect:tcp, resource=net:domain:example.com:443)"
  ],
  "action_type": "network_egress",
  "network_egress": { "protocol": "tcp" },
  "agent": "claude"
}
```

在 macOS 上，这些文件位于 `~/Library/Logs/com.docker.sandboxes/sandboxes/auditkit/`，命名为 `audit-<utc-timestamp>-<process-uuid>-<seq>.jsonl` {{docs-sbx Local audit logs}}。守护进程每隔 5 分钟、每满 1000 条事件或每达 50 MiB 会将 `.tmp` 文件定稿为 `.jsonl`，且从不主动删除历史文件。`category` 取值为管理（management）、评估（evaluation）或执行（execution），`decision` 则是从 `AUDIT_DECISION_ALLOW` 到 `AUDIT_DECISION_APPROVAL_DENY` 的五种枚举值之一 {{docs-sbx Audit record reference}}。`action_type` 标明负载类型，例如 `network_egress`、带有方法/主机/端口/路径的 `http_request`，或 `tool_invocation`。

`client_name` 为 `sbx`，`hostname` 记录宿主机名称，GitHub Actions 中使用 `runtime: docker-sbx` 的运行也会以此形式上报 {{blog 2026-08-21}}。Docker Cloud 投递默认开启，支持检索最近 90 天的事件并导出最多 1,000,000 行 CSV {{docs-sbx View and export audit events}}。自 0.39.0 起，还支持转发至 Splunk Cloud、Dynatrace、Datadog 或 Sumo Logic {{docs-sbx SIEM forwarding}}。

```figure
id: fig-7-2
kind: flow
title: 从 Docker Home 到 SIEM 系统的审计链路
claim: 每次策略裁决都会在开发者机器上生成一条 JSONL 记录，但只有受强制组织策略约束时守护进程才会写入它。
caption: 请自上而下阅读。守护进程拉取组织策略，将其与本地拒绝规则合并，并在代理层对每次请求作出裁决；记录写入 auditkit 目录，经轮转定稿后由云端投递通道转发。来自 research/sources/docs-sandboxes.md（Local audit logs、Audit record reference）与 capture/out/09-policy-log.json。
```

```takeaways
- 排查主机被拦截的问题前，先执行 `sbx policy ls` 查看是否存在 `Governance:` 行。
- 当需要比组织策略更严格时添加本地拒绝规则，但切勿指望本地放行规则在治理下生效。
- 仅从 auditkit 目录采集 `.jsonl` 后缀文件，并将 SIEM 字段映射固定到 `schema_version`。
- 修改文件系统策略后，删除并重建沙箱以使新规则生效。
```

Sources: docs-sbx Governance, Organization policies, Policy concepts, Local policy, Monitoring policies, AI Governance Audit Logs, Local audit logs, Audit record reference, Configure audit delivery, SIEM forwarding, View and export audit events, Sign-in enforcement, FAQ (research/sources/docs-sandboxes.md); help-sbx sbx create, sbx policy ls, sbx policy profile ls (research/sources/help-sbx.md); rel-sbx v0.32.0, v0.39.0 (research/sources/sbx-releases.md); blog 2026-08-21 与 research/conflicts-register.md 第 C16、C28、C37、C41 条; capture/out/03-policy-org.txt, 03-policy-profile-ls.txt, 09-check-verbose.json, 09-policy-log.json, 09-blocked.txt
