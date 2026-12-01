# sbx policy log 与网络代理

> 沙箱的所有连接都必须经过宿主机代理；代理会用自己的证书应答被拦截的 HTTPS 请求，并为每台主机写入一条附带命中规则的策略日志。

智能体报称访问 `https://example.com` 超时了。实际上它根本没有超时：是代理在瞬间返回了 90 字节的响应。从沙箱发出的每一条连接都会经过宿主机上的代理，而 `sbx policy log` 会按主机保留一行记录，标明裁决结果、代理路径以及命中的规则。

读完本节后，你可以读懂 `policy log` 的每一行、辨别不同的代理路径，并分清主机是被策略拦截还是网络缓慢。

## 双代理路径与单根证书 {#s-sbx-policy-log-and-the-proxy-two-proxies-and-one-ca}

在 `m101-demo` 内部，环境变量携带了代理地址及其根证书：

```listing
title: m101-demo 环境变量中的代理与 CA 配置
source: capture/out/04-env.txt
lang: text
note: 与代理或 CA 无关的所有行均已删节，CA 值掩码为 <base64>。
---
HTTPS_PROXY=http://gateway.docker.internal:3128
HTTP_PROXY=http://gateway.docker.internal:3128
…
NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
NODE_USE_ENV_PROXY=1
NO_PROXY=localhost,127.0.0.1,::1,gateway.docker.internal
…
PROXY_CA_CERT_B64=<base64>
…
REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt
…
SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
```

