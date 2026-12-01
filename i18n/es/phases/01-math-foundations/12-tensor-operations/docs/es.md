# 张量运算 (Operaciones de tensión)

> 张量(Tensor) es el lenguaje común entre datos y aprendizaje profundo.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el logro de cero de la forma, la amplitud, la reposición, la transformación y el cálculo de los elementos
- 应用广播(Broadcasting) Reglas, para realizar un cálculo de la cantidad de datos de diferentes formas en caso de no duplicación
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 追踪多头注意力(Multi-Head Attention) Cada paso de la forma exacta de la cantidad de

## 问题(El problema)

Usted construyó un Transformer, y luego lo hizo.`RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x768 and 512x768)`You着这些形状,试转置,结果又提示 `Expected 4D input (got 3D input)`✿ Tú añadas una vez uncres, otros lugares otra vez salió mal✿

形状錯誤 es la defectos más comunes en el código de aprendizaje profundo. Desde el concepto no es difícil: cada tipo de cálculo tiene un formato limitado. Contrato de forma, pero los problemas se superponen rápidamente.

La matriz de procesamiento de dos grupos de objetos tiene dos relaciones entre ellos, pero los datos reales no pueden ser colocados en una estructura de dos dimensiones.`(32, 3, 224, 224)`◊ tiene 12 cabezas de auto-atención (auto-atención)`(batch, heads, seq_len, head_dim)`◊ necesitas una estructura de datos que pueda extenderse a cualquier dimensión y su cálculo puede ser claramente combinado en todas las dimensiones.

## 核心概念 (El concepto)

### ¿Qué es un tensor?

张量是数据类型统一的多维数值数组── se llama cantidad de dimensiones**阶（Rank 或 Order）**, cada dimensión se llama**轴（Axis）**¿Qué es eso?**形状（Shape）**Es un grupo, lista de cada eje en tamaño.

```mermaid
graph LR
    S["标量（Scalar）<br/>0 阶<br/>形状: ()"] --> V["向量（Vector）<br/>1 阶<br/>形状: (3,)"]
    V --> M["矩阵（Matrix）<br/>2 阶<br/>形状: (2,3)"]
    M --> T3["三维张量<br/>3 阶<br/>形状: (2,2,2)"]
    T3 --> T4["四维张量<br/>4 阶<br/>形状: (B,C,H,W)"]
```

El número total de elementos = cada dimensión de la forma.`(2, 3, 4)`包含 $2 \cdot 3 \cdot 4 = 24$个元素── es el mismo.

### Forma de la tensión en el aprendizaje profundo)

Según la costumbre, diferentes tipos de datos se adaptan a una forma de volumen específica.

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

PyTorch utiliza NCHW (NCHW) (Primeridad de la vía, Canales-Primeros) (TensorFlow) 默认使用 NHWC (Primer vía, Canales-Last) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot no coincide) (Bujot) (Bujot) (Bujot) (Bujot) (Bajot) (Bajot) (Bajot) (Bajot) (Bajot)

### 内存布局如何工作(Cómo funciona el diseño de memoria)

Dos dimensiones en la memoria son una serie de dimensiones.**步幅（Strides）**Te diré, en cada paso que se mueve, se necesitan saltar muchos elementos.

```mermaid
graph LR
    subgraph "行优先（Row-major，C 顺序）"
        R["a b c d e f<br/>步幅: (3, 1)"]
    end
    subgraph "列优先（Column-major，F 顺序）"
        C["a d b e c f<br/>步幅: (1, 2)"]
    end
```

转置(Transpose) no se mueve datos, sino que se intercambia el tamaño, haciendo que la cantidad de datos sea cambiada**非连续（Non-contiguous）**El mismo elemento en la memoria ya no se encuentra en el mismo.

### 广播规则(Reglas de la radiodifusión)

广播让你无需复制数据就能运算对不同形状的张量进行运算.

```text
张量 A:       (8, 1, 6, 1)
张量 B:          (7, 1, 5)
补齐后的 B:   (1, 7, 1, 5)
结果:         (8, 7, 6, 5)
```

### Einsum:通用张量运算 (Einsum: la operación universal del tensor)

爱因斯坦求和用字母标记每个轴──出现在输入中,但未出现在输出中轴会被求和;同时出现在输入和输出中轴则保留──

```mermaid
graph LR
    subgraph "矩阵乘法（matmul）: ik,kj -> ij"
        A["A(I,K)"] --> |"沿 k 求和"| C["C(I,J)"]
        B["B(K,J)"] --> |"沿 k 求和"| C
    end
```

关键模式:`i,i->`(点积,Dot Producto)`i,j->ij`(Exterior, producto externo)`ii->`(Mire, Traza)`ij->ji`(transitivo)`bij,bjk->bik`(Botámia de matas, Batch Matmul)`bhtd,bhsd->bhts`(atención)

```figure
tensor-broadcast
```

## 动手实现(Construirlo)

