---
id: retry-is-not-idempotency
title: 超时后被重复扣款两次的故障
card: protocols
kind: design
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [system-design, debugging]
tags: [mcp, idempotency, retry, cancellation, timeout, backpressure]
minutes: 12
lessons: [phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control]
manuals: []
practice: []
cheatsheet: [mcp-gateways-operations]
related: [protocols/cancel-signal-per-transport, protocols/draft-lost-across-replicas]
updated: 2026-11-03
---

在 Streamable HTTP 上，客户端调用 `charge_account`。反向代理缓冲了响应流，客户端达到超时时间后断开连接，而服务器片刻之后提交了扣款。客户端使用一个新的 JSON-RPC 请求 ID 重发调用，导致客户被扣款两次。团队提议按 JSON-RPC 请求 ID 去重。请设计正确的修复方案。

## Short answer

JSON-RPC 请求 ID 只用于关联单条消息，从不标识业务操作，因此两个 ID 在服务器眼里就是两次扣款。应当在参数中加入应用层幂等键，并让服务器在同一个原子持久化事务中保存该幂等键、参数指纹以及已提交的结果。相同幂等键配相同参数时直接返回已存结果，相同幂等键配不同参数时则予以拒绝。

## Full answer

### 靠幂等键，而不是请求 ID

```json
{
  "name": "charge_account",
  "arguments": {"account": "acct-7", "cents": 1200, "idempotencyKey": "checkout-7"}
}
```

课程演示了双 ID 场景：请求 ID 为 `41` 的扣款丢掉了响应，重试携带了 ID `42`，服务器看到的是两条完全不同的消息。没有应用层幂等键，它就无法判断两者属于同一笔结账。

### 账本边界必须是原子且持久化的

下面这个顺序是不安全的：

```text
check key
run mutation
store result
```

两个工作进程可能同时查到键不存在并同时执行变更。在副作用落地之后、结果保存之前崩溃，同样会在重试时制造模糊状态。课程采用带 `BEGIN IMMEDIATE` 的文件持久化 SQLite 账本，将键检查、业务副作用、执行计数器和结果存储打包在同一事务单元中提交，使竞争同一幂等键的两个连接只会产生一次执行。返回已存结果时务必做防御性拷贝，防止调用方的后续修改污染之后重放的结果。

本地表并不能让真实的外部支付具备原子性。生产环境需要共享持久化事务、事务性发件箱（transactional outbox），或者由上游服务商强制校验同一幂等键。进程内锁既保护不了多副本，也扛不住重启。

### 重试前先给每项变更分类

| 类别 | 示例 | 规则 |
|---|---|---|
| 安全（safe） | 确定性读取 | 理清失败边界后，使用新请求 ID 重试 |
| 条件安全（conditional） | 带持久化幂等键的变更 | 使用相同的幂等键和完全一致的参数重试 |
| 不安全（unsafe） | 没有去重机制的变更 | 不要自动重试，先对账核实 |

`idempotentHint` 和 `readOnlyHint` 都是不可信提示，真正决定安全与否的是应用契约与服务端实现。

### 顺带修好超时机制

使用两个时钟：一个可被进度通知重置的空闲超时，以及一个从请求开始起算、任何事件都不可重置的最大超时。在课程示例中，发生在 `400`、`800` 和 `1200` ms 的进度通知让 `500` ms 的空闲时钟保持存活，而 `2000` ms 的最大超时仍会准时取消请求。针对会缓冲流量的代理，应发送 `Content-Type: text/event-stream`、`Cache-Control: no-cache` 和 `X-Accel-Buffering: no`，并在安静流上发送 SSE 注释保活。保活不是进度，绝不能重置空闲时钟。

### 修复方案必须尊重竞态

取消与完成天然存在竞态。如果取消胜出，服务器抑制响应。如果完成胜出，客户端忽略迟到的取消结果，服务器忽略迟到的取消通知。在 HTTP 上，取消信号就是关闭该请求的响应流，因此场景中的断连本质上是一次服务器观察得太晚、没能阻止提交的取消信号。应用幂等键让这种竞态变得安全无害。

## Follow-ups

- **Level 3:** 同一个幂等键带着不同的 `cents` 金额到达，会发生什么？ Expected: 服务器比对参数指纹后拒绝这次调用，因为同一个键绝不能别名映射两种不同的业务意图。
- **Level 3:** 两个工作进程在同一瞬间都查到该键尚不存在，靠什么阻止扣款两次？ Expected: 靠在同一个原子持久化事务中完成键占领、业务效果与结果提交；先查后写的顺序做不到这一点。
- **Level 4:** 扣款由外部支付服务商执行，本地账本能保证它的原子性吗？ Expected: 不能；要么外部服务商本身接收同一个幂等键，要么通过事务性发件箱将本地提交与远端副作用桥接起来。
- **Level 4:** 客户端重连了一条断开的 `subscriptions/listen` 流，它会重发那笔丢失响应的扣款吗？ Expected: 不会；它会开启新的监听请求、重新拉取权威状态、按稳定标识符去重，绝不会因为响应丢失而盲目重放不安全的变更。

## Wrong answers

- "按照 JSON-RPC 请求 ID 去重。" 请求 ID 只用于关联单条消息，按协议设计每次重试都会生成新的请求 ID。
- "设置 `idempotentHint` 后就可以让客户端放心重试。" 注解只是不可信提示，重试安全性必须由应用契约与持久化账本决定。
- "先查键、再扣款，最后保存结果。" 两个工作进程可能同时漏查该键，且效应落地与存库之间的崩溃会让重试结果陷入未知。

## Taught in

[MCP 可靠性、取消与流量控制课程](../../../phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/)构建了原子账本、双时钟机制以及重试分类矩阵。
