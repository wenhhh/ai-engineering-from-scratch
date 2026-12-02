# 思维树与 LATS:审慎搜索(Cây của suy nghĩ và LATS: Tìm kiếm cố ý)

> 单条思维链(Chain-of-thought,CoT)轨迹没有回溯空间──思维树(Tree of Thoughts,ToT,Yao 等人,2023) đưa suy nghĩ thành một cây,并对每个节点进行自我评估──LATS(Zhou 等人,2024) thông qua Monte Carlo Tree Search,MCTS)统一 ToT、React与 Reflection──24 điểm tỷ lệ xác thực của trò chơi từ 4% của CoT 升至 74% của ToT;LATS ở Human Eval đạt 92.7% của pass@1──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để tìm kiếm: 节点是思考,边是扩展, giá trị đại diện前景如何──
- Sử dụng tiêu chuẩn để thực hiện带自我评估评分的 ToT 式广度优先搜索(BFS)树搜索──
- 扩展为玩具 LATS MCTS 循环,包含选择、扩展、模拟和反向传播──
- 判断何时值得承受搜索带来的词元倍增,如24点游戏、代码生成;何时单条轨迹就够用,如简单问答──

## 问题(Vấn đề)

Các hệ thống này được phát triển theo một cách đơn giản, theo một cách tiến bộ. Nếu bước đầu tiên sai, mỗi bước tiếp theo sẽ được xây dựng trên một giả định sai. Trong 24 điểm, trong game, với bốn số và + − × ÷ tính toán 24, tỷ lệ xác thực của GPT-4 CoT chỉ là 4%.

推理 cần phải đưa ra nhiều ứng cử viên, đánh giá ứng cử viên, chọn ứng cử viên có hy vọng, và có khả năng trở lại khi gặp phải đường chết.

## 概念(The Concept)

### 思维树(Cây của suy nghĩ, Yao 等人, NeurIPS 2023)

Mỗi nút là một bước trung gian liên tục, tức là một đoạn suy nghĩ. Mỗi nút có thể mở rộng thành một phần suy nghĩ.

```
                     (根节点（root）: "find 24 from 4 6 4 1")
                    /               |            \
           ("6 - 4 = 2")    ("4 + 1 = 5")    ("4 * 6 = 24")  <- 评分（Score）: HIGH
              /   \              |                  |
          ...    ...          ...                finish
```

Bản đánh giá là một phần quan trọng.`sure / likely / impossible`- Định nghĩa`1..10`Số điểm đánh giá, cũng như các ứng cử viên trong cuộc bầu cử. Trong 24 điểm, tỷ lệ xác thực của các ứng cử viên đã tăng lên từ 4% lên 74%.

### LATS(Zhou 等人, ICML 2024)

LATS trong khuôn khổ MCTS 统一 ToT、ReAct 和 Reflection──LLM đóng ba vai trò:

- **策略（Policy）**: đề xuất next step候选行动, áp dụng ReAct 风格──
- **价值函数（Value function）**:为部分轨迹评分, sử dụng ToT 风格的自我评估──
- **自我反思器（Self-reflector）**Trong một bài viết khác, bạn có thể đọc thêm các bài viết khác về những người đã từng học được về sự suy nghĩ của mình.

环境反, tức kết quả quan sát, sẽ kết hợp hàm giá trị, làm cho tìm kiếm dựa trên kết quả công cụ thực, chứ không chỉ là mô hình kiến kiến. Kết quả của bài luận được xuất bản là: sử dụng GPT-4 trên HumanEval đạt 92,7% của pass@1, cho thời điểm tốt nhất; sử dụng GPT-3.5 trên WebShop trên trung bình điểm 75.9, gần như dựa trên thang điểm.

### MCTS 最简说明(MCTS, tối thiểu)

Mỗi lần có bốn giai đoạn:

