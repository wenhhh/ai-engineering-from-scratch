---
id: sandbox-policy
title: 沙箱策略阶梯
code: SB
subtitle: 选择成本最低的隔离配置文件、在运行器中拒绝危险调用，并设置 sbx 网络、密钥与安全策略。
hue: 352
sources: phases/19-capstone-projects/26-sandbox-runner-denylist, projects/sandbox-ladder, manuals/docker-sandboxes-101
source_hash: b7be4aa7c12832ae
---

## 配置文件阶梯
type: comparison
span: 2
from: projects/sandbox-ladder/solution/stage2.rs, projects/sandbox-ladder/solution/stage4.rs

| 维度 | process-fixture | filesystem-fixture | container-fixture | microvm-fixture |
|---|---|---|---|---|
| 成本 | 1 | 2 | 3 | 5 |
| 文件系统控制 | 否 | 是 | 是 | 是 |
| 网络拒绝 | 否 | 否 | 是 | 是 |
| 独立内核 | 否 | 否 | 否 | 是 |
| 残余风险 | `shared-host-kernel`, `network-not-denied` | `shared-host-kernel`, `network-not-denied` | `shared-host-kernel` | 无 |

## 运行命令
type: command-table
span: 2
from: projects/sandbox-ladder/README.md, projects/sandbox-ladder/solution/cli.py, phases/19-capstone-projects/26-sandbox-runner-denylist/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 projects/sandbox-ladder/solution/cli.py untrusted=true,secrets=true,network=true,host_kernel=false --budget 3` | 策略模拟，输出 JSON |
| `... --docker-image <image>` | 附加 `docker run` 预览 |
| `... --docker-image <image> --execute` | 在本地镜像上运行两项探针 |
| `python3 scripts/project_test.py sandbox-ladder --stage 1 --path learning-artifacts/sandbox-ladder` | 评分你实现的第 1 阶段 |
| `python3 scripts/project_test.py sandbox-ladder --all --solution --strict` | 评分参考实现 |
| `python3 code/main.py` | 课程演示，包含允许与拒绝测试集 |
| `python3 -m pytest code/tests/ -v` | 课程测试 |

## 规划器步骤
type: flow
from: projects/sandbox-ladder/solution/stage1.rs, projects/sandbox-ladder/solution/stage2.rs, projects/sandbox-ladder/solution/stage3.rs, projects/sandbox-ladder/solution/stage4.rs, projects/sandbox-ladder/solution/cli.py, projects/sandbox-ladder/README.md

1. **needs**: 解析 `key=true` 与 `key=false` 键值对，重复或未知键报错。
2. **satisfies**: `untrusted` 或 `secrets` 需要文件系统；`network=true` 需要网络拒绝。
3. **satisfies**: `host_kernel=true` 需要独立内核。
4. **select**: 保留成本不超过预算的配置文件，再取成本最低者。
5. **plan**: 打印所选配置文件及其保留的每项残余风险。
6. **cli.py**: 将其包装为 `schema_version: 1` 的 JSON，`runtime_verified` 为 false。

## 示例的规划器输出
type: annotated-code
lang: text
from: projects/sandbox-ladder/solution/stage4.rs, projects/sandbox-ladder/solution/cli.py

```text
profile=container-fixture mode=policy-simulation os_isolation=false
residual=shared-host-kernel  # 无独立内核
verify=runtime-configuration-and-escape-tests  # 始终打印
# 来自 cli.py 的 JSON 包装键
"mode": "policy_simulation", "runtime_verified": false
```

## Docker 探针命令
type: annotated-code
lang: bash
from: projects/sandbox-ladder/solution/cli.py, projects/sandbox-ladder/README.md

```bash
docker run --rm --pull=never \  # 仅使用本地镜像
  --network none --read-only \  # 无路由，只读根文件系统
  --cap-drop ALL --security-opt no-new-privileges \
  --pids-limit 32 --memory 64m --cpus 0.5 \
  --user 65534:65534 <image> sh -c '<probes>'  # root_write、default_route
```

## 课程运行器检查流程
type: architecture
from: phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py, phases/19-capstone-projects/26-sandbox-runner-denylist/docs/en.md

```arch
node | call | 1,1 | Sandbox.run() | argv, shell=False | client
node | deny | 2,1 | _check_executable_denylist | 基名黑名单检查 | process
node | interp | 3,1 | _check_argv_interpreter | -c, -e, --eval | process
node | meta | 4,1 | _check_shell_metachars | 关闭 shell 时禁元字符 | process
node | jail | 4,2 | _check_path_jail | realpath 在根下 | process
node | proc | 3,2 | subprocess.run | 环境白名单与超时 | process
node | res | 2,2 | SandboxResult | 拒绝/超时/截断 | store
edge | call | deny |
edge | deny | interp |
edge | interp | meta |
edge | meta | jail |
edge | jail | proc | 全部通过
edge | proc | res | 捕获输出
```

## 课程默认设置
type: defaults
from: phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py, projects/sandbox-ladder/solution/cli.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `max_output_bytes` | `64 * 1024` | 超出后附加截断标记 |
| `timeout_seconds` | 30.0 | 演示模式使用 2.0 |
| `DENIED_EXIT_CODE` | -100 | 任意策略拒绝时的退出码 |
| `TIMED_OUT_EXIT_CODE` | -101 | 挂钟超时退出码 |
| `env_allowlist` | `("PATH", "HOME", "LANG", "LC_ALL", "TERM")` | 其余环境变量全部丢弃 |
| `shell` | `False` | 关闭时拒绝 shell 元字符 |
| `--budget` | 3 | 规划器成本上限 |

## sbx 网络策略任务
type: task-table
span: 2
from: manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md, manuals/docker-sandboxes-101/sections/7-2-org-policies-profiles-and-the-audit-log.md

| 任务 | 命令 |
|---|---|
| 初始化全局预设一次 | `sbx policy init balanced` |
| 列出规则及其 ID | `sbx policy ls --wide --json` |
| 为单个沙箱放行单个主机 | `sbx policy allow network --sandbox <name> example.com` |
| 创建时拒绝某主机 | `--deny-network <host>` 搭配 `create` 或 `run` |
| 预测单次策略判定 | `sbx policy check network --sandbox <name> <host:port> --json` |
| 查看代理判定日志 | `sbx policy log` 搭配 `--json` |
| 移除放行规则 | `sbx policy rm network --sandbox <name> --id <uuid> --force` |
| 查看组织级规则 | `sbx policy ls --source org` |

## sbx 决策机制
type: concepts
from: manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md, manuals/docker-sandboxes-101/sections/7-2-org-policies-profiles-and-the-audit-log.md, manuals/docker-sandboxes-101/sections/3-1-sbx-diagnose-and-the-microvm-boundary.md

- **拒绝优先**: 对同一主机名或 CIDR，拒绝规则优先于放行规则。
- **deny_kind**: `implicit` 表示未命中任何规则；`explicit` 指明命中的拒绝规则。
- **check network**: 仅检查主机与端口，默认端口 443，拒绝时退出码为 1。
- **forward-bypass**: 直接转发隧道，不执行内容检查也不注入凭据。
- **密钥托管**: 智能体只看到 `proxy-managed` 或 `sbx-cs-<rand>`，永远看不到明文值。
- **SSH 代理**: 默认开启转发，私钥保留在宿主机上。
- **治理边界**: 仅组织级放行规则可授予权限，本地拒绝规则仍继续生效。
- **隔离边界**: 边界在虚拟机监控器（Hypervisor），而非虚拟机内部特权分离。

## 未匹配调用的安全模式
type: comparison
from: manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md

| 维度 | `strict` | `balanced` | `restricted` | `autonomous` |
|---|---|---|---|---|
| `safe` 标签 | 询问 | 允许 | 允许 | 允许 |
| `destructive` 标签 | 询问 | 询问 | 拒绝 | 允许 |
| `unknown` 标签 | 询问 | 询问 | 拒绝 | 允许 |

## 拒绝报错与修复
type: troubleshooting
from: phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py, projects/sandbox-ladder/solution/cli.py, projects/sandbox-ladder/solution/stage3.rs, projects/sandbox-ladder/solution/main.rs, manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `is on the denylist` | `argv[0]` 基名位于 `DEFAULT_DENYLIST` 中 | 改用其他工具或修改 `denylist` |
| `use a script file instead of -c/-e` | 解释器附带内联代码参数 | 将代码写入脚本文件后执行 |
| `set shell=True to opt in` | 关闭 shell 时 `argv` 含元字符 | 将命令拆分为 `argv` 列表 |
| `resolves outside project root` | 出现 `../`、绝对路径或越界符号链接 | 将路径限制在 `project_root` 下 |
| 规划器报 `Limit` 错误 | 预算内没有满足需求的配置文件 | 提高 `--budget`，独立内核需 5 |
| `Docker probe cannot establish independent guest kernel` | 同时传入 `--docker-image` 与 `host_kernel=true` | 仅运行策略模拟模式 |
| `conflicts with existing allow rule` | 同一作用域内用拒绝覆盖已有放行规则 | 先执行 `sbx policy rm network` |
| `403 Forbidden`，90 字节响应体 | 未命中规则，需要审批放行 | 添加放行规则，并非网络故障 |

## 常见问答
type: qa
from: projects/sandbox-ladder/solution/main.rs, projects/sandbox-ladder/solution/stage2.rs, projects/sandbox-ladder/README.md, projects/sandbox-ladder/solution/cli.py, phases/19-capstone-projects/26-sandbox-runner-denylist/docs/en.md, manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md

- **`network=true` 是指授予网络访问吗？** 不是，它表示任务需要网络拒绝能力。
- **预算 4 时能满足全部四项需求吗？** 会返回 `Limit`。只有 `microvm-fixture` 具备内核，成本为 5。
- **Docker 探针能证明运行在 microVM 中吗？** 不能，它仅测试根目录写权限与默认路由。
- **课程沙箱属于操作系统级隔离边界吗？** 不是，它未使用命名空间、cgroups 或 seccomp。
- **智能体权限规则算隔离边界吗？** 不算，它们运行在客户端侧，必须使用沙箱隔离。

## 实践提示
type: tips
from: phases/19-capstone-projects/26-sandbox-runner-denylist/docs/en.md, manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md, manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md, manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md

- 无人值守运行智能体时加上 `--safety restricted`。
- 将破坏性命令写入 `deny`，任何模式或钩子放行都无法覆盖它。
- 用 `sbx secret set` 存储密钥，切勿使用 `-e KEY`。
- 若不信任智能体执行签名操作，关闭 `ssh.agentForwardingEnabled`。
- 主机级放行会放行所有请求体，请用套件 HTTP 规则进一步收窄 API 范围。
- 生产环境应叠加容器或 microVM、丢弃 Linux capabilities，并将根文件系统只读挂载。
