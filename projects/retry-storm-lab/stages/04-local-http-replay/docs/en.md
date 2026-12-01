# 针对本地 HTTP 服务重放

> 发起真实 HTTP 请求并独立校验导出的计数器。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 4 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

Fetch 支持上下文取消、429/502/503/504 可重试状态码以及共享预算，执行有界 GET 请求。Local 会针对回环服务器运行并发客户端，该服务器对每个客户端先返回一次 503，随后返回成功。TypeScript 会从导出的追踪记录中独立重建计数器与毫秒级时间桶。

## 推演示例

以 20 个客户端和预算 12 运行 local-http。夹具会收到 20 个初始请求以及最多 12 个重试请求。报告将这次实测的回环运行与确定性仿真区分开来。

```figure
pj-retry-storm-lab-4
```

## 实现契约

`Fetch(ctx,*http.Client,url,id,Policy,*Budget)([]Attempt,error)`；`Local(Policy,clients,budget)(Report,error)`。TypeScript 的 `analyze(text)` 在计算放大倍数之前，会检查连续的尝试编号、客户端边界、成功终态与计数器一致性。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py retry-storm-lab --init /tmp/retry-storm-lab-work
python3 scripts/project_test.py retry-storm-lab --stage 4 --path /tmp/retry-storm-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

实时模式下的毫秒桶使用每个客户端启动以来的经过时间，因此应将峰值视为对齐客户端后的近似证据。本地结果不能证明任何外部服务的容量。

[HTTP Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after) 与 [Go HTTP](https://pkg.go.dev/net/http)。
