# sbx diagnose 与微虚拟机边界

> 智能体运行在宿主机虚拟机监控器之上的客户机内核容器中，拥有私有的 Docker Engine，其内部一切操作都无法触及宿主机守护进程。

你对一个代码仓库执行了 `sbx run claude`，智能体在里面跑起了 `docker build`。回到宿主机运行 `docker ps`，却什么新容器也没看到，于是你想弄清那些镜像去了哪里、智能体还能触及什么资源。`sbx diagnose` 正是首先要跑的命令，因为它能把智能体与你的宿主机之间的每一层列得一清二楚。

读完本节后，你可以读懂 `sbx diagnose` 输出、说出智能体与宿主机之间的五个隔离层，以及穿过这些边界的五扇“门”。

## sbx diagnose 检查什么 {#s-sbx-diagnose-and-the-microvm-boundary-what-sbx-diagnose-checks}

**sbx diagnose：** 一项只读检查，用于核验安装状态、平台环境、存储路径及与守护进程的连接，支持 `--output json|github-issue` 与 `--upload` {{help-sbx sbx diagnose}}。在实录 Mac 上它共执行 13 项检查并全部通过：

```listing
title: sbx diagnose 的平台与连接检查组
source: capture/out/02-diagnose.txt
lang: text
note: 安装与存储检查组已删节；采集套件将字节数与块大小掩码为 <n>。
---
  Platform
  ✓ Virtualization — supported
      kern.hv_support is 1
  ✓ mkfs.erofs — found
      /opt/homebrew/Caskroom/sbx/0.47.0/Sbx.app/Contents/libexec/mkfs.erofs, default block size <n> bytes, guest kernel page size <n> bytes
…
  Connection
  ✓ Version match — v0.47.0
  ✓ Socket — responsive
  ✓ SSH client config — not configured
  ✓ Authentication — authenticated
…
  13 passed
```

