# 多智能体强化学习(MARL):MADDPG、QMIX、MAPPO

> Truyền thống tập luyện mạnh mẽ của nhiều cơ thể thông minh phối hợp, cho đến nay vẫn ảnh hưởng đến LLM năm 2026  hệ thống cơ thể thông minh.**MADDPG**(Lowe 等, NeurIPS 2017,arXiv:1706.02275) đề xuất tập trung đào tạo, phân tán thực hiện: tập trung đào tạo, xử lý phân cấp, CTDE): trong thời gian đào tạo, mỗi nhà bình luận nhìn thấy tình trạng và động tác của tất cả các cơ thể thông minh;**QMIX**(Rashid 等, ICML 2018,arXiv:1803.11485) thông qua mạng đơn调混合 thực hiện phân tích giá trị; các Q 合 của mỗi智能体 trở thành hợp nhất Q,让 `argmax`能直接分解到各智能体, trong StarCraft Multi-Agent Challenge (SMAC) chiếm vị trí chủ đạo.**MAPPO**(Yu 等,NeurIPS 2022,arXiv:2103.01955) là việc sử dụng hàm giá trị tập trung của PPO; chỉ cần một lượng nhỏ điều chỉnh, để đạt được hiệu quả đáng kinh ngạc trong thế giới hạt, SMAC, Google Research Football và Hanabi.**2026 年合作式 MARL 的默认基线** Bài học này được thực hiện từ các ví dụ đồ chơi trên thế giới trên mạng nhỏ, xây dựng các mô hình, trước khi tiếp xúc với LLM 智能体训练, tập luyện 3 ý tưởng này thành cơ thể nhớ.

**Type:** Learn
**Languages:** Python (stdlib, small NumPy-free implementations), TypeScript
**Prerequisites:** Phase 09 强化学习（Reinforcement Learning）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~90 分钟

## 问题(vấn đề)

LLM 智能体系统越来越多地为智能体间协调训练策略:何时让渡、何时行动、调用哪个同伴.

缺少模式术语,阅读 MARL 论文会很困难――集中训练、分散执行(CTDE) 价值分解和集中式评论家不是流行词,而是针对具体问题具体答案:

- 独立强化学习(每个智能体单独学习): Từ góc nhìn của mỗi智能体, môi trường không ổn định.
- Tập trung tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập
- CTDE 兼得两者的优势: sử dụng toàn diện thông tin đào tạo, để triển khai chiến lược địa phương.

## 概念(Concept)

### 论文使用的三类环境(Ba môi trường mà các bài báo sử dụng)

- **Particle World（多智能体粒子环境）。**包含合作 / 竞争任务的简单二维物理环境――MADDPG
- **StarCraft Multi-Agent Challenge（SMAC）。**合作式微操,部分可观测──QMIX 的试验平台──动作离散、状态连续──
- **Google Research Football、Hanabi、MPE。**MAPPO's Kỹ thuật môi trường:

Không giống như môi trường có động tác / 观察 loại khác nhau, nên theo thuật toán chọn này.

### MADDPG(2017):CTDE 模式(mô hình CTDE)

Mỗi người thông minh`i`拥有行动者 (nữ diễn viên)`mu_i(o_i)`,将自观察映射为动作.`Q_i(x, a_1, ..., a_n)`, tập luyện thời gian có thể xem tất cả các quan sát và động tác.

```
行动者更新：    grad_theta_i J = E[grad_theta mu_i(o_i) * grad_a_i Q_i(x, a_1..n) at a_i=mu_i(o_i)]
评论家更新：    给定下一状态联合估计，对 Q_i(x, a_1..n) 执行时序差分（TD）更新
```

Tại sao sử dụng CTDE: Khi tập luyện, chúng ta biết tất cả các động cơ thông minh, sử dụng nó để giảm sự khác biệt của các nhà bình luận.`o_i`Không được điều chỉnh`mu_i(o_i)`

失败模式: quy mô của các nhà bình luận tăng lên theo N 个智能体 (năm năm 2010) 输入包含所有动作 (năm năm 2010) ⋅ không áp dụng gần như, khó mở rộng đến khoảng 10 个智能体 (năm năm 2010) ⋅

### QMIX(2018): giá trị phân hủy (价值分解)

 chỉ dùng cho môi trường hợp tác.`Q_tot`là hàm hỗn hợp đơn调 của các IQ:

```math
Q_{\text{tot}}(\tau, a) = f\big(Q_1(\tau_1, a_1), \ldots, Q_n(\tau_n, a_n)\big), \quad \frac{\partial f}{\partial Q_i} \ge 0
```

单调性保证: Mỗi người có trí tuệ tự chọn`argmax_{a_i} Q_i`, chúng ta có thể tính toán ra .`argmax_a Q_tot` **恰好就是所需的分散执行性质**◊ Trong quá trình tập luyện, kết hợp mạng lưới dựa trên các Q sinh thành của các cơ thể thông minh`Q_tot`

