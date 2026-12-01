# Evidence: cheatsheets/docker-sandboxes.md

缩写: S = manuals/docker-sandboxes-101/sections, C = manuals/docker-sandboxes-101/capture, O = manuals/docker-sandboxes-101/capture/out.

## 元数据
- 固定版本 sbx 0.47.0，docker-agent 1.149.0: manual.json 第 9-15 行

## 组件运行分布 (architecture, 8 nodes, 7 edges)
- sbx CLI 通过 socket 与 sandboxd 通信: S/1-1-sbx-and-docker-agent.md:13, O/02-daemon-status.txt:3
- sandboxd.sock 与 daemon.log: O/02-daemon-status.txt:3-4, S/2-4-sandboxd-diagnose-and-reset.md:21-22
- 密钥存储为 macOS Keychain: S/1-1-sbx-and-docker-agent.md:15, S/3-5-sbx-secret-set-import-and-set-custom.md:13
- 含独立内核与私有 Docker Engine 的微虚拟机: S/1-1-sbx-and-docker-agent.md:11, S/r-8-glossary-and-index-of-figures.md:48 (仅概念说明)
- 智能体用户 uid 1000: S/2-2-sbx-exec-cp-and-ports.md:11
- 通过 HTTPS_PROXY 使用正向代理 gateway.docker.internal:3128: S/3-4-sbx-policy-log-and-the-proxy.md:19,33
- 请求离开微虚拟机后由代理替换密钥: S/1-1-sbx-and-docker-agent.md:15
- 工作区通过 virtiofs 挂载到相同绝对路径: S/2-1-sbx-run-create-stop-and-rm.md:11
- 按策略规则控制允许的主机: S/3-4-sbx-policy-log-and-the-proxy.md:33 (两条路径均执行策略)

## 单次请求离开沙盒流程 (flow, 7)
- 1 sbx create 拉取模板并启动微虚拟机: S/2-1-sbx-run-create-stop-and-rm.md:19-31
- 2 智能体将请求发送至正向代理: S/3-4-sbx-policy-log-and-the-proxy.md:19, S/3-4-sbx-policy-log-and-the-proxy.md:33
- 3 拒绝优先，无匹配放行即隐式拒绝: S/3-3-sbx-policy-init-allow-deny-and-check-network.md:84, S/3-3-sbx-policy-init-allow-deny-and-check-network.md:118
- 4 被拦截时在 TLS 内返回 403 与审批提示: S/3-4-sbx-policy-log-and-the-proxy.md:47-64
- 5 已放行主机以 forward-bypass 建立隧道: S/3-4-sbx-policy-log-and-the-proxy.md:64-66
- 6 绑定密钥时由代理替换占位符: S/3-5-sbx-secret-set-import-and-set-custom.md:74
- 7 policy log 按主机记录代理类型与规则: S/3-4-sbx-policy-log-and-the-proxy.md:70, S/3-4-sbx-policy-log-and-the-proxy.md:104

## 沙盒生命周期 (task-table, 7)
- create shell <path> --name: O/04-create.txt:1
- run --name 重新连接: O/04-create.txt:16, S/2-1-sbx-run-create-stop-and-rm.md:58
- exec -u root sh -c: O/07-template-save.txt:1
- cp 将宿主机文件拷入 SANDBOX:PATH: O/06-cp.txt:1
- ports --publish 18081:8080: O/05-ports.txt:1
- stop 保留状态: O/04-stop.txt:1-2
- prune --force: O/04-prune.txt:5

## 密钥、MCP 与健康检查 (task-table, 7)
- secret set-custom --host --env --value: O/10-set-custom.txt:1
- secret import --dry-run: O/10-import-dry-run.txt:1
- mcp add --url: O/11-mcp-add.txt:1
- mcp load --sandbox: O/11-load.txt:1
- diagnose（13 项检查）: O/02-diagnose.txt:1, S/3-1-sbx-diagnose-and-the-microvm-boundary.md:9 (13 项检查另见 O/02-diagnose.txt "13 passed")
- template save --output 导出 tar: O/07-template-save.txt:14
- docker-agent run --sandbox --exec: O/27-sandbox-run.txt:1

## 克隆模式往返流程 (annotated-code, 6 lines)
- create --clone shell --name 与只读源码 /run/sandbox/source: O/08-clone-create.txt:1, O/08-clone-create.txt:17
- 智能体在克隆中提交: S/3-2-clone-and-run-sandbox-source.md:39, O/08-clone-commit.txt (经由 S/3-2)
- git -C remote -v 显示 sandbox-<name>: O/08-clone-host.txt:1
- git -C fetch sandbox-<name>: O/08-clone-host.txt:25, S/3-2-clone-and-run-sandbox-source.md:58-60
- rm --force 移除微虚拟机、状态与作用域密钥: O/08-clone-rm.txt:1, S/2-1-sbx-run-create-stop-and-rm.md:125

