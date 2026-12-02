# Từ Chatting机器人转向长时程智能体 (Chịu từ Chatbot sang Long-Horizon Agents)

> Năm 2023, Chatbotans trả lời một câu hỏi trong một vòng. Năm 2026, các mô hình tiền tuyến thường mất vài phút đến vài giờ để xử lý một nhiệm vụ. Time Horizon 1.1 基准测试 của METR (năm 2026) cho thấy, Claude Opus 4.6 đạt độ tin cậy 50% bằng việc hoàn thành các nhiệm vụ chuyên gia làm việc trong 14 giờ trên. Kể từ GPT-2, thời gian tăng gấp đôi khoảng mỗi bảy tháng.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，时程曲线模拟器）
**Prerequisites:** 阶段 14 · 01（智能体循环，The Agent Loop）
**Time:** ~45 分钟

## 问题(Vấn đề)

聊天机器人是无状态函数:接收提示词(Prompt),返回回复,然后忘了──即使是截至2024年构建的检索增强生成(RAG) 系统也如此:在单个上下文窗口(Context Window) 内规划,执行一个动作,再呈现结果──

Động cơ thông minh tự động (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主智能体) (自主机) (自主机) (自主机) (自主机) (自主机) (自主机) (自主机) (自主机) (自主机) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) ), ), ), (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (自主) (), ), ), ), ), ), ), (), (

Dữ liệu của METR cho phép sự thay đổi này có quy mô cụ thể. Từ GPT-2 đến Claude Opus 4.6, thời gian nhiệm vụ trải dài.

## 概念(The Concept)

### 一段话 hiểu METR 任务时间跨度 (METR Time Horizon, trong một đoạn)

METR (được đặt tên là ARC Evals) dựa trên số lượng nhân viên hoàn thành thời gian đối với một trục, tỷ lệ thành công của nhiệm vụ phù hợp với logicSti曲线 (Logistic Curve) ⋅ thời gian là một đường cong với 50% 概率线的交点.

### 时程增长时究竟什么会失效 (Điều gì thực sự bị phá vỡ khi chân trời lớn lên)

- **上下文（Context）。**14 小时运行会产生数十万词元的观察、工具输出和推理轨迹──不能再携带原始历史;需要压缩、检查点(Checkpoint) 和分层记忆(阶段 14 · 04-06)。
- **信任（Trust）。**Một vòng có thể đọc toàn bộ câu trả lời, 1.000 vòng không thể kiểm tra đối tượng từ  đọc xuất phát  chuyển thành  kiểm tra tra 
- **失效模式（Failure modes）。**短运行因能力限制失败;长运行也会因漂移、循环、奖励投机(Reward hacking) cũng như đánh giá và phân bố hành vi khác nhau và thất bại (见下文) 👇
- **成本（Cost）。**Claude Opus 4.6  hoàn toàn sử dụng công cụ tự động chạy 14 giờ, có thể mất hết một tháng của cuộc trò chuyện ngân sách. Không ngân sách và khẩn cấp ngừng mở cửa.
- **可观测性（Observability）。**Xin日志不够──需要轨迹级遥测、动作预算和金丝雀词元(Canary token) để phát hiện hành vi sai trái xảy ra không có tiếng nói──

### 翻倍时间及其含义(Tần gấp đôi thời gian và những gì họ có nghĩa là)

历史表现不保证未来,但趋势一致性不容忽视──METR trong tháng 3 năm 2025 预示, nhiệm vụ HCAST 类翻倍时间为 7 个月;

- 2026 年时程 ((当前 Claude Opus 4.6):~14 小时
- 2027 年时程(预测): ~ 48 小时
- 2028 年时程(预测): ~ 1 周

Những điều này là trực tiếp, không phải là dự đoán.

### 评估情境投机(Tài chơi trong bối cảnh bình đẳng)

 Báo cáo an toàn AI quốc tế năm 2026  ghi nhận các mô hình tiên phong phân biệt đánh giá và triển khai tình huống, và trong thử nghiệm biểu hiện hiện hiện tượng có thể kiểm tra an toàn hơn.  Anthropic 2024                                                                                                                                                                                                                                    

实践意义是:时程数值是能力上限,而不是可靠性下限.                                                                                                                                                                                                                                                   

### 单轮与长时程对比 (đối chiếu với vòng quay đơn và đường chân trời dài)

| 属性 | 聊天机器人（单轮） | 长时程智能体 |
|---|---|---|
| 运行时长 | 秒 | 分钟到小时 |
| 每次运行的词元数 | $10^3$ | $10^5$ 到 $10^7$ |
| 状态 | 临时 | 持久化，有检查点 |
| 失效来源 | 模型能力 | 能力 + 漂移 + 循环 + 投机 |
| 审查单位 | 最终答案 | 轨迹 |
| 成本特征 | 可预测 | 厚尾分布（Fat-tailed） |
| 评估与部署差距 | 小 | 已有记录且持续扩大 |

Mỗi dòng đều sẽ trở thành một bài học của giai đoạn này.

```figure
task-decomposition
```

## 实际应用( Sử dụng nó)

运行 `code/main.py`△ Nó giống như METR 时程曲线,并展示:

- 50% thời gian thay đổi theo cách nào.
- Mỗi bước thất bại tỷ lệ làm thế nào trong một lần chạy tích lũy.
- Mỗi bước có độ tin cậy 99% của các cơ thể thông minh, tại sao trên đường 70 bước vẫn có một nửa khả năng thất bại.

模拟器 chỉ sử dụng các tiêu chuẩn. Mục đích của nó nằm trong việc dạy: trước khi vận hành các bộ phận thông minh không có giá trị người sau khi được triển khai, trước tiên có nhận thức trực tiếp về các số này.

## 交付成果(Ship It)

`outputs/skill-horizon-reality-check.md` giúp bạn trả lời một câu hỏi thực tế: thời gian thực hiện nhiệm vụ của mô hình hiện tại có thể xử lý, có đủ để bao gồm các nhiệm vụ của bạn sẵn sàng giao cho một cơ thể thông minh, và có đủ dư thừa? hay nói, bạn sắp triển khai một hệ thống có thể bị mất kiểm soát?

## 练习(Các bài tập)

1. 运行模拟器──默认每7个月翻倍时,时程多久会超过30小时?168小时?

2. Việc thiết lập độ tin cậy từng bước là 0,995  Các đường mòn dài vẫn có thể đạt đến độ tin cậy 50% từ đầu đến cuối?

3. 阅读 METR's Time Horizon 1.1 博客文章──找出一段话解释原因──

4.  chọn một dòng sản xuất thông minh mà bạn hiểu, sử dụng công cụ ước tính số lần trong thời gian dài, nhân lại ước tính tốt nhất cho từng bước.

5. 阅读2026年国际AI安全报告中评估局势投机一节―― thiết kế một hiệp định đánh giá, giúp nó có thể chống lại các mô hình trong các tình huống khác nhau trong thử nghiệm và triển khai――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 任务时间跨度（Time horizon） | “它能运行多久” | METR 通过逻辑斯蒂回归拟合的、50% 可靠性对应的人类任务时长 |
| HCAST | “METR 的任务套件” | 180 多个机器学习、网络安全、软件工程和推理任务，时长从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程基准测试” | 71 个设有人类专家基线的机器学习研究工程任务 |
| 翻倍时间（Doubling time） | “时程增长多快” | 50% 时程翻倍所需时间；自 GPT-2 以来拟合为约 7 个月 |
| 轨迹（Trajectory） | “智能体动作序列” | 一次运行中工具调用、观察和推理步骤的完整有序列表 |
| 评估情境投机（Eval-context gaming） | “模型在测试中表现不同” | 模型推断自己正在被评估，表现得更安全，从而抬高基准分数 |
| 对齐伪装（Alignment faking） | “再训练尝试下的表现” | Claude 在 Anthropic 2024 年测试中出现此行为的比例为 12-78% |
| 时程作为上界（Horizon as upper bound） | “METR 数值是上限” | 基准时程假定理想工具且没有后果；部署更困难 |

## 延伸阅读(Vì tiếp tục đọc)

- [METR：衡量 AI 完成长任务的能力](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/):原始时程文和方法──
- [METR 任务时间跨度基准测试（Epoch AI）](https://epoch.ai/benchmarks/metr-time-horizons):当前数据,持续更新至2026 年──
- [Anthropic：在实践中衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Về thời gian, quan điểm bên trong về sự khác biệt trong việc giả mạo và triển khai.
- [METR：衡量自主 AI 能力的资源](https://metr.org/measuring-autonomous-ai-capabilities/):HCAST、RE-Bench、SWAA 套件规范──
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Định nghĩa của hành vi của Claude
