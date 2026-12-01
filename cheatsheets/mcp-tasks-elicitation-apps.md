---
id: mcp-tasks-elicitation-apps
title: MCP 任务、信息引导与 Apps
code: MT
subtitle: 在 MCP 2026-07-28 中实现显式作用域、MRTR 信息引导、持久化任务、Apps 界面资源与安全取消。
hue: 280
sources: phases/13-tools-and-protocols/12-mcp-roots-and-elicitation, phases/13-tools-and-protocols/13-mcp-async-tasks, phases/13-tools-and-protocols/14-mcp-apps, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control
source_hash: 79e5ebd870162891
---

## MRTR 信息引导往返流程
type: flow
from: phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/docs/en.md, phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/code/main.py

1. **客户端**: 发送 `id` 为 1 的 `tools/call`，并在 `_meta` 能力中声明 `elicitation: {"form": {}}`。
2. **服务器**: 返回 `resultType: "input_required"`，附带 `inputRequests.delete_choice`。
3. **服务器**: 用主体、方法、`argumentsDigest`、`candidateIds`、nonce 与过期时间签名 `requestState`。
4. **宿主**: 渲染表单，用户选择接受、拒绝或取消。
5. **客户端**: 使用新 `id` 2、`inputResponses` 与原 `requestState` 重试 `tools/call`。
6. **服务器**: 校验状态，重新鉴权工作区并再次检查路径包含关系。
7. **服务器**: 一次性消费 nonce、执行删除并返回 `resultType: "complete"`。

## 无状态核心上的任务生命周期
type: architecture
from: phases/13-tools-and-protocols/13-mcp-async-tasks/docs/en.md, phases/13-tools-and-protocols/13-mcp-async-tasks/code/main.py

```arch
node | client | 1,1 | 客户端 | 声明 tasks 扩展 | client
node | call | 2,1 | tools/call | resultType task | process
node | store | 3,1 | 持久化存储 | 返回前先落盘 | store
node | worker | 4,1 | 工作进程 | advance_worker | process
node | working | 1,2 | working | statusMessage |
node | input | 2,2 | input_required | inputRequests |
node | done | 3,2 | completed | 嵌套 result |
node | stop | 4,2 | cancelled 或 failed | 失败附 error |
edge | client | call | _meta
edge | call | store | taskId
edge | store | worker | 租约
edge | working | input | 工作进程
edge | input | working | tasks/update
edge | working | done | 工作进程
edge | working | stop | tasks/cancel
```

## 任务方法与信号
type: command-table
from: phases/13-tools-and-protocols/13-mcp-async-tasks/docs/en.md, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md

| 命令 | 作用 |
|---|---|
| `tasks/get` | 获取完整快照，外层 `resultType` 始终为 complete |
| `tasks/update` | 发送 `inputResponses`，返回空确认响应 |
| `tasks/cancel` | 记录取消意图，确认响应不代表最终状态 |
| `subscriptions/listen` | 通过 POST 建立返回任务快照的 SSE 响应流 |
| `notifications/tasks` | 附带监听请求 ID 的完整任务快照通知 |
| `notifications/cancelled` | 仅用于 stdio 取消请求，绝不用于 Task |
| 关闭响应流 | 在 Streamable HTTP 上请求取消 |
| `tasks/status`, `tasks/result`, `tasks/list` | 已移除，调用返回方法未找到 |

## 驱动持久化任务
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/13-mcp-async-tasks/code/main.py

```python
service = TaskService(directory)                # 基于文件存储的 TaskStore
created = service.dispatch(make_request(1, "tools/call",
    {"name": "generate_report", "arguments": {"size": "large"}}))
task_id = created["result"]["taskId"]           # resultType 为 task，状态 working
service = TaskService(directory)                # 新实例重新加载该任务
service.advance_worker(task_id)                 # 从 working 推进至 input_required
service.dispatch(make_request(3, "tasks/get", {"taskId": task_id}))
service.dispatch(make_request(4, "tasks/update", {"taskId": task_id,
    "inputResponses": {"approve_outline": {"action": "accept",
                                           "content": {"approved": True}}}}))
service.advance_worker(task_id)                 # 从阶段 2 推进至 completed
body, headers = make_http_request(5, "tasks/get", {"taskId": task_id})
headers["Mcp-Name"]                             # 值等于 params.taskId
```

## 幂等性、缓冲区与重连
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/code/main.py

```python
ledger = MutationLedger(Path(directory) / "mutations.sqlite3")
ledger.charge("acct-7", 1200, rpc_id=41, idempotency_key="checkout-7")
ledger.charge("acct-7", 1200, rpc_id=42, idempotency_key="checkout-7")
ledger.executions                               # 仅执行一次，返回同一回执
classify_retry(side_effect=True, idempotency_key=None)  # 判定为不安全
buffer = BoundedSseBuffer(3)                    # 容量至少为 2
buffer.push_final(response)                     # 最终响应永不被丢弃
reconnect_plan(previous_subscription_id, affected_resources,
               unsafe_mutation_was_in_flight=True)  # sendLastEventId 为 False
retry_delay_ms("<client>", attempt)             # 上限为 8000 毫秒
```

