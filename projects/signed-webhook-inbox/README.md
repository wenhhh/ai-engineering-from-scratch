# 签名 Webhook 收件箱（Signed Webhook Inbox）

帮助开发者将外部事件送入智能体工作流，同时既不丢失重试投递，也不接受被篡改的载荷。针对原始请求体校验原创签名方案，强制执行时间戳边界，并在调度分发前持久化稳定的投递标识。导出 HTTP 接收端与重放 CLI，明确区分传输层重试与新的业务事件。

仅使用标准库。共四个阶段，约八小时。评分器会检验 Go 实现。

## 构建路线

1. [保留原始字节与投递标识](stages/01-preserve-delivery/docs/en.md)
2. [校验签名与时间戳边界](stages/02-verify-authenticity/docs/en.md)
3. [通过持久化收件箱对重试去重](stages/03-durable-deduplication/docs/en.md)
4. [附带处理回执重放已接受的投递](stages/04-replay-receipts/docs/en.md)

```bash
python3 scripts/project_test.py signed-webhook-inbox --init /tmp/signed-webhook-inbox-work
python3 scripts/project_test.py signed-webhook-inbox --stage 1 --path /tmp/signed-webhook-inbox-work --strict
python3 scripts/project_test.py signed-webhook-inbox --all --solution --strict
```

全新的起始代码在完成实现前会测试失败。运行参考解答永远不会授予学习者完成证书。

## 运行并检查真实接收端

```bash
cd projects/signed-webhook-inbox/solution
go run . --mode demo
```

自动结束的演示程序会向回环接收端发送真实的 HTTP 投递：原始投递、传输重试以及一个单字节篡改的请求体。它预期依次返回状态码 202,200,401，随后重新打开已持久化的投递记录，并以相同的运行 ID 显式重放已接受的请求体两次。第二次重放会复用处理回执。

若要使用你自己的持久化收件箱，请通过环境变量管理器经由 WEBHOOK_SECRET 提供至少 16 字节的共享密钥。切勿将真实密钥写入命令历史或源文件中。

```bash
go build -o /tmp/webhook-inbox .
/tmp/webhook-inbox --mode serve --dir /tmp/my-webhook-inbox --listen 127.0.0.1:8141 --seconds 120
/tmp/webhook-inbox --mode sign --id delivery-1 --timestamp 1770000000 --body fixtures/event.json
/tmp/webhook-inbox --mode inspect --dir /tmp/my-webhook-inbox --id delivery-1
/tmp/webhook-inbox --mode replay --dir /tmp/my-webhook-inbox --id delivery-1 --run review-1
```

在签名实时投递时请使用当前的 Unix 时间戳；上方固定时间戳仅用于演示请求头格式。发送精确的文件字节，并附上返回的 X-Delivery-ID、X-Timestamp 与 X-Signature 请求头。接收端会打印其监听 URL，并在有限存活期结束后退出。返回 202 成功状态码表示已认证的字节已持久化接收，并不代表业务动作已经执行。

原创的 v1 方案使用 HMAC-SHA256 对时间戳、投递标识与原始请求体进行认证。它并非与某个第三方服务商兼容的签名格式。磁盘条目以 base64 形式保留原始载荷；这些文件属于私有证据，而非经过脱敏的助手上下文。新建文件仅使用所有者权限。

本地持久化使用 fsync 与原子硬链接，不会覆盖既有的标识记录。若文件系统缺乏这些能力则会失败报错。崩溃后可能会残留待处理的临时文件，但它们不会被视为已接受的条目。处理回执是本地 JSON 产物，并不证明外部产生了恰好一次（exactly-once）的副作用。业务事件 ID 与传输投递 ID 始终保持分离。

[Go HMAC](https://pkg.go.dev/crypto/hmac)、[Go 文件操作](https://pkg.go.dev/os) 与 [Go HTTP](https://pkg.go.dev/net/http) 文档介绍了本项目中使用的原语。

## 完成证据

```bash
python3 scripts/project_test.py signed-webhook-inbox --all --path /tmp/signed-webhook-inbox-work --strict --report /tmp/signed-webhook-inbox-result.json
```

本地报告属于未签名的自报证据。可编辑图表仅计算说明性数值；CLI 才会运行真实实现。
