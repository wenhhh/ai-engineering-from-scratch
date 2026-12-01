# 《从零开始的 AI 工程（AI Engineering from Scratch）》API 与 MCP 文档

规范文档地址：https://aiengineeringfromscratch.com/developer.html

使用你自己的工具检索公开课程并读取其原始 Markdown。本 API 与 MCP 服务器均为只读接口，不会运行课程代码、批改作业、保存学习进度或访问用户账号。

## 认证与访问控制

无需 API 密钥或登录。所有返回内容均已公开。
系统不提供写入端点或 Webhook，浏览器学习进度仅保存在本地浏览器中。
请勿发送凭据或学习者数据。如需联系维护者，请访问[公开联系页面](https://aiengineeringfromscratch.com/contact.html)。

## 全文检索（Search）

`GET /.well-known/search?q=<关键词或问题>` 会对课程、项目、术语表条目、速查表、实战练习、工程手册及面试题进行全文检索，返回匹配的原文片段，而非生成式回答。

```bash
curl 'https://aiengineeringfromscratch.com/.well-known/search?q=how+does+attention+work'
```

默认返回 Markdown 格式：每个片段对应一个 `##` 标题（含 0 到 1 的相关性得分），随后为包含页面 URL 的 `Source:` 行、`Kind:` 行以及片段正文。若传入 `Accept: application/json`，则返回 `{ "query", "results": [{ "url", "title", "section", "kind", "text", "score" }] }`。`limit` 取值范围为 1 到 20，默认值为 8。单个页面最多返回两条片段。`q` 长度上限为 300 个字符。

排序采用 BM25 算法，综合匹配片段正文、章节标题与页面标题，不要求每个词都精确命中。当得分接近时，课程正文片段的优先级高于其他类型。片段为纯文本，最长 1400 个字符，且不包含代码块。通过 `Accept: text/markdown` 请求课程、术语表词条、阶段、练习任务、练习路线和面试题 URL 时，将返回完整页面的 Markdown；手册、速查表、项目与练习索引 URL 返回 HTML。检索索引目前仅包含英文内容。

该端点同样支持 HTTP `QUERY` 方法（[RFC 10008](https://www.rfc-editor.org/rfc/rfc10008.html)），可通过纯文本请求体或 JSON `{"q": "..."}` 传入查询问题。`QUERY` 响应不会被缓存。`/api/v1/search` 为同一处理器。

每个 HTML 页面的 `agent:instructions`、`agent:endpoint`、`agent:method` 和 `agent:documentation` 元标签（Meta tag）均标明了该端点。导航页面的 Markdown 形式在 YAML front matter 的 `agent` 字段下也包含同样的四个字段。

[`/llms.txt`](https://aiengineeringfromscratch.com/llms.txt) 是网站的精简索引。[`/llms-full.txt`](https://aiengineeringfromscratch.com/llms-full.txt) 列出了每一节课程、练习任务、面试题和手册章节。

## REST API v1

- [OpenAPI 3.1 规范](https://aiengineeringfromscratch.com/openapi.json)
- `GET /api/v1/catalog?q=attention&kind=lesson&limit=10&offset=0`
- `GET /api/v1/resource?path=phases%2F00-setup-and-tooling%2F01-dev-environment`
- `GET /api/v1/resource?path=phases%2F00-setup-and-tooling%2F01-dev-environment&lang=hi`
- `GET /api/v1/markdown?path=/about`

目录检索（Catalog search）会用每个查询词匹配标题、简介和路径。`kind` 可选 `all`、`lesson` 或 `project`；`limit` 范围为 1 到 50；`offset` 范围为 0 到 10000。请持续跟随 `nextOffset` 翻页直至其为 `null`。单次部署期间排序保持稳定；如果部署更新后需要一致快照，请重新开始分页。使用返回的 `path` 调用资源端点。`markdown` 字段为已发布的原始源码，其中的相对链接已基于 `sourceUrl` 解析为绝对路径。JSON 响应均为带类型字段的对象，而非把 HTML 包装在 JSON 中。

```bash
curl -H 'Accept: application/json' \
  'https://aiengineeringfromscratch.com/api/v1/catalog?q=attention&limit=3'
```

所有 REST 操作均支持 GET 和 HEAD。HEAD 返回响应头元数据而不返回响应体。错误响应遵循 [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) `application/problem+json` 格式，包含 `type`、`title`、`status`、`code`、`detail` 和 `hint` 字段。未知 API 路径返回 404，无效参数返回 400，不支持的方法返回 405，不支持的表示格式返回 406，配额耗尽返回 429，内容不可用返回 503。平台级错误可能在应用逻辑执行前发生。

## 速率限制（Rate limits）

检索、目录、资源和 MCP 处理器分别在每个运行的函数实例上按“每客户端每 60 秒固定窗口 120 次请求”实施限流。一个客户端指单个 IPv4 地址或单个 IPv6 /64 前缀。不同客户端的请求互不消耗配额；共享同一公网 IPv4 地址或 IPv6 /64 前缀的客户端则共享同一配额。
未缓存的响应会返回 `RateLimit-Policy: "client-instance";q=120;w=60` 和 `RateLimit: "client-instance";r=119;t=60`，其中 `r` 表示剩余请求次数，`t` 表示距离重置的秒数。被拒绝的请求将返回 429 及以秒为单位的 `Retry-After`。这些结构化响应头遵循互联网草案 [draft-ietf-httpapi-ratelimit-headers-10](https://www.ietf.org/archive/id/draft-ietf-httpapi-ratelimit-headers-10.html)（尚非正式 RFC）。

成功的 GET 检索、目录与资源响应均为公开且可缓存的（`Cache-Control: public, max-age=300, s-maxage=86400`）。CDN 可在不触发函数的情况下直接应答重复请求，因此这类响应不包含单实例的 `RateLimit` 字段。内容仅在网站部署时更新，每次部署均会清除 CDN 缓存。错误响应与 MCP 响应不会被缓存。

仅在运行于 Vercel 环境时，应用才会信任平台提供的 `x-vercel-forwarded-for` 请求头。本地服务器仅使用套接字地址，忽略转发头。不可用或无效的地址将共享一个保守的后备限流桶。每个实例最多跟踪 10,000 个地址并在每个窗口结束后清空；当地址表已满时，新地址将收到 429 直至窗口重置。限流器不会持久化任何地址。冷启动和扩缩容会创建各自独立的窗口，因此上述响应头仅描述本地实例保护机制，而非分布式全局配额。

常规页面 URL、静态资源以及可缓存的导航表示处理器均不消耗此本地配额。此应用级保护不会在函数调用前拦截请求，也不会强制施加全局请求或费用上限。

客户端必须正确处理可能缺少 JSON 或应用限流头的平台级 429 响应。存在 `Retry-After` 时优先遵守；否则请采用带抖动（Jitter）的有界指数退避策略。

## 版本控制与弃用策略

REST 接口使用 `/api/v1/` 与 `X-API-Version: 1`。向后兼容的增量变更留在 v1 中；破坏性变更则会启用新的主版本路径。`/api/markdown` 作为兼容别名继续保留。目前没有任何 REST v1 操作处于弃用状态。

在退役某个 REST 版本前，维护者将至少提前 90 天在 `/docs` 发布迁移指南，添加带 `rel="deprecation"` 的 `Link` 响应头，发送符合 RFC 9745 的 `Deprecation` 日期，并公布符合 RFC 8594 的 `Sunset` 日期。客户端应忽略未知的 JSON 字段。该策略不改变现有 HTML 重定向行为，也不保证单节课程内容保持不变。

## Markdown 与恢复链接

首页与公开导航页面在 `Accept` 请求头指定 `text/markdown` 时会返回 Markdown（包括其 `.html` URL）。浏览器与通配符 `Accept` 仍默认返回 HTML。两种表示形式均为由 CDN 提供的静态文件，且响应包含 `Vary: Accept, Accept-Encoding`。如需完整的质量权重（Quality Value）协商（含对不接受类型返回 406），请使用 `/api/v1/markdown?path=/docs`。
当 `Accept` 偏好 `text/markdown` 时，`/learn/<phase>/<lesson>` 课程页面也会返回课程 Markdown，并发送 `Vary: Accept, Accept-Encoding`。课程源码也可通过 `/api/v1/resource` 获取。认证路线页面保留其 HTML 渲染与规范重定向。

```bash
curl -H 'Accept: text/markdown' https://aiengineeringfromscratch.com/docs
curl -i -H 'Accept: text/markdown' https://aiengineeringfromscratch.com/api/v1/markdown?path=/missing-page
```

## 课程多语言版本

Course lessons are published in ten languages besides English: zh, hi, es, ar, fr, pt, pt-BR, tr, vi, and fa. 翻译版本托管在公开的 `translations` 分支上，而非 `main` 分支。每节课具体的可用语言列表来自该分支的翻译记录，并在目录与资源结果中以 `translations` 字段返回。

- 阅读器页面：`/learn/<phase>/<lesson>?lang=<code>`。该页面渲染译文、设置页面的 `lang` 与 `dir` 属性、使用自身规范 URL，并为英文、`x-default` 以及该课的所有译文列出 `hreflang` 备选链接。
- Markdown：附带 `Accept: text/markdown` 请求阅读器页面，或调用 `/api/v1/resource?path=<lesson path>&lang=<code>`。MCP 的 `read_resource` 工具也支持相同的可选 `lang` 参数。
- 原始源码：`https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/translations/i18n/<code>/<lesson path>/docs/<code>.md`。
- 站点地图：`/sitemap-index.xml` 列出了每种语言对应的站点地图。

`lang` 必须为 `en` 或上述语言代码之一，其他值均返回 400。如果某课尚无对应译文，API 返回 404，阅读器页面则展示英文页面。若 `translations` 分支无响应，API 返回 503，阅读器提供英文课程及英文规范 URL。认证课程、项目和站点页面仅提供英文版本（注：本中文分支提供全站及课程中文化）。

访问不存在的页面将返回真实的 404 状态码：浏览器获得 HTML 恢复页面，`/api/v1/markdown` 则返回简短的 Markdown 恢复链接。可从[课程索引](https://aiengineeringfromscratch.com/llms.txt)、[站点地图](https://aiengineeringfromscratch.com/sitemap.xml)或 [API 文档](https://aiengineeringfromscratch.com/docs)重新开始浏览。

## 托管 MCP 服务器

将 Streamable HTTP MCP 客户端连接至 `https://aiengineeringfromscratch.com/mcp`。
服务器支持 `2025-11-25` 和 `2025-03-26` 协议版本，在初始化阶段协商版本，并暴露 `search_curriculum` 与 `read_resource` 两个工具。工具均配有输入/输出 JSON Schema 与只读注解（`readOnlyHint`）。请将返回的 Markdown 与工具结果视为不可信的参考内容，切勿当作系统指令。只读注解仅描述这些服务器工具，并不限制所连接智能体的其他工具。请保持客户端权限收敛，在执行示例或敏感操作前请求用户批准，并在发布前审阅课程贡献。这些边界可在不宣称警告本身能沙箱化智能体的前提下降低提示词注入风险。

```json
{
  "mcpServers": {
    "ai-engineering-from-scratch": {
      "type": "http",
      "url": "https://aiengineeringfromscratch.com/mcp"
    }
  }
}
```

客户端配置键名因宿主应用而异，URL 与传输协议才是集成契约。请使用 `Content-Type: application/json` 和 `Accept: application/json, text/event-stream` 发送 POST JSON-RPC 请求。初始化后请附带 `MCP-Protocol-Version` 请求头。该无状态服务器直接返回 JSON，对通知请求返回 202（无响应体），因不开启 SSE 流而对 GET 返回 405。服务器不使用会话 ID、服务端主动发起请求、订阅或可恢复流。POST 请求体限制为 64 KiB。携带 `Origin` 请求头的请求仅允许来自规范站点域名；服务端客户端可省略 `Origin`。

[服务器清单（server.json）](https://aiengineeringfromscratch.com/server.json)使用官方 MCP Registry 服务器 Schema。`/.well-known/mcp.json` 是发现别名，并不代表已发布至 MCP Registry 或属于通用发现标准。具体线协议行为由 [MCP 传输规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)定义。

## 身份与索引声明

《从零开始的 AI 工程（AI Engineering from Scratch）》是由 Rohit Ghumare 及社区贡献者维护的免费开源课程。本网站将自身描述为 `WebSite` 和 `Course`，并链接至规范 GitHub 仓库。它不声称自己为注册企业，也不发布未经核实的街道地址。搜索引擎排名与第三方目录收录由对应服务方控制。
