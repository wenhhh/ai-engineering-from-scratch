# 解析事件与工作负载快照

> 将事件发生时间与你捕获导出快照的观测时间区分开。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 1 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

从导出的 Kubernetes JSON 列表中解析包含 observedAt 以及 events.items 和 workloads.items 的快照包。保留 core/v1 Event 的核心子集。使用 firstTimestamp 与 lastTimestamp，若缺失则回退至 eventTime 或 metadata.creationTimestamp；series 字段提供最新的计数（count）与 lastObservedTime。

## 示例推演

所编写的警告事件发生在 12:00 到 12:03 之间，而快照包的观测时间是 12:05。它指向 pod-old，而不只是可复用的名称 gallery-7-a。工作负载对象仅保留对象标识、所有者 UID（owner UID）以及 Deployment 修订版本注解。

```figure
pj-kubernetes-event-storyboard-1
```

## 实现契约

`Parse([]byte)(Bundle,error)`。拒绝超过 1 MiB 的文件、尾随 JSON、缺失的 items 数组、无效时间戳、小于 1 的 count、重复的工作负载 UID 以及缺失的事件/对象 UID。缺失的 count 默认为 1。未知的 Kubernetes 字段将被刻意忽略。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --init /tmp/kubernetes-event-storyboard-work
python3 scripts/project_test.py kubernetes-event-storyboard --stage 1 --path /tmp/kubernetes-event-storyboard-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

使用 kubectl get events -A -o json 与相关工作负载命令导出新的集群快照。不要从事件时间戳反推观测时间。

[Kubernetes 核心 Event API](https://kubernetes.io/docs/reference/kubernetes-api/core/event-v1/)。
