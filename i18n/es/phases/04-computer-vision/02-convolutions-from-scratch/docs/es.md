# Desde零实现卷积(Convoluciones desde cero)

> El roll积 es una pequeña capa de conexión de todo el movimiento de la imagen, compartiendo el mismo grupo de peso en cada posición.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 4 第 01 课（图像基础）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

-  Solo con NumPy desde el cero para implementar volúmenes de dimensiones, incluyendo versiones de circuitos de implantes y dimensiones `im2col` versión
-  calcular cualquier tamaño de entrada 卷积核大小 填充和步幅组合下输出空间尺寸,并解释公式 `(H - K + 2P) / S + 1`De acuerdo con
- Hand工设计卷积核 ([[边缘]],模糊、化、Sobel), explicar por qué cada uno de ellos produce un modo de activación correspondiente
- En el caso de los volúmenes, el volumen de la carga se puede calcular en un rollo de carga.

## 问题(El problema)

Para 224x224 de imágenes RGB utilizan la totalidad de la conexión, cada neurona necesita 224 * 224 * 3 = 150,528 de peso de entrada. Sólo una contiene 1.000 unidades de la capa oculta, ya tiene 1.5 mil millones de parámetros, en este momento todavía no ha aprendido ningún contenido útil.

El modelo de imagen requiere dos características:**平移等变性（Translation equivariance）**, es decir, la entrada en la misma medida que la salida en la misma medida; y**参数共享（Parameter sharing）**, es decir, el mismo detector de características funciona en todas las posiciones.

卷积并不是 un proceso de aprendizaje profundo. 卷积并不是 un proceso de aprendizaje profundo. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de aprendizaje profundo. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de aprendizaje profundo. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de aprendizaje profundo. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de aprendizaje profundo. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de compresión de datos. 卷积并不是 un proceso de compresión de datos.

## 概念(El concepto)

### Un solo núcleo, deslizándose)

Cuadro de volumen utiliza una pequeña matriz de peso de un núcleo de volumen llamado núcleo de cálculo, que permite que se mueva en cada posición y se calcula por cada elemento multiplicado por el mismo.

```mermaid
flowchart LR
    subgraph IN["输入 (H x W)"]
        direction LR
        I1["5 x 5 图像"]
    end
    subgraph K["卷积核 (3 x 3)"]
        K1["学习得到的<br/>权重"]
    end
    subgraph OUT["输出 (H-2 x W-2)"]
        O1["3 x 3 特征图"]
    end
    I1 --> |"滑动卷积核<br/>在每个位置<br/>计算点积"| O1
    K1 --> O1

    style IN fill:#dbeafe,stroke:#2563eb
    style K fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

A continuación se muestra un ejemplo concreto de 5x5 输入上使用 3x3 卷积核 (no llenado, paso en 1):

```
输入 X (5 x 5)：               卷积核 W (3 x 3)：

  1  2  0  1  2                   1  0 -1
  0  1  3  1  0                   2  0 -2
  2  1  0  2  1                   1  0 -1
  1  0  2  1  3
  2  1  1  0  1

卷积核遍历每个有效的 3 x 3 窗口。输出 Y 为 3 x 3：

 Y[0,0] = sum( W * X[0:3, 0:3] )
 Y[0,1] = sum( W * X[0:3, 1:4] )
 Y[0,2] = sum( W * X[0:3, 2:5] )
 Y[1,0] = sum( W * X[1:4, 0:3] )
 ... 依此类推