代码位于                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `code/tensors.py` Cada paso está dirigido a la realización de uno de ellos`code/tensors.ts`La versión de TypeScript 移植 se imprimirá el mismo output.

```bash
python3 code/tensors.py
npx tsx code/tensors.ts
```

### 第 1 步:张量存储与步幅(Pase 1: almacenamiento y pasos de tensión)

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

对于形状  por el que se trata de la forma`(3, 4)`, el paso es `(4, 1)`: anterior entrada se ha saltado 4 elementos, anterior entrada se ha saltado 1 elemento.

### Paso 2: Reforma, apretar, desprender)

重塑(Reshape) cambiar la forma sin cambiar el orden de los elementos.`-1`, puede deducir automáticamente la dimensión de la dimensión.

```python
t = Tensor(list(range(12)), shape=(2, 6))
r = t.reshape((3, 4))
r = t.reshape((-1, 3))
```

压缩(Squeeze)移除大小为 1 的轴,扩维(Unsqueeze)则插入一个这样的轴──扩维对广播至关重要:将偏置向量 `(D,)`Adición a datos de la cantidad`(B, T, D)`Lo que hace falta es que se expanda.`(1, 1, D)`¿Qué es eso?

```python
t = Tensor(list(range(6)), shape=(1, 3, 1, 2))
s = t.squeeze()
v = Tensor([1, 2, 3])
u = v.unsqueeze(0)
```

### Se trata de un proceso de transmutación de la información.

转置交换两个轴──轴置换(Permute) volver a排列所有轴──NCHW y NHWC 之间的转换就是这样完成的──

```python
mat = Tensor(list(range(6)), shape=(2, 3))
tr = mat.transpose(0, 1)

t4d = Tensor(list(range(24)), shape=(1, 2, 3, 4))
perm = t4d.permute((0, 2, 3, 1))
```

转置或轴置后,张量在内存中不再连续.`view`会失败, debería cambiarse `reshape`O primero se utiliza`.contiguous()`¿Qué es eso?

### 第 4 步:逐元素运算与归约(4o paso: operaciones y reducciones según los elementos)

逐元素运算                                                                                                                                                                                                                                                             

```python
a = Tensor([[1, 2], [3, 4]])
b = Tensor([[10, 20], [30, 40]])
c = a + b
d = a * 2
s = a.sum(axis=0)
```

卷积神经网络 (CNN) en el que se encuentra el total de la red neuronal de la conversión (global average pooling):`(B, C, H, W).mean(axis=[2, 3])` producirse `(B, C)` La media de los procesos de tratamiento de lenguaje natural:`(B, T, D).mean(axis=1)` producirse `(B, D)`¿Qué es eso?

### 第 5 步: usar NumPy 广播(Pase 5: Radiodifusión con NumPy)

`demo_broadcasting_numpy()`函数 se encuentra en `tensors.py`, mostró el modelo central.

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

通过广播计算两两距离:将 `(M, 2)`La carga de la carga`(M, 1, 2)`,将 `(N, 2)`La carga de la carga`(1, N, 2)`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`(M, N)`¿Qué es eso?

### 第 6 步:Einsum 运算(Etapia 6: Operaciones de Einsum)

`demo_einsum()`Y `demo_einsum_gallery()`函数逐一演示所有常见模式──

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

缩并(Contracción) de los costes de cálculo es la multiplicidad de todos los índices de tamaño, incluyendo la retención y la demanda de índices.$B=32$¿Qué es esto?$I=128$¿Qué es esto?$J=64$¿Qué es esto?$K=128$de la `bij,bjk->bik`, necesita $32 \cdot 128 \cdot 64 \cdot 128 = 33{,}554{,}432$Cuenta con el número de pasajes.

### Paso 7: Mecanismo de atención a través del ensum

`demo_attention_einsum()`函数端到端 logró múltiples atenciones。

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

Cada paso es un proyecto (por un mismo tiempo)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

## 实际应用(Use It)

### Desde零 realizado con NumPy en comparación con Scratch vs NumPy)

| 运算 | 从零实现（Tensor 类） | NumPy |
|---|---|---|
| 创建 | `Tensor([[1,2],[3,4]])` | `np.array([[1,2],[3,4]])` |
| 重塑 | `t.reshape((3,4))` | `a.reshape(3,4)` |
| 转置 | `t.transpose(0,1)` | `a.T` 或 `a.transpose(0,1)` |
| 压缩 | `t.squeeze(0)` | `np.squeeze(a, 0)` |
| 求和 | `t.sum(axis=0)` | `a.sum(axis=0)` |
| 爱因斯坦求和 | 不适用 | `np.einsum("ij,jk->ik", a, b)` |

### Desde零 realizando con PyTorch en comparación con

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

PyTorch  aumentó la solicitud automática de dirección  Autograd  Procesador de gráficos  Unidad de procesamiento gráfico  GPU  Apoyo, así como por el proceso de optimización de la base    Básicos subprogramas de álgebra lineal  BLAS  Núcleo                                                                                                                                                                                                                       

### 将每个神经网络层视为张量运算 (cada capa de red neuronal como una operación tensora)

| 运算 | 张量形式 | Einsum |
|---|---|---|
| 线性层 | `Y = X @ W.T + b` | `"bd,od->bo"` + 偏置 |
| 注意力 QKV | `Q = X @ W_q` | `"btd,dh->bth"` |
| 注意力分数 | `Q @ K.T / sqrt(d)` | `"bhtd,bhsd->bhts"` |
| 注意力输出 | `softmax(scores) @ V` | `"bhts,bhsd->bhtd"` |
| 批量归一化（Batch Normalization） | `(X - mu) / sigma * gamma` | 逐元素运算 + 广播 |
| Softmax | `exp(x) / sum(exp(x))` | 逐元素运算 + 归约 |

## 交付成果(Envío)

本课产出两个可复用提示词(Prompt):

1. **`outputs/prompt-tensor-shapes.md`**Para el sistema de control de la cantidad de formas no coinciden, se utiliza un tablero de decisiones de los diferentes tipos de cálculo de la cantidad de datos, así como un tablero de control de la cantidad de datos.

2. **`outputs/prompt-tensor-debugger.md`**Cuando el error de forma se impide en el progreso, se puede pegar a cualquier persona de la IA.

## 练习(Ejercicios)

1. **简单：重塑往返。**取形为 `(2, 3, 4)`La cantidad de la que se replantea.`(6, 4)`, re-变为 `(24,)`, última transformación`(2, 3, 4)`◊ Imprimir 平数据, verificar cada paso todos los elementos se mantienen en orden.

2. **中等：实现广播。**Por lo tanto ,`Tensor`类添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `broadcast_to(shape)`方法,将大小为 1 的维度扩展到目标形状――然后修改 `_elementwise_op`, hacer que en el operador pre automática`(3, 1)`Y `(1, 4)`测试, resultados deben ser`(3, 4)`¿Qué es eso?

3. **困难：从零构建 einsum。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `einsum(subscripts, *tensors)`函数, al menos apoyo`i,i->`)、矩阵乘法`ij,jk->ik`)、外积(`i,j->ij`) y la transformación`ij->ji`)── resolver los siguientes símbolos, identificar los índices, recorrer todos los índices ‖`np.einsum`En comparación.

4. **困难：注意力形状追踪器。**编写一个函数,以 `batch_size`¿Qué es esto?`seq_len`¿Qué es esto?`embed_dim`Y `num_heads`Para la entrada, imprimir múltiples cabezas de atención forma exacta de cada paso: entrada, Q/K/V  proyección, desmontación, concentración, peso, aumento de peso, demanda y combinación de cabezas, salida de proyección,`demo_attention_einsum()`De la exportación de pruebas.

### 提示(Intigo)

**练习 1。**Uso `list(range(24))` Construir 张量, para que cada elemento pueda mostrar su propia posición`reshape`后,打印 `flatten().to_list()`Y comprobar si todavía está en orden de 0 a 23..

**练习 2。**Sólo cuando dos dimensiones de tamaño igual o uno de ellos es de 1 hora, esa dimensión puede ser ampliada, por lo que primero revisar esta regla, cuando falla lanzar un error.`(3, 1)`Y `(1, 4)`, resultados de la inspección`[i][j]`¿Se igual a 项`a[i][0] + b[0][j]`, y el resultado completo en comparación con el número de personas.

**练习 3。**按  `->`拆分下标── aparece en la entrada pero no aparece en la salida es la búsqueda y la indicación, por lo tanto, en todas las letras el valor de cada letra se agrega y el resultado se agrega a la salida.`np.allclose(mine, np.einsum(...))`En pequeños grupos de probabilidad, se pueden probar estas cuatro situaciones:

**练习 4。**Desde la atención del cerebro`embed_dim // num_heads`开始,并断言 `embed_dim % num_heads == 0`                                                                                                                                                                                                                                                              `(batch_size, num_heads, seq_len, seq_len)`, por favor, tenga en cuenta esta forma y`demo_attention_einsum()`Impresión de la forma para revisar su salida.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [NumPy 广播](https://numpy.org/doc/stable/user/basics.broadcasting.html):contenido ejemplos visibles de normas
- [PyTorch 张量视图](https://pytorch.org/docs/stable/tensor_view.html)Cuando se puede usar la vista, cuando se puede copiar datos
- [einops](https://github.com/arogozhnikov/einops): hacer que la cantidad de material se vuelva más fácil de leer y más seguro
- [图解 Transformer](https://jalammar.github.io/illustrated-transformer/): forma de la cantidad de volumen que se moviliza en el proceso de la observación
- [NumPy 中的爱因斯坦求和](https://numpy.org/doc/stable/reference/generated/numpy.einsum.html): completo conjunto 文档及示例
