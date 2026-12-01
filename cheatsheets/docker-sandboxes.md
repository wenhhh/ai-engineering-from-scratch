---
id: docker-sandboxes
title: 面向智能体的 Docker 沙盒
code: DS
subtitle: 在微虚拟机中运行智能体、控制其网络与密钥并取回提交。sbx 0.47.0，docker-agent 1.149.0。
hue: 210
sources: manuals/docker-sandboxes-101
source_hash: 27c0ba82cd494898
---

## 组件运行分布
type: architecture
from: manuals/docker-sandboxes-101/sections/1-1-sbx-and-docker-agent.md, manuals/docker-sandboxes-101/sections/2-2-sbx-exec-cp-and-ports.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md, manuals/docker-sandboxes-101/sections/2-4-sandboxd-diagnose-and-reset.md

```arch
node | cli | 1,1 | sbx CLI | 宿主机
node | daemon | 2,1 | sandboxd | sandboxd.sock, daemon.log
node | keys | 3,1 | 密钥存储 | macOS Keychain
node | vm | 1,2 | 沙盒微虚拟机 | 独立内核与私有 Docker
node | agent | 2,2 | 智能体 | 用户 agent，uid 1000
node | proxy | 3,2 | 正向代理 | gateway.docker.internal:3128
node | ws | 1,3 | 工作区 | virtiofs 同路径挂载
node | net | 3,3 | 允许的主机 | 策略规则
edge | cli | daemon | socket
edge | daemon | vm | 启动
edge | vm | agent | 运行
edge | agent | proxy | HTTPS_PROXY
edge | keys | proxy | 替换
edge | proxy | net | 允许
edge | vm | ws | 挂载
```

## 单次请求离开沙盒流程
type: flow
from: manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md, manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md

1. **sbx create**: sandboxd 拉取模板并启动微虚拟机。
2. **智能体**: 将请求发送至宿主机上的正向代理。
3. **鉴权器**: 命中 deny 则拒绝；未命中任何 allow 则隐式拒绝。
4. **已拦截**: 代理在 TLS 内返回 403，正文为 "Approval required"。
5. **已放行**: 代理以 `forward-bypass` 方式为目标主机建立隧道。
6. **绑定密钥**: 代理将哨兵占位符替换为实际存储的密钥值。
7. **policy log**: 每个主机记为一行，包含代理类型与命中规则。

## 沙盒生命周期
type: task-table
from: manuals/docker-sandboxes-101/capture/out/04-create.txt, manuals/docker-sandboxes-101/capture/out/07-template-save.txt, manuals/docker-sandboxes-101/capture/out/06-cp.txt, manuals/docker-sandboxes-101/capture/out/05-ports.txt, manuals/docker-sandboxes-101/capture/out/04-stop.txt, manuals/docker-sandboxes-101/capture/out/04-prune.txt, manuals/docker-sandboxes-101/capture/out/04-ls.txt, manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md

| 任务 | 代码 |
|---|---|
| 基于仓库创建沙盒 | `sbx create shell <path> --name <name>` |
| 重新连接沙盒 | `sbx run --name <name>` |
| 以 root 身份执行命令 | `sbx exec -u root <name> sh -c '<cmd>'` |
| 拷入文件 | `sbx cp <host-file> <name>:/tmp/in.txt` |
| 发布端口 | `sbx ports <name> --publish 18081:8080` |
| 停止并保留状态 | `sbx stop <name>` |
| 清理已停止的沙盒 | `sbx prune --force` |

## 密钥、MCP 与健康检查
type: task-table
from: manuals/docker-sandboxes-101/capture/out/10-set-custom.txt, manuals/docker-sandboxes-101/capture/out/10-import-dry-run.txt, manuals/docker-sandboxes-101/capture/out/11-mcp-add.txt, manuals/docker-sandboxes-101/capture/out/11-load.txt, manuals/docker-sandboxes-101/capture/out/02-daemon-status.txt, manuals/docker-sandboxes-101/capture/out/02-diagnose.txt, manuals/docker-sandboxes-101/capture/out/07-template-save.txt, manuals/docker-sandboxes-101/capture/out/27-sandbox-run.txt

