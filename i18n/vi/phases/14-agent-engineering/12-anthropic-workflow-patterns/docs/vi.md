# Anthropic 的工作流模式:简单优于复杂(Anthropic's Workflow Patterns: Simple Over Complex)

> Schluntz và Zhang (Anthropic,2024 年 12 月) phân biệt dòng chảy làm việc (Workflow,预定义路径) với các thiết bị thông minh (Agent,动态工具使用) 五种工作流模式覆盖大多数情况──从直接API调用开始,只有无法预测步骤时才添加智能体──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói出 Antropic 的五种工作流模式:提示词链(Prompt chain) 、路由) 、并行化 (路由) 、并行化 (路由) 、编排器-执行器 (执行器) 、评级器-优化器 (评估器-优化器) 、评级器-优化器 (评估器-优化器) 、评级器-优化器 (优化器) 、
- Giải thích sự khác biệt giữa các cơ thể thông minh và dòng công việc, cũng như chi phí xây dựng riêng của họ.
- 识别何时应选工作流而非智能体,以及相反情况──
- Sử dụng văn bản LLM, để thực hiện tất cả năm mô hình.

## 问题(Vấn đề)

Một số vấn đề chỉ cần một lần điều chỉnh chức năng, nhóm chọn nhiều khung thông minh. Giá thực sự tồn tại: khung tăng cấp, phủ kín lời khuyên, ẩn dòng kiểm soát, và đưa ra sự phức tạp quá sớm.

## 概念(The Concept)

### 工作流与智能体(Tổ chức công việc vs đại lý)

- **工作流（Workflow）。**通过预定义代码路径编排 LLM 与工具――工程师掌握图――
- **智能体（Agent）。**LLM 动态指挥自己的工具,自行决定步骤――模型掌握图――

两者都有适用场景――工作流更便宜、更快、更容易调试――智能体能够解决开放式问题,但其故障模式更难推断――

### 增强型 LLM (Làm việc làm bằng pháp luật tăng cường)

五种模式的基础是:一个LLM 接入三项能力,搜索(检索) 、工具(行动) 、记忆(持久化) ∼ bất kỳ API 调用都可以使用它们──

### 5 kiểu hình thức

1. **提示词链（Prompt chaining）。**调用 1 的输出是调用 2 的输入. 适用于 nhiệm vụ có thể phân giải rõ ràng.

2. **路由（Routing）。**Các loại LLM  chọn调调哪个下游 LLM 或工具──适用于 các loại nhập nhập cần xử lý khác nhau, chẳng hạn như một dòng hỗ trợ, thanh toán, thiếu hụt, bán hàng──

3. **并行化（Parallelization）。**并发运行 N 次 LLM 调用,再聚合结果──两种形态:分块(分块,不同片段) 和投票(投票,同一提示词运行 N 次,再按多数或综合结果汇总)

4. **编排器-执行器（Orchestrator-workers）。**编排器 LLM 动态 quyết định vận hành các trình điều hành, trình điều hành cũng là LLM, tái tổng hợp sản lượng của nó.

5. **评估器-优化器（Evaluator-optimizer）。**Một LLM  đưa ra câu trả lời, một LLM  đánh giá nó.

### 工作流何时优于智能体(Trong nơi các dòng công việc đánh bại các đại lý)

- **可预测任务（Predictable tasks）。**Nếu có thể liệt kê các bước, thì nên được liệt kê.
- **成本受限任务（Cost-bound tasks）。**Số bước trong dòng công việc có giới hạn, trí thông minh có thể mất kiểm soát tăng trưởng.
- **合规受限任务（Compliance-bound tasks）。**Các nhà kiểm toán muốn đọc trực tiếp bức tranh, thay vì suy đoán nó từ quỹ đạo.

### 智能体何时优于工作流(Trong nơi các đại lý đánh bại các dòng công việc)

