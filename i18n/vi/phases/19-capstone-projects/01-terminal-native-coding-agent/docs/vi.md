# 综合实践 01:终端原生编码智能体(Capstone 01  Terminal-Native Coding Agent)

> Đến năm 2026, hình dạng của mã hóa thông minh đã được xác định cơ bản: End User Interface, TUI) hoạt động khung, có kế hoạch trạng thái, hộp đựng công cụ, cũng như quy hoạch, hành động, quan sát, phục hồi vòng lặp.

**Type:** Capstone
**Languages:** TypeScript / Bun (harness, loop scaffold), Python (eval scripts)
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具与协议）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P0 · P5 · P7 · P10 · P11 · P13 · P14 · P15 · P17 · P18
**Time:** 35 小时

## 问题(vấn đề)

编码智能体 vào năm 2026 trở thành AI 应用类别的主要. Claude Code: Anthropic:带 Composer 2 和 Agent Tabs: Cursor 3: Cursor:  AMP:  Sourcegraph:  OpenCode:  112k 星标)  Factory Droids: 谷歌 Jules:                                                                                                                                                                                                                      

Chỉ từ quan sát bên ngoài, không thể hiểu được những bộ phận thông minh này. Bạn phải tự xây dựng một, nhìn nó rơi vào vòng 47 vì sự sụp đổ của kết quả 8MB, tái xây dựng lại các tầng cắt. Đó là mục đích của thực hành tổng thể này.

## 概念(Concept)

运行框架 (Hành động) có bốn phần.**规划（Plan）**维护 TodoWrite 风格的状态对象,由模型每轮重写──**行动（Act）**分发工具调用, bao gồm đọc, chỉnh sửa, vận hành, tìm kiếm và git.**观察（Observe）**抓住stdout、stderr 和退出码,截断后反摘要──**恢复（Recover）**处理工具错误, tránh爆上下文窗口或无限循环──2026 năm hình thức cũng tăng lên**钩子（Hook）**- Có thể là:`PreToolUse``PostToolUse``SessionStart``SessionEnd``UserPromptSubmit``Notification``Stop``PreCompact`, các điểm mở rộng có thể được cấu hình cho phép người vận hành đưa vào các chiến lược, đo lường và cơ chế phòng thủ.

沙箱使用E2B或Daytona──每个任务在全新开发容器中运行,以读写方式挂载 git 工作树(Worktree)──运行框架从不接触主机文件系统,无论成功还是失败都会销毁工作树──成本控制分层:每轮词元限上、每会话美元预算、硬性轮数限上(通常50)──可观测性层使用符合GenAI 语义约定的OpenTelemetry 跨度(Span),发送到自托管 Langfuse──

## 架构(Kiến trúc)

```
  用户命令行  ->  运行框架（Bun + Ink TUI）
                  |
                  v
           规划 / 行动 / 观察循环  <--->  Claude Sonnet 4.7 / GPT-5.4-Codex / Gemini 3 Pro
                  |                          （通过 OpenRouter，与模型无关）
                  v
           工具分发器（MCP StreamableHTTP 客户端）
                  |
     +------------+------------+----------+
     v            v            v          v
  read/edit    ripgrep     tree-sitter   git/run
     |            |            |          |
     +------------+------------+----------+
                  |
                  v
           E2B / Daytona 沙箱（工作树隔离）
                  |
                  v
           钩子：Pre/Post, Session, Prompt, Compact
                  |
                  v
           OpenTelemetry -> Langfuse（跨度、词元、美元）
                  |
                  v
           通过 GitHub 应用创建 PR
```

## 技术(Stack)

- 运行框架:Bun 1.2 + Bực 5(终端内 React)
- 模型访问:OpenRouter 统一 API, hỗ trợ Claude Sonnet 4.7、GPT-5.4-Codex、Gemini 3 Pro,以及 xử lý nhiệm vụ khó khăn nhất của Opus 4.5
- 工具传输:模型上下文协议(Model Context Protocol,MCP)StreamableHTTP, sử dụng MCP 2026 修订版
- 沙箱:E2B 沙箱(JS SDK) hoặc Daytona 开发容器
- 代码搜索:ripgrep 子进程,17 种语言的预编译 树座者解析器
- 隔离: mỗi nhiệm vụ sử dụng `git worktree add`, thành công hoặc thất bại sau thanh toán
- 评估框架:SWE-bench Pro 已验证子集 + Terminal-Bench 2.0 + tự xây dựng 30 任务留出集
- 可观测性:OpenTelemetry SDK, áp dụng `gen_ai.*`语义约定 → 自托管 Langfuse
- 发布 PR: sử dụng GitHub App của GitHub, quyền hạn phạm vi chỉ giới hạn mục tiêu kho

```figure
ce-agent-loop
```

## 动手实现(Construit It)

1. **TUI 与命令循环。**使用 Bực 搭建 Bun 项目, chấp nhận `agent run <repo> "<task>"`△输出分区视图:顶部计划面板、中部工具调用流、底部词元预算──添加 Ctrl-C 取消,在退出前触发 `SessionEnd`子。

2. **计划状态。**定义带类型的 TodoWrite 模式,包含 pending / in_progress / done 项目及备注.`.agent/state.json`, để phục hồi sau khi sụp đổ.

3. **工具接口。**定义六个工具:`read_file`、带差异预览 `edit_file``ripgrep``tree_sitter_symbols`带超时的 带超时的`run_shell``git`(status / diff / commit / push) ―― thông qua MCP StreamableHTTP 暴露,使框架不依赖具体传输――每个工具返回截断输出,每次调用最多 4k 词元――

4. **沙箱封装。**Mỗi nhiệm vụ khởi động E2B 沙箱, sử dụng `git worktree add -b agent/$TASK_ID`创建新分支. Tất cả các công cụ được sử dụng đều được thực hiện trong hộp, hệ thống tài liệu chủ nhà không thể truy cập.

