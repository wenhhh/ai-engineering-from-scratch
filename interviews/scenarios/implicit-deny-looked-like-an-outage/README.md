---
id: implicit-deny-looked-like-an-outage
title: 看似服务中断的隐式拒绝
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [sandbox, network-policy, proxy, deny, agent-failure-modes]
minutes: 20
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: [docker-sandboxes-101#s-sbx-policy-init-allow-deny-and-check-network, docker-sandboxes-101#s-sbx-policy-log-and-the-proxy]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: sbx v0.47.0
  model: none; shell commands inside the sandbox
  hardware: one Mac with the microVM runtime
source:
  - manuals/docker-sandboxes-101/capture/out/09-blocked.txt
  - manuals/docker-sandboxes-101/capture/out/09-check-verbose.json
  - manuals/docker-sandboxes-101/capture/out/09-policy-log.txt
  - manuals/docker-sandboxes-101/capture/out/09-allow.txt
  - manuals/docker-sandboxes-101/capture/out/09-allowed.txt
  - manuals/docker-sandboxes-101/capture/out/09-blocked-by-rule.txt
  - manuals/docker-sandboxes-101/capture/out/09-deny-conflict.txt
  - manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md
  - manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md
---

## Situation

沙箱中的一个 Shell 智能体被要求从 `example.com` 抓取页面作为更大任务的第一步。它汇报称沙箱内部网络中断，并请求运维人员修复连接。运维人员将智能体的命令粘贴到 `sbx exec` 中运行，不到一秒就收到了回复，没有任何超时。该沙箱是用 balanced 预设创建的，没有配置任何自定义规则。

团队的第一个猜测是代理故障，因为响应里包含两个彼此矛盾的状态行；第二个猜测是 DNS 解析失败。你拿到了运维人员执行的两次请求、针对该主机的策略检查输出、策略日志，以及随后修改规则的命令。

## Evidence

- [在 m101-policy 内部向 example.com 发起的 HEAD 请求与 GET 请求](evidence/what-the-agent-saw.txt)
- [sbx policy check network 对 example.com 的判定结果](evidence/check-network-before-any-rule.txt)
- [m101-policy 的策略日志](evidence/the-policy-log.txt)
- [添加沙箱作用域 allow 规则及其后的策略列表](evidence/one-allow-rule-later.txt)
- [添加 allow 规则之后的 HEAD 请求](evidence/the-same-request-after-the-allow.txt)
- [用 deny 规则替换 allow 之后的 GET 请求](evidence/an-explicit-deny-reads-differently.txt)
- [allow 规则仍然存在时添加 deny 规则的输出](evidence/a-deny-against-an-existing-allow.txt)

## Questions

1. HEAD 请求打印出两行状态行并以退出码 0 结束。每一行分别由哪个组件发出，退出码为什么是 0？
2. 检查结果说是隐式（implicit）且未点名任何规则。究竟是什么裁决了这个请求？
3. 日志显示了两个经由不同代理路径放行的主机。`forward-bypass` 说明了什么？
4. 添加允许规则后，同一个请求的第一行状态行发生了什么变化？
5. 显式拒绝（explicit deny）返回了不同的响应体。从沙箱内部和从宿主机上分别如何区分这两种拒绝？
6. 为什么第一次添加拒绝规则遭到拒绝，正确的操作顺序是什么？

## Walkthrough

1. **逐行阅读 HEAD 请求输出。** `HTTP/1.1 200 OK` 是正向代理接受 `CONNECT` 隧道建立。紧随其后的 `HTTP/1.1 403 Forbidden` 是在 TLS 会话内部发回的，附带了一段 90 字节的纯文本响应体，使用沙箱信任的证书签发。curl 把两者都打印了出来，并且因为收到了完整响应而以 0 退出。GET 请求展示了响应体内容：访问 `example.com:443` 需要审批。既没有变慢，也没有不可达，是代理返回了一项策略裁决。
2. **向鉴权器查询裁决原因。** `sbx policy check network` 会在不实际发包的情况下运行与代理相同的鉴权逻辑。对于沙箱上下文中的该主机，它返回 `allowed: false`、`deny_kind: implicit`、原因 `No matching allow rule (default deny)`，且没有匹配到任何规则。balanced 预设列出了 194 个主机，而 `example.com` 不在其中。该请求未匹配任何规则，因此被默认拒绝。
3. **阅读策略日志。** 被拦截的那一行记录了主机名、代理路径 `forward`、规则文本 `no applicable policies for op(...)` 以及相同的拒绝原因。另外两行已放行的记录展示了预设放行的机制：一个包仓库主机经由 `forward`，而一个下载主机经由 `forward-bypass`，即代理不作内容检查的直通隧道。日志记录了什么被放行，而检查命令解释了为什么。
4. **添加一条窄作用域规则。** `sbx policy allow network --sandbox m101-policy example.com` 在本地作用域中仅为那一个沙箱添加了规则，随后的 `policy ls` 计数变为 195 个主机。同一个 HEAD 请求现在以 `HTTP/1.0 200 Connection established` 开头，随后是源站返回的 `HTTP/2 200`。代理直接建立隧道转发连接，不再介入应答。
5. **对比两种拒绝方式。** 用 deny 规则替换 allow 规则后，GET 响应体变为 `Blocked by local rule for example.com:443`，而隐式拒绝则是请求审批。在宿主机上，检查命令对第二种情况报告 `deny_kind: explicit` 并附带规则 ID，对第一种则报告 `implicit`。
6. **注意操作顺序。** 当同一作用域内仍存在针对 `example.com` 的 allow 规则时，为该主机添加 deny 规则会遭到拒绝，且报错指明了冲突的 allow 规则。必须先移除 allow，再添加 deny。求值时确实是 deny 优先，但 CLI 并不允许在同一作用域下同时存储这一对规则。

## Resolution

故障发生时外部网络并没有中断，而是受限于默认代理白名单配置：`example.com` 不在拥有 194 个主机的 balanced 预设允许列表中。代理以隐式默认策略拒绝了连接，并在 TLS 内返回 403 状态码与一条需要审批的消息。加上沙箱作用域的 allow 规则后，同一个请求变成了经隧道透传的源站 200 响应。智能体的误报正如失效模式课程所预言的那样：它只读了一个状态现象，就上报了一个未经核实的根因。

修复措施如下：

1. 修改智能体的指令，使其在收到带有审批说明响应体的 403 时，将其上报为带有主机名与端口的策略裁决，以便运维人员添加规则。
2. 在动手排查网络之前，先运行 `sbx policy check network --sandbox NAME host:port --json`，读取 `deny_kind` 和 `rule`。
3. 针对单个智能体的需求使用 `--sandbox` 添加局部规则，将全局策略留给所有智能体都需要访问的主机。在同一作用域添加拒绝规则前，先移除该作用域下同一主机的允许规则。

## Wrong turns

- "重启守护进程，代理返回了两个不同的状态码。" 这两行都是代理正常履行职责的表现：第一行接受隧道请求，第二行拒绝目标主机。重启不会改变任何策略规则。
- "这是 DNS 问题，因为 example.com 无法解析。" 请求已经带着主机名到达了代理，代理依据策略拒绝了该主机。响应体、检查命令和日志全都明确写出了主机名和端口。
- "把 example.com 加入全局允许列表以彻底消除这个问题。" 全局规则会让所有沙箱都能访问该主机。局部作用域正是为了满足单一智能体的需求而存在的。
- "现在加一条拒绝规则，这样智能体就不会再试了。" 这条拒绝规则会与同作用域的允许规则冲突而被拒绝，而且智能体的任务本身就需要访问该主机。应当修正的是智能体的报错方式，而不是封禁主机。

## Generalize

智能体上报的故障只是它给出的一条主张，而不是最终诊断。在智能体之外复现该调用，完整读取整个响应而不仅仅是第一行状态，并在翻查底层网络故障之前先向策略层询问裁决结果。带有响应体的拒绝是一次明确答复，超时才是一次故障。

## Taught in

[策略页面](../../../manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md)解释了作用域与 `check network`，[代理页面](../../../manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md)解读了 403 响应与日志，而[失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则指出了智能体上报未经检查的虚假根因这一失效模式。
