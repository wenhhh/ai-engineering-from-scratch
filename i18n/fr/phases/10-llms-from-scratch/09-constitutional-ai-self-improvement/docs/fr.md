# 宪法式 AI 与自我改进 (IA constitutionnelle et amélioration de soi)

> RLHF 需要人类参与──宪法式 AI(Constitutional AI,CAI) utilise le modèle lui-même pour remplacer la majeure partie de l'artificiel:写下原则,让模型依据原则批评自己的输出,再使用这些批评训练──DeepSeek-R1 en 2025:

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- 实现宪法式 AI 两阶段循环: auto-critique et modification, ré-comparation avec modification par rapport à la formation de préférence
- 推导 DeepSeek-R1 的组对策略优化(Group-Relative Policy Optimization,GRPO) objectif, par rapport à la fonction de valeur de la PPO
- Il est possible de faire des études de cas et de faire des études de cas.
- Juge l'auto-amélioration quand il est supérieur aux préférences humaines, quand il est détérioré en poursuite de la minorité

## 问题(Le problème)

Le programme de formation de l'Institut de formation en médecine de l'homme (CEDH) a été mis en place en décembre dernier par le Centre de formation en médecine de l'homme (CEDH), et a été mis en œuvre en décembre dernier par le Centre de formation en médecine de l'homme (CEDH).

Le thème de l'IA de la Constitution de 2022 pose une simple question: Comment le modèle peut-il se générer des préférences ? Donner à ce modèle un ensemble de principes écrits, c'est-à-dire la Constitution, le faire critiquer sa propre réponse, le critiquer devient un signal de formation.

2024 DeepSeek plus loin: tout résultat vérifiable de la tâche, comme des questions mathématiques de réponse connue, des tests à travers ou à l'échec du code, des jeux à gagner définitivement, peut être entièrement ignoré.

Les deux cycles sont les principaux programmes de 2026: le budget des préférences humaines de la RLHF, maintenant utilisé pour les petites étapes: la sélection de la Constitution et les règles de récompense.

## 概念(Le concept)

### 宪法式 AI 循环 (La boucle constitutionnelle de l'IA)

La ligne de transport d'eau sera divisée en deux phases en 2022.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**Pour chaque réponse, faire *le même modèle* selon les principes de la Constitution critiquer, réviser, utiliser modifier la réponse à la petite modification, données pour (prompte, révisé_réponse)

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答案,让模型判断哪个更符合宪法──使用偏好对训练奖励模型,再利用奖励运行PPO或DPO──与RLHF的关键区别是,偏好来自模型而不是人类──

