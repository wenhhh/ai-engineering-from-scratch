# 近端策略优化 ((تحسين السياسة القريبة،PPO)

> A2C بعد كل تحديث، يترك المسار. في عام 2017، أطلقت شركة أوبو على هذا النظام، وهو ما لا يزال من قبل الجهود التنظيمية في عام 2026.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## مشكلة (المشكلة)

(أ2ك) (第 07 课) هو نفس الاستراتيجية:$\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$✿ مرة واحدة بعد تحديث $\pi_\theta$في التغيير، والبيانات التي حصلت على الانتقال أصبحت خارج عن البيانات الاستراتيجية.

采集轨迹很昂贵── في Atari، مرة واحدة تتجمع عبر 8 بيئة × 128 步步 = 1024 条转移، تحتاج إلى عشرة ثواني

اعتماد منطقة استراتيجيات تحسينات السياسات، TRPO؛ Schulman، 2015) أولا حل هذه المشكلة: قيود كل مرة تحديث، جعل KL 散度 بين استراتيجيات جديدة القديمة تبقى منخفضة.$\delta$ النظرية بسيطة، ولكن كل تحديث يجب أن يتم إجراء إجراءات إجماعية.

PPO(Schulman 等,2017) باستخدام هدف قصيف بسيط لبدء الحدود الصعبة على النطاق الصلب.

## مفهوم (المفهوم)

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

هذه هي الاستراتيجية الجديدة مقارنة مع الاستراتيجية في جمع البيانات.$r_t = 1$عدم التغير$r_t = 2$إظهار استراتيجية جديدة$a_t$احتمالية هذه هي ضعف الاستراتيجية القديمة

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

两个分支:

-      $A_t > 0$، و النسبة تحاول تجاوز$1 + \epsilon$، خفض التساوي: لا تحسن احتمالات الحركة الجيدة إلى أعلى من الاحتمالات القديمة$+\epsilon$هذا ما يفعله
-      $A_t < 0$و النسبة تحاول انخفاضها$1 - \epsilon$(يعني بالمقارنة مع الاستراتيجية القديمة، سنجعلها أكثر مستحيلة) ، خفض التساوي: لا تضغط على الحركة السيئة إلى أقل من احتمال القديمة$-\epsilon$هنا

`min`التعامل في الاتجاه الآخر: إذا كان النسبة تتحرك نحو الاتجاه المفيد، فأنت لا تزال تحصل على التدريج، فيكون ذلك يؤثر على الأثر السلبي.

                 $\epsilon = 0.2$$r_t$لتحديد الغاية، سوف تحصل على وظيفة خطية:  الجانب الجيد  مع سطح مسطح،  الجانب السيء  مع أسفل مسطح.

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

تشكيل الممثلين المبدعين مثل A2C.$c_v = 0.5$.$c_e = 0.01$.$\epsilon = 0.2$.

**训练循环。**

1. في$N$个并行环境中各采集 $T$步، الحصول على $N \times T$条转移──
2. 计算优势(GAE),并结为常量──
3. ستعمل$\pi_{\theta_{\text{old}}}$结为当前 $\pi_\theta$-أجل
4. التدريب$K$轮، على كل `(s, a, A, V_target, log π_old(a|s))`                                                                                                                                                                                                                                                              
   - 计算 $r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$.
   -  تطبيق $L^{\text{CLIP}}$、قيمة الخسارة و 项
   - 执行梯度更新──
5. 丢弃轨迹, 回归第 1 步.

标准超参数组合为 $K = 10$、小批量大小 64──PPO 很稳健: △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                   

**KL 惩罚变体。**原始论文 أيضاً طرحت تطوير نفسها للقانون العدواني:$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$, حسب الملاحظة$\beta$ 剪版 بعد ذلك استحوذت على النطاق السائد، ولكن KL 变体 لا يزال يستخدم في RLHF، لأن النطاق المرجعي للسياسة KL كان هنا هو الحاجة إلى الحكم المستقل.

```figure
ppo-clip
```

## 动手实现(بنيها)

### 第 1 步:采集轨迹时记录 `log π_old(a | s)`(خطوة 1: التقاط احتمالات السجل القديمة)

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

快照只在采集轨迹时采取一次,后续各轮更新中不变──

