# 多智能体辩论与协作(Vình vực tranh luận và hợp tác đa đại diện)

> Du 等(ICML 2024,心智社会,Society of Minds) chạy N 个模型实例, từng người tự lập đưa ra câu trả lời, lại trong R 轮互相批评并收──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释辩论协议:N 个提议者、R 轮,收到共同答案──
- 描述 luận lý vì sao cải thiện thực tế, quy tắc theo dõi và đưa ra lý luận.
- 解释稀疏拓:并非每个辩论者都需要看到所有其他辩论者──
- Dựa trên văn bản LLM, sử dụng các tiêu chuẩn để thực hiện toàn bộ kết nối với hai loại tranh luận, đo lường từ giá và tỷ lệ chính xác.

## 问题(Vấn đề)

Bản thân tinh chỉnh (第 05 课) bởi một mô hình tự phê bình bản thân, có nhóm suy nghĩ风险;;CRITIC (第 05 课) thông qua các công cụ bên ngoài để cung cấp các cơ sở để phê bình, nhưng các công cụ không luôn luôn có thể sử dụng;;辩论引入第三种方式:多个实例、交叉批评,通过分歧达成收──

## 概念(The Concept)

### 心智社会(Xã hội tâm trí, Du 等, ICML 2024)

- N 个模型实例独立回答同一个问题――
- Trong R 轮, mỗi mô hình đọc và phê bình các đề xuất của mô hình khác.
- 模型根据批评更新答案──
- R 轮后回收 答案──

Các thí nghiệm ban đầu được thực hiện dựa trên chi phí xem xét sử dụng N=3、R=2── trên các vấn đề khó khăn, nhiều người thông minh hơn và nhiều lần có thể nâng cao tỷ lệ xác thực, bao gồm MMLU、GSM8K、国际象棋走法合法性和传记生成──

跨模型组合优于单模型辩论:ChatGPT + Bard 共同使用 > 单独使用任一模型。

### 稀疏拓(Sparse topology)

 thông qua hiếm疏通信拓改进多智能体辩论(Cải thiện Vài đại lý tranh luận với Sparse Communication Topology,arXiv:2406.11776,20242025) cho thấy, toàn kết nối辩论并非总是最优──稀疏拓(星形、环形、中心辐射式) có thể có chi phí từ hơn để đạt được tỷ lệ chính xác tương đương── mỗi辩论者 chỉ có thể nhìn thấy một phần đồng hành──

Điều này có nghĩa là:

