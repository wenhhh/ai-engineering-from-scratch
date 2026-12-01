# 用确定性时钟建模并发失败

> 在离散事件重放中让聚合重试负载清晰可见。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 1 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

重放所有从零时刻开始的客户端。当时间早于 failUntil 或该精确毫秒内的请求数超过 capacity 时，服务端返回 503。按时间优先、客户端 ID 次之的顺序排列已调度的尝试。一旦成功即结束该客户端。所提供的固定 Delay 脚手架用于支持本阶段；更丰富的退避策略将在下一阶段引入。

## 推演示例

3 个客户端、容量为 2 且 failUntil=0 时，会产生两次初始成功与一次 503。若允许 1 次尝试，报告中包含 3 次调用和 2 次成功。初始调用绝不计入重试次数。

```figure
pj-retry-storm-lab-1
```

## 实现契约

`Replay(clients,failUntil,capacity int,p Policy,budget int)(Report,error)`。Policy 字段包括 BaseMS、MaxMS、Attempts、Jitter、Seed。版本 1 的报告包含 mode、clients、calls、successes、retries 和 timeline。限制范围：clients 为 0..1000，attempts 为 1..10，capacity 为正整数，时间与 budget 为非负整数。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py retry-storm-lab --init /tmp/retry-storm-lab-work
python3 scripts/project_test.py retry-storm-lab --stage 1 --path /tmp/retry-storm-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

将最繁忙的精确毫秒时间桶与总放大倍数进行对比。这两个指标回答的是关于负载的不同问题。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
