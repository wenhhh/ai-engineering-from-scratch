# 从零构建 Transformer:综合实践(Construire un Transformer à partir de zéro  La pierre de fond)

> Il y a trois classes, un modèle, pas de chemin.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 01 至 13，不要跳过。
**Time:** ~120 分钟

## 问题(Le problème)

Vous avez lu tous les articles, réalisé l'attention, la décomposition, le codage de position, le codage et le décodage des modules, BERT et GPT perte, MoE, KV 缓存.

综合实践(Capstone): sur une tâche de construction de langage à niveau caractères, entraînez de bout en bout un petit transformateur à simple décodeur Shashby, générez de nouveaux langages Shashby, le modèle est assez petit, le notebook est insuffisant 10 minutes pour être entraîné; réaliser assez correct, utiliser un plus grand ensemble de données et prolonger l'entraînement pour obtenir un véritable modèle de langage。

C'est le programme de nanoGPT── il n'est pas original: le programme de nanoGPT de Karpathie 2023 est réalisé au moins une fois par élève.

## 概念(Le concept)

![从零构建 Transformer 的模块图](../assets/capstone.svg)

带注释的架构如下:

```
输入词元 (B, N)
   │
   ▼
词元嵌入 + 位置嵌入                     ◀── 第 04 课（RoPE 可选）
   │
   ▼
┌──── 模块 × L ────────────────────┐
│  RMSNorm                          │  ◀── 第 05 课
│  MultiHeadAttention（因果）        │  ◀── 第 03 + 07 课（因果掩码）
│  残差连接                         │
│  RMSNorm                          │
│  SwiGLU FFN                       │  ◀── 第 05 课
│  残差连接                         │
└────────────────────────────────── ┘
   │
   ▼
最终 RMSNorm
   │
   ▼
lm_head（与词元嵌入绑定）
   │
   ▼
逻辑值 (B, N, V)
   │
   ▼
错位一个词元的交叉熵                  ◀── 第 07 课
```

### 交付内容(Ce que nous expédions)

- `GPTConfig`Il y a aussi des "super-paramètres".
- `MultiHeadAttention`: effet, traitement en masse, option Flash 式路径, c'est-à-dire PyTorch `scaled_dot_product_attention`Il y a une autre.
- `SwiGLUFFN`Le réseau moderne
- `Block`Les résultats de la recherche ont été obtenus en 1er janvier.
- `GPT`Il est également possible de créer des modèles de données.
- 带 AdamW、余弦学习率和梯度剪裁的训练循环──
- Utilisé dans les textes de Shakespeare.

### Il y a des choses que nous ne pouvons pas envoyer.

- RoPE: 第04 课已概念性实现──这里为简单起见使用可学习位置嵌入,练习要求转换 into RoPE──
- Chaque étape de la production est orientée vers l'attention complète, plus lentement mais plus simple.
- Attention Flash: PyTorch 2.0+ dans le mode de mise en ligne`F.scaled_dot_product_attention`Il y a une autre.
- MoE: chaque module un FFN。第 11 课已介绍 MoE。

### 目标指标(Mètriques cibles)

Mac M2 笔记本上,4 层、4 头、d_model=128 de GPT `tinyshakespeare.txt`上训练 2000 步:

- L'entraînement perd environ 6 minutes de l'accident à l'accueil à l'accueil à l'accueil à l'accueil à l'accueil à l'accueil à l'accueil à l'accueil.
- 采样输出具有莎士比亚风格:出现古语、换行及 "ROMEO:" 这样专名──
- L'équipe de formation a été chargée de réaliser des travaux de formation et de formation.

```figure
n5-block-stack
```

## 动手实现(Cachez-le)

本课使用 PyTorch,安装 `torch`Il y a aussi la version de la CPU.`code/main.py`❖ Le scénario:

- 缺少 `tinyshakespeare.txt`时下载,或读取本地副本──
- 字节级字符分词器──
- 按 90/10 划分训练/验证集──
- Cycle d'entraînement de transformation de type automatique bf16 sur le matériel supporté
- La formation est terminée.

### 第 1 步: données

```python
text = open("tinyshakespeare.txt").read()
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
itos = {i: c for c, i in stoi.items()}
encode = lambda s: [stoi[c] for c in s]
decode = lambda xs: "".join(itos[x] for x in xs)
```

65 个不同字符,词表很小,vocable_size 可用 4 字节表示──不用 BPE,也没有分词器复杂问题──

### 第 2 步:模型(Étapes 2: modèle)

参见 `code/main.py`◊ Modules directement adoptés ◊ 5 课标结构:前置归一化、RMSNorm、SwiGLU、因果 MHA──4/4/128 配置参数约800K──

### 第 3 步: cycle de formation

随机取一批长度 256 的词元窗口,前向传播、错位一个词元的交叉、反向传播、AdamW 更新、记录日志,再重复──

```python
for step in range(max_steps):
    x, y = get_batch("train")
    logits = model(x)
    loss = F.cross_entropy(logits.view(-1, vocab_size), y.view(-1))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
    opt.zero_grad()
```

### 第 4 步:采样(Étapes 4: échantillon)

给定提示词,反复前向传播, de haut en haut 逻辑值分布采样,追加并继续──500 个词元后停止──

### 第 5 步:阅读输出(Étapes 5: lire la sortie)

2 000 étapes:

```
ROMEO:
Away and mild will not thy friend, that thou shalt wit:
The chief that well shame and hath been his friends,
...
```

Ce n'est pas Shakespeare lui-même, mais il a une forme de Shakespeare.

## 实际应用(Utilisez-le)

Cette pratique globale est une structure de référence.

1. **替换分词器。**Utiliser BPE, par exemple `tiktoken.get_encoding("cl100k_base")`◊ la capacité du modèle doit également être augmentée.
2. **用更大语料训练。**Utilisation `OpenWebText`Ou le visage embrassant`fineweb-edu`◊125M 参数 GPT 在单张 A100 上训练 10B 词元约需24小时──
3. **添加 RoPE、KV 缓存与 Flash Attention。**Suivre les exercices individuels

Le dernier moyen de générer le courant de 125M en anglais est le GPT. Ce n'est pas un modèle avant-coureur, mais le même code, juste plus grand, c'est la façon dont le Karpathy, l'EleutherAI et l'Institut Allen entraînent et étudient les points de contrôle en 2026.

## 交付成果(Envoyez-le)

参见 `outputs/skill-transformer-review.md` Cette compétence en fonction de la précision de la réalisation du transformateur 

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, la perte de la vérification est inférieure à 2,0`max_steps`De 2000 à 5000, les pertes de vérification continuent-elles à s'améliorer ?
2. **中等。**Utilisez le RoPE pour remplacer les emplacements d'apprentissage.`MultiHeadAttention`En effet, les coûts de production de la production de produits de base sont à la fois élevés et élevés.
3. **中等。**Dans le cycle de réalisation de KV 缓存── séparément avec et sans cache générer 500 词元, le temps réel de calcul devrait être amélioré 520 倍──
4. **困难。**Pour le modèle ajouter un deuxième titre, pré测下下个词元, c'est-à-dire plusieurs mots pré测 de DeepSeek-V3 Multi-Token Prediction, MTP) 联合训练, est-ce que cela peut aider ?
5. **困难。**Remplacer chaque module de FFN par 4 MOE spécialisés, en utilisant des routeurs et des routeurs top-2 ⋅ en observant les changements de perte de l'effet de levier sous le même paramètre d'activation.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| nanoGPT | “Karpathy 的教程仓库” | 约 300 行的极简仅解码器 Transformer 训练代码，是典型参考实现。 |
| tinyshakespeare | “标准玩具语料” | 约 1.1 MB 文本，2015 年以来字符语言模型教程都使用它。 |
| 绑定嵌入（Tied embeddings） | “共享输入/输出矩阵” | 语言模型头权重等于词元嵌入矩阵的转置，节省参数、改善质量。 |
| bf16 自动类型转换（bf16 autocast） | “训练精度技巧” | 前向/反向用 bf16，优化器状态保留 fp32；2021 年以来的标准。 |
| 梯度裁剪（Gradient clipping） | “阻止尖峰” | 将全局梯度范数上限设为 1.0，防止训练爆炸。 |
| 余弦学习率调度（Cosine LR schedule） | “2020 年后的默认方案” | 学习率先线性预热，再按余弦衰减到峰值的 10%。 |
| 模型 FLOPs 利用率（Model FLOP Utilization，MFU） | “模型计算利用率” | 实际 FLOPs / 理论峰值；2026 年稠密 40%、MoE 30% 已很出色。 |
| 验证损失（Val loss） | “留出集损失” | 模型未见数据上的交叉熵，用来检测过拟合。 |

## 延伸阅读(Profondir la lecture)

- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/)Le récit de la première édition de la série
