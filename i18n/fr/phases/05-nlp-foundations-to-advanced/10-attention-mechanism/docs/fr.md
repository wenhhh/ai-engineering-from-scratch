# Attention mécanisme (l'évolution)

> Le décodeur ne s'est plus concentré sur le résumé de la conjecture, mais a plutôt regardé l'ensemble du processus de source.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 09（序列到序列模型，Sequence-to-Sequence Models）
**Time:** ~45 分钟

## 问题(Le problème)

Le GRU codeur                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

Bahdanau、Cho 和 Bengio a proposé en 2014 une modification du système de calcul du code: ne pas seulement donner à l'éditeur l'état du codeur final, mais conserver l'état de chaque codeur.`i` Cette augmentation de la moyenne est sur la base, chaque étape de la résolution sera modifiée 

La transformation de l'image est une transformation de la conception de l'image de l'image de l'image.

## 概念(Le concept)

![Bahdanau 注意力：解码器查询全部编码器状态](../assets/attention.svg)

Dans chaque étape`t`- Le numéro de la liste:

1. 将前一解码器 État caché `s_{t-1}`Avec le temps**查询（Query）**Il y a une autre.
2. Le mettre dans un état caché avec chaque codeur.`h_1, ..., h_T`评分, chaque position de l'éditeur obtient un échantillon.
3. Pour le nombre de fractions, faire le softmax, obtenir le total et pour 1 de l'attention.`α_{t,1}, ..., α_{t,T}`Il y a une autre.
4.  上下文向量 `c_t = Σ α_{t,i} * h_i`, c'est-à-dire la moyenne de puissance accrue de l'état du codeur.
5. 解码器接收 `c_t`和前一输出词元,生成下一个词元──

Le temps de réaction est plus élevé que le temps de réaction.

## 张量形状: tout le monde va sur le pot

La première fois que je me suis trompée, je vous en prie, faites attention.

| 对象 | 形状 | 说明 |
|-------|-------|-------|
| 编码器隐藏状态 `H` | `(T_enc, d_h)` | 若为 BiLSTM，`d_h = 2 * d_hidden` |
| 解码器隐藏状态 `s_{t-1}` | `(d_s,)` | 一个向量 |
| 注意力分数 `e_{t,i}` | 标量 | 每个编码器位置一个 |
| 注意力权重 `α_{t,i}` | 标量 | 对全部 `i` 做 softmax 后得到 |
| 上下文向量 `c_t` | `(d_h,)` | 与编码器状态形状相同 |

**Bahdanau 加性评分（Additive score）。** `e_{t,i} = v_α^T * tanh(W_a * s_{t-1} + U_a * h_i)`Il y a une autre.

- `s_{t-1}`La forme est `(d_s,)`- Je suis désolé .`h_i`La forme est `(d_h,)`Il y a une autre.
- `W_a`La forme est `(d_attn, d_s)`- Je suis désolé .`U_a`La forme est `(d_attn, d_h)`Il y a une autre.
- Leur forme est de`(d_attn,)`Il y a une autre.
- `v_α`La forme est `(d_attn,)`, avec `v_α`Faire une réduction de la taille.**这就是 `v_α` 的作用。**Il n'est pas mystérieux, il suffit de projeter l'attention, la dimension et la quantité de l'objet.

**Luong 乘性评分（Multiplicative score）。**Il y a trois variantes:

- `dot`- Le numéro de la liste:`e_{t,i} = s_t^T * h_i`, exigences `d_s == d_h`C'est un codeur qui saute dessus à deux pas.
- `general`- Le numéro de la liste:`e_{t,i} = s_t^T * W * h_i`, parmi lesquels `W`形状为 `(d_s, d_h)`, en éliminant les dimensions et autres
- `concat`La forme de Bahdanau est en fait plus abordable, elle est donc très peu utilisée.

