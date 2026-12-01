# 张量运算 (opérations de détection du débit)

> 张量(Tensor) est le langage commun entre les données et l'apprentissage profond.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De la réalisation de zéro soutien de forme, de longueur de pas, de ré-formation, de transfert et de la taille des éléments
- Règles de radiodiffusion, pour le calcul des volumes de données de différentes formes en cas de non-réplique
-  écrit pour le calcul des points, des matrices, des multiples, des extractions et des opérations de masse
- 追踪多头注意力(Multi-Head Attention) chaque étape de la forme exacte de la taille

## 问题(Le problème)

Vous avez construit un Transformer, avant de le faire passer, il semble pas de problème.`RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x768 and 512x768)`Vous avez ces formes, essayez de les changer, les résultats sont encore suggérés.`Expected 4D input (got 3D input)`Tu as ajouté une fois un uncoup, ailleurs encore une fois.

形状错误 (formato errors) est la faille la plus courante du code d'apprentissage profond. Il n'est pas difficile de le voir de façon conceptuelle: chaque type de calcul a une contrainte de forme.

矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵    矩阵                                                                                                                                                                    `(32, 3, 224, 224)`◊ avoir 12 points d'auto-attention (auto-attention)`(batch, heads, seq_len, head_dim)`◊ vous avez besoin d'une structure de données qui peut être étendue à n'importe quelle dimension, et son calcul peut être clairement combiné à toutes les dimensions.

## 核心概念 (Le concept)

### 什么是张量(Qu'est ce qu'un tensor est)

张量是 un ensemble de données de type unifié de plusieurs dimensions.**阶（Rank 或 Order）**, chaque dimension est appelée**轴（Axis）**Il y a une autre.**形状（Shape）**C'est un groupe, il y a des groupes de taille.

```mermaid
graph LR
    S["标量（Scalar）<br/>0 阶<br/>形状: ()"] --> V["向量（Vector）<br/>1 阶<br/>形状: (3,)"]
    V --> M["矩阵（Matrix）<br/>2 阶<br/>形状: (2,3)"]
    M --> T3["三维张量<br/>3 阶<br/>形状: (2,2,2)"]
    T3 --> T4["四维张量<br/>4 阶<br/>形状: (B,C,H,W)"]
```

Le nombre total d'éléments = multiplication de différentes dimensions.`(2, 3, 4)`包含 $2 \cdot 3 \cdot 4 = 24$Il y a des éléments.

### La forme de la quantité de données dans le profondeur de l'apprentissage

Selon la coutume, différents types de données répondent à des formes de volume spécifiques.

```mermaid
graph TD
    subgraph Vision["视觉（Vision）"]
        V1["(B, C, H, W)<br/>32, 3, 224, 224"]
    end
    subgraph NLP["自然语言处理（Natural Language Processing，NLP）"]
        N1["(B, T, D)<br/>16, 128, 768"]
    end
    subgraph Attention["注意力（Attention）"]
        A1["(B, H, T, D)<br/>16, 12, 128, 64"]
    end
    subgraph Weights["权重（Weights）"]
        W1["线性层（Linear）: (out, in)<br/>二维卷积（Conv2D）: (out_c, in_c, kH, kW)<br/>嵌入（Embedding）: (vocab, dim)"]
    end
```

PyTorch utilise NCHW (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage)  (Projecteur de chauffage) )  (Projecteur de chauffage)  (Projecteur de chauffage)  ()  ()  ()  () )  ()  ()  () )  () 

### 内存布局如何工作(Comment fonctionne la mise en page de la mémoire)

Deux dimensions sont une séquence de caractères dans l'enregistrement.**步幅（Strides）**Je vais vous dire combien d'éléments il faut sauter pour aller à chaque étape.

```mermaid
graph LR
    subgraph "行优先（Row-major，C 顺序）"
        R["a b c d e f<br/>步幅: (3, 1)"]
    end
    subgraph "列优先（Column-major，F 顺序）"
        C["a d b e c f<br/>步幅: (1, 2)"]
    end
```

