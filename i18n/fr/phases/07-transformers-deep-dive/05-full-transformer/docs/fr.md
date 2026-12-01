# 完整 Transformer:编码器与解码器(Le Transformer complet  Encoder + Décoder)

> L'attention est le principal point. La résidualisation, la regroupement, le réseau et la concentration intersectorielle sont les autres éléments qui permettent de faire une structure de branches qui se compose profondément.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 04（位置编码）
**Time:** ~75 分钟

## 问题(Le problème)

Le niveau d'attention unique est un attribut extracteur, et non un modèle. Chaque niveau de fréquence multiplie insuffisamment pour fournir la capacité nécessaire à la tâche linguistique.

Le thème de Vaswani 2017 regroupe six décisions de conception, transformant une couche d'attention en un module comptable.

Le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours suivant: le cours: le cours suivant: le cours: le cours suivant: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le cours: le: le cours: le: le cours: le: le: le cours: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le: le:

## 概念(Le concept)

![编码器与解码器模块内部及连接方式](../assets/full-transformer.svg)

### Les six pièces)

1. **嵌入与位置信号。**词元转为向量──通过 RoPE (现代) 或正弦编码 (经典) 注入位置──
2. **自注意力（Self-Attention）。**Chaque position est suivie par toutes les autres positions.
3. **前馈网络（Feed-Forward Network，FFN）。**逐位置的两层多层感知机(Pérceptron multi-couche,MLP):`W_2 · activation(W_1 · x)`◊默认扩展比例 est de 4×♦
4. **残差连接（Residual Connection）。** `x + sublayer(x)`Sans elle, plus de 6 niveaux de la grille disparaîtraient.
5. **层归一化（Layer Normalization）。** `LayerNorm`Ou moderne `RMSNorm`Je suis en train de faire une pause.
6. **交叉注意力（Cross-Attention，仅解码器）。**查询来自解码器,键和值来自编码器输出.

 observer le flux de volume à travers un module: attention à travers la position de l'information mixte, le reste de l'information à la transmission, FFN  exécuter le changement, regrouper la stabilité du flux.

```figure
transformer-block
```

### 编码器模块,供 BERT、T5 编码器使用(Block d'encodeur (utilisé par BERT, T5 encodeur))

```
x → LN → MHA(自注意力) → + → LN → FFN → + → 输出
                     ^              ^
                     |              |
                     └── 残差连接 ──┘
```

Le codeur est bilatéral, sans encadrement, tous les emplacements sont visibles.

### 解码器模块,供 GPT、T5 解码器使用(bloc de décodeur (utilisé par GPT, décodeur T5)

```
x → LN → MHA(带掩码自注意力) → + → LN → MHA(与编码器交叉注意力) → + → LN → FFN → + → 输出
```

L'attention du coder à travers chaque module est la seule position de l'information du coder vers le coder. Dans la pure architecture du coder, l'attention du coder est omise, seuls les concentrations de l'attention et le FFN sont conservés.

### Pré-norme contre post-norme)

Les résultats de l'étude ont été obtenus en`x + sublayer(LN(x))`Avec `LN(x + sublayer(x))`◊ la réintégration postérieure perd son intérêt en 2019, car il n'y a pas de pré pré-chauffement précis, il est difficile de former un réseau profond.`LN`) est le schéma standard de 2026:Llama, Qwen, GPT-3+, Mistral, sont utilisés.

### Le bloc modernisé de 2026)

Vaswani 2017 Utilisation de LayerNorm et de ReLU。 la technologie moderne les deux seront remplacés。 La configuration réelle des modules de production est la suivante:

| 组件 | 2017 | 2026 |
|-----------|------|------|
| 归一化 | LayerNorm | RMSNorm |
| FFN 激活 | ReLU | SwiGLU |
| FFN 扩展比例 | 4× | 2.6×（SwiGLU 使用三个矩阵，总参数量相同） |
| 位置 | 正弦绝对位置 | RoPE |
| 注意力 | 完整 MHA | GQA（或 MLA） |
| 偏置项 | 有 | 无 |

均方根归一化(Rot Mean Square Normalization,RMSNorm) supprimer la moyenne de LayerNorm, moins une fois diminution, économie de calcul, et de révélation au moins de même stabilité.`Swish(W1 x) ⊙ W3 x`) par rapport à la RELU/GELU FFN, la confusion s'est stabilisée à environ 0,5 point.

### 参数量(Le nombre de paramètres)

Pour le`d_model = d`、FFN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `r`Un modèle:

- Le MHA:`4 · d²`(Q、K、V、O 投影)
- FFN(SwiGLU):`3 · d · (r · d)`- Je suis là.`3rd²`
- 归一化:可忽略

Dans le`d = 4096, r = 2.6, layers = 32`(大致为 Llama 3 8B)时,总量为:`32 · (4·4096² + 3·2.6·4096²) ≈ 32 · (67M + 131M) ≈ 32 · 198M ≈ 6.3B`个模块参数, plus environ 1B de l'intégration et de la sortie de la tête de paramètre ((128K 词表 × 4096, non partagé), total approximation publiée de 8B。`r = 3.5`), les paramètres seront transférés de l'attention à FFN, mais le volume total est toujours proche de 8B。

## 动手实现(Cachez-le)

### 第 1 步:基础模块(Étapes 1: les blocs de construction)

Utilisation de la classe`Matrix`类(为保持独立,复制到本文件):

- `layer_norm(x, eps=1e-5)`: diminution de la valeur moyenne, dépassation des normes.
- `rms_norm(x, eps=1e-6)`: à moins de la valeur moyenne, non réduite
- `gelu(x)`Avec `silu(x) * W3 x`Je suis désolé.
- `ffn_swiglu(x, W1, W2, W3)`Il y a une autre.
- `encoder_block(x, params)`Avec `decoder_block(x, enc_out, params)`Il y a une autre.

完整连接见 `code/main.py`Il y a une autre.

### 第 2 步:连接两层编码器与两层解码器(Étapes 2: brancher un encodeur à 2 couches et un décodeur à 2 couches)

Pour la mise en place de modules, la mise en place de l'émetteur de codeurs et la mise en œuvre de l'émetteur de codeurs, chaque couche de mise en œuvre de l'émetteur de codeurs et de l'émetteur de codeurs, la mise en place de l'émetteur de codeurs et de l'émetteur de codeurs, la mise en place de l'émetteur de codeurs et de l'émetteur de codeurs, la mise en place de l'émetteur de codeurs et de l'émetteur de codeurs, la mise en place de l'émetteur de codeurs et la mise en œuvre de l'émetteur de codeurs et la mise en œuvre de l'émetteur de projet.

```python
def encode(tokens, params):
    x = embed(tokens, params.emb) + sinusoidal(len(tokens), params.d)
    for block in params.encoder_blocks:
        x = encoder_block(x, block)
    return x

def decode(target_tokens, encoder_out, params):
    x = embed(target_tokens, params.emb) + sinusoidal(len(target_tokens), params.d)
    for block in params.decoder_blocks:
        x = decoder_block(x, encoder_out, block)
    return x
```

### 第 3 步: dans un exemple de jouet exécution avant de se propager

输入 6 个词元的源序列与 5 个词元的目标序列──验证输出形状为 `(5, vocab)` Ne pas faire de formation, la formation est axée sur l'architecture et non sur les pertes.

### 第 4 步:换入 RMSNorm avec SwiGLU(Étapes 4: échange en RMSNorm + SwiGLU)

Pour remplacer la LayerNorm 和 ReLU-FFN par RMSNorm 和 SwiGLU, confirme que la forme est toujours compatible.

## 实际应用(Utilisez-le)

PyTorch/TF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `nn.TransformerEncoderLayer`- Je suis là.`nn.TransformerDecoderLayer` Mais la plupart des 2026 ans produisent des codes de modules, car:

- Attention flash dans l'attention interne, plutôt que par`nn.MultiheadAttention`Il y a une autre.
- 标准库参考实现没有 GQA / MLA。
- RoPE、RMSNorm、SwiGLU n'est pas la configuration par défaut de PyTorch

Les étreintes de la face`transformers`Il est intéressant de lire:`modeling_llama.py`C'est un module de codeur typique de 2026 , environ 500 pages, à lire une fois.

**编码器、解码器与编码器—解码器如何选择：**

| 需求 | 选择 | 示例 |
|------|------|---------|
| 分类、嵌入、文本问答 | 仅编码器 | BERT, DeBERTa, ModernBERT |
| 文本生成、聊天、代码、推理过程 | 仅解码器 | GPT, Llama, Claude, Qwen |
| 结构化输入 → 结构化输出（翻译、摘要） | 编码器—解码器 | T5, BART, Whisper |

Le seul logiciel de déchiffrement dans le domaine de la langue a gagné, car il s'étend le plus directement, et le plus souvent, à la compréhension et à la production.

## 交付成果(Envoyez-le)

参见 `outputs/skill-transformer-block-reviewer.md`◊ cette compétence pour l'année 2026 ◊ la mise en place de nouveaux modules 模块实现,标出缺失部分 ◊ la mise en place de nouveaux modules  RoPE、RMSNorm、GQA、FFN 扩展比例)

## 练习(Les exercices)

1. **简单。**Dans le`d_model=512, n_heads=8, ffn_expansion=4, swiglu=True`下计算 encoder_block 的参数──实现模块,并用 `sum(p.numel() for p in block.parameters())`La preuve
2. **中等。**De la mise à l'arrière à la mise à l'arrière à la mise à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à l'arrière à.
3. **困难。**Réaliser 4 étages de codeur décodeur réaction de copie `x`• • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 模块（Block） | “一个 Transformer 层” | 归一化、注意力、归一化、FFN 的堆叠，外包残差连接。 |
| 残差（Residual） | “跳跃连接” | 输出 `x + f(x)`，使梯度能流过深层堆叠。 |
| 前置归一化（Pre-norm） | “先归一化，而非后归一化” | 现代方案 `x + sublayer(LN(x))`，无需复杂预热即可训练更深网络。 |
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 除以均方根，少一次操作，实测稳定性相同。 |
| SwiGLU | “大家都换用的 FFN” | `Swish(W1 x) ⊙ W3 x → W2`，语言模型困惑度优于 ReLU/GELU。 |
| 交叉注意力（Cross-attention） | “解码器如何看到编码器” | Q 来自解码器、K/V 来自编码器输出的 MHA。 |
| FFN 扩展比例（FFN expansion） | “中间 MLP 有多宽” | 隐藏大小与 d_model 之比，通常为 4（LayerNorm）或 2.6（SwiGLU）。 |
| 无偏置（Bias-free） | “去掉 +b 项” | 现代技术栈在线性层省略偏置；困惑度略有改善，模型更小。 |

## 延伸阅读(Profondir la lecture)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762):原始模块规范──
- [Xiong 等（2020）：论 Transformer 架构中的层归一化（On Layer Normalization in the Transformer Architecture）](https://arxiv.org/abs/2002.04745): préposition dans le réseau profond est préférable à la postposition.
- [Zhang、Sennrich（2019）：均方根层归一化（Root Mean Square Layer Normalization）](https://arxiv.org/abs/1910.07467)RMSNorm:
- [Shazeer（2020）：GLU 变体改进 Transformer（GLU Variants Improve Transformer）](https://arxiv.org/abs/2002.05202)Le sujet est le suivant:
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):2026 典型仅解码器模块──
