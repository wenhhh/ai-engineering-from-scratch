# 一致性测试

> a2a-tck 依据 v1.0.0 在三种绑定上为服务端打分；对着捕获套件跑一遍，就能分清哪些失败是服务端的问题，哪些是 TCK 本身的缺陷。

2026-10-06，套件的 `test-runner` 在 41251 端口运行了两次 a2a-tck 1.0.0.alpha2 测试。第一次直接运行未修改的 TCK，得分为 32.3%；第二次对 TCK 的 JSON-RPC 客户端做了两行修改后，得分升至 66.7%。读完本节后，你可以对着自己的服务端运行 TCK，并区分真正的实现缺陷与测试套件自身的问题。

## 运行 a2a-tck {#s-conformance-testing-running-a2a-tck}

TCK 是一个 pytest 项目。它会读取 `{sut-host}/.well-known/agent-card.json`，为每个 `supportedInterfaces` 条目构建一个客户端，并在名片声明的每一种绑定上运行各项测试。它检查的是 `v1.0.0` 分支，而不是本手册所固定的 1.0.1 补丁版。

```bash
git clone --filter=blob:none https://github.com/a2aproject/a2a-tck.git
cd a2a-tck
git checkout 1.0.0.alpha2
uv venv && source .venv/bin/activate
uv pip install -e .
./run_tck.py --sut-host http://localhost:9999
```

`run_tck.py` 会组装一条 pytest 命令，可通过 `--transport`、`--level` 和 `--webhook-host` 缩小测试范围。`MUST` 测试失败算作硬性失败，`SHOULD` 测试表现为 `xfail`，而在名片未声明对应能力时 `MAY` 测试会被跳过。`compatibility.json` 为每项需求记录一条判定结果，百分比仅统计 PASS 和 FAIL。

## 套件测试运行揭示的问题 {#s-conformance-testing-what-the-kit-s-run-showed}

第一次运行中，85 条 JSON-RPC 记录里有 63 条因为同一个原因失败：TCK 的 JSON-RPC 客户端向名片的 `url` 加上末尾斜杠发起 POST，而套件对该路径返回 HTTP 404。第二次运行改为向精确的 `url` 发送请求，在 129 项需求中取得了 62 条 PASS、31 条 FAIL、11 条 SKIPPED 和 25 条 NOT TESTED。全部 72 条 gRPC 记录均被跳过，因为套件没有 gRPC 接口。

这 31 条失败中有 21 条其实是测试体内部的跳过（skip）：该标签版本将其记为 FAIL，而 `main` 分支将其记为 SKIPPED。其中大多数期望任务停留在 `TASK_STATE_INPUT_REQUIRED`，但 `test-runner` 从不进入该状态。若按 `main` 分支的规则统计，结果为 62 条 PASS、10 条 FAIL 和 32 条 SKIPPED，即 86.1%。

这 10 条中有一条确实是套件本身的问题：尽管名片在两种 JSON 绑定上都声明了 `pushNotifications`，套件的 `Handler.rest` 却没有提供 `tasks/{id}/pushNotificationConfigs` 下的任何路由。每个已声明的绑定都必须提供相同的操作 {{spec §5.1}}。套件现已补齐这四条路由，六项 HTTP+JSON 推送记录全部通过。但每项需求在 JSON-RPC 侧仍会失败，因为 TCK 发送的是 `task_id` 而非 `taskId`。

另外两条 `SHOULD` 失败是因为名片缺少 `Cache-Control` 和 `ETag` 响应头 {{spec §8.6}}。其余失败则源于 TCK 自身的问题或其示例输入。

```listing
title: 套件修复后的六项推送需求结果
source: research/tck-summary.txt
lang: text
note: 每行对应一项需求：编号、级别、各绑定上的判定以及 TCK 最终记录的判定。六项 HTTP+JSON 记录全部通过，JSON-RPC 记录则因 TCK 的 snake_case 参数而失败，因此 TCK 将每项需求记为 FAIL。
---
PUSH-CREATE-001 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=FAIL FAIL
PUSH-CREATE-002 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=FAIL FAIL
PUSH-DEL-001 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=FAIL FAIL
PUSH-DEL-002 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=FAIL FAIL
PUSH-GET-001 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=FAIL FAIL
PUSH-GET-002 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=PASS PASS
PUSH-LIST-001 MUST grpc=SKIPPED,http_json=PASS,jsonrpc=FAIL FAIL
```

[我们的运行记录](manuals/a2a-101/research/tck-run.md)对每一行结果都做了归类。

## TCK 与 v1.0.1 规范的分歧之处 {#s-conformance-testing-where-the-tck-departs-from-v1-0-1}

