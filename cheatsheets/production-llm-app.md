---
id: production-llm-app
title: 发布生产级大语言模型应用
code: SP
subtitle: 请求流水线、退避重试、回退链、SSE 流式响应、断点恢复、演示限流与回退网关。
hue: 15
sources: phases/11-llm-engineering/13-production-app, phases/17-infrastructure-and-production/29-model-demo-interfaces, projects/streaming-answer-recovery, projects/llm-gateway-with-fallbacks
source_hash: 55ab30194be15d70
---

## 课程实战任务
type: task-table
span: 2
from: phases/11-llm-engineering/13-production-app/docs/en.md, phases/11-llm-engineering/13-production-app/code/production_app.py, phases/17-infrastructure-and-production/29-model-demo-interfaces/docs/en.md, phases/17-infrastructure-and-production/29-model-demo-interfaces/code/main.py

| 任务 | 代码 |
|---|---|
| 安装服务端基础栈 | `pip install fastapi uvicorn` |
| 以 4 个工作进程启动应用 | `uvicorn production_app:app --host 0.0.0.0 --port 8000 --workers 4` |
| 指定主选模型 | `LLM_MODEL=gpt-4o` |
| 启动演示服务器 | `python3 code/main.py --serve` |
| 配置访问令牌鉴权 | `export DEMO_ACCESS_TOKEN=<token>` |
| 发送单次预测请求 | `curl -s -X POST http://127.0.0.1:8000/api/predict -H 'Content-Type: application/json' -d '{"text": "ok"}'` |
| 监听 SSE 事件流 | `curl -N -X POST http://127.0.0.1:8000/api/stream -H 'Content-Type: application/json' -d '{"text": "<text>"}'` |
| 运行演示界面单元测试 | `python3 -m unittest discover -s code/tests -v` |

## 请求处理流水线
type: architecture
from: phases/11-llm-engineering/13-production-app/docs/en.md, phases/11-llm-engineering/13-production-app/code/production_app.py

```arch
node | client | 1,1 | 客户端 | web, mobile, API | client
node | gw | 2,1 | API 网关 | 鉴权与限流 | process
node | gin | 3,1 | 输入护栏 | 防注入与 PII 脱敏 | process
node | router | 4,1 | 提示词路由 | 模板与 A/B 版本 | process
node | cache | 4,2 | 语义缓存 | 阈值 0.92 | store
node | llm | 3,2 | LLM 调用 | 重试与回退链 | model
node | gout | 2,2 | 输出护栏 | 替换违规文本 | process
node | resp | 1,2 | 响应输出 | 评估日志、成本、SSE | client
edge | client | gw |
edge | gw | gin |
edge | gin | router | 放行
edge | router | cache |
edge | cache | llm | 未命中
edge | llm | gout |
edge | gout | resp |
```

## 带退避的重试机制
type: annotated-code
lang: python
from: phases/11-llm-engineering/13-production-app/code/production_app.py

```python
async def call_llm_with_retry(prompt, model, max_retries=3):
    for attempt in range(max_retries + 1):
        try:
            ...  # 执行单次服务商调用
        except (ConnectionError, TimeoutError):
            if attempt < max_retries:
                backoff = min(2 ** attempt + random.uniform(0, 1), 10)  # 上限 10 秒
                await asyncio.sleep(backoff)
            else:
                raise
    raise ConnectionError(f"All {max_retries} retries exhausted for {model.value}")
# call_with_fallback 优先尝试主模型，随后遍历 FALLBACK_CHAIN。
```

## 故障处理策略
type: troubleshooting
from: phases/11-llm-engineering/13-production-app/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| API 返回 429 | 触发速率限制 | 退避重试并将请求入队 |
| API 返回 500 | 服务端内部错误 | 重试 3 次后切换至回退模型 |
| API 超时超过 30 秒 | 服务商响应缓慢 | 重试一次，改用更短提示词或更小模型 |
| 输出格式畸形 | 模型生成失败 | 将报错信息附入提示词后重试 |
| 触发护栏拦截 | 输入包含不安全内容 | 不做重试，向用户解释拦截原因 |
| 向量库不可用 | 应用依赖故障 | 跳过 RAG 上下文直接生成 |
| 缓存服务不可用 | 应用依赖故障 | 跳过缓存直接调用 LLM |
| 全部模型均失败 | 回退链耗尽 | 先找缓存响应，否则返回固定致歉文本 |

## 代码中的默认阈值
type: defaults
from: phases/11-llm-engineering/13-production-app/code/production_app.py, phases/17-infrastructure-and-production/29-model-demo-interfaces/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `similarity_threshold` | 0.92 | 语义缓存命中相似度阈值 |
| `ttl_seconds` | 3600 | 缓存条目生存时间（秒） |
| `max_entries` | 10000 | 缓存最大容量条目数 |
| `max_retries` | 3 | 回退链上每个模型的重试次数 |
| `MAX_CHARS` | 500 | 演示输入文本最大字符数 |
| `MAX_BODY_BYTES` | 4096 | 请求体超出该字节数返回 413 |
| `BUCKET_CAPACITY` | 5 | 每秒补充 0.5 个令牌 |
| `DAILY_CALL_CAP` | 2000 | 超出每日调用配额上限返回 503 |

## 演示接口错误码
type: command-table
from: phases/17-infrastructure-and-production/29-model-demo-interfaces/docs/en.md, phases/17-infrastructure-and-production/29-model-demo-interfaces/code/main.py

