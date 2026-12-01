# sbxenv.yaml 与 `sbx env plan`

> 环境文件一次性声明智能体、套件、工作区、密钥、端口、MCP 服务器与宿主机命令，而 `sbx env plan` 会在 `create` 或 `run` 真正变更任何资源前先打印全部差异。

一位新成员克隆了你的仓库，需要复现你正在用的同一套沙箱：shell 工作负载、`hello-mixin`、一个已发布端口、一个问候变量以及一条准备工程目录的宿主机命令。与其给他发一长串命令行参数，不如把这一切写进随仓库提交的环境文件，让他在运行任何命令前先预览执行计划。

读完本节后，你可以编写 `sbxenv.yaml`、逐个符号读懂计划输出，并判断哪些改动必须等到下次重新创建才生效。

## 环境文件结构 {#s-sbxenv-yaml-and-sbx-env-plan-the-file}

**环境文件（Environment file）：** 即 `sbxenv.yaml`，用于声明单个沙箱及其周边宿主机资源，供五条 `sbx env` 命令读取 {{help-sbx sbx env}}。采集套件编写了如下示例：

```listing
title: 采集套件编写的环境文件
source: capture/fixtures/env/sbxenv.yaml
lang: yaml
---
schemaVersion: "1"
name: m101-env
agent: shell
workspace: .
args:
  greeting:
    default: hello
    description: Greeting word
kits:
  - source: ../kits/hello-mixin
env:
  GREETING: ${{ env.args.greeting }}
lifecycle:
  initialize:
    - command: echo init
ports:
  - sandbox: 8080
    host: 18083
```

| 键名 | 声明内容 |
|---|---|
| `schemaVersion`、`name`、`agent` | 文件版本 `"1"`、沙箱名称、内置智能体或套件 |
| `args` | 带有 `default` 或 `required: true` 的输入参数，通过 `${{ env.args.NAME }}` 引用 |
| `kits` | 混入列表，可写为引用字符串或 `source` 加 `args` 的对象 |
| `workspace`、`additionalWorkspaces` | 需挂载的宿主机目录；使用对象形式可启用克隆模式 |
| `env` | 传入沙箱的环境变量 |
| `secrets`、`bindings`、`registries` | 通过 `value`、`ref` 或 `command` 提供的凭据及其目标域名 |
| `mcp.servers` | 向网关注册的 MCP 服务器 |
| `ports` | 已发布端口，含 `sandbox`、`host`、`protocol`、`hostIP` |
| `lifecycle` | 分别对应 `initialize`、`postCreate`、`preRemove` 的宿主机命令 |
| `sandboxOptions` | `template`、`memory`、`cpus`、`skills`、`writableEnvFiles` 等选项 |

这些键来自环境文件参考文档 {{docs-sbx Top-level fields}} 与命令帮助。文件仅展开三种占位符：`${{ env.args.NAME }}`、`${{ env.projectDir }}` 与 `${{ env.fileDir }}`，其他位置出现 `$` 均按字面字符处理 {{help-sbx sbx env create}}。相对路径形式的套件或工作区均相对于声明它的文件所在目录解析，因此 `workspace: .` 挂载的正是环境文件所在目录 {{help-sbx sbx env}}；未声明 `workspace` 的文件则不挂载任何目录 {{rel-sbx v0.42.0}}。

## 执行计划 {#s-sbxenv-yaml-and-sbx-env-plan-the-plan}

`sbx env plan` 读取文件并打印应用该文件后将会做出的全部变更，本身不执行任何变更、不触发审批也不写入状态 {{help-sbx sbx env plan}}。

```listing
title: m101-env 的首次计划输出
source: capture/out/14-env-plan.txt
lang: text
note: LOAD ENVIRONMENT 段落已删节。
---
── ENVIRONMENT PLAN
   m101-env

   kits:
+    - source: $CAPTURE/fixtures/kits/hello-mixin

   workspace:  (present, not recorded as applied, needs your approval)
     path: $CAPTURE/fixtures/env

   env:
+    GREETING: hello

+  sandbox:
+    name: m101-env
+    agent: shell

   ports:
+    - sandbox: 8080
+      protocol: tcp4
+      host: 18083

   lifecycle:
     initialize:
+      - command: echo init
+        workdir: $CAPTURE/fixtures/env
+        envFiles:
+          - $CAPTURE/fixtures/env/sbxenv.yaml

   Plan: + 5 to add, ~ 0 to change, - 0 to destroy.

   this plan runs commands on this machine, outside the sandbox, with your own privileges
   ✓ not approved yet; applying asks once
```

计划输出的结构与环境文件一一对应，行首符号标示变动性质。共有五个符号 {{help-sbx sbx env}}：`+` 表示新增，`~` 表示修改，`-` 表示销毁，`>` 标记每次都会再次运行的命令，`!` 则标记上次应用过但现已从文件中移除的资源。

