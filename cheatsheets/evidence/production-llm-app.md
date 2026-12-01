# Evidence: cheatsheets/production-llm-app.md

缩写: L13 = phases/11-llm-engineering/13-production-app, L29 = phases/17-infrastructure-and-production/29-model-demo-interfaces, SAR = projects/streaming-answer-recovery, GW = projects/llm-gateway-with-fallbacks. d = docs/en.md, pa = code/production_app.py, m = code/main.py.

## 课程实战任务 (task-table, 8)
- pip install fastapi uvicorn: L13/d:1075
- uvicorn production_app:app --host 0.0.0.0 --port 8000 --workers 4 启动 4 个工作进程: L13/d:1119, 1122
- LLM_MODEL 环境变量覆盖及注册表 gpt-4o: L13/pa:19, L13/pa:24
- python3 code/main.py --serve: L29/d:478
- export DEMO_ACCESS_TOKEN: L29/d:476
- curl POST /api/predict 传入 {"text": "ok"}: L29/d:446-447, L29/d:458-459
- curl -N POST /api/stream: L29/d:469-470
- python3 -m unittest discover -s code/tests -v: L29/d:484

## 请求处理流水线 (architecture, 8 nodes, 7 edges)
- 客户端（web、mobile、API）与 API 网关鉴权限流: L13/d:43, L13/d:44
- 输入护栏检测注入并执行 PII 脱敏为 REDACTED: L13/pa:299-321, 315
- 提示词路由选择模板与 A/B 版本: L13/d:45, L13/pa:167-175
- 语义缓存阈值 0.92: L13/d:46, L13/pa:440
- LLM 调用包含重试与回退链: L13/pa:374, L13/pa:407
- 输出护栏替换违规文本: L13/pa:491-493
- 响应输出含评估日志、成本与 SSE: L13/d:49-51
- 流水线连线（缓存未命中转 LLM）: L13/d:53-60, 57

## 带退避的重试机制 (annotated-code, 11 lines)
- call_llm_with_retry 函数签名与重试循环: L13/pa:374-376
- 捕获 (ConnectionError, TimeoutError) 后按 min(2 ** attempt + random.uniform(0, 1), 10) 休眠: L13/pa:397-402
- 重试耗尽抛出 ConnectionError: L13/pa:404
- call_with_fallback 优先主模型并遍历 FALLBACK_CHAIN: L13/pa:43, L13/pa:407-419

## 故障处理策略 (troubleshooting, 8)
- API 429 退避重试并入队: L13/d:135
- API 500 重试 3 次后切回退模型: L13/d:136
- API 超时 30 秒重试一次并缩短提示词、换小模型: L13/d:137
- 输出畸形时将错误信息写入提示词重试: L13/d:138, L13/d:129
- 护栏拦截不重试并解释原因: L13/d:139
- 向量库故障跳过 RAG 上下文: L13/d:140
- 缓存故障直接调用 LLM: L13/d:141
- 全部模型失败先取缓存再致歉: L13/d:146, L13/pa:421-422

## 代码中的默认阈值 (defaults, 8)
- similarity_threshold 0.92: L13/pa:208
- ttl_seconds 3600: L13/pa:208
- max_entries 10000: L13/pa:208
- max_retries 3: L13/pa:374
- MAX_CHARS 500: L29/m:32
- MAX_BODY_BYTES 4096: L29/m:33
- BUCKET_CAPACITY 5 与 REFILL_PER_SECOND 0.5: L29/m:35-36
- DAILY_CALL_CAP 2000 超限返回 503: L29/m:37, 371

## 演示接口错误码 (command-table, 8)
- 413 body_too_large: L29/d:79
- 408 request_timeout: L29/d:80
- 415 unsupported_media_type: L29/d:81
- 400 bad_json: L29/d:82
- 422 text_too_long: L29/d:83, L29/m:160
- 422 control_characters: L29/d:83, L29/m:163
- 429 rate_limited 附带 Retry-After: L29/m:360-361
- 503 usage_cap_reached 附带 Retry-After: L29/m:371-372

## SSE 传输格式 (annotated-code, 8 lines)
- text/event-stream 与空行分隔事件: L29/d:106
- token 与 done 事件格式: L29/d:109-116

## 恢复中断的流式回答 (flow, 7)
1. SSEDecoder 拼接拆分 UTF-8 字节: SAR/solution/main.ts:2, SAR/README.md:3
2. 连续正整数 ID 校验与 noncontiguous 报错: SAR/README.md:34, SAR/solution/main.ts:75-80
3. 重复 ID 同数据忽略、异数据抛错: SAR/solution/main.ts:68-72
4. text、citation、complete 类型及 http/https 校验: SAR/README.md:34, SAR/solution/main.ts:85-101
5. complete 前断流设为 interrupted: SAR/solution/main.ts:162-164
6. 重连携带 Last-Event-ID 请求头: SAR/solution/main.ts:134, SAR/README.md:30
7. trace 写入 schemaVersion 1 并支持 replay: SAR/solution/main.ts:180-187, SAR/README.md:36

## 网关回退策略对比 (comparison, 4 rows)
- ClassifyStatus 返回 success、retry、terminal: GW/solution/stage2.go:8, 11, 13
- 2xx 成功、429/5xx 重试切换、其余终止、取消即停: GW/README.md:52
- 路由状态 exhausted、cancelled、completed、terminal-error: GW/solution/stage4.go:23, 26, 63, 67
- 失败返 502、取消返 504、成功返上游正文: GW/solution/config.go:202-204, GW/README.md:54

## 网关服务商配置文件 (annotated-code, 7 lines)
- primary 与 backup url 配置: GW/solution/fixtures/providers.example.json:5, 10
- key_env ORCHARD_BACKUP_KEY 表示环境变量名: GW/solution/fixtures/providers.example.json:12, GW/README.md:33
- max_attempts 2、max_response_bytes 65536、timeout_ms 4000: GW/solution/fixtures/providers.example.json:15-17
- 允许范围 1-16、16 MiB、1-5000 整条路由及每服务商一次: GW/README.md:50

## 实战项目任务 (task-table, 7)
- --init /tmp/<project>-work: SAR/README.md:15, GW/README.md:15
- --stage 1 --path --strict: SAR/README.md:16, GW/README.md:16
- python3 demo.py 演练断流与恢复: SAR/README.md:24-30
- node --experimental-strip-types cli.ts URL /tmp/trace.json: SAR/README.md:32
- go run . 演练主节点 503 后切换备用: GW/README.md:25-29
- go run . --config /tmp/providers.json --listen 127.0.0.1:8088: GW/README.md:37
- curl --fail-with-body ... --data-binary @fixtures/request.json: GW/README.md:43

## 生产目标与上线清单 (tips, 5)
- P50 低于 2 秒，P99 低于 10 秒: L13/d:163-164
- 缓存命中率超 30%，拦截率低于 5%: L13/d:165-166
- 单次请求成本低于 $0.01: L13/d:167
- 每分钟 10 至 50 次请求限流: L13/d:247
- 100 并发用户压测: L13/d:260

## 常见问题 (qa, 3)
- EventSource 仅支持 GET 会将参数暴露在 URL 日志: L29/d:119
- 200 后报错改在流中发送 error 事件: L29/d:121
- 错误体包含 code、message、hint、request_id: L29/d:142-145
