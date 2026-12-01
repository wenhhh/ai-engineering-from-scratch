# 校验获胜响应并统计迟到工作量

> 快速返回的错误不能胜出，且客户端取消只是一种观测信号，而非计费保证。

**Type:** Build
**Languages:** Go
**Stage:** 3 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

只有状态码为 HTTP 200 且包含非空 JSON value 的响应才能胜出。最多读取 64KiB 响应体。在产生获胜者后，发出取消请求并最多用 100ms 收集尚未结束的客户端观测结果；若该宽限期到期，则记为未观测到的尝试。在获胜者之后到达的尝试即使因取消而结束，也标记为迟到（late）。

## 推演示例

1ms 返回 HTTP 500 的主端点不会击败 15ms 返回有效 JSON 的备用端点；获胜者是索引 1。在客户端取消请求后，测试夹具仍可能继续完成主端点的服务端工作。

```figure
pj-hedged-request-lab-3
```

## 实现契约

`ValidBody(status int,body []byte)(string,error)`；`Read(ctx,client,endpoint,index) Attempt`。Attempt 记录 status、valid、cancelled、late、elapsedMs 以及可选的 value/error。Receipt 区分 cancelRequested 与 unobserved。没有任何客户端结果能够证明服务端计算已经停止。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py hedged-request-lab --init /tmp/hedged-request-lab-work
python3 scripts/project_test.py hedged-request-lab --stage 3 --path /tmp/hedged-request-lab-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

使用一个故意忽略请求取消的端点。将客户端记录的 cancelled 次数与夹具的已完成工作计数器进行对比。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
