---
id: the-key-that-was-a-placeholder
title: 日志里的密钥只是占位符
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, design-review]
tags: [sandbox, secrets, proxy, placeholder, credential-isolation]
minutes: 20
lessons: []
manuals: [docker-sandboxes-101#s-sbx-secret-set-import-and-set-custom, docker-sandboxes-101#s-sbx-policy-log-and-the-proxy, docker-sandboxes-101#s-kit-tck-diagnose-and-the-claims-this-manual-checked]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: sbx v0.47.0
  model: none; shell commands inside the sandbox
  hardware: one Mac with the microVM runtime
source:
  - manuals/docker-sandboxes-101/capture/out/10-env-sentinel.txt
  - manuals/docker-sandboxes-101/capture/out/10-placeholder.txt
  - manuals/docker-sandboxes-101/capture/out/10-swap-curl.txt
  - manuals/docker-sandboxes-101/capture/out/10-receiver.log
  - manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md
  - manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md
  - manuals/docker-sandboxes-101/sections/7-4-kit-tck-diagnose-and-the-claims-this-manual-checked.md
---

## Situation

一名安全审查员在审阅沙箱智能体会话的记录。智能体当时正被要求排查一个失败的请求，于是运行 `env` 把环境变量打印到了团队共享的日志里。其中一行写着 `M101_RECV_KEY=sbx-cs-<rand>`，采集文件掩盖了其中的随机部分。审查员随后提交工单：智能体以明文持有凭据，该值已落入共享日志，要求立即轮换密钥。

平台工程师不同意，表示这个值并不是真正的密钥，但谁也说不清原因。你手上有智能体打印的环境变量行、密钥库中的记录、从同一个沙箱内部发出的四次请求，以及这些请求抵达的宿主机接收端日志。

## Evidence

- [m101-secret 沙箱内部环境中的两行自定义配置](evidence/what-the-agent-printed.txt)
- [带有指定占位符前缀的自定义密钥设置命令](evidence/how-a-placeholder-is-set.txt)
- [sbx secret ls 中 M101_RECV_KEY 的存储记录](evidence/the-stored-record.txt)
- [从沙箱内部发出的四个携带占位符的请求](evidence/four-requests-from-inside.txt)
- [宿主机接收端日志记录下的三个请求](evidence/what-the-receiver-logged.txt)

## Questions

1. 日志中打印出来的值是真正的凭据吗？密钥库记录中的哪个字段能够一锤定音？
2. 前三个请求返回了 204。接收端在每个请求头里实际收到了什么，这说明替换发生在何处？
3. 第四个请求没有收到回复，状态码为 000。为什么会这样，这说明把占位符发送到未绑定的主机时会发生什么？
4. 这些证据确认了手册声明台账（Claims ledger）中的哪一行，又有哪一项关于代理的声明仍处于未核查状态？
5. 这张安全工单最终应当如何处理？

## Walkthrough

1. **查看打印出来的两行内容。** `M101_RECV_KEY` 的值是 `sbx-cs-<rand>`，另一行自定义配置的值是单词 `proxy-managed`。手册列出了当前版本中的三种哨兵（Sentinel）格式：服务商密钥使用 `proxy-managed`，Git 主机使用令牌形占位值，自定义密钥使用 `sbx-cs-<rand>`。打印出来的值正是自定义密钥的格式。
2. **查看占位符是如何生成和存储的。** `set-custom` 会为目标主机和环境变量名保存一个占位符，指定 `--placeholder 'sk-{rand}'` 后保存的值就是 `sk-<rand>`。`secret ls` 中 `M101_RECV_KEY` 的记录有两个关键字段：`placeholder` 是 `sbx-cs-<rand>`，而 `secret` 被掩码显示为 `m101-d**************0000`。沙箱内部环境变量里装的是第一个字段，第二个字段从未离开过宿主机的密钥库。
3. **跟踪占位符发往已绑定主机的情况。** 从沙箱内部发往 `host.docker.internal:18080` 的三个请求都返回了 204：一个把环境变量放进 `Bearer`，一个直接把占位符字面量写进请求，还有一个不带认证方案、直接传裸值。接收端日志显示前两个请求收到了 `Bearer m101-dummy-receiver-0000`，`X-Demo` 头里也收到了同样的值，第三个请求的整个 `Authorization` 头则是那个裸的真实值。真实凭据只出现在宿主机这一侧，并且原本占位符在哪儿，它就出现在哪儿。可见替换是在正向代理中完成的子串替换，且仅针对该密钥绑定的主机生效。
4. **跟踪发往另一个主机名时的情况。** 第四个请求发往 `gateway.docker.internal:18080`。该主机名位于 `NO_PROXY` 中，因此 curl 跳过了正向代理而直接发起连接，随后被透明代理拦截：返回空响应、状态码 000、退出码 52。没有任何内容被替换。占位符只要发往其他任何地方，就始终只是占位符。
5. **在台账中定位该结果。** 手册的声明对照表将"凭据值绝不进入虚拟机"标记为已由这两份文件证实，也将"已绑定主机的请求头替换"标记为在双侧得到证实。但表格将 TLS 拦截标记为未核查（因为没有读取证书链），并将数据经由允许主机外泄的问题标记为存在争议（缺少抓包证据）。报告时做到这一步即可，不要超出证据范围。

## Resolution

日志中打印的值只是自定义密钥的占位符，而不是凭据本身。真正的凭据一直留在宿主机密钥库中。正向代理只会在发往两个已绑定主机的请求里填入真实凭据，接收端日志也证明了那里才是真实值首次出现的地方。发往其他任何主机名的请求要么只带着占位符，要么被直接拦截。工单按"未发生泄漏"关闭，并附上两条说明：第一，占位符会让读者知道存在针对某些主机的绑定密钥；第二，沙箱之所以能访问 `localhost:18080`，是因为策略规则放行了它，也就是说接收端本身是运维方显式允许的主机。

运维手册新增两条检查规程。一旦遇到疑似沙箱泄漏，在轮换任何密钥之前，先将日志打印的值与 `sbx secret ls --json` 中的 `placeholder` 字段对比。新增自定义密钥时，将其精确绑定到指定主机，并向自己控制的接收端发送一次测试请求，像本次采集一样实证替换行为生效。

## Wrong turns

- "立即轮换密钥并清理日志。" 日志里没有任何内容是真正的密钥。轮换会带来宿主机和接收端的变更成本，却解决不了任何问题，下一次会话记录里依然会打印出相同的占位符。
- "智能体读取了宿主机的钥匙串。" 客户机内部根本没有通往密钥库的路径。替换动作是在请求离开虚拟机之后，由宿主机上的代理完成的。
- "用 -e 传入真实密钥，好让智能体自己调 API。" 普通环境变量不是受保护的密钥，哨兵机制存在的意义就是让真实密钥永不进入虚拟机。通过密钥库与主机绑定才是受支持的做法。
- "代理只会修改 Authorization 头，放在别的头里的值是安全的。" 接收端日志显示 `X-Demo` 里的值同样被替换了。发往已绑定主机的请求中，无论占位符出现在哪里，自定义密钥都会被替换，因此必须把密钥绑定到精确的主机。

## Generalize

边界内的进程打印出来的疑似密钥，只有当这些完全相同的字节在边界之外依然有效时，才算真正的密钥。在定性为泄漏之前，先查明密钥保存在哪里，将打印出的字节与库中存储的占位符比对，并分别从预期目标和非预期目标向受控接收端发送这些字节。最后附上文件名，明确记录测试证明了什么、没有证明什么。

## Taught in

手册的[密钥管理页](../../../manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md)记录了占位符、替换机制与接收端表现，[代理与策略日志页](../../../manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md)解释了两条代理路径，而[声明核查台账页](../../../manuals/docker-sandboxes-101/sections/7-4-kit-tck-diagnose-and-the-claims-this-manual-checked.md)指明了这些文件各自证实了哪项声明。
