# sbx secret set、import 与 set-custom

> 真实密钥永远不会进入微虚拟机：智能体只看到一个哨兵值，宿主机钥匙串保存真实密钥，代理会在请求发往绑定主机时将其替换进去。

你照着一篇 2026 年的教程在 `~/.zshrc` 里导出了 `ANTHROPIC_API_KEY`，但沙箱里的智能体依然拿不到密钥。自 v0.35.0 起，沙箱已不再读取宿主机环境变量 {{rel-sbx v0.35.0}}（[冲突 C7](#s-ref-sources-and-the-conflicts-register)）。`-e KEY` 只会传入普通环境变量而非密钥，三条 `sbx secret` 命令才是唯一正途。

读完本节后，你可以保存服务密钥、将自定义密钥绑定到指定主机，并核实代理最终发出的请求内容。

## 服务密钥 {#s-sbx-secret-set-import-and-set-custom-service-secrets}

**服务密钥（Service secret）：** 按 13 个内置服务名之一保存的密钥：`anthropic, copilot, cursor, devin, droid, github, google, groq, mistral, nebius, openai, openrouter, xai` {{help-sbx sbx secret set}}，比文档表格多出两项（[冲突 C21](#s-ref-sources-and-the-conflicts-register)）。密钥值可通过 `-t`、标准输入、`--command` 或 `--ref`（传入 1Password 的 `op://` 引用或 AWS Secrets Manager ARN）提供。第五种来源是 `--oauth`，在本地模式下仅对全局作用域的 `openai` 生效 {{help-sbx sbx secret set}}（[冲突 C22](#s-ref-sources-and-the-conflicts-register)）；Anthropic OAuth 则改由智能体自身的登录流程获取。自 v0.46.0 起，--command 辅助命令会在宿主机的一个全新临时目录中运行 {{help-sbx sbx secret set}}，因此相对路径脚本不再有效（[冲突 C38](#s-ref-sources-and-the-conflicts-register)）。`--refresh` 用于设置缓存时间，默认为 55 分钟。

除非通过 `--sandbox` 收窄，否则作用域均为全局。`secret ls` 支持按 `-g`、`--sandbox`、`--service` 与 `--json` 过滤，`secret rm` 则支持 `--all`、`--placeholder` 与 `--registry` {{help-sbx sbx secret rm}}。底层存储分别为 macOS 钥匙串（Keychain）、Windows 凭据管理器或 Linux Secret Service {{docs-sbx Where secrets are stored}}；在没有 keyring 的 Linux 上则保存在权限为 `0700` 的 `~/.config/com.docker.sandboxes` 文件中。套件审批记录与密钥值分开存放，位于 `~/.config/sbx/credentials.yaml` {{docs-sbx Credential bindings}}。

**secret import：** 一次性扫描宿主机环境变量，展示末 4 位预览供确认导入，支持 `--all`、`--force` 与 `--dry-run` {{help-sbx sbx secret import}}。已持有 OAuth 令牌的服务会被跳过。在实录宿主机上未导出任何环境变量：

```listing
title: 无可导入变量时的 dry-run 输出
source: capture/out/10-import-dry-run.txt
lang: text
---
$ sbx secret import --dry-run
No credential env vars detected on the host. Set e.g. OPENAI_API_KEY in your shell and re-run, or use `sbx secret set` to enter a value directly.
```

镜像仓库凭据属于第三类密钥，“默认仅限宿主机使用”，只有传入 `--all-sandboxes` 或 `--sandbox` 时才会向沙箱开放 {{help-sbx sbx secret set}}。

## 智能体看到的样子 {#s-sbx-secret-set-import-and-set-custom-what-the-agent-sees}

沙箱内部所有服务变量的值都是哨兵占位符，其中 GitHub 的占位符保留了令牌外形：

```listing
title: m101-demo 环境变量中的哨兵值
source: capture/out/04-env.txt
lang: text
note: 非哨兵值及凭据模式外的其余行已删节。
---
ANTHROPIC_API_KEY=proxy-managed
…
GH_TOKEN=gho_sbxproxymanaged000000000000000000000
…
OPENAI_API_KEY=proxy-managed
…
SBX_CRED_ANTHROPIC_MODE=none
SBX_CRED_GITHUB_MODE=none
```

v0.47.0 中共有三种哨兵格式（[冲突 C35](#s-ref-sources-and-the-conflicts-register)）：八个模型提供商密钥使用 `proxy-managed`，`GH_TOKEN` 使用 `gho_sbxproxymanaged000000000000000000000`，自定义密钥则使用 `sbx-cs-<rand>`。其中 GitHub 哨兵为全小写，而 2026-09-04 的一场演示曾展示过 `GHO_SBX_PROXY_MANAGED` {{talk 2026-09-04 T02}}。由于实录需要真实令牌，采集套件未录制 GitHub 请求。

## 自定义密钥与接收端实测 {#s-sbx-secret-set-import-and-set-custom-custom-secrets-and-the-receiver}

**set-custom：** 一项实验性功能，按 `--host` 目标与 `--env` 变量名（而非固定服务名）绑定密钥 {{help-sbx sbx secret set-custom}}。值可通过 `--value`、`--command` 或 `--ref` 传入，`--placeholder sk-{rand}` 可指定自定义前缀。`--header` 与 `--format` 标志仅在 `--cloud` 模式下生效，各自帮助文档均有明确说明（[冲突 C34](#s-ref-sources-and-the-conflicts-register)）。采集脚本将 `M101_RECV_KEY` 绑定到 `host.docker.internal` 与 `localhost`，在宿主机 `127.0.0.1:18080` 启动了一个接收端，为 `m101-secret` 放行 `localhost:18080` 后，在沙箱内读到了 `M101_RECV_KEY=sbx-cs-<rand>`（[见实录](manuals/docker-sandboxes-101/capture/out/10-env-sentinel.txt)）。接着发送了三条明文 HTTP 请求：

```listing
title: 宿主机接收端实际收到的请求日志
source: capture/out/10-receiver.log
lang: text
note: 第二条将占位符作为字面量直接发送的请求已删节，其结果与第一条完全一致。
---
GET /from-variable HTTP/1.1
Host: localhost:18080
User-Agent: curl/8.18.0
Accept: */*
Authorization: Bearer m101-dummy-receiver-0000
X-Demo: m101-dummy-receiver-0000
Accept-Encoding: gzip
…
GET /no-scheme HTTP/1.1
Host: localhost:18080
…
Authorization: m101-dummy-receiver-0000
```

凡是请求中出现占位符的位置，接收端都收到了真实值：无论是在 `Bearer` 之后、在 `X-Demo` 请求头中，还是作为 `Authorization` 的完整值。请求头中的 `Host` 为 `localhost:18080`，因为代理会将 `host.docker.internal` 映射为 `localhost` {{docs-sbx Accessing host services from a sandbox}}。这说明密钥替换发生在明文 HTTP 之上，且本质上是子串替换，从而坐实了[冲突 C34](#s-ref-sources-and-the-conflicts-register) 对自定义密钥的裁定。Hacker News 上“密钥必须占据整个请求头”的说法指的是服务密钥——在那里由套件显式声明请求头及其格式 {{docs-sbx Services declared by kits}}。

第四条请求发往位于 `NO_PROXY` 中的 `gateway.docker.internal:18080`，因此绕过了正向代理；透明代理随即以 `Empty reply from server` 拦下该请求且未做任何替换（[见实录](manuals/docker-sandboxes-101/capture/out/10-swap-curl.txt)）。[图 3.6](#fig-3-6) 动画演示了这四个步骤。此外，已有的沙箱 `m101-demo` 并未收到 `M101_RECV_KEY`（[见实录](manuals/docker-sandboxes-101/capture/out/10-env-existing.txt)），说明自定义变量只对新建沙箱生效。删除则会立即传播：`sbx secret rm --placeholder sbx-cs-<rand> -f` 打印了 `Applied secret updates for <n> running sandbox(es)`（[见实录](manuals/docker-sandboxes-101/capture/out/10-secret-rm.txt)）。

## SSH 代理 {#s-sbx-secret-set-import-and-set-custom-the-ssh-agent}

有一条凭据通道确实跨越了边界：SSH 代理转发默认开启 {{docs-sbx Credential isolation}}，客户机中可见 `SSH_AUTH_SOCK=/run/ssh-agent.sock` 与 `SSH_AUTH_SOCK_GATEWAY=gateway.docker.internal:3129`（[见实录](manuals/docker-sandboxes-101/capture/out/04-env.txt)）。私钥始终留在宿主机上，但沙箱内任何进程都可以请求宿主机代理代为签名。可在 `sbx settings list` 中关闭 `ssh.agentForwardingEnabled`，随后执行 `sbx daemon restart` {{docs-sbx SSH agent}}。MCP 密钥也同样留在宿主机上，按 `mcp:<server>:client_secret` 格式存储，详见[sbx mcp add 一节](#s-sbx-mcp-add-load-and-static-mcp)。

```figure
id: fig-3-6
kind: sequence
title: 一个自定义密钥从钥匙串到接收端的完整流转
claim: 沙箱内部始终只持有 sbx-cs-<rand>，正向代理会在发往绑定主机的请求中将其替换为真实值，而直连请求不会触发替换。
caption: 请自上而下阅读。生命线依次为 sbx CLI、密钥存储、m101-secret、正向代理与 127.0.0.1:18080 上的接收端。青色实线箭头表示写入存储，玫瑰色虚线箭头表示被透明代理拦截的直连请求。来自 capture/out/10-set-custom.txt、10-env-sentinel.txt、10-swap-curl.txt 与 10-receiver.log。
```

```takeaways
- 一律使用 `sbx secret set` 或 `sbx secret import` 保存密钥，切勿使用 `-e KEY`。
- 在沙箱内预期看到 `proxy-managed` 或 `sbx-cs-<rand>`，并用宿主机接收端实测验证绑定是否生效。
- 自定义密钥务必绑定精确的主机列表，因为代理会在请求任意位置替换占位符。
- 如果不信任某个智能体使用你的 SSH 密钥签名，请关闭 `ssh.agentForwardingEnabled`。
```

Sources: 参考来源：help-sbx sbx secret, sbx secret set, sbx secret import, sbx secret ls, sbx secret rm, sbx secret set-custom (research/sources/help-sbx.md); docs-sbx Manage credentials, Isolation layers, Usage (research/sources/docs-sandboxes.md); rel-sbx v0.35.0, v0.46.0 (research/sources/sbx-releases.md); research/conflicts-register.md rows C7, C21, C22, C34, C35, C38; talk T02 (2026-09-04), HN01 (2026-08-10) from research/plan.md; capture/out/04-env.txt, 10-set-custom.txt, 10-secret-ls.json, 10-env-existing.txt, 10-secret-create.txt, 10-env-sentinel.txt, 10-swap-curl.txt, 10-receiver.log, 10-policy-log.json, 10-placeholder.txt, 10-import-dry-run.txt, 10-secret-rm.txt
