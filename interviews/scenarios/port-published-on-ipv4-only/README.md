---
id: port-published-on-ipv4-only
title: 只在一个回环地址上响应的已发布端口
card: scenarios
kind: incident
level: 1
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, debugging]
tags: [sandbox, ports, ipv6, loopback]
minutes: 15
lessons: []
manuals: [docker-sandboxes-101#s-sbx-exec-cp-and-ports, docker-sandboxes-101#s-ref-sources-and-the-conflicts-register]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: sbx v0.47.0
  model: none; shell commands inside the sandbox
  hardware: one Mac with the microVM runtime
source:
  - manuals/docker-sandboxes-101/capture/out/05-ports.txt
  - manuals/docker-sandboxes-101/capture/out/05-ports-curl.txt
  - manuals/docker-sandboxes-101/capture/out/05-ports-ls.txt
  - manuals/docker-sandboxes-101/capture/out/05-ports-tcp.txt
  - manuals/docker-sandboxes-101/capture/out/05-ports-unpublish.txt
  - manuals/docker-sandboxes-101/sections/2-2-sbx-exec-cp-and-ports.md
  - manuals/docker-sandboxes-101/sections/r-7-sources-and-the-conflicts-register.md
---

## Situation

一名开发者在沙箱内部 8080 端口启动了一个静态网站服务，并通过 `sbx ports m101-demo --publish 18081:8080` 将其发布到宿主机。宿主机上的浏览器可以正常打开页面。但同一宿主机上的测试框架却报告无法连接，日志显示它尝试连接了 `::1`。开发者怀疑沙箱内的服务器只监听了单个网卡接口，于是开始动手修改服务配置。

你手头有发布端口命令及其输出列表、在两个回环地址上请求同一 URL 的结果、`sbx ls` 中的端口列信息、指定了协议的第二次发布记录，以及取消发布端口的调用记录。

## Evidence

- [未指定协议的端口发布命令与列表](evidence/publish-and-list.txt)
- [在两个回环地址上访问同一 URL](evidence/two-loopbacks.txt)
- [sbx ls 中 PORTS 列的绑定信息](evidence/the-ports-column.txt)
- [指定协议后的发布记录与 JSON 列表](evidence/a-dual-stack-publish.txt)
- [两次取消发布调用与清空后的列表](evidence/unpublish.txt)

## Questions

1. 拒绝连接的是哪一侧：沙箱内的服务，还是宿主机侧的绑定？列表中的哪项信息能证明？
2. 不指定协议时发布端口会绑定什么，这项行为从哪个版本开始生效？
3. 如何发布端口才能让两个回环地址都正常响应？
4. 在重新附加到现有沙箱时，往 `sbx run` 传入 `-p` 参数没有起作用，为什么？
5. 如何移除一条端口绑定，又如何确认它已经彻底消失？

## Walkthrough

1. **查看协议列。** 发布命令返回了 `Published 127.0.0.1:18081 -> 8080/tcp4`，列表也只显示了一行，宿主机地址为 `127.0.0.1`，协议为 `tcp4`。宿主机侧的绑定是纯 IPv4 的，请求根本没有触及沙箱内部的服务。
2. **用两次请求结果确认。** 访问 `127.0.0.1:18081` 返回 200。访问 `[::1]:18081` 则连接失败，curl 以退出码 7 结束。失败的一侧是没有监听器在监听的宿主机回环地址。
3. **指出背后规则。** 不写协议时，端口发布会默认采用 `tcp4`，因此宿主机侧只有 `127.0.0.1`。手册指出这项变更始于 v0.42.0：除非显式写出协议，否则已发布端口不再监听 `::1`。而 2025 年的旧版插件曾同时绑定两个回环地址，这一点记录在冲突条目 C39 中。`sbx ls` 的 `PORTS` 列展示的也是同一份绑定信息。
4. **面向双协议族发布端口。** 执行 `--publish 8080/tcp` 会同时在临时宿主机端口上绑定 `127.0.0.1` 和 `[::1]`，`sbx ports --json` 会列出三条记录：原有的那条 `tcp4` 绑定，以及对应两个地址的两条 `tcp` 记录。当测试框架需要固定端口时，在规约中写明宿主机端口即可。
5. **移除不再需要的映射。** `--unpublish 18081:8080` 和 `--unpublish <port>:8080/tcp` 各自移除对应的映射，最终 JSON 列表变为空。`sbx run` 的 `-p` 参数只在创建沙箱时生效，之后的修改都要通过 `sbx ports` 完成。

## Resolution

沙箱内的服务本身没有问题。真正的问题在于宿主机绑定的是 `tcp4`，因此只有 `127.0.0.1` 在监听，测试框架向 `::1` 发起连接时找不到监听端口。改为带固定宿主机端口发布 `8080/tcp`，即可让两个回环地址都建立绑定，测试框架随即能够正常连接。同时还原在沙箱内部做过的配置修改。

## Wrong turns

- "把沙箱内部的服务改成监听所有网卡接口。" 访客侧通过 IPv4 映射已经能够正常响应。缺失的监听器在宿主机的回环地址上。
- "下次运行 sbx run 时加上 -p 18081:8080/tcp。" 对已经存在的沙箱，这个参数会被忽略，必须使用 sbx ports。
- "在测试框架里关闭 IPv6。" 这样虽能暂时绕过，却掩盖了绑定规则，下一个测试框架还会再次踩坑。

## Generalize

当一个客户端能连通服务而另一个不能时，先对比双方实际使用的地址，再去动服务端配置。端口映射本身带有地址族属性，查看把地址族打印出来的绑定列表，能省下在错误位置折腾一小时的时间。

## Taught in

[端口操作章节](../../../manuals/docker-sandboxes-101/sections/2-2-sbx-exec-cp-and-ports.md)给出了 `tcp4` 规则与协议对照表，[冲突登记表](../../../manuals/docker-sandboxes-101/sections/r-7-sources-and-the-conflicts-register.md)将这项变更记录为 C39。
