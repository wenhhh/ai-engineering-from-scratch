# 视觉 Transformer (Visión Transformers, ViT)

> La imagen es la red de un bloque, la frase es la red de un elemento, el mismo transformador puede procesarla.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 4 · 03（卷积神经网络），阶段 4 · 14（视觉 Transformer 入门）
**Time:** ~45 分钟

## 问题(El problema)

Antes de 2020, la visión de computadoras significaba la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, la red de imágenes, y la red de imágenes, la red, etc.

Dosovitskiy 等(2020) 一张图像值 16x16 个词(Una imagen vale 16x16 palabras) indican que se puede eliminar completamente el volumen: colocar la imagen cortada en un pequeño y fijo bloque, emplazar cada bloque de proyección lineal, volver a colocar la secuencia de entrada estándar Transformer 编码器── tamaño suficiente cuando, por ejemplo, en ImageNet-21k o en un mayor conjunto de datos preentrenamiento, ViT 能匹敌或超越基于ResNet的模型──

ViT se inició en 2026 en un modelo más amplio: una estructura, varios modelos, susurros, palabras de audio, ViT, imágenes, palabras de vídeo, y el transformador no está dispuesto a darse a la serie, se está aprendiendo.

Hasta 2026 años, ViT  y sus sucesores (DeiT, Swin, DINOv2, ViT-22B, SAM 3) ocupan la mayoría de los campos de la visión.

## 概念(El concepto)

![图像 → 图块 → 词元 → Transformer](../assets/vit.svg)

### Paso 1  Patch)

¿ Qué ?`H × W × C`图像拆成 `N × (P·P·C)`La configuración típica:`224 × 224`¿Qué es esto?`16 × 16`Se obtienen 196 cuadros, cada uno con 768 valores.

```
图像 (224, 224, 3) → 14 × 14 网格，每图块 16x16x3 → 196 个长度 768 的向量
```

图块大小是调节杆──图块小的意味着更多词元、更高分辨率,以及二次注意力成本; 图块大小是更粗、更便宜──

### Paso 2  Embed linear)

Una matriz de aprendizaje proyectará cada uno de los cuadros planos.`d_model`◊ Es igual al volumen de energía nuclear`P`、步幅为 `P`Y es que el "PyTorch" es el "PyTorch"`nn.Conv2d(C, d_model, kernel_size=P, stride=P)`, dos líneas es posible lograr:.

### Sección 3: Previo`[CLS]`词元并添加位置嵌入(Pase 3  prepender el token CLS, agregar embebedidos posicionales)

- Preposición de un aprendizaje `[CLS]`词元, su estado oculto final es utilizado para la representación de imágenes de la clase.
- 添加可学习位置嵌入 (en inglés)
- Después de 2024, RoPE se expandió a la posición de dos dimensiones, y en algunos casos dejó de utilizar los emplazamientos visibles.

### 第 4 步: estándar Transformer 编码器(Pase 4  codificador estándar de transformador)

堆叠 L 个 `LayerNorm → Self-Attention → + → LayerNorm → MLP → +`模块, es totalmente igual a BERT, no tiene una capa especial de visión.

### 第 5 步:输出头(Pase 5  cabeza)

Por el tiempo .`[CLS]`隐藏状态 → 线性层 → softmax──DINOv2 或 SAM 则丢弃 `[CLS]`, directamente utilizar los bloques de inserción.

### 重要变体(Variantes que importaron)

| 模型 | 年份 | 变化 |
|-------|------|--------|
| ViT | 2020 | 原始方案，固定图块大小，完整全局注意力。 |
| DeiT | 2021 | 蒸馏，可仅在 ImageNet-1k 上训练。 |
| Swin | 2021 | 带移位窗口的分层结构，固定的次二次成本。 |
| DINOv2 | 2023 | 自监督，无需标签，最佳通用视觉特征。 |
| ViT-22B | 2023 | 22B 参数，扩展定律适用。 |
| SigLIP | 2023 | ViT 与语言配对，使用 sigmoid 对比损失。 |
| SAM 3 | 2025 | 分割一切；ViT-Large 与可提示掩码解码器。 |

### ¿Por qué pasó algo de tiempo?

ViT necesita* un gran número* de datos para poder competir con CNN, ya que no tiene la inclusión de CNN en la distribución de imágenes de la red de televisión (平移不变性、局部性) ⋅ Si no hay >100M de imágenes de la red de televisión o un fuerte entrenamiento de autocontrol, la misma cantidad de datos de la red de televisión sigue siendo suficiente para que CNN pueda superar esta situación.

```figure
n5-patch-stream
```

## 动手实现(Construirlo)

参见 `code/main.py` Solo con la base de estándares para lograr la bloqueo ∞ lineal de integración y la inspección de la rationalización ∞ no entrenamiento, cualquier tamaño real de ViT ∞ necesita PyTorch y un número de horas de tiempo de GPU ∞

### Paso 1: Imagen falsa)

