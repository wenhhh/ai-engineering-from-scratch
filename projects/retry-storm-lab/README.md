# 重试风暴实验室（Retry Storm Lab）

帮助 SDK 作者在大量客户端同时失败时选择合适的重试行为。先针对确定性服务模型重放并发客户端，比较有界退避、抖动与共享重试预算，再针对本地 HTTP 夹具运行同一策略。最后结合可复用的客户端策略导出放大效应与恢复时间线。

仅使用标准库。共四个阶段，约八小时。评分器会检验 Go 与 TypeScript 实现。

## 构建路线

1. [用确定性时钟建模并发失败](stages/01-deterministic-service/docs/en.md)
2. [比较有界退避与抖动](stages/02-bounded-jitter/docs/en.md)
3. [强制执行共享重试预算与服务端延迟](stages/03-shared-budget/docs/en.md)
4. [针对本地 HTTP 服务重放](stages/04-local-http-replay/docs/en.md)

```bash
python3 scripts/project_test.py retry-storm-lab --init /tmp/retry-storm-lab-work
python3 scripts/project_test.py retry-storm-lab --stage 1 --path /tmp/retry-storm-lab-work --strict
python3 scripts/project_test.py retry-storm-lab --all --solution --strict
```

全新的起始代码在完成实现前会测试失败。运行参考解答永远不会授予学习者完成证书。

## 运行受控对比

```bash
cd projects/retry-storm-lab/solution
go run . --clients 20 --budget 60 --jitter=false --out /tmp/synchronized.json
go run . --clients 20 --budget 60 --jitter=true --seed 7 --out /tmp/jittered.json
go run . --clients 20 --budget 12 --seed 7 --out /tmp/retry.json
node --experimental-strip-types cli.ts /tmp/retry.json /tmp/amplification.json
go run . --local-http --clients 20 --budget 12 --out /tmp/retry-wire.json
node --experimental-strip-types cli.ts /tmp/retry-wire.json
python3 demo.py
```

使用 --base-ms、--max-ms 和 --attempts 设置策略边界。仿真参数 --fail-until-ms 和 --capacity 用于调整故障窗口与每毫秒容量。--jitter=false 保留同步指数等待；--jitter=true 应用带种子的离散分布。

仿真器是一个离散的、精确到毫秒的容量模型。真实回环夹具会对每个客户端先返回一次 503，随后返回 200；它不模拟外部服务的容量。JSON 模式对两者加以区分。TypeScript 会读取 Go 输出的回执、校验全部计数器并导出放大时间线。

配合你的上下文、有界 http.Client 和 URL 即可复用 Go `Fetch` 客户端。它仅执行 GET 请求，返回每次观测到的尝试，且不重试传输错误或未列出的状态码。若服务端 Retry-After 超过策略上限，则会结束该请求。重定向行为和连接限制由传入的 HTTP 客户端控制。取消操作会终止等待，但不能证明上游工作已经停止。默认的 Local 适配器为每个客户端设置两秒的截止时间。

预算位于进程内，由夹具中的客户端共享。它从不声称支持事务性回滚或跨进程协调。实时模式下的峰值对齐每个客户端各自的经过时钟，而仿真模式下的峰值共享同一个精确时钟。[RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after) 规定了 Retry-After 语义。

## 完成证据

```bash
python3 scripts/project_test.py retry-storm-lab --all --path /tmp/retry-storm-lab-work --strict --report /tmp/retry-storm-lab-result.json
```

本地报告属于未签名的自报证据。可编辑图表仅计算说明性数值；CLI 才会运行真实实现。
