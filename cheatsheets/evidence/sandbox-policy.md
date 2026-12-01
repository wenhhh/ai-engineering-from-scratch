# Evidence: cheatsheets/sandbox-policy.md

缩写: L = phases/19-capstone-projects/26-sandbox-runner-denylist. SL = projects/sandbox-ladder. M = manuals/docker-sandboxes-101/sections. S31 = M/3-1-sbx-diagnose-and-the-microvm-boundary.md. S33 = M/3-3-sbx-policy-init-allow-deny-and-check-network.md. S34 = M/3-4-sbx-policy-log-and-the-proxy.md. S35 = M/3-5-sbx-secret-set-import-and-set-custom.md. S55 = M/5-5-permissions-safety-and-hooks.md. S72 = M/7-2-org-policies-profiles-and-the-audit-log.md.

## 前置元数据
- id、title、sources: cheatsheets/topics.yaml:1586-1592

## 配置文件阶梯 (comparison)
- 成本 1、2、3、5: SL/solution/stage2.rs:9, 16, 23, 30
- 文件系统控制 no、yes、yes、yes: SL/solution/stage2.rs:6, 13, 20, 27
- 网络拒绝 no、no、yes、yes: SL/solution/stage2.rs:7, 14, 21, 28
- 独立内核 no、no、no、yes: SL/solution/stage2.rs:8, 15, 22, 29
- 无内核时残余 shared-host-kernel，无网络拒绝时 network-not-denied: SL/solution/stage4.rs:10-15

## 运行命令 (command-table)
- cli.py untrusted=true,secrets=true,network=true,host_kernel=false --budget 3: SL/README.md:30, 参考路径替换 SL/README.md:33
- --docker-image 预览: SL/README.md:37, SL/solution/cli.py:41,71-76
- --execute 在本地镜像运行探针: SL/README.md:37, SL/solution/cli.py:77-94
- --stage 1 --path learning-artifacts/sandbox-ladder: SL/README.md:15
- --all --solution --strict: SL/README.md:40
- python3 code/main.py: L/docs/en.md:89
- python3 -m pytest code/tests/ -v: L/docs/en.md:90

## 规划器步骤 (flow)
- key=boolean 键值对，重复报 Conflict，未知键报 Invalid: SL/solution/stage1.rs:10-28
- untrusted 或 secrets 需文件系统，network 需网络拒绝: SL/solution/stage2.rs:34-36, SL/README.md:5
- host_kernel 需独立内核: SL/solution/stage2.rs:37, SL/README.md:5
- 成本不超过预算，选成本最低者，再按名称: SL/solution/stage3.rs:2-8
- plan 打印配置文件与残余风险: SL/solution/stage4.rs:6-17
- schema_version 1 与 runtime_verified False: SL/solution/cli.py:65-70

## 示例的规划器输出 (annotated-code)
- profile=... mode=policy-simulation os_isolation=false: SL/solution/stage4.rs:6-8
- residual=shared-host-kernel: SL/solution/stage4.rs:10-11. container-fixture 内核为 false: SL/solution/stage2.rs:19-24
- verify=runtime-configuration-and-escape-tests: SL/solution/stage4.rs:16
- "mode": "policy_simulation" 与 "runtime_verified": False: SL/solution/cli.py:68-69
- 预算 3 下示例选用 container-fixture: 推导自 SL/solution/stage2.rs:34-37 与 stage3.rs:5-6（未直接运行，cli.py 在临时目录编译）

## Docker 探针命令 (annotated-code)
- docker run --rm --pull=never --network none --read-only --cap-drop ALL --security-opt no-new-privileges --pids-limit 32 --memory 64m --cpus 0.5 --user 65534:65534 image sh -c: SL/solution/cli.py:10-32
- 仅限本地镜像: SL/README.md:37
- root_write 与 default_route 探针: SL/solution/cli.py:33, SL/README.md:37

