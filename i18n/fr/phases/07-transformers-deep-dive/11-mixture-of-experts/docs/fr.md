# 混合专家(Mixure d'experts, ministère de l'Économie)

> 密 70B Transformer pour chaque mot activé tous les paramètres;671B MoE Pour chaque mot activé seulement 37B, il a gagné sur les différents tests de base.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Le problème)

密 密 推理浮点运算量等于参数乘以 2 ((前向传播) ∼扩大密模型,每个词元都必须支付全部成本──到2024年,前沿模型撞上计算墙:要显然变聪明,每个词元 FLOPs就必须指数增长──

混合专家打破这个关联──将每个FFN 替换为 $E$个独立专家,加一个为每词元选择 $k$个专家的路由器──总参数 = $E \times \text{FFN size}$, chaque mot est activé = $k \times \text{FFN size}$◊2026 année de configuration typique$E=256$- Je suis là.$k=8$◊ stockage avec$E$扩展,计算随 $k$- Je suis en train de me lancer.

Le modèle de 2026 année est presque entièrement MoE:DeepSeek-V3(total 671B / 激活 37B) ✓ Mixtraux 8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss。Analyse artificielle 独立排行榜前 10 名开源模型全部是 MoE。

## 概念(Le concept)

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换 FFN(Le swap FFN)

密 Transformateur 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

MoE 模块:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

Chaque spécialiste est un FFN indépendant, généralement pour SwiGLU.`k`个专家, obtenir sa sortie de la mixture contrôlée

### 负载均衡问题 (le problème de l'équilibre de la charge)

Si le routeur envoie 90% des mots dans les spécialistes 3, les autres spécialistes seront affamés.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**(Switch Transformer、Mixtral) ∼ Ajouter à la proportion de la pénalisation avec les taux d'utilisation des spécialistes ∼ Effectif, mais ajouter un superparamètre et un signal de deuxième degré ∼
2. **专家容量与词元丢弃（Expert capacity + token dropping）**(Mécanisme de démarrage) ◊ chaque spécialiste le plus traité $C \times N/E$Les étoiles sont en train de se détériorer.
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**(DeepSeek-V3)── augmenter les déviations des spécialistes, changer les routeurs, choisir── déviation des entraînements, ne pas punir, c'est une grande percée de l'année 2024──

La pratique de DeepSeek-V3 est la suivante: après chaque étape de formation, le taux d'utilisation de chaque expert est élevé ou faible, il sera ajusté.`±γ` choisir usage `scores + bias`Les taux de chômage sont encore très élevés.`scores`                                                                                                                                                                                                                                                              

### 共享专家(Experts partagés)

DeepSeek-V2/V3 divisera également les spécialistes en deux catégories: * partage* et * parcours*. Chaque mot passe par tous les spécialistes partageant les connaissances, parcours parcours parcours.

### 细粒度专家(experts en grains fins)

Dans le classement, chaque spécialiste est équipé d'un FFN complet.`E`- Je suis un peu plus jeune.`k`Je suis un peu plus jeune que toi.

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE)$E$较大(256+),$k$C'est aussi le même nombre de composants, mais le nombre de composants augmente plus vite, chaque mot est composé.$\binom{256}{8} \approx 400$Des milliards de milliards de dollars de plus.

### 成本概况(Le profil des coûts)

Chaque niveau:

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

DeepSeek-V3 a survécu à la quasi-totalité des tests de base de l'explosion de Llama 3 70B, en même temps.**每词元实际激活 FLOPs 更少**◊ Les paramètres plus signifient plus de connaissances, activation de FLOPs ◊ Les paramètres plus signifient plus pour chaque mot.

### Le capteur: mémoire)

Peu importe quelles sont les activations des spécialistes, tous les spécialistes sont en GPU.

```figure
expert-routing
```

## 动手实现(Cachez-le)

参见 `code/main.py` à l'aide de normes de construction de la LEM, comprenant:

- `n_experts=8`个类 SwiGLU 专家(pour démonstration, chaque couche seulement de couche de ligne)
- - le top-k=2
- douxmax 归一化门控权重
-  par chaque spécialiste de la mise en place de l'équilibre sans aide

`code/main.rs`est une version Rust 移植 de la même fonction et de l'expression, uniquement en utilisant la base de données standard.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步:路由器(Étapes 1: le routeur)

```python
def route(hidden, W_router, top_k, bias):
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(len(W_router))]
    biased = [s + b for s, b in zip(scores, bias)]
    top_idx = sorted(range(len(biased)), key=lambda i: -biased[i])[:top_k]
    # softmax over ORIGINAL scores of the chosen experts
    chosen = [scores[i] for i in top_idx]
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]
    return top_idx, gates
```

偏置影响选择,不影响门控制权重―― voilà la technique de DeepSeek-V3:

### 第 2 步: faire 100 个词元通过路由器( Étape 2: exécuter 100 jetons à travers le routeur)

Suivre les taux d'activation des spécialistes. Pas de taux de décalage, taux de décalage; rejoindre le cycle de décalage après le cycle de décalage.`-γ`, utilisation insuffisante pour les spécialistes`+γ`), nombre de générations de taux d'utilisation

### 第 3 步: Comparer les paramètres

印印 MoE 配置的密等效应参数──仿 DeepSeek-V3:256 个路由专家、1 个共享专家、8 个激活专家,d_model=7168──总参数惊人,激活数是密 Llama 3 70B 的七分之一──

## 实际应用(Utilisez-le)

Couper le visage

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

En 2026 ans de production, vLLM Orig生支持MoE 路由,SGLang 提供最快的专家并行路径──两者均自动处理顶级选择与专家并行──

**何时选择 MoE：**
- L'objectif est d'obtenir une qualité de première ligne avec un coût de calcul inférieur à la valeur par mot.
- Il y a suffisamment de ressources et d'infrastructures de travail.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档)

**何时不选 MoE：**
- 边缘部署:不管激活多少FLOP, devra payer tout le coût de stockage。
- 延迟关键的单用户服务:专家路由增加开销──
- 小模型(<7B):Le MoE est un modèle de qualité qui ne se développe que dans les 6B environ.

## 交付成果(Envoyez-le)

参见 `outputs/skill-moe-configurator.md` Cette compétence en fonction du budget paramétrique, du train de parole et de l'objectif de déploiement, pour le nouveau MoE  sélectionner E、k 和 partage des spécialités

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, observez comment le taux d'utilisation des experts est équilibré en 50 fois par génération.
2. **中等。**Utiliser des routeurs basés sur le hash pour remplacer les routeurs de formation (( détermination, sans besoin de formation) ◊ Comparer qualité et équilibre ◊ pourquoi les routeurs de formation sont-ils meilleurs ?
3. **困难。**实现组对策略优化 (Group Relative Policy Optimization, GRPO)式轨迹匹配路由(DeepSeek-V3.2 技巧): enregistrer les recommandations des experts activés, étape de calcul, étape de force utilisée du même chemin.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 专家（Expert） | “许多 FFN 之一” | 独立前馈网络，其参数专用于 FFN 计算的稀疏部分。 |
| 路由器（Router） | “门控” | 为每词元对各专家打分的小型线性层，再做 top-k 选择。 |
| Top-k 路由（Top-k routing） | “每词元 k 个激活专家” | 每词元的 FFN 计算恰好经过 k 个专家，按门控加权。 |
| 辅助损失（Auxiliary loss） | “负载均衡惩罚” | 惩罚专家使用率倾斜的额外损失项。 |
| 无辅助损失（Auxiliary-loss-free） | “DeepSeek-V3 的技巧” | 只在路由器选择上使用每专家偏置实现均衡，不增加梯度。 |
| 共享专家（Shared expert） | “始终启用” | 所有词元都经过的额外专家，用于捕捉共同知识。 |
| 专家并行（Expert parallelism） | “按专家分片” | 将不同专家分布到不同 GPU，经网络路由词元。 |
| 稀疏性（Sparsity） | “激活参数小于总参数” | 比值 $k \times \text{expert size} / (E \times \text{expert size})$；DeepSeek-V3 为 37/671 ≈ 5.5%。 |

## 延伸阅读(Profondir la lecture)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538)Le concept de l'éducation
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961)Le mot "Switch" est un mot qui signifie "Switch".
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088):Mixtral 8×7B
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437)Le nombre de mots et de mots utilisés dans le système de prédiction de plusieurs tokens est de 0,9%.
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664)Le thème de l'équilibre:
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066): Le détail de l'utilisation du routeur et le partage des spécialistes
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596): original共享专家论文──
