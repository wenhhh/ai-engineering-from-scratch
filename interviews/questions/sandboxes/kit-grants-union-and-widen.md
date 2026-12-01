---
id: kit-grants-union-and-widen
title: 两个 mixin、同一主机与必须叫停的升级
card: sandboxes
kind: design
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [sandbox, kit, capabilities, network-policy, supply-chain]
minutes: 10
lessons: []
manuals: [docker-sandboxes-101#s-com-docker-sandbox-capabilities, docker-sandboxes-101#s-syntax-docker-sandbox-kit-3-and-kit-yaml, docker-sandboxes-101#s-sbx-kit-pack-push-sign-and-verify]
practice: []
cheatsheet: [docker-sandboxes, sandbox-policy]
related: [sandboxes/deny-wins-and-the-two-scopes, protocols/descriptor-pin-rug-pull]
updated: 2026-11-03
---

你的组合包含一个主工作负载（workload）和两个混入组件（mixin）。Mixin A 无条件放行了 `api.example.com`，Mixin B 仅放行 `api.example.com` 的 `methods: [GET]` 并显式拒绝 `DELETE`。下周 Mixin A 发布了新版本，删掉了一条拒绝规则并新增了一项 `credential@1`。请推演合并后的授权集合、说明哪些升级会静默生效，并设计审核流程。

## Short answer

同一阶段内所有放行条目取并集、所有拒绝条目取并集，最终结果中拒绝优先于放行。因此 A 的无界主机放行会吞并 B 的有界 `GET` 放行（无界授权与有界授权的并集仍是无界授权），但 B 的 `DELETE` 拒绝规则仍然保留并胜出。所有授权都会规约成一份标准化权限集合并记入消费方的锁文件：若候选版本的权限集是已锁定集合的子集则静默应用；任何权限扩张都会拦截等待审批，而删除一条拒绝规则和新增凭据都在扩张清单内，因此 A 的新版会被两次叫停。

## Full answer

### 什么是能力声明（Capability）

工具包（Kit）自己不能给自己授权。`capabilities` 下的每一项都是带类型和版本号的请求（`<namespace>/<name>@<version>`），由宿主机裁决批准、拒绝或弹窗询问。规范中定义的类型在解码 `config` 时采用严格模式，遇到未知键名直接报错，这是出于安全策略考量：如果解析器默默忽略了一个拼写错误的键，就等于一条策略在毫无告警的情况下凭空消失。不过未定义过的能力类型本身是允许的：标记为必需（required）的未知类型会令解析失败，可选（optional）的则被跳过并记入记录。

### `network-policy@2` 与 `credential@1`

`network-policy@2` 条目可以是纯主机字符串（授予该主机任意协议连接权限），也可以是包含 `hosts`、`methods` 和 `paths` 的对象（仅授予对应的 HTTP 请求）。拒绝条目列出要封锁的目标，运行时对被拒请求返回 HTTP `403`。`credential@1` 条目只声明 `service` 和 `phase` 而绝不包含密钥存放位置，且每个 `inject` 域名都必须出现在同阶段的放行列表里。

### 组合解析结果

一个组合中只能有一个 `workload`，如果两个工具包声明了相同的标准化名称则解析失败。在 `sbx` 内部，工具包授予的规则会以 `created_via: provisioned` 且 `editable: false` 的形态出现（可通过 `--source kit` 查看），`check network` 对此会返回 `allowed: true`。

### 升级判定与锁文件

触发“权限扩张”的清单非常明确：新增放行条目、移除拒绝条目、新增凭据/路径/端口，以及将只读技能目录改为可写。之所以移除拒绝也算扩张，是因为当初正是那条拒绝规则让整份授权显得可以接受。`optional` 字段不改变权限集合。有六种类型完全不计入权限集合：`resources@1`、`lifecycle@1`、`agent-context@1`、`agent-sessions@1`、`sbx@1` 和 `long-running@1`。

### 审核流程设计

1. 构建工具包时必须选用 `docker-container` 构建器，因为默认驱动会丢弃描述符注解，缺少注解的镜像在任何消费方眼里都不是合法工具包。
2. 按摘要（digest）钉死每个工具包并存储其标准化权限集；每次候选版本到来时先做集合 Diff。
3. 强制签名校验：必须先配置 `kit.trustedSigners` 再开启 `kit.requireSignature`，否则只有厂商自己的签名身份能通过。
4. 让 Diff 决定放行与否：子集静默应用，任何扩张都开单拦截并点名具体条目，其中删除拒绝条目也按扩张拦截。

## Follow-ups

- **Level 3:** 为什么严格解码器要把未知键名当作错误而不是警告？ Expected: 被静默忽略的键意味着一条安全策略在无人知晓的情况下悄然失效。
- **Level 3:** 你希望 B 的仅允许 `GET` 授权真正生效，该改哪里？ Expected: 去掉 A 的无界放行，或者在 B 中为其余 HTTP 方法补齐拒绝规则，因为拒绝会胜出而有界放行会被无界放行吞掉。
- **Level 4:** 哪几类能力在版本升级时永远不会触发审批，为什么这样设计是安全的？ Expected: `resources@1`、`lifecycle@1`、`agent-context@1`、`agent-sessions@1`、`sbx@1` 和 `long-running@1` 这六类资源约束与启动配置类型，因为它们不向宿主机申请任何额外权限。
- **Level 4:** 发布的工具包在多平台索引上看不到描述符注解，发生了什么？消费方怎么处理？ Expected: 默认构建器把注解丢掉了；找不到索引注解的消费方会回退读取平台 manifest，若各处均无注解则判定它不是工具包。

## Wrong answers

- "多个工具包重叠时，最收窄的那个授权胜出。" 放行规则是取并集，无界条目会直接吞没收窄条目，唯有拒绝条目才能起到收窄作用。
- "加上 `optional: true` 就能安全地新增一项能力。" 它只影响找不到能力类型时解析是否报错，并不改变最终的权限集合。
- "每次版本号升级都必须人工审批。" 只要新版本的标准化权限集合仍留在锁定的旧集合之内就可静默应用，锁文件正是让升级既低成本又安全的关键。

## Taught in

手册中的 [能力声明章节](../../../manuals/docker-sandboxes-101/sections/4-2-com-docker-sandbox-capabilities.md) 给出了并集、拒绝与扩张清单，[描述符章节](../../../manuals/docker-sandboxes-101/sections/4-1-syntax-docker-sandbox-kit-3-and-kit-yaml.md) 展示了严格解码与注解丢失问题，[签名章节](../../../manuals/docker-sandboxes-101/sections/4-3-sbx-kit-pack-push-sign-and-verify.md) 说明了签名校验配置。
