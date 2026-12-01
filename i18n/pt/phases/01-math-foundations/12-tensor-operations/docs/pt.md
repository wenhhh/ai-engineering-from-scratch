# 张量运算(Operações de tensão)

> 张量(Tensor) é uma linguagem comum entre dados e aprendizagem profunda.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir do zero, a quantidade de formas, de dimensões, de reformulação, de transformação e de operação de cada elemento
- 应用广播(Broadcasting) Regras, em caso de não-reprodução de dados, para o cálculo de quantidades de diferentes formas
- 编写用于点积、矩阵乘法、外积和批量运算的爱因斯坦求和(Einstein Summation, Einsum) expressão
- 追踪多头注意力(Multi-Head Attention) Cada passo de forma precisa

## 问题(O problema)

Você construiu um Transformador, antes de transmitir o Passado para a frente, parece que não há problema.`RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x768 and 512x768)`You着这些形状,试试转置,结果又提示 `Expected 4D input (got 3D input)`Você adiciona uma vez de não ser apertado, noutros lugares, outra vez saiu errado.

形状錯誤 é a falha mais comum no código de aprendizagem profunda. Não é difícil de ver conceptualmente: cada tipo de cálculo tem um formato limitado.

矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵处理 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵 矩阵   矩阵 矩阵      矩阵              矩                                                                                                                                                           `(32, 3, 224, 224)`◊ tem 12 cabeças de auto-atenção (Self-Attention)`(batch, heads, seq_len, head_dim)`◊ Você precisa de uma estrutura de dados que possa se propagar a qualquer dimensão, e seu cálculo pode ser claramente combinado em todas as dimensões.

## 核心概念 (O conceito)

### 什么是张量(O que é um tensor)

张量是数据类型统一的多维数值数组――number of dimensions é chamado de**阶（Rank 或 Order）**, cada dimensão é chamada**轴（Axis）**- Não.**形状（Shape）**É um grupo, lista de cada eixo.

```mermaid
graph LR
    S["标量（Scalar）<br/>0 阶<br/>形状: ()"] --> V["向量（Vector）<br/>1 阶<br/>形状: (3,)"]
    V --> M["矩阵（Matrix）<br/>2 阶<br/>形状: (2,3)"]
    M --> T3["三维张量<br/>3 阶<br/>形状: (2,2,2)"]
    T3 --> T4["四维张量<br/>4 阶<br/>形状: (B,C,H,W)"]
```

Elementos de número total = dimensões de grandeza multiplicidade.`(2, 3, 4)`包含 $2 \cdot 3 \cdot 4 = 24$个元素──

### Forma de tensor em aprendizado profundo)

De acordo com o costume, diferentes tipos de dados correspondem a formas de quantidade de dados específicas.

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

PyTorch utiliza NCHW (NCHW) (Primar caminho, Canais-primeiro) (TensorFlow) 默认使用 NHWC (Primar caminho, Canais-ltimo) (Blows incompatíveis) (Blows incompatíveis)

### 内存布局如何工作(Como funciona o layout da memória)

O número 2 é uma sequência de números em memória.**步幅（Strides）**Diz-te, em cada passo que se move, precisam saltar uns elementos.

```mermaid
graph LR
    subgraph "行优先（Row-major，C 顺序）"
        R["a b c d e f<br/>步幅: (3, 1)"]
    end
    subgraph "列优先（Column-major，F 顺序）"
        C["a d b e c f<br/>步幅: (1, 2)"]
    end
```

转置(Transpose) não move dados, mas trocar passo, fazendo a quantidade mudar para**非连续（Non-contiguous）**O mesmo elemento em memória não se encontra mais próximo.

### 广播规则(Regras de transmissão)

广播让你无需复制数据就能对不同形状的张量进行运算.

```text
张量 A:       (8, 1, 6, 1)
张量 B:          (7, 1, 5)
补齐后的 B:   (1, 7, 1, 5)
结果:         (8, 7, 6, 5)
```