```mermaid
graph TD
    subgraph SL["阶段 1：SL-CAI"]
        P1["有害提示词"] --> R1["初始回答\n（可能有害）"]
        R1 --> C1["模型批评\n依据原则"]
        C1 --> REV["模型修订\n回答"]
        REV --> SFT["进行 SFT：\n(prompt, revised)"]
    end

    subgraph RL["阶段 2：RLAIF"]
        P2["提示词"] --> S1["采样回答 A"]
        P2 --> S2["采样回答 B"]
        S1 --> J["模型评判\n依据宪法比较 A 与 B"]
        S2 --> J
        J --> RM["偏好数据集"]
        RM --> TRAIN["DPO / PPO 训练"]
    end

    SL --> RL

    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style REV fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style TRAIN fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Le droit de l'homme est un moyen de réglementation. Il existe 16 principes en anthropologie, puis il est répandu.

### 宪法实际起什么作用(Ce que fait réellement la Constitution)

La Constitution a modifié le code de données de la * données* à la * textes*.

Si les SFT ont une zone aveugle, par exemple, qui ne reconnaît pas les expressions manipulatives, les étapes critiques héritent également de la zone aveugle, la CAI ne peut donc pas amplifier le signal au-delà de la limite de capacité du modèle de base.

### 组相对策略优化 (GRPO: Optimisation des politiques relatives au groupe)

DeepSeek introduit GRPO en 2024 et le met en place en tant que principal composant de DeepSeek-R1 en 2025.

Rappelant le point 07 课 PPO 目标:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

Parmi eux `A`Il est avantageux, habituellement grâce à un réseau de valeur.`V(s)`, utilise la largeur de l'estimation des avantages, l'estimation généralisée des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, l'estimation des avantages, etc.

GRPO 丢弃价值函数──每个提示词采样一组 $G$个回答, habituellement $G=16$Ou 64: calculer les récompenses, recouvrement et intégration:

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是回答奖励对同组其他回答的标准分数(z-score) ⋅ 没有值函数,组本身就是基线──

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

Par rapport à la PPO, le taux de coupe est toujours en cours, le taux de coupe est toujours en cours, le modèle de critique est supprimé.

### Pourquoi le GRPO est important pour le raisonnement)

 Réflexion des tâches de récompense est souvent rare et secondaire: la réponse finale est à l'erreur. Dans ce type de récompense, la fonction de valeur de formation est un gaspillage, car avant la phase finale, presque tous les attentes des états sont les mêmes, il est difficile d'apprendre une estimation intermédiaire utile.

C'est la règle selon laquelle les récompenses peuvent être fournies sous la forme suivante:

- **数学**:sympy ou符号检查器判断最终答案是否匹配──
- **代码**:测试套件 jugement par ou défait
- **格式**: la réponse est de savoir si elle se trouve dans un étiquette XML spécifié.
- **多步证明**Leur expérience a été très appréciée.

DeepSeek-R1-Zero ne peut être utilisé que pour deux exercices de récompense:`<answer>`Il n'y a pas de préférence humaine, pas de commentaire.

### 过程奖励与结果奖励模型(Modèles de récompense du processus par rapport aux modèles de récompense du résultat)

Il faut aussi choisir le modèle de récompense finale, ou le modèle de récompense de processus, ou le modèle de récompense de processus.

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

Le consensus de 2024-2025 est que l'ORM plus GRPO est plus facile à développer que le PRM. Le PRM est plus efficace par échantillonnage, mais les étapes sont plus coûteuses et faciles à suivre.

### Autodévelopment: le multiplicateur de rétroaction)

Les deux cycles de la réflexion et de la révision des règles sont liés.

1. Depuis le début de la SFT.
2. Pour chaque proposition, il y a une grande quantité de réponses.
3. Préparation de la responsabilité de l'équipe de rédaction de la Constitution
4. Conserver le meilleur candidat, comme nouveau SFT données ou préférences à.
5. 微调, avec le modèle de réadaptation retour à l'étape 2

DeepSeek en R1-Zero  après avoir adopté cette méthode, appelée refuser des échantillons de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de dépistage de

危险在模式缩 (Mode collapse)  Auto-génération de données répartition总比训练语料狭──自蒸(Auto-destilation) 3-5 轮后, le modèle perd généralement la diversité 过度自信, et présente un type AI , tels que la répétition 套路化结构.

```mermaid
graph LR
    M0["SFT 模型 v0"] --> G["生成 G 个回答\n每个提示词"]
    G --> S["依据规则评分\n或依据宪法"]
    S --> F["过滤 / 排序"]
    F --> T["微调\n(SFT 或 GRPO)"]
    T --> M1["SFT 模型 v1"]
    M1 -.->|迭代| G

    H["人工数据\n（少量）"] --> T

    style M0 fill:#1a1a2e,stroke:#e94560,color:#fff
    style M1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### 各方法适用场景(Quand utiliser quoi)

- **纯 CAI**Les actions de la Constitution sont clairement définies, mais n'ont pas de résultats éclairçables.
- **GRPO + ORM**Les résultats de la recherche sont les suivants: mathématiques, codes, extraction structurée, etc.
- **自生成偏好对上的 DPO**Le programme de formation en matière de formation professionnelle est le plus souvent utilisé par les entreprises de formation professionnelle.
- **完整 RLHF**La loi est en train de se révéler un obstacle à la réalisation de nombreux objectifs.

2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

```figure
self-critique-loop
```

## 动手实现(Cachez-le)

代码使用纯Python + numpy 实现三项:宪法式 AI自我的批评循环、简单算术的规则奖励检查器、最小GRPO 训练器运行在第04课微型语言模型上──

### 步骤 1: Constitution

Une partie de la liste des principes.

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### 步骤 2: auto-critique et révision)

Le système de référencement est basé sur le langage de la langue de l'écriture.

```python
def critique(response: str, principle: str) -> dict:
    problems = []
    if len(response.split()) > 40 and "plainly" in principle:
        problems.append("answer buried in extra prose")
    if response.strip().lower().startswith(("i can't", "i cannot", "as an ai")):
        problems.append("unwarranted refusal")
    if response.count(",") > 4:
        problems.append("too much hedging")
    return {"principle": principle, "problems": problems}

def revise(response: str, critique_result: dict) -> str:
    if "answer buried" in " ".join(critique_result["problems"]):
        return response.split(".")[-2].strip() + "."
    if "unwarranted refusal" in " ".join(critique_result["problems"]):
        return "Here is the answer: " + response.split(":")[-1].strip()
    return response
```

修订函数是替代实现──使用真实大语言模型时,会是第二条提示词:根据批评,重写答案──

### 步骤 3: règles récompenses

Pour les tâches de vérification, le modèle de commentaires est entièrement remplacé.

```python
import re

def reward_math(prompt: str, response: str) -> float:
    try:
        expected = eval(prompt.replace("What is ", "").replace("?", "").strip())
    except Exception:
        return 0.0
    numbers = re.findall(r"-?\d+", response)
    if not numbers:
        return 0.0
    return 1.0 if int(numbers[-1]) == expected else 0.0

def reward_format(response: str) -> float:
    return 1.0 if re.search(r"<answer>.*</answer>", response) else 0.0
```

两条确定性规则, 无训练数据, 无人工标签, 组合奖励为`reward_math + 0.1 * reward_format`Il y a une réelle réelle réelle.

### 步骤 4:组相对优势(Étapes 4: Avantage par rapport au groupe)

给定同一提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

Si le groupe de récompenses est totalement le même, les avantages sont zéro, il n'y a pas de signal de gradience.

### 步骤 5: GRPO 更新(Étapes 5: Mise à jour du GRPO)

单个步骤,符号梯度──生产中会执行火自动求导(Autograd), ici directement montrer les règles actuelles──

```python
def grpo_step(policy_logprobs: np.ndarray, ref_logprobs: np.ndarray,
              advantages: np.ndarray, beta: float = 0.01, clip_eps: float = 0.2) -> dict:
    ratios = np.exp(policy_logprobs - ref_logprobs)
    unclipped = ratios * advantages
    clipped = np.clip(ratios, 1 - clip_eps, 1 + clip_eps) * advantages
    policy_loss = -np.minimum(unclipped, clipped).mean()
    kl = (ref_logprobs - policy_logprobs).mean()
    total_loss = policy_loss + beta * kl
    return {
        "policy_loss": float(policy_loss),
        "kl": float(kl),
        "total_loss": float(total_loss),
        "mean_ratio": float(ratios.mean()),
    }
```

C'est le PPO 剪替代目标, la seule différence est l'avantage du groupe par rapport au standard分数, et non la fonction de valeur.

### 步骤 6: une ronde de l'auto-amélioration

串联各部分:采样一组回答, selon les règles, évaluation par catégorie, calcul des avantages, rapport réel

```python
def self_improvement_round(prompts: list[str], policy_sampler, group_size: int = 8) -> dict:
    metrics = []
    for prompt in prompts:
        responses = [policy_sampler(prompt) for _ in range(group_size)]
        rewards = [reward_math(prompt, r) + 0.1 * reward_format(r) for r in responses]
        advantages = group_relative_advantage(rewards)
        best = responses[int(np.argmax(rewards))]
        metrics.append({
            "prompt": prompt,
            "mean_reward": float(np.mean(rewards)),
            "best_reward": float(np.max(rewards)),
            "std_reward": float(np.std(rewards)),
            "best_response": best,
            "advantages": advantages.tolist(),
        })
    return {"per_prompt": metrics,
            "overall_mean": float(np.mean([m["mean_reward"] for m in metrics]))}
```

## 实际应用(Utilisez-le)

运行  référencement`code/main.py`, de bout en bout exécuter deux cycles. La CAI 产出少量 (initial, révisé) pour les subventions; GRPO 产出算术题逐提示词奖励统计, démonstration de la façon dont le groupe par rapport aux avantages permet de faire progresser les prélèvements en fonction de valeur ou en étiquette artificielle.

Le nombre de récompenses ne doit pas être de poids. Lors de la mise en œuvre du modèle de formation réelle, la valeur moyenne des récompenses doit augmenter progressivement, la différence de niveau doit rester positive, si elle est réduite à un mode de détail, elle doit cesser, la croissance devrait être lente.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-self-improvement-auditor.md` Entrer dans le flux de données proposé, il oblige à vérifier les règles de récompense non compromises: réellement vérifiables, en relation avec le budget de KL, la diversité, les quotas de données artificielles.

## 练习(Les exercices)

1. Utilisez le modèle de discussion local à la mode pour modifier le pas 2 de la rédaction de l'article.

2. 加入第三条关于事实性的宪法原则──对首都、日期等要求事实断言的提示词运行流水线,统计修订消除了多少事实错误,又引入多少新错误──

3. En deuxième phase, les préférences de la CAI à la réalisation du DPO ont été exprimées.

4. À l'intention de l'OERG, la régularisation de l'entropie est nécessaire.`-alpha * entropy(policy)`,alpha=0.01, encourager le plus possible la prise de vue. Mesurer si elle peut s'améliorer en 5 rounds dans le mode de ralentissement.

5. Pour les deux étapes de calcul, le processus de construction est un processus de récompense.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 宪法式 AI（Constitutional AI） | “模型自己对齐” | 自我批评加 RLAIF 两阶段流水线，以模型依据书面宪法的自我判断替代大部分人类偏好标签 |
| 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF） | “没有人类的 RLHF” | 在模型自行生成的偏好上运行 PPO 或 DPO |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “无价值函数的 PPO” | 每提示词采样 G 回答，用组内奖励标准分数作优势 |
| 结果奖励模型（Outcome Reward Model，ORM） | “奖励答案” | 只对最终答案给一个标量奖励 |
| 过程奖励模型（Process Reward Model，PRM） | “每步奖励” | 对每个中间推理步骤奖励，常用步骤标注数据训练 |
| 规则奖励（Rule-based reward） | “确定性评分器” | 正则表达式、sympy、测试套件等验证器，无需学习模型就返回二元或数值分数 |
| 拒绝采样微调（Rejection sampling FT） | “保留赢家再训练” | 大量采样，筛出最高奖励回答，加入 SFT 数据并重训 |
| 模式坍缩（Mode collapse） | “模型不再多样” | 后训练策略集中于回答空间狭小区域，以组内奖励标准差下降衡量 |
| KL 预算（KL budget） | “能漂移多远” | 停训前，允许优化器累计的相对参考模型总 KL 散度 |
| R1 时刻（R1 moment） | “模型学会回溯” | DeepSeek 报告，仅结果奖励训练的策略在思维链（Chain-of-thought）中自发形成自检与回溯 |

## 延伸阅读(Profondir la lecture)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- Anthropic 原始 CAI 论文, contenant SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入 GRPO
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1-Zero, GRPO à grande échelle et récompense de règles
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- OpenAI PRM800K et les raisons du modèle de récompense du processus
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(Monte Carlo déploiements)
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)-- remettre en question le manque de fondements externes pour l'amélioration de soi