```

En esta fórmula**共享权重、局部性和滑动窗口**Es todo un pensamiento central. El resto de trabajo es la dirección y la gestión de la dimensión.

### 输出尺寸公式 (formula de tamaño de salida)

给定输入空间尺寸 `H`、卷积核大小  卷积核大小 `K`、 llenar `P`Y la longitud`S`¿Qué es esto ?

```math
H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1
```

Remememoró esta fórmula. Cuando diseña cada tipo de arquitectura, usted calcula varias veces.

| 场景 | H | K | P | S | H_out |
|----------|---|---|---|---|-------|
| 有效卷积，无填充 | 32 | 3 | 0 | 1 | 30 |
| 同尺寸卷积（保持尺寸） | 32 | 3 | 1 | 1 | 32 |
| 下采样 2 倍 | 32 | 3 | 1 | 2 | 16 |
| 2x2 池化 | 32 | 2 | 0 | 2 | 16 |
| 大感受野 | 32 | 7 | 3 | 2 | 16 |

同尺寸填充同填充同填充是指选择$P$,使 $S = 1$时    tiempo$H_{\text{out}} = H$对奇数 $K$¿ Qué ?$P = (K - 1) / 2$ es la razón por la que el núcleo de 3x3 tiene un dominio: es el número mínimo de volúmenes de núcleo que todavía tiene una posición central

### 填充(Padding)

 Cuando no se llena, cada volúmenes se reducen en características                                                                                                                                                                                                                                                       

```
在 5 x 5 输入周围补零（P = 1）：

  0  0  0  0  0  0  0
  0  1  2  0  1  2  0
  0  0  1  3  1  0  0
  0  2  1  0  2  1  0       现在卷积核可以以像素
  0  1  0  2  1  3  0       (0, 0) 为中心，仍然有三行
  0  2  1  1  0  1  0       三列数值可供相乘。
  0  0  0  0  0  0  0
```

实践中会遇到这些模式:`zero`(más comúnmente)`reflect`(Mirage marginal, en el modelo de generación evitar el límite duro)`replicate`(Replicar el borde)`circular`(Environ, para el problema de la superficie)

### 步幅(Paseo)

步幅是滑动的步长. El valor de la pauta es `stride=1`¿Qué es eso?`stride=2`La reducción de la dimensión del espacio a la mitad, es un método clásico de la CNN.

```
5 x 5 输入、3 x 3 卷积核，步幅为 1：

  起点： (0,0) (0,1) (0,2)        -> 输出行 0
          (1,0) (1,1) (1,2)        -> 输出行 1
          (2,0) (2,1) (2,2)        -> 输出行 2

  输出：3 x 3

相同输入，步幅为 2：

  起点： (0,0) (0,2)              -> 输出行 0
          (2,0) (2,2)              -> 输出行 1

  输出：2 x 2
```

### 多输入通道 (Múltiples canales de entrada)

En realidad, la imagen tiene tres vías. En la realidad, la entrada de RGB se ejecuta en 3x3 y se utiliza en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 y en 3x3 en 3x3 en 3x3 en 3x3 en 3x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x3 en x

```
输入：   (C_in,  H,  W)        3 x 5 x 5
卷积核： (C_in,  K,  K)        3 x 3 x 3（一个卷积核）
输出：   (1,     H', W')       二维特征图

对于产生 C_out 个输出通道的层，堆叠 C_out 个卷积核：

权重：   (C_out, C_in, K, K)   例如 64 x 3 x 3 x 3
输出：   (C_out, H', W')       64 x 3 x 3

参数量：C_out * C_in * K * K + C_out   （+ C_out 表示偏置）
```

规划模型时,你需要计算最后一行. 对于三通道输入应用输出为 64通道的3x3卷积,参数为 `64 * 3 * 3 * 3 + 64 = 1,792`El costo es muy bajo.

### El truco de im2col)

嵌套循环易读,但运行缓慢──GPU 适合大型矩阵乘法──技巧是: se va a ingresar cada sentido de la ventana de campo en una columna de la gran矩阵, se va a formar un volumen de la cuadrícula, todo el volumen se convierte en una sola矩阵乘法──

```mermaid
flowchart LR
    X["输入<br/>(C_in, H, W)"] --> IM2COL["im2col<br/>（提取图像块）"]
    IM2COL --> COLS["列矩阵<br/>(C_in * K * K, H_out * W_out)"]
    W["权重<br/>(C_out, C_in, K, K)"] --> FLAT["展平<br/>(C_out, C_in * K * K)"]
    FLAT --> MM["矩阵乘法"]
    COLS --> MM
    MM --> OUT["输出<br/>(C_out, H_out * W_out)<br/>重塑为 (C_out, H_out, W_out)"]

    style X fill:#dbeafe,stroke:#2563eb
    style W fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