未发生变化且已审批过的行会被省略，明文书写的密钥值会以 SHA-256 摘要形式显示 {{docs-sbx Review an environment plan}}。输出中出现而原文件未写的 `tcp4` 协议，是因为自 v0.42.0 起已发布端口默认采用 tcp4 {{rel-sbx v0.42.0}}。[图 4.4](#fig-4-4) 跟踪了环境文件经过计划生成、审批到写入状态记录的完整流程。

```figure
id: fig-4-4
kind: flow
title: 环境文件如何变为计划、审批与状态记录
claim: sbx env plan 将文件转换为带行首标记的变更行，create 审批后将其记录下来，后续再执行 plan 则只打印发生变化的行。
caption: 请自上而下阅读。各计划行取自 env plan 实录，右侧分支取自修改 greeting 参数后的第二次 plan 实录；审批之后的左侧分支由于采集套件未实际执行 create，依据 sbx env 的帮助文本绘制。
```

## 宿主机命令与审批机制 {#s-sbxenv-yaml-and-sbx-env-plan-host-commands-and-approval}

`lifecycle` 块中的命令直接运行在沙箱外部的宿主机上，继承你本人的全部权限。`initialize` 在每次 `create` 和 `run` 时运行，`postCreate` 在沙箱创建完毕后运行一次，`preRemove` 则在确认 `sbx env rm` 后运行 {{help-sbx sbx env}}。命令通过你的 shell 在项目目录中执行，并可按条目设置 `workdir` 与 `timeout`。只要环境文件包含任何宿主机命令，每次调用都会弹出确认提示——即便该命令在本次调用中并不运行也是如此 {{help-sbx sbx env}}，因为批准一条命令等同于信任它所调用的脚本。`--skip-host-commands` 可跳过全部宿主机命令，`--auto-approve` 本次自动确认，而 `sbx settings set env.rememberHostCommands true` 则仅在命令内容变动时才再次询问。

## 状态记录与二次计划 {#s-sbxenv-yaml-and-sbx-env-plan-the-state-record-and-the-second-plan}

`sbx` 把每个环境已批准的内容保存在自身的状态目录里，而不是环境文件旁边 {{help-sbx sbx env}}，因此后续调用只针对发生变化的项请求确认 {{help-sbx sbx env}}。由于采集套件只跑了 `plan` 未跑 `create`，状态记录的具体路径未作实录；第二次采集改为修改了一个输入参数：

```listing
title: 修改单个参数后的同一环境文件计划
source: capture/out/14-env-plan-arg.txt
lang: text
note: 仅展示变化行与汇总统计。
---
$ sbx env plan --env-arg greeting=servus ./fixtures/env
…
+    GREETING: servus
…
   Plan: + 5 to add, ~ 0 to change, - 0 to destroy.
```

此时每行依然带有 `+`，因为此前从未实际应用过。若在 `create` 之后再做同样修改，输出将只剩一行 `~ GREETING: hello -> servus`，这与帮助文档对套件参数变更的示例一致 {{help-sbx sbx env}}。对工作区、套件、端口、密钥、绑定以及 `sandboxOptions` 的修改必须等到下次重新创建才生效；新增的 `env` 变量则会在下次会话接入时生效 {{docs-sbx Update an environment}}。

命令行传入多个 `PATH` 参数时会按顺序深度合并，后传入的文件覆盖前者 {{help-sbx sbx env create}}，而 `ports` 等列表字段会拼接而非覆盖。未传 `PATH` 时，主目录下的 `.sbxenv.yaml` 会作为底层基准合并进来 {{help-sbx sbx env create}}；项目目录内的隐藏 `.sbxenv.yaml` 文件已不再读取。

## rm、只读环境文件与 --cloud {#s-sbxenv-yaml-and-sbx-env-plan-rm-the-read-only-file-and-cloud}

`sbx env rm` 会删除沙箱及绑定到该环境作用域的密钥，但用户级凭据绑定会保留下来；若要一并清理本环境声明的绑定，需加 `--prune-bindings` {{help-sbx sbx env rm}}。环境文件自身在沙箱内部默认以只读方式挂载，以防能编辑该文件的智能体反过来控制下一次计划要询问的内容；设置 `sandboxOptions.writableEnvFiles: true` 可解除该限制 {{help-sbx sbx env}}。

在 `--cloud` 模式下，`workspace`、`additionalWorkspaces` 与 `clone` 会被直接拒绝，因为它们指向云端沙箱无法挂载的宿主机目录 {{help-sbx sbx env}}；宿主机端口绑定、MCP 定义以及动态密钥来源同样会在任何宿主机命令运行前被拦截。关于云端环境下仍支持哪些功能，见[云端沙箱一节](#s-sbx-cloud-run-move-and-ttl)。

```takeaways
- 默认 `sbxenv.yaml` 在沙箱内为只读，仅在确实需要智能体修改它时才开启 `writableEnvFiles`。
- 执行 `create` 或 `run` 前先跑 `sbx env plan`，逐一确认每个 `+`、`~`、`-`、`>` 与 `!`。
- 只要文件中声明了宿主机命令，就应预期每次调用都会要求审批确认。
- 修改套件、端口、密钥或 `sandboxOptions` 后，需重新创建环境使其生效。
```

Sources: 参考来源：help-sbx sbx env, sbx env create, sbx env plan, sbx env rm (research/sources/help-sbx.md); docs-sbx Sandbox environment files (research/sources/docs-sandboxes.md); rel-sbx v0.42.0 (research/sources/sbx-releases.md); capture/fixtures/env/sbxenv.yaml; capture/out/14-env-plan.txt, 14-env-plan-arg.txt
