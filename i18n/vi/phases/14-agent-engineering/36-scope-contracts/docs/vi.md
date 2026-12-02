# 范围契约与任务边界(Công ước phạm vi và giới hạn nhiệm vụ)

> Mô hình không biết công việc ở đâu kết thúc. Mức độ của thỏa thuận là một tài liệu đối phó với mỗi nhiệm vụ, mô tả công việc bắt đầu từ đâu kết thúc ở đâu, và cách quay lại khi vượt biên. Nó giữ được trong phạm vi từ mong muốn trở thành kiểm tra được.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 编写 cho người thông minh trong nhiệm vụ bắt đầu đọc 供证器 trong nhiệm vụ kết thúc đọc phạm vi 契约。
- 指定允许文件、禁止文件、验收标准、回滚计划与审批边界──
- 实现范围检查器,将差异与契约比较并标记违规──
- 让范围扩散可见,可自动检查,可供审查.

## 问题(Vấn đề)

智能体的工作范围会蔓延──任务是修复登录错误,差异涉及登录路由,邮件辅助程序,数据库驱动,README和发布脚本── mỗi thay đổi có vẻ có lý do hợp lý, nhưng kết hợp, đã không phải là những thay đổi ban đầu đã xem xét.

范围蔓延 là mô hình thất bại kém nhất trong giám sát trong công việc của智能体, vì智能体会善意解释 từng bước.

## 概念(The Concept)

```mermaid
flowchart LR
  Task[任务] --> Contract[scope_contract.json]
  Contract --> Agent[智能体循环]
  Agent --> Diff[最终差异]
  Diff --> Checker[scope_checker.py]
  Contract --> Checker
  Checker --> Verdict{范围内?}
  Verdict -- 是 --> Verify[验证关卡]
  Verdict -- 否 --> Block[阻止并提出待解问题]
```

### 范围契约包含什么 (cái gì được đặt trong hợp đồng phạm vi)

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少 `forbidden_files`Hiệp ước là không hoàn chỉnh.

### Sử dụng phương thức chia sẻ,而非原始路径 (không phải đường nguyên liệu)

实际仓库会移动文件――让契约绑定通配模式(`app/**/*.py``tests/test_signup*.py`), như vậy sự tái cấu trúc giữa các cuộc nói chuyện sẽ không làm cho hiệp ước thất bại.

### 回滚也是范围的一部分(Rollback là một phần của phạm vi)

写清楚如何回滚, sẽ buộc các tác giả của hiệp ước phải suy nghĩ về những vấn đề có thể xuất hiện.

### 范围检查就是差异检查(Scope check là một kiểm tra khác biệt)

智能体产出差异──检查器读取差异、允许通配模式、禁止通配模式,以及已运行的验收命令列表── Mỗi vi phạm đều được ghi nhận, xác nhận thẻ có thể từ chối cho phép.

### 范围的两个层级:功能清单与任务契约(Hai độ cao phạm vi: danh sách tính năng và hợp đồng nhiệm vụ)

范围契约约束一个任务,不约束整个项目──智能体可以完全遵守登录修复契约, nhưng trong vòng tiếp theo quyết định của项目还需要设页、深色模式开关和路由器重写──契约从未被要求回答项目范围内的工作,只回答项目范围内的文件──

Tiếp theo, cấp độ thứ hai cần bản thân mình.`feature_list.json`◊ Nó là một dự án có thể đọc được bằng máy tính, có các file được biểu thị chờ để làm việc.`status`Vì vậy`todo``id`写入当前范围契约,并且必须在同一会话中开始第二功能. 一次只做一个功能. 不再是智能体可以找理由绕过的提示词,而是成为磁盘读取的值和关卡强制执行检查.

```json
{
  "project": "knowledge-base",
  "active": "import-pdf",
  "features": [
    { "id": "import-pdf",   "status": "in_progress", "goal": "import a PDF into the library",        "done_when": "pytest tests/test_import.py && a sample PDF appears in the library view" },
    { "id": "full-text-search", "status": "todo",     "goal": "search document text and rank hits",   "done_when": "query returns ranked results with snippets" },
    { "id": "cite-answers", "status": "todo",         "goal": "answers carry source citations",        "done_when": "every answer renders at least one clickable citation" }
  ]
}
```

| 字段 | 用途 |
|-------|---------|
| `active` | 当前会话唯一可以处理的功能；为空时需选一个并设置 |
| `features[].id` | 范围契约的 `task_id` 指向的稳定短标识 |
| `features[].status` | `todo`、`in_progress`、`done`、`blocked`；同一时间只能有一个 `in_progress` |
| `features[].goal` | 审查者能够验证的一句话目标 |
| `features[].done_when` | 将 `in_progress` 转为 `done` 的验收条件 |

两条规则使清单承担实际约束,而非装饰.`in_progress` Không thay đổi này tự nó là bắt đầu kiểm tra  giai đoạn 14 · 33): Nếu trong số hai, cuộc họp từ chối bắt đầu, cho đến khi giải quyết nhân tạo.`done`, hãy mở bảng chính xác lần tới, không cần phải giới thiệu lại những gì còn lại.

