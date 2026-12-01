# Evidence: cheatsheets/a2a.md

缩写: A = manuals/a2a-101/sections, C = manuals/a2a-101/capture/out.

## 协议架构 (architecture, 6 nodes)
- 规划器即读取名片的客户端: A/1-1-what-a2a-standardizes.md:9
- AgentCard 位于 /.well-known/agent-card.json: A/2-2-discovery-and-supported-interfaces.md:20
- JSON-RPC 位于 /a2a/jsonrpc: A/2-1-agentcard-fields.md:40-44
- 处理器先校验再交由执行器处理: A/7-2-a-server.md:14
- HTTP+JSON 位于 /a2a/rest: A/5-2-http-json.md:12
- 任务存储记录每个任务: A/3-4-task-and-task-state.md:10

## 发送与读取任务 (task-table, 5 rows)
- 使用 GET 读取智能体名片: A/2-2-discovery-and-supported-interfaces.md:22-26
- SendMessage 方法: A/5-1-json-rpc.md:38
- A2A-Version 请求头: A/5-4-version-and-extension-headers.md:24
- configuration 中的 returnImmediately 字段: A/4-1-send-message.md:24
- SendStreamingMessage 方法: A/4-5-streaming-and-subscribe-to-task.md:12

## HTTP+JSON 命令 (command-table, 4 rows)
- POST /a2a/rest/message:send: A/5-2-http-json.md:14, C/16-rest-binding.http:1
- POST /a2a/rest/tasks/<task id>:cancel: A/4-4-cancel-task-and-terminal-states.md:30, C/16-rest-binding.http:20
- GET /.well-known/agent-card.json: A/2-2-discovery-and-supported-interfaces.md:22
- 取消终态任务返回任务错误: A/5-5-errors.md:70-74

## 设置与默认值 (defaults, 5 rows)
- returnImmediately 默认为 false: A/4-1-send-message.md:24
- historyLength 未设置由服务端决定，0 表示不返回历史: A/4-3-get-task-and-list-tasks.md:17-21
- pageSize 默认 50，最大 100: A/4-3-get-task-and-list-tasks.md:60-62
- includeArtifacts 默认 false: A/4-3-get-task-and-list-tasks.md:64
- 每次请求均需携带 A2A-Version 1.0: A/5-4-version-and-extension-headers.md:20

## 三种绑定对比 (comparison, 5 rows)
- 分别通过方法名、路由或 RPC 命名操作: A/5-1-json-rpc.md:20, A/5-2-http-json.md:10, A/5-3-grpc.md:14
- 请求发送的目标地址: A/5-1-json-rpc.md:30, A/5-3-grpc.md:12
- 各绑定中的流式帧结构: A/5-1-json-rpc.md:60, A/5-2-http-json.md:50, A/5-3-grpc.md:40
- TaskNotFoundError 对应错误码: A/5-5-errors.md:20-26
- gRPC 中的版本元数据键: A/5-4-version-and-extension-headers.md:14

## 任务状态 (concepts, 4 bullets)
- 活跃态: A/3-4-task-and-task-state.md:40-46
- 中断态: A/4-2-input-required-and-auth-required.md:12
- 终态: A/4-4-cancel-task-and-terminal-states.md:10
- TASK_STATE_UNSPECIFIED 从不发送: A/3-4-task-and-task-state.md:52

## 单任务逐步流程 (flow, 6 steps)
- 发送请求默认阻塞，客户端仅生成 messageId: A/4-1-send-message.md:18, A/1-1-what-a2a-standardizes.md:37
- 服务端生成 taskId 与 contextId: A/3-1-message.md:31
- 阻塞调用在 TASK_STATE_INPUT_REQUIRED 处返回携带提问的任务: A/4-2-input-required-and-auth-required.md:13, 17
- 客户端携带相同 ID 发送新的 SendMessage 作答: A/4-2-input-required-and-auth-required.md:44
- 第二次响应返回已完成任务及其产出物: A/4-2-input-required-and-auth-required.md:44
- GetTask 根据 taskId 返回已存储的任务: A/4-3-get-task-and-list-tasks.md:11

## JSON-RPC 请求示例 (annotated-code, 10 lines)
- POST 到单一 URL: C/02-message-reply.http:2, A/5-1-json-rpc.md:5
- JSON 请求体: C/02-message-reply.http:4
- 每次请求均需 A2A-Version: C/02-message-reply.http:5, A/5-4-version-and-extension-headers.md:17
- jsonrpc 恒为 2.0 且响应回传 id: C/02-message-reply.http:8-9, A/5-1-json-rpc.md:13-15
- method 字段承载操作名: C/02-message-reply.http:10, A/5-1-json-rpc.md:13
- messageId、role 和 parts 为必填项: C/02-message-reply.http:13-19, A/3-1-message.md:11

## 故障排查 (troubleshooting, 6 rows)
- 缺少版本请求头返回 -32009: A/5-4-version-and-extension-headers.md:50-62
- 使用 message/send 返回 -32601: C/11-errors.http:60-70, A/7-4-from-0-3-to-1-0.md:22
- 对终态任务操作返回 -32004，改用 referenceTaskIds: A/4-4-cancel-task-and-terminal-states.md:70, A/3-5-context-id.md:40
- 不支持推送配置返回 -32003: A/2-2-discovery-and-supported-interfaces.md:60-66
- 缺少 messageId 返回 -32602 BadRequest: A/5-5-errors.md:40-56
- 未知任务返回 -32001 或 404: A/5-5-errors.md:14, A/5-5-errors.md:72

## 常见问题 (qa, 3 bullets)
- returnImmediately 默认为 false: A/4-1-send-message.md:24
- 结果存入 artifacts: A/3-3-artifact-and-chunks.md:10
- 其他调用方的任务返回 TaskNotFoundError: A/6-1-security-schemes-and-in-task-authorization.md:40

## 实用提示 (tips, 4 bullets)
- 为每条消息生成新的 messageId: A/3-1-message.md:12, A/3-1-message.md:40
- 客户端发送 ROLE_USER，服务端发送 ROLE_AGENT: A/3-1-message.md:20
- 状态检查将 historyLength 设为 0: A/4-3-get-task-and-list-tasks.md:14-18
- 调用可选能力前先读取名片并检查能力标志: A/2-2-discovery-and-supported-interfaces.md:60