QMIX 为何在SMAC 上占优:合作式 StarCraft 微操具有同构智能体、局部观察、全局奖励,完美匹配价值分解──

失败模式: đơn调性约束较强; cấu trúc phần thưởng của một số nhiệm vụ không thể đơn调分解 (một số cơ thể thông minh cho đội ngũ)  mở rộng (QTRAN、QPLEX) đã giải phóng (Là rộng)

### MAPPO(2022):被忽视的默认方案 (nói chung bị bỏ qua)

多智能体 PPO(Multi-Agent PPO): PPO có hàm giá trị tập trung. Mỗi cơ thể thông minh có chiến lược riêng của mình; tất cả các cơ thể thông minh chia sẻ (hoặc riêng có) có thể nhìn thấy hàm giá trị trạng thái hoàn chỉnh.

- MAPPO trong thế giới hạt, SMAC, Google Research Football, Hanabi, MPE lên đạt hoặc vượt quá chiến lược MARL 方法
- Chỉ cần ít hơn một số lượng.
- 训练稳定, có thể vượt qua bất cứ lúc nào.

Trước bài viết này, cộng đồng đã đánh giá thấp chiến lược MARL. Năm 2026, MAPPO là cơ sở mặc định của MARL hợp tác; bất kỳ phương pháp mới nào đều phải vượt qua nó.

### LLM 智能体工程师为何应关注(Tại sao các kỹ sư đại lý LLM nên quan tâm)

三个直接用途:

1. **路由器训练（Router training）。**元智能体选择由哪个子智能体处理任务── đây là một vấn đề MARL của một bộ phận thông minh phân tán và một bộ phận trung tâm.
2. **角色涌现（Role emergence）。**Trong mô hình sinh ra của một thể thông minh, tập luyện một thể thông minh theo thời gian đảm nhận vai trò bổ sung, bản chất là vấn đề MARL.
3. **多智能体工具使用（Multi-agent tool use）。**Khi các công cụ chia sẻ thông minh và cạnh tranh ngân sách, thông qua đào tạo CTDE, có thể đạt được các chiến lược địa phương tuân thủ các nguồn lực hạn chế và có thể triển khai.