### Einsum:通用张量运算 ((Einsum: a operação universal de tensor)

爱因斯坦求和用字母标记每个轴──出现在输入中,但未出现在输出中轴会被求和;同时出现在输入和输出中轴则保留──

```mermaid
graph LR
    subgraph "矩阵乘法（matmul）: ik,kj -> ij"
        A["A(I,K)"] --> |"沿 k 求和"| C["C(I,J)"]
        B["B(K,J)"] --> |"沿 k 求和"| C
    end
```

关键模式:`i,i->`(点积,Dot Product)`i,j->ij`(Exterior, Produto externo)`ii->`- Não, não.`ij->ji`(transmissão)`bij,bjk->bik`(Botão de Matmul)`bhtd,bhsd->bhts`(注意力分数)

```figure
tensor-broadcast
```

## 动手实现(Construir)

- Não .`code/tensors.py` Cada passo é um dos principais aspectos da realização.`code/tensors.ts`No meio, a versão TypeScript 移植 irá imprimir o mesmo output.

```bash
python3 code/tensors.py
npx tsx code/tensors.ts
```

### 第 1 步:张量存储与步幅(Passo 1: armazenamento de tensão e passos)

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

对于形状 `(3, 4)`, passo em passo é `(4, 1)`: anterior entrada um linha saltou 4 elementos, anterior entrada um linha saltou 1 elemento.

### 第 2 步:重塑、压缩和扩维(Passo 2: Reformar, apertar, desapertar)

重塑(Reshape) alterar a forma sem alterar a ordem dos elementos.`-1`, pode deduzir automaticamente a dimensão.

```python
t = Tensor(list(range(12)), shape=(2, 6))
r = t.reshape((3, 4))
r = t.reshape((-1, 3))
```

压缩(Squeeze)移除大小为 1 的轴,扩维(Unsqueeze)则插入一个这样的轴──扩维对广播至关重要:将偏置向量 `(D,)`Adição a dados de volume`(B, T, D)`É preciso ampliá-lo.`(1, 1, D)`- Não.

```python
t = Tensor(list(range(6)), shape=(1, 3, 1, 2))
s = t.squeeze()
v = Tensor([1, 2, 3])
u = v.unsqueeze(0)
```

### 第 3 步:转置与轴置换(Passo 3: Transponha e permuta)

转置交换两个轴──轴置换(Permute) re排列所有轴──NCHW e NHWC 之间的转换就是这样完成的──

```python
mat = Tensor(list(range(6)), shape=(2, 3))
tr = mat.transpose(0, 1)

t4d = Tensor(list(range(24)), shape=(1, 2, 3, 4))
perm = t4d.permute((0, 2, 3, 1))
```

转置或轴置后,张量在内存中不再连续. 转置或轴置后,张量在内存中不再连续. 转置或轴置后,张量在内存中不再连续. 转置或轴置后,张量在内存中不再连续. 转置或轴置后,张量在内存中不再连续. 转置后,张量在内存中不再连续.`view`会失败, deve ser usado`reshape`Ou primeiro`.contiguous()`- Não.

### 第 4 步:逐元素运算与归约(Étap 4: Operações e reduções por elementos)

逐元素运算                                                                                                                                                                                                                                                             

```python
a = Tensor([[1, 2], [3, 4]])
b = Tensor([[10, 20], [30, 40]])
c = a + b
d = a * 2
s = a.sum(axis=0)
```

