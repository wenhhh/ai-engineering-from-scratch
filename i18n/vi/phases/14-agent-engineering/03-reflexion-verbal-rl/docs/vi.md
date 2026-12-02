# Đánh niệm:语言强化学习(Sự học tăng cường bằng lời nói)

> 基于梯度强化学习 (RL) cần hàng ngàn lần thử nghiệm và GPU 集群 để sửa chữa một mô hình cố định.                                                                                                                                                                                                                                                

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 02（ReWOO）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra ba thành phần của Nhận thức: hành động viên (Actor) ✓ đánh giá器 (Evaluator) ✓ phản ánh bản thân (Self-Reflector) ✓ ảnh hưởng của tình huống nhớ
- Sử dụng các tiêu chuẩn để thực hiện với các đánh giá hai phương pháp 
- Để cho một nhiệm vụ chọn 标量 (Scalar) 启发式 (Hewuristic)  hoặc tự đánh giá (Self-evaluated) 反来源 (反来源)
- Giải thích tại sao ngôn ngữ mạnh mẽ có thể phát hiện những sai lầm dựa trên RL dựa trên thang cần hàng ngàn lần thử nghiệm để sửa chữa.

## 问题(Vấn đề)

智能体执行任务失败了―― theo phương pháp RL tiêu chuẩn, bạn sẽ chạy lại hàng ngàn lần thử nghiệm――计算梯度――更新权重―― nó cả đắt tiền và chậm, trong khi hầu hết các sản xuất của các thiết bị thông minh không có ngân sách để thực hiện đào tạo cho mỗi lần thất bại――

Nhắc nhã: Nếu một cái trí thông minh chỉ nghĩ về mình vì sao thất bại, hãy đặt suy nghĩ đó vào trong lời khuyên để thử lại, sẽ làm sao? Không nâng cấp quyền lực, cũng không có thang độ, chỉ trong thử nghiệm để bảo tồn ngôn ngữ tự nhiên.

Kết quả là: trên ALFWorld, nó vượt qua ReAct và các cơ sở khác chưa được điều chỉnh; trên HotpotQA, nó vượt qua ReAct; trên code generation ((HumanEval/MBPP), nó đạt mức tốt nhất của thời điểm đó.

## 概念(The Concept)

### 三个组件 (Tất cả ba thành phần)

```
行动者（Actor）：生成轨迹（ReAct 风格循环）
评估者（Evaluator）：为轨迹评分，可采用二元判定、启发式或自我评估
自我反思者（Self-Reflector）：用自然语言撰写针对失败的反思
```

Tóm lại một cấu trúc dữ liệu:

```
情景记忆（Episodic Memory）：此前反思的列表，放在下一次试验的提示词开头
```

Một lần thử nghiệm vận hành hành động viên, bởi đánh giá máy đánh giá. Nếu số lượng phân tích thấp, tự phản ánh máy sẽ tạo ra phản ánh, ví dụ:

### 三类评估器(Ba loại đánh giá)

1. **标量（Scalar）**: bên ngoài 2元信号――ALFWorld thành công hoặc thất bại,HumanEval 测试通过或失败――最简单,信号也最明确――
2. **启发式（Heuristic）**: Predefined故障特征──例如,智能体连续两次产生相同行动,则标记为卡住;轨迹超过50步,则标记为低效──
3. **自我评估（Self-evaluated）**Làm việc làm theo cách này.

Phương pháp mặc định năm 2026 là sử dụng hỗn hợp: có tín hiệu có tiêu chuẩn về tiêu chuẩn, không có tự đánh giá, tái sử dụng quy tắc khởi động như là đường bảo vệ an toàn.

### Tại sao có thể quảng bá (Why this generalizes)

Thay vào đó, suy nghĩ là một loại thuật toán mới, không giống như nói rằng nó là một mô hình đặt tên.

- Letta 的休眠时计算 (第 08 课): độc lập智能体反思过去的对话,并写入记忆块 (đài viết vào khối ký ức)
- Claude Code của `CLAUDE.md`/ 保存记忆模式:将反思记录为经验,前置到未来会话。
- Pro-workflow của`/learn-rule`命令:将纠正意见记录为显式规则──
- Các điểm phản chiếu của LangGraph:

Tất cả đều đến từ một nhận thức: khả năng biểu diễn ngôn ngữ tự nhiên đủ để chịu đựng những gì tôi đã học được từ thất bại, và sẽ truyền những kinh nghiệm này cho những hành động tiếp theo.

### 何时有效,何时无效 (Khi nó hoạt động và khi nó không hoạt động)

Nhận xét trong các điều kiện sau đây có hiệu lực:

- Có những dấu hiệu thất bại rõ ràng, chẳng hạn như thử nghiệm thất bại, lỗi công cụ hoặc lỗi câu trả lời.
- 任务类可复现, tức là có thể đưa ra một lần nữa các vấn đề tương tự.
- Nhận thức có cơ hội cải thiện quỹ đạo, đó là ngân sách hành động đủ.

Nhắc nhã trong những trường hợp sau đây không giúp ích:

- 智能体第一次就成功――
- 失败来自外部,如网络中断、工具损坏;反思网络断对未来运行没有帮助
- 反思变成迷信, tức là để một lần xảy ra không ổn định vận hành tạo ra câu chuyện và lưu giữ.

2026 năm  là kỷ niệm bị hư hỏng (Memory rot):反思不断积累, trong đó có một số quá时或错误; theo tình huống缓冲区 tăng lên, tái运行也越来越慢──缓解方式包括定期压缩 (Compaction,第 06 课) 、为反思设置生存期 (TTL), hoặc sử dụng độc lập trong thời gian ngủ để giải quyết trí tuệ (Letta) ⋅

```figure
react-trace
```

## 动手实现(Construit It)

`code/main.py`Thực hiện trong bài chơi  Thử nghiệm: tạo ra một danh sách có 3 yếu tố  tổng hợp bằng giá trị mục tiêu  người hành động xuất danh sách ứng cử viên, đánh giá kiểm tra tổng hợp, tự phản ánh  người viết một dòng说明 nơi xuất hiện vấn đề  phản ánh vào ký ức tình huống, để thử nghiệm tiếp theo sử dụng

组件如下:

- `Actor`Xem phản ánh sau sẽ cải thiện các chiến lược viết kịch bản.
- `Evaluator.binary()`: đánh giá liệu đạt được mục tiêu tổng cộng, trở lại thông qua hoặc thất bại.
- `SelfReflector`: tạo một行失败诊断
- `EpisodicMemory`:带 TTL 语义的有界列表──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Trở lại 3 lần thử nghiệm. Trải nghiệm 1 thất bại và lưu lại phản ứng. Trải nghiệm 2 thấy phản ứng sau đó có những cải tiến, nhưng vẫn thất bại. Trải nghiệm 3 thành công.

## 实际应用( Sử dụng nó)

LangGraph sẽ phản ánh như một mô hình phân đoạn cung cấp.`/memory`命令和 pro-workflow của`/learn-rule`Để làm cho cơ thể thông minh có thể đáp ứng được sự chậm lại của các hoạt động của mình, hãy sử dụng các bộ nhớ được bảo vệ theo quy định của mình.`Session`- Hãy xây dựng nó.

## 交付成果(Ship It)

`outputs/skill-reflexion-buffer.md`Tạo và duy trì tình huống缓冲区, hỗ trợ phản思记录、TTL 和去重 (Deduplication) ⋅ cho các loại nhiệm vụ và thất bại, nó sẽ sản xuất thực sự hỗ trợ phản思 trong thử nghiệm tiếp theo, thay vì nói chung nói 小心一点──

## 练习(Các bài tập)

1. Chuyển đổi máy đánh giá 2 đô thành máy đánh giá quy mô về từ đường chỉ số, đo khoảng cách từ mục tiêu có bao nhiêu.
2. TTL của phản ứng sẽ được thử 10 lần... sau đó, phản ứng cũ có thể giúp hay làm tổn hại?
3. 实现启发式评估器: Nếu cùng một hành động lặp lại xuất hiện, hãy đặt dấu thử nghiệm là卡住.
4. Sử dụng không nhìn phản hồi đối với hành động viên phản đối hoạt động phản ánh.
5. 阅读 suy nghĩ 论文第4节关于AlfWorld的内容── 从概念上复现成功率提高130%结果: Compared to普通 ReAct, key difference is?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Reflexion | “自我纠错” | Shinn 等人于 2023 年提出，包含行动者、评估器、自我反思器与情景记忆 |
| 语言强化（Verbal reinforcement） | “无梯度学习” | 将自然语言反思前置到下一次试验的提示词 |
| 情景记忆（Episodic memory） | “按任务保存的反思” | 针对某一任务类别，保存先前反思的有界缓冲区 |
| 标量评估器（Scalar evaluator） | “二元成功信号” | 来自真实参照的通过、失败信号或数值分数 |
| 启发式评估器（Heuristic evaluator） | “基于模式的检测器” | 预定义故障特征，如循环卡住、步数过多 |
| 自我评估器（Self-evaluator） | “LLM 为自己的轨迹当裁判” | 没有真实参照时的弱信号后备方案，应结合以工具为依据的验证 |
| 记忆腐化（Memory rot） | “过时反思” | 情景缓冲区被过时条目填满，通过压缩或 TTL 修复 |
| 休眠时反思（Sleep-time reflection） | “异步自我反思” | 在关键执行路径之外运行自我反思器，使主智能体保持快速响应 |

## 延伸阅读(Vì tiếp tục đọc)

- [Shinn 等人，Reflexion：采用语言强化学习的语言智能体（Language Agents with Verbal Reinforcement Learning，arXiv:2303.11366）](https://arxiv.org/abs/2303.11366): bài viết cổ điển
- [Letta，休眠时计算（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute): sự khác biệt trong môi trường sản xuất
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):将情景缓冲区作为上下文的一部分管理──
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview):反思节点模式──