实际注意点:2026年,多数生产级 LLM 智能体系统通过提示设定策略,而不是训练――只有具备(a)大量交互数据、((b) 明确奖励信号、(c) 投入训练基础设施的意愿时,才适合引入 MARL。

### 超越强化学习的 CTDE 设计模式(CTDE như một mô hình thiết kế vượt ra ngoài RL)

Ngay cả khi không tập luyện, CTDE cũng là một mô hình cấu trúc hữu ích:

- Trong giai đoạn thiết kế, giả sử có toàn bộ đội hình có thể nhìn thấy.
- Trong thời gian vận hành, buộc phải phân tán thực hiện: mỗi bộ máy thông minh chỉ nhìn thấy`o_i`

Mô hình này buộc bạn phải bảo vệ rõ ràng từng trạng thái của cơ thể thông minh, và dự đoán suy nghĩ về một phần có thể quan sát được.

### Không ổn định vấn đề không ổn định vấn đề)

Khi nhiều cơ thể thông minh học tập cùng lúc, mỗi cơ thể thông minh trong môi trường (xã hội) chứa các chiến lược của các cơ thể thông minh khác đều không ổn định.

- MADDPG: Các nhà bình luận toàn局 thấy tất cả các động thái, do đó ước tính giá trị của nó là bình thường.
- QMIX: giá trị phân hủy sẽ học được chuyển đến định nghĩa tối ưu nhất của một tập hợp Q 空间.
- MAPPO: hàm giá trị tập trung ngăn chặn sự khác biệt gây ra bởi sự thay đổi trong các chiến lược của các nhà thông minh khác.

Trong hệ thống LLM 智能体系统, biểu hiện không bình thường là:我的智能体上个月恢复正常,现在上游另一个智能体变了,我的就行为异常――使用CTDE 训练 MARL là có sửa chữa dựa trên lý thuyết;提示层修复更快,但不够持久――

### 本课不涵盖的内容(Điều gì bài học này KHÔNG bao gồm)

实际网络训练属于第09 阶段──本课构建脚本化策略版本,不进行梯度更新,演示CTDE、价值分解和集中式价值模式──目的是使用完整的MARL库(PyMARL、MARLlib、RLlib多代理) 之前,先内化这些模式──

```figure
sw-ctde
```

## 动手构建(Xây dựng nó)

`code/main.py`Trong các mô hình hợp tác mạng thông minh hai mô hình đã được thực hiện trên thế giới:

- 环境:4×4 网格上 2 智能体、一个奖励点──任一智能体达到奖励点,则奖励 = 1,任务结束──
- `IndependentAgents`Mỗi thể thông minh sẽ xem các thể thông minh khác như môi trường.
- `MADDPGStyle`: tập trung các nhà bình luận tính giá trị chung, chiến lược hành động theo bản cập nhật này.
- `QMIXStyle`: sử dụng đơn调混合器 để phân tích giá trị.
- `MAPPOStyle`: tập trung giá trị hàm; chiến lược đối với chia sẻ基线更新。

Bốn phương pháp hoạt động cùng vòng lặp, báo cáo đạt được số bước trung bình của mục tiêu.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: 独立智能体平均需要约6步; CTDE 变体趋向约3.5步(4×4 网格的最佳值为3);;

## 实际使用(Tận dụng nó)

`outputs/skill-marl-picker.md`là cho các nhiệm vụ đa năng thông minh chọn kỹ năng của thuật toán MARL, cân nhắc hợp tác hoặc cạnh tranh, cùng cấu trúc hoặc cấu trúc khác, động tác không gian loại, quy mô và báo hiệu thưởng.

## 交付上线(Ship It)

Trong môi trường sản xuất MARL không thường thấy.

- **从 MAPPO 开始（Start with MAPPO）。**Bài báo năm 2022 đã xác định vị trí cơ bản của nó; trước đó, có thể dự tính thời gian theo đuổi cách thức trang trí trong vài tuần.
- **记录每个智能体的观察与动作流（Log every agent's observation and action stream）。**Không có đường mòn nào, 调试 MARL 几乎无望──
- **分离训练代码与执行代码（Separate training code from execution code）。**CTDE là một quy tắc; để thực hiện các đường thực sự chỉ có thể thấy`o_i`
- **奖励塑形警告（Reward shaping warning）。**MARL đối với thiết kế giải thưởng cực kỳ nhạy cảm. Một lỗ hổng phối hợp trong hình dạng nhựa sẽ được sử dụng bởi Hội Thông minh.
- **对于 LLM 智能体（For LLM agents）**, trước tiên xem xét các chiến lược cấp độ. Chỉ cần giao tiếp dữ liệu, tín hiệu thưởng, cơ sở hạ tầng hoàn toàn sẵn sàng, để tham gia vào đào tạo MARL.

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ đo lường khoảng cách số bước của các bộ máy thông minh độc lập với MAPPO 风格智能体 đạt mục tiêu ◊ trên 6×6 格格, khoảng cách tăng hay giảm?
2. 实现竞争变体: hai cơ thể thông minh, một điểm thưởng, chỉ có người đến trước mới được thưởng.
3. 阅读 MADDPG(arXiv:1706.02275) 第 3 节── 用你的表述, 在伪代码中以符号形式实现精确的评论家更新规则──
4. 阅读MAPPO(arXiv:2103.01955) ――作者为何认为,集中式价值 + PPO 能在其基准上击败离策略 MARL?列出三项最有力的主张──
5. Để sử dụng CTDE như một mô hình thiết kế, áp dụng cho giả tưởng LLM 智能体系统 (ví dụ nghiên cứu智能体 + 摘要器 + 编码器) .

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多智能体强化学习（MARL） | “Multi-Agent RL” | 用于多智能体系统的强化学习。 |
| 集中训练、分散执行（CTDE） | “Centralized Training, Decentralized Execution” | 利用全局信息训练；以局部策略部署。 |
| MADDPG | “多智能体 DDPG（Multi-Agent DDPG）” | 使用逐智能体评论家的 CTDE；评论家看到所有观察与动作。 |
| QMIX | “价值分解” | 对逐智能体 Q 做单调混合。用于合作环境。 |
| MAPPO | “多智能体 PPO（Multi-Agent PPO）” | 具有集中式价值函数的 PPO。2026 年默认基线。 |
| 价值分解（Value decomposition） | “各个 Q 之和” | 将联合 Q 表示为逐智能体 Q 的单调函数。 |
| 非平稳性（Non-stationarity） | “移动目标” | 其他智能体学习时，每个智能体的环境随之变化。MARL 的核心问题。 |
| 同策略 / 离策略（On-policy / off-policy） | “从当前策略 / 回放中学习” | PPO 是同策略（MAPPO）；DDPG 和 Q-learning 是离策略。 |
| SMAC | “StarCraft Multi-Agent Challenge” | 合作式微操基准，QMIX 最初成长的试验场。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Lowe 等：用于混合合作竞争环境的多智能体行动者评论家（Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments）](https://arxiv.org/abs/1706.02275):MADDPG;NeurIPS 2017。
- [Rashid 等：QMIX：深度多智能体强化学习的单调价值函数分解（Monotonic Value Function Factorisation for Deep Multi-Agent Reinforcement Learning）](https://arxiv.org/abs/1803.11485):QMIX;ICML 2018。
- [Yu 等：PPO 在合作多智能体游戏中的意外有效性（The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games）](https://arxiv.org/abs/2103.01955):MAPPO;NeurIPS 2022。
- [BAIR 关于 MAPPO 的博客文章（BAIR blog post on MAPPO）](https://bair.berkeley.edu/blog/2021/07/14/mappo/):以易读方式介绍 MAPPO 结果──
- [SMAC 仓库（SMAC repository）](https://github.com/oxwhirl/smac):StarCraft Multi-Agent Challenge:
