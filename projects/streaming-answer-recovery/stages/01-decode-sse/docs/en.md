# 将分块字节解码为完整事件

> 让 UTF-8 与 SSE 帧解析跨越任意传输边界保持完整。

**Type:** Build
**Languages:** TypeScript, Go
**Stage:** 第 1 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

构建一个增量式 UTF-8 解码器与行解析器。即使分隔符或多字节字符跨块拆分，也要正确处理 LF、CRLF 与 CR。空行会派发数据；仅到达 EOF 本身不会派发。注释会被忽略。多个 data 字段以换行符拼接。

## 推演示例

将字符 é 的两个字节拆分为两次 push 传入。不应出现替换字符。`id: 1`、`data: Caf` 与一个空行会派发一个事件。没有携带新 id 的事件继承前一个 id；空 id 会将其重置。

```figure
pj-streaming-answer-recovery-1
```

## 实现契约

`new SSEDecoder().push(bytes:Uint8Array,final=false):Event[]`，其中 Event 为 `{id,event,data}`。默认事件类型为 message。忽略包含 NUL 的 id 值。最终刷新时拒绝截断的 UTF-8 序列并丢弃未派发的数据。本子集忽略 retry 字段。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py streaming-answer-recovery --init /tmp/streaming-answer-recovery-work
python3 scripts/project_test.py streaming-answer-recovery --stage 1 --path /tmp/streaming-answer-recovery-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

尝试输入一个末尾不带空行的 data 行。解释为何过早派发该行会导致显示不完整的 JSON。

[WHATWG 服务器发送事件（SSE）](https://html.spec.whatwg.org/multipage/server-sent-events.html)。
