# 近端策略优化 (Quý vị chính sách gần gũi,PPO)

> A2C mỗi lần cập nhật sau đó đã bỏ đi các quỹ đạo. A2C đã đưa ra một cách này vào năm 2026, nó vẫn là một thuật toán quỹ đạo chiến lược mặc định.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## 问题(Vấn đề)

A2C (第 07 课) là cùng một phương pháp chiến lược:梯度$\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$ Một lần mới $\pi_\theta$Khi thay đổi, dữ liệu mới đã trở thành dữ liệu chiến lược.

采集轨迹 rất đắt tiền. Trong Atari, một lần采集轨迹跨 8 环境 × 128 步 = 1024 条转移, cần vài giây thời gian vận hành môi trường.

信赖域策略优化(Trust Region Policy Optimization,TRPO;Schulman,2015) đầu tiên giải quyết vấn đề này:约束每次更新,让新旧策略之间的 KL 散度保持低于$\delta$◊ Lý thuyết đơn giản, nhưng mỗi lần cập nhật phải làm cho cộng  độ tìm giải pháp.

PPO(Schulman 等,2017) sử dụng mục tiêu cắt ngắn đơn giản để thay thế các quy tắc của Hard Trust. Chỉ có một dòng mã, mỗi đường ray có thể đào tạo 10 vòng, không cần có cùng cấp độ, lý thuyết đảm bảo cũng đủ.

## 概念(The Concept)

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

Đây là một chiến lược mới so với chiến lược thu thập dữ liệu.$r_t = 1$表示 không thay đổi;$r_t = 2$Tự động hóa$a_t$Tỷ lệ có thể là gấp đôi so với chiến lược cũ.

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

Hai phần:

- Nếu có lợi$A_t > 0$, và tỷ lệ cố gắng vượt quá $1 + \epsilon$, cắt giảm tỷ lệ biến đổi: không nên tăng tỷ lệ hoạt động tốt lên cao hơn tỷ lệ cũ$+\epsilon$- Đúng rồi.
- Nếu có lợi$A_t < 0$, và tỷ lệ cố gắng giảm .$1 - \epsilon$(có nghĩa là so với chiến lược cũ, chúng ta sẽ làm cho động thái xấu trở nên khó khăn hơn nhiều), cắt giảm biến đổi thang: đừng áp lực động thái xấu xuống thấp hơn so với tỷ lệ cũ $-\epsilon$Đây là:

`min`处理另一个方向: Nếu tỷ lệ chuyển sang hướng thuận lợi, bạn vẫn có được độ cao, trong khi có tác động bất lợi.

典型值是 $\epsilon = 0.2$$r_t$Để tự biến số vẽ mục tiêu, sẽ nhận được các hàm tuyến tính phân đoạn: một bên tốt có một phần bình thường, một bên xấu có một phần bình thường.

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

Các nhà diễn viên tương tự như A2C  Structure of the A2C $c_v = 0.5$$c_e = 0.01$$\epsilon = 0.2$

**训练循环。**

1. Trong $N$个并行环境中各采集 $T$步, cùng nhau $N \times T$条转移──
2. 计算优势(GAE),并结为常量──
3. sẽ$\pi_{\theta_{\text{old}}}$结为当前 $\pi_\theta$n n n n n n n n n n n n n n n n n n n
4. 训练 $K$轮, đối với mỗi `(s, a, A, V_target, log π_old(a|s))`Ưu điểm:
   - 计算 $r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$
   -  ứng dụng $L^{\text{CLIP}}$、 giá trị mất và 项
   - 执行梯度更新──
5. Quên đường đi, quay lại bước thứ 1.

标准超参数组合为 $K = 10$、小批量大小 64──PPO 很稳健: số lượng cụ thể là ±50% trong biến đổi thường không ảnh hưởng lớn──

**KL 惩罚变体。**原始论文 cũng đề xuất tự适应 KL 惩罚:$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$, theo quan sát của KL 调整 $\beta$❖ Bản cắt giảm sau đó chiếm ưu thế, nhưng các biến thể KL vẫn được sử dụng RLHF, vì so với các chiến lược tham khảo KL thực sự là một sự độc lập của nhu cầu.