转置(Transpose) ne déplace pas les données, mais échange pas de longueur, rendant la quantité de changement**非连续（Non-contiguous）**Les éléments de la même ligne ne sont plus proches de l'autre.

### 广播规则(Règles de diffusion)

广播让你无需复制数据就能运算不同形状张量. 将形状对齐:两维大小相等,或其中一个为 1 ,它们就兼容.

```text
张量 A:       (8, 1, 6, 1)
张量 B:          (7, 1, 5)
补齐后的 B:   (1, 7, 1, 5)
结果:         (8, 7, 6, 5)
```

### Einsum:通用张量运算 (Einsum: l'opération de tensor universel)

爱因斯坦求和用字母标记每个轴──出现在输入中但未出现在输出中轴会被求和;同时出现在输入和输出中轴则保留──

```mermaid
graph LR
    subgraph "矩阵乘法（matmul）: ik,kj -> ij"
        A["A(I,K)"] --> |"沿 k 求和"| C["C(I,J)"]
        B["B(K,J)"] --> |"沿 k 求和"| C
    end
```

关键模式:`i,i->`(Précédent de point)`i,j->ij`(extérieur, Produit extérieur)`ii->`Je suis là.`ij->ji`(transposé)`bij,bjk->bik`(Bateau de matrice, lot Matmul)`bhtd,bhsd->bhts`(attention)

```figure
tensor-broadcast
```

## 动手实现(Cachez-le)

Le code se trouve`code/tensors.py`                                                                                                                                                                                                                                                              `code/tensors.ts`La version portée de TypeScript imprime la même sortie.

```bash
python3 code/tensors.py
npx tsx code/tensors.ts
```

### 第 1 步:张量存储与步幅(Étapes 1: stockage par tension et étapes)

张量存储一个平数值列表以及形状元数据──步幅告诉索引逻辑如何将多维索引映射为平位置──

```python
class Tensor:
    def __init__(self, data, shape=None):
        if isinstance(data, (list, tuple)):
            self._data, self._shape = self._flatten_nested(data)
        elif isinstance(data, np.ndarray):
            self._data = data.flatten().tolist()
            self._shape = tuple(data.shape)
        else:
            self._data = [data]
            self._shape = ()

        if shape is not None:
            total = reduce(lambda a, b: a * b, shape, 1)
            if total != len(self._data):
                raise ValueError(
                    f"Cannot reshape {len(self._data)} elements into shape {shape}"
                )
            self._shape = tuple(shape)

        self._strides = self._compute_strides(self._shape)

    @staticmethod
    def _compute_strides(shape):
        if len(shape) == 0:
            return ()
        strides = [1] * len(shape)
        for i in range(len(shape) - 2, -1, -1):
            strides[i] = strides[i + 1] * shape[i + 1]
        return tuple(strides)
```

Pour la forme`(3, 4)`, pas de plus`(4, 1)`: avant de passer par 4 éléments, avant de passer par 1 élément.

### Section 2 - Réformation, compréhension et expansion

Resshape) change la forme sans changer l'ordre des éléments.`-1`, peut automatiquement déterminer la taille de cette dimension.

```python
t = Tensor(list(range(12)), shape=(2, 6))
r = t.reshape((3, 4))
r = t.reshape((-1, 3))
```

压缩(Squeeze)移除大小为 1 的轴,扩维,扩维,扩维,扩维,扩维,扩维,扩维,扩维,扩维,扩播至关重要:将偏置向量`(D,)`Accès aux données de masse`(B, T, D)`Il faut le développer.`(1, 1, D)`Il y a une autre.

```python
t = Tensor(list(range(6)), shape=(1, 3, 1, 2))
s = t.squeeze()
v = Tensor([1, 2, 3])
u = v.unsqueeze(0)
```

### 第 3 步: transposition avec axes transposition

转置交换两个轴──轴置换(Permute) Réclassifier tous les axes──Transformation entre NHWC et NHCHW est ainsi terminée──