La realización de la rotación en el entorno de producción es una variante de esta idea, además de la capacidad de almacenamiento de bloques, por ejemplo, la rotación directa, Winograd y se utiliza en la rotación de grandes volúmenes nucleares.

### 感受野 (campo de recepción)

Una 3x3 卷积观察 9 输入像素──堆叠 2 3x3 卷积, en la segunda capa los neurones se encuentran en condiciones de observar 5x5 输入像素──三 3x3 卷积得到 7x7 感受野──一般而言:

```
堆叠 L 层 K x K 卷积（步幅 1）后的 RF = 1 + L * (K - 1)

有步幅时：RF 随各层的步幅呈乘法增长。
```

一路使用3x3在VGG、ResNet和ConvNeXt中奏效的根本原因, es dos 3x3卷积和一个5x5卷积观察相同输入区域,但使用更少参数,而且中间多次非线性变化──

```figure
convolution-kernel
```

## 动手实现(Construirlo)

### Paso 1: Enmarcar una matriz)

Desde el mínimo de operaciones básicas comienza: redactar una función en H x W número alrededor de llenar el cero.

```python
import numpy as np

def pad2d(x, p):
    if p == 0:
        return x
    h, w = x.shape[-2:]
    out = np.zeros(x.shape[:-2] + (h + 2 * p, w + 2 * p), dtype=x.dtype)
    out[..., p:p + h, p:p + w] = x
    return out

x = np.arange(9).reshape(3, 3)
print(x)
print()
print(pad2d(x, 1))
```

Utiliza las técnicas de los últimos tiempos`x.shape[:-2]`, la misma función no necesita ser modificada en el procesamiento`(H, W)`¿Qué es esto?`(C, H, W)`O `(N, C, H, W)`¿Qué es eso?

### Paso 2: Convolución 2D con bucles anidados)

Es una referencia a la realización, aunque lenta, pero la significación es clara.`torch.nn.functional.conv2d`Es lo que hay que hacer.

```python
def conv2d_naive(x, w, b=None, stride=1, padding=0):
    c_in, h, w_in = x.shape
    c_out, c_in_w, kh, kw = w.shape
    assert c_in == c_in_w

    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w_in + 2 * padding - kw) // stride + 1

    out = np.zeros((c_out, h_out, w_out), dtype=np.float32)
    for oc in range(c_out):
        for i in range(h_out):
            for j in range(w_out):
                hs = i * stride
                ws = j * stride
                patch = x_pad[:, hs:hs + kh, ws:ws + kw]
                out[oc, i, j] = np.sum(patch * w[oc])
        if b is not None:
            out[oc] += b[oc]
    return out
```

Cuatro niveles de ciclo de emplazamiento: salida de los canales, líneas, filas, así como la búsqueda de la forma oculta de C_in、kh、kw.

### Paso 3: Verificar con un kernel diseñado a mano)

Construir un núcleo de sol vertical, aplicarlo a la imagen de la fase de sintesis, observar la fuerte respuesta de la posición vertical en el borde.

```python
def synthetic_step_image():
    img = np.zeros((1, 16, 16), dtype=np.float32)
    img[:, :, 8:] = 1.0
    return img

sobel_x = np.array([
    [[-1, 0, 1],
     [-2, 0, 2],
     [-1, 0, 1]]
], dtype=np.float32)[None]

x = synthetic_step_image()
y = conv2d_naive(x, sobel_x, padding=1)
print(y[0].round(1))
```

