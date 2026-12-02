# 最小智能体工作台 ((Minimal Agent Workbench)

> Máy làm việc hữu ích nhỏ nhất gồm ba tập tin: Router instruction, Status file, Taskboard, và tất cả mọi thứ khác đều nằm trên đó. Nếu kho chứa cả ba không thể chịu đựng được, không có mô hình nào có thể cứu nó.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 31（有能力的模型为什么仍然失败）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义构成最小可行工作台的三个文件――
- 解释简短根路由器为什么优于冗长单体 `AGENTS.md`
- 构建智能体每轮可读,结束时可写的状态文件──
- 构建不依赖聊天历史,可跨会话保留工作的任务板.

## 问题(Vấn đề)

Số lượng đội với một bộ 3000 行 `AGENTS.md`搭建工作台,并宣告完成──模型加载后忽略无法概括的部分,过去缺失工作台支能力(Workbench Surfaces) vẫn chưa được hoàn thiện, thất bại cũng như xảy ra──

Bạn cần phải quay lại làm. Các tập tin gốc nhỏ chỉ liên quan khi sẽ chuyển thông minh sang các tập tin sâu.

Có 3 tài liệu, mỗi bộ phận có nhiệm vụ.

## 概念(The Concept)

```mermaid
flowchart LR
  Agent[智能体循环] --> Router[AGENTS.md]
  Router --> State[agent_state.json]
  Router --> Board[task_board.json]
  State --> Agent
  Board --> Agent
```

### AGENTS.md là một router, không phải là một hướng dẫn)

Được rồi.`AGENTS.md`很短,将智能体指向:

-  trạng thái tài liệu: Bạn đang ở đâu
- 任务板: còn còn gì còn lại
- Quy tắc: nằm `docs/agent-rules.md`
- 验证命令: làm thế nào để biết工作有效.

Những nội dung dài được đặt trong tài liệu sâu, chỉ cần được tải lên.

### agent_state.json 是权威记录系统(agent_state.json là hệ thống ghi chép)

 trạng thái chứa ID nhiệm vụ hoạt động  sửa đổi tài liệu  giả định  ngăn chặn và động tác tiếp theo  智能体每轮读取它,下次会话也读取它,而不是重放聊天──

 trạng thái được đặt trong tài liệu, vì lịch sử trò chuyện không thể tin cậy.

### task_board.json 是队列(task_board.json là hàng)

任务板承载所有任务, trạng thái为 `todo | in_progress | done | blocked`◊ trạng thái là không có, cơ thể thông minh rút ra khỏi hàng ngũ này; nếu bạn muốn biết liệu cơ thể thông minh có tiến bộ theo kế hoạch không, hãy xem hàng ngũ này.

