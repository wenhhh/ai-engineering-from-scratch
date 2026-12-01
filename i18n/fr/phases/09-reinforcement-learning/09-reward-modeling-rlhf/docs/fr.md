# 奖励建模与人类反强化学习(Reward Modeling & RLHF)

> Les gens ne peuvent pas répondre à une bonne aide pour écrire une fonction de récompense, mais peuvent comparer deux réponses et choisir une meilleure. Selon ces modèles de récompense adaptés, un nouveau modèle de langage est proposé en 2017 pour une formation de renforcement.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题(Le problème)

Vous avez utilisé les mots suivants pour préparer un modèle de langue. Il peut écrire le langage correct, mais il peut aussi mentir.

Vous avez besoin d'une * étiquette de récompense*, exprimer pour l'ordre X, répondre A par rapport à la réponse B 好── manuellement écrire une telle fonction de récompense est impossible──有助不是封式表达式在词元上的──但人类可以比较两个输出和标签偏好,而且能低成本大规模收集──

基于人类反的强化学习(Renforcement Learning from Human Feedback,RLHF;Christiano等,2017;Ouyang等,2022) Transformer les préférences en modèle de récompense, à nouveau en passant par PPO 根据该奖励优化语言模型──三步是:监督微调(Supervised Fine-Tuning,SFT)→ 奖励模型(Reward Model,RM)→ PPO──

En 2026, les étapes suivantes seront majoritairement préférées directement par l'optimisation des préférences directes, la phase 10 · 08) remplacer, car le coût est plus bas, le résultat est presque le même.

## 概念(Le concept)

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**À partir du modèle de base de formation préalable, on peut modifier les modèles de comportement de l'homme, en suivant les réponses à des instructions, en répondant à des réponses utiles, etc.$\pi_{\text{SFT}}$Mais son espace d'action est toujours sans limites.

**阶段 2：奖励模型训练。**

- 收集提示词 $x$                    $(y_+, y_-)$, 优于 y_-──, est un nom donné par l'homme.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $R_\phi(x, y)$Laissez-moi le faire .$y_+$Je suis plus fort que toi.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              **Bradley-Terry 成对逻辑损失**- Le numéro de la liste:

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$Le prix est un prix de la même qualité que le prix de la même qualité.

- $R_\phi$Généralement, à partir de la mise en œuvre du modèle SFT, le premier est un émetteur de valeur ajoutée.

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- De $\pi_{\text{SFT}}$Initiation de la stratégie de formation$\pi_\theta$, conserver结的* référence modèle* $\pi_{\text{ref}} = \pi_{\text{SFT}}$Il y a une autre.
-  réponse $y$Les récompenses:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  KL 惩罚防止 $\pi_\theta$任意偏离 $\pi_{\text{SFT}}$Il est une règle, pas un domaine de confiance.$\beta$Il est généralement de 0,01 à 0,05 .
- Utilisation de ce bonus pour la mise en œuvre de la PPO (第 08 课) ⋅

**为什么需要 KL？**没有它,PPO 很容易找到奖励投机策略,因为RM 只有在分布内补充全文上训练――分布外答案可能比任何人写的答案得分都高――KL 让$\pi_\theta$Restez à proximité de la formation de RM, le RLHF est le paramètre le plus important.

**2026 年现状：**

- **DPO**(Rafailov, 2023): par le biais de la clôture des données, la phase 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO,只用一小部分计算量就在对齐基准上达到相同质量――见阶段 10 · 08──
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): utilise le groupe relativement aux critiques de base, le prix provient d'un *verificateur* ((code运行 / 数学答案匹配), et non de l'entraînement humain RM── il est le principal modèle de théorie, voir étape 9 · 12──
- **过程奖励模型（Process Reward Model，PRM）：**Pour les solutions partielles, c'est-à-dire chaque étape de la réflexion, pour la réflexion des tâches RLHF et GRPO 变体.
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**Utiliser un modèle de langage large prêt à être utilisé pour remplacer les préférences générées par l'homme, élargir les préférences et le budget des données.

```figure
reward-model
```

## 动手实现(Cachez-le)

Le RM est un indicateur de la ligne de l'expression de la carte de crédit. Il n'utilise pas de modèle de langage réel, le point de vue est la structure de la ligne de crédit, pas la taille.`code/main.py`Il y a une autre.

### 第 1 步: synthèse偏好数据(Étapes 1: données de préférence synthétiques)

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

Dans la vraie RLHF, cette étape est réalisée par un marqueur humain.`(prompt, preferred_response, rejected_response)`Il y a une autre.

### 第 2 步:Bradley-Terry  modèle de récompense(Étapes 2: modèle de récompense Bradley-Terry)

线性评分为 `R(x, y) = w · bag(y)` En train de minimiser les pertes de BT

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

Après quelques centaines de mises à jour,`w`Je vais donner le mauvais mot à celui qui est le plus fort.

### 第 3 步:在 RM 上训练类 PPO 策略(Étapes 3: Politique similaire à celle de la PPO au-dessus de la RM)

玩具策略 词表中生成一个词元──使用 RM 评分,计算 $\log \pi_\theta(\text{token} \mid \text{prompt})$, ajouter à la référence modèle de KL 惩罚, re-appliquer PPO 剪替目标──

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

### 第 4 步:监控 KL(Étapes 4: surveiller le KL)

Chaque mise à jour de suivi moyenne$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$ Si progressivement dépassé `~5-10`(selon la réponse à chaque mot de la liste KL,单位为 nat, c'est-à-dire TRL 记录的单位), le stratège est déjà éloigné $\pi_{\text{SFT}}$Vous voulez ?$\beta$过低(améliorer sa stratégie de retrait), ou bien les investissements de récompense commencent à apparaître― c'est le premier indicateur de diagnostic de la vraie RLHF―.

### 第 5 步: utiliser TRL 的生产方案(Étape 5: la recette de production avec TRL)

Comprendre le flux de l'eau des jouets, ci-dessous montre comment les utilisateurs réels peuvent rédiger un cycle.[TRL 库](https://huggingface.co/docs/trl)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `RewardTrainer`,étape 3 Utilisation de modèle de référence intégré KL 约束的 `PPOTrainer`Il y a une autre.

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

Je t'aide à faire trois choses.`adap_kl_ctrl=True`实现自适应 β 调度: observer KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半―― référence modèle selon la convention, ne peut être imprévu avec `policy`Les valeurs de production sont les mêmes que les stratégies,`AutoModelForCausalLMWithValueHead`J'ajouterai un échantillon de MLP, c'est le rapport de TRL.`policy/kl`et `value/loss`Pour quelle raison ?

## - Je suis en train de vous dire.

- **过度优化 / 奖励投机。**RM est incomplet,$\pi_\theta$Les résultats de l'étude ont été obtenus en raison de la forte incidence de la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction des chercheurs à la réaction à la réaction des chercheurs à la réaction à la réaction des chercheurs à la réaction à la réaction à la réaction de réaction des réaction des chercheurs à la réaction à la réaction à la réaction à la réaction de la réaction des réaction des réaction des chercheurs à la réaction à la réaction à la réaction des chercheurs à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction de l'action à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la$\beta$、 élargir la formation de RM DATA COVERVER­
- **长度投机（Length Hacking）。**L'utilisation d'une formation de réponse à l'aide de RM implique souvent une durée de récompense, des stratégies de récompense de récompense, ou une récompense de récompense de récompense de récompense de récompense de récompense de récompense.
- **RM 太小。**RM au moins besoin de la même taille que la stratégie.
- **KL 调参。**Les techniques de base sont l'utilisation de l'auto-adaptation, et chaque étape sera contrôlée par un objectif fixe.
- **偏好数据噪声。**Environ 30% des étiquettes humaines sont bruyantes ou discriminées.
- **离策略问题。**Après la première ronde, les données du PPO ont été retenues en fonction du taux de réduction de la surveillance de la section 8.

## 实际应用(Utilisez-le)

Le RLHF de 2026 est divisé en plusieurs niveaux:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

La RLHF est une méthode de base de l'année 2022-2024: la production de la ligne de production de l'eau est prioritaire en utilisant le DPO, et les mesures de sécurité sont essentielles pour utiliser le PPO.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-rlhf-architect.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Avec 500 pour l' entraînement des données de préférence synthétique .`code/main.py`Le modèle de récompense Bradley-Terry, qui est mesuré sur les données de 100 données publiées, doit dépasser 90%
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环──分别绘制更新过程中 RM 得分与参考模型 KL 的关系──
3. **困难。**Dans le même paramètre de données, la réalisation de la DPO (closure de la DPO) est comparable à la RLHF-PPO (flux d'eau) par rapport à la consommation et à la RM finale.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741): ouverture du thème RLHF
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)Le programme de l'équipe de communication
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325):pour être utilisé plus tôt pour le résumé de RLHF
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290):DPO,2026 années plus tard RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073)RLAIF et cycle de critique de soi
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862)Le thème de l'étude
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): production classe`RewardTrainer`et `PPOTrainer`◊ Lire le code source du train, comprendre comment s'adapter au KL et à la valeur de l'élément de sortie.
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), auteur Lambert、Castricato、von Werra、Havrilla:带图示讲解三阶段流水线的经典导读──
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl): pour les réserves;`examples/`提供 Llama、Mistral、Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf)Le principe de la récompense est essentiel à la réflexion.