## 调试被拦截的主机 (annotated-code, 9 lines)
- 初始化 policy init balanced 一次: O/03-policy-init.txt:1
- create shell --name m101-policy 无挂载: O/09-create.txt:1
- exec curl 返回 Approval required: O/09-blocked-by-rule.txt:1 (命令), 审批提示见 O/09-blocked.txt:12
- policy log 输出: O/09-policy-log.txt:1,4 (forward，默认拒绝)
- policy allow network --sandbox: O/09-allow.txt:1-2
- policy check network --sandbox --verbose --json: C/run.py:854

## 智能体内部可见内容 (command-table, 7)
- HTTPS_PROXY 变量: O/04-env.txt (代理行), S/3-4-sbx-policy-log-and-the-proxy.md:19
- ANTHROPIC_API_KEY=proxy-managed: O/10-env-sentinel.txt:2
- M101_RECV_KEY=sbx-cs-<rand>: O/10-env-sentinel.txt:4
- SSH_AUTH_SOCK=/run/ssh-agent.sock 默认开启: O/04-env.txt, S/3-5-sbx-secret-set-import-and-set-custom.md:80
- forward-bypass 不解密检查: S/3-4-sbx-policy-log-and-the-proxy.md:66,135
- transparent 不注入密钥: S/3-4-sbx-policy-log-and-the-proxy.md:135
- deny_kind explicit 与 implicit 区分: S/3-3-sbx-policy-init-allow-deny-and-check-network.md:110,118

## 默认值 (8)
- --name 默认 <agent>-<workdir>: S/r-1-sbx-commands.md:21
- -m, --memory 为宿主机内存 50%，限幅 512 MiB 至 32 GiB: S/r-1-sbx-commands.md:21
- --pull 默认 always: S/r-1-sbx-commands.md:21
- --skills 默认 readonly: S/r-1-sbx-commands.md:21
- secret set --refresh 默认 55m: S/r-1-sbx-commands.md:63
- ssh.agentForwardingEnabled 默认 true: S/r-3-settings-keys-environment-variables-and-paths.md:35
- sandbox.disk.dockerVolume 默认 10g: S/r-3-settings-keys-environment-variables-and-paths.md:33
- kit.allowedSources 默认 ["docker.io/"]: S/r-3-settings-keys-environment-variables-and-paths.md:17

## 核心概念 (6)
- 沙盒即含独立内核的微虚拟机: S/r-8-glossary-and-index-of-figures.md:48
- 克隆模式 --clone: S/r-8-glossary-and-index-of-figures.md:20
- 预设 allow-all、balanced 或 deny-all: S/r-8-glossary-and-index-of-figures.md:42
- 策略作用域 global 或单个沙盒: S/r-8-glossary-and-index-of-figures.md:41
- 拒绝优先: S/3-3-sbx-policy-init-allow-deny-and-check-network.md:84
- 哨兵值即密钥占位符: S/r-8-glossary-and-index-of-figures.md:51

## 故障排查 (6)
- Approval required，无放行规则: O/09-blocked.txt:12, S/3-4-sbx-policy-log-and-the-proxy.md:106
- ::1 退出码 7，默认 tcp4，需发布 /tcp: O/05-ports-curl.txt:5-8, S/2-2-sbx-exec-cp-and-ports.md:72,115
- 不支持沙盒间直接拷贝: O/06-cp.txt:16, S/2-2-sbx-exec-cp-and-ports.md:63
- 拒绝规则与放行规则冲突，先 rm: O/09-deny-conflict.txt:2, S/3-3-sbx-policy-init-allow-deny-and-check-network.md:86, O/09-rm-allow.txt:1
- 自 v0.35.0 起不再读取宿主机环境中的 ~/.zshrc 密钥: S/3-5-sbx-secret-set-import-and-set-custom.md:5,91
- ensure daemon 错误，检查 daemon status 与 daemon.log: S/2-4-sandboxd-diagnose-and-reset.md:5,100

## 问答 (4)
- 无需 Docker Desktop，使用 sbx login 与 docker ps: S/1-1-sbx-and-docker-agent.md:11,13,126
- stop 与 rm 差异: S/2-1-sbx-run-create-stop-and-rm.md:110,125
- 放行主机后允许所有请求（含 gist）: S/3-4-sbx-policy-log-and-the-proxy.md:112
- 智能体见 proxy-managed，代理在微虚拟机外加密钥: S/1-1-sbx-and-docker-agent.md:15

## 实用技巧 (5)
- 创建时设定，重连时忽略: S/2-1-sbx-run-create-stop-and-rm.md:94,182
- 先运行 prune --dry-run: S/2-1-sbx-run-create-stop-and-rm.md:183
- 使用 --sandbox 添加局部规则: S/3-3-sbx-policy-init-allow-deny-and-check-network.md:130
- 使用 secret set，不用 -e KEY: S/3-5-sbx-secret-set-import-and-set-custom.md:91
- 将自定义密钥绑定到精确主机: S/3-5-sbx-secret-set-import-and-set-custom.md:93
