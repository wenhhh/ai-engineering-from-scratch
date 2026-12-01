# `com.docker.sandbox/*` 能力声明

> 套件不能自行授予任何权限：每项能力都带有强类型与版本号，解析器会将一个工作负载与所有混入求并集，更新时任何权限放宽都必须停下来请求审批。

同事发布的 `gh` 混入套件会带着你的令牌访问 `api.github.com`。你想确切知道它能用这枚令牌发出哪些请求，以及升级到第 2 版时会发生什么变化——这两个答案都写在它的 `capabilities` 列表里。

读完本节后，你可以读懂能力列表、推算出合并后的授权集合，并判断哪些更新会停下来弹出审批确认。

## 带类型与版本的能力请求 {#s-com-docker-sandbox-capabilities-typed-versioned-requests}

**能力（Capability）：** 套件 `capabilities` 列表中一条带类型的请求，声明套件自身需要但无法自给的能力 {{kitspec §7}}。宿主机逐条裁决：准予、拒绝或提示确认。

每个条目都包含形如 `<namespace>/<name>@<version>` 的 `type`、可选的显示字段 `name` 以及 `optional` 标志 {{kitspec §7}}。对于规范已定义的类型，其 `config` 采用严格解码，出现任何未知键都会直接报错 {{kitspec §7}}。版本号直接标识配置 Schema，因此 `network-policy@1` 与 `@2` 并存，描述符需明确指定其一 {{kitspec §7.1}}。描述全局策略的类型在列表中只出现一次 {{kitspec §7.1}}，而按实例建模的类型则按所请求的资源逐条重复，例如按服务与阶段分别声明的 `credential@1`。

规范刻意允许未知类型，以便格式平滑演进 {{kitspec §7.3}}：若未知类型为必需项则解析失败；若标记为 optional 则跳过并予以记录。

## 版本钉住时的十九种能力类型 {#s-com-docker-sandbox-capabilities-the-nineteen-types-at-the-pin}

| 类型 | 形态 | 请求内容 |
|---|---|---|
| `network-policy@1` | 单例 | 按阶段声明沙箱可访问的主机 |
| `network-policy@2` | 单例，与 `@1` 互斥 | 主机外加 HTTP 方法与路径 |
| `credential@1` | 按服务与阶段 | 工作负载需要认证的一个外部服务 |
| `ssh-agent@1` | 按阶段 | 允许转发的 SSH 代理执行哪些签名 |
| `volume@1` | 按路径 | 持久化存储或 tmpfs 存储 |
| `host-mount@1` | 按路径 | 宿主机目录，与 `volume@1` 共用存储键空间 |
| `port@1` | 按容器端口与传输协议 | 需要发布的端口 |
| `usb-device@1` | 实例 | USB 设备匹配规则 |
| `resources@1` | 单例 | CPU、内存与 GPU 上限（属于约束而非授权） |
| `privileged@1` | 单例，无配置 | 特权容器权限 |
| `long-running@1` | 单例，无配置 | 无会话接入时仍保持运行 |
| `lifecycle@1` | 单例 | 安装钩子、启动钩子、文件与交互式参数 |
| `agent-context@1` | 单例 | 供智能体读取的指令文件 |
| `agent-sessions@1` | 单例 | 无头模式提示词与恢复动词 |
| `agent-skills@1` | 按路径 | 智能体读取技能的目录位置 |
| `agent-skill@1` | 按生效名称 | 单个随附技能包 |
| `git-identity@1` | 单例，无配置 | 运行时的 git 用户名与邮箱 |
| `kit-registry@1` | 单例，无配置 | 访问运行时自带套件仓库以供构建推送与拉取 |
| `sbx@1` | 单例，无配置 | 按镜像声明的身份以特定方式启动工作负载 |

上表取自 `v3.0.0-m.8` 标签对应的 `kitspec §7.2`。主分支上新增了第二十种能力 `com.docker.sandbox/agent-interactive-sessions@1`（单例） {{kitspec-main §7.2}}，但在本手册钉住的版本时尚未发布。sbx 本身在钉住版本最新落地的能力是 `com.docker.sandbox/long-running@1`，允许本地沙箱在所有会话断开后继续运行 {{rel-sbx v0.47.0}}。

## network-policy@2 与 credential@1 {#s-com-docker-sandbox-capabilities-network-policy-2-and-credential-1}