卷积神经网络 (CNN) 卷积神经网络 (Convolutional Neural Network) 卷积神经网络 (CNN) 卷积神经网络 (Convolutional Neural Network,CNN) 卷积神经网络 (Convolutional Neural Network,CNN) 卷积神经网络 (Convolutional Neural Network,CNN) 卷积神经网络) 卷积神经网络 (Convolutional Neural Network,CNN) 卷积神经网络 (Convolutional Neural Network,CNN) 卷积神经网络) 卷积神经网络 (Convolutional Neural Network,CNN) 卷积神经网络,CNN) 中全局平均池化 (Global Average Pooling):`(B, C, H, W).mean(axis=[2, 3])` produzir `(B, C)` Processamento de linguagem natural:`(B, T, D).mean(axis=1)` produzir `(B, D)`- Não.

### 第 5 步: usar NumPy 广播(Passo 5: Transmissão com NumPy)

`demo_broadcasting_numpy()`Função está localizada`tensors.py`, demonstrou o modelo central.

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

通过广播计算两两距离:将 `(M, 2)`Gravatura`(M, 1, 2)`,将 `(N, 2)`Gravatura`(1, N, 2)`, a seguir fase reduzida, quadrada, ao longo do último eixo de procura e de`(M, N)`- Não.

### 第 6 步:Einsum 运算(Passo 6: operações de Einsum)

`demo_einsum()`和 `demo_einsum_gallery()`Função por exemplo:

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

O custo de cálculo da contracção é a multiplicidade de todos os índices, incluindo os índices de retenção e procura.$B=32$- Não.$I=128$- Não.$J=64$- Não.$K=128$de `bij,bjk->bik`, necessária $32 \cdot 128 \cdot 64 \cdot 128 = 33{,}554{,}432$Próximo aumento de carga:

### 第 7 步: através do einsum 实现注意力机制(Passo 7: Mecanismo da atenção através do einsum)

`demo_attention_einsum()`Função de um ponto a outro realizou uma atenção múltipla.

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

Cada passo é um 张量运算:投影(通过 einsum 进行矩阵乘法) 、拆分注意力头(重塑 + 转置) 、计算注意力分数(通过 einsum 进行批量矩阵乘法) 加权求和(通过 einsum 进行批量矩阵乘法) 、合并注意力头(转置 + 重塑) 、输出投影(通过 einsum 进行矩阵乘法) ⋅

## 实际应用(Use It)

### Desde zero realizando em relação ao número de números (Scratch vs NumPy)

| 运算 | 从零实现（Tensor 类） | NumPy |
|---|---|---|
| 创建 | `Tensor([[1,2],[3,4]])` | `np.array([[1,2],[3,4]])` |
| 重塑 | `t.reshape((3,4))` | `a.reshape(3,4)` |
| 转置 | `t.transpose(0,1)` | `a.T` 或 `a.transpose(0,1)` |
| 压缩 | `t.squeeze(0)` | `np.squeeze(a, 0)` |
| 求和 | `t.sum(axis=0)` | `a.sum(axis=0)` |
| 爱因斯坦求和 | 不适用 | `np.einsum("ij,jk->ik", a, b)` |

### Desde zero realizando em relação a PyTorch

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

PyTorch  aumentou a auto-requerência de instrução  Autograd  Processador de gráficos  Graphics Processing Unit, GPU  Support, bem como através de optimização de base  Linear代数子程序  Básicos Subprogramas de Álgebra Linear, BLAS 内核──形状语义完全相同── compreender de zero implementação  Versione posterior, o formato de Python  Error também é possível ver entender──

### 将每个神经网络层视为张量运算 (cada camada de rede neural como uma operação tensor)

| 运算 | 张量形式 | Einsum |
|---|---|---|
| 线性层 | `Y = X @ W.T + b` | `"bd,od->bo"` + 偏置 |
| 注意力 QKV | `Q = X @ W_q` | `"btd,dh->bth"` |
| 注意力分数 | `Q @ K.T / sqrt(d)` | `"bhtd,bhsd->bhts"` |
| 注意力输出 | `softmax(scores) @ V` | `"bhts,bhsd->bhtd"` |
| 批量归一化（Batch Normalization） | `(X - mu) / sigma * gamma` | 逐元素运算 + 广播 |
| Softmax | `exp(x) / sum(exp(x))` | 逐元素运算 + 归约 |