**一个值得说明的 Bahdanau / Luong 陷阱。**Bahdanau 使用 `s_{t-1}`,即生成当前词*之前*的解码器状态;Luong 使用 `s_t`, é* après* état. Le mélange s'est produit difficilement perceptible.

```figure
attention-heatmap
```

## 动手实现(Cachez-le)

### 步骤 1:加性 Bahdanau Attention

```python
import numpy as np


def additive_attention(decoder_state, encoder_states, W_a, U_a, v_a):
    projected_dec = W_a @ decoder_state
    projected_enc = encoder_states @ U_a.T
    combined = np.tanh(projected_enc + projected_dec)
    scores = combined @ v_a
    weights = softmax(scores)
    context = weights @ encoder_states
    return context, weights


def softmax(x):
    x = x - np.max(x)
    e = np.exp(x)
    return e / e.sum()
```

Pour le contrôle de la forme:`encoder_states`Pour`(T_enc, d_h)`- Je suis désolé .`projected_enc`Pour`(T_enc, d_attn)`- Je suis désolé .`projected_dec`Pour`(d_attn,)`, participer à la diffusion.`combined`Pour`(T_enc, d_attn)`- Je suis désolé .`scores`Pour`(T_enc,)`- Je suis désolé .`weights`Pour`(T_enc,)`- Je suis désolé .`context`Pour`(d_h,)`◊ L'émission de télécommunications

### 步骤 2: Long point积与通用形式 (dont et général)

```python
def dot_attention(decoder_state, encoder_states):
    scores = encoder_states @ decoder_state
    weights = softmax(scores)
    return weights @ encoder_states, weights


def general_attention(decoder_state, encoder_states, W):
    projected = W.T @ decoder_state
    scores = encoder_states @ projected
    weights = softmax(scores)
    return weights @ encoder_states, weights
```

C'est la raison pour laquelle il est très populaire: la plupart des tâches ont le même taux de précision, mais le code est beaucoup moins élevé.

### 步骤 3: numérique exemple (exemple numérique utilisé)

 En fonction de l'état de l'éditeur, en général, et de l'état de l'éditeur le plus en phase avec le premier, la concentration de l'attention se concentrera sur la position 0― si l'état du codeur se déplace vers l'état final, l'attention se déplace vers la position 2, le volume des images ci-dessus change avec elle―

```python
H = np.array([
    [1.0, 0.0, 0.2],
    [0.5, 0.5, 0.1],
    [0.1, 0.9, 0.3],
])

s_close_to_cat = np.array([0.9, 0.1, 0.2])
ctx, w = dot_attention(s_close_to_cat, H)
print("weights:", w.round(3))
```

```
weights: [0.464 0.305 0.231]
```

La première ligne est de se déplacer vers la troisième ligne, observer la variation du poids.

### 步骤 4: Pourquoi il est connecté à Transformer(le pont aux transformateurs)

Pour le Q/K/V:

- **查询（Query）**= 解码器 état `s_{t-1}`
- **键（Key）**= État du codeur, c'est-à-dire l'objet de l'évaluation
- **值（Value）**= état du codeur, même l'objet de la requête

Dans l'attention traditionnelle, la clé et la valeur sont les mêmes. L'attention personnelle se démarque: le processus peut se démarquer par lui-même, K et V utilise différents projets d'apprentissage.

L'attention est égale à celle du point de production, l'attention est égale à celle du point de production.

## 实际应用(Utilisez-le)

PyTorch et TensorFlow fournissent directement une attention.

```python
import torch
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=128, num_heads=8, batch_first=True)
query = torch.randn(2, 5, 128)
key = torch.randn(2, 10, 128)
value = torch.randn(2, 10, 128)

output, weights = mha(query, key, value)
print(output.shape, weights.shape)
```

```
torch.Size([2, 5, 128]) torch.Size([2, 5, 10])
```

C'est le niveau de concentration du transformateur.`output`Il y a une nouvelle enquête,`weights`Il est visible 5x10 à la matrice d'alignement)

### 传统注意力仍然重要场景(Lorsque l'attention classique est encore importante)

- Les versions de RNN peuvent rendre chaque concept directement visible.
- Transformer 放不下设备端序列任务。
- 阅读 2014-2017 论文──不知道Bahdanau 约定就会读错──
- Même dans Transformer, le poids de l'attention initiale est également un outil explicatif, lire les éléments doit comprendre son sens.

### Le piège de l'attention-poids-comme-explication)

Attention à la gravité: elles sont situées à différentes positions et peuvent être dessinées, haute puissance signifie voir ici── les élèves apprécient cette image──

Mais son explication n'est pas si forte. Jain et Wallace démontrent que, sur certaines tâches, on peut remplacer la distribution de l'attention, voire la remplacer par une autre distribution, sans modifier le modèle de prédiction.

## 交付成果(Envoyez-le)

保存为 `outputs/prompt-attention-shapes.md`- Le numéro de la liste:

```markdown
---
name: attention-shapes
description: 调试注意力（Attention）实现中的张量形状错误。
phase: 5
lesson: 10
---

给定有问题的注意力实现，找出形状不匹配，输出：

1. 哪个矩阵形状错误，给出张量名称。
2. 根据 (d_s, d_h, d_attn, T_enc, T_dec, batch_size) 推导它应有的形状。
3. 一行修复：转置、重塑或投影。
4. 捕捉回归的测试，通常断言 `output.shape == (batch, T_dec, d_h)`、`weights.shape == (batch, T_dec, T_enc)` 和 `weights.sum(dim=-1) close to 1`。

拒绝推荐依赖静默广播的修复。被广播掩盖的错误之后会以静默准确率下降出现，这是最糟糕的注意力缺陷。

若混淆 Bahdanau，要求解码器输入必须是 `s_{t-1}`（步骤前状态）；Luong 则是 `s_t`（步骤后状态）。点积注意力首次实现最常见的错误是查询与键维度不匹配，应指出它。
```

## 练习(Les exercices)

1. **简单。** réaliser `softmax`掩码(Masking), permettant au codeur de remplir le pouvoir d'attention des mots en charge à zéro, en changeant la séquence de séries de tests.
2. **中等。**Pour Luong`general`形式加入多头注意力,将 `d_h`                                                                                   `n_heads`组,每头执行注意力后拼接──验证单头情况与之前实现一致──
3. **困难。**En cours de formation avec Bahdanau attention GRU codeur 解码器, dessiner la précision du taux de variation de la longueur de la séquence, par rapport à la base de ligne sans attention.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 注意力（Attention） | 看向某处 | 值序列的加权平均，权重由查询与键的相似度计算。 |
| 查询、键、值（Query, Key, Value） | QKV | 三种投影：Q 提问，K 用于匹配，V 用于返回。 |
| 加性注意力（Additive attention） | Bahdanau | 前馈评分：`v^T tanh(W q + U k)`。 |
| 乘性注意力（Multiplicative attention） | Luong dot / general | 分数为 `q^T k` 或 `q^T W k`，更便宜，多数任务上准确率相同。 |
| 对齐矩阵（Alignment matrix） | 好看的图 | 以 `(T_dec, T_enc)` 网格表示注意力权重，可读出模型关注了哪里。 |

## 延伸阅读(Profondir la lecture)

- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473): original论文──
- [Luong、Pham、Manning（2015）：基于注意力的神经机器翻译有效方法（Effective Approaches to Attention-based Neural Machine Translation）](https://arxiv.org/abs/1508.04025):三种评分变体 et sa comparaison
- [Jain 与 Wallace（2019）：注意力并非解释（Attention is not Explanation）](https://arxiv.org/abs/1902.10186)Il y a des restrictions sexuelles explicatives.
- [《动手学深度学习》（Dive into Deep Learning）：Bahdanau 注意力](https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html)Le projet de loi de la Commission sur les droits de l'homme
