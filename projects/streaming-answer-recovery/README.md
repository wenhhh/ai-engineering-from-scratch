# 流式回答恢复器（Streaming Answer Recovery）

为集成助手输出的开发者构建浏览器回答视图与本地事件流。处理拆分的 UTF-8 字节、事件 ID、重连、取消与部分引用。明确区分中断的草稿与已完成的回答，并提供可下载的事件追踪记录以复现渲染故障。

仅使用标准库。共四个阶段，约八小时。评分器会检验 TypeScript 与 Go 实现。

## 构建路线

1. [将分块字节解码为完整事件](stages/01-decode-sse/docs/en.md)
2. [按稳定标识渲染文本与引用](stages/02-stable-answer-state/docs/en.md)
3. [处理重连与取消](stages/03-reconnect-and-cancel/docs/en.md)
4. [导出并重放中断回答的追踪记录](stages/04-trace-and-component/docs/en.md)

```bash
python3 scripts/project_test.py streaming-answer-recovery --init /tmp/streaming-answer-recovery-work
python3 scripts/project_test.py streaming-answer-recovery --stage 1 --path /tmp/streaming-answer-recovery-work --strict
python3 scripts/project_test.py streaming-answer-recovery --all --solution --strict
```

全新的起始代码在完成实现前会测试失败。运行参考解答永远不会授予学习者完成证书。

## 运行真实的中断流

```bash
cd projects/streaming-answer-recovery/solution
python3 demo.py
node --experimental-strip-types build-browser.ts /tmp/stream-browser
```

演示程序会构建 Go 测试夹具、启动有限存活期的回环服务器、读取其 URL，并运行 TypeScript 客户端两次。第一次输出在事件 1 处中断为 Caf。恢复连接时会发送 Last-Event-ID:1 并完整拼出 Café，且不会出现重复文本。已被接受的事件追踪记录会写入 /tmp/aiefs-answer-trace.json，并由真实的状态归约器重放。

针对你自己的 SSE 端点：`node --experimental-strip-types cli.ts URL /tmp/trace.json`。CLI 最多建立两次连接。若需在浏览器中集成，请从生成的 answer.js 导入 `mount` 并传入同源 SSE URL 进行挂载，或在你自己的服务器上配置 CORS。如需完整本地浏览器运行，请执行 `go run . --listen 127.0.0.1:8137 --seconds 120 --web /tmp/stream-browser` 并打开 localhost:8137。Go 夹具在同一源下提供生成的页面与 /events 接口；它不授予跨域访问权限。有限服务器会在请求的存活时间结束后退出。

SSE 解析器支持 UTF-8、CR/LF 分帧、注释、data 字段、事件类型与持久化的最后 ID。它会忽略 retry 字段；重连策略由调用方决定。原创的回答协议要求连续的正整数事件 ID 以及类型为 text/citation/complete 的载荷。这是一套教学协议，并非针对某特定 LLM 服务商的适配器。

追踪模式版本 1 包含已接受的事件与状态。它可复现渲染状态，包括已中断或已取消的回答；它不保留残缺的传输字节。completed 状态要求必须存在显式的 complete 事件。[WHATWG SSE](https://html.spec.whatwg.org/multipage/server-sent-events.html) 规范定义了分帧与恢复字段。

## 完成证据

```bash
python3 scripts/project_test.py streaming-answer-recovery --all --path /tmp/streaming-answer-recovery-work --strict --report /tmp/streaming-answer-recovery-result.json
```

本地报告属于未签名的自报证据。可编辑图表仅计算说明性数值；CLI 才会运行真实实现。
