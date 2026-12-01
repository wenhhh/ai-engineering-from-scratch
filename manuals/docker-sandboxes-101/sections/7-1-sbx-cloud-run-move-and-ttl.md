# sbx --cloud run、sbx move 与 sbx ttl

> 云沙箱是运行在 Docker 云端算力上的同一套微虚拟机，提供五种规格按秒计费，TTL 上限为 24 小时，并拥有独立的密钥与策略存储。

`m101-demo` 里的智能体正在跑一次漫长的构建，你合上笔记本电脑放进包里，本地沙箱也随之停摆。执行 `sbx move m101-demo --to cloud` 可以把它的文件系统打包并在 Docker 云端算力上重新拉起，在那里决定何时终止的是超时计时器，而不是你的电脑合盖动作。运行中的构建进程不会随文件系统一并迁移，因此智能体需要在云端重新启动构建。学完本节后，你可以在云端启动沙箱、在本地与云端之间双向迁移沙箱，并配置控制其销毁时间的计时器。

由于云沙箱会产生费用且本次未获批实测预算，本版手册未录制云端运行实录；下文全部事实均来自 CLI 帮助文本与官方文档。

## --cloud 标志及其隐藏的命令 {#s-sbx-cloud-run-move-and-ttl-the-cloud-flag-and-what-it-hides}

**云沙箱（Cloud sandbox）:** `sbx` 通过全局 `--cloud` 标志选用的远程沙箱，由 Cloud Sandboxes API 创建，而非本地 `sandboxd` 守护进程 {{help-sbx sbx}}。

```listing
title: 响应 --cloud 的子命令集合
source: research/sources/help-sbx-cloud.md
lang: text
note: 2026-10-08 执行 sbx --cloud --help 的输出，节选两组。daemon、prune、settings 与 skills 在此模式下消失，新增了仅云端可用的 attach、ttl 与 volume。
---
Sandbox Commands:
  attach      Attach to a cloud sandbox, starting it first if it is stopped
  cp          Copy files or directories between a sandbox and the host
  create      Create a sandbox for an agent
  exec        Execute a command inside a sandbox
  ls          List sandboxes
  move        Move a sandbox between local and cloud
  ports       Manage sandbox port publishing
  rm          Remove one or more sandboxes
  run         Run an agent in a sandbox
  stop        Stop one or more sandboxes without removing them
  ttl         Inspect or extend a cloud sandbox's TTL
…
  volume      Manage persistent volumes (cloud-only)
```

