# 位置编码:正弦、RoPE、ALiBi(Codeur positionnel  Sinusoïdale, RoPE, ALiBi)

> Attention possède un changement de position. Il n'y a pas de signal de position.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力）
**Time:** ~45 分钟

## 问题(Le problème)

缩放点积注意力无法感知顺序──注意力矩阵 `softmax(Q K^T / √d) V`Il y a une différence entre les deux.`X`La même chose se produit lorsque l'attention est en train de se déplacer.

Pour le modèle de la boîte de mots, ce n'est pas une défaillance, mais pour le contenu de la langue, du code, du son, du vidéo, etc., il s'agit d'un problème mortel.

La solution est de quelque manière vers l'implantation dans l'emplacement.

1. **绝对正弦编码（Absolute sinusoidal）**(Vaswani, 2017)`sin/cos`Il est facile de s'entraîner, mais il est difficile de suivre les cours.
2. **旋转位置嵌入（Rotary Position Embeddings，RoPE）**(Su,2021) ・ selon l'angle de rotation Q、K 向量, directement dans le point de calcul de la position
3. **线性偏置注意力（Attention with Linear Biases，ALiBi）**(Près 2022) ◊ complètement sauté l'opération de mise en place, selon la distance vers les différents points d'attention ◊

Jusqu'en 2026, presque tous les modèles ouverts à la première ligne utilisent le RoPE:Llama 2/3/4、Qwen 2/3、Mistral、Mixtral、DeepSeek-V3、Kimi。

## 概念(Le concept)

![正弦绝对位置、RoPE 旋转与 ALiBi 距离偏置对比](../assets/positional-encoding.svg)

### 绝对正弦编码(Absolu sinusoïdale)

预计算形状为 `(max_len, d_model)`de la réaction`PE`- Le numéro de la liste:

```math
\begin{aligned}
PE_{(pos, 2i)} &= \sin\left(pos / 10000^{2i / d_{\text{model}}}\right) \\
PE_{(pos, 2i+1)} &= \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)
\end{aligned}
```

Puis on compte en attente.`X' = X + PE[:N]`◊ chaque dimension est une onde de fréquence différente, le modèle de phase mode apprendre à lire position ◊ plus `max_len`Pour le cas échéant, le modèle n'a vu que la position de 02047, aucune information ne lui indique la position de 2048

### 旋转位置嵌入 (RoPE)

旋转 Q、K向量, et non dans le cadre.$(2i, 2i+1)$- Le numéro de la liste:

```math
\begin{bmatrix} q'_{2i} \\ q'_{2i+1} \end{bmatrix} = \begin{bmatrix} \cos(pos \cdot \theta_i) & -\sin(pos \cdot \theta_i) \\ \sin(pos \cdot \theta_i) & \cos(pos \cdot \theta_i) \end{bmatrix} \begin{bmatrix} q_{2i} \\ q_{2i+1} \end{bmatrix}
\qquad \theta_i = \text{base}^{-2i / d_{\text{head}}}, \quad \text{base} = 10000 \text{ by default}
```

Pour la position`pos_k`Les applications sont les mêmes.$q'_m \cdot k'_n$ devenir seulement à propos $(m - n)$Même si le tour est déterminé par la position absolue,**注意力分数也只取决于相对距离**C'est une chose très simple.

扩展 RoPE: se peut réduire `base`(NTK 感知方法、YaRN、LongRoPE), sans besoin de reentraînement dès que possible à la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à la mise à jour de la mise à jour de la mise à jour à la mise à jour à la mise à jour de la mise à jour de la mise à jour à la mise à jour à jour à la mise à la mise à jour de la mise à jour à jour de la mise à jour à la mise à jour à jour de la mise à jour à jour de la mise à la mise à jour à jour à la mise à jour à la mise à jour à jour à la mise à jour à la mise à jour à jour à jour à la mise à la mise à jour à jour à la mise à jour à jour à la mise à jour à la mise à jour à jour à la mise à jour à la mise à jour à jour à la mise à jour à jour à jour à la mise à jour à la mise à jour à jour à la

### 线性偏置注意力 (ALiBi)

 Juste dans les techniques de mise en place, directement à la concentration

