# 验证关卡(Verification Gates)

> 智能体无权自行把工作标记为完成――验证关卡读取范围契约、反日志、规则报告与差异, chỉ trả lời một câu hỏi:

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 33（规则），阶段 14 · 36（范围），阶段 14 · 37（反馈）
**Time:** 约 55 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将验证关卡 được định nghĩa là hàm xác định đối với sản phẩm trên cơ sở làm việc.
- Để đưa ra các quy tắc báo cáo, phạm vi báo cáo, phản ghi chép và sự khác biệt được kết hợp để một quyết định.
- 输出审查智能体与CI城市能读取 `verification_report.json`
- Khi bất kỳ sự cản trở nào thất bại, không có ngoại lệ nào.

## 问题(Vấn đề)

智能体 quá dễ dàng tuyên bố thành công.

-  trông không sai. mô hình đọc sự khác biệt của mình, quyết định nó là đúng.
- 测试通过了──说得肯定, nhưng không có ghi chép về việc test thực sự chạy.
- 满足验收要求.把验收标准解释得足够宽松,变成任何像是完成的东西.

工作台的解决方案是一个统一验证关卡:读取智能体已产生的材料,做出判断.

## 概念(The Concept)

```mermaid
flowchart TD
  Diff[差异] --> Gate[verify_agent.py]
  Scope[scope_report.json] --> Gate
  Rules[rule_report.json] --> Gate
  Feedback[feedback_record.jsonl] --> Gate
  Gate --> Verdict[verification_report.json]
  Verdict --> Pass{通过?}
  Pass -- 是 --> Review[审查智能体]
  Pass -- 否 --> Refuse[拒绝完成并告知人工]
```

### 关卡检查什么(Điều gì cổng kiểm tra)

| 检查 | 来源产物 | 严重度 |
|-------|-----------------|----------|
| 所有验收命令均已运行 | `feedback_record.jsonl` | block |
| 所有验收命令退出码均为零 | `feedback_record.jsonl` | block |
| 范围检查没有禁止写入 | `scope_report.json` | block |
| 范围检查没有范围外写入 | `scope_report.json` | block 或 warn |
| 所有阻断级规则均通过 | `rule_report.json` | block |
| 反馈中没有 `null` 退出码 | `feedback_record.jsonl` | block |
| 变更文件匹配 `scope.allowed_files` | 两者 | warn |

`warn`发现为判定添注释;`block`发现阻止出现 `passed: true`

### 确定性,而非概率性(Deterministic, không có khả năng)

Đồng nhóm sản phẩm mỗi lần đều phải được nhận được sự đánh giá tương tự. Không thể sử dụng LLM 裁判――LLM 裁判 thuộc về bên kiểm tra.

### Một báo cáo, một đường dẫn)

Mỗi nhiệm vụ kết thúc,关卡输出一份`verification_report.json`, viết vào`outputs/verification/<task_id>.json`❖ CI 消费 cùng một con đường.

### 拒绝,不设例外 (không có ngoại lệ)

智能体不能覆盖阻断级发现. Chỉ có người công nhân có thể bỏ qua ngoại lệ, và phải ghi lại.`override_reason`和 `overridden_by`User ID. ngoại lệ là một sự thay đổi của chữ ký, không phải là quyết định của một người thông minh.

```figure
wb-gate-sequence
```

## 动手实现(Construit It)

`code/main.py`实现:

- Các bộ tải hàng nhập khẩu, tất cả sử dụng dữ liệu địa phương, để bài học tự chứa.
- `verify(task_id, artifacts) -> VerdictReport`纯函数――
- 显示 kết quả kiểm tra từng bài và cuối cùng thông qua/ thất bại của máy in ấn
- 包含三个任务场景的演示:全部通过、范围蔓延、缺少验收──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 三份判定报告, mỗi bộ đều tồn tại bên cạnh脚本

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

5 mô hình nâng cấp các kết nối từ một nhiệm vụ kiểm tra tĩnh tiếp theo lên điểm quyết định cuối cùng

**纵深防御（Defense-in-depth），而非单一关卡。**提交前子 → CI 状态检查 → 工具调用前授权子 → 合并前关卡── mỗi tầng đều xác định, một tầng漏掉的失败由下层捕获──microservices.io 的 2026 年 3 月手明确指出:提交前子不可绕过,因为不同于模型侧技能,它不依赖智能体遵守指令──验证关卡位于CI/合并前层──

