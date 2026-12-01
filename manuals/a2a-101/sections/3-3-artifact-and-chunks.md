# Artifact 与分块

> 任务将其结果作为产物返回，而较长的产物会拆分为分块，你需要按 `artifactId` 将它们拼接起来，直到 `lastChunk` 标示该产物结束。

`test-runner` 在测试套件运行期间实时写入日志。你的规划器希望边运行边展示这段日志，并在运行结束后保留最终判定结果。在流上，日志作为一个名为 `test-log.txt` 的产物的五个分块到达；第二个产物 `summary.json` 则一次性完整到达，其中包含规划器据此决策的测试计数。

学完本节后，你将能够重组分块产物、指出规范留白之处，并知道应当采信哪一份副本。

## 产物承载结果 {#s-artifact-and-chunks-results-are-artifacts}

**产物（Artifact）：** 智能体作为任务结果而生成的输出，由多个 Part 组成。它可以是文档、图片或结构化数据 {{spec §2.2}}。其中两个字段为 REQUIRED：必须在任务内唯一的 `artifactId`，以及至少包含一个 Part 的 `parts` {{proto Artifact}}。可选字段有 `name`、`description`、`metadata` 和 `extensions`。

结果归产物，对话归消息，这是[核心规则](#s-what-a2a-standardizes)之一：消息不应承载任务的输出结果 {{spec §3.7}}。

## 流上的分块 {#s-artifact-and-chunks-chunks-on-the-stream}

在流上，产物通过 `artifactUpdate` 事件传输。每个 `TaskArtifactUpdateEvent` 都包含三个 REQUIRED 字段——`taskId`、`contextId` 和 `artifact`——以及两个可选标志位 {{proto TaskArtifactUpdateEvent}}。当 `append` 为 true 时，内容应当追加到先前具有相同 ID 的产物末尾；当 `lastChunk` 为 true 时，该事件携带的是该产物的最后一个分块 {{proto TaskArtifactUpdateEvent}}。

```listing
title: 六个产物帧中的四个
source: capture/out/05-streaming.http
lang: sse
note: 流中的第 3、4、7、8 帧。每一帧都省去了 JSON-RPC 信封、taskId 和 contextId。第 5 和第 6 帧整帧省略，summary.json 中的失败列表也已省略。
---
data: {…"artifactUpdate": {…"artifact": {"artifactId": "test-log", "name": "test-log.txt", "parts": [{"text": "collected 12 items\n"}]}}}}

data: {…"artifactUpdate": {…"artifact": {"artifactId": "test-log", "parts": [{"text": "tests/test_charges.py ........  [ 66%]\n"}]}, "append": true}}}

…

data: {…"artifactUpdate": {…"artifact": {"artifactId": "test-log", "parts": [{"text": "1 failed, 11 passed in 4.21s\n"}]}, "append": true, "lastChunk": true}}}

data: {…"artifactUpdate": {…"artifact": {"artifactId": "summary", "name": "summary.json", "parts": [{"data": {"passed": 11, "failed": 1, …}, "mediaType": "application/json"}]}, "lastChunk": true}}}
```

[图](#fig-artifact-chunks) 将这次运行的全部九个帧与每个产物帧对已存储任务所做的修改一一对齐。

```figure
id: fig-artifact-chunks
kind: structure
title: 五个分块合并为一个存储产物
claim: `test-log.txt` 的五个分块按帧顺序变成一个已存储产物的五个 Part，而 `lastChunk` 只结束该产物，流本身会继续进行。
caption: 上部为流式捕获中九个帧在套件时钟上的位置：第 1、2、9 帧位于各自的时间戳，第 3 至 8 帧均匀分布在其间。中部为第 3 至 8 帧携带的内容及每帧对存储任务的操作。下部为轮询捕获中 GetTask 返回的已存储 test-log.txt。第 1 和第 2 个 Part 是两个测试文件的进度行，完整内容见捕获文件。
```

`lastChunk` 只结束当前这一个产物，除此之外什么都不代表：这条流上在它之后还有两个帧。产物事件本身没有时间戳字段，因此分块之间唯一的顺序依据就是所有绑定都必须保持的流顺序 {{spec §3.5.2}}。

## 拼接分块 {#s-artifact-and-chunks-joining-the-chunks}

套件和参考 SDK 用相同的方式重组产物：查找具有相同 `artifactId` 的已存储产物；如果 `append` 为 true，就把新 Part 追加到它的 `parts` 中；如果省略了 `append`，则替换整个产物，或者在该 ID 尚不存在时新增该产物（参见[套件服务端代码](manuals/a2a-101/capture/a2a_ref.py) {{sdk src/a2a/server/tasks/task_manager.py}}）。五行日志各自保持为五个 `text` Part，按顺序拼接它们的文本即可还原文件。

规范没有说明对服务端从未见过的 ID 发送 `append` 意味着什么，各个实现对此意见不一：

| 实现 | 对未知 `artifactId` 发送 `append: true` | 是否读取 `lastChunk` |
|---|---|---|
| a2a-python | 抛出 `InvalidAgentResponseError` {{sdk src/a2a/server/tasks/task_manager.py}} | 否 |
| a2a-go | 报错，且任务在无原因信息的情况下以 `TASK_STATE_FAILED` 结束 {{sdk-go a2aevent/event.go at v2.6.0}} | 否 |
| a2a-java | 丢弃该分块、记录警告日志，并保持任务不变 {{sdk-java sdk/spec/util/Utils.java at v1.4.0.Final}} | 否 |
| a2a-js | 将该分块保存为一个新产物 {{sdk-js src/server/result_manager.ts at v1.3.0}} | 否 |
| a2a-dotnet | 将该分块保存为一个新产物 {{sdk-dotnet src/A2A/Server/TaskProjection.cs at v1.0.0-preview2}} | 否 |
| a2a-rs | 返回 `InvalidAgentResponseError`，任务保持原状态 {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} | 否 |
| 套件 | 开启一个新产物（[套件说明](manuals/a2a-101/capture/README.md)） | 否 |

因此，同一个分块在不同服务端上可能令任务失败、凭空消失，或变成一个新产物。发送任何产物的第一个分块时都不要带 `append`。规范也没有说明后续分块的元数据是合并还是替换。

不要从迁移指南中抄写字段名（[冲突 D9 与 D10](#s-ref-sources)）。它将该事件包装为 `taskArtifactUpdate`，并为其加上了 `index` 字段 {{docs whats-new-v1}}。而 proto 将包装字段命名为 `artifactUpdate` {{proto StreamResponse}}，其事件中也没有 `index` 字段 {{proto TaskArtifactUpdateEvent}}。[PR #2056](https://github.com/a2aproject/A2A/pull/2056) 在 main 分支修复了包装字段名但保留了关于 `index` 的说法，目前还没有任何正式版本包含该修复。

## 采信已存储的副本 {#s-artifact-and-chunks-trust-the-stored-copy}

`GetTask` 返回包含全部五个 Part 的 `test-log.txt`，正如[图](#fig-artifact-chunks)底部所示，而阻塞式的 `SendMessage` 也会返回同样合并好的产物 {{spec §3.2.2}}。

连接断开后，错过的分块绝不会重放。`SubscribeToTask` 改为以一个已经包含这些分块的 `Task` 快照开场 {{spec §3.1.6}}。在应用新的分块之前，先用快照中的产物替换你本地的副本，正如 [SendStreamingMessage 与 SubscribeToTask](#s-streaming-and-subscribe-to-task) 所示。

产物也可能在没有最后一个分块的情况下结束：`10-cancel.http` 中被取消的任务只保存了两段日志，从未收到 `lastChunk`。已存储的 `Artifact` 中没有任何字段标明它是否完整，因此必须根据任务状态来判断。

```takeaways
- 使用稳定的 `artifactId` 将结果作为产物返回，把状态消息留给人阅读。
- 按 `artifactId` 重组：遇到不带 `append` 的分块时替换，遇到带该标志的分块时追加 Part。
- 发送产物的首个分块时不要设置 `append`，因为服务端对未知 ID 的处理各不相同。
- 断线重连后，先从 `Task` 快照中读取各产物，再应用后续到达的新分块。
```

Sources: 本节参考来源：spec §2.2, §3.1.6, §3.2.2, §3.5.2, §3.7 (research/sources/specification.md); proto Artifact, TaskArtifactUpdateEvent, StreamResponse (research/sources/a2a.proto); docs docs/whats-new-v1.md at v1.0.1; sdk src/a2a/server/tasks/task_manager.py at a2a-python 1.2.2; sdk-go a2aevent/event.go and internal/taskupdate/manager.go at v2.6.0; sdk-java spec/src/main/java/org/a2aproject/sdk/spec/util/Utils.java at v1.4.0.Final; sdk-js src/server/result_manager.ts at v1.3.0; sdk-dotnet src/A2A/Server/TaskProjection.cs at v1.0.0-preview2; sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1; capture/out/04-polling.http, 05-streaming.http, 05-streaming.events.json, 10-cancel.http, 14-resubscribe.http, 14-resubscribe.events.json; capture/a2a_ref.py, capture/planner.py, capture/README.md
