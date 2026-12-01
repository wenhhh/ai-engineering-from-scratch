# sbx run、sbx create、sbx stop 与 sbx rm

> `sbx run` 在沙箱尚不存在时创建并接入，而 `sbx create` 仅创建不接入；`stop`、`rm` 与 `prune` 则以三种不同方式结束沙箱。

你有一个包含两次提交和一份 README 的代码仓库，希望只让 shell 智能体在其中工作而不能触碰其他目录。采集套件使用 `sbx create shell $CAPTURE/fixtures/repo --name m101-demo` 创建该沙箱（`$CAPTURE` 为采集目录），本部分后续章节都将复用这台沙箱。读完本节后，你可以说出分别用于创建、接入、停止、移除与清理沙箱的动词，以及每种操作会保留哪些状态。

## 智能体与工作区 {#s-sbx-run-create-stop-and-rm-the-agent-and-the-workspace}

**智能体（Agent）：** `sbx run` 和 `sbx create` 的第一个位置参数，可以是内置智能体名称或沙箱套件引用 {{help-sbx sbx run}}。内置名称包括 claude、codex、copilot、cursor、devin、docker-agent、droid、gemini、kiro、opencode 与 shell。套件引用可以是目录、ZIP 文件、git 仓库或 OCI 引用。相对路径必须显式写出前缀，例如 `./my-kit` 或 `../my-kit.zip` {{help-sbx sbx run}}。因此 `sbx run my-kit` 会查找名为 `my-kit` 的智能体，而 `sbx run ./my-kit` 则会读取本地套件，详见[套件描述符一节](#s-syntax-docker-sandbox-kit-3-and-kit-yaml)。

**工作区（Workspace）：** 跟在智能体参数之后的目录，会按与宿主机完全相同的绝对路径挂载进微虚拟机。在 `m101-demo` 内部，`pwd` 打印的是 `$CAPTURE/fixtures/repo`，`mount` 也会将该路径列为 `virtiofs` 挂载点。若不传路径，`sbx run` 默认挂载当前目录；不带路径的 `sbx create` 则会创建一个无任何挂载的沙箱。

智能体在容器的文件系统中操作，而非直接作用于宿主机上的文件 {{help-sbx sbx create}}。首个路径之后还可以附加额外路径，加上 `:ro` 后缀可将其设为只读挂载。只读参数也可以指向单个文件，从而在沙箱可写的整体工作区中单独保护某个路径不被修改 {{help-sbx sbx run}}。

```listing
title: create 命令及其摘要输出
source: capture/out/04-create.txt
lang: text
note: 全文完整未删节，镜像层输出掩码为 <layers>。
---
$ sbx create shell $CAPTURE/fixtures/repo --name m101-demo

sandbox    m101-demo
agent      shell
workspace  $CAPTURE/fixtures/repo (rw)
image      docker/sandbox-templates:shell-docker
cpu        10
memory     32 GiB

Pulling image
  <layers>
✓ Image ready
✓ Created sandbox m101-demo

To connect to this sandbox, run:
  sbx run --name m101-demo
[exit 0]
```

```listing
title: 从沙箱内部看到的工作区
source: capture/out/04-workspace.txt
lang: text
note: 目录列表与 README 正文已删节。
---
$ sbx exec m101-demo sh -c 'pwd; echo; ls -la; echo; cat README.md; echo; git log --oneline'
$CAPTURE/fixtures/repo
…
c7dfd56 second
086df68 first
[exit 0]
```

## 命名与重新接入 {#s-sbx-run-create-stop-and-rm-names-and-re-attach}

**名称（Name）：** 后续所有命令用于索引沙箱的唯一键，默认为 `<agent>-<workdir>`，即智能体名与工作区目录名的组合。名称长度至少为 2 个字符，必须以字母或数字开头，只能包含字母、数字、连字符和句点，且 `--cloud` 不允许使用句点。名称 `default` 为系统保留字 {{help-sbx sbx create}}。自 v0.43.0 起，守护进程还会拒绝长度超过 63 个字符或以连字符、句点结尾的名称 {{rel-sbx v0.43.0}}。2025 年插件版曾允许在名称中使用 `_` 与 `+`，[冲突 C25](#s-ref-sources-and-the-conflicts-register) 记录了这一变更。

两个沙箱可以共享同一个工作区。采集脚本在同一目录 `fixtures/repo` 上又创建了 `m101-demo-2`，`sbx ls --json` 显示两者均处于运行状态。2026-03-11 的一篇博客曾称 Docker 强制每个工作区只能对应一个沙箱 {{blog 2026-03-11}}，但 2026-08-13 的一场演讲却在两个终端里对同一工作区同时运行 claude 与 codex {{talk 2026-08-13}}，[冲突 S27](#s-ref-sources-and-the-conflicts-register) 裁定实际以沙箱名称区分。

在 `sbx run` 中使用 `--name` 可以重新接入已有的沙箱，此时可以省略智能体参数，`sbx run` 会从已有沙箱的规格中自动读取 {{help-sbx sbx run}}。如果同时传入智能体名称，`sbx run` 会校验其是否与已保存的值一致。`sbx create` 在输出末尾打印的正是这条重新接入命令。

```listing
title: 挂载同一工作区的两个沙箱
source: capture/out/04-second-sandbox.json
lang: json
note: 仅保留每条记录的名称、状态与工作区；m101-demo 的端口信息留待下一节介绍。
---
{
  "sandboxes": [
    {
      "name": "m101-demo",
      …
      "status": "running",
      …
      "workspaces": [
        "$CAPTURE/fixtures/repo"
      ],
      …
    },
    {
      "name": "m101-demo-2",
      …
      "status": "running",
      …
      "workspaces": [
        "$CAPTURE/fixtures/repo"
      ],
      …
    }
  ]
}
```

## 创建时即固定的配置 {#s-sbx-run-create-stop-and-rm-what-is-fixed-at-creation}

部分标志在每次接入时都会生效，而多数标志只在沙箱创建时生效一次。重新接入时即使改用不同的 `-p` 或 `--skills` 也不会产生任何改变，帮助页面对每个标志都作了明确说明。

| 标志 | 生效时机 | 所属帮助页 |
|---|---|---|
| `-e KEY=VALUE`、`--env-file FILE` | 在每次接入的智能体会话中生效，且在本次创建沙箱时存入沙箱 | `sbx run` |
| `--cpus N`、`-m SIZE` | 仅在创建时生效；内存默认为宿主机内存的一半，限制在 512 MiB 至 32 GiB 之间 | `sbx create` |
| `-p PORT`、`--deny-network HOST` | 仅在创建时生效；重新接入时 `-p` 会被忽略 | `sbx run` |
| `--skills MODE`、`--static-mcp NAMES`、`--profile NAME` | 仅在创建时生效 | `sbx run` |
| `-t IMAGE`、`--pull POLICY` | 仅在创建时生效；`--pull` 可选 `always`、`missing` 或 `never`，默认为 `always` | `sbx run` |
| `-d` | 打印沙箱 ID 后直接退出，不进入会话 | `sbx run` |
| `--rm` | 智能体会话退出后自动移除沙箱（v0.47.0 新增） | `sbx run` |

实录宿主机 Mac 分配给 `m101-demo` 的资源是 `cpu 10` 与 `memory 32 GiB`（刚好触及内存上限钳位值）。`--rm` 不能与 `--detached` 联用 {{rel-sbx v0.47.0}}，因为后台分离运行没有可等待结束的会话。

## stop、rm 与 prune {#s-sbx-run-create-stop-and-rm-stop-rm-and-prune}

`sbx stop` 会保留沙箱状态并关闭其微虚拟机。采集输出中打印了 `state preserved` 及重启命令。文档列出了停止并重启后仍会保留的内容 {{docs-sbx usage}}：已安装的软件包、Docker 镜像、配置变更、命令历史记录，以及不在工作区挂载路径上的文件。守护进程也会在空闲后自动停止沙箱。采集脚本关闭最后一个会话并等待一段时间后，`sbx ls` 显示 `m101-demo` 状态变为 `stopped`，`daemon.log` 记录了具体原因。

```listing
title: 守护进程自动停止空闲沙箱
source: capture/out/04-auto-stop.txt
lang: text
note: 仅保留日志查询命令及其最后两行结果，时间戳掩码为 <ts>。
---
$ grep auto-stop daemon.log | grep m101-demo | tail -2
{"time":"<ts>","level":"INFO","msg":"auto-stop grace period expired, stopping runtime","version":"v0.47.0 0411f50ee4700fe7bd37e6e7e3aced563e850ca9","runtime":"m101-demo"}
{"time":"<ts>","level":"INFO","msg":"auto-stopped runtime after last session disconnected","version":"v0.47.0 0411f50ee4700fe7bd37e6e7e3aced563e850ca9","runtime":"m101-demo"}
```

针对已有沙箱运行 `sbx run -d` 会使其在所有会话断开后继续保持运行，直到你显式停止或移除它 {{docs-sbx release-notes}}。套件也可以声明 `com.docker.sandbox/long-running@1` 达到相同效果，详见[能力声明一节](#s-com-docker-sandbox-capabilities)。

`sbx rm` 与 stop 恰好相反。对于本地沙箱，它会停止沙箱、移除其中容器并清理 Git 工作树，同时删除该沙箱的全部状态与密钥 {{help-sbx sbx rm}}。`--force` 可跳过确认提示并强行移除仍存在活跃 SSH 连接的沙箱，`--all` 则移除所有本地沙箱。

`sbx prune` 只清理已停止的沙箱，绝不会删除正在运行的沙箱 {{help-sbx sbx prune}}。`--filter until=168h` 会保留最近一周内停止的沙箱，而守护进程无法判定停止时间的沙箱也会被保留。`--dry-run --json` 可在真正执行前先预览两组列表。

```listing
title: 停止一台沙箱后的空跑预览
source: capture/out/04-prune-dry-run.json
lang: json
note: 全文完整未删节。此时 m101-demo 仍在运行中。
---
{
  "would_remove": [
    {
      "name": "m101-demo-2",
      "agent": "shell",
      "stopped_at": "<ts>",
      "workspaces": [
        "$CAPTURE/fixtures/repo"
      ]
    }
  ],
  "skipped_unknown_stop": []
}
```

```listing
title: 结束本部分的清理操作
source: capture/out/04-prune.txt
lang: text
note: 执行 prune 前停止 m101-demo 的命令已删节。
---
$ sbx prune --force
Deleting sandbox m101-demo...
Sandbox 'm101-demo' removed
Deleting sandbox m101-demo-2...
Sandbox 'm101-demo-2' removed
[exit 0]

$ sbx ls --json
{
  "sandboxes": []
}
[exit 0]
```

`rm` 与 `prune` 都会一并删除绑定到该沙箱的作用域密钥，这一点将在[sbx secret 一节](#s-sbx-secret-set-import-and-set-custom)展开说明。[图 2.1](#fig-2-1) 将上述动词标注在同一张状态机的转换边上。

```figure
id: fig-2-1
kind: state
title: 本地沙箱的四种状态
claim: 一个沙箱处于不存在、运行中、已停止或已移除这四种状态之一，本节的每一个 sbx 动词都恰好驱动它沿一条边迁移。
caption: 请自左向右阅读。琥珀色虚线箭头代表状态变更，图中名称取自采集套件创建的两个沙箱，虚线框表示当前没有微虚拟机在运行。来自 capture/out/04-create.txt、04-stop.txt、04-auto-stop.txt 与 04-prune.txt。
```

```takeaways
- 创建沙箱时始终用 `--name` 显式命名，让同一目录上的多个智能体互不干扰。
- 内存、端口、技能与静态 MCP 服务器必须在创建时指定，因为重新接入时会忽略这些参数。
- 用 `sbx stop` 保留沙箱状态，用 `sbx rm` 彻底删除，清理前先运行 `sbx prune --dry-run`。
```

Sources: 参考来源：help-sbx sbx run, sbx create, sbx stop, sbx rm, sbx prune (research/sources/help-sbx.md); rel-sbx v0.43.0 and v0.47.0 (research/sources/sbx-releases.md); docs-sbx usage and release-notes (research/sources/docs-sandboxes.md); conflicts C25, S27 (research/conflicts-register.md); capture/out/04-create.txt, 04-workspace.txt, 04-guest.txt, 04-ls.json, 04-second-sandbox.txt, 04-second-sandbox.json, 04-stop.txt, 04-auto-stop.txt, 04-prune-dry-run.json, 04-prune.txt
