# sbx template save 与 sbx template load

> 模板是保存在沙箱运行时镜像存储中的快照，可用 `--pull never -t TAG` 直接复用，也可导出为 tar 归档并在另一台宿主机加载。

你在 `m101-demo` 里花了一小时安装整套工具链，第二天需要再开一个带同样工具的沙箱，但不想重来一遍。采集脚本在沙箱内留下标记文件 `/opt/marker-from-demo`，将沙箱保存为模板 `m101-tpl:v1`，并基于它创建出 `m101-from-tpl`。读完本节后，你可以保存模板、从模板启动新沙箱，并将其打包为 tar 迁移到其他宿主机。

## 模板包含什么 {#s-sbx-template-save-and-load-what-a-template-holds}

**模板（Template）：** 沙箱容器文件系统保存下来的快照，以镜像形式存储。你可以通过 `sbx run --pull never -t TAG AGENT [WORKSPACE]` 从中创建新沙箱 {{help-sbx sbx template}}。官方文档明确区分了镜像与套件的边界：模板只保存镜像内容，而凭证、网络规则等运行时配置仍由智能体套件提供 {{docs-sbx Saving a sandbox as a template}}。被挂载进来的文件系统不包含在内，因为保存的模板并非整个沙箱的完整备份 {{docs-sbx Saving a sandbox as a template}}。

