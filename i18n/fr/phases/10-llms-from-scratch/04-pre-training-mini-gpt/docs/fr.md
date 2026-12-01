# 预训迷你 GPT:124M 参数(Pré-entraînement d'un mini GPT (124M Parametres))

> GPT-2 Small a 1,24 milliards de paramètres, y compris 12 transformateurs de couches, 12 capteurs d'attention et 768 dimensions de mise en place. Vous pouvez l'utiliser sur un seul GPU pendant quelques heures à partir de zéro pour l'entraîner. La plupart des gens ne le font jamais, mais utilisent des points de contrôle de pré-entraînement.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- De la réalisation à zéro de l'architecture GPT-2 complète, contenant 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- Utilisation de la première phrase de la phrase "Prédiction de la prochaine édition" et "Prédiction de la prochaine édition"
- 实现带温度采样 (temperature sampling)及 top-k/top-p 过的自归 (auto-récédent)
- 监控训练损失曲线,验证模型是否学会连贯的语言模式

## 问题(Le problème)

Vous savez ce qu'est un transformateur, regardez ses diagrammes, pouvez vous concentrer sur tout ce dont vous avez besoin, et vous pouvez également dessiner sur une planche blanche un cadre avec de nombreuses notes.

Tout cela ne signifie pas que vous comprenez ce qui s'est passé lorsque le modèle génère du texte.

采用权重绑定(Teaison du poids) GPT-2 Small possède 124 438 272 个参数。 chaque paramètre est déterminé par un cycle de formation:前向传播、计算损失、反向传播、更新权重。 12 个变体块, chaque bloc 12 个注意力头,768 维嵌入空间,50,257 个词元的词表。 chaque modèle génère un seul mot, tous les 1,24 亿参数 sont impliqués dans une même réquête de multiplication, qui va transformer la séquence d'ID des mots en une réquête de probabilité de distribution de la valeur de l'un mot―

Si jamais construit par la main, vous êtes confronté à une boîte noire. Vous pouvez modifier l'API, vous pouvez modifier la mise à jour, mais une fois que le modèle apparaît, il se répéte ou refuse de suivre les instructions, vous n'avez pas encore expliqué la raison de son modèle cognitif.

Le nombre de chiffres est de 1,24 milliards de chiffres.

## 概念(Le concept)

### GPT 架构(L'architecture du GPT)

GPT est un modèle de langage auto-régulier. Il signifie qu'un mot est généré à chaque fois et qu'il est constitué de plusieurs transformateurs.

Du mot à mot de l'identifiant à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'élément à la probabilité de l'échelle.