## 信息引导应答语义对比
type: comparison
from: phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/docs/en.md, phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/code/main.py

| 维度 | accept | decline | cancel |
|---|---|---|---|
| 含义 | 用户提交确认 | 用户明确拒绝 | 用户关闭弹窗 |
| 服务器动作 | 校验内容并继续执行 | 返回拒绝完成结果 | 安全中止操作 |
| Nonce | 随删除操作一并消费 | 消费但不起删作用 | 不消费 |
| 稍后重试 | 不可 | 不可 | 过期前可重试 |
| 返回结果 | `deleted: True` | `deleted: False` | `deleted: False` |

## 关键数值与默认值
type: defaults
from: phases/13-tools-and-protocols/13-mcp-async-tasks/code/main.py, phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/code/main.py, phases/13-tools-and-protocols/14-mcp-apps/code/main.py, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 协议版本 | 2026-07-28 | 每次请求在 `_meta` 中携带 |
| 任务 `ttl_ms` | 900_000 | 自创建时刻起计算 |
| 任务 `poll_interval_ms` | 1_000 | 建议的最小轮询间隔 |
| `server/discover` `ttlMs` | 300_000 | `cacheScope` 为 public |
| `tools/list` `ttlMs` | 60_000 | 按工具名称排序 |
| `requestState` 过期时间 | 300 | 表单发出后的秒数 |
| `ReplayStore` `max_entries` | 1_000 | 存满时返回 -32023 |
| 退避上限 | 8_000 | 每次重试从 250 ms 起乘以 2 |

## 错误与常见故障
type: troubleshooting
from: phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/docs/en.md, phases/13-tools-and-protocols/13-mcp-async-tasks/docs/en.md, phases/13-tools-and-protocols/14-mcp-apps/docs/en.md, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `-32602` | 缺少或非字符串协议版本 | 在 `_meta` 中发送协议版本 |
| `-32022` | 协议版本字符串不受支持 | 读取返回的 `supported` 与 `requested` |
| `-32021` | 缺少 form、tasks 或 ui 能力 | 在当前请求中显式声明对应能力 |
| `-32020` | 请求头与请求正文不一致 | 使 `Mcp-Method` 与 `Mcp-Name` 匹配 |
| 任务 ID 返回未找到 | 存储尚未落盘就返回了句柄 | 必须先持久化再返回响应 |
| 变更操作被执行两次 | 误用新 JSON-RPC ID 作为去重键 | 改用持久化的幂等键 |
| 挂起的任务永不结束 | 每次进度上报都重置截止时间 | 保留绝对最大超时时间 |
| 界面显示已停止但工作进程仍在跑 | 将取消确认误当作终态 | 轮询 Task 直至达到终态 |

## Apps 规范要点
type: concepts
from: phases/13-tools-and-protocols/14-mcp-apps/docs/en.md, phases/13-tools-and-protocols/14-mcp-apps/code/main.py

- **扩展标识**: `io.modelcontextprotocol/ui`，每次请求需由通信双方共同声明。
- **绑定方式**: 调用前先在 `tools/list` 的工具上声明 `_meta.ui.resourceUri`。
- **界面资源**: `ui://notes/timeline.html`，MIME 类型为 `text/html;profile=mcp-app`。
- **内容安全策略**: 默认 `connectDomains`、`resourceDomains`、`frameDomains`、`baseUriDomains` 均为空。
- **桥接握手**: 视图先发送 `ui/initialize`，宿主应答后再发送 `ui/notifications/initialized`。
- **降级回退**: 无 ui 能力时返回不带 `_meta.ui` 的工具及纯文本结果。
- **缓存键**: 由 `ui://` URI、服务器标识与版本、内容摘要及私有主体共同构成。

## 作用域规则
type: tips
from: phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/docs/en.md

- Roots 机制已弃用，应将作用域放入 `workspaceUri` 参数或资源 URI。
- 强制三层防御：鉴权、路径包含校验与操作系统沙箱。
- 先规范化 URI，再逐段比较路径组件，不要比较字符串前缀。
- 绝不使用表单模式收集密码、API 密钥、令牌或支付信息。
- URL 模式的 `accept` 仅表示用户同意打开链接，不代表操作已完成。
- 空的 `"elicitation": {}` 代表支持表单引导，仅声明 URL 模式则不支持。

## 常见问题
type: qa
from: phases/13-tools-and-protocols/13-mcp-async-tasks/docs/en.md, phases/13-tools-and-protocols/14-mcp-apps/docs/en.md, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md

- **由谁决定将调用转为 Task？** 服务器决定，客户端只声明扩展能力。
- **任务的最终结果存放在哪里？** 存放在下一次 `tasks/get` 快照的 `result` 字段下。
- **输入在任务创建前还是创建后提供？** 创建前走 MRTR 重试；创建后调用 `tasks/update`。
- **`ui/initialize` 会开启 MCP 会话吗？** 不会，它只是 iframe 桥接层握手。
- **工具返回 `isError: true` 算 Task 失败吗？** 不算，该 Task 状态仍为 `completed`。
- **能用 `Last-Event-ID` 恢复断开的流吗？** 不能，应发起新的监听请求并重新拉取。