- **开放式研究（Open-ended research）。**Bước tiếp theo phụ thuộc vào nội dung của bước tiếp theo.
- **长度可变任务（Variable-length tasks）。**工作可能持续几分钟到几小时,步数未知──
- **新领域（Novel domains）。**尚不清楚正确工作流时,先探索,后固化.

### 配套的上下文工程(Đồng công trình thiết kế ngữ cảnh)

 hướng tới AI 智能体的有效上下文工程(Traduction of Effective Context Engineering for AI agents,Anthropic,2025) sẽ tương ứng với các ngành hình thức hóa:200k 窗口 là ngân sách, không phải là một container。 cần quyết định đưa vào gì、何时压缩、何时允许上下文增长──阶段 14 的上下文压缩课详细讨论此事,即本课程重新编号前阶段 14 的第 06 课程──

```figure
workflow-chain
```

## 动手实现(Construit It)

`code/main.py`Sử dụng `ScriptedLLM`实现全部五种工作流模式:

- `prompt_chain(input, steps)`:顺序执行。
- `route(input, classifier, handlers)`:分类 + 分派。
- `parallel_vote(prompt, n, aggregator)`:运行 N 次并聚聚¬¬¬¬¬¬¬¬¬¬¬
- `orchestrator_workers(task, workers)`:编排器选择执行器。
- `evaluator_optimizer(task, proposer, evaluator, max_iter)`: vòng tròn cho đến qua.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Mỗi mô hình đều in theo đường của riêng mình. Mỗi mô hình có khoảng 10-15 dòng mã, và chi phí của khung là hàng ngàn dòng.

## 实际应用( Sử dụng nó)

- Hầu hết các nhiệm vụ trực tiếp sử dụng API 调用.
- 只有模式确实需要持久状态(LangGraph) 、参与者模型并发(AutoGen v0.4) 或角色模板(CrewAI) 当,才使用框架──
- 希望复用Claude Code的执行框架 (Harness) 不自行重建时,选择Claude Agent SDK──

## 交付成果(Ship It)

`outputs/skill-workflow-picker.md`Theo mô tả nhiệm vụ chọn mô hình thích hợp, bao gồm các quyết định dựa trên, cũng như các con đường xây dựng lại cho các cơ thể thông minh khi không có lưu lượng công việc.

## 练习(Các bài tập)

1. 实现带信任度值的路由──低于值 -> 升级给人工──一线支持场景中的值应设在哪里?
2. Vì vậy`parallel_vote`添加超时.                                                                                                                                                                                                                                                            
3. sẽ`evaluator_optimizer`改为多臂老虎机: 跨代保留前 2输出,避免后期的好结果被后期的坏结果覆盖──
4. 组合提示词链与路由:路由器从三条链中选择一条──与单个大提示词方案比较词元成本──
5.  chọn một chức năng sản xuất của bạn, vẽ ra công việc và thống kê các bước.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作流（Workflow） | “预定义流程” | 工程师掌控的 LLM 与工具调用图 |
| 智能体（Agent） | “自主 AI” | 模型掌控图，动态指挥工具 |
| 增强型 LLM（Augmented LLM） | “带工具的 LLM” | LLM + 搜索 + 工具 + 记忆，是基本单元 |
| 提示词链（Prompt chaining） | “顺序调用” | 调用 N 的输出是调用 N+1 的输入 |
| 路由（Routing） | “分类器分派” | 选择由哪条链或哪个模型处理输入 |
| 并行化（Parallelization） | “扇出” | N 次并发调用，通过分块或投票聚合 |
| 编排器-执行器（Orchestrator-workers） | “分派智能体” | 编排器 LLM 动态选择专门 LLM |
| 评估器-优化器（Evaluator-optimizer） | “提议者 + 裁判” | 迭代直到评估器通过，是 Self-Refine 的推广 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic，构建有效智能体（Building Effective Agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents):五种工作流模式──
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): 配套学科。
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Có tình trạng khi nào đáng trả chi phí.
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/): sản phẩm hóa 编排器-执行器模式
