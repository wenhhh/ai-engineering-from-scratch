---
id: cloud-sandbox-clock-and-bill
title: 在寿命仅一小时的云沙箱里跑一整天的构建
card: sandboxes
kind: estimate
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, applied-ai-engineer]
rounds: [system-design, screen]
tags: [sandbox, cloud, ttl, cost, capacity]
minutes: 8
lessons: []
manuals: [docker-sandboxes-101#s-sbx-cloud-run-move-and-ttl]
practice: []
cheatsheet: [docker-sandboxes]
related: [sandboxes/template-or-kit-for-the-toolchain]
updated: 2026-11-03
---

一次构建大约需要一整天的挂钟时间，你希望把它放到云沙箱上运行，因为笔记本合盖就会中断本地执行。请估算完全使用默认配置会发生什么，随后选定合适的计时器与规格配置，并给出大致账单量级及推算依据。

## Short answer

如果全用默认值，沙箱会采用 `small` 规格（2 核 vCPU、4096 MiB 内存），TTL 从创建起算仅为一小时且未设 `--on-timeout`，于是服务端在可恢复时暂停、否则直接删除，构建跑满一小时就会中断。正确做法是将 `--ttl` 设为上限 24 小时并配合 `--on-timeout stop`，需要时用 `sbx --cloud ttl +2h` 续期，并选用 `xl` 规格（16 核 vCPU、32768 MiB 内存，发布博客标价每小时 1.12 美元）。该规格跑满一天约为二十几个小时乘以一美元多，总额不到三十美元，远在 250 美元促销额度之内，且处于停止状态的沙箱不计算力费用。

## Full answer

### 五档云沙箱规格

| 规格 | vCPU | 内存 | 每小时价格（发布博客） |
|---|---|---|---|
| `micro` | 1 | 2048 MiB | $0.07 |
| `small`（默认） | 2 | 4096 MiB | $0.14 |
| `medium` | 4 | 8192 MiB | $0.28 |
| `large` | 8 | 16384 MiB | $0.56 |
| `xl` | 16 | 32768 MiB | $1.12 |

`--cpus` 与 `--memory` 成对指定时必须精确匹配上述五档之一。价格来自发布博客，文档目录本身未列价格，因此账单属于估算而非正式报价。博客提到算力按秒计费，而官方文档仅确认“已停止的沙箱不计算力费用”。

### 生命周期时钟

TTL 默认为一小时，从创建时间起算最高不超过 24 小时。`ttl +2h` 只能在不超过上限的前提下延长，绝不会缩短。`--on-timeout` 可选 `stop`、`restart` 或 `delete`；`restart` 要求 `--ttl` 至少为一小时，而挂载了卷的沙箱只能选 `delete`。停止状态的沙箱状态报告为 `stopped`，恢复运行后时钟重新计时。因此超过 24 小时上限的任务必须设置检查点：保存为模板或让产物写入卷（卷是在沙箱退出时生成的快照，最后退出的沙箱会覆盖前一次快照）。

### 配额限制与迁移边界

每个账号初始配额为：10 个并发沙箱、50 个已保存沙箱、100 个卷、100 个密钥以及 3 个准备中的镜像。`sbx move NAME --to cloud` 会将文件系统打包成镜像并启动一个带新 ID 的云沙箱；构建进程本身不会迁移，需由智能体在云端重新触发。工具包（Kit）的网络规则和本地环境变量随镜像一并带走，而密钥存储、宿主机挂载、本地策略规则、宿主机端口绑定和运行中进程都会留在本地；通过交互式登录写入容器文件系统的凭据文件若不提前删除也会被一并打包带走。云端拥有独立的密钥与策略存储，拒绝 HTTP 方法规则和治理配置文件，且发布的端口会变成需要自行鉴权的公网 HTTPS URL。使用云沙箱要求 `sbx` 0.45.1 及以上版本并开通按量付费计划。

## Follow-ups

- **Level 3:** 如果构建耗时超过一天怎么办？ Expected: 借助检查点、保存模板或写入卷来分段执行，因为单次生命周期的 TTL 无法超过创建起 24 小时的上限。
- **Level 3:** 你在构建中途把笔记本沙箱迁移到了云端，构建会接着断点继续跑吗？ Expected: 不会；只有文件系统随镜像迁过去，进程本身留在原地，需要让智能体在云端重新启动构建。
- **Level 4:** 迁移到云端前应当先删掉哪些文件？ Expected: 交互式登录留下的本地凭据文件，因为文件系统快照会原样打包普通文件，而安全密钥库本身不会随行。
- **Level 4:** 为什么说这个费用只能算估算，而不能当作报给财务的正式数字？ Expected: 价格引用自发布博客而非官方文档，按秒计费也是博客声明，文档中只白纸黑字确认了已停止沙箱不计算力费这一条。

## Wrong answers

- "云沙箱默认 TTL 是一天。" 默认值是一小时，一天是不可逾越的上限。
- "用负数给 TTL 续期就能缩短寿命。" `ttl` 命令只能延长，不支持缩短。
- "`sbx move` 会把正在跑的构建进程一起搬过去。" 它只搬运文件系统镜像，所有运行中进程都会丢失。

## Taught in

手册中的 [云沙箱章节](../../../manuals/docker-sandboxes-101/sections/7-1-sbx-cloud-run-move-and-ttl.md) 列出了规格档位、TTL 规则、账号配额以及 `sbx move` 的迁移范围。
