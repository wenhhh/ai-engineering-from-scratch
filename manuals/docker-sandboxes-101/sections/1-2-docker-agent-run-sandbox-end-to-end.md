# docker-agent run --sandbox 端到端全流程

> 一次实录的 `docker-agent run --sandbox` 展示了套件、沙箱与放行列表的工作方式，随后在同一个微虚拟机内执行的 `sbx exec` 则展示了经由代理发出的模型调用。

你编写了一个配置有 `filesystem` 和 `shell` 工具集的智能体文件，所用模型为宿主机 Mac 上 Docker Model Runner 提供的 `ai/qwen3:4b`。直接在宿主机运行时，`shell` 会继承你的全部权限；加入 `--sandbox` 后，工具执行被移入微虚拟机，而模型仍留在宿主机。

本节逐步跟踪[实录运行记录](manuals/docker-sandboxes-101/capture/out)，[图 1.3](#fig-1-3) 绘制了完整过程。读完本节后，你可以读懂沙箱化运行的启动摘要，并解释本次实录遇到的两处失败原因。

```figure
id: fig-1-3
kind: sequence
title: 一次 docker-agent run --sandbox 的逐步骤执行过程
claim: docker-agent 先暂存一个套件并让 sbx 创建微虚拟机，接着在代理上放行两个主机，随后来自沙箱内部的模型调用便经由该代理转发出去。
caption: 请自上而下按行号逐一阅读，第 8 行为导致本次运行中止的失败步骤。第 1 至 8 行来自放行、运行与套件缓存实录，第 9 至 15 行来自沙箱内运行与清理实录。第 12 行的分块名称为录像带中的流式格式。
```

## 智能体文件 {#s-docker-agent-run-sandbox-end-to-end-the-agent-file}

沙箱版智能体文件与宿主机版本的唯一区别在于提供商配置。在沙箱内部无法访问宿主机的 `127.0.0.1` {{docs-sbx Accessing host services from a sandbox}}，因此提供商地址必须指向 `host.docker.internal`：

```listing
title: 沙箱化智能体文件的提供商配置块
source: capture/fixtures/agents/files-sandbox.yaml
lang: yaml
note: 仅保留 version、provider 与 model；agent、instruction 与两个 toolsets 已删节。
---
version: "16"

providers:
  host-runner:
    provider: dmr
    base_url: http://host.docker.internal:12434/engines/llama.cpp/v1

models:
  local:
    provider: host-runner
    model: ai/qwen3:4b
    temperature: 0
…
```

## 第 1 步：放行模型宿主机 {#s-docker-agent-run-sandbox-end-to-end-step-1-allow-the-model-host}

**持久化放行列表（Persistent allowlist）：** 由 `docker-agent sandbox allow` 保存的主机列表，此后每次执行 `--sandbox` 运行时，docker-agent 都会将其加入沙箱代理的放行规则 {{help-agent docker-agent sandbox allow}}。帮助文本指出这是解决 `Blocked by network policy` 403 错误的标准方法。由于代理会将 `host.docker.internal` 转换为 `localhost`，采集脚本在运行前先放行了 `localhost:12434`：

```listing
title: 向持久化放行列表添加一台主机
source: capture/out/27-sandbox-allow.txt
lang: text
note: 首次运行的欢迎横幅、遥测提示以及第二条命令均已删节。
---
$ docker-agent sandbox allow localhost:12434  (--config-dir, --data-dir, --cache-dir under fixtures/repo-sandbox/.m101, inside the workspace)
…
Added 1 host(s) to the persistent sandbox allowlist:
  + localhost:12434
[exit 0]
…
```

## 第 2 步：将状态目录保留在工作区内 {#s-docker-agent-run-sandbox-end-to-end-step-2-keep-the-state-directories-in-the-workspace}

采集套件通过 `--data-dir`、`--cache-dir` 与 `--config-dir` 避免污染 `~/.cagent`。在启用 `--sandbox` 时，位于工作区之外的数据目录会被直接拒绝，而帮助文档仅列出了默认值 `~/.cagent` {{help-agent docker-agent run}}。因此，采集套件将这三个目录全部放在工作区内的 `.m101/` 下：

```listing
title: 指定位于工作区外的数据目录
source: capture/out/27-data-dir-outside.txt
lang: text
note: 命令行已删节。
---
…
Error: --data-dir must be inside the sandbox's writable workspace $CAPTURE/fixtures/repo-sandbox
[exit 1]
```

## 第 3 步：启动摘要 {#s-docker-agent-run-sandbox-end-to-end-step-3-the-launch-summary}

```listing
title: docker-agent run --sandbox 的启动摘要
source: capture/out/27-sandbox-run.txt
lang: text
note: 命令行与镜像拉取进度已删节，其余输出见第 5 步。
---
…
Models gateway: none configured
Models catalog: allowlisting models.dev in the sandbox proxy
User sandbox allowlist: allowlisting 1 host(s) from `docker agent sandbox allow`:
  - localhost:12434

sandbox    docker-agent-<hash>
agent      docker-agent
workspace  $CAPTURE/fixtures/repo-sandbox (rw)
           $CAPTURE/fixtures/agents (ro)
           $CAPTURE/fixtures/repo-sandbox/.m101/cache/sandbox-kits/<hash> (ro)
           $CAPTURE/fixtures/repo-sandbox/.m101/cfg (ro)
image      docker/docker-agent-sbx-templates:latest
cpu        10
memory     32 GiB
…
✓ Created sandbox docker-agent-<hash>
```

此次运行未配置 `--models-gateway`。它会自动放行 `models.dev`，因为若缺少该主机，首次查询模型目录就会因 `403 Blocked by network policy` 而失败 {{docs-agent Auto-Kit}}。下一行则列出了第 1 步添加的放行主机。

**自动套件（Auto-kit）：** 由 docker-agent 在宿主机上暂存并以只读方式按相同路径挂载进微虚拟机的目录 {{docs-agent Auto-Kit}}。此处该目录为 `.m101/cache/sandbox-kits/<hash>`，其 `manifest.json` 仅包含 `agent_ref` 与 `built_at`（[见实录](manuals/docker-sandboxes-101/capture/out/27-kit-cache.txt)）。主工作区以读写模式挂载，而智能体文件所在目录、套件目录与配置目录均为只读挂载。

## 第 4 步：一个普通的沙箱 {#s-docker-agent-run-sandbox-end-to-end-step-4-an-ordinary-sandbox}

运行期间，`sbx ls` 会列出名为 `docker-agent-<hash>` 的沙箱，智能体类型为 `docker-agent`，状态为 `running`，挂载了相同的四个工作区，其中三个带有 `:ro` 标记（[见实录](manuals/docker-sandboxes-101/capture/out/27-sbx-ls.txt)）。它本质上就是一个普通沙箱，`sbx` 可以像管理其他沙箱一样查看或删除它。

## 第 5 步：会话存储失败 {#s-docker-agent-run-sandbox-end-to-end-step-5-the-session-store-fails}

在微虚拟机内部，本次运行在发起任何模型调用之前就已中止：

```listing
title: 沙箱化运行的末尾输出
source: capture/out/27-sandbox-run.txt
lang: text
note: 错误信息之前的两条自更新警告已删节。
---
…
Error: creating session store: migration failed even after database reset: failed to create migrations table: attempt to write a readonly database (1032)
Error: 
[exit 1]
```

数据目录位于 `virtiofs` 工作区挂载点上，尽管 `mount` 显示其为 `rw`，Python `sqlite3` 在同一挂载点写入同样报错（[见实录](manuals/docker-sandboxes-101/capture/out/27-sqlite-probe.txt)），说明在这台宿主机上 SQLite 无法经由该挂载写入数据库。由于运行未打印安全模式信息，[冲突 C62](#s-ref-sources-and-the-conflicts-register) 仍保持未决状态。Docker Agent 随之退出，但不会停止或移除沙箱微虚拟机 {{docs-agent Sandbox Mode}}，该微虚拟机仍维持 `running` 状态。

## 第 6 步：从沙箱内部发起模型调用 {#s-docker-agent-run-sandbox-end-to-end-step-6-the-model-call-from-inside}

```listing
title: 微虚拟机内的智能体二进制程序与代理设置
source: capture/out/27-inside.txt
lang: text
note: 仅保留版本、四行环境变量与微虚拟机内放行列表；其余变量与自更新警告已删节。
---
docker-agent version main
Commit: 154b78f2d517dae1397866dfb7586c4a302a3151
…
ANTHROPIC_API_KEY=proxy-managed
…
HTTP_PROXY=http://gateway.docker.internal:3128
…
NO_PROXY=localhost,127.0.0.1,::1,gateway.docker.internal
OPENAI_API_KEY=proxy-managed
…
Persistent sandbox allowlist is empty.
```

尽管文档称 `:latest` 镜像基于最新 `v*` 发布版构建 {{docs-agent Sandbox Mode}}，该模板内部实际运行的是 `docker-agent version main`，而非 v1.149.0。提供商密钥显示为 `proxy-managed`。微虚拟机内部的持久化放行列表为空，因为放行主机是通过宿主机侧的代理规则生效的。

随后，采集套件直接在微虚拟机内手动启动同一个智能体文件，并将状态目录设为 `/tmp/m101`。这一步演示的是从微虚拟机到宿主机的模型调用通路，而非可用的 `--sandbox` 完整启动：

```listing
title: 从微虚拟机内部发起的模型调用
source: capture/out/27-inside-run.txt
lang: text
note: 状态目录标志之后的命令行以及两条自更新警告已删节。
---
$ sbx exec docker-agent-<hash> sh -c 'docker-agent --config-dir /tmp/m101 --data-dir /tmp/m101 --cache-dir /tmp/m101 run --exec --last …
…
The working directory contains README.md with 1 line.
[exit 0]
```

由于 `host.docker.internal` 不在 `NO_PROXY` 中，发往 `host.docker.internal:12434` 的请求会通过 `HTTP_PROXY` 流出。沙箱代理在转发前将 host.docker.internal 重写为 `localhost` {{docs-sbx Accessing host services from a sandbox}}，第 1 步配置的规则随即将请求放行。模型回答准确无误：采集套件向每个工作区都写入了同一份 README.md，里面只有一行 `hello`（[见实录](manuals/docker-sandboxes-101/capture/out/04-workspace.txt)）。

## 第 7 步：移除沙箱 {#s-docker-agent-run-sandbox-end-to-end-step-7-remove-the-sandbox}

```listing
title: 移除沙箱
source: capture/out/27-sbx-rm.txt
lang: text
note: 全文完整未删节。
---
$ sbx rm --force docker-agent-<hash>
Deleting sandbox docker-agent-<hash>...
Sandbox 'docker-agent-<hash>' removed
[exit 0]
```

后续在同一工作区再次运行时会复用该微虚拟机，只有当挂载集合发生变化时才会重建一台新的微虚拟机 {{docs-agent Sandbox Mode}}。

```takeaways
- 首次进行沙箱化运行前，先用 `docker-agent sandbox allow localhost:PORT` 放行所需的宿主机服务。
- 需注意 `--sandbox` 会拒绝工作区之外的 `--data-dir`，并提前测试 SQLite 能否在该挂载上写入。
- 查看启动摘要，核对每个挂载的读写权限、所用镜像以及放行的主机列表。
- 不再需要沙箱时记得用 `sbx rm` 手动清理，因为 docker-agent 退出后沙箱仍会保持运行。
```

Sources: 参考来源：help-agent docker-agent run, docker-agent sandbox allow (research/sources/help-docker-agent.md); docs-agent Sandbox Mode, Auto-Kit (research/sources/docs-docker-agent.md); docs-sbx Accessing host services from a sandbox (research/sources/docs-sandboxes.md); research/conflicts-register.md rows C61, C62; capture/README.md; capture/fixtures/agents/files-sandbox.yaml; capture/out/27-sandbox-allow.txt, 27-data-dir-outside.txt, 27-sandbox-run.txt, 27-kit-cache.txt, 27-sbx-ls.txt, 27-sqlite-probe.txt, 27-inside.txt, 27-inside-run.txt, 27-sbx-rm.txt, 04-workspace.txt; capture/cassettes/18-files.yaml.gz