- N=5、R=3:5 × 3 = 15 lần đề nghị, mỗi lần đọc 4 个同伴的提议,共 60 lần phê bình.
- 星形 N=5、R=3 ((1 个中心 + 4 个辐射节点)

### 辩论何时有帮助 (Khi tranh luận giúp ích)

- **事实性（Factuality）。**N 个独立提议通过交叉核查减少幻觉.
- **规则遵循（Rule-following）。**Trong nhiệm vụ hợp pháp hóa, một mô hình bỏ qua quy tắc, mô hình khác có thể được tìm thấy.
- **开放式推理（Open-ended reasoning）。**Phân tích nhiều góc độ các vấn đề, từng bước tiến gần với câu trả lời chính xác.

### 辩论何时有害 (Khi tranh luận đau)

- **延迟敏感的用户体验（Latency-sensitive UX）。**N × R 串行轮次带来的延迟可能超出预算.
- **成本敏感的规模化场景（Cost-sensitive scale）。**Mỗi vấn đề cần phải tiêu tốn từ của N × R.
- **简单事实查询（Simple factual lookups）。**Một lần hỏi hơn năm lần tranh luận便宜.

### 2026 年实际应用(2026 thực tế)

- **Anthropic 编排器与工作者（Orchestrator-workers）**(第 12 课):带综合步骤的辩论变体──
- **LangGraph 监督者（Supervisor）**(第 13 课): Trung tâm đường bộ và chuyên gia智能体 có thể sẽ được thực hiện tranh luận để một điểm.
- **OpenAI Agents SDK**(第 16 课): Nhất trí thông qua đến và tiếp xúc để tiến hành 代批评.
- **多智能体评估（Multi-agent evals）**: sẽ kết hợp luận với các thiết bị đánh giá, nhận được tín hiệu đánh giá.

### 模式的失效点 ((Khi mô hình này sai)

- **收敛塌缩（Convergence collapse）。**Tất cả các bộ phận thông minh đều nhận được câu trả lời sai lầm thứ nhất.
- **中心故障（Hub failure）。**Trong các mô hình hình, các trung tâm sai lầm sẽ ảnh hưởng đến tất cả các điểm.
- **提示词同质化（Prompt homogenization）。**所有智能体用相同提示词,产出相同答案──应使用多样化提示词和/或模型──

```figure
debate-converge
```

## 动手实现(Construit It)

`code/main.py`使用标准库实现辩论:

- `Debater`类: 脚本化 LLM, mỗi nhà tranh luận có quan điểm riêng rẽ.
- `FullMeshDebate`Với`SparseDebate`运行器.
- 三个问题:事实, quy tắc, đưa ra ý kiến cho mỗi người.
- Chỉ số: 收答案、收 需要轮次、批评操作总数──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: tỷ lệ chính xác và chi phí của các thỏa thuận; đạt mức độ kết nối toàn diện trên các vấn đề có chi phí thấp hơn trong 2/3

## 实际应用( Sử dụng nó)

- **Anthropic 编排器与工作者（Orchestrator-workers）**:适合 23 个工作者的简单辩论──
- **LangGraph**: thích hợp với điểm kiểm tra có trạng thái đa vòng tranh luận
- **自定义实现（Custom）**: phù hợp với nghiên cứu hoặc đặc biệt bảo đảm tính chính xác

## 交付成果(Ship It)

`outputs/skill-debate.md`Lắp ráp cơ cấu luận luận đa thông minh, có thể cấu hình拓、N、R 和收规则──

## 练习(Các bài tập)

1. Thực hiện quy tắc phân biệt bắt buộc: 1 vòng mỗi nhà tranh luận phải đưa ra các đề xuất khác nhau.
2. 添加置信度加权汇总:辩论者返回(答案、置信度),汇总器按置信度加权──有帮助吗?
3. Chuyển một cơ thể thông minh thành một quan điểm khác nhau bằng văn bản LLM.
4. Trong ba vấn đề đo lường tổng kết nối với chi phí từ trong các ngôn ngữ hiếm, chi phí vẽ và tỷ lệ chính xác.
5. 阅读 Society of Mind 论文──将实验程序扩展到N=5、R=3──什么会出问题?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 辩论（Debate） | “多智能体批评” | N 个提议者，R 轮交叉批评，最终收敛 |
| 全连接网状拓扑（Full mesh） | “人人阅读所有人” | 每轮每个辩论者阅读所有同伴 |
| 稀疏拓扑（Sparse topology） | “有限同伴视野” | 辩论者只阅读部分同伴 |
| 中心辐射式（Hub-and-spoke） | “星形拓扑” | 一个中心辩论者，N-1 个辐射节点只阅读中心 |
| 收敛（Convergence） | “达成一致” | 辩论者收敛到共同答案 |
| 心智社会（Society of Minds） | “Du 等的辩论论文” | ICML 2024 多智能体辩论方法 |

## 延伸阅读(Vì tiếp tục đọc)

- [Du 等，通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325): 经典多智能体辩论
- [稀疏通信拓扑（Sparse Communication Topology，arXiv:2406.11776）](https://arxiv.org/abs/2406.11776): Rar疏拓 结果
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): Là người tổ chức và người làm việc của các biến thể tranh luận
- [Madaan 等，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651): đơn mô hình tự phê bình đối với ứng dụng
