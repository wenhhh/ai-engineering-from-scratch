# 库形式的执行框架:子智能体与会话存储(The Harness như một thư viện  Subbagents và Session Store)

> Có thể như thư viện được nhập vào khung thực thi (Executive Framework) (Harness), cung cấp các công cụ được đặt trong đó, được sử dụng để phân lập các bộ phận thông minh, con cái, con cái, W3C, theo dõi truyền thông và kéo dài các cuộc họp.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 10（技能库）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 Antropic Client SDK (từ nguồn API) và Claude Agent SDK (từ dạng khung thực hiện)
- mô tả 子智能体 (subagent) 的并行化与上下文隔离作用,以及何时使用它们──
- 列出 Python SDK 的会话存储接口(`append``load``list_sessions``delete``list_subkeys`),说明 `--session-mirror`
- Sử dụng các tiêu chuẩn để thực hiện một khung thực hiện, bao gồm các công cụ nội bộ, có phân lập trên các nội dung sau:

## 问题(Vấn đề)

Bản gốc LLM API chỉ cung cấp một vòng yêu cầu và phản ứng. Sản xuất điện tử cũng cần các công cụ thực hiện. MCP  máy chủ.

## 概念(The Concept)

### 客户端 SDK 与智能体 SDK(Client SDK vs Agent SDK)

- **客户端 SDK（Client SDK，`anthropic`）。**Đáng tạo Thông điệp API;; vòng, công cụ và trạng thái là trách nhiệm của bạn;;
- **智能体 SDK（Agent SDK，`claude-agent-sdk`）。**Trong đó, các công cụ được sử dụng để thực hiện các chương trình của các nhà khoa học.

### 内置工具(Tũ dụng tích hợp)

SDK 开箱即用地提供 10多种工具,包括文件读写,Shell,grep,glob,网页获取等.

### 子智能体(Subagents)

Anthropic 文档说明了两种用途:

1. **并行化（Parallelization）。**Và phát hành các công việc độc lập.
2. **上下文隔离（Context isolation）。**子智能体 sử dụng cửa sổ trên văn bản riêng của mình, chỉ có kết quả quay lại trình xếp hạng, giữ lại ngân sách trên văn bản dưới văn bản của trình xếp hạng.

Python SDK gần đây gia tăng `list_subagents()``get_subagent_messages()`, để đọc các tài liệu đối thoại của trẻ.

### 会话存储(Sessions store)

协议 với TypeScript đối với:

- `append(session_id, message)`: 添加一轮消息──
- `load(session_id)`: Khôi phục cuộc đối thoại.
- `list_sessions()`: : : : : : : : :
- `delete(session_id)`: xóa bài,并级联 xóa子智能体会话。
- `list_subkeys(session_id)`:列出子智能体键──

`--session-mirror`(CLI 标志) trong quá trình ghi chép cuộc trò chuyện được tạo ra khi đưa hình ảnh của nó vào các tài liệu bên ngoài, để điều tra.

### 子(Cái móng)

Có đăng ký vòng đời:

- `PreToolUse``PostToolUse`: 关或审计工具调用.
- `SessionStart``SessionEnd`: khởi nghiệp và thanh lý
- `UserPromptSubmit`: trong mô hình xem user input trước xử lý该输入。
- `PreCompact`: 在上下文缩前运行。
- `Stop`:智能体退出时清理──
- `Notification`: Tham qua đường gửi thông báo:

Pro-workflow (đối với các dự án tham khảo trong chương trình học giai đoạn 14) và các hệ thống tương tự thông qua các hành vi khác nhau.

### W3C 追踪上下文(W3C truy cập bối cảnh)

调用方当前活跃的OTel 跨度通过W3C 追踪上下文头传播到CLI 子进程──整个多进程执行过程在后端呈现为同一条追踪──

### Claude quản lý các đại lý

托管替方案 测试版请求头 `managed-agents-2026-04-01`(■) hỗ trợ dài thời gian làm việc khác nhau, trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong

### 模式的失效点 ((Khi mô hình này sai)

- **子智能体过量创建（Subagent over-spawn）。**Để 100 nhiệm vụ nhỏ tạo ra 100 cơ thể thông minh, mở bán hàng chiếm chủ chốt.
- **钩子膨胀（Hook creep）。**Mỗi đội đều tăng 子, thời gian khởi động tăng 子.
- **会话膨胀（Session bloat）。**会话不断积累,体积增长──应结合 `list_sessions`Với chiến lược quá khứ.

```figure
ae-subagent-isolation
```

## 动手实现(Construit It)

`code/main.py`Sử dụng tiêu chuẩn库 thực hiện các hình thức cơ bản của SDK:

- `Tool``ToolRegistry`,内置 `read_file``write_file``list_dir`
- `Subagent`:私有上下文、隔离运行、返回结果──
- `SessionStore`: thêm, tải, xếp, xóa, xếp
- `Hooks`- Có thể là:`pre_tool_use``post_tool_use``session_start``session_end`
- 演示: 主智能体并行创建 3 个分离的子智能体,汇总结果并持久化会话──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪展示子智能体的上下文隔离(编排器上下文大小保持有界) 子执行和会话持久化──

## 实际应用( Sử dụng nó)

- **Claude Agent SDK**: thích hợp với Claude vì chủ đích, hy vọng áp dụng Claude Code 执行框架 (nước dùng) hình thức của sản phẩm.
- **Claude Managed Agents**:适合托管的长时间异步工作.
- **OpenAI Agents SDK**(第 16 课): hướng tới các sản phẩm giống như của OpenAI.
- **LangGraph + 自定义工具**: thích hợp hơn để áp dụng tình hình tình trạng máy

## 交付成果(Ship It)

`outputs/skill-claude-agent-scaffold.md`Đối với Claude Agent SDK  ứng dụng xây dựng cơ cấu, chứa子智能体、子、会话存储、MCP 服务器挂载和W3C 追踪传播──

## 练习(Các bài tập)

1. 添加子智能体创建器,将 20 nhiệm vụ phân chia批处理, mỗi批并行运行 5个子智能体――与每个任务创建一个子智能体相比,测量编排器上下文大小――
2. 实现 `PreToolUse`子,对 `write_file`调用限速: mỗi buổi nói mỗi phút 5 lần.
3. 接入 `list_subkeys`染子智能体树──深层嵌套是什么样子?
4. Sẽ thực hiện thực tế.`claude-agent-sdk`Python 包──工具注册 có những thay đổi nào?
5. 阅读Claude quản lý đại lý 文档... trong trường hợp nào sẽ chuyển từ tự quản lý sang quản lý?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体 SDK（Agent SDK） | “库形式的 Claude Code” | 执行框架（Harness）的组成：工具、MCP、钩子、子智能体和会话存储 |
| 子智能体（Subagent） | “子代理” | 独立上下文、独立预算；结果逐层返回 |
| 会话存储（Session store） | “对话数据库” | 持久化、加载、列出、删除对话轮次，并级联处理子智能体 |
| 钩子（Hook） | “生命周期回调” | 覆盖工具前后、会话、提示词提交、压缩及停止 |
| W3C 追踪上下文（W3C trace context） | “跨进程追踪” | 父跨度传播到 CLI 子进程 |
| Managed Agents | “托管执行框架（Harness）” | 由 Anthropic 托管的长时间异步工作 |
| `--session-mirror` | “对话记录镜像” | 将流式产生的会话轮次写入外部文件 |
| MCP 服务器（MCP server） | “工具接口” | 挂载到智能体的外部工具或资源来源 |

## 延伸阅读(Vì tiếp tục đọc)

- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)Claude Code 库形式
- [Anthropic《使用 Claude Agent SDK 构建智能体》（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk): sản xuất mô hình
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview): quản lý thay thế
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/): đối phó với các vấn đề
