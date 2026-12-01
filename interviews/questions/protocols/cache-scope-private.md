---
id: cache-scope-private
title: 放在私人笔记前端的共享缓存
card: protocols
kind: tradeoff
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [mcp, caching, cache-scope, ttl, resources]
minutes: 8
lessons: [phases/13-tools-and-protocols/10-mcp-resources-and-prompts, phases/13-tools-and-protocols/07-building-an-mcp-server]
manuals: []
practice: []
cheatsheet: [mcp-server-build]
related: [protocols/tool-resource-or-prompt]
updated: 2026-11-03
---

一个笔记服务器希望在前端接入共享缓存，因此为其 `resources/read` 结果附带了 public 作用域和五分钟的新鲜度提示。安全审查员提出了反对意见。这其中存在什么风险？对于用户的私人笔记应当选择哪种作用域与新鲜度？对于绝不能被存储的结果又该如何处理？

## Short answer

将缓存声明为公有作用域（public）允许共享缓存把一位用户的笔记分发给请求相同资源的另一位用户。绑定到特定用户的内容应使用 `cacheScope: "private"`（将缓存条目绑定到发起请求的凭据上下文），并设置较短的新鲜度（如一分钟）。由于 MCP 只定义了 `public` 和 `private`，对于包含敏感凭据或快速变化的结果，应设为 `private` 且 `ttlMs: 0`，同时由宿主在自身缓存策略中追加更严格的禁止存储（no-store）规则。

## Full answer

### 两种作用域，一条铁律

| 作用域 | 含义 | 典型用途 |
|---|---|---|
| `public` | 在授权允许时可跨用户复用 | 公开的提示词目录 |
| `private` | 绑定到发起请求的用户或凭据上下文 | 用户私有的笔记内容 |

这些提示只描述新鲜度与共享范围，永远不能替代授权检查。服务器仍须对每一次读取独立鉴权，缓存响应绝不能跨越授权上下文边界。

### 哪些结果携带缓存提示

`tools/list`、`resources/list`、`prompts/list`、`resources/templates/list`、`resources/read` 和 `server/discover` 属于可缓存结果，会包含 `ttlMs` 和 `cacheScope`。渲染后的 `prompts/get` 结果是完整结果，但它不在可缓存结果之列。安全默认值是 `ttlMs: 0` 搭配 `cacheScope: "private"`。

### 选择新鲜度（TTL）

根据数据的变更频率和陈旧造成的危害来选择 TTL。公开的提示词目录可以存活数分钟，私人笔记读取则可使用一分钟。课程示例分别为资源列表设置 `300000`、提示词列表设置 `600000`，以及发现接口设置 `3600000`。

### 缓存键与确定性

缓存键必须纳入所有影响可见性的请求维度：租户、用户、作用域、区域设置以及分页游标。如果共享缓存无法安全表达这些维度，就改用 `private` 配零 TTL 及宿主级禁止存储策略。列表结果还需要保持确定性排序，以确保等价结果产生稳定的缓存键与稳定的模型上下文。

### 权衡取舍

共享缓存用在公开目录上能节省开销，且不牺牲任何安全性。而用在私人内容上，它只换来几毫秒延迟优化，却带来了任何正数 TTL 都无法归零的跨用户泄露风险。缓存目录，不要缓存笔记。

## Follow-ups

- **Level 2:** 为什么 `resources/list` 必须返回稳定的排序？ Expected: 为了让等价响应生成稳定的缓存键与稳定的模型上下文，并避免宿主界面在刷新之间发生条目跳动。
- **Level 2:** 客户端收到缓存列表后想在列表变更时获知更新，它该怎么做？ Expected: 开启带有列表变更分类的 `subscriptions/listen`，并在缓存过期或收到事件后重新拉取。
- **Level 3:** 由于按用户鉴权，`tools/list` 会因主体不同而返回不同内容，应当使用哪种作用域？ Expected: `private`；按用户区分的工具可见性绝不能放在共享的 public 缓存之后。
- **Level 4:** 团队提议使用 `cacheScope: "no-store"`，你如何回应？ Expected: 它不是合法的 MCP 取值；应返回 `private` 配合 `ttlMs: 0`，并在宿主的缓存策略中实施 no-store 限制。

## Wrong answers

- "只要 TTL 足够短，public 作用域就是安全的。" 作用域决定谁能共享条目，TTL 只决定共享多久，哪怕共享一秒钟依然会泄露笔记。
- "缓存提示本身就是授权机制。" 它们只是新鲜度和共享范围的提示，服务器仍需独立对每次读取做授权校验。
- "只有工具列表才需要缓存提示。" 资源读取和发现接口同样携带缓存提示，而且涉及特定用户的读取恰恰是 private 作用域最关键的场景。

## Taught in

[MCP 资源与提示词课程](../../../phases/13-tools-and-protocols/10-mcp-resources-and-prompts/)将缓存提示视为正确性的一部分，而[构建 MCP 服务器课程](../../../phases/13-tools-and-protocols/07-building-an-mcp-server/)列出了哪些结果携带缓存提示。