1. 输入词元 ID,形状为 (taille de lot, séq_len)
2. 查找词元嵌入(Token embedding), chaque ID 映射为 768 维向量,形状为 (grandesseau, séq_len, 768)
3. 查找位置嵌入, chaque position (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. Pour les mots, il faut les insérer dans la position.
5. J'ai passé 12 blocs de transformateurs.
6. 执行最终层归一化 (en anglais seulement)
7. 线性投影至词表大小,形状为 (grandes de lot, poids, vocab)
8. Utilisez Softmax  obtenir la probabilité:.

C'est le modèle tout entier. Il n'y a pas de boucle, pas de cycle, seulement de l'intégration, de l'attention, de la mise en réseau et de la recombination des couches, compilée 12 fois.

```mermaid
graph TD
    A["词元 ID\n(batch, seq_len)"] --> B["词元嵌入\n(batch, seq_len, 768)"]
    A --> C["位置嵌入\n(batch, seq_len, 768)"]
    B --> D["相加"]
    C --> D
    D --> E["Transformer 块 1"]
    E --> F["Transformer 块 2"]
    F --> G["..."]
    G --> H["Transformer 块 12"]
    H --> I["层归一化"]
    I --> J["线性输出头\n(768 -> 50257)"]
    J --> K["Softmax\n下一词元概率"]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#0f3460,color:#fff
    style C fill:#1a1a2e,stroke:#0f3460,color:#fff
    style D fill:#1a1a2e,stroke:#16213e,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
    style I fill:#1a1a2e,stroke:#16213e,color:#fff
    style J fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### Le bloc de transformateur

12 blocs suivent le même modèle, en utilisant la préposition de la transformation post-norme:

1. La couche de la couche
2. Il y a aussi le "Multi-Head Self-Attention".
3. Résiduel connexion), mettre en ligne
4. La couche de la couche
5. Il est également utilisé dans les systèmes de communication de données.
6. Restez connecté, mettez l'entrée et revenez

Il est important de noter que la propagation de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de la chaîne de répartition de répartition de la chaîne de répartition de répartition de la chaîne de répartition de répartition de la chaîne de répartition de répartition de la chaîne de répartition de répartition de répartition de la chaîne de répartition de répartition de répartition de la chaîne de répartition de répartition de répartition de la chaîne de répartition de répartition de répartition de répartition de la chaîne de répartition de répartition de répartition de répartition de chaîne de répartition de chaîne de répartition de chaîne de répartition de chaîne de répartition de chaîne de chaîne de répartition de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de chaîne de cha

### Attention: Le mécanisme central)

Autosouvenir (self-attention) Déterminer comment chaque mot se comporte.

Pour chaque position de mot, de l'entrée calculé trois émetteurs:
- **查询（Query，Q）**Je suis à la recherche de quoi ?
- **键（Key，K）**Qu'est-ce que je contiens ?
- **值（Value，V）**Qu'est-ce que je peux vous dire ?

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

On peut observer la position 0-5, mais on ne peut pas observer la position 6、7、8 etc. Dans le futur, on peut empêcher le modèle de s'entraîner à la recherche de l'avenir.

**多头注意力（Multi-head attention）**Pour chaque tête, on peut décomposer les 768 dimensions de l'espace en 12 têtes, 64 dimensions. Chaque tête apprend avec un mode d'attention différent: un seul peut décomposer les principales significations de la relation, un autre peut décomposer les termes et les termes, et un autre peut décomposer les termes et les termes, et un autre peut décomposer les mots et les mots voisins.

```mermaid
graph LR
    subgraph MultiHead["多头注意力（12 个头）"]
        direction TB
        I["输入（768）"] --> S1["拆为 12 个头"]
        S1 --> H1["头 1\n(64 维)"]
        S1 --> H2["头 2\n(64 维)"]
        S1 --> H3["..."]
        S1 --> H12["头 12\n(64 维)"]
        H1 --> C["拼接（768）"]
        H2 --> C
        H3 --> C
        H12 --> C
        C --> O["输出投影\n(768 -> 768)"]
    end

    subgraph SingleHead["每个头的计算"]
        direction TB
        Q["Q = X @ W_q"] --> A["scores = Q @ K^T / 8"]
        K["K = X @ W_k"] --> A
        A --> M["应用因果掩码"]
        M --> SM["Softmax"]
        SM --> MUL["weights @ V"]
        V["V = X @ W_v"] --> MUL
    end

    style I fill:#1a1a2e,stroke:#e94560,color:#fff
    style O fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#0f3460,color:#fff
    style V fill:#1a1a2e,stroke:#0f3460,color:#fff
```

À l' exception de$\sqrt{d_k}$, qui est$\sqrt{64} = 8$, est une opération réduite. Sans elle, le point de concentration de haute dimension se développe, et la température de la température s'écarte de la zone zéro.

### 键值缓存:推理为何更快(KV Cache: Pourquoi l'inférence est rapide)

訓練時一次處理整列,推理(Inference) 时每次生成一个词元──若不优化,生成第 $N$Il faut recalculer.$N-1$L'attention des mots, la complexité de chaque génération de mots est due à$O(N^2)$,长度 $N$Le processus est complexe.$O(N^3)$Il y a une autre.

键值缓存(Key-Value Cache,KV Cache) résolu ce problème.$N+1$个词元时, il suffit de calculer Q de nouveaux mots,并查找此前所有的词元缓存的 K、V──K、V 计算的每词元成本从 $O(N)$降至 $O(1)$                                                                                                                                                                                                                                                              $O(N)$, car il faut toujours se concentrer sur toutes les positions précédentes, mais éviter la répétition de la fréquence de multiplication de l'entrée.

GPT-2 a 12 niveaux,KV 缓存每词元保存 2 (K + V) x 12 niveaux x 12 têtes x 64 dims = 18,432 个值。1024 词元序列使用 32 位浮点数(32-bit Floating Point,FP32)时占约75MB。 possède 128 niveaux de Llama 3 405B,单序列 KV 缓存可超过10GB。这就是长上下文推理受内存限制的原因──

### 预填充与解码:推理的两个阶段(Préfiler versus Décoder: Deux phases d'inférence)

À l'heure actuelle, les propositions sont divisées en deux phases différentes.

**预填充（Prefill）**Il est possible de calculer l'ensemble des données de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de la phase de calcul de phase de phase de phase de phase de calcul de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de phase de

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元. 此阶段受内存限制,瓶是从 GPU 内存读取模型权重和 KV缓存,而不是矩阵运算本身. GPU 计算核心大多空,等内存读取. 对于GPT-2,而言,无论矩阵乘法需要多少浮点运算次数(浮点运算次数,FLOPs),每个解码步骤耗时不多,因为限制因素是内存带宽.

Cette différence est importante pour le système de production. La capacité de charge préalable augmentée avec la capacité de calcul de la GPU, le FLOPS augmenté, la capacité de charge préalable augmentée; la capacité de charge déformée augmentée avec la capacité de charge préalable, la capacité de charge préalable augmentée, la capacité de charge préalable augmentée, la capacité de charge préalable augmentée, la capacité de charge préalable augmentée, la capacité de charge préalable augmentée.

```mermaid
graph LR
    subgraph Prefill["阶段 1：预填充"]
        direction TB
        P1["完整提示词\n（所有词元已知）"]
        P2["并行计算\n（计算受限）"]
        P3["建立 KV 缓存"]
        P1 --> P2 --> P3
    end

    subgraph Decode["阶段 2：解码"]
        direction TB
        D1["生成词元 N"]
        D2["读取 KV 缓存\n（内存受限）"]
        D3["追加到 KV 缓存"]
        D4["生成词元 N+1"]
        D1 --> D2 --> D3 --> D4
        D4 -.->|重复| D1
    end

    Prefill --> Decode

    style P1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 训练循环 (la boucle d'entraînement)

La formation du modèle de langage est la distribution de probabilité de prédiction du modèle avec la répartition de la vraie valeur du langage.

Une étape d'entraînement comprend:

1. **前向传播（Forward pass）**: faire passer le lot de tous les 12 blocs, obtenir la valeur logique de chaque position (logits), soit le softmax de la partition précédente.
2. **计算损失**Le calcul de la valeur logique et de l'objet est le fait de transférer le mot à l'objet.
3. **反向传播（Backward pass）**: par l'intermédiaire de l'opération de répartition totale de 124M 参数的梯度──
4. **优化器步骤（Optimizer step）**Le taux d'apprentissage est de plus en plus élevé.

Le taux d'apprentissage est plus important que prévu. Le GPT-2 est le premier des 2 000 pas de 0 à la valeur maximale, puis le déclin de la courbe de l'extrémité.

### GPT-2 Petit nombre de chiffres

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 词元嵌入 | (50257, 768) | 38,597,376 |
| 位置嵌入 | (1024, 768) | 786,432 |
| 每块注意力（$W_q, W_k, W_v, W_{\text{out}}$） | 4 x (768, 768) | 2,359,296 |
| 每块前馈网络（升维 + 降维） | (768, 3072) + (3072, 768) | 4,718,592 |
| 每块层归一化（2 次） | 2 x 768 x 2 | 3,072 |
| 最终层归一化 | 768 x 2 | 1,536 |
| **每块总计** | | **7,080,960** |
| **总计（12 个块）** | | **85,054,464 + 39,383,808 = 124,438,272** |

输出投影, c'est-à-dire valeur logique, avec les mots emplacé dans la matrice de partage du poids. Ceci est appelé lien de poids, réduit à 38M, peut également améliorer les performances, car il oblige le modèle à utiliser le même espace de représentation pour les entrées et les sorties.

## 动手实现(Cachez-le)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(Étapes 1: Embedding Layer)

词元嵌入将 50,257 个可能词元各自映射为 768 维向量──位置嵌入加入词元在序列中处位置位置信息,两者相加──

```python
import numpy as np

class Embedding:
    def __init__(self, vocab_size, embed_dim, max_seq_len):
        self.token_embed = np.random.randn(vocab_size, embed_dim) * 0.02
        self.pos_embed = np.random.randn(max_seq_len, embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        tok_emb = self.token_embed[token_ids]
        pos_emb = self.pos_embed[:seq_len]
        return tok_emb + pos_emb
```

La différence de référence initiale est de 0,02 par rapport à la différence de référence initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale initiale init init init init initiale initiale initiale initiale initiale init init init initiale initiale initiale initiale initiale init initiale initiale initiale initiale initiale init init init init init initiale initiale init init initiale initiale initiale init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init init

### 步骤 2: Avec l'effet de masquer de l'auto-attention

Précédent réaliser une seule attention. En effet, le cache-feu est à la fois un point faible et un point négatif.

```python
def attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = Q @ K.transpose(0, -1, -2 if Q.ndim == 4 else 1) / np.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

softmax 实现在取指数前先减最大值, sinon exp(large_number) 会溢出为无穷―― Cette technique de stabilité numérique ne changera pas la sortie, car à l'égard de n'importe quelle constante $c$- Je suis sûr .$\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$Il y a une autre.

### 步骤 3:多头注意力(Étapes 3: Attention à plusieurs têtes)

Pour les résultats de calcul, il est nécessaire de faire une analyse de la valeur de l'élément de référence.

```python
class MultiHeadAttention:
    def __init__(self, embed_dim, num_heads):
        self.num_heads = num_heads
        self.head_dim = embed_dim // num_heads
        self.W_q = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_k = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_v = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_out = np.random.randn(embed_dim, embed_dim) * 0.02

    def forward(self, x, mask=None):
        batch, seq_len, d = x.shape
        Q = (x @ self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = (x @ self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = (x @ self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask
        weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
        weights = weights / weights.sum(axis=-1, keepdims=True)
        attn_out = weights @ V

        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, seq_len, d)
        return attn_out @ self.W_out
```

Le processus spécifique est: 張量变成 (batch, seq_len, 12, 64), 再变成 (batch, 12, seq_len, 64) ・・・ ainsi 12 个头各有自己的 (seq_len, 64) 矩阵来计算注意力――计算后反向操作: (batch, 12, seq_len, 64) 变成 (batch, seq_len, 12, 64),最后变成 (batch, seq_len, 768) ・・・

### 步骤 4: bloc de transformateur (Étapes 4: bloc de transformateur)

完整Transformer 块包含: stratagème 带残差的多头注意力、 stratagème 带残差的前网络──

```python
class LayerNorm:
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def forward(self, x):
        mean = x.mean(axis=-1, keepdims=True)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mean) / np.sqrt(var + self.eps) + self.beta


class FeedForward:
    def __init__(self, embed_dim, ff_dim):
        self.W1 = np.random.randn(embed_dim, ff_dim) * 0.02
        self.b1 = np.zeros(ff_dim)
        self.W2 = np.random.randn(ff_dim, embed_dim) * 0.02
        self.b2 = np.zeros(embed_dim)

    def forward(self, x):
        h = x @ self.W1 + self.b1
        h = np.maximum(0, h)  # GELU approximation: ReLU for simplicity
        return h @ self.W2 + self.b2


class TransformerBlock:
    def __init__(self, embed_dim, num_heads, ff_dim):
        self.ln1 = LayerNorm(embed_dim)
        self.attn = MultiHeadAttention(embed_dim, num_heads)
        self.ln2 = LayerNorm(embed_dim)
        self.ffn = FeedForward(embed_dim, ff_dim)

    def forward(self, x, mask=None):
        x = x + self.attn.forward(self.ln1.forward(x), mask)
        x = x + self.ffn.forward(self.ln2.forward(x))
        return x
```

Le réseau a étendu les 768 维输入 à 3,072 维, soit 4 fois,施加非线性,再投影回 768 维. Ce modèle de contraction post-expansion, pour chaque position, fournit une représentation interne plus large.

### 步骤 5: modèle GPT complet 模型(Étapes 5: modèle GPT complet)

堆叠 12 个 Transformer 块,前面加入嵌入层,后面加入输出投影──

```python
class MiniGPT:
    def __init__(self, vocab_size=50257, embed_dim=768, num_heads=12,
                 num_layers=12, max_seq_len=1024, ff_dim=3072):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.vocab_size = vocab_size
        self.embed_dim = embed_dim

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        logits = x @ self.embedding.token_embed.T
        return logits

    def count_parameters(self):
        total = 0
        total += self.embedding.token_embed.size
        total += self.embedding.pos_embed.size
        for block in self.blocks:
            total += block.attn.W_q.size + block.attn.W_k.size
            total += block.attn.W_v.size + block.attn.W_out.size
            total += block.ffn.W1.size + block.ffn.b1.size
            total += block.ffn.W2.size + block.ffn.b2.size
            total += block.ln1.gamma.size + block.ln1.beta.size
            total += block.ln2.gamma.size + block.ln2.beta.size
        total += self.ln_f.gamma.size + self.ln_f.beta.size
        return total
```

Attention à la prise de décision:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵―― ceci signifie non seulement économiser les paramètres, mais aussi que le modèle comprend les mots, c'est-à-dire les mots de mise en place, et les mots de prédiction, c'est-à-dire les mots de sortie, en utilisant le même émetteur de volume――

### 步骤 6: cycle de formation

Pour le calcul, il faut utiliser 4 niveaux, 4 têtes, 128 dimensions de micro-modèles.

```python
def cross_entropy_loss(logits, targets):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
    return loss


def train_mini_gpt(text, vocab_size=256, embed_dim=128, num_heads=4,
                   num_layers=4, seq_len=64, num_steps=200, lr=3e-4):
    tokens = np.array(list(text.encode("utf-8")[:2048]))
    model = MiniGPT(
        vocab_size=vocab_size, embed_dim=embed_dim, num_heads=num_heads,
        num_layers=num_layers, max_seq_len=seq_len, ff_dim=embed_dim * 4
    )

    print(f"Model parameters: {model.count_parameters():,}")
    print(f"Training tokens: {len(tokens):,}")
    print(f"Config: {num_layers} layers, {num_heads} heads, {embed_dim} dims")
    print()

    for step in range(num_steps):
        start_idx = np.random.randint(0, max(1, len(tokens) - seq_len - 1))
        batch_tokens = tokens[start_idx:start_idx + seq_len + 1]

        input_ids = batch_tokens[:-1].reshape(1, -1)
        target_ids = batch_tokens[1:].reshape(1, -1)

        logits = model.forward(input_ids)
        loss = cross_entropy_loss(logits, target_ids)

        if step % 20 == 0:
            print(f"Step {step:4d} | Loss: {loss:.4f}")

    return model
```

Pour 256 mots, le langage de la classe des mots est ln(256) = 5.55♦. Le modèle distribue le même probabilité à chaque mot. Avec l'avancement de la formation, le modèle prédit le mode courant, par exemple, le "t" 后的 "th"、句号后的空格, le langage de la classe des mots est alors réduit.

Il est également possible de faire des calculs de la quantité de l'énergie utilisée dans le processus de production.

### 步骤 7: Génération de texte

Le modèle de formation, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot, de prédiction par mot.

```python
def generate(model, prompt_tokens, max_new_tokens=100, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / temperature
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(next_token)

    return tokens
```

温度(Temperature) contrôler随机性。 1.0 Utilisation de la distribution originale, 0.5 使分布更尖、输出更确定,模型更常选择最高分项; 1.5 使分布更平坦、更随机,低概率词元机会更大──0.0 表示贪心解码(Greedy decoding),始终选择概率最高的词元。

`tokens[-seq_len:]`La fenêtre est indispensable, car le modèle a la longueur maximale du texte, GPT-2 est 1024[6]. Une fois dépassé, il faut abandonner les mots les plus anciens[6].

```figure
sampling-decoder
```

## 实际应用(Utilisez-le)

### 完整训练与生成演示(Préparation complète et démonstration de génération)

```python
corpus = """The transformer architecture has revolutionized natural language processing.
Attention mechanisms allow the model to focus on relevant parts of the input.
Self-attention computes relationships between all pairs of positions in a sequence.
Multi-head attention splits the representation into multiple subspaces.
Each attention head can learn different types of relationships.
The feedforward network provides nonlinear transformations at each position.
Residual connections enable gradient flow through deep networks.
Layer normalization stabilizes training by normalizing activations.
Position embeddings give the model information about token ordering.
The causal mask ensures autoregressive generation during training.
Pre-training on large text corpora teaches the model general language understanding.
Fine-tuning adapts the pre-trained model to specific downstream tasks."""

model = train_mini_gpt(corpus, num_steps=200)

prompt = list("The transformer".encode("utf-8"))
output_tokens = generate(model, prompt, max_new_tokens=100, temperature=0.8)
generated_text = bytes(output_tokens).decode("utf-8", errors="replace")
print(f"\nGenerated: {generated_text}")
```

Il peut être utilisé comme un modèle de formation de 40 Go de données de formation et d'une architecture complète de 124 M de paramètres GPT-2. L'objectif n'est pas de la qualité de sortie, mais de pouvoir suivre chaque étape: intégrer recherche, calcul d'attention, prévisualisation, projection logique, prise en compte de valeur.

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-gpt-architecture-analyzer.md`, cette partie de la formule peut analyser l'architecture de chaque modèle GPT 风格模型的选择――输入模型卡 (输入模型卡) 模型卡) 模型卡 (输入模型卡) 模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡 (输入模型卡) 模型卡) 模型模型模型 (输入模型卡) 模型模型) 模型 (输入模型模型) 模型模型 (输入模型) 模型) 模型 (输入模型) 模型) 模型 (输入模型) 模型) 模型 (输入模型) 模型) 模型 (输入组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组

## 练习(Les exercices)

1. Pour modifier le modèle de 12 niveaux à 24 niveaux à 16 niveaux, les paramètres statistiques, la profondeur double de la largeur, c'est-à-dire la dimension d'emballage, double de la différence, c'est-à-dire la grandeur,

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$, remplaçant la première ligne de la ligne de réaction.

3. Dans la fonction de génération, rejoindre KV 缓存── la première fois avant de se propager, puis enregistrer chaque couche K、V 张量, puis terminer la réutilisation de la fonction.

4. 实现 top-k 采样, seulement considérer la probabilité la plus élevée de k 个词元; ainsi que top-p 采样,即核采样, 核采样), considérer la probabilité cumulée dépassant la plus petite quantité de p 词元集合──在温度 0.8 下比较 top-k=50与 top-p=0.95 的输出质量──

5. 构建训练损失曲线绘图器──训练1000步,绘画损失随步数变曲线──识别三个阶段:初速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练128维模型还是GPT-4,曲线形状都相同──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自回归（Autoregressive） | “一次生成一个词” | 每个输出词元都以此前所有词元为条件，模型预测 P(token_n \| token_0, ..., token_{n-1}) |
| 因果掩码（Causal mask） | “看不到未来” | 上三角位置为负无穷的矩阵，防止训练时关注未来位置 |
| 多头注意力（Multi-head attention） | “多种注意力模式” | 将 Q、K、V 拆成并行头，例如 GPT-2 的 12 个 64 维头，各头学习不同关系类型 |
| 键值缓存（KV Cache） | “缓存提速” | 保存此前词元已计算的键和值张量，避免自回归生成中的重复计算 |
| 预填充（Prefill） | “处理提示词” | 第一推理阶段，并行处理全部提示词词元，受 GPU FLOPS 算力限制 |
| 解码（Decode） | “生成词元” | 第二推理阶段，逐个生成词元，受 GPU 内存带宽限制 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入与输出投影头使用同一矩阵，在 GPT-2 中节省 38M 参数 |
| 残差连接（Residual connection） | “跳跃连接” | 将输入直接加到子层输出，x + sublayer(x)，使梯度能流经深层网络 |
| 层归一化（Layer normalization） | “归一化激活” | 沿特征维度归一化至均值 0、方差 1，并带可学习的缩放和偏置参数 |
| 交叉熵损失（Cross-entropy loss） | “预测错得有多厉害” | $-\log(\text{probability assigned to the correct next token})$，即正确下一词元概率的负对数，在所有位置上取平均，是标准大语言模型训练目标 |

## 延伸阅读(Profondir la lecture)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M à 1,5B 参数系列 GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  proposé le thème original Transformer de l' accroissement du point de concentration et de l' accroissement du point de concentration
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  comment utiliser 16K 张 GPU pour étendre l'architecture GPT à 405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- Pré-remplir, décoder et KV  analyse de la cache