1. **选择（Select）**sử dụng cây 置信上界 ((Trung tâm cao nhất đối với cây, UCT), từ gốc节走到叶节点。
2. **扩展（Expand）**: Thông qua chiến lược tạo ra K 个子节点。
3. **模拟（Simulate）**Từ các điểm xuất phát, sử dụng chiến lược triển khai các quỹ đạo, dựa trên hàm giá trị hoặc giải thưởng môi trường để đánh giá các điểm.
4. **反向传播（Backpropagate）**: trên đường dẫn nâng cấp số lần truy cập và ước tính giá trị

UCT 公式:`Q(s, a) + c * sqrt(ln N(s) / N(s, a))` thứ nhất là khai thác, thứ hai là khám phá, khám phá, theo nhiệm vụ điều chỉnh.`c`

### 成本现实(Thực tế chi phí)

搜索使词元使用量激增──24点游戏上 ToT 使用 CoT 的 1001000 倍词元,LATS 也类似──这并非没有价格,应将搜索留给:

- 已证明单条轨迹 không đủ nhiệm vụ, ví dụ 24 点游戏、复杂代码──
- Sự chính xác là nhiệm vụ quan trọng hơn thực tế.
- Các nhiệm vụ của hàm giá trị giá rẻ và đáng tin cậy, chẳng hạn như kiểm tra đơn vị của mã, mục tiêu rõ ràng của toán học.

Nếu nhiệm vụ chỉ có một câu trả lời chính xác, và động cơ đánh giá ồn ào rất lớn, tìm kiếm thường làm cho tình hình tồi tệ hơn: nó sẽ tìm thấy một câu trả lời sai lầm có điểm đánh giá rất cao.

### 2026 年的定位(2026 vị trí)

Đại đa số sản xuất các thiết bị thông minh không sử dụng LATS, mà sử dụng các thiết bị kết hợp dựa trên chứng nhận của ReAct, tức là CRITIC (第 05 课)  tìm kiếm cho các trường hợp đặc biệt:

- Để kiểm tra như một bộ phận thông minh lập trình của hàm giá trị, giống như HumanEval.
- 探索多条查询路径的深度研究智能体──
- LangGraph 子图中高度依赖规划工作流――

AlphaEvolve (第 11 课) là một ví dụ điển hình của năm 2025: để tiến hóa tìm kiếm mã hóa (对代码进行进化搜索) (Evolutions search), sử dụng máy tính có thể kiểm tra được độ thích ứng (使用机器可检查的适应度) (Fitness), đạt được tiến bộ hàng đầu, bao gồm cả cải tiến 4x4 lần đầu tiên trong 56 năm qua (矩阵乘法)).

```figure
tree-of-thoughts
```

## 动手实现(Construit It)

`code/main.py`实现:

- Trong việc đơn giản hóa, chọn toán vận hành vận hành trên nhiệm vụ một ToT nhỏ BFS.
- Trong cùng nhiệm vụ vận hành đồ chơi LATS MCTS vòng, bao gồm chọn, mở rộng, mô phỏng, phản hướng truyền,并 sử dụng UCT  chọn.
- Các hàm giá trị được tạo ra từ việc phân tích điểm ký hiệu và tự đánh giá.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 ToT 如何使用BFS为每个节点扩展三个候选,并与LATS 通过MCTS 收到最佳模拟轨迹的过程对比──两者都会印字元数──

## 实际应用( Sử dụng nó)

LangGraph 以子图模式提供 ToT 式探索;LangChain 团队 2024 年 5 月关于LATS 的博客是参考教程──LlamaIndex 提供 `TreeOfThoughts`智能体── đối với hầu hết các sản xuất智能体 năm 2026, mô hình này đặt ra`if task_complexity > threshold: use_search()`门禁后;参见第 05 课的评估器-优化器(Evaluator-optimizer)模式──

## 交付成果(Ship It)

`outputs/skill-search-policy.md`根据任务形态,预算和评估器保真度,在单线 ReAct、ToT、LATS和进化搜索之间做出选择.

## 练习(Các bài tập)

1. Cần thay đổi gì về đường cong của các máy chơi game LATS?
2. 换成噪音较大的价值评分器,即加入随机扰动.MCTS còn tìm thấy điểm 叶最佳吗?
3. 实现束搜索 ToT, mỗi层保留前 k 个节点,并与BFS比较──词元预算紧张时哪种更好?
4. 阅读 LATS 第 5.1 节──复现 HumanEval's轨迹数: đạt论文报告的 pass@1 需要多少次模拟?
5. 阅读 LATS 论文关于LATS 何时帮助较小的讨论──写一段决策规则,将任务形态映射到搜索策略──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 思维树（Tree of Thoughts） | “分支式 CoT” | Yao 等人提出，由带自我评估的思考节点构成的树 |
| LATS | “面向 LLM 的 MCTS” | Zhou 等人提出，在 MCTS 下统一 ToT + ReAct + Reflexion |
| 树置信上界（UCT） | “置信上界” | 平衡利用（Q）与探索（ln N / n）的选择公式 |
| 价值函数（Value function） | “这个状态有多好” | 提示词诱导的 LLM 评分或环境奖励，用于反向传播 |
| 策略（Policy） | “行动提议器” | ReAct 式生成器，输出下一步候选思考或行动 |
| 模拟轨迹（Rollout） | “模拟的轨迹” | 使用策略从节点走到叶节点，再用价值函数评分 |
| 反向传播（Backpropagate） | “更新祖先节点” | 将叶节点奖励沿路径向上传递，更新访问次数与 Q |
| 搜索成本（Search cost） | “词元激增” | 24 点游戏中为 CoT 的 100-1000 倍，采用之前先做预算 |

## 延伸阅读(Vì tiếp tục đọc)

- [Yao 等人，思维树（Tree of Thoughts，arXiv:2305.10601）](https://arxiv.org/abs/2305.10601): bài viết cổ điển
- [Zhou 等人，LATS（arXiv:2310.04406）](https://arxiv.org/abs/2310.04406)Kết hợp phản chiếu phản  của MCTS。
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): dùng để tìm kiếm
- [AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): sử dụng trình duyệt đánh giá máy tính tìm kiếm tiến bộ