预期第7 列出现较大的正值(亮度从左向右增加),其他位置均为零── 这一次打印就是检查数学实现是否正确的基本测试──

### ¡Cuál es el primer paso!

Se convertirá en una columna de la matriz de cada volumen de entrada.`C_in=3, K=3`时, cada fila tiene 27 valores numéricos.

```python
def im2col(x, kh, kw, stride=1, padding=0):
    c_in, h, w = x.shape
    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w + 2 * padding - kw) // stride + 1

    cols = np.zeros((c_in * kh * kw, h_out * w_out), dtype=x.dtype)
    col = 0
    for i in range(h_out):
        for j in range(w_out):
            hs = i * stride
            ws = j * stride
            patch = x_pad[:, hs:hs + kh, ws:ws + kw]
            cols[:, col] = patch.reshape(-1)
            col += 1
    return cols, h_out, w_out
```

Hay todavía un ciclo de Python, pero el cálculo principal ahora se completará por una rectangularidad de la rectangularidad de un solo vector.

### Paso 5: Convocatorio rápido a través de im2col + matmul)

Usando una vez la matriz multiplicada en sustitución de cuatro ciclos.

```python
def conv2d_im2col(x, w, b=None, stride=1, padding=0):
    c_out, c_in, kh, kw = w.shape
    cols, h_out, w_out = im2col(x, kh, kw, stride, padding)
    w_flat = w.reshape(c_out, -1)
    out = w_flat @ cols
    if b is not None:
        out += b[:, None]
    return out.reshape(c_out, h_out, w_out)
```

Verificación de exactitud: se realizan dos tipos de comparancias.

```python
rng = np.random.default_rng(0)
x = rng.normal(0, 1, (3, 16, 16)).astype(np.float32)
w = rng.normal(0, 1, (8, 3, 3, 3)).astype(np.float32)
b = rng.normal(0, 1, (8,)).astype(np.float32)

y_naive = conv2d_naive(x, w, b, padding=1)
y_im2col = conv2d_im2col(x, w, b, padding=1)

print(f"max abs diff: {np.max(np.abs(y_naive - y_im2col)):.2e}")
```

`max abs diff`应在 `1e-5`左右── diferencia proviene de la secuencia de flotación, no de errores de procedimiento──

### 第 6 步:一组手工设计的卷积核(Pase 6: Un banco de núcleos diseñados a mano)

Estos cinco pulmones muestran lo que un solo volúmenes de capacitación pueden hacer antes del entrenamiento.

```python
KERNELS = {
    "identity": np.array([[0, 0, 0], [0, 1, 0], [0, 0, 0]], dtype=np.float32),
    "blur_3x3": np.ones((3, 3), dtype=np.float32) / 9.0,
    "sharpen": np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32),
    "sobel_x": np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float32),
    "sobel_y": np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=np.float32),
}

def apply_kernel(img2d, kernel):
    x = img2d[None].astype(np.float32)
    w = kernel[None, None]
    return conv2d_im2col(x, w, padding=1)[0]
```

 Aplicado en imágenes de grado arbitrario,模糊波器 hace que la imagen sea suave,化波器 mejora el borde,Sobel-x produce una fuerte respuesta al borde vertical,Sobel-y a un borde horizontal produce una fuerte respuesta. Estos son los modelos de aprendizaje final de la primera capa de AlexNet y VGG, ya que cualquier tarea posterior, un buen modelo de imagen necesita un bordillo y un inspector de manchas.

## 实际应用(Use It)

PyTorch de `nn.Conv2d`Para la misma operación envuelve automática (Autograd) ∞ CUDA 内核和 cuDNN 优化──形状语义完全一致──

```python
import torch
import torch.nn as nn

conv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
print(conv)
print(f"weight shape: {tuple(conv.weight.shape)}   # (C_out, C_in, K, K)")
print(f"bias shape:   {tuple(conv.bias.shape)}")
print(f"param count:  {sum(p.numel() for p in conv.parameters())}")

x = torch.randn(8, 3, 224, 224)
y = conv(x)
print(f"\ninput  shape: {tuple(x.shape)}")
print(f"output shape: {tuple(y.shape)}")
```