## 课程运行器检查流程 (architecture)
- Sandbox.run argv，shell=False: L/code/main.py:262-269
- _check_executable_denylist 检查: L/code/main.py:156-164
- _check_argv_interpreter 检查 -c、-e、--eval: L/code/main.py:75-82,167-180
- _check_shell_metachars 检查: L/code/main.py:84,183-193
- _check_path_jail 确保 realpath 在根目录下: L/code/main.py:215-236
- subprocess.run、环境白名单与超时: L/code/main.py:304-321
- SandboxResult 字段: L/code/main.py:96-108
- 检查执行顺序: L/code/main.py:273-293

## 课程默认设置 (defaults)
- max_output_bytes 64 * 1024 与截断标记: L/code/main.py:86,88,133
- timeout_seconds 30.0，演示 2.0: L/code/main.py:87,134,438
- DENIED_EXIT_CODE -100: L/code/main.py:24
- TIMED_OUT_EXIT_CODE -101: L/code/main.py:25
- env_allowlist 默认值: L/code/main.py:139,304-308
- shell False 默认值: L/code/main.py:266,183-185
- --budget 3 默认值: SL/solution/cli.py:40

## sbx 网络策略任务 (task-table)
- sbx policy init balanced: S33:11,129
- sbx policy ls --wide --json: S33:129
- sbx policy allow network --sandbox ... example.com: S34:64
- create 或 run 时的 --deny-network: S33:82
- sbx policy check network --sandbox NAME host:port --json: S33:132
- sbx policy log 与 --json: S34:70
- sbx policy rm network --sandbox --id --force: S33:86
- sbx policy ls --source org: S72:45, S33:82

## sbx 决策机制 (concepts)
- 拒绝优先规则: S33:84
- deny_kind 含 implicit 与 explicit: S33:118
- check network 默认检查 443 端口，不检方法或路径，拒绝退出 1: S33:92
- forward-bypass 不做检查也不注入凭据: S34:66,135
- proxy-managed 与 sbx-cs-<rand>: S35:48
- SSH 代理转发默认开启: S35:80
- 治理仅组织允许生效，本地拒绝仍适用: S72:15
- hypervisor 是隔离边界: S31:72

## 未匹配调用的安全模式 (comparison)
- safe 标签：ask、allow、allow、allow: S55:63-66
- destructive 标签：ask、ask、deny、allow: S55:63-66
- unknown 标签：ask、ask、deny、allow: S55:63-66

## 拒绝报错与修复 (troubleshooting)
- 命中黑名单，DEFAULT_DENYLIST: L/code/main.py:162-163, L/code/main.py:27
- 用脚本文件代替 -c/-e: L/code/main.py:176-179
- 设置 shell=True 启用: L/code/main.py:189-192
- 解析到项目根目录外或符号链接越界: L/code/main.py:231-235, L/code/main.py:220-224
- Limit 错误，独立内核成本为 5: SL/solution/stage3.rs:8, SL/solution/main.rs:13, SL/solution/stage2.rs:25-30
- Docker 探针无法建立独立客体内核: SL/solution/cli.py:72-75
- 与已有放行规则冲突，先移除: S33:86
- 403 Forbidden、90 字节、需审批放行而非网络故障: S34:47-48,64,106,136

## 常见问答 (qa)
- network=true 表示需要网络拒绝: SL/README.md:5
- 预算 4 满足全需求报 Limit，microvm 成本 5: SL/solution/main.rs:12-13, SL/solution/stage2.rs:25-30
- Docker 探针仅测根目录写与默认路由: SL/README.md:37, SL/solution/cli.py:93
- 课程沙箱非操作系统隔离边界: L/docs/en.md:30,81
- 权限运行在客户端侧: S55:13,121

## 实践提示 (tips)
- --safety restricted 用法: S55:118
- deny 中写入破坏性命令: S55:119
- sbx secret set，切勿用 -e KEY: S35:91
- ssh.agentForwardingEnabled 配置: S35:94
- 主机放行不限请求体，用套件 HTTP 规则收窄: S34:138
- 生产环境分层防护: L/docs/en.md:83
