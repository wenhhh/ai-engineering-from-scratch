# sandboxd、sbx diagnose 与 sbx reset

> 一个守护进程掌管所有沙箱，其套接字与日志位于同一状态目录下，另外两条命令分别用于诊断该守护进程与彻底重置它。

当 `sbx ls` 卡住或命令报错 `ensure daemon: daemon exited unexpectedly` 时，你需要知道到底是哪个进程在响应、日志写在哪里，以及如何从头清理。本部分的每一个动词都通过 Unix 套接字与同一个宿主机守护进程 `sandboxd` 通信。读完本节后，你可以定位套接字与日志文件、读懂 `sbx diagnose` 的十三项检查，并清楚 `sbx reset` 会删除哪些内容。

## sandboxd {#s-sandboxd-diagnose-and-reset-sandboxd}

**sandboxd：** 支撑所有本地 `sbx` 命令的宿主机守护进程，可通过 `sbx daemon start`、`stop`、`restart`、`status` 与 `log-level set` 进行管理。settings 相关命令通过本地守护进程读取求值后的配置并管理覆盖项，若守护进程尚未运行还会自动拉起它 {{help-sbx sbx settings}}，因此首次探测 `sbx settings list` 时在表格前打印了 `Starting sandboxd daemon...`。`sbx daemon start -d` 以后台方式启动守护进程；配合 `--policy allow-all`、`balanced` 或 `deny-all` 可同时初始化全局网络策略，详见[sbx policy init 一节](#s-sbx-policy-init-allow-deny-and-check-network)。`sbx daemon log-level set TARGET LEVEL` 可单独调整 `proxy`、`general` 或 `all` 日志分类的级别。

`sbx daemon status --json` 会给出套接字与日志路径；在实录 Mac 上，两者均位于 `~/Library/Application Support/com.docker.sandboxes/sandboxes/sandboxd/` 下（输出中的 `$HOME` 为采集掩码）。

```listing
title: 守护进程的监听套接字与日志路径
source: capture/out/02-daemon-status.json
lang: json
note: 全文完整未删节。
---
{
  "status": "running",
  "socket": "$HOME/Library/Application Support/com.docker.sandboxes/sandboxes/sandboxd/sandboxd.sock",
  "logs": "$HOME/Library/Application Support/com.docker.sandboxes/sandboxes/sandboxd/daemon.log"
}
```

日志采用 JSON Lines 格式，每行包含 `time`、`level`、`msg`、`version`，通常还带有表示沙箱名的 `runtime` 字段；[生命周期一节](#s-sbx-run-create-stop-and-rm)展示过其中两条日志。自 v0.43.0 起，本地守护进程会在 Unix 套接字和 Windows 命名管道上校验每个连接的操作系统用户身份 {{rel-sbx v0.43.0}}。自 v0.46.0 起，若在同一已被占用的状态目录上尝试启动第二个守护进程，新进程会直接报错退出而不干扰正在运行的实例 {{docs-sbx release-notes}}。

## 状态目录 {#s-sandboxd-diagnose-and-reset-the-state-directory}

**状态目录（State directory）：** sandboxd 存放沙箱、镜像、策略及其套接字的目录树。在 macOS 上位于 `~/Library/Application Support/com.docker.sandboxes/`，在 Windows 上位于 `%LOCALAPPDATA%\DockerSandboxes`，在 Linux 上则拆分为三个目录 {{docs-sbx Removing all state}}：`~/.local/state/sandboxes/`、`~/.cache/sandboxes/` 与 `~/.config/sandboxes/`。v0.29.0 新增了环境变量 `SANDBOXES_STORAGE_ROOT` 用于覆盖存储根目录 {{rel-sbx v0.29.0}}，而 v0.31.0 将状态目录符号链接从 `/tmp` 迁至 `~/.sbx/run/` {{rel-sbx v0.31.0}}，守护进程在此符号链接下绑定 containerd 套接字。在无法绑定套接字的 shell 环境中采集 `sbx kit builder history` 帮助页面时，命令就以 `failed to create unix socket on $HOME/.sbx/run/d/containerd/containerd.sock.ttrpc` 报错结束 {{help-sbx sbx kit builder history}}。

还有两棵目录树值得留意：其一是状态目录下 `sandboxes/agent-skills` 中的共享技能存储 {{docs-sbx agent-skills}}；其二是位于 `~/Library/Logs/com.docker.sandboxes/sandboxes/auditkit/` 的审计日志，每个文件按 `audit-<utc-timestamp>-<process-uuid>-<seq>.jsonl` 命名 {{docs-sbx audit}}。2025 年插件版则把虚拟机放在 `~/.docker/sandboxes/vm/`、镜像放在 `~/.docker/sandboxes/image-cache/`，[迁移章节](#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent)给出了对应映射。[图 2.3](#fig-2-3) 绘制了 macOS 上的目录结构，[设置参考表](#s-ref-settings-keys-environment-variables-and-paths)则列出了三大操作系统的全部路径。

```figure
id: fig-2-3
kind: tree
title: macOS 上的 sandboxd 状态目录结构
claim: sandboxd 在 macOS 上托管的一切几乎都集中在同一个 Application Support 目录下，审计日志位于 Logs 目录，并在 ~/.sbx/run 留有一处符号链接。
caption: 请自上而下阅读。实线表示包含关系，虚线表示符号链接，灰色虚线框表示 2025 年插件版的旧目录树（由 docker sandbox reset 清理）。来自 capture/out/02-daemon-status.json、research/sources/docs-sandboxes.md、help-sbx.md 与 sbx-releases.md。
```

## sbx diagnose {#s-sandboxd-diagnose-and-reset-sbx-diagnose}

`sbx diagnose` 按四组运行十三项检查，并逐一报告通过、警告或失败。Installation 组定位可执行程序、版本号、守护进程与诊断包；Platform 组确认 `kern.hv_support is 1`，查找 `mkfs.erofs` 并比对其默认块大小与客户机内核页大小；Storage 组检查状态目录、权限与剩余空间；Connection 组核对版本匹配、套接字、SSH 客户端配置与登录状态。

之所以加入页大小检查，是因为 v0.43.0 起当 mkfs.erofs 默认块大小大于沙箱内核页大小时，diagnose 会发出警告 {{rel-sbx v0.43.0}}。实录 Mac 上块大小为 4096 字节，而客户机页大小为 16384 字节，在 `m101-demo` 内执行 `getconf PAGESIZE` 也印证了这一点。

```listing
title: 平台组两项检查与汇总结果
source: capture/out/02-diagnose.json
lang: json
note: 仅保留 Virtualization、mkfs.erofs 两项检查及 summary；字节数已掩码为 <n>。
---
{
  "version": "1.0",
  "checks": [
    …
    {
      "name": "Virtualization",
      "status": "pass",
      "message": "supported",
      "detail": "kern.hv_support is 1",
      "hint": ""
    },
    {
      "name": "mkfs.erofs",
      "status": "pass",
      "message": "found",
      "detail": "/opt/homebrew/Caskroom/sbx/0.47.0/Sbx.app/Contents/libexec/mkfs.erofs, default block size <n> bytes, guest kernel page size <n> bytes",
      "hint": ""
    },
    …
  ],
  "summary": {
    "pass": 13,
    "warn": 0,
    "fail": 0,
    "skip": 0
  }
}
```

`--json` 输出包含 `version`、带有 `name`/`status`/`message`/`detail`/`hint` 的 `checks` 数组，以及统计 `pass`/`warn`/`fail`/`skip` 数量的 `summary`。`-o github-issue` 会将同一份报告格式化为可直接贴入缺陷反馈的文本，`--upload` 则可把诊断包上传给 Docker 支持团队；[sbx settings list](#s-sbx-settings-list) 中的 `diagnostics.autoUpload` 用于控制自动上传授权。

## sbx reset {#s-sandboxd-diagnose-and-reset-sbx-reset}

`sbx reset` 会将整个安装环境恢复到刚安装时的初始状态，帮助文档列出了它执行的步骤 {{help-sbx sbx reset}}：

- 停止所有运行中的沙箱（超时时间 30 秒）
- 清空镜像缓存与内部镜像仓库
- 删除全部沙箱状态与全部策略
- 移除受管的 SSH 配置
- 清空 Gordon 助手的会话与历史记录 {{help-sbx sbx reset}}
- 删除已保存的密钥（除非指定 `--preserve-secrets`）
- 退出登录、停止守护进程，并移除状态、缓存与配置目录

官方文档并未赋予 Gordon 在沙箱中的任何角色，遵循[冲突 C33](#s-ref-sources-and-the-conflicts-register) 的裁定，本手册仅照实转述这一条目而不作额外推断。文档通常在版本升级后使用该命令，因为新版 `sbx` 可能会将本地数据库迁移为旧版二进制程序无法读取的 schema {{docs-sbx sbx reset}}，此时使用 `--preserve-secrets` 可以在重置过程中保留你的密钥。

如果上述步骤仍不够彻底，最后的手段是在执行 `sbx reset` 后手工删除状态目录。你的工作区文件始终安然无恙：文档明确指出删除沙箱时宿主机工作区文件会保留在原地，而 `sbx reset` 也只清理状态、缓存与配置目录。此外，帮助正文提到但帮助树未直接列出的命令（如 `sbx mount`）将在 [sbx settings list](#s-sbx-settings-list) 中一并梳理。

```takeaways
- 排查问题先跑 `sbx daemon status --json`，然后打开其中给出的 `daemon.log`。
- 提交缺陷前先运行 `sbx diagnose --json`，并附上 `-o github-issue` 的输出。
- 遇到 schema 升级后需要重置时使用 `sbx reset --preserve-secrets`，同时预期所有沙箱与策略都会被清空。
```

Sources: 参考来源：help-sbx sbx daemon, sbx daemon start, sbx daemon log-level set, sbx diagnose, sbx reset, sbx settings, sbx kit builder history (research/sources/help-sbx.md); rel-sbx v0.29.0, v0.31.0, v0.43.0 (research/sources/sbx-releases.md); docs-sbx release-notes, Removing all state, agent-skills, audit, usage (research/sources/docs-sandboxes.md); research/sources/probes/sbx-diagnose.txt, sbx-settings-list.txt; help-legacy-docker-sandbox.md (docker sandbox reset); conflict C33 (research/conflicts-register.md); capture/out/02-daemon-status.json, 02-daemon-status.txt, 02-diagnose.json, 02-diagnose.txt, 04-auto-stop.txt, 04-guest.txt
