# 直接偏好优化(DPO: Optimisation directe des préférences)

> 基于人类反的强化学习 (Renforcement Learning from Human Feedback,RLHF) efficace, mais il faut entraîner SFT、奖励和策略三个模型, traiter PPO instabilité, également doit ajuster KL 惩罚──直接偏好优化(Direct Preference Optimization,DPO)

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 07 课（RLHF）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- ¢ réaliser directement une formation en DPO sur des modèles de langue optimisés, sans avoir besoin d'un modèle de récompense indépendant
- 推导 DPO 损失函数, expliquer comment le modèle de récompense est exprimé par le biais de la stratégie
- Comparer la stabilité de formation du DPO et du RLHF, le coût de calcul et le nombre de modèles requis
- 调整 beta 参数, contrôler les stratégies d'entraînement déviant du niveau du modèle de référence

## 问题(Le problème)

Le modèle de récompense est un modèle de stratégie d'optimisation de la politique proximale, de l'optimisation de la politique proximale, de l'optimisation de la politique proximale, de l'optimisation de la politique proximale, de l'optimisation de la politique proximale, de l'optimisation de la politique proximale.

En fait, l'entraînement du PPO est instable. Les changements de taille peuvent entraîner une diffusion. Le modèle de récompense est simplement un agent imparfait des préférences humaines.

Cette complexité rend la plupart des modèles open source difficiles à utiliser bien après la publication de l'InstructGPT.

En mai 2023, Rafael Rafailov, Archit Sharma et d'autres de Stanford publient un article intitulé: "Le modèle de votre langue est en réalité un modèle de récompense".

DPO Place RLHF  simplifier en un seul contrôle de l'apprentissage étapes: un modèle ∙ un perte ∙ un cycle, sans besoin de renforcement de la chimique ∙ Zephyr-7B est l'un des premiers modèles de DPO à grande échelle, sur plusieurs bases de repère ou dépasse l'intégralité RLHF ∙ Méta Place DPO pour Llama 3 à l'état de l'eau, Anthropic également dans la recherche de l'état de l'état de référence DPO ∙

## 概念(Le concept)

### Le point de vue clé)

RLHF 优化:

```math
\text{maximize:} \quad \mathbb{E}[R(x, y)] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

Parmi eux $R$Il est un modèle de récompense,$\pi$C'est une stratégie.$\pi_{\text{ref}}$Il s'agit d'un modèle de référence.$\beta$C'est le nombre de K.L.

Le document DPO prouve que cet objectif a une meilleure solution de forme fermée (optimal solution)$R$, le meilleur stratège pour:

```math
\pi^*(y \mid x) = \pi_{\text{ref}}(y \mid x) \cdot \exp(R(x, y) / \beta) / Z(x)
```

Parmi eux $Z(x)$Il est possible de réorganiser:

```math
R(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

突破就在这里: récompense exprimée avec des stratégies et des modèles de référence, sans avoir besoin d'autres formations

Je suis en train de faire une petite histoire.

```math
\begin{aligned}
P(y_w > y_l \mid x) &= \mathop{\mathrm{sigmoid}}(R(x, y_w) - R(x, y_l)) \\
&= \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
\end{aligned}
```

Parce que les deux réponses sont toutes les mêmes.$x$Pour des conditions,$Z(x)$项抵消── la fonction restante ne dépend que de la stratégie et du modèle de référence sur la probabilité de réponse des nombres préférés et négatifs──

### La perte de la DPO

```math
L_{\text{DPO}} = -\log \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
```

逐项解释:

- **$y_w$**= 被偏好的获胜回答
- **$y_l$**= Réduction de la réponse
- **$x$**= 提示词
- **$\pi$**= Modèle actuel de l'entraînement
- **$\pi_{\text{ref}}$**= 参考模型,结的 SFT 检查点
- **$\beta$**=  Contrôle des paramètres de température de référence, généralement de 0,1 à 0,5

`log pi(y|x) / pi_ref(y|x)`Il s'agit d'un rapport de probabilité de logement.$y$Le taux de probabilité de distribution est plus élevé que le modèle de référence; pour le temps négatif, il est plus faible.

DPO perte de promotion du modèle d'amélioration de la probabilité de réponse préférentielle, de réduction de la valeur de la réponse refusée, de réduction du rapport de réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la valeur de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée, de réduction de la réponse refusée.

```mermaid
graph TD
    subgraph DPO["DPO 训练"]
        direction TB
        D["偏好数据集\n(prompt, winner, loser)"] --> P1["计算 log P(winner)\n在当前模型下"]
        D --> P2["计算 log P(loser)\n在当前模型下"]
        D --> R1["计算 log P(winner)\n在参考模型下"]
        D --> R2["计算 log P(loser)\n在参考模型下"]

        P1 --> RATIO_W["对数比（获胜回答）\nlog pi/pi_ref"]
        R1 --> RATIO_W
        P2 --> RATIO_L["对数比（落败回答）\nlog pi/pi_ref"]
        R2 --> RATIO_L

        RATIO_W --> DIFF["beta * (ratio_w - ratio_l)"]
        RATIO_L --> DIFF

        DIFF --> LOSS["-log sigmoid(diff)"]
        LOSS --> UPDATE["梯度更新\n作用于当前模型"]
    end

    subgraph Models["模型"]
        PI["当前模型（pi）\n每步更新"]
        REF["参考模型（pi_ref）\n冻结的 SFT 检查点"]
    end

    Models --> DPO

    style PI fill:#1a1a2e,stroke:#0f3460,color:#fff
    style REF fill:#1a1a2e,stroke:#0f3460,color:#fff
    style LOSS fill:#1a1a2e,stroke:#e94560,color:#fff
    style DIFF fill:#1a1a2e,stroke:#e94560,color:#fff
```

### Pourquoi le DPO est plus simple ?

| 方面 | RLHF（PPO） | DPO |
|--------|-----------|-----|
| 需训练模型数 | 3，SFT + 奖励 + 策略 | 1，仅策略 |
| 训练循环 | 3，SFT、奖励模型训练、PPO | 2，SFT、DPO |
| 超参数 | lr、KL 系数、裁剪比率、奖励模型 lr、三套轮数 | lr、beta、轮数 |
| 奖励模型 | 必需，独立训练 | 隐含在模型概率中 |
| 强化学习算法 | PPO，复杂且不稳定 | 监督学习，稳定 |
| GPU 内存 | PPO 期间驻留 3-4 个模型 | 2 个，当前与参考 |
| 训练稳定性 | 对超参数敏感 | 稳健，类似 SFT |

Le DPO doit être en stock de deux modèles: modèle actuel et référence. Le RLHF doit être en stock de trois ou quatre modèles: stratégie, référence, modèle de récompense, ainsi que des valeurs de fonction de base de la fonction de valeur.

### Quand le DPO bat le RLHF)

**小数据集。**Les données limitées à l'heure sont adaptées, générant des signaux fiables.

**算力有限。**Le DPO  calculer la quantité est environ 1/3 de la RLHF complète, car un cycle remplace les trois.

**快速迭代。**想试10个偏好数据集,看哪个效果最好?DPO, chaque expérience peut durer quelques heures,RLHF 则需要为每个数据集重训奖励模型.

### RLHF 何時优于 DPO (Quand le RLHF bat le DPO)

**大规模训练。**À l'échelle du GPT-4 ou de Claude, le modèle de récompense indépendante peut capturer des signaux de préférence plus petits, en tant que fonction de perte de l'apprentissage, adaptée aux critères de qualité complexes.

**复杂奖励信号。**Lorsque l'on est plus intéressé par l'utilité, l'incompétence, l'honnêteté, les multiples dimensions, le modèle de récompense peut apprendre à avoir plusieurs objectifs.

**迭代对齐。**Le RLHF peut être utilisé pour générer de nouvelles réponses, donner des avis à l'humanité, re-en ligne cycle de récompenses de formation.

### DPO 之外:KTO、ORPO、SimPO(Au-delà du DPO: KTO, ORPO, SimPO)

Le DPO a créé une série de méthodes simplifiées.

**卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO，2024）：**Même sans avoir à faire des données. Chaque réponse ne se limite qu'à une bonne ou une mauvaise comparaison.

**优势比偏好优化（Odds Ratio Preference Optimization，ORPO，2024）：**Dans un seul entraînement, les SFT et les DPO sont combinés.

**简单偏好优化（Simple Preference Optimization，SimPO，2024）：**完全除了参考模型──不计算对结参考对数概率比,而使用根据长度归化答案对数概率为隐式奖励──这样节省参考模型内存并简化训练,长度归化防止偏爱短答──

| 方法 | 年份 | 驻留模型数 | 需要成对数据？ | 需要参考模型？ | 训练循环 |
|--------|------|-----------------|-------------|-----------------|----------------|
| RLHF | 2022 | 3-4 | 是，用于奖励模型 | 是 | 3 |
| DPO | 2023 | 2 | 是 | 是 | 2 |
| KTO | 2024 | 2 | 否，非成对数据 | 是 | 2 |
| ORPO | 2024 | 1 | 是 | 否 | 1 |
| SimPO | 2024 | 1 | 是 | 否 | 1 |

 Tendance claire: chaque méthode doit éliminer une couche de complexité. RLHF doit éliminer les deux: modèle de récompense et PPO, DPO, KTO, SFT, SFT, SIMPO, SFT.

### Une réelle déploiement de la police

**Zephyr-7B，HuggingFace，2023 年 10 月：**Basé sur Mistral 7B, sur le modèle 200K d'UltraChat, SFT, reprise sur le modèle 60K d'UltraFeedback, la préférence pour le DPO est de 6,47, pour le modèle 7B le plus élevé à l'époque.

**Llama 3，Meta，2024 年 4 月：**Première RLHF 后使用 DPO──这说明二者可互补:RLHF faire une large préparation, DPO faire une définition de la mise en œuvre.

**Neural Magic / nm-chat，2024：**Dans plusieurs modèles open source, l'adoption de DPO a permis une amélioration continue de 5 à 15% par rapport à la base de ZKG.

```figure
dpo-loss
```

## 动手实现(Cachez-le)

### 步骤 1: préférence données

格式与 RLHF 相同,为 (prompte, préféré, rejeté) 三元组──DPO 直接使用,无中间奖励模型──

```python
import numpy as np
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "04-pre-training-mini-gpt", "code"))
from main import MiniGPT, LayerNorm, Embedding, TransformerBlock

PREFERENCE_DATA = [
    {
        "prompt": "What is the capital of France?",
        "preferred": "The capital of France is Paris.",
        "rejected": "France is a country in Europe. It has many cities. The capital is Paris. Paris is known for the Eiffel Tower.",
    },
    {
        "prompt": "Explain gravity in one sentence.",
        "preferred": "Gravity is the force that attracts objects with mass toward each other.",
        "rejected": "Gravity is something that makes things fall down when you drop them.",
    },
    {
        "prompt": "What is 15 times 7?",
        "preferred": "15 times 7 is 105.",
        "rejected": "Let me think about this. 15 times 7. Well, 10 times 7 is 70, and 5 times 7 is 35, so the answer might be around 105.",
    },
    {
        "prompt": "Name three programming languages.",
        "preferred": "Python, Rust, and TypeScript.",
        "rejected": "There are many programming languages. Some popular ones include various languages like Python and others.",
    },
    {
        "prompt": "What year did World War II end?",
        "preferred": "World War II ended in 1945.",
        "rejected": "World War II was a major global conflict. It involved many countries. The war ended in the mid-1940s, specifically in 1945.",
    },
    {
        "prompt": "Define machine learning.",
        "preferred": "Machine learning is a field where algorithms learn patterns from data to make predictions without being explicitly programmed.",
        "rejected": "Machine learning is a type of AI. AI stands for artificial intelligence. Machine learning uses data to learn.",
    },
]
```

### 步骤 2:序列对数概率(Étapes 2: Probabilité du log de la séquence)

DPO 损失需要给定提示词下答案的总对数概率──因此, il faut utiliser le modèle de fonctionnement sur la séquence de réponse complète, et le taux de probabilité des mots répondus dans chaque réponse.

```python
def tokenize_sequence(text, vocab_size=256):
    return [min(t, vocab_size - 1) for t in list(text.encode("utf-8"))]


def compute_sequence_log_prob(model, prompt_tokens, response_tokens, max_seq_len=128):
    full_sequence = prompt_tokens + response_tokens
    if len(full_sequence) > max_seq_len:
        full_sequence = full_sequence[:max_seq_len]

    if len(full_sequence) < 2:
        return 0.0

    input_ids = np.array(full_sequence[:-1]).reshape(1, -1)
    target_ids = np.array(full_sequence[1:])

    logits = model.forward(input_ids)
    logits = logits[0]

    max_logits = logits.max(axis=-1, keepdims=True)
    log_probs = logits - max_logits - np.log(
        np.exp(logits - max_logits).sum(axis=-1, keepdims=True)
    )

    prompt_len = len(prompt_tokens)
    response_start = max(0, prompt_len - 1)
    response_end = len(target_ids)

    if response_start >= response_end:
        return 0.0

    response_log_probs = log_probs[response_start:response_end, :]
    response_targets = target_ids[response_start:response_end]

    total_log_prob = 0.0
    for i, target in enumerate(response_targets):
        total_log_prob += response_log_probs[i, target]

    return total_log_prob
```

Cette fonction assume le calcul principal du DPO. Chaque préférence pour le fonctionnement est fourni: préférence de traitement de préférence de modèle actuel, refus de réponse, référence de traitement de préférence de modèle, refus de réponse.

### 步骤 3: DPO 损失(Étapes 3: La perte du DPO)

Uzdkode表达论文核心: une fonction, une perte, aucun modèle de récompense

```python
def sigmoid(x):
    return np.where(
        x >= 0,
        1.0 / (1.0 + np.exp(-x)),
        np.exp(x) / (1.0 + np.exp(x))
    )


def dpo_loss(policy_logprob_preferred, policy_logprob_rejected,
             ref_logprob_preferred, ref_logprob_rejected, beta=0.1):
    preferred_ratio = policy_logprob_preferred - ref_logprob_preferred
    rejected_ratio = policy_logprob_rejected - ref_logprob_rejected

    logit = beta * (preferred_ratio - rejected_ratio)

    loss = -np.log(sigmoid(logit) + 1e-8)

    preferred_reward = beta * preferred_ratio
    rejected_reward = beta * rejected_ratio

    return loss, {
        "preferred_ratio": float(preferred_ratio),
        "rejected_ratio": float(rejected_ratio),
        "logit": float(logit),
        "implicit_preferred_reward": float(preferred_reward),
        "implicit_rejected_reward": float(rejected_reward),
        "reward_margin": float(preferred_reward - rejected_reward),
    }
```

`preferred_ratio`- Je suis là.`rejected_ratio`Il est recommandé de faire une comparaison entre les probabilités de réponse et les probabilités de réponse.

`implicit_preferred_reward`- Je suis là.`implicit_rejected_reward`Les résultats de la formation sont les suivants:

### 步骤 4: cycle de formation du DPO

標準監督訓練循環, pas de PPO, pas de modèle de récompense, seulement de pré-orientation et de gradient update.

```python
def copy_model_weights(source, target):
    target.embedding.token_embed = source.embedding.token_embed.copy()
    target.embedding.pos_embed = source.embedding.pos_embed.copy()
    target.ln_f.gamma = source.ln_f.gamma.copy()
    target.ln_f.beta = source.ln_f.beta.copy()
    for s_block, t_block in zip(source.blocks, target.blocks):
        t_block.attn.W_q = s_block.attn.W_q.copy()
        t_block.attn.W_k = s_block.attn.W_k.copy()
        t_block.attn.W_v = s_block.attn.W_v.copy()
        t_block.attn.W_out = s_block.attn.W_out.copy()
        t_block.ffn.W1 = s_block.ffn.W1.copy()
        t_block.ffn.W2 = s_block.ffn.W2.copy()
        t_block.ffn.b1 = s_block.ffn.b1.copy()
        t_block.ffn.b2 = s_block.ffn.b2.copy()
        t_block.ln1.gamma = s_block.ln1.gamma.copy()
        t_block.ln1.beta = s_block.ln1.beta.copy()
        t_block.ln2.gamma = s_block.ln2.gamma.copy()
        t_block.ln2.beta = s_block.ln2.beta.copy()


def dpo_train(policy_model, reference_model, preference_data,
              num_epochs=5, lr=5e-6, beta=0.1, max_seq_len=128):
    print(f"DPO Training: {len(preference_data)} pairs, {num_epochs} epochs, "
          f"lr={lr}, beta={beta}")
    print()

    losses = []
    margins = []

    for epoch in range(num_epochs):
        epoch_loss = 0.0
        epoch_margin = 0.0
        num_examples = 0

        indices = np.random.permutation(len(preference_data))

        for idx in indices:
            pair = preference_data[idx]

            prompt_tokens = tokenize_sequence(pair["prompt"])
            preferred_tokens = tokenize_sequence(pair["preferred"])
            rejected_tokens = tokenize_sequence(pair["rejected"])

            pi_logprob_w = compute_sequence_log_prob(
                policy_model, prompt_tokens, preferred_tokens, max_seq_len
            )
            pi_logprob_l = compute_sequence_log_prob(
                policy_model, prompt_tokens, rejected_tokens, max_seq_len
            )
            ref_logprob_w = compute_sequence_log_prob(
                reference_model, prompt_tokens, preferred_tokens, max_seq_len
            )
            ref_logprob_l = compute_sequence_log_prob(
                reference_model, prompt_tokens, rejected_tokens, max_seq_len
            )

            loss, metrics = dpo_loss(
                pi_logprob_w, pi_logprob_l,
                ref_logprob_w, ref_logprob_l, beta
            )

            update_direction = 1.0 if metrics["logit"] < 0 else -0.1
            for block in policy_model.blocks:
                block.ffn.W1 += lr * update_direction * np.random.randn(*block.ffn.W1.shape) * 0.01
                block.ffn.W2 += lr * update_direction * np.random.randn(*block.ffn.W2.shape) * 0.01

            epoch_loss += loss
            epoch_margin += metrics["reward_margin"]
            num_examples += 1
            losses.append(float(loss))
            margins.append(metrics["reward_margin"])

        avg_loss = epoch_loss / max(num_examples, 1)
        avg_margin = epoch_margin / max(num_examples, 1)

        print(f"  Epoch {epoch + 1}/{num_epochs} | Loss: {avg_loss:.4f} | "
              f"Avg Margin: {avg_margin:.4f}")

    return policy_model, losses, margins
```

Par rapport à RLHF, le cycle est simple à faire. Chaque préférence pour calcul est de quatre probabilités de probabilité de nombre, deux modèles traitent deux réponses, en passant par DPO, perte de valeur, degré de calcul, stratégie de mise à jour.

### étape 5: Comparer DPO avec RLHF

∆ mesure des récompenses et des écarts de probabilité des nombres, par rapport au modèle RLHF de la classe 07 

```python
def evaluate_preference_accuracy(model, reference_model, preference_data, beta=0.1, max_seq_len=128):
    correct = 0
    total = 0

    for pair in preference_data:
        prompt_tokens = tokenize_sequence(pair["prompt"])
        preferred_tokens = tokenize_sequence(pair["preferred"])
        rejected_tokens = tokenize_sequence(pair["rejected"])

        pi_w = compute_sequence_log_prob(model, prompt_tokens, preferred_tokens, max_seq_len)
        pi_l = compute_sequence_log_prob(model, prompt_tokens, rejected_tokens, max_seq_len)
        ref_w = compute_sequence_log_prob(reference_model, prompt_tokens, preferred_tokens, max_seq_len)
        ref_l = compute_sequence_log_prob(reference_model, prompt_tokens, rejected_tokens, max_seq_len)

        preferred_reward = beta * (pi_w - ref_w)
        rejected_reward = beta * (pi_l - ref_l)

        if preferred_reward > rejected_reward:
            correct += 1
        total += 1

    return correct / max(total, 1)


def analyze_implicit_rewards(model, reference_model, preference_data, beta=0.1, max_seq_len=128):
    print("Implicit Reward Analysis:")
    print("-" * 65)
    print(f"  {'Prompt':<30} {'Pref Reward':>12} {'Rej Reward':>12} {'Margin':>10}")
    print("  " + "-" * 60)

    for pair in preference_data:
        prompt_tokens = tokenize_sequence(pair["prompt"])
        preferred_tokens = tokenize_sequence(pair["preferred"])
        rejected_tokens = tokenize_sequence(pair["rejected"])

        pi_w = compute_sequence_log_prob(model, prompt_tokens, preferred_tokens, max_seq_len)
        pi_l = compute_sequence_log_prob(model, prompt_tokens, rejected_tokens, max_seq_len)
        ref_w = compute_sequence_log_prob(reference_model, prompt_tokens, preferred_tokens, max_seq_len)
        ref_l = compute_sequence_log_prob(reference_model, prompt_tokens, rejected_tokens, max_seq_len)

        pref_reward = beta * (pi_w - ref_w)
        rej_reward = beta * (pi_l - ref_l)
        margin = pref_reward - rej_reward

        truncated = pair["prompt"][:28] + ".." if len(pair["prompt"]) > 30 else pair["prompt"]
        print(f"  {truncated:<30} {pref_reward:>12.4f} {rej_reward:>12.4f} {margin:>10.4f}")

    print()
```

### 步骤 6: Analyse de la sensibilité bêta

Le beta de DPO est équivalent au KL du RLHF, contrôlant le degré de déviation de référence.

```python
def beta_sensitivity_analysis(sft_model, preference_data, betas, max_seq_len=128):
    print("Beta Sensitivity Analysis")
    print("-" * 60)
    print(f"  {'Beta':>8} {'Final Loss':>12} {'Final Margin':>14} {'Accuracy':>10}")
    print("  " + "-" * 55)

    results = []

    for beta in betas:
        policy = MiniGPT(
            vocab_size=256, embed_dim=128, num_heads=4,
            num_layers=4, max_seq_len=max_seq_len, ff_dim=512
        )
        reference = MiniGPT(
            vocab_size=256, embed_dim=128, num_heads=4,
            num_layers=4, max_seq_len=max_seq_len, ff_dim=512
        )
        copy_model_weights(sft_model, policy)
        copy_model_weights(sft_model, reference)

        policy, losses, margins_list = dpo_train(
            policy, reference, preference_data,
            num_epochs=3, lr=5e-6, beta=beta, max_seq_len=max_seq_len
        )

        accuracy = evaluate_preference_accuracy(
            policy, reference, preference_data, beta, max_seq_len
        )

        final_loss = losses[-1] if losses else 0
        final_margin = margins_list[-1] if margins_list else 0

        print(f"  {beta:>8.3f} {final_loss:>12.4f} {final_margin:>14.4f} {accuracy:>10.1%}")
        results.append({
            "beta": beta,
            "final_loss": final_loss,
            "final_margin": final_margin,
            "accuracy": accuracy,
        })

        print()

    return results
```

La petite bêta, comme 0.01, permet la liberté de déviation, apprendre rapidement mais avec un risque de déclin.

## 实际应用(Utilisez-le)

### 完整 DPO 流水线演示(Demo du pipeline du DPO complet)

```python
if __name__ == "__main__":
    np.random.seed(42)

    print("=" * 70)
    print("DPO: DIRECT PREFERENCE OPTIMIZATION")
    print("=" * 70)
    print()

    print("STEP 1: Initialize SFT Model (from Lesson 06)")
    print("-" * 50)
    sft_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    print(f"  Parameters: {sft_model.count_parameters():,}")
    print()

    print("STEP 2: DPO Training")
    print("-" * 50)

    policy_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    reference_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    copy_model_weights(sft_model, policy_model)
    copy_model_weights(sft_model, reference_model)

    policy_model, losses, margins = dpo_train(
        policy_model, reference_model, PREFERENCE_DATA,
        num_epochs=5, lr=5e-6, beta=0.1
    )
    print()

    print("=" * 70)
    print("STEP 3: Evaluate")
    print("=" * 70)
    print()

    pre_accuracy = evaluate_preference_accuracy(
        sft_model, reference_model, PREFERENCE_DATA, beta=0.1
    )
    post_accuracy = evaluate_preference_accuracy(
        policy_model, reference_model, PREFERENCE_DATA, beta=0.1
    )

    print(f"  Preference accuracy (pre-DPO):  {pre_accuracy:.1%}")
    print(f"  Preference accuracy (post-DPO): {post_accuracy:.1%}")
    print()

    analyze_implicit_rewards(policy_model, reference_model, PREFERENCE_DATA, beta=0.1)

    print("=" * 70)
    print("STEP 4: Training Dynamics")
    print("=" * 70)
    print()

    if losses:
        print("  Loss curve:")
        window = max(1, len(losses) // 5)
        for i in range(0, len(losses), window):
            chunk = losses[i:i + window]
            avg = sum(chunk) / len(chunk)
            print(f"    Steps {i:3d}-{i + len(chunk) - 1:3d}: loss = {avg:.4f}")
        print()

    if margins:
        print("  Reward margin curve:")
        window = max(1, len(margins) // 5)
        for i in range(0, len(margins), window):
            chunk = margins[i:i + window]
            avg = sum(chunk) / len(chunk)
            print(f"    Steps {i:3d}-{i + len(chunk) - 1:3d}: margin = {avg:.4f}")
        print()

    print("=" * 70)
    print("STEP 5: Beta Sensitivity")
    print("=" * 70)
    print()

    beta_results = beta_sensitivity_analysis(
        sft_model, PREFERENCE_DATA, betas=[0.01, 0.1, 0.3, 1.0]
    )

    print("=" * 70)
    print("DPO vs RLHF COMPARISON")
    print("=" * 70)
    print()
    print("  DPO advantages:")
    print("    - 1 training loop (vs 3 for RLHF)")
    print("    - 2 models in memory (vs 3-4 for RLHF)")
    print("    - Supervised learning (vs RL, more stable)")
    print("    - No reward model to train or maintain")
    print()
    print("  RLHF advantages:")
    print("    - Separate reward model captures complex preferences")
    print("    - Online learning: generate, rate, retrain")
    print("    - Better for multi-objective alignment")
    print("    - Proven at largest scales (GPT-4, Claude)")
    print()
    print("  Practical guidance:")
    print("    - Start with DPO. It's simpler and often sufficient.")
    print("    - Switch to RLHF if DPO plateaus on your eval metrics.")
    print("    - Many production systems use both: RLHF first, DPO to refine.")
```

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-alignment-method-selector.md`, aider à choisir SFT, RLHF, DPO, KTO, ORPO, SimPO, etc.

## 练习(Les exercices)

1.  réaliser KTO── il n'a pas besoin de se fixer sur les données, il répondra seulement à la marque  bon ou  mauvais── bonne réponse à la perte `-log(sigmoid(beta * log_ratio))`, mauvais réponse pour `-log(1 - sigmoid(beta * log_ratio))`, et le taux de perte de réponse négative est généralement multiplié par 1,5 fois par le taux de perte négative.

2. 实现长度归归化 DPO──将原始总对数概率除以回答词元数:`normalized_logprob = total_logprob / num_tokens`Les résultats obtenus par les chercheurs ont été évalués en termes de résultats de recherche et de résultats de recherche.

3. 构建ORPO 风格组合损失──加入偏好回答的标准在DPO 损失上:`L = L_sft(preferred) + alpha * L_dpo` essayer alpha 为 0.1、0.5、1.0── modèle doit être adopté par les SFT 项 suivant les instructions, par le biais de DPO 项偏好更好回答,无需独立 SFT 阶段──

4. 实现代 DPO──先训练3轮,再用训练后模型生成新答案,与原始偏好回答组成新偏好对,再运行 DPO──执行两轮这种自博(Self-play),比较第一、第二轮偏好准确率,判断代细化是否有帮助──

5. Pour les modèles de référence différents, il est préférable de noter que les modèles de stratégie sont les plus efficaces pour les modèles de référence.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 直接偏好优化（Direct Preference Optimization，DPO） | “不带强化学习的 RLHF” | 直接在偏好对上优化语言模型的监督学习算法，绕过奖励模型和 PPO |
| 隐式奖励（Implicit reward） | “奖励就在模型中” | 奖励函数由策略与参考模型的对数概率比确定，无需独立奖励模型 |
| Beta（DPO） | “温度” | 控制策略偏离参考的程度，小 beta 允许大偏离，大 beta 保持接近 |
| 对数概率比（Log-probability ratio） | “模型变了多少” | $\log \pi(y \mid x) - \log \pi_{\text{ref}}(y \mid x)$，为正表示当前模型分配概率更高 |
| 参考模型（Reference model） | “冻结的检查点” | 权重不变的 SFT 副本，用作概率比计算的参照 |
| 卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO） | “无需成对数据的 DPO” | 使用非成对“好”“坏”标签，而不要求偏好对 |
| 优势比偏好优化（Odds Ratio Preference Optimization，ORPO） | “一步对齐” | 向 SFT 损失加入偏好项，将 SFT 和对齐合为一个训练循环 |
| 简单偏好优化（Simple Preference Optimization，SimPO） | “无需参考” | 使用长度归一化平均对数概率作为隐式奖励，去掉参考模型 |
| 对齐税（Alignment tax） | “让模型安全的成本” | 从基础模型到对齐模型额外需要的计算、数据、复杂性，DPO 显著降低它 |

## 延伸阅读(Profondir la lecture)

- [Rafailov 等，2023：《直接偏好优化：你的语言模型其实就是奖励模型》](https://arxiv.org/abs/2305.18290)-- va se préparer à la simplification de la RLHF en surveillance de l' apprentissage du DPO 论文
- [Tunstall 等，2023：《Zephyr：语言模型对齐的直接蒸馏》](https://arxiv.org/abs/2310.16944)- Zephyr-7B dans le DPO, dans le RLHF
- [Ethayarajh 等，2024：《KTO：将模型对齐视为前景理论优化》](https://arxiv.org/abs/2402.01306)--                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- [Hong 等，2024：《ORPO：无需参考模型的一体化偏好优化》](https://arxiv.org/abs/2403.07691)-- unité de coordination entre les FTS et les ZZ
- [Meng 等，2024：《SimPO：使用无参考奖励的简单偏好优化》](https://arxiv.org/abs/2405.14734)-- 完全除参考模型
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta 结合 RLHF et DPO de la ligne de contrôle des eaux