```math
\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|
```

Parmi eux $m_h$Il y a des inclinations uniques, par exemple.$1 / 2^{8h/H}$◊近词元得到提升,远词元受到惩罚──没有训练时间成本──论文显示, its length output is superior to正弦编码, on in original training length on on RoPE △

### 2026 年如何选择(Qu'est-ce que vous choisir en 2026)

| 变体 | 外推 | 训练成本 | 使用模型 |
|---------|---------------|---------------|---------|
| 绝对正弦编码 | 差 | 无额外成本 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 无 | 极小 | GPT-2, GPT-3 |
| RoPE | 配合缩放时良好 | 无额外成本 | Llama 2/3/4, Qwen 2/3, Mistral, DeepSeek-V3, Kimi |
| RoPE + YaRN | 出色 | 微调阶段 | Qwen2-1M, Llama 3.1 128K |
| ALiBi | 出色 | 无额外成本 | BLOOM, MPT, Baichuan |

RoPE est en train de se développer parce qu'il n'a pas besoin de changer l'architecture, il peut être intégré à l'attention, et peut être codé par rapport à la position, et`base`Les micro-régulations de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de la échelle de l'échelle de la échelle de l'échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle.

```figure
rope-explorer
```

## 动手实现(Cachez-le)

### 第 1 步:正弦编码(Étapes 1: encoding sinusoïdale)

参见 `code/main.py`Le cœur est 4 行计算:

```python
def sinusoidal(N, d):
    pe = [[0.0] * d for _ in range(N)]
    for pos in range(N):
        for i in range(d // 2):
            theta = pos / (10000 ** (2 * i / d))
            pe[pos][2 * i]     = math.sin(theta)
            pe[pos][2 * i + 1] = math.cos(theta)
    return pe
```

Avant le premier niveau d'attention, il sera ajouté à la matrice de l'implémentation.

### 第 2 步:将 RoPE 应用于 Q、K(Étapes 2: RoPE appliqué à Q, K)

ROPE en Q、K 上就地操作── pour chaque dimension:

```python
def apply_rope(x, pos, base=10000):
    d = len(x)
    out = list(x)
    for i in range(d // 2):
        theta = pos / (base ** (2 * i / d))
        c, s = math.cos(theta), math.sin(theta)
        a, b = x[2 * i], x[2 * i + 1]
        out[2 * i]     = a * c - b * s
        out[2 * i + 1] = a * s + b * c
    return out
```

Le point clé est la position.$m$Le Q et la position$n$Les points de K  appliqués sur la même fonction  sont obtenus sur chaque tableau $\cos((m-n) \cdot \theta_i)$Parce que l'attention n'a pas besoin de coûts supplémentaires, il est possible d'apprendre par rapport à la position.

### 第 3 步: ALiBi 斜率与偏置(Étapes 3: AliBi pistes et biais)

```python
def alibi_bias(n_heads, seq_len):
    # slope_h = 2 ** (-8 * h / n_heads) for h = 1..n_heads
    slopes = [2 ** (-8 * (h + 1) / n_heads) for h in range(n_heads)]
    bias = []
    for m in slopes:
        row = [[-m * abs(i - j) for j in range(seq_len)] for i in range(seq_len)]
        bias.append(row)
    return bias  # add to attention scores before softmax
```

Il va`bias[h]`À la tête`h``(seq_len, seq_len)`Attention à la quantité de réaction, re-appliquer la douceur maximale.

### 第 4 步:验证 RoPE's relative distance nature(Étapes 4: vérifier la propriété relative-distance de RoPE)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `a, b`, avant de le faire .`(pos_a, pos_b)`旋转, encore et encore `(pos_a + k, pos_b + k)`旋转──两次点积在浮点差内必须一致── c'est exactement ce que signifie le RoPE: il est important pour l'absolue déviation, seulement pour l'intervalle relatif──

## 实际应用(Utilisez-le)

PyTorch 2.5+`torch.nn.functional`中提供 RoPE 工具──多数生产代码使用 `flash_attn`Ou `xformers`, dans l'application de la RoPE en nucléaire.

