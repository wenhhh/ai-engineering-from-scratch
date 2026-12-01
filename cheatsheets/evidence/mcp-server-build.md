# Evidence: cheatsheets/mcp-server-build.md

缩写: L07 = phases/13-tools-and-protocols/07-building-an-mcp-server, L10 = phases/13-tools-and-protocols/10-mcp-resources-and-prompts, L28 = phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content, C13 = phases/19-capstone-projects/13-mcp-server-with-registry, MS = projects/memory-server. d = docs/en.md, c = code/main.py.

## 运行课程服务器 (task-table)
- 通过 stdio 启动 python3 main.py: L07/c:401-405 (无参数时运行 serve_stdio), L10/d:281
- 运行有限步演示 python3 main.py --demo: L07/d:162, L07/c:5, 402
- 运行 TypeScript 版 npx tsx main.ts --demo: L07/d:169
- 运行单元测试 python3 -m unittest discover tests -v: L07/d:163, L10/d:282, L28/d:356
- 构造请求 make_request(2, "tools/list") 并写入 _meta: L07/c:113-122, 382
- 运行综合项目 python3 code/main.py: C13/d:256
- 类型检查 npm run typecheck: C13/d:265

## 分发循环 (flow, 6 steps)
1. serve_stdio 逐行读取，无效 JSON 返回 -32700: L07/c:359-367, L07/d:31
2. 无 id 为通知消息，不发送响应: L07/c:342-343, L07/d:33
3. validate_request 校验 params._meta: L07/c:154-182, L07/d:34
4. HANDLERS 按 method 分发，未知方法返回 -32601: L07/c:330-338, 348-350, L07/d:35
5. complete 添加 resultType 与 serverInfo: L07/c:137-151, L07/d:36
6. 写入单行、刷新并丢弃元数据: L07/c:375-376, L07/d:37-38, 44, 70

## 校验并封装每个请求 (annotated-code)
- meta = params.get("_meta") 缺失时返回 -32602: L07/c:162-164
- 读取协议版本 requested = meta.get(VERSION_KEY): L07/c:19, 165
- 版本不支持返回 -32022 附带 requested 与 supported: L07/c:168-173
- 缺少 CAPABILITIES_KEY 返回 -32602: L07/c:174-175
- 返回 resultType complete 与 _meta 中的 SERVER_INFO_KEY: L07/c:143-147
- 仅在传入 ttl_ms 时设置 ttlMs 与 cacheScope，cache_scope 默认 "private": L07/c:141, 148-150, L07/d:138

## 注册工具及其执行器 (annotated-code)
- TOOL_EXECUTORS 将工具名映射到执行函数: L07/c:227-231
- handle_tools_list 按名称排序，60_000 毫秒，public: L07/c:246-251
- 未知工具返回 isError True 的结果: L07/c:259-263
- 执行成功返回 isError False 的结果: L07/c:264-265
- 捕获 KeyError、TypeError、ValueError 并返回 isError True: L07/c:266-269

## 实用提示 (tips)
- 用户数据使用 cacheScope private，机密数据使用 ttlMs 0: L07/d:117, L10/d:189
- 拒绝镜像 password、secret、token、authorization: L28/d:187
- 请求体上限 50000 字节，超出返回 413: MS/solution/main.ts:199-201

## 工具、资源与提示词对比 (comparison)
- 意图行对比: L10/d:28-30
- 选择方行对比: L10/d:28-30
- 返回结果行对比: L10/d:28-30
- 接口方法行对比: L10/d:94, 118, 150, 174
- 示例 delete_note、notes://note-1、review_note: L10/d:32

## 课程中的缓存提示默认值 (defaults)
- server/discover 缓存 3_600_000 public: L07/c:241-242, L10/code/main.py:107-108, C13/c:115-116
- tools/list 缓存 60_000 public，综合项目为 private: L07/c:249-250, C13/c:135
- resources/list 缓存 10_000 private: L07/c:277
- resources/read 缓存 5_000 private: L07/c:291-292
- prompts/list 缓存 600_000 public: L10/code/main.py:134
- cache_scope 默认 private: L07/c:141
- notes_search 默认 limit 10，范围 1 至 50: L07/c:47, 199-201
- 分页上限 MAX_TOOL_LIST_PAGES 100: L28/c:27

## 错误码速查 (troubleshooting)
- -32700 解析错误: L07/c:367
- -32600 无效请求: L07/c:155-156
- -32602 缺少 params._meta: L07/c:163-164, L07/d:70
- -32022 不支持的版本及 supported 列表: L07/d:70, L07/c:168-173
- -32601 方法未找到: L07/c:349-350
- 未知资源 URI 返回 -32602 而非空内容: L10/d:118, 134
- Mcp-Param 不匹配返回 HTTP 400 与 -32020: L28/d:214-223
- 日志误打到 stdout 应改用 stderr: L07/d:43

## 工具契约 (concepts)
- inputSchema 默认方言 2020-12: L28/d:56
- 无参数模式需设 additionalProperties false: L28/d:58-67
- 可选 outputSchema 约束 structuredContent: L28/d:69-73
- structuredContent 可为任意 JSON 值并附带文本块: L28/d:77-84, 118
- 内容块支持 text、image、audio、resource_link、resource: L28/d:137-143
- x-mcp-header 映射至 Mcp-Param-{name}，支持字符串、整数或布尔值: L28/d:153, 176-178
- base64 哨兵编码形式: L28/d:193-206
- 空 nextCursor 合法，仅在 None 时停止: L28/d:235-248

## 记忆服务器项目 (command-table)
- --init 创建工作区且初始模板未通过测试: MS/README.md:9, 12
- --all --path --strict 评测全部阶段: MS/README.md:19, 60-65
- --put 追加第 1 版修订: MS/README.md:21, 42
- --query 按 0.6 词法加 0.4 余弦打分: MS/README.md:22, MS/solution/main.ts:157, MS/project.json:76
- --history 展示修订历史与来源: MS/README.md:23, 95
- --put 更新并传 --revision 1 追加第 2 版，传 0 冲突: MS/README.md:42, 58, 91
- --serve --port 8788 需 MEMORY_TOKEN 共享存储: MS/README.md:48, 55, MS/API.md:3

## 综合项目策略门禁 (architecture, 7 nodes, 7 edges)
- 注册表 API 与 server.json: C13/d:56-72, 153
- MCP 客户端调用 server/discover 与 tools/list: C13/d:154-156
- policy_decide 校验 issuer、audience 与 scope: C13/c:213-232
- 只读副本无状态亲和性: C13/d:121, 158, 230
- 审批记录绑定 arguments_digest: C13/c:163, 174, 233-243, C13/d:190
- 状态变更副本处理破坏性工具: C13/d:159, C13/c:491
- 审计接收器写入脱敏条目: C13/d:160-162, C13/c:249, 257, 282-297

## 常见问题 (qa)
- 合法调用失败用 isError，信封错误用 JSON-RPC 错误: L07/d:102, MS/project.json:95
- 服务发现不解锁后续请求: L07/d:96
- 使用 input_required 而非服务器主动发起请求: L07/d:142-144
- 监听 subscriptions/listen 后再调用 resources/read: L10/d:197, 259
- 注解仅作提示: L07/d:104-111, C13/d:184