| TCK 的预期 | 规范的规定 | 对套件的影响 |
|---|---|---|
| JSON-RPC 请求发往 `<url>/` | 接口即位于 `url` {{spec §8.3.1}} | 第 1 轮中导致 63 条记录失败 |
| 在 JSON-RPC 中使用 `task_id`、`history_length` 等 snake_case 参数 | JSON 字段名必须使用 camelCase {{spec §5.5}} | `PUSH-CREATE-001` 在 JSON-RPC 上失败，`GetTask` 忽略 `history_length` |
| REST 请求头 `Content-Type` 包含 `application/json` | 应当使用 `application/a2a+json` {{spec §11.1}} | `HTTP_JSON-SVC-001` 与 `HTTP_JSON-ERR-001` 失败 |
| `CORE-SEND-003` 出现任何错误即判为失败 | 不支持的部件应返回 `ContentTypeNotSupportedError` {{spec §3.3.2}} | 在两种绑定上均失败 |
| `TaskNotCancelableError` 返回 HTTP 409、`ContentTypeNotSupportedError` 返回 415、`InvalidAgentResponseError` 返回 502，以及三个错误返回 gRPC `UNIMPLEMENTED` | 分别应为 400、400、500 以及 `FAILED_PRECONDITION` {{spec §5.4}} | 本轮测试未触发到这些用例 |
| 对 `SHOULD` 和 `MAY` 缓存测试使用硬断言 | TCK 自己的 README 写明 `SHOULD` 应为 `xfail` | 导致三条名片缓存失败 |

完整的错误映射见[错误](#s-errors)。

## TCK 未覆盖的测试项 {#s-conformance-testing-what-the-tck-does-not-test}

导致各 SDK 出现分歧的五种行为从未被运行到。REST 订阅的 HTTP 动词（B1）：客户端始终发送 POST。分页（B5）：只做一次 `ListTasks` 调用，且仅校验模式（schema）。向未知产物 `append`（B11）：没有任何测试发送产物更新事件。访问他人任务（B12）：`AUTH-SCOPE-001` 到 `003` 没有实际测试。重复发送 `messageId`（B14）：每次测试都会生成新 ID。

25 项 NOT TESTED 需求还涵盖了任务内授权、TLS、名片签名、绑定等价性以及客户端的版本请求头。这些规则详见[安全要求](#s-security-requirements)与[签名名片](#s-extended-cards-and-signatures)。

## 另外三款工具 {#s-conformance-testing-three-more-tools}

a2a-inspector 是一款浏览器调试器。它可以获取名片、检查其结构、发送消息并展示每一个事件。它唯一的正式发布版本 `v0.1.0` 早于 1.0，且要求顶层存在 `url` 字段。请使用支持 0.3 和 1.0 载荷并基于名片第一个接口构建客户端的 `main` 分支：执行 `uv sync`，在 `frontend` 下运行 `npm install`，再运行 `bash scripts/run.sh`，然后打开 `http://127.0.0.1:5001`。它不做任何一致性判定。

a2a-cli 是官方命令行客户端（`v0.3.0`），基于 a2a-go 构建。`a2a card get <url>` 读取名片，`a2a send -a <url> "text"` 发送消息并支持 `--stream` 或 `--async`。`a2a task get`、`list`、`cancel` 和 `subscribe` 覆盖其余操作，`--svc-param A2A-Version=0.3` 可手动设置请求头。它是一个客户端，而非评分工具。

a2a-itk 尚未发布版本。它是一套跨 SDK 测试框架：每个智能体通过所在场景规定的绑定，将一条嵌套指令转发给下一个对等方。执行 `uv run run_tests.py` 可运行内置测试集。其 `known_failures.yaml` 记录了 B1 分歧：Rust 客户端发送 `GET`，而 .NET 服务端只接受 `POST`。

```takeaways
- 按 `compatibility.json` 中的每项需求阅读结果，不要只看总百分比。
- 留意 TCK 会向名片 URL 加上末尾斜杠发送 JSON-RPC 请求。
- 在 TCK 修改其测试之前，将 content-type 或 snake_case 相关失败视为 TCK 自身问题。
- 自行测试所有者作用域隔离、重复消息和产物追加行为。
```

Sources: 本节参考来源：spec §3.3.2, §5.1, §5.4, §5.5, §8.3.1, §8.6, §11.1 (research/sources/specification.md); the TCK run of 2026-10-06 (research/tck-run.md, research/tck-summary.txt); a2a-tck at tag 1.0.0.alpha2 (README.md, run_tck.py, tck/requirements/base.py, tck/transport/jsonrpc_client.py, tests/compatibility/conftest.py) and main 263b9cf; a2a-inspector main 8aa0646 (README.md, backend/validators.py, backend/app.py); a2a-cli v0.3.0 (README.md, internal/README.md, specification/SPEC.md); a2a-itk main b57c533 (README.md, matrix.yaml, known_failures.yaml); capture/a2a_ref.py, capture/agents.py, capture/README.md
