# Yakınlık Politikası Optimize,PPO)

> A2C her güncelleştirme sonrası, bir yoldur bırakır. A2C, strateji derecesinde katılımcıların kesimlerin önemi oranını, aynı veriyi 10 kez daha fazla çalıştırıp stratejiyi kontrolden çıkarmadan geliştirmesini sağlar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## 问题(Problem)

A2C (第 07 课) aynı stratejik yöntemdir: 梯度$\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$Bir kez yenilemiş.$\pi_\theta$Değişiklikler, yeni veriler, stratejik veriler haline geldi.

采集轨迹很昂贵── Atari'de, bir kez bir kez bir kez bir kez bir kez bir kez çevreyi 8 个环境 × 128 步 = 1024 条转移, 10 saniyelik çevre çalışması süresi gerekir── bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez

Güven Bölgesi Politikası Optimizasyonu, TRPO; Schulman,2015) öncelikle bu sorunu çözdü:$\delta$❖ teorisi basit, ama her günsel bir çözümle ilgili bir görüşme yapılması gerekiyor.

PPO(Schulman 等,2017) basit bir kesim hedefi ile değiştirilmiştir. Sadece bir satır kod, her bir rota on tur eğitim edilebilir, ortak 梯度 gerekmez, teorik güvence de yeterli.

## 概念(Konsep)

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

Bu yeni strateji veriler toplama stratejisine karşı bir benzerliktir.$r_t = 1$Değişiklik gösterilmedi$r_t = 2$Yeni strateji göstermek$a_t$Oldukça iki kat daha büyük bir olasılık var.

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

İki bölük:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $A_t > 0$%s'in oranı $1 + \epsilon$, kesim düzeltme: iyi hareketlerin olasılığı eski olasılıkla göre daha yüksek olmayacaktır .$+\epsilon$Daha fazla.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $A_t < 0$, ve oran düşmeye çalışıyordu .$1 - \epsilon$(Eski stratejiye göre, kötü hareketlerin daha da imkansız hale gelmesini sağlayacağız) dereceni düzeltmek için: kötü hareketleri eski olasılıkla daha düşük baskı altında tutmayın.$-\epsilon$İşte aşağıda.

`min`处理另一个方向: 率向*有利方向移动, you still get gradience,                                                                                                                                                                                                                                                     

Tipik değer $\epsilon = 0.2$❖$r_t$Değişiklik çizim amacı için,  iyi bir taraf  düz üst,  kötü bir taraf  düz altı  elde edilir.

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

A2C ile karşılaştırıldığında, üç rakam genellikle alınır.$c_v = 0.5$- Evet.$c_e = 0.01$- Evet.$\epsilon = 0.2$- Evet.

**训练循环。**

1. - Evet .$N$个并行环境中各采集 $T$- Evet, tamam.$N \times T$条转移──
2. 計算优势(GAE),并结为常量──
3. - Ben de .$\pi_{\theta_{\text{old}}}$结为当前 $\pi_\theta$Çabuk gör.
4.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $K$Her biri için.`(s, a, A, V_target, log π_old(a|s))`Küçük miktar:
   - 计算 $r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$- Evet.
   -  uygulama $L^{\text{CLIP}}$、 değer kaybı ve 项──
   - 执行梯度更新──
5. Yolumu terk edip, 1. adımdan geri dönmek.

标准超参数组合为 $K = 10$、小批量大小 64──PPO 非常稳健: Konkreti sayı değerleri ±50% içi değişimler genellikle büyük bir etkisi yoktur──

**KL 惩罚变体。**Özetle, "Öz adaptasyon KL  ceza"$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$Görüşmelerine göre KL'de düzenli olarak$\beta$❖ Kürtleme sürümü daha sonra yaygın olarak kullanılır, ancak KL 变体 hala RLHF'de kullanılır, çünkü referans stratejisiyle karşılaştırıldığında KL aslında ihtiyaç duyulan bağımsız bir bağdır.

```figure
ppo-clip
```

## 动手实现(Build It)

### 第1 步:采集轨迹时记录 `log π_old(a | s)`(Adım 1: Eski log- olasılık yakalamak)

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

快照只在采集轨迹时取一次,后续各轮更新中不变──

### 第 2 步:计算 GAE 优势,第 07 课(Adım 2: GAE avantajlarını hesaplayın)

A2C'ye benzer olarak, birim içinde birleştirilmiştir.

### 第 3 步:裁剪替代目标更新(Adım 3: kesilmiş yedek güncelleme)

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

被剪 → 梯度为零是PPO'nun merkez modeli. Yeni strateji çok uzaklara doğru ilerlediyse, yenilemeler durdurulur.

### 第4 步:价值与(Adım 4: değer ve entropi)

A2C gibi, eleştirmenlerin hedeflerine göre standart MSE'ye katılın ve oyuncuların  ödüllerine katılın.

### 第 5 步:诊断(Adım 5: teşhis)

Her gün üç kontrol:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$❖ Kalmak gerekir `[0, 0.02]`Eğer ötüp geçse`0.1`,减小 `K_EPOCHS`Ya da`LR`- Evet.
- **裁剪比例（Clip Fraction）**% % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %$[1-\epsilon, 1+\epsilon]$之外的样本比例──应为 `~0.1-0.3`若为 `~0`, kesim yapmadan, artırılmalı `LR`Ya da`K_EPOCHS`Eğer`~0.5+`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$❖ Yorumcuların kalitesini ölçmek, öğrenmek için 1 yukarı doğru ilerlemek.

## 常见陷(Şeytanlar)

- **裁剪系数不合适。** $\epsilon = 0.2$Evet, bu gerçek.`0.1`Yeniliklerin çok korunmasını sağlayacağım.`0.3+`则容易不稳定──
- **训练轮数过多。** $K > 20$经常因策略偏离 $\pi_{\text{old}}$遠而使訓練不穩定── sınırlı sıra sayısı, özellikle de büyük ağ──
- **没有奖励归一化。**Büyük ödül ölçüsü tüketim kesim aralığı                                                                                                                                                                                                                                                          
- **忘记优势归一化。**批量归化为零平均值、单位标准差是标准做法──省略会破坏PPO在多数基准上的表现──
- **学习率不衰减。**PPO, linear zayıflamanın sonucu olarak öğrenme oranının sıfırına düşmesinden yararlanıyor.
- **重要性比率计算错误。**Sayı değerinin sabit olduğunu garanti etmek için, her zaman kullanın.`exp(log_new - log_old)`- Hayır .`new / old`- Evet.
- **梯度符号错误。**Maksimum değiştirme hedefi eşit* minimumlaştırma* $-L^{\text{CLIP}}$◊ 符号反了是最常见的PPO 错误──

## 实际应用(Use It)

2026 yıl, PPO çok sayıda alanın genel olarak tanımlanmış bir güçlendirme öğrenme algoritmasıdır, kapsamı netten çok daha fazladır:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

PPO'nun* kayıp yapısı*, yani, DPO、GRPO ve neredeyse tüm RLHF 流水线'ın temel çerçevesidir.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-ppo-trainer.md`- ...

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

## 练习(Eğitimler)

1. **简单。**4×4 网格世界中取 $\epsilon=0.2, K=4$运行 PPO──在环境步数相相同时, A2C                                                                                                                                                                                                                                                       
2. **中等。**扫描 $K \in \lbrace 1, 4, 10, 30 \rbrace$, çevre adımlarının değişiminin eğriğini çizerek, her güncelleme ortalama KL-yi takip eder.$K$KL patlayacak ne kadar zaman?
3. **困难。**Kendi kendine uyumlu olmak için KL  ceza yerine kesmek yerine kesmek$\mathrm{KL} > 2 \cdot \text{target}$则将 $\beta$翻倍,若 $\mathrm{KL} < \text{target}/2$则减半──比较最终回报、稳定性及不依赖剪裁的表现──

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

## 延伸阅读(Daha Fazla Okumak)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347):原始论文。
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477)- Evet.
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990)PPO için farklı unsurlar için bir çözümleştirici.
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155):InstructGPT,RLHF 中使用PPO的方案──
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html)Çıkışlı modern anlatım, PyTorch 实现──
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl): birçok makale kullanımındaki tek dosya PPO 参考实现。
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer)Bu nedenle, bu programın temelinde, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için, bir program oluşturmak için, bir program oluşturmak ve bir program oluşturmak için.
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729): 37 项代码级优化论文, hangi PPO 技巧 gerçekten önemli, hangi sadece deneyim传说
