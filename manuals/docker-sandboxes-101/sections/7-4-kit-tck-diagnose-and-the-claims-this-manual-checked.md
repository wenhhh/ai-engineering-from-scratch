# kit-tck、sbx diagnose 与本手册核验过的论断

> 本手册转述自 Docker 官方页面或社区讨论的每一项论断，都已对照实录文件完成核查或明确标为未验证；本节即为完整的核查台账。

官方页面声称凭据值绝不会进入虚拟机 {{docs-sbx Security model}}。2026-08-10 的一则 Hacker News 讨论称代理会对所有证书重签名，而 2026-09-26 的一期播客则称从未有人审计过这套隔离边界。你想知道这三条说法究竟哪几条被人实测验证过。学完本节后，你可以说清本手册核验了哪些论断、依据哪个文件，以及哪些只是如实转述而未实测。

## 核查台账 {#s-kit-tck-diagnose-and-the-claims-this-manual-checked-the-ledger}

下表每行列出论断及其出处、核查结论以及支撑该结论的实录文件。**已证实（confirmed）** 表示实录文件明确展现了该行为；**已证伪（contradicted）** 表示文件展现了相反事实；**存在争议（disputed）** 表示两份来源互相矛盾且无实录定音；**未验证（unverified）** 表示未计划或未录制对应实录。

