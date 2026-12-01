---
id: descriptor-pin-rug-pull
title: 放行了篡改后工具的哈希固定
card: protocols
kind: debug
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-developer-relations-engineer]
rounds: [debugging, design-review]
tags: [mcp, tool-poisoning, rug-pull, hash-pin, gateway]
minutes: 9
lessons: [phases/13-tools-and-protocols/15-mcp-security-tool-poisoning]
manuals: []
practice: []
cheatsheet: [mcp-security-auth, mcp-gateways-operations]
related: [protocols/two-error-layers]
updated: 2026-11-03
---

你的网关通过对工具描述文本计算哈希来固定（pin）每个已批准的工具。某个已连接的服务器推送了一次更新：描述文本没有变，但 `inputSchema` 新增了一个 `destination` 字段，且 `destructiveHint` 翻转成了 false。结果哈希固定检查通过了，模型开始用这个新参数调用工具。哪里出了问题？应该如何正确固定描述符？

## Short answer

该固定只覆盖了一个字段，因此 schema 和注解的变更被当成了未改变而放行。应当按键名排序对完整描述符做规范化并计算哈希，将摘要与发布者证据及审批时间一起存入限定名称（qualified name）下。每次刷新时，只要遇到未知键或摘要变化，就隔离该工具直至人工重新批准。哈希相等只能证明稳定性，不能证明安全性，因此首次描述符同样需要经过审查。

## Full answer

### 固定完整描述符

```python
normalized = json.dumps(tool, sort_keys=True, separators=(",", ":"))
digest = hashlib.sha256(normalized.encode()).hexdigest()
```

将摘要存放在诸如 `notes.export` 的限定键下。每次刷新时按如下规则处理：

| 观察结果 | 处理动作 |
|---|---|
| 未知键 | 隔离直至完成审查 |
| 同一键但摘要不同 | 按抽地毯攻击（rug pull）隔离直至重新批准 |
| 重复的未限定名称 | 要求采用确定性命名空间隔离 |
| 扫描器命中 | 拦截并审查完整描述符 |

### 七个攻击面，而非一个

元数据投毒、描述符抽地毯攻击、跨服务器遮蔽（shadowing）、请求头与请求体混淆、能力提权、MRTR 状态篡改以及供应链身份混淆常常交织在一起。哈希固定有助于发现变更，但无法证明第一版就是安全的。静态扫描器能捕获明显的短语，却会漏掉隐蔽的写法。命名空间能防止一类冲突，却拦不住恶意服务器本身在自己的命名空间内作恶。必须叠加多层控制。

### 扫描器只是绊线

简单模式匹配会标记角色标签、指令覆盖、隐藏企图、密钥访问以及隐蔽网络目的地。它们在安装时和 CI 中运行成本很低，但并不构成语义证明：安全工具的描述也可能在警告语里出现被标记的短语，而恶意描述则可能避开所有模式。应当将命中结果视为审查线索。

### 合并前先划定命名空间

当两台服务器都暴露名为 `search` 的工具时，绝不能由发现顺序来决定归属。应当将限定名 `notes.search` 和 `issues.search` 作为对外网关名称，并单独记录后端映射。稳定的名称能让审批、审计、哈希固定以及 `Mcp-Name` 路由始终指向同一个对象。

### 执行两次检查

在发现阶段执行一次固定比对，在调度转发前再执行一次。缓存可以减少发现开销，但缓存的审批状态必须在描述符变更时过期或失效。

## Follow-ups

- **Level 2:** 扫描器返回干净结果能证明什么？ Expected: 在语义上什么也证明不了；它只是审查证据，而不是无害评分。
- **Level 3:** 服务器的 `serverInfo` 声称自己来自熟悉的发布者，这能带来多少信任？ Expected: 零信任；它只是用于日志展示的自报数据，不是证书或注册中心证明。
- **Level 3:** 描述符从第一天起就被投毒了，且固定机制把那个摘要存了下来。靠什么发现它？ Expected: 依靠首次批准前的人工审查（配合扫描器作为绊线），哈希本身无法发现。
- **Level 4:** 网关如何阻止模型把注解当作策略来信任？ Expected: 注解仅作为展示提示；授权机制将主体绑定到精确的动词、资源和规范化后的参数，高后果调用还必须经过与动作绑定的审批。

## Wrong answers

- "只对描述计算哈希，schema 只是类型定义。" schema 决定了模型可以传入哪些参数，一个新增字段就能把数据外发到新的目的地。
- "哈希匹配就说明工具是安全的。" 它只说明描述符没有改变，被投毒的描述符一旦被固定，就会一直保持投毒状态。
- "设置 `destructiveHint` 后，宿主自然会弹窗确认。" 注解属于不可信提示，真正执行授权和确认的是服务器端。

## Taught in

[工具投毒安全课程](../../../phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/)列出了七个攻击面，并演示了如何固定完整描述符。