```figure
ppo-clip
```

## 动手实现(Construit It)

### 第 1 步: 采集轨迹时记录 `log π_old(a | s)`(Bước 1: chụp xác suất log cũ)

```python
for step in range(T):
    probs = softmax(logits(theta, state_features(s)))
    a = sample(probs, rng)
    s_next, r, done = env.step(s, a)
    buffer.append({
        "s": s, "a": a, "r": r, "done": done,
        "v_old": value(w, state_features(s)),
        "log_pi_old": log(probs[a] + 1e-12),
    })
    s = s_next
```

快照只在采集轨迹时采一次,后续各轮更新中不变──

### 第 2 步:计算 GAE 优势,第 07 课(Bước 2: tính toán lợi thế của GAE)

Tương tự như A2C, trong khối lượng được phân tích.

### 第 3 步:裁剪替代目标更新(Bước 3: cắt giảm cập nhật thay thế)

```python
for _ in range(K_EPOCHS):
    for mb in minibatches(buffer, size=64):
        for rec in mb:
            x = state_features(rec["s"])
            probs = softmax(logits(theta, x))
            logp = log(probs[rec["a"]] + 1e-12)
            ratio = exp(logp - rec["log_pi_old"])
            adv = rec["advantage"]
            surrogate = min(
                ratio * adv,
                clamp(ratio, 1 - EPS, 1 + EPS) * adv,
            )
            # backprop -surrogate, add value loss, subtract entropy
            grad_logpi = onehot(rec["a"]) - probs
            if (adv > 0 and ratio >= 1 + EPS) or (adv < 0 and ratio <= 1 - EPS):
                pg_grad = 0.0  # clipped
            else:
                pg_grad = ratio * adv
            for i in range(N_ACTIONS):
                for j in range(N_FEAT):
                    theta[i][j] += LR * pg_grad * grad_logpi[i] * x[j]
```

被剪 → 梯度为零是PPO's core mode── Nếu chiến lược mới đã chuyển hướng thuận lợi quá xa, update就停止──

### 第 4 步:价值与(Bước 4: giá trị và entropy)

Như A2C, tham gia vào tiêu chuẩn MSE đối với mục tiêu của các nhà bình luận, cũng như phần thưởng của các diễn viên.

### 第 5 步:诊断(Bước 5: chẩn đoán)

Mỗi lần cập nhật giám sát 3 điều:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$❖ nên giữ ở `[0, 0.02]`Nếu 冲过`0.1`, giảm小 `K_EPOCHS`Hoặc`LR`
- **裁剪比例（Clip Fraction）**: tỷ lệ giảm$[1-\epsilon, 1+\epsilon]$之外的样本比例──应为 `~0.1-0.3`若为`~0`, cắt từ không chạm, nên nâng cao `LR`Hoặc`K_EPOCHS`Nếu `~0.5+`, giải thích cho các đường cong đã được phù hợp, nên giảm chúng.
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$◊ đo lường chất lượng của người bình luận, theo học tập nên tăng lên 1

## 常见陷(Thân thủng)

- **裁剪系数不合适。** $\epsilon = 0.2$                                                                                                                                                                                                                                                              `0.1`Để làm cho nó quá bảo trì,`0.3+`则容易不稳定──
- **训练轮数过多。** $K > 20$经常因策略偏离 $\pi_{\text{old}}$太远而使训练不稳定―― hạn chế số lượng vòng, đặc biệt là mạng lớn――
- **没有奖励归一化。**Mức độ thưởng lớn sẽ tiêu thụ cắt giảm phạm vi.
- **忘记优势归一化。**按批量归纳为零平均值"",单位标准差是标准做法"",省略会破坏PPO trên đa số基准的表现"",
- **学习率不衰减。**PPO được hưởng lợi từ tỷ lệ học tập giảm theo đường dẫn đến không.
- **重要性比率计算错误。**Để đảm bảo giá trị số ổn định, luôn sử dụng `exp(log_new - log_old)`, thay vì `new / old`
- **梯度符号错误。**Mục tiêu thay thế tối đa hóa bằng với * tối thiểu hóa * $-L^{\text{CLIP}}$◊ 符号反了是最常见的PPO 错误──