```python
from transformers import AutoModel
model = AutoModel.from_pretrained("meta-llama/Llama-3.2-3B")
# model.config.rope_scaling → {"type": "yarn", "factor": 32.0, "original_max_position_embeddings": 8192}
```

**2026 年的长上下文技巧：**

- **神经正切核感知插值（NTK-aware interpolation）。**De 4K  étendre à 16K + 时,将 `base`Réinitialisation`base * (scale_factor)^(d/(d-2))`Il y a une autre.
- **YaRN。**Plus intelligent, conserver l'attention sur le texte ci-dessous.
- **LongRoPE。**Microsoft a proposé en 2024 de choisir des facteurs de réduction de chaque dimension.
- **位置插值与微调（Position interpolation + fine-tuning）。**按扩展因子缩小位置, reutiliser 15B 个词元微调, l'effet est imprévisible 

## 交付成果(Envoyez-le)

参见 `outputs/skill-positional-encoding-picker.md` Cette compétence est basée sur la longueur de l'objectif, la demande et le budget de formation, pour choisir un nouveau modèle de stratégie de codage.

## 练习(Les exercices)

1. **简单。**Dans le`max_len=512, d=128`Je vais être en train de jouer.`PE`矩阵绘制为热力图──确认维度索引越大,条纹越宽的模式──
2. **中等。**实现 NTK 感知 RoPE 缩放── utiliser la longueur 256 de séquence de formation de modèle de langage micro, en longueur 1024 下分别启用与禁用缩放进行测试,测量困惑度──
3. **困难。**Dans le même module d'attention, réaliser ALiBi et RoPE.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 位置编码（Positional encoding） | “告诉注意力顺序” | 添加到嵌入或注意力中、用于编码位置的任何信号。 |
| 正弦编码（Sinusoidal） | “最初的方案” | 将几何频率上的 `sin/cos` 加入嵌入；不能外推。 |
| 旋转位置嵌入（RoPE） | “旋转嵌入” | 按位置相关角度旋转 Q、K；点积编码相对距离。 |
| 线性偏置注意力（ALiBi） | “线性偏置技巧” | 向注意力分数添加 $-m \cdot \lvert i-j \rvert$；无需嵌入，外推出色。 |
| base | “RoPE 的调节参数” | RoPE 中的频率缩放量；增大它可在推理时扩展上下文。 |
| NTK 感知（NTK-aware） | “RoPE 缩放技巧” | 重缩放 `base`，避免上下文扩展时高频维度被挤压。 |
| YaRN | “更精巧的方案” | 逐维度插值与外推，保留注意力熵。 |
| 外推（Extrapolation） | “超出训练长度仍有效” | 位置方案能否在超出训练所见 `max_len` 后继续提供正确输出？ |

## 延伸阅读(Profondir la lecture)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.5](https://arxiv.org/abs/1706.03762)Il est aussi le premier à avoir été créé.
- [Su 等（2021）：RoFormer：利用旋转位置嵌入增强 Transformer（RoFormer: Enhanced Transformer with Rotary Position Embedding）](https://arxiv.org/abs/2104.09864)Le projet de loi de la Commission sur les droits de l'homme
- [Press、Smith、Lewis（2021）：短训练、长测试：线性偏置注意力支持输入长度外推（Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation）](https://arxiv.org/abs/2108.12409)Je suis désolé.
- [Peng 等（2023）：YaRN：高效扩展大语言模型上下文窗口（YaRN: Efficient Context Window Extension of Large Language Models）](https://arxiv.org/abs/2309.00071): Précédent RoPE 缩放方法。
- [Chen 等（2023）：通过位置插值扩展大语言模型上下文窗口（Extending Context Window of Large Language Models via Positional Interpolation）](https://arxiv.org/abs/2306.15595)Le livre de la vie est une histoire de la vie.
- [Ding 等（2024）：LongRoPE：将大语言模型上下文窗口扩展至超过 200 万词元（LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens）](https://arxiv.org/abs/2402.13753)Le phénomène de la méthode Microsoft est également utilisé dans la partie de l'application réelle.
- [HuggingFace Transformers：`modeling_rope_utils.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/modeling_rope_utils.py)Les différents types de programmes de production de RoPE sont réalisés:
