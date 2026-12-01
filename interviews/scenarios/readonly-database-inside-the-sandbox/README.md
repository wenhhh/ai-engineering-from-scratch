---
id: readonly-database-inside-the-sandbox
title: 可写挂载目录上的只读数据库
card: scenarios
kind: incident
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [sandbox, microvm, virtiofs, sqlite, docker-agent, mounts]
minutes: 25
lessons: []
manuals: [docker-sandboxes-101#s-docker-agent-run-sandbox-end-to-end, docker-sandboxes-101#s-docker-agent-run-new-and-doctor, docker-sandboxes-101#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent, docker-sandboxes-101#s-ref-sources-and-the-conflicts-register]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: sbx v0.47.0 and docker-agent v1.149.0 on the host, with the main build of docker-agent inside the template
  model: none; the run stopped before its first model call
  hardware: one Mac with the microVM runtime
source:
  - manuals/docker-sandboxes-101/capture/out/27-sandbox-run.txt
  - manuals/docker-sandboxes-101/capture/out/27-data-dir-outside.txt
  - manuals/docker-sandboxes-101/capture/out/27-sqlite-probe.txt
  - manuals/docker-sandboxes-101/capture/out/27-inside.txt
  - manuals/docker-sandboxes-101/capture/out/27-inside-run.txt
  - manuals/docker-sandboxes-101/capture/out/27-kit-cache.txt
  - manuals/docker-sandboxes-101/sections/1-2-docker-agent-run-sandbox-end-to-end.md
  - manuals/docker-sandboxes-101/sections/5-1-docker-agent-run-new-and-doctor.md
  - manuals/docker-sandboxes-101/sections/7-3-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent.md
  - manuals/docker-sandboxes-101/sections/r-7-sources-and-the-conflicts-register.md
---

## Situation

一个团队使用 `--sandbox` 参数运行编程智能体，使 `shell` 和 `filesystem` 工具在微虚拟机（microVM）内执行，而模型仍运行在宿主机上。在一位开发者的 Mac 上首次启动沙箱运行时，控制台打印了启动摘要、拉取了模板镜像、创建了沙箱，随后在智能体给出任何回答之前就以退出码 1 退出。错误信息指向会话存储：其数据库迁移无法创建表，因为数据库处于只读状态。此时沙箱仍显示处于运行状态。

团队在频道里分成了三派。一位工程师认为是模板镜像坏了，想锁定旧版本标签；另一位认为工作区被误挂载成了只读；还有一位怀疑访客镜像里缺了 SQLite。在重跑第二次之前，开发者把启动输出、将状态目录设为默认值的第二次运行记录，以及进入运行中虚拟机内部的 shell 探测结果交给了你。

## Evidence

- [沙箱化运行命令、状态目录参数及启动摘要](evidence/the-command-and-its-mounts.txt)
- [沙箱化运行结束前的最后五行输出](evidence/the-error-that-ended-the-run.txt)
- [使用默认状态目录位置重跑的同一命令](evidence/a-data-directory-outside-the-workspace.txt)
- [在虚拟机内部直接执行 SQLite 写入探测与工作区挂载信息](evidence/a-sqlite-write-and-the-mounts.txt)
- [docker-agent 在工作区下暂存的自动套件内容](evidence/what-the-staged-kit-holds.txt)
- [虚拟机内部智能体二进制文件的版本](evidence/the-agent-binary-inside.txt)
- [直接在虚拟机内部手动启动同一智能体文件的结果](evidence/the-run-that-worked-inside.txt)

## Questions

1. 数据目录位于什么位置，它落在哪一条挂载点上？
2. 启动摘要里有三个只读挂载点。它们之中有哪一个能解释这个报错吗？
3. SQLite 写入探测补充了错误消息里没有给出的什么关键信息？
4. 为什么第二次运行甚至还没来得及创建沙箱就失败了？
5. 最后一份证据展示了一次顺利跑完的运行。它证明了什么，又没有证明什么？
6. 今天在这台宿主机上你该如何把智能体放进沙箱运行，同时应当提报哪些问题？

## Walkthrough

1. **先看状态目录参数。** 命令下方的注释说明配置、数据和缓存目录都放在工作区下的 `.m101/` 中。报错来自会话存储，而会话存储就位于数据目录，因此数据库文件正好落在工作区挂载点上。
2. **检查四行工作区挂载。** 工作区自身标记为 `(rw)`。而智能体文件目录、`.m101/cache/sandbox-kits/<hash>` 下的暂存套件以及 `.m101/cfg` 才是 `(ro)`。数据目录并不在这三个只读路径下，所以挂载权限标记解释不了这次失败。
3. **用探测脚本排除挂载标记嫌疑。** 在虚拟机内部，一段普通的 Python `sqlite3` 写入脚本在 `.m101/probe/` 下同样抛出 `attempt to write a readonly database`。下方挂载表把工作区列为带有 `rw` 的 `virtiofs` 挂载。内核明明报告该挂载可写，SQLite 却依然无法通过它写数据库。问题出在 SQLite 与这层挂载交互之间，既不是沙箱参数设错了，也不是缺少依赖包：探测脚本成功导入了 `sqlite3` 并建立了连接。
4. **理解为什么默认值也行不通。** 使用默认状态目录的那次运行在创建沙箱前就被直接拒绝了：`--data-dir` 必须位于可写的工作区内部。于是启动器硬性把数据库塞进了在这台宿主机上 SQLite 唯一写不进去的那条挂载点。
5. **把暂存套件与存储拆开来看。** 暂存的自动套件里只有一个包含 `agent_ref` 与 `built_at` 的 `manifest.json`，以及 `prompt_files` 和 `skills`。里面没有任何配置数据库的逻辑。模板里运行的是 `docker-agent version main`，而非宿主机上的正式发行版，因此镜像标签是另一个需要登记的发现；不过那段纯 Python 探测脚本对任何程序都会失败，换用别的智能体构建版本也改变不了结果。
6. **用手动运行验证模型链路。** 当直接在虚拟机内部启动同一份智能体文件，并把三个状态目录都放到访客机自身的文件系统 `/tmp/m101`（而非挂载卷）下时，智能体以退出码 0 顺利作答：README 只有 1 行。位于 `host.docker.internal:12434` 的模型提供方也经由代理成功连通。这证明模型链路、放行白名单与智能体文件本身都完好无损，唯独会话存储的存放位置行不通。

## Resolution

沙箱内的会话存储数据库无法写入，根本原因在于这台宿主机上尽管 `mount` 将工作区列为 `rw`，SQLite 依然无法穿过 `virtiofs` 工作区挂载执行数据库写入。而启动器又强制要求数据目录必须落在工作区内部，导致在这台机器上使用 `--sandbox` 启动时会话存储无处可放。沙箱环境本身其实是正常的：在虚拟机内部手动启动、并将状态放到 `/tmp/m101` 时，智能体给出了正确答案，同一份智能体文件也顺利经代理连上了模型。

后续行动清单：

1. 在任何新宿主机启用 `--sandbox` 启动器前，先按手册检查清单在虚拟机 shell 里对工作区跑一次 SQLite 写入探测。
2. 在数据目录位置限制放宽之前，使用 `sbx exec` 手动在虚拟机内启动智能体并将 `--data-dir` 放在访客机本地文件系统上；仅在探测通过的机器上使用宿主机启动器。
3. 排查完记得用 `sbx rm` 清理沙箱，因为启动器在报错退出后仍会让沙箱保持运行状态。
4. 提交两项待跟进问题：模板镜像内运行的是 `main` 构建版本而非锁定发行版；且本次运行未打印安全模式（safety mode），导致沙箱化运行实际采取的防护模式未知，这也对应手册中仍未关闭的冲突条目 C62。

## Wrong turns

- "工作区被挂载成了只读。" 启动摘要将其列为 rw，虚拟机内部的挂载表也显示如此。三个只读挂载分别是智能体文件目录、暂存套件和配置目录，数据库均不在其中。
- "锁定更早的模板镜像标签。" 不涉及任何智能体的纯 Python 探测脚本同样失败，所以问题不在智能体构建版本。使用 main 构建值得建单记录，但改标签修不好这个问题。
- "把数据目录改回宿主机默认位置。" 启动器在创建任何东西之前就会拒绝位于可写工作区之外的数据目录。
- "访客镜像里没有安装 SQLite。" 探测脚本成功导入了模块并打开了数据库，是在首次执行写入时才报错的。

## Generalize

当程序在系统声明为可写的路径上报告权限错误时，跳出产品本身，用执行同类操作的最小独立程序在同一路径上复现一次。如果独立程序同样失败，说明故障在产品配置之下那一层；如果通过，才把排查范围缩回产品本身。接着核对产品是否提供了绕开该底层限制的入口，若没有，就把卡死你的那条精确规则记录下来。

## Taught in

手册在[端到端沙箱运行章节](../../../manuals/docker-sandboxes-101/sections/1-2-docker-agent-run-sandbox-end-to-end.md)记录了这次失败与写入探测，[运行命令章节](../../../manuals/docker-sandboxes-101/sections/5-1-docker-agent-run-new-and-doctor.md)解释了状态目录参数规则，而[冲突登记表](../../../manuals/docker-sandboxes-101/sections/r-7-sources-and-the-conflicts-register.md)则将该问题记录为开放冲突 C62。
