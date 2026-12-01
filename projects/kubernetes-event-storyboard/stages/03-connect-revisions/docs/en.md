# 将证据关联到工作负载修订版本

> 沿所有者 UID 追踪，而不根据名称猜测。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 3 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

将对象 UID 映射到工作负载快照，并沿 ownerReferences 向上追溯，直到找到修订版本注解。通过 visited 集合避免循环导致死循环。只能附加唯一一个明确的修订版本；缺失或相互冲突的修订版本均保持为未知。排查方向是基于 reason 给出的建议，绝不是因果定论。

## 示例推演

pod-old 拥有一条指向修订版本为 7 的 rs-7 的边。pod-new 链接到修订版本为 8 的 rs-8。缺少所有者快照时会将修订版本留空；不要用同名工作负载来替代。

```figure
pj-kubernetes-event-storyboard-3
```

## 实现契约

`Connect(rows []Row,workloads []Workload) []Row` 返回附带可选 revision 与 investigation 文本的行副本。它不会修改输入切片。修订版本注解键为 deployment.kubernetes.io/revision。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --init /tmp/kubernetes-event-storyboard-work
python3 scripts/project_test.py kubernetes-event-storyboard --stage 3 --path /tmp/kubernetes-event-storyboard-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

添加具有冲突修订版本注解的 Deployment 对象，观察程序如何保守地输出未知结果。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有夹具和实现均为原创。