```python
mat = Tensor(list(range(6)), shape=(2, 3))
tr = mat.transpose(0, 1)

t4d = Tensor(list(range(24)), shape=(1, 2, 3, 4))
perm = t4d.permute((0, 2, 3, 1))
```

转置或轴置后,张量在内存中不再连续. 转置或轴置后,张量在内存中不再连续.`view`会失败, devrait être utilisé `reshape`Ou d'abord`.contiguous()`Il y a une autre.

### 第 4 步:逐元素运算与归约(Étapes 4: Opérations et réductions par élément)

逐元素运算                                                                                                                                                                                                                                                             

```python
a = Tensor([[1, 2], [3, 4]])
b = Tensor([[10, 20], [30, 40]])
c = a + b
d = a * 2
s = a.sum(axis=0)
```

卷积神经网络 (CNN) dans le monde entier:`(B, C, H, W).mean(axis=[2, 3])` générer `(B, C)` La valeur moyenne des séquences de traitement des langues naturelles:`(B, T, D).mean(axis=1)` générer `(B, D)`Il y a une autre.

### 第 5 步: utiliser NumPy 广播(Étapes 5: La diffusion avec NumPy)

`demo_broadcasting_numpy()`函数 se trouve dans `tensors.py`Il y a eu une réflexion sur la situation actuelle.

```python
activations = np.random.randn(4, 3)
bias = np.array([0.1, 0.2, 0.3])
result = activations + bias

images = np.random.randn(2, 3, 4, 4)
scale = np.array([0.5, 1.0, 1.5]).reshape(1, 3, 1, 1)
result = images * scale

a = np.array([1, 2, 3]).reshape(-1, 1)
b = np.array([10, 20, 30, 40]).reshape(1, -1)
outer = a * b
```

通过广播计算两两距离:将 `(M, 2)`Réchauffement`(M, 1, 2)`,将 `(N, 2)`Réchauffement`(1, N, 2)`, suivant la phase diminuée, le carré, le long de l'axe final de l'expérience et du calcul du carré, le résultat est de forme`(M, N)`Il y a une autre.

### 第 6 步:Einsum 运算(Étape 6: opérations d'Einsum)

`demo_einsum()`et `demo_einsum_gallery()`函数逐一演示所有常见模式──

```python
a = np.array([1.0, 2.0, 3.0])
b = np.array([4.0, 5.0, 6.0])
dot = np.einsum("i,i->", a, b)

A = np.array([[1, 2], [3, 4], [5, 6]], dtype=float)
B = np.array([[7, 8, 9], [10, 11, 12]], dtype=float)
matmul = np.einsum("ik,kj->ij", A, B)

batch_A = np.random.randn(4, 3, 5)
batch_B = np.random.randn(4, 5, 2)
batch_mm = np.einsum("bij,bjk->bik", batch_A, batch_B)
```

Le coût de calcul de la contraction est le multiplicateur de tous les indices, y compris les indices de réserve et de demande.$B=32$- Je suis là.$I=128$- Je suis là.$J=64$- Je suis là.$K=128$`bij,bjk->bik`, besoin $32 \cdot 128 \cdot 64 \cdot 128 = 33{,}554{,}432$Je vais faire le calcul.

### 第 7 步: par l' einsum 实现注意力机制(Étapes 7: Mécanisme de l' attention par l' einsum)

`demo_attention_einsum()`La fonction a réalisé plusieurs attentes.

```python
B, H, T, D = 2, 4, 8, 16
E = H * D

X = np.random.randn(B, T, E)
W_q = np.random.randn(E, E) * 0.02

Q = np.einsum("bte,ek->btk", X, W_q)
Q = Q.reshape(B, T, H, D).transpose(0, 2, 1, 3)

scores = np.einsum("bhtd,bhsd->bhts", Q, K) / np.sqrt(D)
weights = softmax(scores, axis=-1)
attn_output = np.einsum("bhts,bhsd->bhtd", weights, V)

concat = attn_output.transpose(0, 2, 1, 3).reshape(B, T, E)
output = np.einsum("bte,ek->btk", concat, W_o)
```

