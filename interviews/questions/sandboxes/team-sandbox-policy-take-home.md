---
id: team-sandbox-policy-take-home
title: 回家作业：为六人团队打造可审查的共享沙箱配置
card: sandboxes
kind: take-home
level: 4
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [take-home, system-design]
tags: [sandbox, network-policy, kit, environment-file, secrets, take-home]
minutes: 60
lessons: []
manuals: [docker-sandboxes-101#s-sbx-policy-init-allow-deny-and-check-network, docker-sandboxes-101#s-sbx-policy-log-and-the-proxy, docker-sandboxes-101#s-com-docker-sandbox-capabilities, docker-sandboxes-101#s-sbxenv-yaml-and-sbx-env-plan, docker-sandboxes-101#s-clone-and-run-sandbox-source, docker-sandboxes-101#s-sbx-secret-set-import-and-set-custom]
practice: []
cheatsheet: [docker-sandboxes, sandbox-policy]
related: [sandboxes/deny-wins-and-the-two-scopes, sandboxes/kit-grants-union-and-widen, sandboxes/clone-mode-and-the-hidden-hook]
updated: 2026-11-03
---

回家作业（Take-home）。六名工程师共用一个仓库运行编程智能体。需求如下：智能体必须能访问包管理仓库和一个内部 API，且对该 API 只开放 `GET` 与 `POST`、严禁 `DELETE`；智能体绝不能篡改宿主机仓库中的钩子或脚本；团队共用一个模型服务商密钥且该密钥绝不能进入虚拟机；新成员拉下仓库里的配置文件即可获得一致环境，并在实际运行前预览执行计划（Plan）；智能体触达的每一个主机事后都必须有据可查。请交付策略选型、工具包（Kit）、环境文件、密钥处理方式、随附测试以及评审人员应当查验的证据清单。

## Short answer

先初始化一套全局策略预设并在依赖前用 `sbx policy ls --wide --json` 留底。将共享主机放进工具包的 `network-policy@2` 能力中，为内部 API 配置仅含 `hosts` 和 `methods` 的有界对象并显式拒绝 `DELETE`，让授权随工具包引用分发并以 `created_via: provisioned` 形态生效，而非在六台电脑上各自配置本地放行。在环境文件 `sbxenv.yaml` 的 workspace 对象中启用克隆模式以保证宿主机仓库只读挂载，通过 `sbx secret set` 入库密钥并借助 `credential@1` 绑定使虚拟机只见到 `proxy-managed`，再将 `sbx env plan` 设为检入文件生效前的检查关卡。测试时用 `check network --json` 校验放行、显式拒绝与未匹配主机，用沙箱内真实请求验证 HTTP 方法限制，最终一并提交计划输出、策略清单、检查结果与 `policy log` 行。

## Full answer

### 全局策略预设

`policy init` 只设置一次初始全局策略。`deny-all` 会把所有未匹配主机转为人工审批请求；`balanced` 自带一份较长的默认放行列表，且不同版本会静默变化而无更新日志。无论选哪一种，连同版本号和日期记录下来的策略清单都必须作为交付物之一。团队共享规则必须放在工具包而非全局规则中，因为工具包规则随版本引用传播且沙箱所有者无法私自编辑。若启用了组织治理，本地和工具包放行都会失效，此时还需要在组织策略里为包仓库与 API 补齐组织级放行规则。

### 工具包配置

声明一个 `network-policy@2` 能力：为包仓库写纯主机名字符串，为内部 API 写有界对象（`hosts`、`methods: [GET, POST]`）外加一条 `DELETE` 拒绝条目。有界条目只授予指定请求，拒绝在并集中永远胜出，运行时对越权请求直接返回 `403`。再为模型服务商添一条 `credential@1`（配合 `apiKey.proxyManaged`），切记所有 `inject` 域名都必须出现在同阶段的放行列表里。使用 `docker-container` 构建器打包并按摘要钉死版本。

### 环境声明文件

检入仓库的 `sbxenv.yaml` 需声明 `name`、`agent`、通过 `source` 或引用指定的工具包、配置为克隆模式的对象形式 `workspace`、`secrets` 与 `bindings`，以及可选 `ports`。该文件以只读方式绑定进沙箱，因为如果智能体能改它，就能篡改下次计划检查的内容。尽量避免使用 `lifecycle` 宿主机命令，除非团队明确接受代价：它们以宿主用户权限直接运行在宿主机上，且只要文件声明了该块，每次调用都会弹窗询问确认。

### 密钥管理规范

密钥通过 `sbx secret set` 按全局或沙箱作用域入库，智能体内部只能看到占位哨兵。严禁使用 `-e` 或在环境文件的 `env:` 下写明文；如果执行 `plan` 时看到某个秘钥值打印出了它的 SHA-256 摘要，就说明放错位置了。

### 随附验收测试

1. `sbx policy check network --sandbox NAME <registry>:443 --json` 返回 `allowed: true`，内部 API 主机亦然；无关主机返回 `deny_kind: implicit`，显式拒绝的主机返回 `explicit` 及对应规则 ID。
2. 在沙箱内部发送一条真实的 `DELETE` 请求并收到代理返回的 `403` 响应体，因为 `check network` 和 `policy log` 都不评估 HTTP 方法和路径。
3. 在干净克隆上首次运行 `sbx env plan` 只打印 `+` 行（仅在保留了 `lifecycle` 块时才会出现宿主机命令警告）；修改一个参数后第二次运行 `plan` 应只出现一条 `~` 行。
4. 在沙箱内向 `origin` 执行 `git push` 失败，在宿主机执行 `git fetch sandbox-<name>` 成功拉回提交。
5. 沙箱内 `env | grep -c proxy-managed` 结果非零，且受控接收端只针对已绑定主机记录到了真实密钥值。

### 评审证据包

交付物应包含：`plan` 命令输出、带版本号与日期的策略清单、工具包描述符及其摘要、`check network` 的三份 JSON 结果、真实 `403` 交互记录，以及每条已访问主机的 `policy log --json` 行（含 `proxy_type` 与 `rule`）。

## Follow-ups

- **Level 3:** 为什么不让六名工程师各自用 `sbx policy allow network` 加上那两个主机？ Expected: 六份本地配置很快会漂移且允许个人随意篡改；工具包规则随引用分发且不可随意编辑。若开启组织治理则两者均不再授权，统一由组织放行规则接管。
- **Level 4:** 既然 `check network` 看不到 HTTP 方法，如何证明 `DELETE` 拦截真的生效？ Expected: 从沙箱内部发出真实 `DELETE` 请求并验证代理返回 `403`；日志里只能看到主机名和请求次数。
- **Level 4:** 一名协作者运行 `plan` 时输出里出现了一行 `!` 标记，这代表什么？ Expected: 代表环境此前应用过但当前声明已不再包含的残留资源，应用变更前必须先人工审查。
- **Level 4:** 如果环境文件里还是保留了 `lifecycle` 块，你会向团队强调什么风险与应对？ Expected: 它以宿主用户权限直接在宿主机执行，每次调用都会弹出确认，批准即等于信任该脚本，另有 `--skip-host-commands` 可用于安全预演。

## Wrong answers

- "放行 `**` 再靠克隆挂载就够了。" `**` 等于对所有主机敞开大门，白名单形同虚设。
- "把密钥写进环境文件的 `env:` 里方便全员共享。" 那会让密钥成为虚拟机内及所有保存模板里的普通明文变量；必须使用 `secrets` 加代理解析。
- "把宿主机仓库以 `:ro` 只读挂载来保护 Git 钩子。" 这样连智能体自己的提交也会被拦住；克隆模式才能既给智能体可写副本又保住宿主机只读。

## Taught in

手册中的 [策略章节](../../../manuals/docker-sandboxes-101/sections/3-3-sbx-policy-init-allow-deny-and-check-network.md) 与 [代理章节](../../../manuals/docker-sandboxes-101/sections/3-4-sbx-policy-log-and-the-proxy.md) 给出了规则和日志机制，[能力声明章节](../../../manuals/docker-sandboxes-101/sections/4-2-com-docker-sandbox-capabilities.md) 给出了有界条目，[环境文件章节](../../../manuals/docker-sandboxes-101/sections/4-4-sbxenv-yaml-and-sbx-env-plan.md) 介绍了计划预演，[克隆模式](../../../manuals/docker-sandboxes-101/sections/3-2-clone-and-run-sandbox-source.md) 与 [密钥管理](../../../manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md) 章节覆盖了另外两项核心需求。
