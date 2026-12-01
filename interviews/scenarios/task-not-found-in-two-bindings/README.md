---
id: task-not-found-in-two-bindings
title: 同一个错误，两种状态码
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [a2a, errors, json-rpc, retries, idempotency]
minutes: 20
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: [a2a, agent-failure-modes]
related: []
updated: 2026-11-03
system:
  version: A2A 1.0.1 with the manual's capture kit (the test-runner, code-reviewer and deployer agents)
  model: no model; the agents are deterministic fixtures
  hardware: one machine, localhost, no network
source:
  - manuals/a2a-101/capture/out/11-errors.http
  - manuals/a2a-101/capture/out/16-rest-binding.http
  - manuals/a2a-101/sections/5-5-errors.md
  - manuals/a2a-101/sections/5-1-json-rpc.md
  - manuals/a2a-101/sections/5-2-http-json.md
  - manuals/a2a-101/sections/r-4-errors.md
---

## Situation

一个规划器将测试运行委派给远端 `test-runner` 智能体。它的传输层最初是按普通 REST 服务编写的：2xx 响应代表成功；404 表示记录尚未可见，因此客户端等待并重试；5xx 则采用退避重试。规划器起初通过 JSON-RPC 接口与该智能体通信。昨晚它查询了一个已被智能体清理掉的任务 ID，结果把这次查询记录成了成功，随后在读取空结果时崩溃。

今天早上，一名队友为了"拿到真正的状态码"，把规划器切换到了智能体的 HTTP+JSON 接口。现在同一条查询返回了 404，结果规划器每隔两秒就重新查一次，持续了整整一个小时。你的任务是让客户端在两种绑定协议下都能在正确时机停止，同时不能为每个错误写一堆特例分支。

## Evidence

- [通过 JSON-RPC 查询未知 ID 的 GetTask 响应状态与错误码](evidence/jsonrpc-lookup.txt)
- [同一条 JSON-RPC 错误响应中 data 内的详情](evidence/jsonrpc-reason.txt)
- [通过 HTTP+JSON 进行同一查询的状态行与响应体头部](evidence/rest-lookup.txt)
- [HTTP+JSON 错误响应内的详情](evidence/rest-reason.txt)
- [每一种 A2A 错误及其在各绑定协议中的错误码对照表](evidence/error-table.txt)
- [客户端允许重试哪些错误](evidence/retry-rules.txt)

## Questions

1. 在 JSON-RPC 响应中，查询失败这一事实写在哪个字段里，此时 HTTP 状态码说明了什么？
2. 两种响应中哪个字段完全一致，哪些字段存在差异？
3. 九种 A2A 错误中有多少种共用同一个 HTTP 状态码，这对仅靠状态码做判断的策略会造成什么影响？
4. 客户端可以重试哪些错误，遇到任务未找到时又应该怎么做？
5. 规划器在超时后还会重试 SendMessage。它必须保持哪个字段不变，为什么？

## Walkthrough

1. **先读 JSON-RPC 响应。** HTTP 状态行写的是 `200 OK`，但响应体里没有 `result`，取而代之的是一个 `error` 成员，错误码为 -32001，消息为 `Task not found`。在这种绑定协议下，每次响应的 HTTP 状态都是 200，因此状态码不携带业务成败信息。客户端必须解析响应体，在读取 `result` 之前先检查是否存在 `error`。
2. **再读 `data` 中的详情。** 它是一个包含单个对象的列表。其中 `reason` 为 `TASK_NOT_FOUND`，`domain` 为 `a2a-protocol.org`，`metadata` 则回显了所查询的任务 ID。`reason` 其实就是去掉后缀后的错误名称。这才是客户端能够作为分支依据的字段。
3. **对照阅读 HTTP+JSON 响应。** 状态行写着 `404 Not Found`。响应体是一个 Status 对象，其中 `code` 为 404、`status` 为 `NOT_FOUND`，消息内容相同，而原来 JSON-RPC 里的 `data` 在这里变成了 `details`。在 `details` 内部，躺着完全相同的详情对象和相同的 `reason`。信封变了，错误本身没有变。
4. **查阅错误对照表。** 九种 A2A 错误中有七种都映射为 HTTP 400，连 `InvalidParamsError` 也是 400。三种 JSON-RPC 解析和请求错误甚至完全没有对应的 HTTP 状态码。只看 HTTP 状态码的规则，根本无法区分"任务不可取消"和"请求字段有误"。只有 `TaskNotFoundError` 映射成 404，因此遇到 404 就死等重试的 REST 策略，偏偏等在了唯一永远不会自行恢复的错误上。
5. **套用重试规则。** `-32603`、HTTP 500 或 503，或者连接中断：按退避策略重试，并遵守 `Retry-After`。HTTP 401：重新获取有效凭据。`-32600`、`-32602`、`-32005` 和 `-32009`：修正请求本身。`-32001`：立即停止，因为该 ID 要么有误、要么已被清理，要么对当前调用方不可见。`-32002` 或在终态任务上遇到 `-32004`：发起一个新任务。`-32003` 或 `-32007`：重新读取智能体卡片。服务器绝不能向无权访问的调用方泄露任务存在与否，因此"未找到"有时也意味着"不属于你"。
6. **核查另一类重试。** 发生超时的 SendMessage 可能已经在服务端创建了任务。由于按 `messageId` 去重在协议中属于可选项，若带着全新的 ID 重发，就可能启动第二个任务。规划器必须原样重发完全相同的字节并保留同一个 `messageId`，这样服务端才有机会识别出这是一次重复请求。

## Resolution

客户端一直只解码了传输层，却从未解码协议层。修复方法是在两种绑定协议下共用一套统一的错误解析器：先读 HTTP 状态码，再检查 `error` 成员或 Status 响应体，然后提取第一条详情里的 `reason`。依据 `reason` 将结果归类为重试、重新认证、修正请求或停止。遇到 `TASK_NOT_FOUND` 时，无论在哪种绑定下规划器都在收到一次响应后立即停止，正如抓包记录所示：JSON-RPC 下一次请求一次响应，HTTP+JSON 下同样一次请求一次响应。重发的发送请求则保持原有的 `messageId`。持续一小时的无效轮询不会再发生，因为决策不再依赖某种绑定协议甚至都不使用的 HTTP 状态码。

## Wrong turns

- "把所有客户端都切到 HTTP+JSON，这样状态码就是真实的了。" 九种 A2A 错误里有七种在那里都表现为 400，和无效参数混在一起。状态码依然无法指明具体错误。
- "直接匹配错误消息文本。" 消息文本是给人类看的。参考实现在相同场景下可能返回不同的措辞和字段名，依赖文本匹配在换用下一个服务端时就会失效。
- "把 404 当作最终一致性，持续轮询。" 协议明确要求服务端对已清理的 ID 和调用方无权查看的任务都返回未找到。后续再怎么轮询也不会改变这个结果。
- "为了保险起见，重发时生成一个新的 messageId。" 去重本身就是可选机制，换一个新的 ID 会抹掉服务端唯一能识别重复请求的线索，导致测试套件被重复跑两遍。

## Generalize

承载在 HTTP 之上的协议拥有两层状态：传输层状态说明字节是否送达，协议层自身的错误才说明请求究竟发生了什么，而在某些绑定协议中，后者就藏在 200 响应里。应当根据协议层的判别字段来做决策，保持可重试错误的集合小而明确，并为每次重试提供服务端可见的幂等键。

## Taught in

[A2A 101 的错误章节](../../../manuals/a2a-101/sections/5-5-errors.md)详细解析了这两组响应并给出重试规则，[错误对照表](../../../manuals/a2a-101/sections/r-4-errors.md)列出了所有错误在三种绑定下的映射，[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则阐述了客户端无法区分失败与成功时引发的级联故障。