Chaque étape est un calcul de la quantité: projeter (à travers un ensemble)  effectuer une répartition de l'attention (à travers un ensemble)       重塑 + 转置)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 实际应用(Utilisez-le)

### De la réalisation à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par rapport à la numérotation par le

| 运算 | 从零实现（Tensor 类） | NumPy |
|---|---|---|
| 创建 | `Tensor([[1,2],[3,4]])` | `np.array([[1,2],[3,4]])` |
| 重塑 | `t.reshape((3,4))` | `a.reshape(3,4)` |
| 转置 | `t.transpose(0,1)` | `a.T` 或 `a.transpose(0,1)` |
| 压缩 | `t.squeeze(0)` | `np.squeeze(a, 0)` |
| 求和 | `t.sum(axis=0)` | `a.sum(axis=0)` |
| 爱因斯坦求和 | 不适用 | `np.einsum("ij,jk->ik", a, b)` |

### De la réalisation à la PyTorch par rapport à la scratch par rapport à la PyTorch)

```python
import torch

t = torch.tensor([[1, 2, 3], [4, 5, 6]], dtype=torch.float32)
t.shape
t.stride()
t.is_contiguous()

t.reshape(3, 2)
t.unsqueeze(0)
t.transpose(0, 1)
t.transpose(0, 1).contiguous()

torch.einsum("ik,kj->ij", A, B)
```

PyTorch  augmenté l'auto-requisition ]] Autograd) ]] Traitement de graphiques ]] Unité de traitement graphique, GPU) support, ainsi que le processus de base 线性代数子 ]] 经过优化的 基础线性代数子程序 ]] Basic Linear Algebra Subprograms, BLAS) 内核──形状语义完全相同──理解从零实现的版本后,PyTorch's形状错误也就能看懂──

### Pour chaque couche de réseau neuronal comme une opération tensorique)

| 运算 | 张量形式 | Einsum |
|---|---|---|
| 线性层 | `Y = X @ W.T + b` | `"bd,od->bo"` + 偏置 |
| 注意力 QKV | `Q = X @ W_q` | `"btd,dh->bth"` |
| 注意力分数 | `Q @ K.T / sqrt(d)` | `"bhtd,bhsd->bhts"` |
| 注意力输出 | `softmax(scores) @ V` | `"bhts,bhsd->bhtd"` |
| 批量归一化（Batch Normalization） | `(X - mu) / sigma * gamma` | 逐元素运算 + 广播 |
| Softmax | `exp(x) / sum(exp(x))` | 逐元素运算 + 归约 |

## 交付成果(Envoyez-le)

本课产出两个可复用提示词(Prompt):

1. **`outputs/prompt-tensor-shapes.md`**Il est utilisé pour la mise en œuvre de la méthode de calcul de la quantité de données (comme la méthode de calcul de la quantité de données) et pour la mise en œuvre de la méthode de calcul de la quantité de données (comme la méthode de calcul de la quantité de données).

2. **`outputs/prompt-tensor-debugger.md`**Lorsque l'erreur de forme obstrue le progrès, il est possible de coller à n'importe quel élément de l'aide à l'IA.

## 练习(Les exercices)

1. **简单：重塑往返。**取形为 `(2, 3, 4)`Il est en train de se réformer.`(6, 4)`, revoir changer pour`(24,)`, dernière transformation `(2, 3, 4)`◊ imprimer 平数据, vérifier chaque étape ont maintenu l'ordre des éléments ◊

2. **中等：实现广播。**Pour`Tensor`类添加 `broadcast_to(shape)`方法,将大小为 1 的维度扩展到目标形状――然后修改 `_elementwise_op`, le faire en fonctionnement avant de se diffuser en mode automatique.`(3, 1)`et `(1, 4)`测试, résultat devrait être `(3, 4)`Il y a une autre.

3. **困难：从零构建 einsum。**实现基础的 `einsum(subscripts, *tensors)`函数, au moins support point积(`i,i->`)、矩阵乘法`ij,jk->ik`)、外积(`i,j->ij`) et le transfert`ij->ji`)── résoudre les lignes directrices, identifier les liens et les liens, parcourir tous les liens de liens.`np.einsum`Pour le contraste.