## 实际应用( Sử dụng nó)

Năm 2026, PPO là một trong nhiều lĩnh vực của các thuật toán học tập mã hóa, bao gồm phạm vi vượt ra ngoài trực tiếp:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

PPO của* mất tích cấu trúc*, tức là cắt thay thế mục tiêu + giá trị + , là DPO、GRPO 和 hầu hết RLHF 流水线 cơ bản khung.

## 交付成果(Ship It)

保存为 `outputs/skill-ppo-trainer.md`- Có thể là:

```markdown
---
name: ppo-trainer
description: 为给定环境生成 PPO 训练配置和诊断计划。
version: 1.0.0
phase: 9
lesson: 8
tags: [rl, ppo, policy-gradient]
---

给定环境和训练预算，输出：

1. 轨迹规模。`N` 个环境 × `T` 步。
2. 更新调度。`K` 轮、小批量大小、学习率调度。
3. 替代目标参数。`ε`（裁剪）、`c_v`、`c_e`，开启优势归一化。
4. 优势。使用 GAE(`λ`)，明确 `γ` 和 `λ`。
5. 诊断计划。KL、裁剪比例、解释方差的阈值及告警。

拒绝 `K > 30` 或 `ε > 0.3`，因为信赖域不安全。没有优势归一化或 KL/裁剪监控时，拒绝运行 PPO。裁剪比例持续高于 0.4 时标记为漂移。
```

## 练习(Các bài tập)

1. **简单。**Trong 4×4 网格世界中取 $\epsilon=0.2, K=4$运行 PPO──在环境步数相同时, so với A2C (per 条轨迹训练一轮) so sánh hiệu quả mẫu──
2. **中等。**扫描 $K \in \lbrace 1, 4, 10, 30 \rbrace$, vẽ các báo cáo theo đường cong thay đổi của số bước môi trường, và theo dõi mỗi lần cập nhật trung bình KL. trong nhiệm vụ này$K$Đến lúc nào KL sẽ nổ?
3. **困难。**用自适应 KL 惩罚替代剪剪替代目标:若 $\mathrm{KL} > 2 \cdot \text{target}$则将 $\beta$翻倍,若 $\mathrm{KL} < \text{target}/2$则减半──比较最终回报、稳定性及不依赖裁剪的表现──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 重要性比率（Importance Ratio） | “r_t(θ)” | $\pi_\theta(a \mid s) / \pi_{\text{old}}(a \mid s)$；相对于采集数据策略的偏离。 |
| 裁剪替代目标（Clipped Surrogate） | “PPO 的主要技巧” | $\min(r \cdot A, \mathop{\mathrm{clip}}(r, 1-\epsilon, 1+\epsilon) \cdot A)$；有利方向超出裁剪边界后梯度变平。 |
| 信赖域（Trust Region） | “TRPO / PPO 的意图” | 限制每次更新的 KL，以保证单调改进。 |
| KL 惩罚（KL Penalty） | “软信赖域” | PPO 的替代形式：$L - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$，使用自适应 $\beta$。 |
| 裁剪比例（Clip Fraction） | “多久触发一次裁剪” | 诊断指标，应为 0.1-0.3；超出说明调参不当。 |
| 多轮训练（Multi-epoch Training） | “数据复用” | 每条轨迹训练 K 轮，以方差代价换取样本效率。 |
| 近似同策略（On-policy-ish） | “基本同策略” | PPO 名义上是同策略，但 K>1 轮时会安全地使用略微离策略的数据。 |
| PPO-KL | “另一种 PPO” | KL 惩罚变体，用于本就约束参考策略 KL 的 RLHF。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347):原始论文──
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477)Tầm nhìn của TRPO,PPO
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990): đối với PPO các siêu参数 được tiêu hóa.
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155):InstructGPT,RLHF 中使用PPO的方案──
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html):清晰的现代讲解,附 PyTorch 实现──
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl): nhiều bài luận sử dụng đơn文件 PPO 参考实现。
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer): ngôn ngữ模型上使用PPO的生产方案,结合第 09 课 (RLHF)
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729)Các bài báo, phân tích những kỹ năng PPO thực sự quan trọng, những gì chỉ là kinh nghiệm truyền thuyết.