| 任务 | 代码 |
|---|---|
| 将密钥绑定到指定主机 | `sbx secret set-custom --host <host> --env <VAR> --value <value>` |
| 扫描宿主机环境变量中的密钥 | `sbx secret import --dry-run` |
| 注册 MCP 服务器 | `sbx mcp add <name> --url <url>` |
| 将其加载到沙盒 | `sbx mcp load <name> --sandbox <sandbox>` |
| 运行 13 项诊断检查 | `sbx diagnose` |
| 导出保存模板 | `sbx template save <name> <tag> --output <file>.tar` |
| 在沙盒中运行智能体文件 | `docker-agent run --sandbox --exec <agent-file> '<prompt>'` |

## 克隆模式往返流程
type: annotated-code
lang: bash
from: manuals/docker-sandboxes-101/capture/out/08-clone-create.txt, manuals/docker-sandboxes-101/capture/out/08-clone-host.txt, manuals/docker-sandboxes-101/capture/out/08-clone-rm.txt, manuals/docker-sandboxes-101/sections/3-2-clone-and-run-sandbox-source.md, manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md

```bash
sbx create --clone shell <repo> \  # 私有克隆，宿主机仓库只读
  --name <name>  # 源码位于 /run/sandbox/source
sbx exec <name> sh -c '<edit and git commit>'  # 智能体在克隆中提交
git -C <repo> remote -v  # sbx 已添加 sandbox-<name> 远端
git -C <repo> fetch sandbox-<name>  # 拉回提交记录
sbx rm --force <name>  # 清除微虚拟机、状态与作用域密钥
```

## 调试被拦截的主机
type: annotated-code
lang: bash
from: manuals/docker-sandboxes-101/capture/out/03-policy-init.txt, manuals/docker-sandboxes-101/capture/out/09-create.txt, manuals/docker-sandboxes-101/capture/out/09-blocked-by-rule.txt, manuals/docker-sandboxes-101/capture/out/09-policy-log.txt, manuals/docker-sandboxes-101/capture/out/09-allow.txt, manuals/docker-sandboxes-101/capture/out/09-rm-allow.txt, manuals/docker-sandboxes-101/capture/run.py

```bash
sbx policy init balanced  # 在创建首个沙盒前初始化一次
sbx create shell --name m101-policy  # 不挂载工作区
sbx exec m101-policy sh -c \
  'curl -sS --max-time 10 https://example.com'  # 返回 Approval required
sbx policy log m101-policy  # 显示 forward，默认拒绝
sbx policy allow network \
  --sandbox m101-policy example.com  # 仅对该沙盒放行的规则
sbx policy check network example.com \
  --sandbox m101-policy --verbose --json  # 查看是否放行及命中规则
```

## 智能体内部可见内容
type: command-table
from: manuals/docker-sandboxes-101/capture/out/04-env.txt, manuals/docker-sandboxes-101/capture/out/10-env-sentinel.txt, manuals/docker-sandboxes-101/capture/out/09-policy-log.txt, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md, manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md

| 命令或变量 | 作用 |
|---|---|
| `HTTPS_PROXY=http://gateway.docker.internal:3128` | HTTP 与 HTTPS 正向代理 |
| `ANTHROPIC_API_KEY=proxy-managed` | 哨兵值，真实密钥留在宿主机 |
| `M101_RECV_KEY=sbx-cs-<rand>` | 自定义密钥占位符 |
| `SSH_AUTH_SOCK=/run/ssh-agent.sock` | 宿主机 SSH 代理，默认转发 |
| `forward-bypass` | 日志代理类型：隧道直通，不解密检查 |
| `transparent` | 日志代理类型：其他 TCP，不注入密钥 |
| `"deny_kind": "explicit"` | 被规则显式拒绝；`implicit` 表示无放行规则 |