### 第2 步:计算 GAE 优势,第07 课(خطوة 2: حساب ميزات GAE)

على غرار A2C، في الكتلة

### 第3 步:裁剪替代目标更新(خطوة 3: تحديث بديل مقطوع)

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

 تم قطع  梯度为零是 PPO النموذج الأساسي                                                                                                                                                                                                                                                    

### 第4 步:价值与(الخطوة 4: القيمة والانتروبيا)

مثل A2C، انضم إلى المعايير المحددة لتحقيق أهداف المعلقين، فضلا عن مكافآت الممثلين.

### 第5 步:诊断(خطوة 5: التشخيص)

كل تحديث مراقبة ثلاثة:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$يجب أن تبقى`[0, 0.02]`إذا冲过`0.1`, تخفيف`K_EPOCHS`أو`LR`.
- **裁剪比例（Clip Fraction）**: النسبة تقع$[1-\epsilon, 1+\epsilon]$之外的样本比例──应为 `~0.1-0.3`若为 `~0`, قطع من عدم التأثير , يجب أن يرفع`LR`أو`K_EPOCHS`إذا`~0.5+`، تشرح على المسارات أكثر من الملائمة، يجب أن تقللها.
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$◊ قياس جودة المعلقين, مع التعلم يجب أن يرتفع إلى 1

## عادةً ما تكون في حيل

- **裁剪系数不合适。** $\epsilon = 0.2$هو حقيقة المعايير.`0.1`سأجعلها أكثر من اللازم`0.3+`则容易不稳定──
- **训练轮数过多。** $K > 20$经常因策略偏离 $\pi_{\text{old}}$遠而使訓練不穩定──限制轮数,尤其是大网络──
- **没有奖励归一化。**مقياس المكافآت الكبيرة سوف تستهلك نطاق القطع.
- **忘记优势归一化。**按批量归化为零平均值、单位标准差是标准做法──省略会破坏PPO 在多数基准上的表现──
- **学习率不衰减。**تعاني PPO من انخفاضات الدرجة الالكترونية إلى صفر في معدل التعلم.
- **重要性比率计算错误。**لضمان استقرار القيمة العددية، دائما استخدام `exp(log_new - log_old)`بدلاً من ذلك`new / old`.
- **梯度符号错误。**أكبر تحديد هدف متبادل =* الحد الأدنى* $-L^{\text{CLIP}}$◊ 符号反了是最常见的PPO 错误──

## 实际应用(استعمل ذلك)

2026،PPO هو العديد من المجالات الجهاز المخصص للتعلم، تغطي نطاق ما هو أكثر من مباشرة:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

بنية خسارة PPO، أي قطع الغاية + 价值 + ، هي DPO、GRPO 和 تقريبا كل RLHF 流水线的基础框架──

## 交付成果(شحن ذلك)

保存为 `outputs/skill-ppo-trainer.md`:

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

## 练习(تمارين)

1. **简单。**في 4×4 网格世界中取 $\epsilon=0.2, K=4$运行 PPO──在环境步数相相同时,与A2C
2. **中等。**扫描 $K \in \lbrace 1, 4, 10, 30 \rbrace$، رسم المعلومات مع حركة التغيرات البيئية، ومراقبة كل تحديث متوسط KL.$K$كم ستفجر المطار؟
3. **困难。**用自适应 KL 惩罚替代剪剪替代目标:若 $\mathrm{KL} > 2 \cdot \text{target}$则将 $\beta$翻倍،若 $\mathrm{KL} < \text{target}/2$则减半──比较最终回报、稳定性及不依赖剪裁的表现──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347):原始论文──
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477): تربو,PPO 
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990): لـ PPO مختلف المواد الفائقة للنسبة
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155):InstructGPT,RLHF 中 استخدام PPO方案──
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html):清晰的现代讲解,附 PyTorch 实现──
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl): العديد من المقالات استخدامات الملفات الموحدة PPO 参考实现。
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer): لغويات النموذج على استخدام PPO من المخططات الإنتاجية،结结合第 09 课(RLHF)
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729): 37 项代码级优化论文, تحليل أي تقنيات PPO 技巧 حقاً مهمة, والتي هي مجرد تجربة
