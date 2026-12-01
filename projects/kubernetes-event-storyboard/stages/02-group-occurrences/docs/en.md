# 在保留时间戳的前提下分组重复事件

> 先对同一事件快照去重，再汇总不同事件序列。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 2 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

同一事件 UID 的重复导出属于同一个事件序列的快照。保留它们的最大计数（count）并取时间范围的并集。随后按对象 UID、reason 和 type 对不同的事件 UID 进行分组，并对它们的计数求和。按发生时间与对象标识排序。代表对象引用取字典序最小的首个事件 UID 对应的引用，同时 eventUIDs 保留所有参与汇总的事件标识。

## 示例推演

event-fail 的两份快照计数分别为 2 和 4，最终计入 4 而非 6。另一个具有相同 reason、计数为 1 的不同事件 UID 使分组总计数变为 5。具有新 UID 的同名 Pod 会形成单独的一行。

```figure
pj-kubernetes-event-storyboard-2
```

## 实现契约

`Group(Bundle)([]Row,error)`。每一行保留 object、reason、type、count、firstOccurrence、lastOccurrence、observedAt 与排序后的 eventUIDs。若同一事件 UID 被复用于不同对象、reason 或 type，则拒绝。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --init /tmp/kubernetes-event-storyboard-work
python3 scripts/project_test.py kubernetes-event-storyboard --stage 2 --path /tmp/kubernetes-event-storyboard-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

当两条事件消息具有相同 reason 时，会丢失哪些证据？请说明为何这份紧凑报告无法替代原始事件导出。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有夹具和实现均为原创。
