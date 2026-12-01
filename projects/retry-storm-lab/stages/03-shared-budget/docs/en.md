# 强制执行共享重试预算与服务端延迟

> 限制跨客户端的总尝试次数，而不只是单个请求。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 3 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

为 Replay 添加跨已调度重试的共享上限。由互斥锁保护的 Budget 通过 Take 在实时 goroutine 之间最多放行声明数量的尝试。将 Retry-After 解析为非负整数秒或 HTTP 日期。过去的 HTTP 日期产生零延迟。

## 推演示例

20 个客户端各自允许最多 4 次尝试，但值为 12 的共享预算会将仿真总调用数限制在 32 次。在仿真模式下准入按调度顺序确定性执行，在实时模式下则取决于 goroutine 的执行顺序。

```figure
pj-retry-storm-lab-3
```

## 实现契约

`NewBudget(n int)*Budget`；`(*Budget).Take()bool`；`ServerDelay(value string,now time.Time)(time.Duration,error)`。无效值会失败报错。实时模式下若服务端要求的延迟超过 MaxMS，应停止该请求，而不是早于指示时间重试。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py retry-storm-lab --init /tmp/retry-storm-lab-work
python3 scripts/project_test.py retry-storm-lab --stage 3 --path /tmp/retry-storm-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

进程内的互斥锁并不是集群范围的分布式预算。在跨进程共享此策略之前，应先定义集中式的准入控制协议。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