`network-policy@2` 条目可以是一个纯主机字符串，也可以是包含 `hosts`、`methods` 与 `paths` 的对象 {{kitcap network-policy@2}}。纯主机字符串放行该主机上的任意协议连接（与 `@1` 相同）；带有 `methods` 或 `paths` 的条目则是受限授权，仅放行匹配指定 HTTP 方法与路径的请求。拒绝条目列出需拦截的目标，且拒绝规则优先 {{kitcap network-policy@2}}；被拒绝的请求会收到明确状态码，规范要求运行时必须返回 HTTP `403` {{kitcap network-policy@2}}。执行该拦截的正是[策略日志与代理一节](#s-sbx-policy-log-and-the-proxy)介绍的宿主机代理。

`credential@1` 条目声明 `service` 与 `phase`，而绝不指定密钥存放在何处 {{kitcap credential@1}}。配合 `apiKey.proxyManaged` 时，真实密钥始终留在宿主机 {{kitcap credential@1}}，且每个 `inject` 域名都必须出现在同一阶段的放行列表中 {{kitcap credential@1}}。实际应答该声明的凭据绑定正保存在[密钥一节](#s-sbx-secret-set-import-and-set-custom)所讲的密钥存储中。

## 解析与合并后的授权集合 {#s-com-docker-sandbox-capabilities-resolution-and-the-merged-set}

运行时在每次组合中必须有且仅有一个 `workload` 套件 {{kitspec §5.3}}。如果两个套件提供了相同的归一化名称，解析必须报错失败 {{kitspec §5.3}}，因此同时加载 `claude` 与 `claude-mixin` 会被拒绝。在整个集合中，同一阶段的 allow 条目取并集，同一阶段的 deny 条目也取并集，并在最终结果上遵循拒绝优先 {{kitcap network-policy@2}}。若某个套件无条件放行了一台主机，另一套件针对该主机的受限条目会被直接丢弃，因为两者的并集等价于无限制放行 {{kitspec §9.5}}。[图 4.2](#fig-4-2) 在三个套件上演示了这一合并运算。

```figure
id: fig-4-2
kind: tree
title: 三个套件如何解析合并为一套授权集合
claim: 一个工作负载与两个混入合并为一套授权集合：allow 取并集、deny 优先生效，若新版移除了一条 deny 规则则必须停下来请求审批。
caption: 请自上而下阅读。三个套件分别取自实录的 hello-kit、kitspec §2 的 gh 示例以及能力规范页面的 network-policy@2 配置示例；青色区块表示锁文件。来自 capture/fixtures/kits/hello-kit/kit.yaml、kitspec §5.3、§7.4、§9.5 及各能力文档页。
```

## 授权在 sbx 内部的形态 {#s-com-docker-sandbox-capabilities-what-a-grant-looks-like-inside-sbx}

实录宿主机运行的是 v2 混入，因此采集到的策略行来自 `permissions.network.allow` 而非 v3 条目。守护进程将其存为一条沙箱所有者无法编辑的策略规则：

```listing
title: 套件在沙箱 m101-kit 上写入的放行规则
source: capture/out/12-policy-kit.json
lang: json
note: rules 数组仅有一个元素，节选至正文提及的字段。
---
      "name": "kit:m101-kit",
…
      "scope": "sandbox:m101-kit",
…
      "resource_type": "network",
      "decision": "allow",
      "resources": [
        "example.com"
      ],
…
      "editable": false,
…
        "created_via": "provisioned",
```

随后运行 `sbx policy check network example.com --sandbox m101-kit --json` 即返回 `"allowed": true`（[见实录](manuals/docker-sandboxes-101/capture/out/12-check-kit.json)）。该规则带有 `created_via: provisioned` 标记，可由 `--source kit` 筛选出来，这正是[策略一节](#s-sbx-policy-init-allow-deny-and-check-network)区分套件规则与用户手动规则的方式。

## 更新与锁文件校验 {#s-com-docker-sandbox-capabilities-updates-and-the-lock}

每一份授权声明都会映射到一个归一化集合。负责管控更新的消费端会将该集合写入锁文件，并与每个候选新版本比对 {{kitspec §7.4}}：若新版本的集合仍完全落在已记录集合之内，即可静默升级；一旦发生任何放宽，就必须暂停并请求审批。

放宽清单有明确定义，包括新增 allow 条目、移除 deny 条目，以及新增凭据、挂载路径或端口；将只读技能路径提升为可写同样算作放宽。之所以把“移除 deny”也计入放宽，是因为原先那条拒绝规则正是当初使授权得以通过的前提之一 {{kitspec §7.4}}。`optional` 标志不改变授权集合 {{kitspec §7.4}}，而另外六种类型不计入该集合：`resources@1`、`lifecycle@1`、`agent-context@1`、`agent-sessions@1`、`sbx@1` 与 `long-running@1` {{kitspec §7.4}}。

```takeaways
- 运行套件前先通读其 `capabilities` 列表，把每一项都视为由你审批的权限请求。
- 记住跨套件的 allow 会取并集，若要防止其他套件放宽某台主机的权限，请显式写一条 `deny`。
- 凡是新增 allow、凭据、路径、端口或移除 deny 的套件更新，都必须重新审核。
```

Sources: 参考来源：kitspec §5.3, §7, §7.1, §7.2, §7.3, §7.4, §9.5 (research/sources/SPEC-v3-at-v3.0.0-m.8.md); kitspec-main §7.2 (research/sources/SPEC-v3.md, unreleased); kitcap network-policy@2, credential@1 (research/sources/kit-capabilities.md); rel-sbx v0.47.0 (research/sources/sbx-releases.md); capture/fixtures/kits/hello-kit/kit.yaml; capture/out/12-policy-kit.json, 12-policy-kit.txt, 12-check-kit.json