`kern.hv_support is 1` 是 macOS 上硬件虚拟化已启用的标志。客户机运行在宿主机的虚拟机监控器之上：macOS 上为 Hypervisor.framework，Windows 上为 Windows Hypervisor Platform，Linux 上为 KVM（[冲突 C3](#s-ref-sources-and-the-conflicts-register)）。`mkfs.erofs` 一行指出了客户机根文件系统的格式及其页大小，在沙箱内执行 `getconf PAGESIZE` 报告的是 `16384`（[冲突 C45](#s-ref-sources-and-the-conflicts-register)）。最后一行是登录态检查：`sbx` 虽可脱离 Docker Desktop 运行，但若未登录 Docker 账号仍会拒绝创建沙箱（[冲突 C15](#s-ref-sources-and-the-conflicts-register)）。

FAQ 给出了两条原因：每个沙箱都归属于真实个人账号，且需要向 Docker 基础设施进行认证 {{docs-sbx FAQ}}。FAQ 同时列出了产品自身需要访问的出站域名，首当其冲便是 `login.docker.com`。

## 从内核向上的五道隔离层 {#s-sbx-diagnose-and-the-microvm-boundary-five-layers-from-the-kernel-up}

在 `m101-demo` 内部，采集套件依次运行了 `uname`、`id`、`docker version` 与 `mount`：

```listing
title: 从 m101-demo 内部看到的客户机环境
source: capture/out/04-guest.txt
lang: text
note: os-release 块、Docker 客户端块、df 输出与 /etc/hosts 已删节。
---
Linux m101-demo 7.0.14 #1 SMP PREEMPT Mon Sep 21 06:45:23 UTC 2026 aarch64 GNU/Linux
…
PRETTY_NAME="Ubuntu 26.04.1 LTS"
…
uid=1000(agent) gid=1000(agent) groups=1000(agent),27(sudo),1001(docker)
16384
…
Server: Docker Engine - Community
 Engine:
  Version:          29.8.1
…
 containerd:
  Version:          v2.3.5
…
bind-<id> on /etc/resolv.conf type virtiofs (ro,relatime)
host on $CAPTURE/fixtures/repo type virtiofs (rw,nosuid,nodev,relatime)
```

文档定义了五道隔离层：虚拟机监控器（hypervisor）、网络（network）、Docker Engine、工作区（workspace）与凭据（credential） {{docs-sbx Isolation layers}}。上述实录从内部印证了其中四层：客户机内核为 `aarch64` 架构的 `7.0.14`，采用 16 KiB 内存页，系统为 Ubuntu 26.04.1；任何假定 4 KiB 页大小的构建在这里都会失败，正如一位 Docker Captain 于 2026-05-26 报告的那样 {{blog 2026-05-26 B16}}。智能体在内部以用户 `agent`（uid 1000，属于 `sudo` 与 `docker` 组）运行，文档明确指出了控制边界所在：

```rule
label: 边界究竟在哪里
source: docs-sbx Isolation layers
---
智能体在微虚拟机内部以拥有 sudo 权限的非 root 用户身份运行。真正隔离智能体的是虚拟机监控器边界，而非虚拟机内部的特权分离。
```

清单中的 Docker Engine 29.8.1 与 containerd v2.3.5 均属于微虚拟机内部，智能体构建的每一个镜像也同样留在里面。官方文档点明了这一设计的后果：智能体绝无可能访问宿主机上的 Docker 守护进程 {{docs-sbx Docker Engine isolation}}。

宿主机一侧也没有为沙箱暴露 Docker API。Kevin Wittek 在 2026-04-23 的演讲中提到，宿主机侧不提供 Moby API {{talk 2026-04-23 T06}}。期望直连 Docker API 的 REST 客户端对沙箱无效，进入沙箱执行操作需使用 `sbx exec`，详见[sbx exec、cp 与 ports 一节](#s-sbx-exec-cp-and-ports)。

**VMM：** 负责拉起客户机的虚拟机监控器。Docker 自研了这一组件，并于 2026-08-10 在 Hacker News 上澄清它并非 Firecracker（[冲突 C4](#s-ref-sources-and-the-conflicts-register)），而它是否基于 libkrun 构建则尚无确凿核实。产品对外暴露的底层名称很少：`sandboxd` 是宿主机守护进程（`sbx daemon status` 可查看其套接字），`containerd` 运行在客户机内，EROFS 出现在诊断行中，virtiofs 出现在挂载表里，发布资产中还能看到 `nerdbox`。

## 穿过边界的五扇门 {#s-sbx-diagnose-and-the-microvm-boundary-the-doors-through-the-boundary}

Kevin Wittek 在 2026-09-04 总结了通往沙箱的四处入口：绑定挂载、网络、密钥注入与 MCP {{talk 2026-09-04 T02}}。实录输出里每扇门都对应客户机中的一行信息：工作区是 `host on $CAPTURE/fixtures/repo type virtiofs (rw,...)`，按与宿主机完全相同的路径挂载；`/etc/resolv.conf` 是另一条来自宿主机的只读 virtiofs 绑定，因此域名解析直接使用宿主机解析器；网络之门是环境变量 `HTTPS_PROXY=http://gateway.docker.internal:3128`（[见实录](manuals/docker-sandboxes-101/capture/out/04-env.txt)）；密钥之门则是哨兵值 `ANTHROPIC_API_KEY=proxy-managed`。

MCP 之门是 `MCP_GATEWAY_URL=http://mcp-gateway.docker.internal/mcp`。而另外两行 `SSH_AUTH_SOCK=/run/ssh-agent.sock` 与 `SSH_AUTH_SOCK_GATEWAY=gateway.docker.internal:3129` 构成了被转发的 SSH 代理——一扇演讲中未提及的第五扇门。文档指出该转发默认开启 {{docs-sbx Credential isolation}}，[密钥一节](#s-sbx-secret-set-import-and-set-custom)还会回到这里。[图 3.1](#fig-3-1) 将这五层堆叠展示并标出了五扇门。

微虚拟机自身也有资源上限。`--memory` 默认取宿主机内存的 50%，并钳位在 512 MiB 到 32 GiB 之间 {{help-sbx sbx create}}；`--cpus 0` 代表分配宿主机全部 CPU，在 Linux arm64 上最多 16 核 {{help-sbx sbx create}}。实录 Mac 上 `m101-policy` 分得了 `cpu 10` 与 `memory 32 GiB`（[见实录](manuals/docker-sandboxes-101/capture/out/09-create.txt)）。

```figure
id: fig-3-1
kind: layers
title: m101-demo 的层级结构与五扇边界之门
claim: 智能体运行在客户机内核内的私有 Docker Engine 之上，共有五扇门跨越虚拟机监控器边界：挂载、网络、密钥、MCP 与 SSH 代理。
caption: 请从宿主机行自上而下阅读。虚线代表虚拟机监控器边界，其下方所有方框均位于微虚拟机内；右侧每扇门均标出了打开该通道的客户机配置行。来自 capture/out/04-guest.txt 与 04-env.txt。
```

```takeaways
- 先运行 `sbx diagnose`，重点核对 Virtualization、mkfs.erofs 与 Authentication 三行。
- 将微虚拟机边界视为真正的安全边界：智能体在内部拥有 sudo 权限和私有的 Docker Engine。
- 需预期客户机使用 16 KiB 内存页与独立镜像存储，内部构建永远不会出现在宿主机上。
- 打开沙箱前先盘点五扇门：挂载、网络、密钥、MCP 与 SSH 代理。
```

Sources: 参考来源：help-sbx sbx diagnose, sbx create, sbx daemon start (research/sources/help-sbx.md); docs-sbx Security model, Isolation layers, Default security posture, Architecture, FAQ (research/sources/docs-sandboxes.md); research/conflicts-register.md rows C3, C4, C15, C45; talk T02 (2026-09-04), T06 (2026-04-23), blog B16 (2026-05-26), HN01 (2026-08-10) from research/plan.md; capture/out/02-diagnose.txt, 02-diagnose.json, 02-daemon-status.txt, 04-guest.txt, 04-env.txt, 09-create.txt
