---
id: hypervisor-is-the-boundary
title: 智能体有 sudo 和 Docker 引擎，隔离墙在哪里
card: sandboxes
kind: concept
level: 1
roles: [agentic-ai-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, system-design]
tags: [sandbox, microvm, isolation, docker-engine, boundary]
minutes: 6
lessons: []
manuals: [docker-sandboxes-101#s-sbx-diagnose-and-the-microvm-boundary, docker-sandboxes-101#s-sbx-mcp-add-load-and-static-mcp]
practice: []
cheatsheet: [docker-sandboxes]
related: [protocols/roots-are-not-a-sandbox]
updated: 2026-11-03
---

在 Docker 沙箱内部，智能体以 uid 1000 运行且属于 `sudo` 和 `docker` 用户组，执行 `docker version` 也能连上服务端。一名队友据此认为这和以 root 跑普通容器没区别。真正的隔离墙究竟划在哪里？墙内哪些东西完全属于智能体？

## Short answer

真正的隔离墙是客户机内核之下的虚拟机监控器（Hypervisor）边界，而不是虚拟机内部的用户权限。官方文档明确指出：智能体是虚拟机内部拥有 sudo 权限的非 root 用户，隔离智能体的是 Hypervisor 边界，而非虚拟机内部的权限隔离。这条线之下的一切都归智能体所有，包括它私有的 Docker 引擎：它在里面构建的镜像绝不会出现在宿主机的 `docker ps` 中，宿主机也完全不向沙箱提供任何 Docker API。

## Full answer

### 从内部观察到的五层结构

`sbx diagnose` 会标明底层平台：`kern.hv_support is 1` 代表硬件虚拟化，客户机运行在宿主机 Hypervisor 之上。从内部运行 `uname`、`id`、`docker version` 和 `mount` 可以看到：`aarch64` 架构搭配 16 KiB 内存页（`getconf PAGESIZE` 输出 16384）的客户机内核、uid 1000 的 `agent` 用户、自带 containerd 的私有 Docker Engine 服务端，以及通过 `virtiofs` 挂载到与宿主机相同绝对路径的工作区。

文档列出了五层隔离：Hypervisor、网络、Docker Engine、工作区与凭据。内部的 Docker 引擎完全归智能体使用，构建出的镜像留存在虚拟机内部，智能体也访问不到宿主机上的守护进程。宿主机一侧也不存在 Moby API，所以指望用传统 Docker REST 客户端连接沙箱是行不通的，`sbx exec` 才是进入沙箱的入口。

### 穿过隔离墙的五扇门

数一下客户机环境变量与挂载点中实际跨过隔离线的通道：

| 通道 | 客户机内的表现 |
|---|---|
| 目录挂载 | `host on <workspace> type virtiofs (rw,...)`，外加只读绑定 `/etc/resolv.conf` |
| 网络代理 | `HTTPS_PROXY` 指向 `gateway.docker.internal:3128` |
| 密钥哨兵 | 服务商密钥环境变量被设为占位哨兵 `proxy-managed` |
| MCP 网关 | `MCP_GATEWAY_URL` 指向 `mcp-gateway.docker.internal/mcp` |
| SSH 代理 | `SSH_AUTH_SOCK=/run/ssh-agent.sock` 通过 `gateway.docker.internal:3129` 转发 |

每一扇门都是宿主机策略介入执行的位置。智能体哪怕在里面使用 sudo，也改不了究竟开了哪几扇门。

### 队友看对的那一半

在虚拟机内部，智能体确实掌控整个文件系统、容器引擎和全部进程。另外，如果某个编译工具默认假定 4 KiB 内存页，在这个客户机上就会报错。虚拟机也有自己的资源配额：内存默认取宿主机内存的一半，限制在 512 MiB 到 32 GiB 之间；`--cpus 0` 代表可使用全部宿主机 CPU，在 Linux arm64 上最多 16 核。但这些都是资源预算，而不是安全控制边界。

### 有一项东西并不在墙内

在宿主机上通过 `--command` 注册的 MCP 服务器是以宿主机用户权限直接跑在宿主机上的，处于引擎边界与网络策略之外。只有由智能体在虚拟机内部启动的服务才受沙箱规则约束。

## Follow-ups

- **Level 1:** 智能体执行 `docker build` 后，宿主机的 `docker ps` 却什么也看不到，为什么？ Expected: 容器引擎及其镜像存储完全位于虚拟机内部，宿主机的守护进程是另一套彼此隔离的引擎。
- **Level 2:** 某个编译好的工具在沙箱内因内存页大小报错崩溃，客户机环境有什么特殊之处？ Expected: 客户机内核使用 16 KiB 内存页，`getconf PAGESIZE` 返回 16384，`sbx diagnose` 还会对比它与 `mkfs.erofs` 的块大小。
- **Level 2:** 列出宿主机资源或请求穿过隔离墙进入虚拟机的每一条通道。 Expected: 工作区挂载、网络出站代理、密钥占位哨兵、MCP 网关 URL 以及转发的 SSH agent。
- **Level 3:** 哪种注册方式的 MCP 服务器不受这堵隔离墙保护？ Expected: 使用 `--command` 注册的服务器，它以宿主机用户身份直接在宿主机运行，不受沙箱网络策略管辖。

## Wrong answers

- "在沙箱里能用 sudo 就等于拿到了我笔记本的 root。" 里面的用户只是客户机用户；真正起控制作用的是 Hypervisor，文档明确说明内部并不依赖权限隔离。
- "沙箱共用了我本地的 Docker 守护进程。" 每个沙箱都运行独立私有的 Docker Engine，宿主机不会向虚拟机暴露任何 API。
- "不用 Docker Desktop 跑沙箱，说明不需要登录账号。" `sbx` 确实可以脱离 Desktop 运行，但在未登录时仍拒绝创建沙箱，FAQ 给出了具体原因。

## Taught in

手册中的 [microVM 边界章节](../../../manuals/docker-sandboxes-101/sections/3-1-sbx-diagnose-and-the-microvm-boundary.md) 从内部实测了客户机并列出五扇跨界通道，[MCP 章节](../../../manuals/docker-sandboxes-101/sections/3-6-sbx-mcp-add-load-and-static-mcp.md) 指出了那类直接跑在宿主机上的服务。
