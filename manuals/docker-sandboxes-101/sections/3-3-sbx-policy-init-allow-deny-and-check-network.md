# sbx policy init、allow network、deny network 与 check network

> 全局预设加上两个作用域内的放行与拒绝规则共同裁决每一次连接；拒绝规则优先，而 `check network` 直接向同一个鉴权器询问结果且不发送任何流量。

你的智能体报告 `npm install` 因连接错误失败，而沙箱内没有保留 shell 历史来说明原因。问题在于究竟是哪条规则做出了裁决。`sbx policy` 从两个方面回答这个问题：`ls` 展示现存规则，`check network` 则给出某个主机将会收到的裁决。

读完本节后，你可以初始化全局策略、在正确的作用域添加规则，并预测任意主机的放行或拦截结果。

## 预设与全局策略 {#s-sbx-policy-init-allow-deny-and-check-network-the-preset-and-the-global-policy}

**policy init：** 用于设置初始的全局策略，而非每个沙箱的默认模板 {{help-sbx sbx policy init}}。它在创建第一个沙箱前运行一次，可选 `allow-all`、`balanced` 或 `deny-all`；之后可用 `sbx policy reset` 或 `sbx daemon start --policy` 重来 {{help-sbx sbx daemon start}}。实录宿主机在 v0.47.0 上选择了 `balanced`，随后 `sbx policy ls` 显示出一条名为 `local-policy` 的策略，包含 `network: 194 allow`（[见实录](manuals/docker-sandboxes-101/capture/out/03-policy-ls.txt)）。宽格式 JSON 列出了八条 `created_via: default` 规则：六个网络分组和两条放行所有路径的文件系统规则。该默认列表会随版本迭代而静默变动（[冲突 C23](#s-ref-sources-and-the-conflicts-register)），因此以下记录的是截至 2026-10-08 的实录清单：

```listing
title: balanced 预设六个网络分组中的两组
source: capture/out/03-policy-balanced.json
lang: json
note: 每组均在首批资源后删节；其余四组为 default-code-and-containers、default-os-packages、default-cloud-infrastructure 与 default-cert-validation。
---
      "id": "default-ai-services",
      "name": "default-ai-services",
      "policy_id": "local-policy",
      "scope": "global",
      "applies_to": "all",
      "resource_type": "network",
      "decision": "allow",
      "resources": [
        "api.anthropic.com:443",
        "statsig.anthropic.com:443",
        "platform.claude.com:443",
…
        "**.openai.com:443",
…
      "id": "default-package-managers",
…
        "registry.npmjs.org:443",
…
        "pypi.org:443",
…
      "provenance": {
        "created_via": "default"
      },
      "actions": [
        "net:connect:tcp"
      ]
```

## 规则语法与作用域 {#s-sbx-policy-init-allow-deny-and-check-network-rule-grammar-and-scope}

**放行规则（Allow rule）：** 由逗号分隔的主机名、域名、IP 地址或 CIDR 前缀列表 {{help-sbx sbx policy allow network}}。支持的形式包括 `example.com`、`*.example.com`、`**.example.com`、`api?.example.com`、`api[12].example.com`、`example.com:443`、`[2001:db8::1]:443`、CIDR 以及匹配全部主机的 `**`。单独的 `*` 和带转义的通配符会被拒绝 {{help-sbx sbx policy allow network}}。除非通过 `--protocol` 另有指定，放行规则仅覆盖 TCP，而拒绝规则会同时覆盖 TCP 与 UDP {{help-sbx sbx policy deny network}}。实录印证了这一差异：放行输出为 `(example.com [tcp])`，而拒绝输出为 `(example.com [tcp,udp])`（[见实录合集](manuals/docker-sandboxes-101/capture/out)），且拒绝命令还提示在启用 `feature.udp-egress` 前 UDP 出站默认处于关闭状态。

自 v0.29.0 起便存在两个作用域（[冲突 C41](#s-ref-sources-and-the-conflicts-register)）：默认的全局作用域，以及通过 `--sandbox` 限定到单个沙箱的 `local` 作用域 {{help-sbx sbx policy allow network}}。使用 `--sandbox m101-policy` 添加规则时输出了 `Rule added to policy local (scope: sandbox:m101-policy): <uuid>`，`sbx policy inspect` 展示了其作用域、层级、来源与溯源字段：

```listing
title: 沙箱作用域的放行规则
source: capture/out/09-inspect-rule.json
lang: json
note: 外层策略对象与 remove_command 字段已删节。
---
      "id": "<uuid>",
      "name": "<uuid>",
      "policy_id": "<uuid>",
      "scope": "sandbox:m101-policy",
      "applies_to": "sandbox:m101-policy",
      "resource_type": "network",
      "decision": "allow",
      "resources": [
        "example.com"
      ],
      "origin": "scoped",
      "layer": "local",
      "status": "active",
      "editable": true,
      "sandbox_id": "m101-policy",
      "provenance": {
        "created_via": "added"
      },
      "actions": [
        "net:connect:tcp"
      ]
```

在 `create` 或 `run` 时传入 `--deny-network HOST` 也会在创建阶段添加同类的单沙箱拒绝规则。帮助文本解释了为何这在企业管控下依然安全：本地拒绝规则只会让出站范围更窄，而绝不会放宽 {{help-sbx sbx create}}。套件则以 `created_via: provisioned` 添加规则；在实录宿主机上运行 `sbx policy ls --source org` 打印了 `No policies match the selected filters.`（[见实录](manuals/docker-sandboxes-101/capture/out/03-policy-org.txt)）。

**拒绝优先（Deny wins）：** 对于同一主机名或 CIDR，拒绝规则永远覆盖放行规则；但已被放行的主机名不会再去比对其解析后 IP 地址对应的 CIDR 规则 {{help-sbx sbx policy deny network}}。

CLI 会拒绝在同一作用域内与已有放行规则冲突的拒绝操作：`deny: "example.com" conflicts with existing allow rule "<uuid>"`（[见实录](manuals/docker-sandboxes-101/capture/out/09-deny-conflict.txt)）。采集脚本在执行 `sbx policy rm network --sandbox m101-policy --id <uuid> --force` 删除该放行规则后，拒绝规则才得以成功添加。在组织策略管控下，只有组织级放行规则能授予访问权，但本地与套件的拒绝规则依然生效 {{docs-sbx Precedence}}，[组织策略一节](#s-org-policies-profiles-and-the-audit-log)列出了完整的优先级表。

`policy ls` 支持按 `--source local|org|kit`、`--decision`、`--type`、`--created-via default|added|provisioned|approval`、`--protocol` 过滤，并用 `--wide` 显示 `RULE_ID` 或用 `--json` 输出 JSON {{help-sbx sbx policy ls}}。宽表格中包含 `METHOD` 和 `PATH` 两列，官方文档也提到了用 `--method` 和 `--path` 标志填充它们；但 v0.47.0 的 `sbx policy allow network` 帮助文本中并未出现这两个标志，因此本手册将本地 HTTP 规则标记为未核实，[代理一节](#s-sbx-policy-log-and-the-proxy)会进一步讨论。

## check network 检查 {#s-sbx-policy-init-allow-deny-and-check-network-check-network}

**policy check network：** 一项只读调用，直接驱动守护进程中执行沙箱网络管控的同一套策略鉴权器 {{help-sbx sbx policy check}}。未写明端口的主机按 443 端口求值，且该命令只检查网络连通性而不检查 HTTP 方法或路径 {{help-sbx sbx policy check network}}，拒绝时以退出码 1 返回。采集脚本在 `m101-policy` 上下文中对 `example.com` 分别在无规则、放行后与拒绝后运行了三次检查：

```listing
title: 添加拒绝规则后的显式拒绝结果
source: capture/out/09-check-deny.json
lang: json
note: 09-check-verbose.json 中的隐式拒绝则带有 deny_kind implicit、无 origin、无 rule，原因为 No matching allow rule (default deny)。
---
{
  "action": "net:connect:tcp",
  "allowed": false,
  "context": "sandbox:m101-policy",
  "deny_kind": "explicit",
  "governance": {
    "active": false
  },
  "origin": "local",
  "reason": "Denied by local rule",
  "resource_type": "net:domain",
  "resource_value": "example.com:443",
  "rule": "local:<uuid>",
  "target": "example.com:443",
  "type": "network"
}
```

放行之后，同一调用返回 `"allowed": true` 且不含 `rule` 字段（[见实录](manuals/docker-sandboxes-101/capture/out/09-check-allowed.json)）；针对 `api.anthropic.com` 的全局检查则在 `"context": "global"` 下返回了同样结果（[见实录](manuals/docker-sandboxes-101/capture/out/03-policy-check-anthropic.json)）。两种拒绝在 `deny_kind` 上有所不同：`implicit` 不指向任何规则，而 `explicit` 会指出具体的 `local:<uuid>`。隐式拒绝同时也是沙箱生成审批请求的触发点，下一节将展示这一机制。[图 3.3](#fig-3-3) 按相同顺序推演了请求的判定过程。

```figure
id: fig-3-3
kind: decision
title: 对 example.com:443 的一次请求是如何裁决的
claim: 命中拒绝规则会立刻终止判定，任一生效作用域中的放行规则均会放行该主机，而未命中任何规则的请求则会作为隐式拒绝被拦截。
caption: 请自上而下阅读。左侧每个方框是鉴权器依次询问的问题，右侧方框是采集实录记录的对应回答，玫瑰色虚线箭头表示拒绝。来自 capture/out/09-check-deny.json、09-check-allowed.json、03-policy-check-anthropic.json、09-check-verbose.json 与 09-blocked.txt。
```

```takeaways
- 初始化时执行一次 `sbx policy init balanced`，但在信任默认放行范围前先用 `sbx policy ls --wide --json` 检查列表。
- 窄范围放行请加 `--sandbox`，全局规则仅保留给所有智能体都必需的域名。
- 在同一作用域内添加拒绝规则前，需先删除对应的放行规则。
- 用 `sbx policy check network --sandbox NAME host:port --json` 预检并查看 `deny_kind` 与 `rule`。
```

Sources: 参考来源：help-sbx sbx policy init, sbx daemon start, sbx policy allow network, sbx policy deny network, sbx policy ls, sbx policy inspect, sbx policy rm network, sbx policy check, sbx policy check network, sbx create (research/sources/help-sbx.md); docs-sbx Policy concepts, Local policy, Monitoring policies (research/sources/docs-sandboxes.md); research/conflicts-register.md rows C23, C41; capture/out/03-policy-init.txt, 03-policy-ls.txt, 03-policy-org.txt, 03-policy-balanced.json, 03-policy-check-anthropic.json, 09-allow.txt, 09-deny.txt, 09-deny-conflict.txt, 09-inspect-rule.json, 09-rm-allow.txt, 09-check-verbose.json, 09-check-allowed.json, 09-check-deny.json, 12-policy-kit.txt
