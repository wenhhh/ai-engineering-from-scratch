---
id: roots-are-not-a-sandbox
title: 根目录只是提示，而不是权限边界
card: protocols
kind: concept
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [ml-depth, design-review]
tags: [mcp, roots, authorization, path-containment, scope]
minutes: 8
lessons: [phases/13-tools-and-protocols/12-mcp-roots-and-elicitation]
manuals: []
practice: []
cheatsheet: [mcp-security-auth]
related: [protocols/mrtr-confirmation-state]
updated: 2026-11-03
---

一个文件系统 MCP 服务器在启动时读取了一次客户端的根目录（Roots）列表，并把根目录下的所有路径都视为已授权可删除。客户端通告了一个工作区目录。随后发来两条删除请求：一条指向名称以该工作区名称开头的兄弟目录，另一条则通过百分号编码的点点段（dot-dot）绕到父目录。这个设计错在哪里，应当如何替换？

## Short answer

根目录一直只是信息性指引，从来不是授权机制，也不是沙箱，当前协议修订已将其弃用。字符串前缀匹配会把两条恶意路径一并放行，因为它们都以工作区文本开头。应当用显式的 `workspaceUri` 参数或资源 URI 取代根目录，并强制落实三层防线：核查主体对该工作区的授权、规范化 URI 并按路径组件校验包含关系，以及在操作系统沙箱下运行服务器。

## Full answer

### 根目录曾经是什么

早期的协议修订允许客户端通告 Roots 并发送 `notifications/roots/list_changed`。根目录告诉服务器用户当前在哪个目录工作。它并不约束服务器进程实际能读取哪些路径，不能授权调用方，也没有构建任何操作系统边界。当前协议修订已将 `roots/list` 从新设计中弃用。

### 显式替代方案

| 场景 | 替代方案 |
|---|---|
| 作用范围随每次调用变化 | 工具参数 `workspaceUri` 或 `directory` |
| 操作本身已经瞄准某个资源 | 直接使用该资源 URI |
| 单个部署固定拥有同一个工作区 | 服务端配置 |
| 必须防止代码越狱逃逸 | 进程沙箱或受限（jailed）文件系统 |

模型能够看见并复述显式句柄。隐藏在会话里的作用范围更难检查、重放、审计和路由。

### 三层防线，缺一不可

1. 授权：当前已认证的主体是否有权访问该工作区？
2. 包含校验：规范化后的目标路径是否确实停留在工作区边界以内？
3. 沙箱：万一服务器自身被攻破，操作系统能否依然拦住越权访问？

### 为什么前缀检查会失效

```text
allowed:   file:///work/notes
attacker:  file:///work/notes-evil/secret.md
traversal: file:///work/notes/%2e%2e/private.md
```

两条攻击路径的开头都与允许路径完全一致。必须先规范化百分号编码路径段，再按路径组件逐段比对。在执行变更前夕还要重新检查一次包含关系，因为目标在请求校验后仍可能发生移动。真实的文件系统服务器还必须制定符号链接策略并处理特定平台的路径细节。

### 迁移适配器

如果某个旧版对端在弃用窗口期内仍依赖 `roots/list`，服务器应将该请求嵌入 MRTR 的 `input_required` 结果中，绝不主动发送实时的反向请求。将适配器明确标记为旧版兼容，绝不允许旧版根目录列表绕过服务端授权。

## Follow-ups

- **Level 2:** 什么时候适合用服务端配置来替代根目录？ Expected: 当单个部署固定归属同一个工作区时；而每次调用都会变化的作用范围则应放进 `workspaceUri` 参数。
- **Level 3:** 为什么在执行删除前夕还要再检查一次路径包含关系？ Expected: 在校验与执行变更的间隙，实时记录可能已被移出工作区，避免竞态条件误删边界外的目标。
- **Level 3:** 为什么仅做词法上的包含校验拦不住符号链接逃逸？ Expected: 边界内部的符号链接可以解析指向边界之外的实际路径，因此文件系统层还需要符号链接策略并解析真实物理路径。
- **Level 4:** 一个固定版本的旧版对端仍在发送 `roots/list`，如何在不削弱现代处理器的前提下兼容它？ Expected: 使用一个隔离适配器将该请求嵌入 MRTR 输入请求中，将其标为旧版兼容，并在服务端继续强制执行授权与包含校验。

## Wrong answers

- "客户端主动声明了根目录，服务器就可以信任这个作用范围。" 根目录只是客户端自报的提示；真正的授权必须来自已认证主体与服务端策略。
- "对允许的 URI 做 `startswith` 前缀检查即可。" 兄弟目录前缀撞车和编码后的目录穿越都会通过该检查；必须先规范化再按路径组件比对。
- "有了操作系统沙箱，就不需要授权检查了。" 沙箱是用于兜底进程被攻陷的第三层防线，它无法分辨哪个主体有权触碰哪个工作区。

## Taught in

[显式作用范围与无状态信息征询课程](../../../phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/)提出了三层防线规则，并演示了两条恶意路径如何绕过简单包含检查。