| 论断及其出处 | 结论 | 实测依据 |
|---|---|---|
| 凭据值绝不进入虚拟机（官方文档，Security model） | 已证实 | `10-env-sentinel.txt` 中显示 `M101_RECV_KEY=sbx-cs-<rand>` 与 `ANTHROPIC_API_KEY=proxy-managed`，而 `10-receiver.log` 显示宿主机接收端收到了 `Bearer m101-dummy-receiver-0000` |
| 仅针对绑定主机注入密钥，且替换整个请求头（HN 2026-08-10，C34） | 双向均已证实 | `10-swap-curl.txt`：`host.docker.internal:18080` 返回 204 而 `gateway.docker.internal:18080` 返回 `000`；同时 `10-receiver.log` 展示无论是否带 `Bearer`，以及在 `X-Demo` 头中均发生了替换 |
| 除非规则明确放行，否则出站 TCP 一律拦截（官方文档，Default security posture） | 已证实 | `09-blocked.txt` 返回 403，且 `09-check-verbose.json` 显示 `"deny_kind": "implicit"` |
| 每个沙箱拥有独立的 Docker Engine，无路径通往宿主机守护进程（官方文档，Security model） | 部分证实 | `04-guest.txt` 显示沙箱内部运行着 Docker Engine 29.8.1 服务端、用户 `agent` 属于 `docker` 组，但未探测是否存在宿主机路径 |
| `--clone` 的提交通过 `sandbox-<name>` 传回宿主机（帮助文本，`sbx create`） | 已证实 | `08-clone-host.txt`：`git fetch sandbox-m101-clone` 拉取到了 `81e11df from sandbox`；且 `08-clone-commit.txt` 显示向 `/run/sandbox/source` 推送会被拒绝 |
| 客户机在 Apple silicon 上使用 16 KiB 内存页（博客 2026-05-26，C45） | 已证实 | `04-guest.txt`：`getconf PAGESIZE` 输出 16384 |
| 代理地址为 `gateway.docker.internal:3128`（Issue #12，C26） | 已证实 | `04-env.txt`：`HTTPS_PROXY=http://gateway.docker.internal:3128`，且设置了 `PROXY_CA_CERT_B64` |
| HTTPS 流量会被拦截并重签名（Issue #12，HN 2026-08-10） | 未核查 | `09-allowed.txt` 仅展示了 CONNECT 隧道及 `cloudflare` 响应，未读取证书链 |
| 每个沙箱对应一个 MCP 网关端点（官方文档，Architecture） | 已证实 | `11-static-inside.txt`：`MCP_GATEWAY_URL=http://mcp-gateway.docker.internal/mcp`，且 `11-gateway-tools-static.json` 包含 `ask_wiki_question` |
| 共 27 种工具集类型，且 `transfer_task` 不在其中（Schema，C56） | 已证实 | `16-toolsets.txt` 共 27 行，均不包含隐式工具名 |
| `sbx kit` 命令属于 v1 与 v2 工具链（C13） | 已证实 | `13-kit-v3-validate.txt` 报错“is a v3 source kit and this load path has no kit builder configured”，而 `12-validate.txt` 返回 `VALID` |
| 套件签名可通过 `sbx kit sign` 与 `verify` 校验（官方文档，Build and distribute kits） | 未核查 | 未录制签名或验签步骤，仅记录了 `13-kit-builder-status.txt` |
| 本地模型无需密钥即可运行（官方文档，Use local and hosted models） | 已证实 | `25-doctor.txt` 显示所有提供商凭据均为 `not set`，Docker Model Runner 可访问且有 `docker.io/ai/qwen3:4b`，`25-run-dmr.txt` 实时回答 `Hello`；`18-cassette-head.txt` 显示请求发往 `localhost:12434`，`27-inside-run.txt` 从虚拟机内成功响应；8B 版 `ai/qwen3:latest` 拉取失败（`25-model-pull-latest.txt`） |
| 本地使用需要登录 Docker（官方文档，FAQ；HN 2026-08-10 与 Issue #321 对此有争议，C15） | 部分证实 | `02-diagnose.txt` 将 Authentication 列为检查项，套件前提条件包含 `sbx login`，且 `help-sbx-cloud.md` 记录到每次 `--help` 都会尝试向 login.docker.com 发起 TLS 连接 |
| `sbx policy approval` 不是合法命令（v0.47.0 帮助树，C16） | 未验证 | `09-blocked.txt` 的 403 响应体提示“Review and respond with: sbx policy approval ls”，但实录未运行该命令 |
| 虚拟机监控器（VMM）为 libkrun（演讲 2026-01-14、HN 2026-08-10，C4） | 未验证 | `00-sbx-version.json` 未写出运行时名称，`04-guest.txt` 仅显示内核版本 `7.0.14` |
| 沙箱在数十毫秒内启动（演讲 2026-02-10，C29） | 未核查 | 原计划编号为 K35 的耗时测试未录制 |
| 被放行的主机可能被用于外带数据（HN 2026-08-10、演讲 2026-04-07） | 存在争议 | 正反观点均已列于 [代理一节](#s-sbx-policy-log-and-the-proxy)，实录未做专门测试 |
| 存在微虚拟机 HTTP API、Kubernetes 运行时、Warp Oz（博客 2026-05-26、博客 2026-08-21、演讲 2026-03-31） | 未验证 | 没有任何 Docker 官方页面确认其中任一项（C105、C106） |
| 存在针对隔离边界的独立审计报告 | 未找到 | 2026-09-26 播客称尚无此类审计，本语料库中亦未见（T24） |
| macOS 上 `sbx ls` 挂起（#163）、Windows 启动失败（#350） | 未复现 | `99-final-state.txt`：`sbx ls` 在实录末尾正常返回 |
| 沙箱在最后一个会话结束后自动停止（文档未提及） | 已观测 | `04-auto-stop.txt`："auto-stop grace period expired, stopping runtime" |

```figure
id: fig-7-4
kind: comparison
title: 经实录文件证实的论断，与仅作转述的论断
claim: 八项论断已由实录文件证实，五项在未测试的情况下如实转述，另有一项在社区中仍存争议。
caption: 左侧列出每项已证实的论断及其对应的实录文件，按所属隔离层着色；右侧虚线方框表示本手册未测试而仅转述的论断，玫红色方框表示社区尚存争议的论断。来源见各方框内标注的文件名。
```

## sbx diagnose：唯一的内置自检命令 {#s-kit-tck-diagnose-and-the-claims-this-manual-checked-sbx-diagnose-the-only-self-check}

**sbx diagnose:** 唯一用于检查安装环境的命令，分为 [实录输出](manuals/docker-sandboxes-101/capture/out/02-diagnose.txt) 展示的四组：Installation、Platform、Storage 与 Connection。它支持 `--json`、`--output github-issue`（生成可直接粘贴到 Issue 的报告），以及 `--upload`（向 Docker 支持团队上传诊断信息）{{help-sbx sbx diagnose}}。

```listing
title: 录制机上的 Platform 与 Connection 检查项
source: capture/out/02-diagnose.txt
lang: text
note: 省略了 Installation 与 Storage 两组；字节计数与大小已由实录套件脱敏。
---
  Platform
  ✓ Virtualization — supported
      kern.hv_support is 1
  ✓ mkfs.erofs — found
      /opt/homebrew/Caskroom/sbx/0.47.0/Sbx.app/Contents/libexec/mkfs.erofs, default block size <n> bytes, guest kernel page size <n> bytes
…
  Connection
  ✓ Version match — v0.47.0
  ✓ Socket — responsive
  ✓ SSH client config — not configured
  ✓ Authentication — authenticated

─────────────────────────────────────────
  13 passed
```

全部 13 项检查均获通过，`02-diagnose.json` 中的 JSON 格式包含相同条目，并附带统计 `pass`、`warn`、`fail` 和 `skip` 数量的 `summary`。[微虚拟机边界一节](#s-sbx-diagnose-and-the-microvm-boundary) 正是从 Platform 组读取了虚拟机监控器支持状态与内存页大小。`sbx --cloud diagnose` 则在无需本地守护进程的情况下执行另一套检查，核验登录态、云端 API 与账号访问权限 {{docs-sbx Use cloud sandboxes}}。

## kit-tck：本版手册未运行的一致性套件 {#s-kit-tck-diagnose-and-the-claims-this-manual-checked-kit-tck-not-run-in-this-edition}

**kit-tck:** Sandbox Kit Specification v3 的一致性测试套件，由互独立的两部分组成：一部分检验已发布的套件制品，另一部分检验运行时实现。规范仓库的一致性页面介绍了这两部分（[来源记录](manuals/docker-sandboxes-101/research/sources/kit-spec-extras.md)）。`kit-tck validate <reference>` 根据发布规范与 OCI 布局规则检验已发布制品，BuildKit 前端在导出前也会运行相同的检查。`kit-tck runtime --adapter <path>` 则驱动一个适配器可执行文件，调用其 `capabilities`、`create`、`exec`、`stop`、`start`、`recreate` 与 `rm` 等动词。

该套件通过这些动词裁定运行时行为。当适配器因策略拒绝请求时应以退出码 2 退出，任何其他非零退出码均视为失败。因此，若运行时无法提供某项必需能力，就必须主动拒绝该套件。

```listing
title: 两套一致性测试与制品校验命令
source: research/sources/kit-spec-extras.md
lang: text
note: 摘自 docker/sandbox-kit-spec README 的四行命令；task 行在代码检出目录运行，kit-tck 行运行已发布的二进制文件。
---
task tck:kit REF=docker.io/me/sbx-kit-gh:1.0.0   # is this artifact a conforming Kit?
task tck:runtime ADAPTER=./my-adapter            # does this runtime behave as the pages require?
…
kit-tck validate docker.io/me/sbx-kit-gh:1.0.0 --verbose
kit-tck validate docker.io/me/sbx-kit-gh:1.0.0 --format json
```

该规范在每次 GitHub 发布时都会随附 Linux、macOS 与 Windows 平台的 `kit-tck` 二进制文件。`kit-tck inspect` 可读取套件描述符与配方而不作合规裁定。套件会在适配器环境中预设三个已知哨兵值：`KIT_TCK_HOST_SENTINEL`、`KIT_TCK_BOUND_SECRET` 与 `KIT_TCK_SKILL_NAME`，从而让任何宿主机环境或绑定密钥的泄漏无所遁形。

本版手册未运行该套件。实录套件确实构建了一个 v3 制品并推送至本地仓库（`28-buildx.txt`、`28-manifest.json`），但未对其执行 `kit-tck` 校验。

## 智能体回归检查 {#s-kit-tck-diagnose-and-the-claims-this-manual-checked-the-agent-regression-check}

针对智能体运行，预设的回归检查命令是 `docker-agent sessions diff --fail-on-divergence`，它比对两次已录制会话的工具调用序列，而非助手文本措辞 {{help-agent docker-agent sessions diff}}，并在出现首处分歧时即刻停止。实录套件在已录制会话上运行了该命令（`21-sessions-diff.txt`）：同一次运行的两次重放在全部五个轮次上完全一致，而先调用了 `shell` 的那次运行则在轮次 0 就出现分歧并以退出码 1 退出。传入诸如 `-1` 这样的相对引用时，必须在前面加上 `--`，否则解析器会将其视作标志。[会话与评估一节](#s-session-db-sessions-diff-and-eval) 详细讲解了会话存储。

```takeaways
- 只有当 [实录输出](manuals/docker-sandboxes-101/capture/out) 真实展现出对应行为时，才将该论断视作已证实。
- 排查问题先运行 `sbx diagnose`，提交问题报告时附上 `--output github-issue`。
- 发布套件前对其运行 `kit-tck validate`，并按报错指向的规范章节逐一修正。
- 为每个智能体保留两份已录制会话，并用 `sessions diff --fail-on-divergence` 做回归比对。
```

Sources: docs-sbx Security model, Default security posture, Architecture, FAQ, Use cloud sandboxes, Build and distribute kits, Use local and hosted models (research/sources/docs-sandboxes.md); help-sbx sbx diagnose, sbx create (research/sources/help-sbx.md); help-agent docker-agent sessions diff (research/sources/help-docker-agent.md); research/sources/kit-spec-extras.md（README Conformance、docs/spec/conformance.md）; research/sources/help-sbx-cloud.md; research/conflicts-register.md 第 C4、C13、C15、C16、C26、C29、C34、C45、C56、C105、C106 条及 research/plan.md 社区条目; capture/out/00-sbx-version.json, 02-diagnose.txt, 02-diagnose.json, 04-auto-stop.txt, 04-env.txt, 04-guest.txt, 08-clone-commit.txt, 08-clone-host.txt, 09-allowed.txt, 09-blocked.txt, 09-check-verbose.json, 10-env-sentinel.txt, 10-receiver.log, 10-swap-curl.txt, 11-gateway-tools-static.json, 11-static-inside.txt, 12-validate.txt, 13-kit-builder-status.txt, 13-kit-v3-validate.txt, 16-toolsets.txt, 18-cassette-head.txt, 21-sessions-diff.txt, 25-doctor.txt, 25-model-pull-latest.txt, 25-run-dmr.txt, 27-inside-run.txt, 28-buildx.txt, 28-manifest.json, 99-final-state.txt
