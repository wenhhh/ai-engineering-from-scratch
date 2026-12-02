# 评估驱动的智能体开发(Tăng tiến bằng cấp)

>  Từ đơn giản提示词 bắt đầu, thông qua đánh giá toàn diện tối ưu hóa, chỉ cần tăng nhiều bước khi cần thiết.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段全部内容。
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出三个评估层:静态基准"", tự định nghĩa离线"",在线生产",以及各自用途.
- 解释 chu kỳ chặt chẽ của máy đánh giá
- Mô tả thực hành tốt nhất năm 2026: đánh giá và mã hóa được đặt cùng nhau, hoạt động trong CI, để PR đưa ra.
- Các trường hợp đánh giá được tạo ra cho mỗi lớp học giai đoạn 14.

## 问题(Vấn đề)

智能体能通过演示,却会以演示无法预测的方式失败在生产中. 基准回答是模型总体有能力吗,而不是智能体是否交付正确补丁为我的产品. 答案是三层持续评估,并将每个护和学到的规则映射到评估用例.

## 概念(The Concept)

### 三个评估层 (Thứ lớp đánh giá)

1. **静态基准（Static benchmarks）**:代码使用 SWE-bench Verified(第 19 课),网页/桌面使用 WebArena/OSWorld(第 20 课),通用能力使用 GAIA(第 19 课),工具使用采用 BFCL V4(第 06 课) 用于跨模型比较和回归门禁──污染确实存在:SWE-bench+ 发现 32.67% 解答泄漏──始终报告SWE-bench Verified 或经泄漏审计的数据(集如SWE-bench+) 分数