契约与清单按最小权限原则组合,与下文的合并方式相同: nhiệm vụ契约的 `allowed_files`必须位于当前功能涉及范围,绝不能超出──

```figure
wb-scope-bounce
```

## 动手实现(Construit It)

`code/main.py`实现:

- `scope_contract.json`∆ Structure Definition (Dự cấu định nghĩa) ∆ Schema, sử dụng JSON Schema ∆子集和通配模式数组.
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`
- `scope_check`, theo thỏa thuận trở lại `(violations, in_scope, off_scope)`
- 两次演示运行:一次守住范围,一次发生传播;;检查器以确确文件和原因标记越界;;

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、每次运行的判定,以及保存的 `scope_report.json`

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

Một nhà thực hành sử dụng quy tắc tăng cường quy mô, trong đó đã sử dụng các mô hình thông minh, báo cáo rằng tỷ lệ khai thác sâu không hiệu quả trong 3 tuần từ 52% xuống còn 21%, không thay đổi các mô hình thông minh.

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`Có thể là Claude Code,Cursor,Windsurf,Codex, thông qua MCP sử dụng các mã nguồn mở, cho mỗi nhiệm vụ cung cấp.`violationBudget`Các giới hạn trong ngân sách cho thấy cảnh báo, chỉ có những người vượt quá ngân sách mới từ chối hợp tác.`violationSeverity: "error" | "warning"`Sử dụng: Một ngân sách hợp lý quyết định liệu đội có thể tiếp tục sử dụng các chuyển giao chia sẻ hoặc cuối cùng là không thể chịu đựng được nó.

**按路径类别设置不对称严重度（Severity Asymmetry）。**Đối với`docs/**`                                                                                                                                                                                                                                                              `warn`; đối với `scripts/**``migrations/**``config/prod/**`                                                                                                                                                                                                                                                              `block`◊ Cái tên này không phải được viết trong hiệp ước, chứ không phải trong thời gian vận hành, vì nó khác nhau với dự án, cũng thay đổi theo nhiệm vụ.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束 thực tế đã qua thời gian; quá thời gian sau, vận hành đã không được phê duyệt lại đã từ chối tiếp tục.`network_egress`允许列表, ngăn chặn các cơ thể thông minh调用 API bên ngoài phạm vi nhiệm vụ.

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**两份范围契约同时适用时 (例如项目级契约与任务专属契约),合并规则是:对 `allowed_files`取**交集**(các hiệp ước đều phải cho phép đường này), đối với`forbidden_files`取**并集**(任意一份都可禁止),`time_budget_minutes`取最严格值(最小值),`approvals_required`累积――`network_egress`Vì vậy`None`biểu hiện không có giới hạn,`[]`Nói "không"`[...]`表示允许列表;合并时 `None`采用另一方的约束,两列表取交交交,全部拒绝仍保持全部拒绝──将这些语义写入契约的结构定义(Schema),让合并能够按照固定规则执行并接受审查──

## 实际应用( Sử dụng nó)

生产模式:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文──子智能体行动前读取契约──
- **GitHub PR。**Để hợp đồng như JSON 文件 vào PR 正文, hoặc như là một phần mềm được kiểm soát phiên bản được đưa vào.
- **LangGraph 中断（Interrupts）。**范围违规触发中断; xử lý máy hỏi nhân tạo, là mở rộng phạm vi hợp đồng, hay để cho các thông minh trở lại trong giới hạn.

契约跟随任务流转.任务关闭时,契约归档至`outputs/scope/closed/`

## 交付成果(Ship It)

`outputs/skill-scope-contract.md`Theo mô tả nhiệm vụ, tạo ra các quy mô hợp đồng, cũng như nhận dạng mô hình phân phối, trong CI cho mỗi bộ kiểm tra hoạt động khác biệt của các bộ thông minh.

## 练习(Các bài tập)

1. 添加 `network_egress`字段,列出允许访问的外部主机――拒绝访问其他主机的运行――
2. 扩展检查器:对 `docs/**`采用软失败, đối với `scripts/**`采用硬失败──解释这种不对称的依据──
3. 让契约通过静态规则集(không cần LLM) từ `goal`字段推导 `allowed_files`❖ Khi gặp mặt biên giới thứ nhất, sẽ có vấn đề gì?
4. 添加 `time_budget_minutes`Thực tế là quá nhiều thời gian rồi, anh từ chối tiếp tục.
5. Đối với cùng một sự khác biệt vận hành hai hợp đồng. Khi hai hợp đồng được áp dụng cùng một lúc, hợp đồng chính xác có nghĩa là gì?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails) 违规预算, mức độ nghiêm trọng
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的 `--strict`模式
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化实证: 52% → 21%
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) sẽ bao gồm phạm vi trong quy tắc quyền hạn tối thiểu
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统: phải/ hỏi/ cấm(must/ ask/ never)
- 阶段 14 · 27                                                                                                                                                                                                                                                            
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡
