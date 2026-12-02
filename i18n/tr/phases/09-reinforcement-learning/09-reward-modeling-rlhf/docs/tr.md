# 奖励建模与人类反强化学习(Reward Modeling & RLHF)

> İnsanların iyi bir yardımcı için cevap vermesi mümkün değil  ödül işlevi yazmak, ama iki cevap karşılaştırmak ve daha iyi birini seçmek. Bu karşılaştırma uyarı ödül modeli üzerine, yeniden dil modelini üzerinde yoğunlaştırmak için yapılan bir inceleme yaptırmak için.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题(Problem)

Siz bir dil modelini eğitmek için aşağıdaki kelimeleri kullanıyorsunuz. Doğru İngilizce'yi yazmak için, doğru İngilizce'yi yazıyor, ama yalan söylüyor, reddetmek için değil.

Bir* işaretleme ödülleri* gerekir, ifade X için, A'ya cevap ver, B'ye cevap ver. İyi── el yazmak gibi bir ödül işlevi imkansızdır.

基于人类反的强化学习(Refursement Learning from Human Feedback,RLHF;Christiano等,2017;Ouyang等,2022) 偏好转化为奖励模型,再通过PPO 根据该奖励优化语言模型──三步是:监督微调(Supervised Fine-Tuning,SFT)→ 奖励模型(Reward Model,RM)→PPO──这是20232025年推出 ChatGPT齐齐、Claude、Gemini 及其他对大语言模型的方案──

2026 yıl,PPO 步骤大多被直接偏好优化,DPO;阶段 10 · 08) alternatif, çünkü maliyet daha düşük, 齐调优效果几乎相同──但*奖励模型*仍然所有N 选优──Best-of-N)采样器、可验证奖励强化学习流水线,以及使用过程奖励模型的推理模型的基础──理解RLHF,就能理解整个对技术──

## 概念(Konsep)

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**Ön eğitim tabanı modelinden başlayarak, insan yazılı hedef davranış gösterilerine, örneğin talimatların cevaplarını takip etmesi gibi küçük bir düzenleme yapılır.$\pi_{\text{SFT}}$Ama onun hareketleri hâlâ sınırsız.

**阶段 2：奖励模型训练。**

- 收集提示词 $x$Çıktı cevap$(y_+, y_-)$,由人類标注 优于 y_──
- 訓練獎励模型 $R_\phi(x, y)$- Ver .$y_+$Daha yüksek seviyede.
- Kayıp:**Bradley-Terry 成对逻辑损失**- ...

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$Bu, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de de de deyişle, bir de de de de, bir de de de deyişle.

- $R_\phi$Genellikle SFT model başlangıcı, üst kısmında ekleme miktarı çıkış başı, Transformer 主干相同,单个线性层输出奖励,

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- - Evet .$\pi_{\text{SFT}}$İlk olarak eğitim stratejisi$\pi_\theta$, 结的*参考模型* $\pi_{\text{ref}} = \pi_{\text{SFT}}$- Evet.
-  cevap$y$Ödüller:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  KL 惩罚防止 $\pi_\theta$任意偏离 $\pi_{\text{SFT}}$Bu bir "normal" bir şey, "sert bir güven" değil.$\beta$Genellikle 0.01-0.05
- Bu ödüllerin kullanımı için PPO (PPO)  (第08 课)  (优势在词元级轨迹上计算,但RM只给完整的回答评分──)

**为什么需要 KL？**没有它,PPO 很容易找到奖励投机策略,因为RM sadece dağılım içindeki tamamı üzerinde eğitimlidir.$\pi_\theta$留在 RM 訓練時的流形附近, RLHF en önemli tek düzenlemeleridir.

**2026 年现状：**

- **DPO**(Rafailov,2023): Kapalı kalıp sayılar yoluyla, aşama 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO, yalnızca bir小部分计算量而已对齐基准上达到相同质量――见阶段 10 · 08──
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): Ülüm karşılığı Kline alternatif yorumcuların PPO, ödülleri *验证器*(代码运行 / 数学答案匹配) ve insan eğitiminin RM──; bu, düşünce modelinde baskın bir yönetici, görme aşama 9 · 12──
- **过程奖励模型（Process Reward Model，PRM）：**Bu, görevlerin RLHF ve GRPO 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体 变体            变体   变体       变体                                                                                                
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**İnsanların oluşturduğu tercihlerin yerine hazırlanmış büyük dil modelini kullanmak, tercihlerin genişletilmesi ve veri bütçesi kullanmak.

```figure
reward-model
```

## 动手实现(Build It)

Bu ders, bir simge göstergesinde kullanılan mikrotip bir sentez 提示词和回答──RM, bir simge göstergesinde bulunan bir 线性评分器──不使用真实大语言模型,重点是流水线的*结构*,不是规模──参见`code/main.py`- Evet.

### 第 1 步:合成偏好数据(Adım 1: sentetik tercih verileri)

```python
PROMPTS = ["help me", "answer me", "explain this"]
GOOD_WORDS = {"clear", "specific", "kind", "thorough"}
BAD_WORDS = {"vague", "rude", "wrong", "short"}

def make_pair(rng):
    x = rng.choice(PROMPTS)
    y_good = rng.choice(list(GOOD_WORDS)) + " " + rng.choice(list(GOOD_WORDS))
    y_bad = rng.choice(list(BAD_WORDS)) + " " + rng.choice(list(BAD_WORDS))
    return (x, y_good, y_bad)
```

Gerçek RLHF'de, bu adım insan tarafından yapılır.`(prompt, preferred_response, rejected_response)`- Evet.

### 第 2 步:Bradley-Terry  ödül modeli(Adım 2: Bradley-Terry ödül modeli)

线性评分为 `R(x, y) = w · bag(y)`❖ Eğitim yoluyla BT 成对对数损失:

```python
def rm_train_step(w, x, y_pos, y_neg, lr):
    r_pos = dot(w, bag(y_pos))
    r_neg = dot(w, bag(y_neg))
    p = sigmoid(r_pos - r_neg)
    for tok, cnt in bag(y_pos).items():
        w[tok] += lr * (1 - p) * cnt
    for tok, cnt in bag(y_neg).items():
        w[tok] -= lr * (1 - p) * cnt
```

Birkaç yüz kez güncelleştirildikten sonra,`w`Bu yüzden, bu konuda bir şey yapmamalıyız.

### 第 3 步:在 RM 上训练类 PPO 策略(Adım 3: RM'nin üstündeki PPO benzeri politika)

玩具策略 từ表中生成一个词元──用 RM 评分,计算 $\log \pi_\theta(\text{token} \mid \text{prompt})$,加入相对参考模型的 KL 惩罚,再应用 PPO 剪替目标──

```python
def rlhf_step(theta, ref, w, prompt, rng, eps=0.2, beta=0.1, lr=0.05):
    logits_theta = policy_logits(theta, prompt)
    probs = softmax(logits_theta)
    token = sample(probs, rng)
    logits_ref = policy_logits(ref, prompt)
    probs_ref = softmax(logits_ref)
    reward = dot(w, bag([token])) - beta * kl(probs, probs_ref)
    # ppo-style update on theta, treating reward as the return
    ...
```

### 第 4 步: KL 监控(Hatır 4: KL izleyin)

Her güncellemenin bir ortalaması var .$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$                                                                                                                                                                                                                                                              `~5-10`(KL,单位为 nat, yani TRL 记录的单位)$\pi_{\text{SFT}}$- Ne ?$\beta$过低(提高它以拉回策略), yoksa ödül teklifleri ortaya çıkmaya başlar.

### 第 5 步: TRL'yi kullanın üretim programı(Adım 5: TRL ile üretim tarifi)

