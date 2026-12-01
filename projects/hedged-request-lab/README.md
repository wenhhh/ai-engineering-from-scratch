# 对冲请求实验台（Hedged Request Lab）

帮助客户端开发者评估针对安全读操作的延迟重复请求（对冲请求）。仅在可配置的延迟过后发送第二次尝试、采纳第一个有效响应，并将取消请求、迟到完成与服务端重复工作量分别记录。从可控本地端点导出有界 HTTP 客户端以及延迟与工作量对比报告。

仅使用标准库。共四个阶段，约八小时。评分器会直接测试 Go 实现。

## 构建项目

1. [测量安全读请求的延迟](stages/01-measure-safe-reads/docs/en.md)
2. [调度延迟重复请求尝试](stages/02-schedule-duplicate/docs/en.md)
3. [校验获胜响应并统计迟到工作量](stages/03-validate-and-account/docs/en.md)
4. [导出延迟与重复工作量权衡报告](stages/04-export-tradeoffs/docs/en.md)

```bash
python3 scripts/project_test.py hedged-request-lab --init /tmp/hedged-request-lab-work
python3 scripts/project_test.py hedged-request-lab --stage 1 --path /tmp/hedged-request-lab-work --strict
python3 scripts/project_test.py hedged-request-lab --all --solution --strict
```

在你完成实现之前，全新的起始代码会失败。运行参考解答绝不会发放学习者完成证书。

## 运行可控端点对比实验

```bash
cd projects/hedged-request-lab/solution
go run . --samples 3 --delay-ms 10 --out /tmp/hedge-report.json
python3 -c 'import json; r=json.load(open("/tmp/hedge-report.json")); print("call ratio",r["hedgedCalls"]/r["baselineCalls"],"server work",r["fixtureWork"])'
```

这个自动退出的演示程序会运行真实的本地回环 HTTP 端点，包含一个 80ms 延迟的主端点与一个 5ms 延迟的备用端点。它对比基线请求与对冲请求获胜者的延迟、发起的调用数以及服务端工作量。服务端处理函数在客户端取消后仍有意继续运行，因此完成计数能清楚展示为什么客户端取消一次请求并不证明节省了计算资源或计费成本。

对于声明为安全的读操作可复用 `Hedged`，或者向 CLI 传入 `--primary URL --secondary URL`。每个端点必须返回 HTTP 200 及 JSON `{value:"nonempty string"}`。调用方负责保证各端点之间的数据版本与语义等价。默认客户端禁止重定向；库函数允许传入显式提供的 http.Client。

每次操作最多执行两次 GET 尝试，响应体上限为 64KiB，每次操作有两秒总上限，获胜后的尾随观测上限为 100ms。第 1 版凭据区分获胜延迟、尝试次数、取消请求、观测到的取消完成、迟到观测以及未观测到的客户端尝试。本地百分位数仅作示例观测，不构成对外部服务性能的声明。

[Go contexts](https://pkg.go.dev/context)、[Go HTTP](https://pkg.go.dev/net/http) 与 [HTTP 安全方法](https://www.rfc-editor.org/rfc/rfc9110.html#name-safe-methods)界定了库边界。

## 完成凭据

```bash
python3 scripts/project_test.py hedged-request-lab --all --path /tmp/hedged-request-lab-work --strict --report /tmp/hedged-request-lab-result.json
```

本地报告是未签名的自我申报凭据。可编辑交互图计算的是示例数值；命令行程序运行的才是真实实现。