¿ Qué ?`padding=1`改为     cambió por`padding=0`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`stride=1`改为     cambió por`stride=2`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-cnn-architect.md`: dado tamaño de entrada, presupuesto y objetivos de los parámetros, diseño por nivel K/S/P  configuración correcta `Conv2d`堆叠的提示词──
- `outputs/skill-conv-shape-calculator.md`: nivel a nivel de las especificaciones de la red, regresando a la forma de salida de cada módulo, la capacidad de percepción y la cantidad de parámetros.

## 练习(Ejercicios)

1. **（简单）**给定 128x128 灰度输入和 `[Conv3x3(s=1,p=1), Conv3x3(s=2,p=1), Conv3x3(s=1,p=1), Conv3x3(s=2,p=1)]`堆叠, manos calculadas de cada nivel de la dimensión y el espacio de salida de la sensación.`nn.Sequential`验证。
2. **（中等）**扩展 `conv2d_naive`Y `conv2d_im2col`, hacer que sea aceptado `groups`参数―― prueba `groups=C_in=C_out`能实现 por vía de volumen, y 参数为`C * K * K`, y no `C * C * K * K`¿Qué es eso?
3. **（困难）**Escrito por el autor`conv2d_im2col`La información sobre la información de la información de la empresa se puede encontrar en el sitio web de la empresa.`x`Y `w`La escala de la carga y el peso de la carga`torch.autograd.grad`Para la comparación de pruebas, la clave es la escala de im2col.`col2im`, tiene que estar sobre la ventana.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 卷积（Convolution） | “滑动滤波器” | 在每个空间位置使用共享权重的可学习点积；数学上是互相关，但通常称为卷积 |
| 卷积核 / 滤波器（Kernel / filter） | “特征检测器” | 形状为 (C_in, K, K) 的小型权重张量，与输入窗口的点积产生一个输出像素 |
| 步幅（Stride） | “每次跳多远” | 连续两次放置卷积核之间的步长；步幅 2 将每个空间维度减半 |
| 填充（Padding） | “边缘补零” | 在输入周围补充数值，使卷积核能够以边界像素为中心；`same` 填充使输出尺寸等于输入尺寸 |
| 感受野（Receptive field） | “神经元能看到多少” | 给定输出激活所依赖的原始输入区域，随深度和步幅增加而扩大 |
| im2col | “通用矩阵乘法（GEMM）技巧” | 将每个感受野窗口重排成列，使卷积变成一次大型矩阵乘法，是快速卷积内核的核心 |
| 逐通道卷积（Depthwise conv） | “每通道一个卷积核” | 满足 `groups == C_in` 的卷积，每个输出通道只由对应输入通道计算，是 MobileNet 和 ConvNeXt 的基础 |
| 平移等变性（Translation equivariance） | “输入平移，输出也平移” | 输入平移 k 个像素时，输出也平移 k 个像素的性质；共享权重天然带来这一性质 |

## 延伸阅读(Lea más)

- [深度学习卷积算术指南（Dumoulin 与 Visin，2016）](https://arxiv.org/abs/1603.07285)En el curso de la enseñanza, los estudiantes pueden aprender a utilizar estos diagramas.
- [CS231n：用于视觉识别的卷积神经网络](https://cs231n.github.io/convolutional-networks/): clásica讲义,包含最初的 im2col 解释
- [带注释的卷积网络（fast.ai）](https://nbviewer.org/github/fastai/fastbook/blob/master/13_convolutions.ipynb): el cuaderno de la clasificación digital desde el volúmen manual paso a paso de la construcción del entrenamiento después
- [CNN 感受野算术（Dang Ha The Hien）](https://distill.pub/2019/computing-receptive-fields/): en el artículo calidad interacción
