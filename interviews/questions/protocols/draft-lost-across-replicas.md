---
id: draft-lost-across-replicas
title: 在第二个副本上消失的草稿
card: protocols
kind: debug
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [mcp, stateless, replicas, state-handle, load-balancer]
minutes: 10
lessons: [phases/13-tools-and-protocols/09-mcp-transports, phases/19-capstone-projects/13-mcp-server-with-registry]
manuals: []
practice: []
cheatsheet: [mcp-server-build]
related: [protocols/post-only-streamable-http, protocols/stateless-request-metadata]
updated: 2026-11-03
---

一个文档 MCP 服务器以两个副本运行在负载均衡器后面。它的 `draft_create` 工具把新建的草稿保存在进程内的字典里，并返回 `{"ok": true}`。紧接着的 `draft_append` 调用有一半左右的概率报错「no draft」，而运维人员开启粘性路由（sticky routing）后故障就停止了。请解释失败原因、说明为什么运维的修法是错的，并重新设计这两个工具。

## Short answer

第一次调用只在其中一个副本的内存里创建了草稿，却没有返回任何标识名称，因为该设计错误地假设连接本身就能标识草稿。第二次调用是一个全新的 POST 请求，可能落到另一个副本上；那个副本虽然持有合法的协议元数据，却无从加载这份草稿。粘性路由只是掩盖了缺陷，一旦发生重启、滚动发布或故障转移，下一次请求落位变化就会再次暴露问题。正确做法是由 `draft_create` 返回服务器签发的不透明句柄，将草稿存入共享持久化存储，并让 `draft_append` 把该句柄作为普通参数传入。

## Full answer

### 机制层面的失效过程

1. 请求 A 到达副本一，并在该进程内部创建了一份额外草稿。
2. 响应没有返回任何草稿句柄。
3. 请求 B 是一个新的 POST，到达了副本二。
4. 副本二既无法命名也无法加载这份草稿，于是调用失败，或者读到错误的本地对象。
5. 粘性路由暂时掩盖了症状，直到下次请求被调度到其他副本。

之所以有一半的追加操作失败，是因为有一半的请求落在了另一个副本上。当前协议修订中没有任何机制把两次请求绑定在一起：协议没有 `Mcp-Session-Id`，每次请求都必须能够独立解释。

### 正确的边界划分

协议上下文保留在每次请求之中。持久化应用状态则存放在共享存储中，并由服务器铸造一个句柄返回给客户端。后续调用携带该句柄，任意副本都能加载同一条记录，同时授权机制将该记录绑定到已认证的主体和租户。副本内存可以缓存该记录，但绝不能成为保证正确性所需的唯一副本。

### 重新设计的一对工具

- `draft_create` 从共享存储返回 `{"draftId": "<unguessable>"}`，该草稿绑定到主体并带有过期时间。
- `draft_append` 将 `draftId` 作为显式参数接收，每次调用都对该草稿执行主体鉴权，并在追加时落实并发控制与幂等性。

### 按生命周期选择机制

| 生命周期 | 机制 |
|---|---|
| 单次调用 | 请求局部变量 |
| 短暂的 MRTR 延续 | 由客户端回传、受完整性保护的 `requestState` |
| 草稿或持久化任务 | 显式句柄配合共享持久化、过期时间、并发控制与幂等性 |

上述任何一种都不是 MCP 协议会话。

### 验证方法

在单个负载均衡器后面部署两个无状态副本，发送至少 `100` 个并发请求。让连续调用交替路由到不同副本，证明正确性完全不依赖会话亲和性。凡是工作流需要持久化的地方，都用显式句柄替代隐藏的进程内存。

## Follow-ups

- **Level 3:** 副本本地内存在哪里依然可以使用？ Expected: 可以作为已存储记录的缓存，但绝不能作为保障正确性所依赖的唯一副本。
- **Level 3:** 如何测试修复确实有效？ Expected: 让连续调用交替打到不同副本并运行大量并发请求；每一次追加都必须在没有亲和性的前提下找到自己的草稿。
- **Level 4:** 除了随机性之外，句柄还需要具备什么属性？ Expected: 绑定到已认证的主体和租户、具备过期时间、每次使用时做授权校验，以及针对追加操作的并发与幂等规则。
- **Level 4:** 为什么不把草稿直接放进 `requestState`，省去共享存储？ Expected: `requestState` 适用于短暂的输入请求延续；持久化草稿需要共享持久层，而客户端回传的值不能充当存储。

## Wrong answers

- "粘性路由已经修好了问题，直接上线即可。" 会话亲和性在重启、滚动发布、重新调度或故障转移时都会失效，正确性绝不能依赖具体由哪个副本响应。
- "在两个进程之间同步复制那个字典。" 这相当于用存储来藏匿被移除的会话协议上下文；正确修法是提供客户端可指明的显式句柄与共享存储。
- "用 `Mcp-Session-Id` 去定位草稿。" 当前协议修订完全忽略该请求头，也绝不会签发它。

## Taught in

[MCP 传输课程](../../../phases/13-tools-and-protocols/09-mcp-transports/)逐步追踪了隐藏副本状态的故障过程，而[MCP 服务器与注册表实战课](../../../phases/19-capstone-projects/13-mcp-server-with-registry/)要求在无亲和性条件下运行两个副本。
