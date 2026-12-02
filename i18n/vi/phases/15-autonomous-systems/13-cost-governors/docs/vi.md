# 动作预算、代上限与成本控制器(Budget hành động, giới hạn lặp lại và quản trị chi phí)

> Một loại điện tử trung ương thông minh cơ thể kích hoạt  đơn đặt hàng theo dõi  kỹ năng sau, tháng bằng LLM 成本 từ $1,200 跳至 $4,800── đây không phải là sai lầm định giá, mà là một hệ thống thông minh tìm ra một vòng lặp mới và tiếp tục chi tiêu.`max_tokens`、 mỗi nhiệm vụ từ元与美元预算、 hàng ngày/ hàng tháng giới hạn,代 giới hạn, phân cấp mô hình đường路由,提示词缓存、上下文窗口化、昂贵动作上的 HITL 检查点、超预算紧急停止。Anthropic Claude Code Agent SDK 以不同名称提供同类机制──财务速率限制,例如10分超越 >$50 即切断访问,比月度上更快捕获循环──

**Type:** Learn
**Languages:** Python（标准库，分层成本控制器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 12（持久执行，Durable execution）
**Time:** ~60 分钟

## 问题(Vấn đề)

Các công ty thông minh sẽ gọi đây là một mô hình thất bại gọi là 钱包拒绝服务 (Denial of Wallet) : liên tục suy luận, điều chỉnh công cụ, tính phí, nhưng không có gì ngăn chặn, vì cơ chế không được thiết kế để ngăn chặn 

Giải pháp không phải là thiết lập một giá trị số, mà là đặt ra các giới hạn đa tầng trên các thước đo và độ phân tích thời gian khác nhau: mỗi yêu cầu, mỗi nhiệm vụ, mỗi giờ, mỗi ngày, mỗi tháng. Có một hệ thống kiểm soát được thiết kế tốt, có thể phát hiện ra vòng lặp bị mất kiểm soát trong vài phút.

Đây là khóa học kỹ thuật: toán học đơn giản, đội thất bại trong thực hiện kỷ luật.

## 概念(The Concept)

### 成本控制器(Số thống đốc chi phí)

1. **每请求 `max_tokens`。**简单直接, ngăn chặn việc sử dụng đơn giản tạo ra vô hạn长补全.
2. **每任务词元预算。**整次运行不超过N 词元,到上限硬停止──
3. **每任务美元预算。**Với từ đồng ngân sách giống nhau, nhưng sử dụng đồng tiền计量;`max_budget_usd`
4. **每工具调用上限。**Cuối cùng N lần `WebFetch`N lần nữa`shell_exec`Đúng vậy.
5. **迭代上限（`max_turns`）。**限制智能体循环总代数, ngăn chặn vòng lặp suy luận vô hạn
6. **每分钟 / 每小时 / 每日 / 每月上限。**滚动窗口, trong các thời gian khác nhau
7. **财务速率限制。**Ví dụ: 10 phút chi phí hơn 50 đô la, cắt đứt truy cập, trong tháng giới hạn trên kích hoạt trước bắt đầu vòng đốt tiền.
8. **分层模型路由（Tiered model routing）。**默认小模型, chỉ trong phân loại rằng nhiệm vụ cần khi nâng cấp mô hình lớn.
9. **提示词缓存（Prompt caching）。**系统提示词和稳定上下文存于服务商缓存,重发词元成本接近零──
10. **上下文窗口化（Context windowing）。**Thông qua nén/chổ phần sẽ hoạt động trên văn bản dưới để giữ ở  giá trị, trực tiếp giảm giá trị từ:
11. **昂贵动作上的 HITL 检查点。**已知昂贵动作前,如长工具调用、大下载、高价模型升级, yêu cầu người dùng nhấn xác nhận。
12. **预算超限紧急停止。**任一上限触发,会话停止;记录上限,并要求独立重新启动路径──

### Tại sao cần một giới hạn đơn giản chứ không phải một giới hạn đơn giản?

单一月度上限只能在钱包耗尽后捕获失控智能体;单请求上限不能捕获会话级问题――不同失效模式需要不同时间度:

- **失控循环**(困在 5 秒重试中): bởi tốc độ hạn chế bắt giữ
- **缓慢泄漏**(per task工作量约为预期 ~2x): Từ hàng ngày lên giới hạn bắt giữ:.
- **有问题的发布**(New Version Using 5x 词元): Từ mỗi tuần / 每月上限捕获──
- **合理激增**(true need而非错误):由小时 / 日上限捕获,附清晰日志。

### 运行框架预算接口(Một bề mặt ngân sách sử dụng)

Claude Code Agent SDK Công khai tài liệu cung cấp:

- `max_turns`代上限──
- `max_budget_usd`USD:  giới hạn,  giới hạn ngừng cuộc họp.
- `allowed_tools`- `disallowed_tools`: tool permit with reject danh sách:
- 工具使用前的子, dùng để tự xác định chi phí核算。

Những giới hạn này nên được đặt ra với quyền hạn bậc (第 10 课)结合使用──未设置 `max_budget_usd`của `autoMode`会话, sẽ tự hành trong tình trạng thiếu ngân sách hạn chế.

### 欧盟 AI 法案与 OWASP đại lý Top 10

Microsoft Agent Governance Toolkit  bao gồm OWASP Agentic Top 10 và EU AI 法案第 14 条

### 已观察到的  đã quan sát thấy$1,200 → $4.800 trường hợp$1,200 → $4.800 trường hợp)

Ví dụ thực tế trong tài liệu Microsoft: sau khi tăng công cụ điện tử, chi phí hàng tháng tăng lên bốn lần ban đầu. Công cụ cho phép nó trong mỗi phiên họp, kiểm tra vòng tròn đặt hàng trạng thái. Không vòng kiểm tra, không giới hạn hàng công cụ, không giới hạn xung quanh so với tăng trưởng cảnh báo.

```figure
cost-governor-stack
```

## 实际应用( Sử dụng nó)

`code/main.py`模拟 có không phân cấp vận hành của bộ điều khiển chi phí.

## 交付成果(Ship It)

`outputs/skill-agent-budget-audit.md`审计拟议部署的成本控制器,标记缺失层

## 练习(Các bài tập)

1. 运行 `code/main.py` xác nhận giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn tốc độ trên đường đua  giới hạn

2. Đối với trình duyệt thông minh (Bản học 11) thiết kế mỗi công cụ trên giới hạn.

3. 阅读 Microsoft Agent Governance Toolkit 文档, liệt kê từng giới hạn, chiếu vào vòng lặp mất kiểm soát, chậm rò rỉ, có vấn đề phát hành, tăng một trong số đó.

4. Để thực hiện một nhiệm vụ thực tế, việc vận hành ước tính chi phí, ví dụ: phân loại và xử lý sơ bộ 50 vấn đề trong kho.`max_budget_usd`设为点估计的2x,并解释为何采用2x──

5. Claude Code của `max_budget_usd`按会话累计成本触发. 设计外部补充速率限制: 什么触发切断,如何重新启动?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 钱包拒绝服务（Denial of Wallet） | “失控账单” | 智能体循环产生花费，没有上限阻止 |
| max_tokens | “每请求上限” | 单次补全大小上限 |
| max_turns | “迭代上限” | 会话内智能体循环迭代上限 |
| max_budget_usd | “美元紧急停止开关” | 会话成本上限，超限中止 |
| 速率限制（Velocity limit） | “速率上限” | 短窗口花费限制，例如 $50 / 10 分钟 |
| 分层路由（Tiered routing） | “小模型优先” | 默认廉价模型，仅分类器认为需要时升级 |
| 提示词缓存（Prompt caching） | “缓存系统提示词” | 服务商缓存使重发词元成本接近零 |
| HITL 检查点（HITL checkpoint） | “人工批准门禁” | 昂贵动作前需人类点击 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic Claude Code Agent SDK：智能体循环与预算](https://code.claude.com/docs/en/agent-sdk/agent-loop)- Có thể là:`max_turns``max_budget_usd`、工具允许列表──
- [Microsoft Agent Framework：人在回路与治理](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop): cost controller checkout点──
- [Anthropic：Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview): dịch vụ thương mại bên cạnh kiểm soát chi phí:
- [Anthropic：提示词缓存（Claude API 文档）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): bộ phận lưu trữ
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):长时程智能体成本特征──