这意味着宿主机工作区以及 `/var/lib/docker` 下的 Docker 存储都不在模板之中；但容器文件系统里的其余一切都会被打包进去，包括智能体写入普通文件中的任何密钥。因此凭据务必存放在 [sbx secret](#s-sbx-secret-set-import-and-set-custom) 与代理中。此外，像 `/home/agent/.claude/settings.json` 这类智能体配置文件会在每次创建沙箱时被重新写入 {{docs-sbx Limitations}}，所以对其所做的修改也不会保留到模板里。

每个内置智能体都从 `docker/sandbox-templates:<variant>` 起步，`m101-demo` 拉取的是 `docker/sandbox-templates:shell-docker`。带有 `-docker` 后缀的变体内置了 Docker Engine，使你可以在沙箱内部构建和运行容器 {{docs-sbx Choose a template}}，这正是 `docker version` 在 `m101-demo` 中能够正常返回的原因。当启用 `platform.images.useDHI` 时，默认模板 `docker/sandbox-templates:claude-code-docker` 会切换为 `dhi/sbx-templates:claude-code-docker` {{docs-sbx platform.images.useDHI}}，而标签保持不变。

## sbx template save 命令 {#s-sbx-template-save-and-load-sbx-template-save}

`sbx template save SANDBOX TAG` 要求目标沙箱已停止。采集脚本先对运行中的 `m101-demo` 执行该命令，得到 `cannot save a running sandbox` 错误；停止沙箱后再次保存，成功生成 `m101-tpl:v1`。生成的镜像会存入沙箱运行时的镜像存储 {{help-sbx sbx template save}}，该存储与宿主机 Docker 守护进程的镜像存储相互独立 {{docs-sbx Load a template}}。2025 年插件版的 `docker sandbox save` 默认将镜像加载到宿主机守护进程，需加 `--output` 才输出到文件，详见[冲突 C32](#s-ref-sources-and-the-conflicts-register)。

```listing
title: 先被拒绝、随后停止再成功保存模板
source: capture/out/07-template-save.txt
lang: text
note: 创建标记文件的 exec 命令已删节，采集目录掩码为 $CAPTURE。
---
$ sbx template save m101-demo m101-tpl:v1 --output $CAPTURE/work/m101-tpl.tar
Sandbox m101-demo is running and must be stopped before saving. Stop it now? (y/N): error: cannot save a running sandbox; stop it first with:
  try: sbx stop m101-demo
[exit 1]

$ sbx stop m101-demo
Sandbox 'm101-demo' stopped; state preserved. Restart with: sbx run --name m101-demo
[exit 0]

$ sbx template save m101-demo m101-tpl:v1 --output $CAPTURE/work/m101-tpl.tar
Snapshotting image in sandbox ...
Exporting image to $CAPTURE/work/m101-tpl.tar ...
Exported to $CAPTURE/work/m101-tpl.tar

Save complete. To use the image as a template:
    sbx run --pull never -t docker.io/library/m101-tpl:v1 AGENT [WORKSPACE]
[exit 0]
```

随后运行 `sbx template ls --json` 会列出三个镜像：基础镜像 `docker.io/docker/sandbox-templates:shell-docker`、新建的 `docker.io/library/m101-tpl:v1`（flavor 为 `shell`），以及 `docker.io/sandboxes-swap/m101-demo:bf19e491`。最后一个是运行时为已停止沙箱保留的交换镜像，所有相关沙箱被移除后它就会消失。每条记录包含 `id`、`repository`、`tag`、`flavor`、`created_at` 与 `size`，因采集脚本对 id 作了掩码处理，本手册不描述其具体格式。

```listing
title: 镜像存储中的模板记录
source: capture/out/07-template-ls.json
lang: json
note: 仅保留 m101-tpl:v1 对应记录。
---
{
  "images": [
    …
    {
      "id": "<id>",
      "repository": "docker.io/library/m101-tpl",
      "tag": "v1",
      "flavor": "shell",
      "created_at": "<ts>",
      "size": "<n>"
    },
    …
  ]
}
```

## 使用 --pull never -t 复用模板 {#s-sbx-template-save-and-load-reuse-with-pull-never-t}

复用命令为 `sbx run --pull never -t TAG AGENT [WORKSPACE]`，帮助文档说明 `--pull never` 会直接使用本地已保存的镜像而不再访问镜像仓库 {{help-sbx sbx template save}}。采集脚本使用 `sbx create --pull never -t m101-tpl:v1 shell --name m101-from-tpl`，输出中显示 `Checking image` 而非 `Pulling image`，并且在新沙箱中找到了 `/opt/marker-from-demo`。启动时必须指定构建该模板时所用的智能体类型；若用 `codex` 去启动基于 Claude 模板保存的镜像，会打印警告提示沙箱可能无法正常工作 {{docs-sbx Limitations}}。

```listing
title: 基于模板创建且包含标记文件的沙箱
source: capture/out/07-template-run.txt
lang: text
note: 两条命令之间的 sbx ls 已删节。
---
$ sbx create --pull never -t m101-tpl:v1 shell --name m101-from-tpl

sandbox    m101-from-tpl
agent      shell
workspace  none · no workspace bind mount
image      m101-tpl:v1
cpu        10
memory     32 GiB

Checking image
✓ Image ready
✓ Created sandbox m101-from-tpl
…
$ sbx exec m101-from-tpl sh -c 'ls -l /opt/marker-from-demo'
-rw-r--r-- 1 root root 0 <date> /opt/marker-from-demo
[exit 0]
```

在 v1 中 `sbx template inspect` 仅支持云端模式，必须配合 `--cloud` 使用 {{help-sbx sbx template inspect}}。实录中在本地直接调用会以退出码 1 失败，并提示改跑 `docker image inspect -- m101-tpl:v1`。但后者读取的是宿主机守护进程的镜像存储，与沙箱运行时并不互通，因此查看本地模板应使用 `sbx template ls`。执行 `sbx template rm m101-tpl:v1 --force` 会打印 `Removed: m101-tpl:v1`，而 `sbx reset` 也会一并清空所有缓存镜像。

## 导出与加载 {#s-sbx-template-save-and-load-export-and-load}

保存时加上 `--output FILE` 会同时写出一份 tar 包。实录中的 `work/m101-tpl.tar` 包含 24 个条目，以 OCI 镜像布局目录 `blobs/sha256/` 开头。在另一台宿主机上，`sbx template load FILE` 会把该 tar 文件中的镜像导入沙箱运行时的镜像存储 {{help-sbx sbx template load}}，之后即可执行 `sbx run --pull never -t m101-tpl:v1 shell` 启动。采集套件未在第二台机器上实际测试加载，因此 [图 2.2](#fig-2-2) 依据帮助文本补全了该步骤。同一路径也可导入你自己构建的镜像：先用 `docker image save` 导出 tar，再用 `sbx template load` 导入，这样创建沙箱时无需依赖任何镜像仓库 {{docs-sbx Load a template}}。

```figure
id: fig-2-2
kind: flow
title: 从已停止沙箱到模板、tar 归档与新沙箱
claim: 模板从已停止的沙箱写入运行时镜像存储，可导出为 tar 包，再通过 --pull never -t 启动为新沙箱。
caption: 请自左向右、再向下阅读。青色实线箭头表示持久化写入存储或文件，墨色实线箭头表示创建调用，橄榄色虚线箭头表示你在 sbx 外部执行的文件复制。实线步骤均取自模板实录；另一台宿主机上的加载步骤未经实录，依据 sbx template load 的帮助文本绘制。
```

在云端模式下，`sbx --cloud template load FILE NAME` 必须同时指定 `--cpus` 和 `--memory-mib` 来匹配受支持的计费规格 {{help-sbx sbx template load}}，规格档位从 micro（1 vCPU、2048 MiB）到 xl（16 vCPU、32768 MiB）不等。`--capture-mode all` 还会在磁盘镜像之外附带捕获内存与微虚拟机检查点。由于层级 C 未录制，本手册不展示云端输出清单，[sbx --cloud 一节](#s-sbx-cloud-run-move-and-ttl)将直接引用帮助文本说明。

```takeaways
- 先停止沙箱，再执行 `sbx template save SANDBOX TAG --output FILE`。
- 启动模板时使用 `--pull never -t TAG`，并搭配构建该模板时的同一智能体名称。
- 切勿把密钥留在普通文件里，应存入 `sbx secret set`，因为模板会打包容器文件系统中的所有文件。
- 跨机或导入自建镜像请用 `sbx template load`，因运行时存储与宿主机守护进程相互独立。
```

Sources: 参考来源：help-sbx sbx template, sbx template save, sbx template load, sbx template inspect, sbx template rm (research/sources/help-sbx.md); docs-sbx usage, Saving a sandbox as a template, Load a template, Template caching, Choose a template, platform.images.useDHI (research/sources/docs-sandboxes.md); conflict C32 (research/conflicts-register.md); capture/out/04-create.txt, 04-guest.txt, 07-template-save.txt, 07-template-ls.json, 07-template-ls.txt, 07-template-run.txt, 07-template-inspect.txt, 07-template-rm.txt, 07-template-tar-head.txt, 99-final-state.txt
