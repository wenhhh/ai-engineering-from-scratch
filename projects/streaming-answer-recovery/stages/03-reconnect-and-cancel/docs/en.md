# 处理重连与取消

> 从最后一个已接受的事件之后恢复，而非最后一个残缺字节。

**Type:** Build
**Languages:** TypeScript, Go
**Stage:** 第 3 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

Go 以每次 3 字节的写入方式提供原创 SSE 流，并刻意在字符 é 传输到一半时关闭第一次请求。TypeScript 的 connect 在下一次请求时发送 Last-Event-ID，创建全新的解码器，保留已接受的回答状态，并处理 AbortSignal 取消。

## 推演示例

第一次连接接受事件 1 后因截断的 UTF-8 错误而结束：text 为 Caf，status 为 interrupted，lastID 为 1。重连时发送 Last-Event-ID:1。Go 从事件 2 起输出后续内容，最终只生成一次 Café、一条引用以及 completed 状态。

```figure
pj-streaming-answer-recovery-3
```

## 实现契约

TypeScript 的 `connect(url,state,onState,signal?):Promise<Answer>` 将每次连接的数据量限制在 1 MiB 以内，并将故障标记为 interrupted。在收到格式错误的数据、触发取消或应用层完成之后取消并释放响应读取器，确保失败的流不会保持打开状态。Go 包含 `Encode(StreamEvent)([]byte,error)`、`After(events,last)([]StreamEvent,error)`、`Handler(events)http.Handler`。其中不隐藏任何自动重连循环；由调用方决定每一次连接。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py streaming-answer-recovery --init /tmp/streaming-answer-recovery-work
python3 scripts/project_test.py streaming-answer-recovery --stage 3 --path /tmp/streaming-answer-recovery-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

在两个事件之间中止连接。已取消的回答必须保留其草稿文本，且在用户点击恢复时绝不能重新连接。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
