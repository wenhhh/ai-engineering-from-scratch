---
id: mrtr-confirmation-state
title: 在无会话架构下确认删除操作
card: protocols
kind: design
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [mcp, elicitation, mrtr, request-state, replay, confirmation]
minutes: 12
lessons: [phases/13-tools-and-protocols/12-mcp-roots-and-elicitation, phases/13-tools-and-protocols/15-mcp-security-tool-poisoning]
manuals: []
practice: []
cheatsheet: [mcp-tasks-elicitation-apps, mcp-security-auth]
related: [protocols/roots-are-not-a-sandbox, protocols/header-body-mismatch-order]
updated: 2026-11-03
---

你的 MCP 服务向外部客户端提供了一个用于删除用户笔记的工具 `notes_delete`，它根据用户给出的标题找到了三条匹配的笔记。请设计当前 MCP 修订下的确认流程：服务器如何请用户从中择一并确认、答案如何回传，以及依靠什么机制阻止客户端回答另一个问题，或篡改参数后重放同一份确认。

## Short answer

服务器会向调用方返回一个表示需要进一步输入的状态结果 `input_required`，其中嵌入了列出三个候选 ID 和一个 `confirm` 布尔值的 `elicitation/create` 表单请求，并附带受完整性保护的 `requestState`。客户端展示该表单，并使用新请求 ID 重试原始 `tools/call`，同时原样回传 `requestState` 与 `inputResponses`。服务器基于主体、方法、参数摘要、候选集合、阶段和过期时间对状态签名；收到重试后验证回传状态、确认所选 ID 在签名集合内、重新授权工作区并复核路径包含关系，并在执行删除前于共享防重放存储中消费一次性随机数（nonce）。

## Full answer

### 首次响应结构

```json
{
  "resultType": "input_required",
  "inputRequests": {
    "delete_choice": {
      "method": "elicitation/create",
      "params": {
        "mode": "form",
        "message": "Choose one matching note and confirm deletion.",
        "requestedSchema": {
          "type": "object",
          "properties": {
            "note_id": {"type": "string", "enum": ["note-3", "note-7", "note-14"]},
            "confirm": {"type": "boolean"}
          },
          "required": ["note_id", "confirm"]
        }
      }
    }
  },
  "requestState": "integrity-protected-delete-state"
}
```

现代服务器不会向客户端发起反向 JSON-RPC 请求。内嵌请求是自足完整的，包含 `method` 和 `params`，且其键名必须与重试请求里 `inputResponses` 中的键名一致。

### 能力必须在当前请求上校验

只有当本次请求的 `clientCapabilities` 声明支持表单模式时，服务器才可内嵌表单。`{"elicitation": {}}` 和 `{"elicitation": {"form": {}}}` 都表示支持表单模式。仅声明 URL 模式并不满足要求，此时服务器应返回 `-32021`，且 `data.requiredCapabilities` 等于 `{"elicitation":{"form":{}}}`。更早请求中的声明绝不作数。

### 表单模式的能力边界

表单根节点是一个包含扁平基础类型字段或受支持枚举的对象。它适合用于多选一、确认破坏性操作或收集非敏感偏好。绝不能在表单中收集密码、API 密钥或支付凭据，因为这些内容会经由客户端流转，可能进入日志或模型上下文。这类外部凭据流应当使用 URL 模式。

### 三种结果，三种处理

| 动作 | 含义 | 服务器行为 |
|---|---|---|
| `accept` | 用户提交了表单 | 校验内容并继续执行 |
| `decline` | 用户拒绝 | 返回完整的非错误拒绝结果；消费 nonce 且不执行删除 |
| `cancel` | 用户关闭或未能完成 | 安全中止；在过期前该状态仍可重试 |

绝不能把缺失内容当作同意，也绝不能把用户拒绝变成反复弹窗追问。

### 签名状态绑定了什么

状态中包含已认证的主体、原始方法、`workspaceUri` 与 `title` 的摘要、表单中展示的允许笔记 ID 列表、操作阶段以及较短的过期时间。重试时服务器先验证签名、依据 schema 校验响应、确认 `note_id` 落在已签名的候选集合内、重新授权工作区、复核路径包含关系，最后才执行变更。修改后的标题无法复用原状态。

### 为什么仅靠 HMAC 还不够

合法的状态在过期前仍可能被重放。必须在所有处理实例共享的防重放存储中将 nonce 精确消费一次，并在删除运行期间持有原子占领锁。数据库可以在同一个事务中把占领与变更耦合在一起。务必先校验再占领：格式错误的响应或 `cancel` 动作不应消费 nonce。

## Follow-ups

- **Level 3:** 客户端只声明了 `{"elicitation": {"url": {}}}`，服务器该怎么做？ Expected: 返回 `-32021` 并在 `data` 中指明所需的表单能力；绝不能内嵌当前请求未声明的模式。
- **Level 3:** 用户关闭了确认弹窗，这对应哪个动作，状态会怎样？ Expected: `cancel`；不执行任何变更，且在过期前状态依然可重试，这与作为终态的 `decline` 不同。
- **Level 4:** 两个服务器实例共享同一个笔记存储，如何阻止双方同时执行同一份确认？ Expected: 使用共享防重放存储，将原子 nonce 占领与变更操作绑定；课程测试正是在两个服务器对象上针对同一份状态进行验证。
- **Level 4:** 如果笔记在表单展示之后被移出了工作区，靠什么拦截这次删除？ Expected: 依靠变更前的实时记录检查与路径包含关系复核，而不是仅靠签名状态本身。

## Wrong answers

- "把候选列表按连接键存在服务器内存里。" 协议没有会话，重试请求可能打到任意实例；候选列表必须随签名状态一起传递。
- "宿主已经校验过表单，服务器直接信任内容即可。" 客户端控制它发送的一切数据，服务器必须重新校验 schema 和候选集合。
- "在表单里让用户输入密码作为二次确认。" 表单模式严禁传输秘密信息；外部凭据流程必须使用 URL 模式，并将浏览器用户绑定到同一主体。

## Taught in

[显式作用范围与无状态信息征询课程](../../../phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/)使用防重放存储构建了这套流程，而[MCP 安全课程](../../../phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/)将 `requestState` 视为不可信外部输入处理。