¿ Qué ?`(R, G, B)`Se muestra 24 × 24 RGB 图像── utilizar 6 × 6 图块, obtener 16 图块, cada 108 维嵌入向量──

### Paso 2: Parchear)

```python
def patchify(image, P):
    H = len(image)
    W = len(image[0])
    patches = []
    for i in range(0, H, P):
        for j in range(0, W, P):
            patch = []
            for di in range(P):
                for dj in range(P):
                    patch.extend(image[i + di][j + dj])
            patches.append(patch)
    return patches
```

按光顺序遍历网格,即行优先── todas las VT usan este orden──

### Paso 3: incrustado lineal)

El tamaño de cada pieza es igual a la de cada pieza.`(patch_flat_size, d_model)`矩阵──验证前置                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `[CLS]`后输出形状为 `(N_patches + 1, d_model)`¿Qué es eso?

### 第 4 步: calcular la cantidad de parametros de ViT reales (Etapón 4: contar los parámetros para un ViT realista)

打印 ViT-Base 参数:12 层、12 头、d=768、patch=16──与ResNet-50(约25M) comparar。ViT-Base 约86M,ViT-Large 约307M,ViT-Huge 约632M──

## 实际应用(Use It)

```python
from transformers import ViTImageProcessor, ViTModel
import torch
from PIL import Image

processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224-in21k")
model = ViTModel.from_pretrained("google/vit-base-patch16-224-in21k")

img = Image.open("cat.jpg")
inputs = processor(img, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, 197, 768): [CLS] + 196 patches
cls_emb = out[:, 0]                       # image representation
```

**DINOv2 嵌入是 2026 年图像特征的默认方案。**结骨干, entrenar micro tipo de salida, adecuado para la clasificación, la búsqueda, la inspección, la descripción de imágenes.

**选择图块大小。**小模型用16×16(ViT-B/16),密预测(分割)用8×8或14×14(SAM、DINOv2),超大模型用14×14──

## 交付成果(Envío)

参见 `outputs/skill-vit-configurator.md` Esta habilidad se basa en el tamaño del conjunto de datos, la resolución y el presupuesto de cálculo, para seleccionar las tareas de nueva visión de VT 变体和图块大小──

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` El número de bloques de verificación es igual a `(H/P) * (W/P)`,展平图块维度 es igual a `P*P*C`¿Qué es eso?
2. **中等。**实现 la posición de los dos dimensiones de la cuerda, será cada uno de los cuadros `row`Y `col`La información de la información de la empresa se encuentra en el sitio web de la empresa.
3. **困难。**构建三层 ViT(PyTorch), utilizar 4×4 图块在 1,000 张 MNIST 图像上训练,测量测试准确率──再在同样 1,000 张图像上加入 DINOv2 预训练(简化为训练编码器从被遮蔽图块预测图块嵌入)──准确率是否提高?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 图块（Patch） | “视觉 Transformer 的词元” | 图像中 `P × P × C` 区域像素值的展平向量。 |
| 图块化（Patchify） | “切开再展平” | 将图像切成不重叠图块，各自展平为向量。 |
| `[CLS]` 词元 | “图像摘要” | 前置的可学习词元，其最终嵌入就是图像表示。 |
| 归纳偏置（Inductive bias） | “模型的假设” | ViT 比 CNN 的先验更少，需要更多数据弥补差距。 |
| DINOv2 | “自监督 ViT” | 通过图像增强与动量教师无标签训练，提供 2026 年最佳通用图像特征。 |
| SigLIP | “CLIP 后继” | 用 sigmoid 对比损失训练 ViT 与文本编码器；相同计算量下优于 CLIP。 |
| Swin | “窗口化 ViT” | 带局部注意力与移位窗口的分层 ViT，复杂度低于二次。 |
| 寄存器词元（Register tokens） | “2023 年的技巧” | 少量额外可学习词元吸收注意力汇聚点，改善 DINOv2 特征。 |

## 延伸阅读(Lea más)

- [Dosovitskiy 等（2020）：一张图像值 16x16 个词：大规模图像识别的 Transformer（An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale）](https://arxiv.org/abs/2010.11929)El trabajo de la Comisión de Asuntos Exteriores
- [Touvron 等（2021）：训练数据高效的图像 Transformer 与基于注意力的蒸馏（Training data-efficient image transformers & distillation through attention）](https://arxiv.org/abs/2012.12877)¿Qué es esto?
- [Liu 等（2021）：Swin Transformer：使用移位窗口的分层视觉 Transformer（Swin Transformer: Hierarchical Vision Transformer using Shifted Windows）](https://arxiv.org/abs/2103.14030)¡Por favor!
- [Oquab 等（2023）：DINOv2：无监督学习稳健视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193)¿Qué es esto?
- [Darcet 等（2023）：视觉 Transformer 需要寄存器（Vision Transformers Need Registers）](https://arxiv.org/abs/2309.16588)El programa de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de los Estados Unidos.