## 默认值
type: defaults
from: manuals/docker-sandboxes-101/sections/r-1-sbx-commands.md, manuals/docker-sandboxes-101/sections/r-3-settings-keys-environment-variables-and-paths.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--name` | `<agent>-<workdir>` | 建议显式指定，避免两个智能体冲突 |
| `-m, --memory` | 50% of host memory | 限制在 512 MiB 至 32 GiB 之间 |
| `--pull` | `always` | 可选 `missing` 或 `never` |
| `--skills` | `readonly` | 可选 `off` 或 `readwrite` |
| `secret set --refresh` | `55m` | 动态密钥源的刷新周期 |
| `ssh.agentForwardingEnabled` | `true` | 不信任智能体时建议关闭 |
| `sandbox.disk.dockerVolume` | `10g` | `/var/lib/docker` 磁盘容量 |
| `kit.allowedSources` | `["docker.io/"]` | 允许的远程 kit 来源 |

## 核心概念
type: concepts
from: manuals/docker-sandboxes-101/sections/r-8-glossary-and-index-of-figures.md, manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md

- **沙盒**: 拥有独立内核与私有 Docker Engine 的微虚拟机。
- **克隆模式**: `--clone`。智能体在私有克隆中工作，提交通过远端拉回。
- **策略预设**: `allow-all`、`balanced` 或 `deny-all`，用 `sbx policy init` 初始化一次。
- **策略作用域**: `global` 作用于所有沙盒，或用 `--sandbox` 限定单个沙盒。
- **拒绝优先**: 同一主机同时存在拒绝与放行规则时，拒绝规则生效。
- **哨兵值**: 智能体侧看到的替代真实密钥的占位符。

## 故障排查
type: troubleshooting
from: manuals/docker-sandboxes-101/capture/out/09-blocked.txt, manuals/docker-sandboxes-101/capture/out/05-ports-curl.txt, manuals/docker-sandboxes-101/capture/out/06-cp.txt, manuals/docker-sandboxes-101/capture/out/09-deny-conflict.txt, manuals/docker-sandboxes-101/capture/out/09-rm-allow.txt, manuals/docker-sandboxes-101/capture/out/07-template-save.txt, manuals/docker-sandboxes-101/sections/2-2-sbx-exec-cp-and-ports.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md, manuals/docker-sandboxes-101/sections/3-2-clone-and-run-sandbox-source.md, manuals/docker-sandboxes-101/sections/2-4-sandboxd-diagnose-and-reset.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| `Approval required for example.com:443.` | 无匹配的放行规则 | `sbx policy allow network --sandbox <name> <host>` |
| curl 访问 `::1` 返回退出码 7 | 端口仅以 `tcp4` 发布 | 发布 `8080/tcp` 以同时覆盖 IPv4/IPv6 |
| `copying between sandboxes is not supported` | `cp` 需要一侧为宿主机 | 先拷回宿主机再中转拷贝 |
| 拒绝规则报 `conflicts with existing allow rule` | 同作用域存在放行与拒绝冲突 | 先执行 `sbx policy rm network --id <uuid>` |
| `~/.zshrc` 中的 API 密钥未生效 | 自 v0.35.0 起不再读取宿主机环境 | 改用 `sbx secret set` 或 `sbx secret import` |
| `ensure daemon: daemon exited unexpectedly` | sandboxd 守护进程异常 | 运行 `sbx daemon status --json` 并检查 `daemon.log` |

## 问答
type: qa
from: manuals/docker-sandboxes-101/sections/1-1-sbx-and-docker-agent.md, manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md, manuals/docker-sandboxes-101/sections/3-2-clone-and-run-sandbox-source.md

- **需要 Docker Desktop 吗？** 不需要，只需 `sbx login`。智能体内部容器不会出现在宿主机的 `docker ps` 中。
- **用 stop 还是 rm？** `sbx stop` 会保留状态；`sbx rm` 会删除沙盒、状态及作用域密钥。
- **放行主机后会拦截 gist 上传吗？** 不会，放行某主机后允许任意方法、路径与请求体。
- **智能体会看到我的密钥吗？** 不会，它只看到 `proxy-managed`，密钥由代理在微虚拟机外注入。

## 实用技巧
type: tips
from: manuals/docker-sandboxes-101/sections/2-1-sbx-run-create-stop-and-rm.md, manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md, manuals/docker-sandboxes-101/sections/2-4-sandboxd-diagnose-and-reset.md, manuals/docker-sandboxes-101/sections/2-2-sbx-exec-cp-and-ports.md

- 内存、端口、技能与静态 MCP 服务器须在创建时指定，重新连接会忽略这些参数。
- 清理前先执行 `sbx prune --dry-run`。
- 用 `--sandbox` 添加精细规则，全局规则仅保留所有智能体都需要的主机。
- 用 `sbx secret set` 存储密钥，切勿使用 `-e KEY`。
- 将自定义密钥绑定到精确主机，代理会在任意位置替换占位符。
