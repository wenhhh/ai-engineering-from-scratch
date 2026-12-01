---
id: readonly-database-in-the-sandbox
title: 一次沙箱化智能体运行中的三个连续报错
card: sandboxes
kind: debug
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, coding]
tags: [sandbox, agent-runtime, virtiofs, sqlite, allowlist]
minutes: 10
lessons: []
manuals: [docker-sandboxes-101#s-docker-agent-run-sandbox-end-to-end, docker-sandboxes-101#s-sbx-and-docker-agent]
practice: []
cheatsheet: [docker-sandboxes, agent-harness]
related: [sandboxes/blocked-host-reads-as-timeout, sandboxes/sentinel-is-not-the-key]
updated: 2026-11-03
---

执行 `docker-agent run --sandbox agent.yaml` 后打印出启动摘要、创建了虚拟机，随后报错终止：`Error: creating session store: migration failed even after database reset: failed to create migrations table: attempt to write a readonly database (1032)`。此前一次尝试还因为 `--data-dir` 指向了家目录而被拒绝，而当天第一次模型调用则收到了 `403 Blocked by network policy`。请逐一解释这三个故障，并说明运行前启动摘要本该提示什么。

## Short answer

三个问题全都与智能体配置文件本身无关。启用 `--sandbox` 时，位于工作区之外的 `--data-dir` 会被直接拒绝，因为虚拟机内只有工作区可写。403 说明模型服务端主机不在持久化放行清单内：执行 `docker-agent sandbox allow localhost:12434` 即可修复，这里写 `localhost` 是因为代理在校验规则前会把 `host.docker.internal` 改写为 `localhost`。只读数据库报错则是 SQLite 在当前宿主机的 `virtiofs` 工作区挂载上写入失败所致（尽管 `mount` 显示 `rw`），在相同挂载上用纯 Python `sqlite3` 写入会以完全相同的方式失败，而且报错退出后虚拟机仍保持运行，需要手动清理。

## Full answer

### 先学会看启动摘要

启动摘要列出了本次运行信任的所有对象：`Models gateway: none configured`、代理默认放行的目录主机、用户添加的放行清单、沙箱名称、各挂载目录及权限模式、镜像和资源配额。实录中工作区是 `rw`，而智能体文件所在目录、`.m101/cache/sandbox-kits/<hash>` 下的工具包缓存和配置目录均为 `ro`；镜像为 `docker/docker-agent-sbx-templates:latest`，分配了 `cpu 10` 和 `memory 32 GiB`。后面遇到的每一个故障都能在这些行里找到伏笔。

### 数据目录被拒的原因

采集套件为了不污染 `~/.cagent`，显式指定了 `--data-dir`、`--cache-dir` 和 `--config-dir`。加上 `--sandbox` 后，系统报错 `--data-dir must be inside the sandbox's writable workspace`，因此三者被迁入工作区下的 `.m101/`。这一迁反而把会话数据库放到了挂载目录上，埋下了第三个故障的引线。

### 模型主机名与代理改写

在虚拟机内部，`127.0.0.1` 指的是虚拟机自己，因此智能体文件里的模型地址要指向 `host.docker.internal:12434`。由于该主机不在 `NO_PROXY` 中，请求经由 `HTTP_PROXY`（`gateway.docker.internal:3128`）出站，而沙箱代理在校验规则前会将 `host.docker.internal` 翻译为 `localhost`。所以放行规则必须写 `localhost:12434`。另外，虚拟机内查询到的放行清单显示为空，是因为放行规则实际驻留在宿主机代理中，内部只见到 `proxy-managed` 密钥占位符。

### 只读数据库报错真相

数据目录所在的工作区挂载明确显示为 `rw`。SQLite 却无法创建迁移表，在同一挂载目录跑纯 Python `sqlite3` 写入探针也以一模一样的错误失败，说明根因是这台宿主机上的 `virtiofs` 写路径，而非智能体本身。采集实录还验证了其余链路：在虚拟机内把状态目录放到 `/tmp/m101` 手动启动同一个智能体文件，模型请求顺利穿过代理并拿到了正确回答。注意运行时报错退出后既不会停止也不会删除虚拟机，`sbx ls` 仍显示 `running`，必须运行 `sbx rm --force` 清理；否则下次在同工作区启动时只要挂载集合未变就会继续复用这台虚拟机。

## Follow-ups

- **Level 3:** 为什么智能体文件里写 `127.0.0.1:12434` 在宿主机能通，进沙箱却不行？ Expected: 虚拟机里的回环地址指向虚拟机自身；必须改用 `host.docker.internal`，同时因代理改写名字而放行 `localhost:12434`。
- **Level 3:** 你明明放行了一个主机，智能体在沙箱内打印放行清单却是空的，规则丢了吗？ Expected: 没丢；放行规则生效在宿主机侧的代理上，虚拟机内部看到的清单并不是强制执行的所在。
- **Level 4:** 如何证明 SQLite 报错的锅在挂载层而不在智能体程序？ Expected: 在同挂载上用纯 Python `sqlite3` 直接建表写入复现完全相同的报错，`mount` 依然显示 `rw`，而将状态路径挪到虚拟机内部 `/tmp` 后同一智能体立即跑通。
- **Level 4:** 运行失败退出后留下了什么现场？怎么清理？ Expected: 留下一台运行时不会自动停止或删除的运行中虚拟机；需手动执行 `sbx rm` 清除，否则下次运行会复用它。

## Wrong answers

- "工作区挂载成了只读，改一下目录权限就行。" 挂载属性本来就是 `rw`，故障出在通过 `virtiofs` 写 SQLite 的路径上，直接探针就能复现。
- "按命令行帮助说的把 `--data-dir` 指回家目录。" 在 `--sandbox` 模式下家目录路径会被直接驳回，只有工作区允许写入。
- "放行规则应该写 `host.docker.internal:12434`。" 代理在检查规则前会先把该域名改写为 `localhost`，因此规则里必须写 `localhost`。

## Taught in

手册中的 [端到端沙箱运行章节](../../../manuals/docker-sandboxes-101/sections/1-2-docker-agent-run-sandbox-end-to-end.md) 完整记录了这三次失败与启动摘要，[开篇章节](../../../manuals/docker-sandboxes-101/sections/1-1-sbx-and-docker-agent.md) 介绍了两条启动路径。