| 状态与错误码 | 说明 |
|---|---|
| `413 body_too_large` | 请求体超过 4,096 字节 |
| `408 request_timeout` | 请求体在达到 `Content-Length` 前中断 |
| `415 unsupported_media_type` | 请求的 Content-Type 不是 JSON |
| `400 bad_json` | 请求体不是合法的 JSON 对象 |
| `422 text_too_long` | 输入文本超过 500 个字符 |
| `422 control_characters` | 输入文本包含非法控制字符 |
| `429 rate_limited` | 令牌桶已空，读取 `Retry-After` 等待 |
| `503 usage_cap_reached` | 已达每日调用上限，读取 `Retry-After` |

## SSE 传输格式
type: annotated-code
lang: bash
from: phases/17-infrastructure-and-production/29-model-demo-interfaces/docs/en.md

```bash
event: token  # 响应头 Content-Type 为 text/event-stream
data: {"index":0,"text":"Label:"}
  # 每个事件均以一个空行结束
event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

## 恢复中断的流式回答
type: flow
from: projects/streaming-answer-recovery/README.md, projects/streaming-answer-recovery/solution/main.ts, projects/streaming-answer-recovery/solution/cli.ts

1. **SSEDecoder**: 将跨块拆分的 UTF-8 字节流拼接为完整事件。
2. **apply**: 要求事件 ID 为连续正整数，出现跳号则抛出 `noncontiguous answer event ID`。
3. **apply**: 重复 ID 且数据相同时忽略，若数据不同则直接抛错。
4. **apply**: 载荷类型为 `text`、`citation` 或 `complete`，引用链接仅允许 http 或 https。
5. **connect**: 在收到 `complete` 前断流会将状态置为 `interrupted`。
6. **connect**: 下次重连发送 `Last-Event-ID`，仅拉取断点之后的事件。
7. **trace**: 将已接受事件写入 `schemaVersion: 1` 追踪文件，`replay` 据此重建状态。

## 网关回退策略对比
type: comparison
from: projects/llm-gateway-with-fallbacks/README.md, projects/llm-gateway-with-fallbacks/solution/stage2.go, projects/llm-gateway-with-fallbacks/solution/stage4.go, projects/llm-gateway-with-fallbacks/solution/config.go

| 维度 | 2xx | 429 或 5xx | 其他状态码 | 请求取消 |
|---|---|---|---|---|
| `ClassifyStatus` | `success` | `retry` | `terminal` | 无 |
| 切换下一服务商 | 否 | 是 | 否 | 否 |
| 路由最终状态 | `completed` | 耗尽后为 `exhausted` | `terminal-error` | `cancelled` |
| 代理返回响应 | 上游响应正文 | 耗尽后返回 502 | 502 | 504 |

## 网关服务商配置文件
type: annotated-code
lang: bash
from: projects/llm-gateway-with-fallbacks/solution/fixtures/providers.example.json, projects/llm-gateway-with-fallbacks/README.md

```bash
{"providers": [
  {"name": "primary", "url": "http://127.0.0.1:11434/v1/chat/completions"},
  {"name": "backup", "url": "http://127.0.0.1:11435/v1/chat/completions",
   "key_env": "ORCHARD_BACKUP_KEY"}],  # 填写环境变量名，而非密钥本身
 "max_attempts": 2,  # 范围 1 到 16，每个服务商最多访问一次
 "max_response_bytes": 65536,  # 范围 1 字节到 16 MiB
 "timeout_ms": 4000}  # 范围 1 到 5000，覆盖整条路由总超时
```

## 实战项目任务
type: task-table
span: 2
from: projects/streaming-answer-recovery/README.md, projects/llm-gateway-with-fallbacks/README.md

| 任务 | 代码 |
|---|---|
| 初始化项目工作目录 | `python3 scripts/project_test.py <project> --init /tmp/<project>-work` |
| 严格评测单个阶段 | `python3 scripts/project_test.py <project> --stage 1 --path /tmp/<project>-work --strict` |
| 运行断流重连演示 | `cd projects/streaming-answer-recovery/solution && python3 demo.py` |
| 读取自定义 SSE 端点 | `node --experimental-strip-types cli.ts <url> /tmp/trace.json` |
| 运行网关回退演示（503 转备用） | `cd projects/llm-gateway-with-fallbacks/solution && go run .` |
| 启动网关反向代理 | `go run . --config /tmp/providers.json --listen 127.0.0.1:8088` |
| 调用网关代理接口 | `curl --fail-with-body http://127.0.0.1:8088/v1/chat/completions --data-binary @fixtures/request.json` |

## 生产目标与上线清单
type: tips
from: phases/11-llm-engineering/13-production-app/docs/en.md

- P50 延迟控制在 2 秒以内，P99 延迟控制在 10 秒以内。
- 缓存命中率高于 30%，护栏拦截率低于 5%。
- 单次请求平均成本控制在 $0.01 以内。
- 将每名用户的速率限制设在每分钟 10 到 50 次请求。
- 上线前至少完成 100 并发用户的压测。

## 常见问题
type: qa
from: phases/17-infrastructure-and-production/29-model-demo-interfaces/docs/en.md

- **为什么用 POST 而不用 `EventSource`？** `EventSource` 只支持 GET，会把用户输入写进被记录的 URL 日志。
- **返回状态码 200 后模型才出错怎么办？** 状态行已发送，应在流中发送一个 `error` 事件。
- **错误响应体应包含哪些字段？** 包含 `code`、`message`、`hint` 与 `request_id`。
