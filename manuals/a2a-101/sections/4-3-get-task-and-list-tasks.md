# GetTask 与 ListTasks

> `GetTask` 与 `ListTasks` 是你的状态恢复路径，两者对于省略任务中的哪些部分都遵循明确的规则。

规划器连向 `deployer` 的流断开了。一个 Webhook 通知说某次测试运行已经结束。规划器重启了，日志里只剩下一串任务 ID。在每一种情况下，下一步动作都一样：向智能体查询它存储的任务。

学完本节后，你将能够拉取所需的历史记录、分页遍历智能体的任务，并解释响应中缺失的字段。

## GetTask 返回已存储的任务 {#s-get-task-and-list-tasks-gettask-returns-the-stored-task}

`GetTask` 接收任务 `id` 以及可选的 `historyLength` {{proto GetTaskRequest}}，并返回服务端保存的 `Task`：包含状态、产物和历史记录。

查询一个你无权查看的 ID 会返回 `TaskNotFoundError` {{spec §3.1.3}}，因此“未找到”答复绝不能证明任务真的不存在。

## historyLength {#s-get-task-and-list-tasks-historylength}

**历史记录（History）：** 任务保留下来的消息列表，不包括当前状态消息。`historyLength` 参数决定响应中携带多少条历史消息，且在所有操作中含义相同 {{spec §3.2.4}}：

- 未设置：不设客户端上限。服务端返回它自己决定的默认数量的历史记录，可以是全部记录 {{spec §3.2.4}}。
- 大于零的数字：至多返回任务历史记录中最近的那么几条消息 {{spec §3.2.4}}。
- 零：不返回历史记录，且应当省略 `history` 字段 {{spec §3.2.4}}。

当 `historyLength` 为 1 时，套件只返回评审任务中最新的一条消息：

```listing
title: historyLength 为 1 时的 GetTask
source: capture/out/13-history.http
lang: json
note: JSON-RPC 信封，回复中的 ID、状态、产物以及消息内部的 ID 均已截去。
---
  "method": "GetTask",
  "params": {
    "id": "e5c95b09-6d4b-4b3b-8693-91e81472d12f",
    "historyLength": 1
  }
…
    "history": [
      {
        "messageId": "8f9ee658-e185-409a-9294-8d4d97ef77bb",
        …
        "role": "ROLE_AGENT",
        "parts": [
          {
            "text": "Comparing the diff against main"
          }
        ]
      }
    ],
```

那条消息并不是智能体说过的最新一句话。最后那条状态消息 "2 findings" 仍然留在 `status.message` 中。在套件和参考 SDK 中，只有当更新的状态消息覆盖旧消息时，旧的状态消息才会进入 `history` {{sdk src/a2a/server/tasks/task_manager.py}}。因此要把 `history` 和 `status.message` 结合起来看。

服务端也可以施加一个更低的上限 {{proto GetTaskRequest}}，而且历史记录并不要求保存每一条消息 {{spec §3.7}}。未设置时的行为由实现自行决定，各 SDK 对 0 和负数的处理也各不相同：

| SDK | `historyLength` 未设置 | 0 | 小于 0 |
|---|---|---|---|
| a2a-python 1.2.2 | 两个操作都返回全部历史 | 空的 `history` 数组 | `InvalidParamsError` {{sdk src/a2a/utils/task.py}} |
| a2a-go | `GetTask` 返回全部历史，`ListTasks` 返回最近 100 条 | 省略该字段 | 省略该字段 {{sdk-go a2asrv/handler.go at v2.6.0}} |
| a2a-java | `GetTask` 返回全部历史，`ListTasks` 不返回 | 空列表 | `InvalidParamsError` {{sdk-java requesthandlers/DefaultRequestHandler.java at v1.4.0.Final}} |
| a2a-js | 两个操作都返回全部历史 | 省略该字段 | JSON-RPC 下省略，REST 下返回 HTTP 400 {{sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0}} |
| a2a-dotnet | 两个操作都返回全部历史 | `GetTask` 返回空数组，`ListTasks` 省略字段 | JSON-RPC 下返回 `InvalidParamsError` {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} |
| a2a-rs | 两个操作都返回全部历史 | 空历史 | 空历史 {{sdk-rust a2a-server/src/task_store/mod.rs at a2a-server-lf-v0.5.1}} |