## 交付成果(Enviá-lo)

本课产出两可复用提示词(Prompt):

1. **`outputs/prompt-tensor-shapes.md`**Para uso no sistema de regulação de quantidades de dados, o formulário de decisão de um sistema de regulação de dados é utilizado para determinar a quantidade de dados que são utilizados.

2. **`outputs/prompt-tensor-debugger.md`**Quando o erro de forma obstruir o progresso, pode ser coletado a qualquer um dos segmentos de ajuda da IA.

## 练习(Exercícios)

1. **简单：重塑往返。**取形为 `(2, 3, 4)`De forma a transformá-lo em um novo mundo.`(6, 4)`, re-transformá-lo`(24,)`, última mudança `(2, 3, 4)`◊ Impressão 平数据, verificação em cada passo mantém o seu pedido.

2. **中等：实现广播。**Por`Tensor`类添加 `broadcast_to(shape)`方法,将大小为 1 的维度扩展到目标形状――然后修改 `_elementwise_op`, fazendo-o em operação pré automática`(3, 1)`和 `(1, 4)`测试, resultados devem ser`(3, 4)`- Não.

3. **困难：从零构建 einsum。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `einsum(subscripts, *tensors)`Função, pelo menos apoiar ponto积(`i,i->`(Representação de um grupo de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos)`ij,jk->ik`)、外积(`i,j->ij`) e a transferência`ij->ji`)── resolver os seguintes caracteres, identificar os índices, percorrer todos os índices ‖`np.einsum`Comparado.

4. **困难：注意力形状追踪器。**编写一个函数,以 `batch_size`- Não.`seq_len`- Não.`embed_dim`和 `num_heads`Para inserir, imprimir várias cabeças de atenção forma precisa de cada passo: inserir, Q/K/V  projeção, desmontar,`demo_attention_einsum()`O que é o resultado?

### 提示(Pensas)

**练习 1。**Utilização `list(range(24))`Construir quantidade de energia, para que cada elemento possa mostrar sua própria posição.`reshape`后, impressão `flatten().to_list()`E verificar se ainda está em ordem de 0 a 23.

**练习 2。**Só quando duas dimensões são grandes ou uma delas é de 1 hora, essa dimensão pode ser divulgada, portanto, primeiro verifique essa regra, quando falha, lance um erro.`(3, 1)`和 `(1, 4)`, resultados da inspecção`[i][j]`项是否等于 `a[i][0] + b[0][j]`,并将完整结果与NumPy对比――

**练习 3。**按 `->`拆分下标── aparece na entrada, mas não aparece na saída, as letras são quer e índice, portanto, através de cada letra, todos os valores de cada letra serão adicionados à posição de saída── usar `np.allclose(mine, np.einsum(...))`Em pequenos grupos de probabilidade, estes quatro casos são:

**练习 4。**De atenção para o grande`embed_dim // num_heads`Começa,并断言`embed_dim % num_heads == 0`                                                                                                                                                                                                                                                              `(batch_size, num_heads, seq_len, seq_len)`, por favor, veja esta forma e`demo_attention_einsum()`Impressão para verificar o seu produto.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [NumPy 广播](https://numpy.org/doc/stable/user/basics.broadcasting.html)Contém: normas de exemplos visíveis
- [PyTorch 张量视图](https://pytorch.org/docs/stable/tensor_view.html)Quando podemos usar vídeos, quando podemos copiar dados
- [einops](https://github.com/arogozhnikov/einops): fazer a quantidade de material de reposição mais fácil de ler e mais segura
- [图解 Transformer](https://jalammar.github.io/illustrated-transformer/): forma de volume de movimento no processo de observação
- [NumPy 中的爱因斯坦求和](https://numpy.org/doc/stable/reference/generated/numpy.einsum.html):完整的 einsum 文档及示例