5. **钩子。**实现全部八种 2026 子类型, ít nhất kết nối với bốn người dùng编写的子:`PreToolUse`破坏性命令防护, ngăn chặn 工作树外的`rm -rf`;(b)`PostToolUse`词元记账;(c) `SessionStart`预算初始化;`Stop`写出最终追踪包──

6. **评估循环。**克隆 SWE-bench Pro Python's 30 问题子集, đối với mỗi hệ điều hành khung, với tối thiểu基线 mini-swe-agent so sánh pass@1、 mỗi nhiệm vụ vòng và mỗi nhiệm vụ USD cost, sẽ viết kết quả `eval/results.jsonl`

7. **成本控制。**硬性截断: 50 轮、200k 上下文、每任务 5 美元──到150k 时,`PreCompact`子将旧轮次概括为先前状态块,为新观测出空间,同时保留计划──

8. **发布 PR。**Thành công sau, cuối cùng thực hiện`git push`, tái sử dụng API GitHub  tạo PR, chính văn có chứa kế hoạch và sự khác biệt

## 实际应用( Sử dụng nó)

```
$ agent run ./my-repo "Fix the race condition in worker.rs"
[plan]  1 locate worker.rs and enumerate mutex uses
        2 identify shared state under contention
        3 propose fix, verify tests
[tool]  ripgrep mutex.*lock -t rust           (44 matches, truncated)
[tool]  read_file src/worker.rs 120..180
[tool]  edit_file src/worker.rs (+8 -3)
[tool]  run_shell cargo test worker::          (passed)
[plan]  1 done · 2 done · 3 done
[done]  PR opened: #482   turns=9   tokens=38k   cost=$0.41
```

## 交付成果(Ship It)

交付技能位于 `outputs/skill-terminal-coding-agent.md` Định hướng và mô tả nhiệm vụ kho, nó sẽ hoạt động trong vòng tròn đầy đủ trong vòng tròn kế hoạch, hoạt động và quan sát, trả về URL PR và theo dõi.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 相对基线的 SWE-bench Pro pass@1 | 在相同 30 个 Python 任务上比较你的框架与 mini-swe-agent |
| 20 | 架构清晰度 | 规划 / 行动 / 观察分离、钩子接口、工具模式，参照 Live-SWE-agent 布局评审 |
| 20 | 安全 | 沙箱逃逸测试、权限提示、破坏性命令防护通过红队测试 |
| 20 | 可观测性 | 追踪完整性，100% 工具调用有跨度；逐轮词元记账 |
| 15 | 开发者体验 | 冷启动 < 2s，崩溃恢复后继续计划，Ctrl-C 能干净取消执行中的工具 |
| **100** | | |

## 练习(Các bài tập)

1. Để thay đổi mô hình cuối cùng từ Claude Sonnet 4.7 thành vLLM  cung cấp Qwen3-Coder-30B── so sánh pass@1 với chi phí USD mỗi nhiệm vụ, báo cáo mô hình mở ở những nơi có sự thiếu hiệu suất──

2. 添加 `reviewer`子智能体, trong việc phát hành PR 前读取差异,并可要求进入修改循环──衡量误报评审是否使SWE-bench 通过率低于单智能体基线,提示:通常会──

3. Đối với hộp làm áp lực test:编写尝试 `curl`Nhiệm vụ của URL bên ngoài, cũng như các nhiệm vụ bên ngoài của văn bản.

4. Sử dụng较小模型 Haiku 4.5 实现 `PreCompact`摘要──衡量经历 3次压缩后, kế hoạch bảo đảm độ mất mát bao nhiêu──

5. Để chuyển MCP StreamableHTTP 传输 đổi thành studio,基准测试冷启动与每次调用延迟, chọn thích hợp hơn cho các giải pháp sử dụng trong nước.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 运行框架（Harness） | “智能体循环” | 围绕模型的代码，负责分发工具、维护计划状态并执行预算限制 |
| 钩子（Hook） | “智能体事件监听器” | 用户编写的脚本，由框架在八种生命周期事件之一发生时运行 |
| 工作树（Worktree） | “Git 沙箱” | 位于独立路径的关联 git 检出，可丢弃而不影响主克隆 |
| TodoWrite | “计划状态” | 模型每轮重写的带类型列表，项目状态为 pending/in-progress/done |
| StreamableHTTP | “MCP 传输” | MCP 2026 修订版中的长连接 HTTP 双向流式传输，替代 SSE |
| 词元上限（Token Ceiling） | “上下文预算” | 每轮或每会话输入与输出词元总量限制，触发压缩或终止 |
| pass@1 | “单次尝试通过率” | 不重试、不偷看测试集，首次运行就解决的 SWE-bench 任务比例 |

## 延伸阅读(Vì tiếp tục đọc)

- [Claude Code 文档](https://docs.anthropic.com/en/docs/claude-code):Anthropic 的参考运行框架
- [Cursor 3 更新日志](https://cursor.com/changelog):Bảng biểu hiện và trình bày 2  sản phẩm
- [mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent):SWE-bench  framework
- [Live-SWE-agent](https://github.com/OpenAutoCoder/live-swe-agent):配合 Opus 4.5 trong SWE-bench Được xác minh đạt 79,2%
- [OpenCode](https://opencode.ai): OpenOffice Framework, 112k 星标
- [SWE-bench Pro 排行榜](https://www.swebench.com): 本综合实践的目标评估
- [模型上下文协议 2026 路线图](https://blog.modelcontextprotocol.io/posts/2026-mcp-roadmap/):StreamableHTTP、能力元数据
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): tool调用与词元使用量的跨度模式