## ListTasks 按最新更新优先分页返回 {#s-get-task-and-list-tasks-listtasks-returns-pages-newest-first}

`ListTasks` 支持按 `contextId`、`status` 和 `statusTimestampAfter` 过滤，并通过 `pageSize`、`pageToken`、`historyLength` 和 `includeArtifacts` 控制分页形态 {{proto ListTasksRequest}}。它只返回当前已认证客户端有权查看的任务 {{spec §3.1.4}}，并遵循四条规则：

- 分页大小：未传 `pageSize` 时每页最多 50 个任务 {{proto ListTasksRequest}}，上限为 100。
- 排序顺序：任务必须按其状态时间戳排序，最近更新的排在最前 {{spec §3.1.4}}。
- 分页令牌：响应中必须始终包含 `nextPageToken` {{spec §3.1.4}}，在最后一页上它为空字符串。
- 产物：当 `includeArtifacts` 为默认值 false 时，必须完全省略 `artifacts` 字段 {{spec §3.1.4}}。

套件向保存着五个任务的 `test-runner` 发送了 `pageSize` 为 2、`historyLength` 为 0 的请求：

```listing
title: ListTasks 的第一页
source: capture/out/12-list-tasks.http
lang: json
note: 每个任务只保留 id、state 和状态时间戳，令牌在第 44 个字符后截断。
---
    "tasks": [
      {
        "id": "f22ed7af-848d-4f4d-8cd1-3204d1e1bbaf",
        …
          "state": "TASK_STATE_CANCELED",
          …
          "timestamp": "2026-10-06T09:00:03.750Z"
      …
        "id": "8ae21dcb-7449-4d90-82a6-ac01b20fd782",
        …
          "state": "TASK_STATE_FAILED",
          …
          "timestamp": "2026-10-06T09:00:03.000Z"
      …
    ],
    "nextPageToken": "eyJ0cyI6IjIwMjYtMTAtMDZUMDk6MDA6MDMuMDAwWiIs…",
    "pageSize": 2,
    "totalSize": 5
```

