---
id: mcp-gateways-operations
title: MCP 网关、注册表与一致性
code: GR
subtitle: 经由无状态网关路由、准入注册表版本、捕获漂移、测试传输协议并管控发布门禁。
hue: 30
sources: phases/13-tools-and-protocols/17-mcp-gateways-and-registries, phases/13-tools-and-protocols/23-capstone-tool-ecosystem, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift, phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations
source_hash: 30a66413dc9dbd36
---

## 网关请求路径
type: architecture
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/docs/en.md, phases/13-tools-and-protocols/17-mcp-gateways-and-registries/code/main.py

```arch
node | client | 1,1 | 客户端 | 令牌与 _meta | client
node | wire | 2,1 | validate_wire | 请求头匹配正文 | process
node | policy | 3,1 | RBAC 与 TokenBucket | 按主体限流 | process
node | pin | 4,1 | 描述符固定 | descriptor_digest | process
node | reg | 1,2 | 注册表记录 | 仅发布信息 | store
node | adm | 2,2 | 准入状态 | 已验证发布者 | store
node | notes | 3,2 | notes 后端 | 新请求 ID | process
node | issues | 4,2 | issues 后端 | 新请求 ID | process
edge | client | wire | POST
edge | wire | policy | 先验 -32020
edge | policy | pin | 允许
edge | pin | notes | notes.search
edge | pin | issues | issues.list
edge | reg | adm | 关联
edge | adm | pin | 准入
```

## 运行与验证
type: command-table
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/docs/en.md, phases/13-tools-and-protocols/23-capstone-tool-ecosystem/docs/en.md, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md, phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 在课程目录中运行演示 |
| `python3 -m unittest discover code/tests -v` | 运行网关测试（第 17 课） |
| `python3 -m unittest discover -s code/tests -v` | 运行注册表与一致性测试套件 |
| `python3 -q` | 在 `code/` 中打开交互式实验环境 |
| `from main import *` | 在该环境中加载实验函数 |

## 代码中的网关任务
type: task-table
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/code/main.py, phases/13-tools-and-protocols/23-capstone-tool-ecosystem/code/main.py

| 任务 | 代码 |
|---|---|
| 构造请求与请求头 | `make_request(method, request_id, params)` |
| 以主体身份发送请求 | `gateway.handle("bearer-alice", body, headers)` |
| 优先校验传输层格式 | `validate_wire(body, headers)` |
| 固定单个工具描述符 | `descriptor_digest(tool)` |
| 对主体执行速率限制 | `TokenBucket().consume()` |
| 准入一条注册表记录 | `registry_record_is_admissible` |
| 在综合项目中检查作用域 | `gateway_call(token, tool_name, args, ...)` |

## 注册表准入、漂移与回滚
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/code/main.py, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md

```python
controller = RegistryAdmissionController(clock=lambda: next(ticks))
active_meta = {OFFICIAL_META_KEY: {"status": "active"}}
controller.admit(sample_record("1.1.0"), active_meta,
    namespace_for_domain("example.com"),         # 生成 com.example
    evidence_for("1.1.0"), sample_live("1.1.0"))  # 同理准入 1.0.0
drift = controller.check_live("com.example/inventory", "1.1.0",
    sample_live("1.1.0", True))                  # 多出工具：隔离
controller.observe_registry_status("com.example/inventory", "1.1.0", "deprecated")
controller.rollback("com.example/inventory", "1.0.0", "unexpected delete tool")
controller.ledger.verify()                       # 任何篡改后返回 False
namespace_matches("com.exampleevil/inventory", "com.example")  # 返回 False
```

## 一致性测试框架
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/code/main.py, phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md

```python
validate_result({"tools": []}, "legacy")      # 推断为 complete
validate_result({"tools": []}, "modern")      # 抛出 ProtocolViolation
select_era({"kind": "timeout"}, "fallback")   # 故障关闭
select_era({"kind": "jsonrpc_error", "code": -32021}, "fallback")  # modern 时代
cases = [run_transcript(case) for case in transcript_suite()]  # 共 15 个用例
compare_sdk_view(raw_result, {"tools": []})   # 检测 droppedFields futureHint
inspect_proxy(exchange)                       # 发现 400 被改写为 500
redact(value)                                 # 哈希或上传前先脱敏
evaluate_health(healthy_window())             # 样本数、错误率、p95 延迟
ReleaseGate(signers).evaluate(cases, [sdk_report], [proxy_report],
                              healthy_window(), rollback)  # 放行或回滚
```

## 七项准入控制
type: flow
from: phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md

1. **命名空间**: 将 `/` 前的字段与已验证命名空间精确比对。
2. **来源溯源**: 关联注册表类型、标识符、版本、所有权与构件摘要。
3. **版本固定**: 存储记录、源码、工具集与溯源摘要，绝不使用 `^1.4` 或 latest。
4. **在线漂移**: 调用 `server/discover`。任何描述符摘要变化都会隔离该固定版本。
5. **状态检查**: 读取官方 `_meta` 状态。标记为 deprecated 或 deleted 时立即隔离。
6. **版本回滚**: 路由至处于 active 且未被隔离的已准入固定版本。
7. **不可变账本**: 追加每条决策，附带前一条哈希及自身哈希。

## 网关错误
type: troubleshooting
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/code/main.py, phases/13-tools-and-protocols/17-mcp-gateways-and-registries/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 401 `-32001` | Bearer 令牌未知 | 对请求主体进行身份认证 |
| 403 `-32003` | 工具不在该用户的 `RBAC` 权限中 | 授予角色权限或维持拒绝 |
| 429 `-32029` | `TokenBucket` 令牌耗尽 | 等待令牌桶补充 |
| 409 `-32010` | 在线描述符与固定摘要不一致 | 审查变更后重新批准固定版本 |
| 400 `-32020` | 请求头与请求正文不一致 | 使 `Mcp-Method` 与 `Mcp-Name` 匹配 |
| 400 `-32022` | 匹配的协议版本不受支持 | 发送 `supported` 列表中的版本 |
| `subscriptions/listen` 返回 406 | Accept 缺少 `text/event-stream` | 声明接受 SSE 流 |
| 405 | 对端点使用了 GET 或 DELETE | 每条消息均以 POST 发送 |

## 默认值与关键数值
type: defaults
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/code/main.py, phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/code/main.py, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 网关 discover `ttlMs` | 30_000 | `cacheScope` 为 private |
| 网关 tools/list `ttlMs` | 10_000 | 因 RBAC 按用户过滤而设为私有 |
| `TokenBucket` `capacity` | 5 | `refill_per_second` 为 1.0 |
| `maxErrorRate` | 0.01 | 健康门禁默认阈值 |
| `maxP95Ms` | 500 | 健康门禁默认阈值 |
| `MODERN_VERSION` | 2026-07-28 | 必须包含 `resultType` |
| `LEGACY_VERSION` | 2025-11-25 | 仅限白名单且 `initialize` 有效时使用 |
| 注册表模式 | 2025-12-11 | 独立于协议版本号 |

## 发布故障
type: troubleshooting
from: phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 收到 `-32021` 后客户端降级为旧版 | 将已识别的现代错误误读为旧版 | 收到现代错误后绝不回退旧版 |
| SDK 显示传输层缺失的 `resultType` | SDK 自行合成了判别字段 | 直接校验原始请求正文 |
| 源站 400 到达客户端变成 500 | 代理折叠了错误码 | 对比入口、源站与出口响应 |
| 金丝雀零错误且无流量 | 未设置最小样本数限制 | 强制要求 `sampleCount` 大于 0 |
| 批准后出现新工具 | 运行时发生漂移 | 立即隔离该路由 |
| 回滚目标从未经过准入 | 路由状态与批准状态脱节 | 拒绝回滚，重新执行准入流程 |

## 规则
type: tips
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/docs/en.md, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md, phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md

- 绝不将外层网关令牌透传给后端服务。
- 不要把外层客户端能力复制给后端，网关本身就是其客户端。
- 按主体、签发方、资源、工具、开销等级和窗口期设定速率限制键。
- 逐字节原样保留 `requestState`，每次 MRTR 重试都重新鉴权。
- 依据 `Mcp-Name` 中的 `params.taskId` 路由 `tasks/get`、`tasks/update`、`tasks/cancel`。
- 服务器出现在 `tools/list` 之前必须先完成准入校验。
- 在序列化、哈希计算、写日志或上传之前先执行脱敏。

## 常见问题
type: qa
from: phases/13-tools-and-protocols/17-mcp-gateways-and-registries/docs/en.md, phases/13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md, phases/13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md, phases/13-tools-and-protocols/23-capstone-tool-ecosystem/docs/en.md

- **存在于注册表就等于已批准吗？** 不是。必须由准入策略决定。
- **`serverInfo` 能证明发布者身份吗？** 不能。它仅作为诊断数据。
- **未知字段等于未知结果类型吗？** 不是。保留未知字段，但拒绝未知 `resultType`。
- **回滚会修改旧记录吗？** 不会。回滚只切换当前激活的路由。
- **综合项目测试全绿能证明真实传输合规吗？** 不能。它仅验证本地模拟环境。
