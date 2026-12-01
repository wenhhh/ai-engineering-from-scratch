# 按稳定标识渲染文本与引用

> 使重复投递无害，同时保留未完成状态。

**Type:** Build
**Languages:** TypeScript, Go
**Stage:** 第 2 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

回答协议在 SSE 之上增加了连续的正整数 ID 与 JSON 载荷。text 事件追加内容，citation 事件添加带标签的 HTTP(S) URL，complete 事件将回答标记为已完成。相同的重复 ID 会被忽略；相互冲突的重复载荷、ID 断层以及完成后的后续事件都会失败报错。

## 推演示例

事件 1 追加 Caf。重放事件 1 不会产生任何变化。事件 2 追加 é 与更多文本。出现 citation 并不代表回答完成。在 complete 事件到达之前，回答一直保持草稿状态。

```figure
pj-streaming-answer-recovery-2
```

## 实现契约

`initial():Answer`；`apply(state,event):Answer`。Answer 包含 text、citations、status、lastID 与 accepted events。`interrupt(state)` 保留文本并将状态标记为 interrupted。`cancel(state)` 将未完成的回答标记为 cancelled；已取消的回答会忽略后续事件。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py streaming-answer-recovery --init /tmp/streaming-answer-recovery-work
python3 scripts/project_test.py streaming-answer-recovery --stage 2 --path /tmp/streaming-answer-recovery-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

注入一个 javascript: 引用并在渲染之前将其拒绝。引用文本属于内容数据，应使用 textContent 进行渲染。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