4. **困难：注意力形状追踪器。**编写一个函数,以 `batch_size`- Je suis là.`seq_len`- Je suis là.`embed_dim`et `num_heads`Pour l'entrée, imprimer plusieurs titres attention à chaque étape de la mise en forme:`demo_attention_einsum()`Le produit est exporté.

### 提示(Des conseils)

**练习 1。**Utilisation `list(range(24))`Construire une quantité de temps, afin que chaque élément puisse montrer sa propre position ∙`reshape`后, imprimer `flatten().to_list()`Il a vérifié si elle est toujours en ordre de 0 à 23.

**练习 2。** seulement lorsque deux dimensions de grandeur équivaut à 1 heure, cette dimension peut se répandre, donc d'abord vérifier cette règle, échouer, jeter une erreur.`(3, 1)`et `(1, 4)`, résultats de l' inspection `[i][j]`项是否等于 `a[i][0] + b[0][j]`, et il sera parfait par rapport au nombre de points.

**练习 3。**按 `->`拆分下标── apparaissant dans l'entrée mais non apparaissant dans l'entrée est la demande et l'indexation, donc la valeur de chaque lettre est ajoutée à la position de sortie── utiliser `np.allclose(mine, np.einsum(...))`Dans les petits ensembles de tests, il y a quatre situations:

**练习 4。**De l'attention à la taille`embed_dim // num_heads`開始,并断言 `embed_dim % num_heads == 0`                                                                                                                                                                                                                                                              `(batch_size, num_heads, seq_len, seq_len)`, s'il vous plaît, prenez en compte cette forme ainsi que `demo_attention_einsum()`La forme de l'impression pour vérifier votre sortie.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 张量（Tensor） | “维度更多的矩阵” | 类型统一，并定义了形状、步幅及运算的多维数组 |
| 阶（Rank） | “维度的数量” | 轴的数量。矩阵作为张量是 2 阶，这并不等于它在线性代数意义下的矩阵秩 |
| 形状（Shape） | “张量的大小” | 列出各轴大小的元组。`(2, 3)` 表示 2 行、3 列 |
| 步幅（Stride） | “内存如何布局” | 沿各轴前进一个位置需要跳过的元素数量 |
| 广播（Broadcasting） | “形状不同也能直接算” | 一组严格规则：从右对齐，维度大小必须相等或其中一个为 1 |
| 连续（Contiguous） | “张量处于正常状态” | 元素依照逻辑布局顺序存储在内存中，没有间隙或重排 |
| 爱因斯坦求和（Einsum） | “矩阵乘法的花式写法” | 通用记法，一行即可表达张量缩并、外积、迹或转置 |
| 视图（View） | “和重塑一样” | 共享同一内存缓冲区、但形状或步幅元数据不同的张量；对非连续数据会失败 |
| 缩并（Contraction） | “沿一个索引求和” | 对张量之间的共享索引相乘并求和、产生低阶结果的一般运算 |
| NCHW / NHWC | “PyTorch 与 TensorFlow 的格式” | 图像张量的内存布局惯例。NCHW 将通道放在空间维度之前，NHWC 则放在之后 |

## 延伸阅读(Profondir la lecture)

- [NumPy 广播](https://numpy.org/doc/stable/user/basics.broadcasting.html): contenant des exemples visuels
- [PyTorch 张量视图](https://pytorch.org/docs/stable/tensor_view.html): Quand peut-on utiliser la vidéo, quand copier les données
- [einops](https://github.com/arogozhnikov/einops): faire la taille de la boîte plus facile à lire et plus sûre
- [图解 Transformer](https://jalammar.github.io/illustrated-transformer/): forme de la quantité de mouvement dans le processus de l'attention visuelle
- [NumPy 中的爱因斯坦求和](https://numpy.org/doc/stable/reference/generated/numpy.einsum.html): complet 文档及示例