**确定性检查负责防御，模型裁判只处理细微判断。**Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân tích: Phân: Phân tích: Phân công: Phân: Phân: Phân công: Phân công: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân công: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân: Phân:

**签署的例外放行日志（Signed Override Log），而非 Slack 讨论串。**Mỗi lần đi qua`outputs/verification/overrides.jsonl`写入一行,包含时间、发现代码、原因、签署用户、当前 HEAD 提交──运行时拒绝缺少签名的放行;审计轨迹由 git 跟踪──这些记录使例外放行政策能够接受审计,而不是只是形式规则──

**把覆盖率下限（Coverage Floor）作为一等检查。** `coverage_report.json`Vì vậy`coverage_floor`检查提供输入,默认下限为80%──实测覆盖率低于下限,或比上次合并下限下降超过1百分点,关卡失败──没有此检查,智能体会删失测,而验证报告仍然全绿──

**`--strict` 模式把警告升级为阻止。**Đối với việc phát hành phân支、阻塞交付 PR hoặc sau tai nạn,`--strict`Để biến mỗi cảnh báo thành thất bại, việc mở cửa theo các phân khúc chọn lựa được bật, không được coi là toàn bộ, vì mọi thứ nghiêm ngặt xử lý sẽ làm tổn hại đến quy trình hàng ngày.

## 实际应用( Sử dụng nó)

生产模式:

- **CI 步骤。** `verify_agent`任务 đối với sản phẩm cuối cùng của cơ thể thông minh.`passed: true`, đồng thời bảo vệ trên từ chối để đi.
- **交接前钩子（Pre-handoff Hook）。**智能体运行时在生成交接文档前调用关卡──没有通过判定,就没有交接──
- **人工排查（Manual Triage）。**Khi người thông minh tuyên bố thành công và người nhân có nghi ngờ, người điều hành đọc báo cáo.

关卡是工作台流程的最终决策点──其余工作台支能力──

## 交付成果(Ship It)

`outputs/skill-verification-gate.md`Để kết nối các chương trình cụ thể: những lệnh nhận nào cung cấp nhập khẩu, những quy tắc nào cho mức chặn, những quy định nào được chấp nhận để ghi lại ngoài phạm vi, và cách lưu trữ ngoại lệ và đăng ký nhật ký kiểm toán.

## 练习(Các bài tập)

1. 添加 `coverage_floor`检查: Test order phải tạo ra ít nhất 80% của tỷ lệ phủ sóng báo cáo.
2. 支持 `--strict`模式, sẽ mỗi `warn`升为 `block` ghi lại những trường hợp cần được chấp nhận sử dụng một cách nghiêm ngặt.
3. 让关卡除 JSON 外还输出 Markdown 摘要──说明哪些字段应进入摘要及其依据──
4. 添加 `time_since_last_human_touch`检查: n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n
5. Đối với sản phẩm thực tế khác biệt trong sản phẩm.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 验证关卡（Verification Gate） | “阻止事情继续的检查” | 针对工作台产物的确定性函数，输出通过／失败判定 |
| 阻断级严重度（Block Severity） | “硬失败” | 阻止 `passed: true`，且需签署例外放行的发现 |
| 例外放行日志（Override Log） | “为什么让它通过” | 含原因与用户 ID 的签署条目，由审查进行审计 |
| 验收命令（Acceptance Command） | “证据” | 零退出状态定义 `done` 的 shell 命令 |
| 单一报告路径（One Report Path） | “事实来源” | `outputs/verification/<task_id>.json`，CI 与人工共同消费 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [microservices.io：GenAI 开发平台护栏（GenAI Dev Platform: Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [ICMD：2026 年智能体 AI 运维手册（The 2026 Playbook for Agentic AI Ops）](https://icmd.app/article/the-2026-playbook-for-agentic-ai-ops-guardrails-costs-and-reliability-at-scale-1776661990431) 审批关卡阶梯:草稿 → 审批 → 值内自动执行
- [类型检查合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483) Lean 4  như xác định quan hệ của
- [logi-cmd/agent-guardrails：合并关卡规格（Merge Gate Spec）](https://github.com/logi-cmd/agent-guardrails)  phạm vi và biến đổi
- [Guardrails AI x MLflow](https://guardrailsai.com/blog/guardrails-mlflow) 确定性验证器作为CI 评分器
- 阶段 14 · 27  提示注入防御(关卡的对抗防御搭档)
- 阶段 14 · 36  Các quy định về phạm vi thực hiện
- 阶段 14 · 37  The关卡评分的反日志
- 阶段 14 · 39  关卡交接给的审查智能体
