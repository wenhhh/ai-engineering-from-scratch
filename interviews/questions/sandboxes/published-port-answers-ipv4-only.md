---
id: published-port-answers-ipv4-only
title: 端口在 IPv4 回环通了，在 IPv6 回环却被拒绝
card: sandboxes
kind: debug
level: 2
roles: [agentic-ai-engineer, applied-ai-engineer]
rounds: [debugging, coding]
tags: [sandbox, ports, exec, cp, networking]
minutes: 6
lessons: []
manuals: [docker-sandboxes-101#s-sbx-exec-cp-and-ports]
practice: []
cheatsheet: [docker-sandboxes]
related: [sandboxes/hypervisor-is-the-boundary]
updated: 2026-11-03
---

你用 `sbx ports` 发布了端口映射 `18081:8080`。宿主机上的客户端连接 `[::1]:18081` 时连接被拒绝，而连接 `127.0.0.1:18081` 却正常返回 200。请解释默认行为、写出同时修好两个地址的端口规格写法，并说出另外两个规则与 `docker` 同名命令不同的 `sbx` 子命令。

## Short answer

在没有显式指定网络协议版本时，发布端口命令默认使用 `tcp4`，因此宿主机只绑定 `127.0.0.1`；这是 v0.42.0 引入的变更，实录中向 `::1` 发起的 `curl` 以退出码 7 失败。应改为发布 `8080/tcp` 以同时绑定两个回环地址（各自映射到宿主机临时端口），而取消发布时不带协议即可同时清除两种形式。另两个与 `docker` 表现不同的子命令是 `sbx exec`（默认以 `agent` 用户执行、会自动拉起已停止的沙箱且不支持后台分离模式）和 `sbx cp`（要求一侧写成 `SANDBOX:PATH` 且禁止在两个沙箱之间直接拷贝）。

## Full answer

### 地址族绑定规则表

| `PROTOCOL` | 省略 `HOST_IP` 时的宿主机绑定 |
|---|---|
| 无 | 按 `tcp4` 绑定 `127.0.0.1`；若显式给出 IPv6 的 `HOST_IP` 则按 `tcp6` 绑定 `::1` |
| `tcp`、`udp` | 同时绑定 `127.0.0.1` 和 `::1`（若沙箱仅支持 IPv4 则只绑 `127.0.0.1`） |
| `tcp4`、`udp4` | `127.0.0.1` |
| `tcp6`、`udp6` | `::1` |

`sbx ports SANDBOX --json` 会列出每条绑定的 `host_ip`、`host_port`、`sandbox_port` 和 `protocol`，`sbx ls` 则在 `PORTS` 列展示它们。`sbx run` 上的 `-p` 参数只在创建期生效，重连已有沙箱时会被忽略，后续变更必须使用 `sbx ports`。发布端口前会自动启动处于停止状态的沙箱。在云沙箱中，发布的端口会分配一个公网 URL 且不支持 UDP。

### `exec` 与 `cp` 的差异

`sbx exec` 默认在工作区目录下以 uid 1000（属于 `sudo` 和 `docker` 组）运行命令，帮助文档中安装包时需加 `-u root`。帮助里出现了 `-d` 参数，但仅用来声明“不支持后台分离执行”；加上 `--cloud` 时，`-d`、`--user` 和 `--privileged` 会被直接报错拒绝而不是默默忽略。沙箱内环境变量 `SANDBOX_NAME` 与 `SANDBOX_ID` 标明当前沙箱，`WORKSPACE_DIR` 标明工作区挂载路径。

`sbx cp SRC DST` 要求一端是 `SANDBOX:PATH`、另一端是宿主机路径。实录中尝试在两个沙箱间直接拷贝以退出码 1 报错 `copying between sandboxes is not supported`，必须经由宿主机分两步中转。沙箱路径是容器内部路径，因此 `/tmp` 下的文件位于工作区挂载之外，会随沙箱销毁而消失。文件拷出曾修过安全漏洞：v0.38.0 修复了允许拷出逃逸目标路径的 CVE-2026-17106。

## Follow-ups

- **Level 2:** 在一个不带 `-p` 创建的沙箱重连时传入 `-p 18081:8080`，结果什么端口也没暴露，为什么？ Expected: `-p` 只在首次创建沙箱时有效；对已有沙箱必须改用 `sbx ports --publish`。
- **Level 3:** `sbx cp a:/tmp/x b:/tmp/x` 执行失败了，怎么把文件挪过去？ Expected: 经由宿主机路径分两次拷贝中转，因为系统不支持沙箱之间直接互拷。
- **Level 3:** 为什么 `--cloud` 选择直接拒绝 `--privileged`，而不是像某些参数那样静默忽略？ Expected: 静默忽略会让脚本误以为自己拿到了特权模式；明确拒绝才能保持本地与云端行为诚实一致。
- **Level 4:** 你绑定了 `8080/tcp`，之后执行不带协议的取消发布命令 `8080`，还会剩下什么绑定？ Expected: 什么都不剩；不带协议的取消发布命令会同时移除默认单栈和双栈映射。

## Wrong answers

- "虚拟机里把 IPv6 关掉了。" 绑定哪个地址族是由端口规格里的协议在宿主机侧决定的。
- "取消发布时必须写上当初发布时用的同一套协议后缀。" 不加协议即可同时解除两种形式的映射。
- "`sbx exec -d` 会把命令放到后台运行。" 根本不支持后台分离执行，帮助信息列出 `-d` 只是为了声明它不可用。

## Taught in

手册中的 [exec、cp 与端口章节](../../../manuals/docker-sandboxes-101/sections/2-2-sbx-exec-cp-and-ports.md) 记录了 `tcp4` 默认绑定、两次 `curl` 实测结果以及被拒绝的跨沙箱拷贝。
