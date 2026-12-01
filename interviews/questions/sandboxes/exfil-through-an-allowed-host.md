---
id: exfil-through-an-allowed-host
title: 已放行白名单主机，如何防止仓库数据通过它外泄
card: sandboxes
kind: design
level: 4
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [design-review, system-design]
tags: [sandbox, network-policy, exfiltration, http-rules, proxy]
minutes: 12
lessons: []
manuals: [docker-sandboxes-101#s-sbx-policy-log-and-the-proxy, docker-sandboxes-101#s-com-docker-sandbox-capabilities, docker-sandboxes-101#s-org-policies-profiles-and-the-audit-log]
practice: []
cheatsheet: [sandbox-policy, ai-security-incidents]
related: [sandboxes/blocked-host-reads-as-timeout, sandboxes/kit-grants-union-and-widen, sandboxes/governance-narrows-never-widens]
updated: 2026-11-03
---

`balanced` 预设默认放行了 `github.com:443` 和 `**.github.com:443`。一位评审指出，能够读取私有仓库的智能体完全可以把代码内容贴进同一个已放行域名下的 Issue 或 Gist 里外泄出去，因此主机级白名单只是形式主义。请评估这一质疑，说明代理在该连接上究竟能看到和看不到什么，并设计收窄方案。

## Short answer

针对纯主机名规则，这一质疑成立：主机级放行允许向该主机发出任意方法、路径和请求体的请求；供应商人员在 2026 年也曾表示不会阻断已放行主机上的 Issue 正文或 Gist，且手册注明该说法存在争议并尚无抓包实测。在已放行连接上，代理以 `forward-bypass` 透传隧道运行，既不检查内容也不注入凭据，它只在拒绝主机或需要向绑定凭据的主机注入密钥时才终止 TLS。收窄方案必须依靠 HTTP 级规则（工具包的 `network-policy@2` 配置 `methods` 与 `paths`，或组织级 HTTP 规则），同时从源头上减少可读内容：启用克隆模式、密钥不入库，以及配合审批制的 `deny-all` 使意外目标等待人工确认。

## Full answer

### 代理何时看见内容、何时只是管道

智能体通过正向代理发送 HTTP 与 HTTPS，其余 TCP 流量则通过透明转发，两条路径都执行同一套策略。客户机信任代理的 CA 证书，所以被拒绝主机能在 TLS 内部收到带审批说明的 `403`。而在放行之后，实录请求收到的是 `HTTP/1.0 200 Connection established` 紧接源站自己的 `HTTP/2 200`，日志记录为 `forward-bypass`。这意味着在评审担心的那条路径上，代理纯粹是一根管道。`policy log` 也只按主机记录一行和请求计数，从不记录请求体。

### 主机级规则表达不了什么

拒绝规则覆盖 TCP、UDP 和域名解析，ICMP 永远禁止。但主机放行对 HTTP 方法和路径毫无约束。产品的解法是 HTTP 规则：使用包含 `hosts`、`methods` 和 `paths` 的 `network-policy@2` 条目只授予特定请求权限，同时可用拒绝条目封禁特定主机上的某个方法，代理对越权请求直接返回 `403`。主机放行只是上限，HTTP 规则在其中雕刻出更小的窗口。由此带来两条限制：第一，`check network` 和 `policy log` 都不评估方法或路径，唯一验证方式是真实发包测试；第二，v0.47.0 的命令行帮助里没有本地 `--method` 和 `--path` 标志，因此 HTTP 规则只能通过工具包或组织策略下发。

### 组织治理还能补上什么

组织级网络规则可以是带方法与路径模式的单目标 HTTP 规则，也可以设置为需要审批。治理开启后仅组织放行规则生效，开发者无法在本地私自放宽该主机。`http_request` 类型的审计记录会包含方法、主机、端口与路径，这是事后第一次能看到请求形态的地方，但依然不包含请求体。

### 收窄外泄面的五步设计

1. **压缩可读面：** 采用克隆模式，仓库外置密钥，条件允许时使用无挂载沙箱。
2. **用有界条目替换代码托管站的整站放行：** 只读路径仅授予 `GET`，工作流必需的唯一写入路径单开 `POST`，其余一律拒绝。
3. **保持 `deny-all` 或带审批的 `balanced`：** 任何新目标域名都必须经过人工确认并留下 `created_via: approval` 记录。
4. **将有界规则沉淀进工具包或组织策略：** 按摘要钉死工具包版本，把任何新增放行都视为需要阻断的权限扩张。
5. **用真实请求做验收：** 从沙箱内实测一条 `DELETE` 和一条指向授权外路径的 `POST`，验证均返回 `403`，并留存 `policy log` 行作为触达主机记录。

最后必须坦诚说明残余风险：授权给唯一写入路径的有界 `POST` 依然是一条潜在外泄信道。本设计做的是把信道压扁到工作流刚好够用的最小请求集合，并让每一处额外目标都变成一次显式决策。

## Follow-ups

- **Level 3:** 代理明明手里握着客户机信任的 CA 证书，为什么还是看不到已放行请求的请求体？ Expected: 代理只在必须拦截发言或注入凭据时才终止 TLS；未绑定凭据的已放行主机走的是 `forward-bypass` 透传隧道。
- **Level 4:** 方法级规则是在哪里强制执行的？你又能在哪里看到它生效了？ Expected: 由代理根据工具包或组织规则强制执行，表现为请求直接收到 `403` 并在组织审计日志中留下记录，而 `check network` 和 `policy log` 都看不到它。
- **Level 4:** 假设工作流必须能自动提交 Pull Request，请写出最小授权配置。 Expected: 为读路径配置有界 `GET`，仅为 Pull Request 路径单开一条有界 `POST`，显式拒绝 `DELETE`，再配合克隆模式让可读文件仅限于仓库本身。

## Wrong answers

- "拒绝主站域名，只放行 API 子域名。" 依然是整站放行，发往 API 域名的任何请求体照样能外泄。
- "代理拥有 CA 证书，所以它检查所有流量。" 代理只在拦截或注入密钥时做中间人终止，普通放行连接只是纯隧道。
- "`policy log` 会把外泄内容记下来。" 它只记录主机名和请求次数，请求体在任何地方都不会留存。

## Taught in

手册中的 [代理与日志章节](../../../manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md) 记录了透传隧道与主机级放行的局限，[能力声明章节](../../../manuals/docker-sandboxes-101/sections/4-2-com-docker-sandbox-capabilities.md) 定义了有界 HTTP 条目，[治理章节](../../../manuals/docker-sandboxes-101/sections/7-2-org-policies-profiles-and-the-audit-log.md) 展示了 `http_request` 审计载荷。