云端命令树移除了 `daemon`、`prune`、`settings` 与 `skills`，且在携带 `--cloud` 时会拒绝执行 `rm --all` {{help-sbx sbx rm}}（[冲突 C47](#s-ref-sources-and-the-conflicts-register)）。沙箱、模板、密钥、卷（volume）以及网络策略均存放在独立的云端存储中 {{docs-sbx Compare local and cloud sandboxes}}。

使用云沙箱需要 `sbx` 0.45.1 或更高版本，以及开通按量付费（pay-as-you-go）的 Personal 或 Pro 账号。文档页面写的最低版本是 0.45.0，而发布博客写的是 0.45.1（[冲突 C36](#s-ref-sources-and-the-conflicts-register)），且资料未提及 Team 与 Business 账号（[冲突 C103](#s-ref-sources-and-the-conflicts-register)）。`sbx --cloud diagnose` 可在无需本地守护进程的情况下检查登录状态、云端 API 与账号权限 {{docs-sbx Use cloud sandboxes}}。另外，Docker Offload 是 Docker Desktop 的远程守护进程，属于完全不同的产品，不支持沙箱工作流（[冲突 C98 与 C99](#s-ref-sources-and-the-conflicts-register)）。

## 规格、价格与配额 {#s-sbx-cloud-run-move-and-ttl-shapes-prices-and-quotas}

若不指定 `--cpus` 和 `--memory`，云沙箱默认分配 2 颗 CPU 和 4 GiB 内存 {{help-sbx sbx create}}。这两个参数的组合必须精确匹配五种可计费规格之一 {{help-sbx sbx template load}}。下表价格来自 2026-09-24 的发布博客，官方文档树中未列出价格（[冲突 C101](#s-ref-sources-and-the-conflicts-register)）。

| 规格（Shape） | vCPU | 内存 | 每小时价格（2026-09-24 博客） |
|---|---|---|---|
| `micro` | 1 | 2048 MiB | $0.07 |
| `small`（默认） | 2 | 4096 MiB | $0.14 |
| `medium` | 4 | 8192 MiB | $0.28 |
| `large` | 8 | 16384 MiB | $0.56 |
| `xl` | 16 | 32768 MiB | $1.12 |

该博客说明算力按秒计费，文档也印证了其中一半规则：已停止（stopped）的沙箱不计收算力费用 {{docs-sbx Use cloud sandboxes}}。同一篇博客提到的 $250 额度属于促销赠金。新账号初始配额为：10 个并发运行沙箱、50 个已存储沙箱、100 个卷、100 个密钥以及 3 个准备中的镜像 {{docs-sbx-api Account quotas}}。

## sbx --cloud run 与 attach {#s-sbx-cloud-run-move-and-ttl-sbx-cloud-run-and-attach}

`sbx --cloud run claude --name cloud-project` 会创建云沙箱并接入其智能体；若同名沙箱已存在则重新启动并接入 {{help-sbx sbx run}}。按 `Ctrl-\` 可断开连接，之后通过 `sbx --cloud attach cloud-project` 可重新回到会话 {{help-sbx sbx attach}}。`sbx --cloud ports cloud-project --publish 8080` 会返回一个公网 HTTPS URL，因此其背后的服务必须自行做好身份验证 {{docs-sbx Use cloud sandboxes}}。密钥通过 `sbx --cloud secret set anthropic` 配置，规则通过 `sbx --cloud policy init` 初始化（可重复执行）{{help-sbx sbx policy init}}。云端拒绝 HTTP 方法级规则、`--protocol` 以及组织治理配置文件（profile）{{docs-sbx Manage cloud network policy}}。

## sbx ttl 与 --on-timeout {#s-sbx-cloud-run-move-and-ttl-sbx-ttl-and-on-timeout}

**TTL:** 云沙箱在触发超时动作前的存活时间，默认 1 小时，自创建起最长不超过 24 小时 {{help-sbx sbx ttl}}。

`sbx --cloud ttl +2h cloud-project` 可在 24 小时上限内延长过期时间，且绝不会缩短剩余时间 {{help-sbx sbx ttl}}。`--on-timeout` 可选 `stop`、`restart` 或 `delete` {{help-sbx sbx create}}。若省略该参数，服务端对可恢复的沙箱执行停止操作，其余则直接删除。选择 `restart` 要求 `--ttl` 至少为 1 小时，而挂载持久化卷的沙箱必须使用 `delete` {{docs-sbx Use cloud sandboxes}}。自 v0.47.0 起，已停止的沙箱会正确报告 `stopped` 状态，恢复运行后计时器重新开始计算 {{rel-sbx v0.47.0}}。持久化卷是在沙箱退出时生成的一次性快照，最后一个退出的沙箱会覆盖已有卷内容 {{help-sbx sbx volume}}。

## 使用 sbx move 迁移沙箱 {#s-sbx-cloud-run-move-and-ttl-sbx-move}

```figure
id: fig-7-1
kind: flow
title: sbx move 向云端迁移了哪些内容
claim: sbx move 只将沙箱文件系统打包为单个镜像迁移过去，因此密钥、挂载目录、本地规则与运行中进程都会留在原地，同时目标端会开启一个新的 TTL 计时器。
caption: 请沿上方从左向右阅读，再向下阅读。绿色方框表示随镜像迁移的内容，虚线灰色方框表示留在宿主机上的部分，琥珀色方框表示目标端的 TTL 计时器。由于未录制云端实录，内容来自 research/sources/help-sbx.md（sbx move）与 docs-sandboxes.md（Move a sandbox）。
```

`sbx move m101-demo --to cloud` 会把沙箱文件系统捕获为模板镜像并上传，随后创建一个带新 ID 的云沙箱，命名为 `moved-m101-demo` 加随机后缀 {{help-sbx sbx move}}。套件（Kit）网络规则与沙箱本地环境会随镜像一并迁移；宿主机的绑定挂载（bind mount）、密钥存储里的密钥、本地策略规则、宿主机端口映射以及正在运行的进程全部留在本地 {{help-sbx sbx move}}。交互式登录写入的凭据文件属于普通文件，除非你在迁移前手动删除，否则也会随镜像一起传走 {{docs-sbx Move a sandbox}}。

由于云端无法应用 HTTP 方法级规则，迁移前工具会提示确认；传入 `--force` 可自动应答提示并保留警告。除非另行指定 `--ttl` 和 `--on-timeout`，目标端云沙箱默认在 1 小时后过期。反向迁回本地时，宿主机临时目录最多可暂存 32 GiB 数据 {{help-sbx sbx move}}。官方文档还警告，在云沙箱内部执行 `docker exec` 有可能读取到微虚拟机本身的文件系统而非容器文件系统（[冲突 C104](#s-ref-sources-and-the-conflicts-register)），本版手册未实测验证该现象。

```takeaways
- 创建或迁移包含需回收成果的云沙箱时，务必显式指定 `--ttl` 与 `--on-timeout stop`。
- 首次云端运行前先配置 `sbx --cloud secret` 与 `sbx --cloud policy`，本地存储不会同步过去。
- 将发布的云端端口视作公网端点并做好鉴权，演示结束后及时取消发布。
- 执行 `sbx move` 或 `template save` 前先清理沙箱内的凭据文件，快照会原样打包它们。
```

Sources: help-sbx sbx, sbx create, sbx run, sbx attach, sbx rm, sbx move, sbx ttl, sbx volume, sbx policy init, sbx template load (research/sources/help-sbx.md); research/sources/help-sbx-cloud.md; docs-sbx Cloud sandboxes, Authenticate cloud agents, Compare local and cloud sandboxes, Move a sandbox, Manage cloud network policy, Use cloud sandboxes (research/sources/docs-sandboxes.md); docs-sbx-api Compute sizes and limits, Account quotas (research/sources/docs-sandboxes-api.md); rel-sbx v0.45.0, v0.45.1, v0.47.0 (research/sources/sbx-releases.md); blog 2026-09-24 与 research/conflicts-register.md 第 C36、C47、C98、C99、C101、C103、C104 条; capture/out/01-help-sbx.txt