2. **自定义离线评估（Custom offline evals）**: đối với hình thức sản phẩm:
   - LLM 作为裁判 ((Langfuse、Phoenix、Opik,第 24 课)
   - 基于执行:运行补丁,检查测试──
   - 基于轨迹:将动作序列与黄金轨迹相比; OSWorld-Human 显示顶尖智能体步骤数为黄金轨迹的1.42.7倍

3. **在线评估（Online evals）**: mặt đối với sản xuất:
   - 会话回放 (Langfuse)
   - 护触发告警 (第 16、21 课)
   - 逐步成本与延迟跟踪 (第 23 课 OTel 跨度)

### 评估器优化器(Tình đánh giá-tích cực,Anthropic)

Chuyện liên quan:

1. 提议者生成输出──
2. 评估器判断――
3. 改进, cho đến khi đánh giá máy quyết định thông qua.

Đây là sự thúc đẩy tự cải tiến (Self-Refine, 第 05 课) . Đối với bất kỳ quá trình nào cần đảm bảo độ tin cậy của cơ thể thông minh, chúng ta có thể tham gia vào vòng lặp của các thiết bị đánh giá và tối ưu hóa ở cấp ngoài.

### 2026 年最佳实践(2026 thực hành tốt nhất)

- 评估与代码 được đặt cùng nhau.
- Mỗi PR đều hoạt động trong CI.
- Theo đánh giá số phần tử đã kết hợp, ví dụ:
- Mỗi bài tập được chiếu vào một trường hợp sử dụng đánh giá.
- Mỗi quy tắc học tập, như suy nghĩ, quy tắc học tập về dòng công việc, đều được mô tả thành một ví dụ thất bại.

### 串联第 14 阶段(Tích hợp giai đoạn 14)

第14 阶段大多数课程都会产生评估用例, dưới đây là danh sách các nội dung điển hình nhất:

| 课程 | 生成的评估用例 |
|--------|------------------------|
| 01 智能体循环（Agent Loop） | 预算耗尽、无限循环守卫 |
| 02 ReWOO | 工具失败时规划器正确重规划 |
| 03 Reflexion | 重试时应用学到的反思 |
| 05 Self-Refine/CRITIC | 裁判判定改进后的输出通过 |
| 06 工具使用（Tool Use） | 参数强制转换有效，未知工具被拒绝 |
| 07-10 记忆（Memory） | 检索引用匹配来源，过期事实失效 |
| 12 工作流模式（Workflow Patterns） | 每种模式产生正确输出 |
| 13 LangGraph | 恢复准确重现状态 |
| 14 AutoGen 参与者（Actors） | 死信队列捕获崩溃处理器 |
| 16 OpenAI Agents SDK | 护栏针对正确输入触发拦截 |
| 17 Claude Agent SDK | 子智能体结果返回编排器 |
| 19-20 基准（Benchmarks） | SWE-bench Verified 分数、WebArena 成功率、OSWorld 效率 |
| 21 计算机使用（Computer Use） | 逐步骤安全捕获注入 DOM |
| 23 OTel | 跨度发出必需属性 |
| 26 失效模式（Failure Modes） | 检测器标注已知失败 |
| 27 提示词注入（Prompt Injection） | PVE 拒绝被投毒的检索内容 |
| 28 编排（Orchestration） | 监督者路由到正确专家 |
| 29 运行时形态（Runtime Shapes） | 死信队列处理 N% 的失败 |

Nếu các bộ đánh giá có từng dòng có các trường hợp, bạn đã bao gồm phần cốt lõi của giai đoạn 14.

### 评估驱动开发的失效点 (nơi phát triển dựa trên đánh giá thất bại)

- **没有基线（No baseline）。**Không có đánh giá về tình trạng bình thường cuối cùng được biết là khó hiểu, nên lưu trữ
- **LLM 裁判缺乏事实依据（LLM-judge without grounding）。**裁判也会幻觉──采用Critic 模式 ((第 05 课), dùng các công cụ bên ngoài để phán xét cung cấp cơ sở──
- **对评估过拟合（Over-fitting to evals）。** Đánh giá sự ưu tiên về sự thay đổi sử dụng thực tế của sản xuất
- **不稳定评估（Flaky evals）。**Không xác định sử dụng trường hợp xảy ra báo cáo sai, nên cố định với hạt 保存状态快照。

```figure
ae-eval-three-layers
```

## 动手实现(Construit It)

`code/main.py`: : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : :  : :  : : :   : : :   :  

- 带类别(chỉ số  tùy chỉnh  trực tuyến)
- 待测脚本化智能体──
- 评估器优化器循环: đề议, phán đoán, cải tiến cho đến khi thông qua hoặc đạt được số lượng lớn nhất.
- CI 门禁:汇总通过率,以及相对基线的回归

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: từng trường hợp thông qua hoặc thất bại 归归标志 CI 门禁裁决

## 实际应用( Sử dụng nó)

- sẽ đánh giá các ví dụ sử dụng được viết trong cùng kho chứa mã thông minh.
- Mỗi PR đều qua CI 运行.
- Trở lại, xây dựng thất bại.
- 持续跟踪通过率──
- Mỗi lần sản xuất thất bại sẽ được kết nối với một trường hợp sử dụng mới.

## 交付成果(Ship It)

`outputs/skill-eval-suite.md`Để xây dựng các sản phẩm thông minh, bao gồm các bộ đánh giá ba cấp, bao gồm CI 门禁和回归跟踪.

## 练习(Các bài tập)

1. 选择一次生产失败,编写可复现的评估用例――智能体现在能通过吗?
2. Để xây dựng trong lĩnh vực của mình bao gồm thực tế, ngữ ngữ, phạm vi của ba chiều LLM  thẩm phán quy định, đối với 50 bài đánh giá.
3. Để đánh giá các bộ phận liên kết CI, trở lại >=5% 时使 xây dựng thất bại.
4. 添加轨迹效率指标: Điện tử đã sử dụng bao nhiêu bước so với đường mòn vàng?
5. Các trường hợp đánh giá trong bộ bài học sẽ được phân tích vào giai đoạn 14. Có những thiếu sót hay không?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 静态基准（Static benchmark） | “现成评估” | SWE-bench、GAIA、AgentBench、WebArena、OSWorld |
| 自定义离线评估（Custom offline eval） | “领域评估” | 针对产品形态使用 LLM 裁判、执行或轨迹评估 |
| 在线评估（Online eval） | “生产评估” | 会话回放、护栏告警、成本和延迟跟踪 |
| 评估器优化器（Evaluator-optimizer） | “提议—判断—改进” | 迭代直到裁判判定通过 |
| CI 门禁（CI gate） | “合并阻断器” | 评估回归时使构建失败 |
| 基线（Baseline） | “最后已知正常状态” | 用于检测回归的参考分数 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类专家最少步骤数 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Từ đơn giản bắt đầu, để đánh giá tối ưu hóa
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): nhân tạo 选基准
- [Berkeley 函数调用排行榜（Function Calling Leaderboard）](https://gorilla.cs.berkeley.edu/leaderboard.html):工具使用基准
- [Langfuse 文档](https://langfuse.com/)Thử nghiệm: đánh giá và trao đổi
