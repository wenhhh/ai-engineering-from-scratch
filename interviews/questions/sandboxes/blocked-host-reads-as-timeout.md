---
id: blocked-host-reads-as-timeout
title: 90 字节就返回“超时”的主机真相
card: sandboxes
kind: debug
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, coding]
tags: [sandbox, network-policy, proxy, policy-log, tls]
minutes: 8
lessons: []
manuals: [docker-sandboxes-101#s-sbx-policy-log-and-the-proxy, docker-sandboxes-101#s-sbx-policy-init-allow-deny-and-check-network]
practice: []
cheatsheet: [docker-sandboxes, sandbox-policy]
related: [sandboxes/deny-wins-and-the-two-scopes]
updated: 2026-11-03
---

你的智能体报告在沙箱内通过 HTTPS 访问 `example.com` 超时，且 `npm install` 因连接错误失败。沙箱内没有保留 Shell 历史记录。请演示如何查明究竟是哪条规则做的裁决，并证明这是一次策略拦截而非网络故障。

## Short answer

这根本不是超时：代理先接受了 `CONNECT` 隧道，随后在 TLS 会话内返回了 `403 Forbidden` 和一段 90 字节的响应体 `Approval required for example.com:443`。运行 `sbx policy log SANDBOX --json` 查看 `blocked_hosts` 行中的 `proxy_type`、`rule` 文本和 `reason`。再运行 `sbx policy check network --sandbox NAME example.com:443 --json` 查看 `deny_kind`：若为 `implicit` 说明没有规则命中而被默认拒绝，若为 `explicit` 则会点名具体的拒绝规则。在正确的作用域添加放行规则，或者先移除冲突的拒绝规则。

## Full answer

### `curl` 实际看到的现象

带上 `-I` 参数时，请求会打印两行状态码：`HTTP/1.1 200 OK` 是代理接受隧道建连，紧接着 `HTTP/1.1 403 Forbidden` 搭配 `Content-Length: 90` 是在 TLS 内部由代理自己的 CA 签发返回的（宿主机将 `PROXY_CA_CERT_B64` 合并进了客户机的 `/etc/ssl/certs/ca-certificates.crt`，因此客户机信任该证书）。智能体把这段失败响应体误判成了超时。

执行 `sbx policy allow network --sandbox NAME example.com` 后，同一请求会先收到 `HTTP/1.0 200 Connection established`，随后收到源站自己的 `HTTP/2 200`。日志将这种放行连接分类为 `forward-bypass`：一条既不做内容审查也不做凭据注入的透传隧道。代理只有在必须主动发言时（拦截被拒主机，或向绑定了凭据的主机注入密钥）才会终止 TLS。

### 解读策略日志

`blocked_hosts` 的每一行包含 `host`、`vm_name`、`proxy_type`、`rule`、`reason`、`last_seen`、`since` 和 `count_since`。`rule` 字段标明操作形态，例如 `op(action=net:connect:tcp, resource=net:domain:example.com:443)`，并附上 `no applicable policies` 或实际命中的规则。已放行主机的 `rule` 字段可能为空，因此日志只告诉你某个主机放行了，而 `check network` 才告诉你放行依据。`PROXY` 字段共有五种取值：`forward`、`forward-bypass`、`transparent`、`network` 和 `browser-open`。

### 当 npm 无法解析主机名时

拒绝策略管辖的不止是 TCP 连接。自 v0.33.0 起，沙箱内进程无法解析被策略拒绝的域名（回环域名除外）；自 v0.45.0 起，只要没有任何规则允许该主机，DNS 解析就会直接停止。出站 ICMP 保持禁用且无法放行。目前已知的拒绝记录只有 `example.com`，而 `registry.npmjs.org:443` 位于 `balanced` 默认放行清单中，因此应先去 `blocked_hosts` 查找 npm 对应的主机名。如果列表里有记录，npm 的连接报错就是域名解析被拦截所致，表面看像网络故障，实则是策略裁决；如果榜上无名，再去排查其他原因。

### 并不存在的“绕过通道”

如果请求的目标列在 `NO_PROXY` 中，流量会跳过正向代理直接发起普通 TCP 连接。此时透明代理路径会将其截获并阻断，日志中记为 `transparent`。两条路径强制执行的是同一套策略。

## Follow-ups

- **Level 2:** 日志里某条已放行记录的 `rule` 字段是空的，用什么命令才能查出具体是哪条规则放行的？ Expected: 在相同上下文参数下运行 `sbx policy check network`；日志只记录某主机通过，检查命令才会指出具体命中的规则。
- **Level 2:** 域名解析是否在网络策略管辖之外？ Expected: 不是；被拒绝的域名无法解析，且从 v0.45.0 起只要没有规则允许该主机，DNS 解析本身就会被直接中止。
- **Level 3:** 如果 `deny_kind` 显示为 `explicit`，修复方式有什么不同？ Expected: 说明同一作用域下已存在针对该主机的显式拒绝规则，CLI 会驳回与之冲突的放行命令，因此必须先删除该拒绝规则或更换作用域。
- **Level 3:** 为什么 `curl -I` 会在 403 之前先打印一个 200？ Expected: 200 代表代理接受了 CONNECT 隧道建连，而 403 是代理在自己终止的 TLS 会话内部发出的拦截响应。

## Wrong answers

- "网络不稳定，把超时时间调长重试一下。" 代理在建连后立刻返回了写明审批命令的响应体，整个过程根本没有等待。
- "把目标主机加进 `NO_PROXY` 就能绕过代理。" 透明拦截路径会抓出直连请求并照样阻断，且在日志里记为 `transparent`。
- "因为证书不被信任，智能体的 TLS 库坏掉了。" 沙箱客户机刻意信任了代理 CA，正因如此代理才能在 TLS 会话里向其返回 403。

## Taught in

课程手册中的 [代理与日志章节](../../../manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md) 记录了被拦截和被放行的请求及日志字段，[策略章节](../../../manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md) 展示了 `check network` 返回的两种拒绝类型。