Oyuncak akışını anlamak için, aşağıda gerçek kutu kullanıcısının bir döngü nasıl yazdığını göstermek için bir çerçeveyi kullanın.[TRL 库](https://huggingface.co/docs/trl)Yapılması için:阶段 2 使用 `RewardTrainer`, aşama 3 Kullanım içi referans modeli KL 约束的 `PPOTrainer`- Evet.

```python
# Stage 2: reward model from pairwise preferences
from trl import RewardTrainer, RewardConfig
from transformers import AutoModelForSequenceClassification, AutoTokenizer

tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
rm = AutoModelForSequenceClassification.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct", num_labels=1
)

# dataset rows: {"prompt", "chosen", "rejected"} — Bradley-Terry format
trainer = RewardTrainer(
    model=rm,
    tokenizer=tok,
    train_dataset=preference_data,
    args=RewardConfig(output_dir="./rm", num_train_epochs=1, learning_rate=1e-5),
)
trainer.train()
```

```python
# Stage 3: PPO against the RM with KL penalty to the SFT reference
from trl import PPOTrainer, PPOConfig, AutoModelForCausalLMWithValueHead

policy = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")
ref    = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")  # frozen

ppo = PPOTrainer(
    config=PPOConfig(learning_rate=1.41e-5, batch_size=64, init_kl_coef=0.05,
                     target_kl=6.0, adap_kl_ctrl=True),
    model=policy, ref_model=ref, tokenizer=tok,
)

for batch in dataloader:
    responses = ppo.generate(batch["query_ids"], max_new_tokens=128)
    rewards   = rm(torch.cat([batch["query_ids"], responses], dim=-1)).logits[:, 0]
    stats     = ppo.step(batch["query_ids"], responses, rewards)
    # stats includes: mean_kl, clip_frac, value_loss — the three PPO diagnostics
```

Sana üç şeyi yapmanı sağlayacağım.`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半――参考模型按约定结,不能意外与 `policy`共享参数── değer çıkış başı strateji ile aynı başlıca üzerinde yer alır,`AutoModelForCausalLMWithValueHead`Bir tane daha ekleyeceğim. Bu da TRL'nin ayrıntılı raporudur.`policy/kl`和 `value/loss`Nedenler...

## 常见陷(Şeytanlar)

- **过度优化 / 奖励投机。**RM'nin tamamı yok.$\pi_\theta$Bu nedenle, bu durumun bir sonucu olarak, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı$\beta$、 genişletmek │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │
- **长度投机（Length Hacking）。**Yardımcı cevap eğitimi kullanmak için RM'nin sansı genellikle ödül uzunluğu, strateji, böylece öğrenciyi beslemek için sansı kullanılabilir sansı birleştirme ödül, veya sansı uzunluğu RM'nin RLAIF sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sansı sı sı sısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısısı
- **RM 太小。**RM en az strateji kadar büyüktür.
- **KL 调参。**Bu, bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir sürece bir süre sonra bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürecece bir sürece bir sürececece bir sürece bir sürececece bir sürecececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- **偏好数据噪声。**İnsan etiketlerinin yaklaşık %30'u gürültü veya farklılık göstermektedir.
- **离策略问题。**İlk turdan sonra, PPO'nun verileri biraz daha ayrıldı.

## 实际应用(Use It)

2026 yılındaki RLHF, çeşitli seviyelere ayrılmıştır:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

RLHF, 2022'in* temel* yöntemidir. 2026 yılında, üretim için su akımları öncelikli olarak DPO kullanılır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-rlhf-architect.md`- ...

```markdown
---
name: rlhf-architect
description: 为语言模型设计 RLHF / DPO / GRPO 对齐流水线，包含 RM、KL 与数据策略。
version: 1.0.0
phase: 9
lesson: 9
tags: [rl, rlhf, alignment, llm]
---

给定基座语言模型、目标行为（对齐 / 推理 / 拒绝 / 智能体）及偏好或验证器预算，输出：

1. 阶段。SFT？RM？DPO？GRPO？说明选择依据。
2. 偏好或验证器来源。人类、AI 反馈、规则、单元测试通过，或奖励蒸馏。
3. KL 策略。固定 β、自适应 β，或 DPO（隐式 KL）。
4. 诊断。平均 KL、奖励稳定性、过度优化防护（留出人工评估）。
5. 安全门槛。红队测试集、拒绝率，安全 RM 与有帮助性 RM 分离。

没有 KL 监控时，拒绝交付 RLHF-PPO。拒绝使用小于目标策略的 RM。拒绝仅按长度给奖励。没有保留盲测人工评估集的流水线，标记为缺乏过度优化防护。
```

## 练习(Eğitimler)

1. **简单。**500 adet yapay tercih veri eğitimiyle.`code/main.py`Orta Bradley-Terry  ödül modeli: %90'dan fazla olması gereken 100'den fazla veriye verilen veriyi ölçmek.
2. **中等。**Çekil$\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环──分别绘画更新过程中 RM 得分与参考模型 KL 的关系── hangi operasyonlar ödüllendirilmiş投机?
3. **困难。**Aynı tercih verileri üzerinde DPO (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (KY) (K) (KY) (K) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y) (Y

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 人类反馈强化学习（RLHF） | “对齐强化学习” | SFT + RM + PPO 三阶段流水线（Christiano，2017；Ouyang，2022）。 |
| 奖励模型（RM） | “评分网络” | 通过 Bradley-Terry 拟合成对偏好的标量函数。 |
| Bradley-Terry | “成对逻辑损失” | $P(y_+ \succ y_-) = \sigma(R(y_+) - R(y_-))$；标准 RM 目标。 |
| KL 惩罚（KL Penalty） | “留在参考模型附近” | 奖励中的 $\beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$，抵御奖励投机的正则项。 |
| 奖励投机（Reward Hacking） | “古德哈特定律” | 策略利用 RM 缺陷；症状是奖励上升、人工评估不变。 |
| AI 反馈强化学习（RLAIF） | “AI 标注偏好” | 标签来自其他语言模型而非人类的 RLHF。 |
| 过程奖励模型（PRM） | “过程评分模型” | 对部分推理步骤评分，用于推理流水线。 |
| 宪法式 AI（Constitutional AI） | “Anthropic 的方法” | 根据明确规则引导 AI 生成偏好。 |

## 延伸阅读(Daha Fazla Okumak)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741)RLHF'nin makalesine başlayın.
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)ÇatGPT 背后的方案──
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325):更早用于摘要的RLHF──
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290):DPO,2026 yıl sonra RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073)RLAIF ve kendi kendini eleştirme döngüsü
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862)Bu da bir konu.
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): üretim sınıfı `RewardTrainer`和 `PPOTrainer`❖ eğitim makinesi kaynak kodunu okuyun, KL ile değer çıkış detaylarını öğrenin.
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), Author Lambert、Castricato、von Werra、Havrilla:带图示讲解三阶段流水线的经典导读──
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl):对应库;`examples/`提供 Llama、Mistral、Qwen'ın sonu sonu sonu RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf)Ödül Füzesi: Ödül Füzesi, Ödül Füzesi Düşünmenin Gerekli Önemi
