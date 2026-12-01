---
id: template-or-kit-for-the-toolchain
title: 折腾一小时的工具链：用模板还是工具包共享
card: sandboxes
kind: tradeoff
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [sandbox, template, kit, snapshot, secrets]
minutes: 8
lessons: []
manuals: [docker-sandboxes-101#s-sbx-template-save-and-load, docker-sandboxes-101#s-sbx-cloud-run-move-and-ttl]
practice: []
cheatsheet: [docker-sandboxes]
related: [sandboxes/sentinel-is-not-the-key]
updated: 2026-11-03
---

一名同事花了一个小时在沙箱里装好了一套工具链，想让全团队明天直接从这个环境起步。一种办法是用 `sbx template save` 保存并导出 tar 包；另一种是编写工具包（Kit）声明安装步骤。请对比这两种方案，并指出模板里会悄悄携带哪些工具包绝不会包含的内容。

## Short answer

模板是把容器文件系统拍成快照存成镜像，可通过 `sbx run --pull never -t TAG AGENT` 复用，或经由 `sbx template load` 导入 OCI tar 包迁移到另一台机器；它速度极快且字节精确，但也是一堆没人逐行审查的二进制字节。工具包则明文声明安装命令、文件、放行主机与凭据，因此可读、可签名且在创建期重新解析，而模板本身根本不携带任何运行时策略设置。更危险的是，模板会原封不动打包智能体在容器里写下的所有普通文件，包括写到磁盘上的任何密钥，所以凭据必须放进 `sbx secret` 而绝不能留在保存的沙箱里。

## Full answer

### 模板包含什么、排除什么

外部挂载的文件系统不包含在内：宿主机工作区和内部容器引擎存储都会被排除，因此保存模板不等于完整沙箱备份。容器文件系统其余部分则全部保留。不过智能体自身的配置文件（如设定文件）每次新建沙箱时都会重新写入，在旧沙箱里改这些文件也不会留存。运行时配置、凭据与网络规则依然由工具包提供，模板只提供镜像文件层内容。

### 实操中常踩的三个坑

执行 `sbx template save SANDBOX TAG` 前必须先停止沙箱；实录中对运行中沙箱执行保存直接报错 `cannot save a running sandbox`。保存的镜像进入沙箱运行时自己的独立镜像库，与宿主机 Docker 守护进程互不相通，所以宿主机运行 `docker image inspect` 什么也找不到，必须用 `sbx template ls`。实录导出的 OCI 布局 tar 包包含 24 个条目，另一台机器用 `sbx template load FILE` 即可离线导入，全程无需镜像仓库。复用模板时务必指定与制作时相同的智能体类型，拿 A 智能体做的模板去启动 B 智能体时系统会发出可能运行失败的警告。

### `sbx move` 中的同类权衡

将沙箱迁移到云端本质上也是把文件系统拍成模板镜像上传。工具包的网络规则和本地环境变量随镜像进入云端，而宿主机绑定挂载、安全库里的密钥、本地策略规则、宿主机端口绑定与运行中进程都会留在本地。如果智能体曾在里面交互式登录并把凭据写成了普通文件，不提前删掉就会随镜像一起传走。从云端迁回本地时，宿主机临时目录最多可能暂存 32 GiB 数据。

### 选型对照表

| 诉求 | 选择 |
|---|---|
| 追求字节完全一致、今天就用、单团队内部流转 | 模板（务必确保磁盘文件里没有密钥） |
| 需要代码审查、签名校验、动态重解析与策略控制 | 工具包（Kit） |
| 需要配置网络策略或凭据绑定 | 工具包，因为模板表达不了这些 |

## Follow-ups

- **Level 2:** 对运行中的沙箱执行 `sbx template save` 失败了，正确的操作顺序是什么？ Expected: 先执行 `sbx stop`，再带 `--output` 导出 tar 包，之后用 `sbx run --pull never -t TAG AGENT` 指定相同智能体启动。
- **Level 2:** 在宿主机跑 `docker image ls` 找不到刚刚保存的模板，它去哪了？ Expected: 保存在沙箱运行时独立的镜像存储库中，与宿主机守护进程不共享，应当使用 `sbx template ls` 查看。
- **Level 3:** 智能体在沙箱内部通过交互式登录连上了某个服务，随后执行 `sbx move` 或 `template save`，该凭据会怎样？ Expected: 它作为普通文件留在容器文件系统里，若不提前删除就会被一并打包进镜像带走。
- **Level 3:** 同事想拿到和模板制作者一模一样的主机放行清单，导入这个模板能带给他吗？ Expected: 不能；网络策略规则来自工具包或策略配置，模板只携带镜像文件系统内容。

## Wrong answers

- "模板就是整个沙箱的完整备份。" 挂载的工作区和内部引擎存储都不在模板里。
- "模板里已经把放行主机清单带过去了。" 工具包才负责携带运行时设置，模板只携带静态文件字节。
- "环境变量显示 `proxy-managed`，所以沙箱里面绝对安全无密钥。" 占位哨兵确实安全，但智能体在过程中亲手写到磁盘文件里的密钥会被模板原样拷走。

## Taught in

手册中的 [模板章节](../../../manuals/docker-sandboxes-101/sections/2-3-sbx-template-save-and-load.md) 记录了保存被拒、独立镜像库与 tar 包结构，[云沙箱章节](../../../manuals/docker-sandboxes-101/sections/7-1-sbx-cloud-run-move-and-ttl.md) 列出了 `sbx move` 携带与遗留的项目清单。
