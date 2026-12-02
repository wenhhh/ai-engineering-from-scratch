# 审查智能体:分离构建者与评分者(Reviewer Agent: Bắt đầu xây dựng và đánh dấu)

> Các cơ thể thông minh viết mã không thể đánh giá mã của mình. Người kiểm tra là vòng thứ hai, sử dụng các từ khác nhau, và chỉ đọc cách truy cập vào tất cả nội dung của người xây dựng. Phần lớn độ tin cậy đến từ sự phân chia giữa người xây dựng và người kiểm tra.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 38（验证关卡）
**Time:** 约 55 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói về lý do tại sao một người thông minh không thể kiểm tra công việc của mình một cách đáng tin cậy.
- 构建消费 构建者产品并输出 结构化审查报告的审查智能体循环──
-  viết theo các tiêu chuẩn kiểm tra về kích thước cụ thể, chứ không phải đánh giá cảm giác.
- Để kiểm tra viên tiếp cận với công việc, để kiểm tra nhân tạo bắt đầu từ sản phẩm thực sự.

## 问题(Vấn đề)

Bạn để cho cơ thể thông minh sửa chữa một thiếu sót. Nó chỉnh sửa bốn tài liệu.`passed: true`Hai ngày sau, bạn nhận ra nó chỉ sửa chữa một phần thiếu sót, và không thực sự cần sửa chữa một phần.

验收是必要条件,但不充分. 验收提出不提出的问题: giải quyết đúng vấn đề? có không mở rộng phạm vi nhưng không đánh dấu? có không đưa ra giả định của việc cần chất lượng chỉ ghi lại?

## 概念(The Concept)

```mermaid
flowchart LR
  Builder[构建智能体] --> Artifacts[差异与状态与反馈与判定]
  Artifacts --> Reviewer[审查智能体]
  Reviewer --> Rubric[reviewer_checklist.md]
  Reviewer --> Report[review_report.json]
  Report --> Human[人工批准]
```

### 审查评分标准(Định hướng đánh giá)

5 chiều, mỗi chiều tính từ 0 đến 2 分.

| 维度 | 问题 |
|-----------|----------|
| 问题匹配度（Problem Fit） | 变更是否解决了明确提出的任务，而非相近任务？ |
| 范围纪律（Scope Discipline） | 编辑是否限定在契约内，或者契约是否经过有意扩展？ |
| 假设（Assumptions） | 所有隐藏假设是否都记录在可审查的位置？ |
| 验证质量（Verification Quality） | 验收命令是否真的证明目标达成，还是只证明了较弱版本？ |
| 交接就绪度（Handoff Readiness） | 下一次会话能否从当前状态顺利接手？ |

Tổng分 10 分── dưới 7 分为软失败; dưới 5 分,或任一维度为 0 分,均为硬失败──

### 审查者是独立角色,而非独立模型 (Đại luận viên là một vai trò riêng biệt, không phải là một mô hình riêng biệt)

Người kiểm tra có thể sử dụng mô hình giống như người xây dựng.

### 审查者不能编辑差异 (Cười xem không thể chỉnh sửa sự khác biệt)

审查员读取差异、状态、反与判断,写出报告,不修补差异──如果报告说修复这里,由下一轮构建者修复,审查员继续审查──混合角色会破坏这种分离──

### 审查标准与验证关卡(Đề tài đánh giá so với cửa kiểm tra)

关卡(阶段 14 · 38) kiểm tra xác định thực tế:验收是否运行、规则是否通过、范围是否守住──审查者作定性判断:工作是否正确、是否有文档、交接是否可用──两者都需要──

```figure
wb-builder-marker
```

## 动手实现(Construit It)

`code/main.py`实现:

- `ReviewerInputs`Số liệu, 打包审查者读取的产品──
- Mỗi chiều kích của một hàm                                                                                                                                                                                                                                                            
- `review_report.json`写入器,包含五项分数、总分和判定`pass``soft_fail``hard_fail`(■)
- Hai ví dụ: làm sạch thay đổi, và  test đúng  vấn đề sai  thay đổi.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: viết vào đĩa 2 báo cáo kiểm tra, cũng như bảng xếp hạng kích thước trong máy tính điều khiển

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

Thực tế: Hệ thống AI Code Review của Cloudflare năm 2026 tháng 4 tháng 4, trong 30 ngày, đối với 5.169 kho chứa 48,095 yêu cầu hợp nhất đã chạy 131.246 lần kiểm tra.

Có 4 phương pháp để làm cho phương pháp này có thể quy mô hơn:

**专业审查池（Specialist Pool），而非一个庞大审查者。**Một nhà kiểm tra sử dụng 5 tiêu chuẩn phù hợp với kho cá nhân. Một khi kho có một khóa bảo mật, hiệu suất và khu vực tài liệu, hãy tách thành một vai trò chuyên nghiệp nhỏ hơn.

