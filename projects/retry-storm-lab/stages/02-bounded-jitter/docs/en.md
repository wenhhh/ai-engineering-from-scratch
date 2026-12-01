# 比较有界退避与抖动

> 用可复现的客户端专属序列分散已调度的重试。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 2 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

第 n 次重试前的退避从 BaseMS 开始并按指数翻倍，直到达到上限 MaxMS。抖动会依据客户端、尝试次数和种子，在 [0,cap] 区间内确定性地选择一个整数。该算术序列是用于教学可复现性的工具，而非密码学随机数生成器。

## 推演示例

基准为 10、上限为 25 且不启用抖动时，会生成 10,20,25,25。启用抖动后，每个客户端都可以调度出不同的延迟。零延迟属于合法的全抖动结果，且可能放大同一时间桶的负载。

```figure
pj-retry-storm-lab-2
```

## 实现契约

`Delay(p Policy,client,attempt int) int`，其中第一次重试等待的 attempt 编号从 1 开始。使用 uint64 对 ((client+1)*1103515245 + attempt*12345 + seed) 进行混合：与 x>>16 异或，乘以 2246822519，与 x>>13 异或，再对 (cap+1) 取模。`Validate` 会拒绝无效边界。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py retry-storm-lab --init /tmp/retry-storm-lab-work
python3 scripts/project_test.py retry-storm-lab --stage 2 --path /tmp/retry-storm-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

使用相同的种子运行两次并对比精确时间线，然后再更改种子。在得出性能结论之前，先报告不同种子下的分布情况。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
