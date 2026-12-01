---
id: deny-wins-and-the-two-scopes
title: 为什么针对 example.com 的 deny 规则被拒绝添加
card: sandboxes
kind: concept
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, system-design]
tags: [sandbox, network-policy, allow, deny, scope]
minutes: 8
lessons: []
manuals: [docker-sandboxes-101#s-sbx-policy-init-allow-deny-and-check-network, docker-sandboxes-101#s-org-policies-profiles-and-the-audit-log]
practice: []
cheatsheet: [sandbox-policy]
related: [sandboxes/blocked-host-reads-as-timeout]
updated: 2026-11-03
---

`sbx policy init balanced` 初始化了一套包含 194 条放行记录的全局策略。开发者随后用 `--sandbox m101-policy` 添加了 `example.com`，之后又试图在同一层级为同一个主机添加拒绝规则，结果遭到系统驳回。请解释规则语法、两个作用域的区别，以及授权器判定单次连接的先后顺序。

## Short answer

网络代理的放行规则支持用逗号分隔的主机名、域名、IP 地址或 CIDR 前缀，以及诸如 `*.example.com`、`**.example.com`、`api?.example.com`、`example.com:443` 和匹配全部主机的 `**` 等通配模式；除非 `--protocol` 另有指定，放行默认覆盖 TCP，而拒绝规则同时覆盖 TCP 和 UDP。规则分为默认全局作用域与带 `--sandbox` 的局部作用域两层。针对同一主机名或 CIDR，拒绝永远压倒放行，因此 CLI 会拒绝在同一作用域下添加与现有放行冲突的拒绝规则，必须先移除放行规则。授权器按顺序检查：命中拒绝即立刻止步，任意生效作用域命中放行即予准入，否则记为 `implicit` 拒绝。

## Full answer

### `init` 实际设置了什么

`policy init` 设置的是唯一的初始全局策略，而不是每个新沙箱的默认模板。它只能从 `allow-all`、`balanced` 或 `deny-all` 中选其一执行，若要重来则需运行 `sbx policy reset` 或 `sbx daemon start --policy`。在实录宿主机上，`balanced` 预设包含六组网络规则和两条文件系统规则，全部带有 `created_via: default`。预设清单会跨版本静默变动且无更新日志，因此在依赖它之前应先查看 `sbx policy ls --wide --json`。

### 作用域、来源与编辑权限

通过 `--sandbox` 添加的规则会打印出 `scope: sandbox:<name>`、`layer: local`、`origin: scoped`、`created_via: added` 及 `editable: true`。来自工具包（Kit）的授权则是 `created_via: provisioned` 且 `editable: false`，可通过 `--source kit` 列出。在 `create` 或 `run` 时使用 `--deny-network HOST` 会在创建期写入单沙箱拒绝规则，帮助文档点明了它在治理体系下依然安全的原因：局部拒绝只会收窄出站范围，绝不会放宽。

### 判定执行顺序

1. 命中任何一条拒绝规则立即结束判断，且该拒绝同时封锁 UDP 与域名解析。
2. 任意生效作用域存在匹配的放行规则即予放行。
3. 均未命中：触发 `implicit` 拒绝，原因为 `No matching allow rule (default deny)`，在 `balanced` 或 `deny-all` 模式下会转为人工审批请求。

未写端口的主机默认按 443 端口评估，且 `check network` 只检查网络连通性，绝不评估 HTTP 方法或路径。此外，针对已放行的主机名，系统不会再去拿它解析出的 IP 地址反查 CIDR 拒绝规则。

### 开启组织治理之后

一旦组织策略生效，只有组织级放行规则能够授予访问权限。局部放行和工具包放行全部失效，但局部拒绝和工具包拒绝依然有效。局部拒绝甚至压倒组织策略里的审批要求：请求直接被阻断，连审批弹窗都不会触发。

| 规则来源 | 治理开启时是否参与评估 |
|---|---|
| 组织放行 | 是 |
| 组织拒绝 | 是 |
| 局部放行 | 否 |
| 局部拒绝 | 是 |
| 工具包放行 | 否 |
| 工具包拒绝 | 是 |

## Follow-ups

- **Level 2:** 你放行了 `*.example.com`，同时拒绝了包含其解析 IP 的 CIDR 网段。此时访问 `api.example.com` 会怎样？ Expected: 依然放行；已放行的主机名不会再根据解析出的地址去匹配 CIDR 规则。
- **Level 3:** 某个工具包为沙箱授予了 `example.com` 权限，而你希望在该沙箱内封锁它，但工具包规则又不可编辑，怎么办？ Expected: 使用 `--deny-network` 或 `sbx policy deny network --sandbox` 添加一条局部拒绝规则，因为拒绝优先且局部拒绝只收窄不放宽。
- **Level 3:** 为什么在集中治理体系下系统仍信任局部拒绝规则？ Expected: 它只会缩减出站权限；治理期间局部拒绝依然参与评估而局部放行被禁用，它甚至能直接拦截组织级的审批弹窗。
- **Level 4:** 如何在跨版本升级时保证记录的策略列表真实可靠？ Expected: 连同版本号与采集日期一并留存 `sbx policy ls --wide --json` 输出，因为预设清单改动不会体现在更新日志里。

## Wrong answers

- "后写的规则覆盖前面的规则，所以在放行后面再加一条拒绝就行。" 无论先后顺序，拒绝永远优先，且 CLI 禁止在同一作用域下并存冲突规则。
- "拒绝主机名时也会自动封锁它解析出来的 IP 地址。" 主机名规则与 CIDR 规则彼此独立评估，已放行的主机名会跳过 CIDR 检查。
- "`policy init` 为每个新建沙箱设定默认策略。" 它设定的是唯一全局策略；单沙箱规则来自 `--sandbox`、`--deny-network` 或工具包。

## Taught in

手册中的 [策略章节](../../../manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md) 给出了规则语法、作用域与实测冲突报错，[治理章节](../../../manuals/docker-sandboxes-101/sections/7-2-org-policies-profiles-and-the-audit-log.md) 展示了完整的优先级评估表。