**把偏差缓解（Bias Mitigation）作为设计要求，而非优化项。**LLM 裁判呈现四种稳定偏差(Adnan Masood,2026年4月): vị trí偏差(GPT-4 đối với (A,B) 与 (B,A) 序列判断约有40%不一致) 冗长偏差(较长输出分分约高估 15%、自我偏差(裁判偏爱与模型家族的输出) 权力偏差 ((对引用知名作者的内容高估评)) 缓解方法:两种顺序都评估,只明确一致的胜利;使用确实奖励简洁的14 分量表;跨模型家族轮换法官;评分前删除作者姓名;;

**使用校准集（Calibration Set），而非凭感觉。** chuẩn bị 1020 nhiệm vụ lịch sử được xác định chính xác. Mỗi lần sửa đổi, các lời khuyên đều khiến các nhà kiểm tra chạy lại. Nếu tỷ lệ phù hợp với các hồ sơ lịch sử thấp hơn 80%, cần phải sửa đổi tiêu chuẩn trước, giao lại cho các nhà kiểm tra.

**与关卡配合的混合规范（Hybrid Norm）。**验证关卡(阶段 14 · 38) xử lý kiểm tra xác định(验收是否运行、测试是否通过、范围是否守住)

## 实际应用( Sử dụng nó)

生产模式:

- **Claude Code 子智能体（Subagents）。**构建者关闭任务后运行审查子智能体,并将维度分数作为评论发布到 PR──
- **OpenAI Agents SDK 交接（Handoffs）。**Khi hoàn thành nhiệm vụ, người xây dựng giao tiếp với nhà kiểm tra.
- **双模型配对（Two-model Pairing）。**构建者运行更快、更便宜的模型──审查者使用更强模型和更小上下文,专注判断──

Khi nhân tạo không thể kiểm tra từng lần, kiểm tra viên là đôi mắt thứ hai của việc làm tăng.

## 交付成果(Ship It)

`outputs/skill-reviewer-agent.md`Các quy định kiểm tra chuyên môn về các dự án sinh sản, kiểm tra các sản phẩm của người xây dựng, cũng như tích hợp các thẻ kiểm tra, để kiểm tra nhân tạo bắt đầu từ báo cáo bằng văn bản chứ không phải từ trang trắng.

## 练习(Các bài tập)

1. Thêm các chiều thứ sáu liên quan đến lĩnh vực sản phẩm của bạn.
2. 用两种系统提示词 (简短,冗长)运行审查员―― कौन là báo cáo có thể được đọc nhân tạo hơn?
3. Để mỗi kích thước thêm `confidence`字段──最小分维度的信任度低于0.6 时,拒绝交付报告──
4. 构建校准集:10 个已知正确判定的历史任务终结记录――让审查员评估, tìm ra những gì không phù hợp với lịch sử ghi chép――
5. 添请求更多证据的交互: kiểm tra viên có thể yêu cầu người xây dựng thực hiện một thử nghiệm trước khi đánh giá.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 审查评分标准（Reviewer Rubric） | “检查清单” | 五维 0–2 分评分，每个维度有书面问题 |
| 软失败（Soft Fail） | “需要修改” | 总分低于 7；构建者收到待处理发现 |
| 硬失败（Hard Fail） | “拒绝” | 总分低于 5 或任一维度为 0；中止并告知人工 |
| 角色分离（Role Separation） | “换提示词” | 同一模型可担任两个角色；关键在输入与立场 |
| 置信度下限（Confidence Floor） | “不交付低信号报告” | 标准判断不确定时拒绝输出判定 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 七专业角色加协调者架构,30 天运行 13.1万次
- [智能体作为裁判：用智能体评估智能体（Agent-as-a-Judge: Evaluating Agents with Agents，OpenReview / ICLR）](https://openreview.net/forum?id=DeVm3YUnpj) DevAI 基准,366 项分层解决方案要求
- [Adnan Masood：基于评分标准的评估与 LLM 裁判：方法、偏差与实证验证（Rubric-Based Evaluations and LLM-as-a-Judge: Methodologies, Biases, Empirical Validation）](https://medium.com/@adnanmasood/rubric-based-evals-llm-as-a-judge-methodologies-and-empirical-validation-in-domain-context-71936b989e80)4 phương pháp giảm thiểu sự khác biệt
- [MLflow：LLM 裁判评估（LLM-as-a-Judge Evaluation）](https://mlflow.org/llm-as-a-judge) phân chia công cụ sản xuất của nhà xây dựng/hạ toán
- [LangChain：用人工修正校准 LLM 裁判（How to Calibrate LLM-as-a-Judge with Human Corrections）](https://www.langchain.com/articles/llm-as-a-judge) 校准集工作流
- [Evidently AI：LLM 裁判完整指南（LLM-as-a-judge: A Complete Guide）](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
- [Arize：LLM 裁判入门与预置评估器（LLM as a Judge — Primer and Pre-Built Evaluators）](https://arize.com/llm-as-a-judge/)
- 阶段 14 · 05  自我改进(Sự tinh chỉnh) với CRITIC(单智能体自审基线)
- 阶段 14 · 30  评估驱动的智能体开发 (校准集生成器)
- 阶段 14 · 38  审查者读取的验证关卡
- 阶段 14 · 40  审查报告进入的交接包