第二页返回了两个已完成的运行 `728ba084` 和 `d0c28826`。两页都没有携带 `artifacts`，尽管两个已完成的运行都存有日志和摘要。第三次请求按 `TASK_STATE_CANCELED` 过滤，得到 1 个任务、`pageSize` 为 50 以及空的 `nextPageToken`。[图](#fig-history-and-pages) 把分页情况和几种历史记录模式并排画了出来。

```figure
id: fig-history-and-pages
kind: structure
title: 历史记录模式与列表分页
claim: `GetTask` 会按你要求的数量裁剪至最新的几条消息，而 `ListTasks` 按最近更新倒序分页，并在显式请求之前省略产物。
caption: 上部为任务 e5c95b09 存储的历史记录及不同 `historyLength` 的返回内容。下部为 test-runner 上按列表顺序排列的五个任务，按套件请求的页码分组。ID 缩短为 8 个字符。出自 capture/out/13-history.http、04-polling.http 与 12-list-tasks.http。
```

规范要求采用基于游标（cursor）的分页且没有规定令牌格式 {{spec §3.1.4}}，于是每个 SDK 各行其是：

| SDK | 分页令牌 | 分页大小 | 最后一页 |
|---|---|---|---|
| a2a-python 1.2.2 | 包含状态时间戳和任务 ID 的 JSON 游标的 URL 安全 base64 {{sdk src/a2a/utils/task.py}} | 默认 50，范围 1 至 100 否则报错 -32602 | `""` |
| a2a-go | 更新时间与任务 ID 的 URL 安全 base64 {{sdk-go a2asrv/taskstore/inmemory.go at v2.6.0}} | 默认 50，范围 1 至 100 否则报错 -32600 | `""` |
| a2a-java | 纯文本，毫秒级状态时间戳、冒号与任务 ID {{sdk-java util/PageToken.java at v1.4.0.Final}} | 默认 50，范围 1 至 100 否则报错 -32602 | `""` |
| a2a-js | 状态时间戳、竖线与任务 ID 的 base64 {{sdk-js src/server/utils.ts at v1.3.0}} | 默认 50，范围 1 至 100 否则报错 -32602 | `""` |
| a2a-dotnet | 十进制偏移量，例如 `50` {{sdk-dotnet src/A2A/Server/InMemoryTaskStore.cs at v1.0.0-preview2}} | 默认 50，仅 JSON-RPC 会拒绝超出 1 至 100 的大小 | `""` |
| a2a-rs | 对按 ID 排序的任务取十进制偏移量，违背上述排序规则 {{sdk-rust a2a-server/src/task_store/inmemory.rs at a2a-server-lf-v0.5.1}} | 默认 50，超过 100 时截断为 100 | `""` |

## 显式传入所有参数 {#s-get-task-and-list-tasks-send-every-parameter}

第三次请求没有发送 `historyLength` 并拿到了全部历史，参考 SDK 也会这样做 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。传入 0 时，参考 SDK 返回空的 `history` 数组，而规范要求省略该字段 {{sdk src/a2a/server/routes/common.py}}。因此，请把缺失的 `history` 和空数组同等看待。

翻页时原样回传服务端给你的令牌。迁移指南把这些字段称为 `cursor`、`limit` 和 `nextCursor`，但 proto 中并未定义这些名称（[冲突 D12](#s-ref-sources)）。

`statusTimestampAfter` 的边界是包含边界值本身（inclusive）的：结果只返回状态时间戳等于或晚于该值的任务 {{proto ListTasksRequest}}。若只想拉取发生过变化的任务，传入你见过的最新状态时间戳，并跳过你已经持有的那条边界任务即可。

```takeaways
- 在流结束、收到 Webhook 或进程重启之后，调用 `GetTask`。
- 每次读取都显式传 `historyLength`：仅查状态传 0，需要最新几轮交互传一个较小的数。
- 始终用原样收到的令牌翻页，直到它返回空字符串为止。
- 需要列表直接带回结果时设置 `includeArtifacts`，或者随后逐个用 `GetTask` 拉取。
```

Sources: 本节参考来源：spec §3.1.3, §3.1.4, §3.2.4, §3.7 (research/sources/specification.md); proto GetTaskRequest, ListTasksRequest (research/sources/a2a.proto); sdk src/a2a/server/tasks/task_manager.py, src/a2a/server/request_handlers/default_request_handler_v2.py, src/a2a/server/routes/common.py, src/a2a/utils/task.py (a2a-python 1.2.2); sdk-go a2asrv/handler.go, a2asrv/taskstore/inmemory.go at v2.6.0; sdk-java server-common/src/main/java/org/a2aproject/sdk/server/requesthandlers/DefaultRequestHandler.java, spec/src/main/java/org/a2aproject/sdk/spec/util/PageToken.java at v1.4.0.Final; sdk-js src/server/request_handler/default_request_handler.ts, src/server/utils.ts at v1.3.0; sdk-dotnet src/A2A/Server/A2AServer.cs, src/A2A/Server/InMemoryTaskStore.cs at v1.0.0-preview2; sdk-rust a2a-server/src/task_store/mod.rs, a2a-server/src/task_store/inmemory.rs at a2a-server-lf-v0.5.1; capture/out/04-polling.http, 12-list-tasks.http, 13-history.http