任务板中的任务有ID、目标、负责人(`builder``reviewer`Hoặc`human`(v) và nhận tiêu chuẩn. Đơn vị nhiệm vụ cố gắng giữ quy mô nhỏ: hơn một màn, là lập kế hoạch ra vấn đề, không phải Đơn vị nhiệm vụ ra vấn đề.

### 三个文件是下限,不是上限(Ba tập tin là sàn nhà, không phải trần nhà)

Các chương trình tiếp theo tăng phạm vi hợp đồng, phản vận hành, kiểm chứng, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, kiểm tra, và kiểm tra, kiểm tra, và kiểm tra, và kiểm tra.

```figure
wb-three-files
```

## 动手实现(Construit It)

`code/main.py`Để viết ít nhất các công việc trong kho trống, trình bày một vòng thực hiện:

1. 读取 `agent_state.json`
2.  trạng thái为空时, từ `task_board.json`领取下个任务.
3. Một tài liệu trong phạm vi sửa đổi:
4. 写回更新状态――

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在自身旁边创建 `workdir/`, viết vào ba tài liệu, chạy một vòng và in khác nhau.

## 实际应用( Sử dụng nó)

Trong sản phẩm sinh sản thông minh, cũng có ba tài liệu có tên khác nhau xuất hiện:

- **Claude Code：** `AGENTS.md`Hoặc`CLAUDE.md`作为路由器,`.claude/state.json`式存储保存状态, 子承担任务板作用──
- **Codex / Cursor：**工作区规则作为路由器,会话记忆作为状态,聊天侧的排队任务作为任务板──
- **自定义 Python 智能体：**Đó là tài liệu mà anh vừa viết.

名称会变, cấu trúc不变──

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

Trong các cơ sở làm việc tối thiểu, chúng được đặt trên ba mô hình, để thích ứng với các kho thực tế đơn lẻ.

**嵌套 `AGENTS.md`，最近者优先。**OpenAI: Thư viện lớn được phân phối trên 88 kho.`AGENTS.md`文件,每个子组件一个;;Codex、Cursor、Claude Code、Copilot đều từ workfile đến kho root danh mục khắp,拼接沿途找到的每份`AGENTS.md`△子目录文件扩展根文件──Codex 增加 `AGENTS.override.md`, để thay thế chứ không phải mở rộng; cơ chế này chỉ giới hạn trong Codex,跨工具工作应避免──`AGENTS.md`带来相当于从海库升级到Opus升级质量;差的则比完全没有文件更糟.

**看似覆盖全面也必须拒绝的反模式。**冲突指令将智能体静默地从交互模式转转向贪心模式(ICLR 2026 AMBIG-SWE: giải pháp tỷ lệ từ 48,8% 降至 28%);应编号定义优先级,而不是平铺堆叠――没有执行命令的不可验证风格规则,如遵循Google Python 风格指南,将智能体编制合规结论;每条风格规则都应配准确的检查命令――先讲风格而不是命令,将埋没验证路径;命令优先,风格最后――面向人而非智能体写作浪费下文预算;会简洁本身就是功能――

**跨工具符号链接。**单个根文件加符号链接(`ln -s AGENTS.md CLAUDE.md``ln -s AGENTS.md .github/copilot-instructions.md``ln -s AGENTS.md .cursorrules`), để mỗi bộ phận thông minh sử dụng cùng một nguồn gốc thực tế.`nx ai-setup`Từ một cấu hình tự động cho Claude Code,Cursor,Copilot,Gemini,Codex,OpenCode hoàn thành cài đặt này.

## 交付成果(Ship It)

`outputs/skill-minimal-workbench.md`Đối với bất kỳ kho mới tạo 3文件工作台:适配项目目的`AGENTS.md`路由器 带正确键 `agent_state.json`, cũng như khởi động các công việc đang chờ đợi`task_board.json`

## 练习(Các bài tập)

1. Vì vậy`agent_state.json`添加 `last_run`时间── Nếu tài liệu vượt quá 24 giờ, trừ khi người vận chuyển xác nhận, nếu không từ chối vận hành──
2. 为任务板添加 `priority`字段, sửa đổi nhận, luôn chọn ưu tiên cao nhất `todo`
3. sẽ`task_board.json`迁移到JSON Lines, mỗi nhiệm vụ một行, làm cho phiên bản kiểm soát sự khác biệt rõ ràng.
4. 编写 `lint_workbench.py`, là`AGENTS.md`超过80 行或引用不存在文件时失败.
5. 判断丢失三文件中, 谁伤害最大,并论证──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 路由器（Router） | `AGENTS.md` | 将智能体指向深层文档和文件的简短根文件 |
| 状态文件（State file） | “笔记” | 机器可读的当前位置记录，每轮写入 |
| 任务板（Task board） | “待办清单” | 带状态、负责人、验收标准的 JSON 工作队列 |
| 权威记录系统（System of record） | “事实来源” | 聊天消失后，工作台视为权威的文件 |

## 延伸阅读(Vì tiếp tục đọc)

- [agents.md：开放规范（The open spec）](https://agents.md/): được Cursor、Codex、Claude Code、Copilot、Gemini、OpenCode 采用
- [Augment Code《好的 AGENTS.md 相当于模型升级，坏的比没有文档还糟》（A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files):质量提升测量
- [Blake Crosley《AGENTS.md 模式：什么真正改变智能体行为》（AGENTS.md Patterns: What Actually Changes Agent Behavior）](https://blakecrosley.com/blog/agents-md-patterns)Thực chứng trong thực chứng:
- [Datadog Frontend《用 AGENTS.md 引导单体仓库中的 AI 智能体》（Steering AI Agents in Monorepos with AGENTS.md）](https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0):嵌套 ưu tiên thực hành
- [Nx 博客《教 AI 智能体如何在单体仓库中工作》（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills)Từ một nguồn để tạo 6 loại công cụ
- [The Prompt Shelf《AGENTS.md 最佳实践：结构、范围和真实示例》（AGENTS.md Best Practices: Structure, Scope, and Real Examples）](https://thepromptshelf.dev/blog/agents-md-best-practices/): Gần phải sống kiểm tra của chương thứ tự
- [Anthropic，Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- 第14 阶段 · 31: mô hình thất bại của các quy trình nhỏ nhất
- 第 14 阶段 · 34: 本课预先介绍的持久状态结构定义(Schema)