代理地址是 `gateway.docker.internal:3128`，而非旧版插件的 `host.docker.internal:3128`（[冲突 C26](#s-ref-sources-and-the-conflicts-register)）。文档描述了两条流量路径：智能体通过正向代理发送 HTTP 与 HTTPS 请求，其余 TCP 流量则会被透明转发，两条路径都会执行网络访问策略 {{docs-sbx Networking}}。

初代原型仅靠环境变量约束，结果智能体只要设置 `no_proxy` 就能绕过，正如 Kevin Wittek 在 2026-01-14 所讲述的那样 {{talk 2026-01-14 T01}}。采集脚本向 `gateway.docker.internal:18080` 发起请求——由于该主机名位于 `NO_PROXY` 中，curl 绕过了正向代理直接建立普通 TCP 连接；透明代理路径随即截获了该连接，并在日志中将其记录为 `transparent` 且已拦截（[见实录](manuals/docker-sandboxes-101/capture/out/10-policy-log.json)）。

**TLS 拦截（TLS interception）：** 代理自持的证书颁发机构，通过 `PROXY_CA_CERT_B64` 传入并合并进 `/etc/ssl/certs/ca-certificates.crt` {{rel-sbx v0.35.0}}。以下实录展示了它的实际作用场景：

```listing
title: 一条被拦截的 HTTPS 请求（分别查看响应头与正文）
source: capture/out/09-blocked.txt
lang: text
---
$ sbx exec m101-policy sh -c 'curl -sS --max-time 10 -I https://example.com; echo exit=$?'
HTTP/1.1 200 OK

HTTP/1.1 403 Forbidden
Content-Length: 90
Content-Type: text/plain

exit=0
[exit 0]

$ sbx exec m101-policy sh -c 'curl -sS --max-time 10 https://example.com; echo; echo exit=$?'
Approval required for example.com:443.

Review and respond with:
  sbx policy approval ls

exit=0
[exit 0]
```

开头的 `HTTP/1.1 200 OK` 是代理接受了 `CONNECT` 隧道请求；紧随其后的 `403 Forbidden` 则是在沙箱信任的代理证书下于 TLS 会话内部返回的，那 90 字节的正文正是审批提示消息。当执行 `sbx policy allow network --sandbox m101-policy example.com` 放行后，同一请求先收到 `HTTP/1.0 200 Connection established`，接着便收到来自 `server: cloudflare` 的 `HTTP/2 200`（[见实录](manuals/docker-sandboxes-101/capture/out/09-allowed.txt)）。

日志将该放行请求归类为 `forward-bypass`，即不进行内容检查也不注入凭据的纯透传隧道 {{docs-sbx Monitoring policies}}。因此针对 C26 的裁定是：代理只在需要亲自发声时才终止 TLS——也就是目标主机被拦截或绑定了需要注入的凭据时，其余流量一律直接建立隧道透传。v0.47.0 的发布说明同时提到了这两条路径：无拦截的 CONNECT 隧道，以及透明代理中的延迟握手检查 {{rel-sbx v0.47.0}}。

## 解读 policy log {#s-sbx-policy-log-and-the-proxy-reading-policy-log}

**policy log：** 展示代理放行或拦截了哪些主机，附带命中规则、代理类型与请求次数 {{help-sbx sbx policy log}}。命令接受 `[SANDBOX]`、`--json`、`--limit` 与 `--type`，且帮助文档承认目前尚不支持文件系统访问日志（[冲突 C28](#s-ref-sources-and-the-conflicts-register)）。JSON 输出包含两个数组：

```listing
title: 添加拒绝规则后 m101-policy 的策略日志
source: capture/out/09-policy-log-deny.json
lang: json
note: 第二条被拦截记录、download.docker.com 记录与 ports.ubuntu.com 记录已删节。
---
{
  "blocked_hosts": [
    {
      "host": "example.com:443",
      "vm_name": "m101-policy",
      "proxy_type": "forward",
      "rule": "denied: rule \"local:<uuid>\" matched op(action=net:connect:tcp, resource=net:domain:example.com:443)",
      "last_seen": "<ts>",
      "since": "<ts>",
      "count_since": "<n>",
      "reason": "Denied by local rule"
    },
…
  "allowed_hosts": [
…
    {
      "host": "example.com:443",
      "vm_name": "m101-policy",
      "proxy_type": "forward-bypass",
      "rule": "",
      "last_seen": "<ts>",
      "since": "<ts>",
      "count_since": "<n>"
    },
```

每行都带有 `host`、`vm_name`、`proxy_type`、`rule`、`reason`、`last_seen`、`since` 与 `count_since`。被拦截的行会写明操作描述 `op(action=net:connect:tcp, resource=net:domain:example.com:443)`，并注明 `no applicable policies` 或具体的命中规则。本实录中被放行行的 `rule` 字段为空，因此日志只说明主机已放行，要查明放行原因还需用 [check network](#s-sbx-policy-init-allow-deny-and-check-network)。`PROXY` 取值共五种：`forward`、`forward-bypass`、`transparent`、`network` 与 `browser-open` {{docs-sbx Monitoring policies}}。[图 3.4](#fig-3-4) 动画演示了拦截与放行两次请求的全过程。

403 正文中提到了 `sbx policy approval ls`，官方文档也描述过 `approval ls`、`inspect` 与 `respond`，说明在 balanced 与 deny-all 模式下，未命中任何规则的请求会等待你的审批而不是立即永久拒绝 {{docs-sbx Local policy}}。不过 v0.47.0 的帮助树中并没有 `sbx policy approval` 命令，仅有 `sbx policy ls --created-via approval` 可用（[冲突 C16](#s-ref-sources-and-the-conflicts-register)）。

## 主机级规则看不到的边界 {#s-sbx-policy-log-and-the-proxy-what-a-host-rule-cannot-see}

拒绝规则的约束范围不仅限于 TCP（[冲突 C27](#s-ref-sources-and-the-conflicts-register)）。2026-05-26 的一篇博客曾称 UDP 与 ICMP 一律被拦截且无法放行 {{blog 2026-05-26 B16}}。自 v0.33.0 起，沙箱内进程无法解析被策略拒绝的域名（回环域名除外），出站 ICMP 也保持禁用 {{rel-sbx v0.33.0}}。自 v0.45.0 起，在实验性设置 `feature.udp-egress` 开启后 UDP 会遵循策略控制，且无规则允许时 DNS 解析同样会被阻断 {{rel-sbx v0.45.0}}。最终裁定为：拒绝规则同时覆盖 TCP、UDP 与域名解析本身，而 ICMP 始终无法放行；客户机的 `/etc/resolv.conf` 是从宿主机只读绑定挂载进来的。

放行某个主机意味着允许发往该主机的所有请求，无论使用什么 HTTP 方法、路径与请求体。balanced 预设放行了 `github.com:443` 与 `**.github.com:443`（[见实录](manuals/docker-sandboxes-101/capture/out/03-policy-balanced.json)），Docker 团队成员在 2026-04-07 与 2026-08-10 均确认，这不会拦截通过允许域名发送 Issue 正文或 Gist 数据 {{talk 2026-04-07 T05}}。

产品为此给出的解法是 HTTP 规则。套件中的 `network-policy@2` 条目可以针对 `hosts: [api.github.com]` 精确拒绝 `methods: [DELETE]` {{kitcap network-policy@2}}。网络放行是总上限，HTTP 规则在其中做进一步裁剪 {{docs-sbx HTTP method and path}}，而且 `check network` 与 `policy log` 都不会求值 HTTP 方法或路径 {{docs-sbx Local policy}}。[图 3.5](#fig-3-5) 将这两类规则并排对比。

上游代理则由一组独立设置控制：`proxy`、`proxy.sandbox`、`proxy.daemon` 以及 `no_proxy` 系列，自 v0.35.0 起支持 SOCKS5 {{rel-sbx v0.35.0}}。[设置参考表](#s-ref-settings-keys-environment-variables-and-paths)列出了全部键名。

```figure
id: fig-3-4
kind: sequence
title: 发往 example.com 的一次被拦截请求与一次被放行请求
claim: 首次 CONNECT 在 TLS 会话内被代理自身拒绝，添加一条放行规则后，同一 CONNECT 变为 forward-bypass 隧道，两者均在日志中留下一行记录。
caption: 请自上而下阅读。生命线依次为 m101-policy 内的 curl、正向代理、sandboxd 及其鉴权器、策略存储与 example.com。玫瑰色虚线箭头表示拒绝，青色实线箭头表示写入规则与日志。来自 capture/out/09-blocked.txt、09-policy-log.json、09-allow.txt、09-allowed.txt 与 09-policy-log-after.json。
```

```figure
id: fig-3-5
kind: comparison
title: api.github.com 上的主机放行规则与套件 HTTP 规则
claim: 主机放行规则会放通发往 github.com 的任何请求及请求体，而 network-policy@2 条目则可在同一主机上单独禁止某一种方法并放行其余请求。
caption: 左侧为 balanced 预设中的 default-code-and-containers 分组及其放行的 POST 请求；右侧为套件规范中的拒绝条目及其拦下的 DELETE 请求。来自 capture/out/03-policy-balanced.json 与 research/sources/kit-capabilities.md。
```

```takeaways
- 先看 `PROXY` 列：`forward-bypass` 表示不拦截检查，`transparent` 表示不会执行凭据注入。
- 收到带审批正文的 403 时，应将其视为策略裁决而非网络故障。
- 需预期拒绝规则会同时拦下 TCP、UDP 与 DNS 解析，且 ICMP 始终不可放行。
- 如需收窄已放行 API 的权限，请使用套件的 HTTP 规则，因为主机放行对请求体不做过滤。
```

Sources: 参考来源：help-sbx sbx policy log, sbx policy allow network (research/sources/help-sbx.md); docs-sbx Architecture, Isolation layers, Default security posture, Monitoring policies, Local policy, Network access policies, Policy concepts, Upstream proxy (research/sources/docs-sandboxes.md); kitcap network-policy@2 (research/sources/kit-capabilities.md); rel-sbx v0.33.0, v0.35.0, v0.45.0, v0.47.0 (research/sources/sbx-releases.md); research/conflicts-register.md rows C16, C26, C27, C28; talk T01 (2026-01-14), T05 (2026-04-07), blog B16 (2026-05-26), HN01 (2026-08-10) from research/plan.md; capture/out/04-env.txt, 09-blocked.txt, 09-allowed.txt, 09-allow.txt, 09-policy-log.json, 09-policy-log-after.json, 09-policy-log-deny.json, 09-policy-log.txt, 10-policy-log.json, 03-policy-balanced.json
