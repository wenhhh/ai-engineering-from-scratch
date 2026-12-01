# sbx exec、sbx cp 与 sbx ports

> 三个动词负责从外部操作沙箱：`exec` 在沙箱内执行命令并会先启动已停止的沙箱，`cp` 跨越边界拷贝文件，而 `ports` 默认仅绑定 `tcp4`。

`m101-demo` 内部的一个服务器正在监听 8080 端口。你想从宿主机访问它、拷贝一个文件进去，并把结果拷贝出来。对于普通容器，完成这些任务的是 `docker exec`、`docker cp` 和 `docker run -p`；`sbx` 提供了同名的三个动词，但每个命令都有各自不同的规则。读完本节后，你可以以任意用户身份在沙箱内执行命令、双向拷贝文件，并发布一个可通过 `localhost` 访问的端口。

## sbx exec 命令 {#s-sbx-exec-cp-and-ports-sbx-exec}

**exec：** `sbx exec [flags] SANDBOX COMMAND [ARG...]` 在指定沙箱内运行单条命令；如果沙箱处于已停止状态，它会先自动启动该沙箱 {{help-sbx sbx exec}}。其标志沿袭自 `docker exec`，但不支持使用 `-d` 或 `--detach` 进行后台分离执行 {{help-sbx sbx exec}}，因此帮助信息中列出 `-d` 仅用于提示不支持。2025 年的插件版曾支持 `docker sandbox exec -d` 后台执行，[冲突 C31](#s-ref-sources-and-the-conflicts-register) 记录了这一差异。在 `--cloud` 模式下，`sbx exec` 会直接拒绝 `-d`、`--user` 与 `--privileged` 标志，而不是静默忽略 {{help-sbx sbx exec}}。

命令默认在工作区目录中以 `agent` 用户（uid 1000，属于 `sudo` 与 `docker` 用户组）身份运行。`-u root` 会以 root 身份执行（帮助文档以此举例说明如何运行 `apt-get update`，采集套件也用它创建了 `/opt/marker-from-demo`）。`-w` 用于指定其他工作目录，`-e KEY=VALUE` 与 `--env-file FILE` 仅对当前命令设置环境变量，`-it` 则用于打开交互式 shell。

在沙箱内部，进程能够感知自身所属沙箱的身份。自 v0.39.0 起，沙箱会通过环境变量 `SANDBOX_NAME` 和 `SANDBOX_ID` 暴露自身标识 {{rel-sbx v0.39.0}}，而 `SANDBOX_VM_ID` 仅作为已废弃的名称副本保留。`WORKSPACE_DIR` 指向挂载的工作区，`HOME` 则为 `/home/agent`。

```listing
title: 从沙箱内部查看 m101-demo 的身份变量
source: capture/out/04-env.txt
lang: text
note: 仅保留身份与工作区相关变量；代理与凭据变量留待第 3 部分讲解。
---
$ sbx exec m101-demo sh -c 'env | sort'
…
HOME=/home/agent
…
PWD=$CAPTURE/fixtures/repo
…
SANDBOX_ID=<uuid>
SANDBOX_NAME=m101-demo
SANDBOX_VM_ID=m101-demo
…
WORKSPACE_DIR=$CAPTURE/fixtures/repo
…
[exit 0]
```

## sbx cp 命令 {#s-sbx-exec-cp-and-ports-sbx-cp}

**cp：** `sbx cp SRC DST`，其中一端必须是以 `SANDBOX:PATH` 形式表示的沙箱路径，另一端则是宿主机路径 {{help-sbx sbx cp}}。不支持从一个沙箱直接拷贝到另一个沙箱 {{help-sbx sbx cp}}。实录中执行 `sbx cp m101-demo:/tmp/out.txt m101-demo-2:/tmp/x` 返回退出码 1 并提示该错误信息，因此跨沙箱拷贝必须先经过宿主机中转。拷贝目录时默认会将目录本身放到目标路径下；若目标已是一个存在的目录，则源目录会放进该目录内部；`-L` 参数可跟随源路径中的符号链接。沙箱路径对应容器内部路径，因此实录中的 `/tmp/in.txt` 位于工作区挂载之外，会随沙箱移除而被一并删除。

拷贝命令中唯一涉及安全历史的一条规则发生在拷贝出沙箱的场景。2026-08-06 发布的 v0.38.0 修复了一个允许 `sbx cp` 拷出时逃逸目标目录的漏洞，编号为 CVE-2026-17106 {{rel-sbx v0.38.0}}。

```listing
title: 拷入、拷出与被拒绝的跨沙箱拷贝
source: capture/out/06-cp.txt
lang: text
note: 全文完整未删节。
---
$ sbx cp $CAPTURE/work/in.txt m101-demo:/tmp/in.txt
[exit 0]

$ sbx exec m101-demo sh -c 'cat /tmp/in.txt; printf out > /tmp/out.txt'
in
[exit 0]

$ sbx cp m101-demo:/tmp/out.txt $CAPTURE/work/out.txt
[exit 0]

$ cat $CAPTURE/work/out.txt
out
[exit 0]

$ sbx cp m101-demo:/tmp/out.txt m101-demo-2:/tmp/x
error: copying between sandboxes is not supported
  try: sbx cp --help
[exit 1]
```

## sbx ports 命令 {#s-sbx-exec-cp-and-ports-sbx-ports}

**ports：** `sbx ports SANDBOX` 列出当前已发布的端口，`--publish SPEC` 新增一条映射，`--unpublish SPEC` 取消一条映射。映射规格格式为 `[[HOST_IP:]HOST_PORT:]SANDBOX_PORT[/PROTOCOL]`，省略 HOST_PORT 时由守护进程自动分配空闲端口 {{help-sbx sbx ports}}。发布端口同样会先启动处于停止状态的沙箱，再创建宿主机绑定 {{help-sbx sbx ports}}，这与 `exec` 一致。

此处最关键的规则是地址族。未指定 PROTOCOL 时，发布默认采用 `tcp4` {{help-sbx sbx ports}}，因此宿主机只绑定 `127.0.0.1`。如需同时绑定 IPv4 与 IPv6，必须显式写明 `tcp` {{help-sbx sbx ports}}。这一行为从 v0.42.0 开始生效：除非明确指定协议，否则已发布端口不再监听 `::1` {{rel-sbx v0.42.0}}。而 2025 年的插件版会同时绑定两个回环地址，详见[冲突 C39](#s-ref-sources-and-the-conflicts-register)。

| `PROTOCOL` | 省略 `HOST_IP` 时的宿主机绑定 |
|---|---|
| 无 | 默认为 `127.0.0.1` 上的 `tcp4`；当 `HOST_IP` 为 IPv6 地址时则为 `::1` 上的 `tcp6` |
| `tcp`、`udp` | 同时绑定 `127.0.0.1` 与 `::1`；若沙箱仅支持 IPv4 则仅绑定 `127.0.0.1` |
| `tcp4`、`udp4` | `127.0.0.1` |
| `tcp6`、`udp6` | `::1` |

采集套件发布 `18081:8080` 后得到 `127.0.0.1:18081 -> 8080/tcp4`，`curl` 访问 `127.0.0.1` 返回 `200`，而访问 `::1` 则以退出码 7 失败。

```listing
title: tcp4 端口绑定及其列表输出
source: capture/out/05-ports.txt
lang: text
note: 全文完整未删节。
---
$ sbx ports m101-demo --publish 18081:8080
Published 127.0.0.1:18081 -> 8080/tcp4
[exit 0]

$ sbx ports m101-demo
HOST IP     HOST PORT   SANDBOX PORT   PROTOCOL
127.0.0.1   18081       8080           tcp4
[exit 0]
```

```listing
title: 只有 IPv4 回环地址给出响应
source: capture/out/05-ports-curl.txt
lang: text
note: 全文完整未删节，连接耗时掩码为 <n>。
---
$ curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:18081/README.md
200
[exit 0]

$ curl -sS -o /dev/null -w '%{http_code}\n' 'http://[::1]:18081/README.md'
curl: (7) Failed to connect to ::1 port 18081 after <n> ms: Couldn't connect to server
000
[exit 7]
```

随后使用 `--publish 8080/tcp` 同时绑定两个地址族，各自获得一个临时宿主机端口，`sbx ports --json` 会把每条绑定输出为包含 `host_ip`、`host_port`、`sandbox_port` 与 `protocol` 字段的记录。

```listing
title: 与 tcp4 并存的双栈端口绑定
source: capture/out/05-ports-tcp.txt
lang: text
note: 仅保留发布命令输出与 JSON 列表的最后一条记录，临时端口掩码为 <port>。
---
$ sbx ports m101-demo --publish 8080/tcp
Published 127.0.0.1:<port> -> 8080/tcp
Published [::1]:<port> -> 8080/tcp
[exit 0]

$ sbx ports m101-demo --json
…
  {
    "host_ip": "::1",
    "host_port": "<port>",
    "sandbox_port": 8080,
    "protocol": "tcp"
  }
]
[exit 0]
```

取消发布时不带协议名，可以同时移除以默认方式发布的映射以及以双栈 `tcp` 发布的映射 {{help-sbx sbx ports}}。采集末尾执行 `sbx ports m101-demo --json` 时打印 `[]`。`sbx run` 的 `-p` 参数仅在创建时生效，后续调整端口需改用 `sbx ports`。`sbx ls` 会在 `PORTS` 列中显示绑定情况（例如实录中的 `127.0.0.1:18081->8080/tcp4`）。在云端模式下，已发布端口会获得公网 URL，且不允许使用 UDP，详见[sbx --cloud 一节](#s-sbx-cloud-run-move-and-ttl)。

```takeaways
- 安装软件包请运行 `sbx exec -u root`，同时需知已停止的沙箱会被自动拉起。
- 使用 `sbx cp` 时将沙箱端写作 `SANDBOX:PATH`；跨沙箱传输需经由宿主机中转。
- 当客户端需要连接 `::1` 时应发布 `PORT/tcp`，并通过 `sbx ports --json` 核对实际绑定状态。
```

Sources: 参考来源：help-sbx sbx exec, sbx cp, sbx ports, sbx run (research/sources/help-sbx.md); rel-sbx v0.38.0, v0.39.0, v0.42.0 (research/sources/sbx-releases.md); docs-sbx usage (research/sources/docs-sandboxes.md); conflicts C31, C39 (research/conflicts-register.md); capture/out/04-env.txt, 04-guest.txt, 04-workspace.txt, 05-ports.txt, 05-ports.json, 05-ports-curl.txt, 05-ports-ls.txt, 05-ports-tcp.txt, 05-ports-unpublish.txt, 06-cp.txt, 07-template-save.txt
