# 视觉 Transformer (Visión Transformers, ViT)

> Cortar la imagen en un bloque de imagen, ver cada bloque como una palabra, ejecutar el estándar Transformer, y luego continuar hacia adelante.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el implementar de cero bloques de imágenes enmembran, se puede aprender ubicación enmembran, categorías de palabras y módulos de transformador, construir el mínimo ViT
- Explica por qué la gente pensaba que ViT necesitaba datos de preparación marítima, hasta que DeiT y MAE demostraron que no era así
- Comparar las estructuras de ViT、Swin、ConvNeXt, por separado por las estructuras de las ventanas locales
- Uso `timm`Con el estándar de detección lineal / micro-modular programa, en el pequeño conjunto de datos

## 问题(El problema)

十年间,卷积几乎就是计算机视觉的代名词――卷积神经网络, CNN) con un fuerte sesgo de归纳偏置 (bias inductivas), tales como la localidad, la distribución y la variabilidad, se cree que esto no se puede reemplazar. Posteriormente, Dosovitski y otros) demostró que el transformador ordinario se utiliza para mostrar bloques de imágenes planos, incluso sin un mecanismo de卷积, en condiciones de gran escala también puede coincidir o superar a la mejor CNN.

关键在于大规模──在ImageNet-1k 上,ViT 输给ResNet;先在ImageNet-21k 上预训,再在ImageNet-1k 上微调的ViT 则超过它──从此得出的结论是:Transformer 缺少有用的先验,但能从足够的数据中学到它们──后续工作 DeiT、MAE、DINO 表明,只要使用合适的训练方案,包括强增强、自监督预训、蒸,ViT 在小数据上也能训练好──

Hasta 2026 años, la pura CNN en el borde de los dispositivos todavía tiene competencia, ConvNeXt 最强; pero otros campos por Transformer 主导: división: Mascaras2Former、SegFormer) 检测(DETR、RT-DETR) 多模态(CLIP、SigLIP) 、视频(VideoMAE、VJEPA) ⋅ La estructura de los módulos de ViT es el contenido que debe ser dominado。

## 概念(El concepto)

### 流水线(El oleoducto)

```mermaid
flowchart LR
    IMG["图像<br/>(3, 224, 224)"] --> PATCH["图像块嵌入<br/>卷积 16x16 s=16<br/>-> (768, 14, 14)"]
    PATCH --> FLAT["展平为<br/>(196, 768) 词元"]
    FLAT --> CAT["在开头添加<br/>[CLS] 词元"]
    CAT --> POS["添加可学习<br/>位置嵌入"]
    POS --> ENC["N 个 Transformer<br/>编码器模块"]
    ENC --> CLS["取 [CLS]<br/>词元输出"]
    CLS --> HEAD["MLP 分类器"]

    style PATCH fill:#dbeafe,stroke:#2563eb
    style ENC fill:#fef3c7,stroke:#d97706
    style HEAD fill:#dcfce7,stroke:#16a34a
```

共七步──图像块 -> 词元 -> 注意力 -> 分类器── Cada tipo de variación, incluido DeiT、Swin、ConvNeXt、MAE 预训练, sólo cambia uno o dos de los siete pasos, el resto permanece invariable──

### 图像块嵌入(Pacch embedding)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变为由16x16 图像块组成的14x14 网格, cada bloque proyectado es de 768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元── cada palabra de la característica dimensiones es de 768 ViT-B)、1024 ViT-L) o 1280 ViT-H)──

### 类别词元(Token de clase)

En el primer ciclo añade un vector de aprendizaje:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

Después de pasar por el Transformer,`[CLS]`La salida es el resultado de la imagen de todo el mundo.

### 位置嵌入(Inmigración de posición)

Transformer 没有内置空间位置概念── para cada palabra añadir un向量可学习:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入是模型参数; entrenamiento basado en la gradiencia hace que se adapte a la estructura de imágenes en dos dimensiones. También existe un programa de codificación de la posición de dos dimensiones, pero en la práctica se utiliza muy poco.

### Transformer 编码器模块(bloqueo de codificación de transformador)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

### ¿Por qué usar la pre-imposición de la capa de regeneración?

早期 Transformer 使用后置层归一化  Post-LN,`x = LN(x + sublayer(x))`), no pre-calor, no es fácil entrenar más de 6-8 niveles.`x = x + sublayer(LN(x))`) no necesita pre-热也能稳定训练更深网络――每种ViT 和现代大语言模型 (Large Language Model,LLM) todos usan la primera capa de regeneración――

### 图像块大小的权衡(Pato de tamaño de comercio)

- 16x16 图像块 -> 196 个词元,标准选择。
- 32x32 图像块 -> 49 个词元, más rápido, pero la resolución es menor.
- 8x8 图像块 -> 784 个词元, más preciso, pero $O(n^2)$El costo de atención es difícil de ampliar.

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 en las ventanas de división utiliza 4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(Recepta de DeiT para entrenar ViT en ImageNet-1k)

Primero ViT  necesita JFT-300M 才能超过 CNN──DeiT(Touvron etc,2020) sólo con ImageNet-1k, se realizaron cuatro ajustes:

1. 强数据增强:RandAugment、Mixup、CutMix、随机擦除(Random Erasing)。
2. 随机深度(Stochastic Depth): entrenamiento 随机丢弃整个模块──
3. 重复增强(Repetido aumento): la misma imagen en cada lote de la muestra 3 veces。
4. Desde CNN, el modelo de docentes puede mejorar aún más la precisión.

Todos los programas de entrenamiento modernos de la VT son de la VT.

### Eswin y ConvNeXt ((Swin vs ConvNeXt)

- **Swin**(Liu 等,2021): Atención basada en ventanas. Cada módulo calcula la atención sólo en ventanas locales; intercambiar módulos móviles en ventanas, intercambiar información en diferentes ventanas.
- **ConvNeXt**(Liu 等,2022): redesignado CNN, adoptado con Swin para la selección de la estructura, incluyendo por vía de volumen, reclutamiento de niveles, altos errores de línea de unidad de la unidad de error de Gaussian Linear Unit, GELU) 倒置瓶 (envirtió el cuello de botella) .

En 2026 años, la ConvNeXt-V2 y la Swin-V2 alcanzaron el nivel de producción; la correcta selección depende de la técnica de cálculo, la ConvNeXt más adaptada a la preparación y el material de preparación.

### MAE 预训练(MAE preentrenamiento)

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽 75% de los bloques de imágenes, entrenamiento编码器 sólo procesar 25% de lo visible, reentrenamiento pequeño解码器根据编码器输出重建被遮蔽的图像块──预训后丢弃解码器,微调编码器──

MAE 使 ViT 仅使用ImageNet-1k 就能训练并达到当前最优的状态水平,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前默认自监督方案,是当前最优的水平,是当前默认自监督方案,是当前默认自监督方案,是当前默认的水平,是当前的水平是当前的水平.

```figure
batchnorm-inference
```

## 动手构建(Construirlo)

### Paso 1: Impresión de parche

```python
import torch
import torch.nn as nn

class PatchEmbedding(nn.Module):
    def __init__(self, in_channels=3, patch_size=16, dim=192, image_size=64):
        super().__init__()
        assert image_size % patch_size == 0
        self.proj = nn.Conv2d(in_channels, dim, kernel_size=patch_size, stride=patch_size)
        num_patches = (image_size // patch_size) ** 2
        self.num_patches = num_patches

    def forward(self, x):
        x = self.proj(x)
        return x.flatten(2).transpose(1, 2)
```

Una vez volúmenes, una vez exhibidas, una vez trasladadas, es el paso completo de la imagen.

### Paso 2: Bloqueo de transformador)

La primera es la reducción de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración.

```python
class Block(nn.Module):
    def __init__(self, dim, num_heads, mlp_ratio=4, dropout=0.0):
        super().__init__()
        self.ln1 = nn.LayerNorm(dim)
        self.attn = nn.MultiheadAttention(dim, num_heads, dropout=dropout, batch_first=True)
        self.ln2 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(
            nn.Linear(dim, dim * mlp_ratio),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(dim * mlp_ratio, dim),
            nn.Dropout(dropout),
        )

    def forward(self, x):
        a, _ = self.attn(self.ln1(x), self.ln1(x), self.ln1(x), need_weights=False)
        x = x + a
        x = x + self.mlp(self.ln2(x))
        return x
```

`nn.MultiheadAttention` responsable de desglosar la atención, reducir los puntos de acumulación y emitir proyecciones `batch_first=True`, por lo tanto, la forma es`(N, seq, dim)`¿Qué es eso?

### 第 3 步:ViT 模型(Pase 3: El ViT)

```python
class ViT(nn.Module):
    def __init__(self, image_size=64, patch_size=16, in_channels=3,
                 num_classes=10, dim=192, depth=6, num_heads=3, mlp_ratio=4):
        super().__init__()
        self.patch = PatchEmbedding(in_channels, patch_size, dim, image_size)
        num_patches = self.patch.num_patches
        self.cls_token = nn.Parameter(torch.zeros(1, 1, dim))
        self.pos_embed = nn.Parameter(torch.zeros(1, num_patches + 1, dim))
        self.blocks = nn.ModuleList([
            Block(dim, num_heads, mlp_ratio) for _ in range(depth)
        ])
        self.ln = nn.LayerNorm(dim)
        self.head = nn.Linear(dim, num_classes)
        nn.init.trunc_normal_(self.pos_embed, std=0.02)
        nn.init.trunc_normal_(self.cls_token, std=0.02)

    def forward(self, x):
        x = self.patch(x)
        cls = self.cls_token.expand(x.size(0), -1, -1)
        x = torch.cat([cls, x], dim=1)
        x = x + self.pos_embed
        for blk in self.blocks:
            x = blk(x)
        x = self.ln(x[:, 0])
        return self.head(x)

vit = ViT(image_size=64, patch_size=16, num_classes=10, dim=192, depth=6, num_heads=3)
x = torch.randn(2, 3, 64, 64)
print(f"output: {vit(x).shape}")
print(f"params: {sum(p.numel() for p in vit.parameters()):,}")
```

约2.8M参数,是CPU可处理的微型ViT──真正ViT-B tiene 86M参数, utiliza la misma definición, sólo necesita establecer `dim=768, depth=12, num_heads=12`¿Qué es eso?

### Paso 4: Control de la cordura  inferencia de una sola imagen)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为 1──

## 实际使用(Use It)

`timm`提供所有 ViT 变体及其ImageNet 预训练权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`Es la producción de un transformador de visión de 2026 años. En una API de la Unión Europea, se apoya ViT, DeiT, Swinn, Swinn-V2, ConvNeXt, ConvNeXt-V2, MaxViT, MViT, EfficientFormer y otras docenas de modelos.

 para el trabajo de imágenes y texto,`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── Estos modelos de codificadores de imágenes son VT 变体──

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-vit-vs-cnn-picker.md`Según la escala del conjunto de datos, los recursos de cálculo y la tecnología de la evaluación, en ViT, ConvNeXt y Swin  entre la elección de los términos.
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: Verificación de la capacidad de VT Image block embedding y position embedding shape para detectar los errores de traslado más comunes.

## 练习(Ejercicios)

1. **（简单）**打印上述微型 ViT 一次前向传播中每中间张量的形状──确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`¿Qué es eso?
2. **（中等）**En la cuarta clase de la formación de la CIFAR en el conjunto de datos`timm`ViT-S/16── comparar con los datos de ResNet-18 微调, tiempo de entrenamiento y tasa de precisión finales del informe―
3. **（困难）**Para el micro ViT                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 图像块嵌入（Patch embedding） | “第一个卷积” | 卷积核大小 = 步幅 = 图像块大小的卷积，将图像转为词元嵌入网格 |
| 类别词元（Class token） | “[CLS]” | 添加在词元序列开头的可学习向量，最终输出是全局图像表示 |
| 位置嵌入（Positional embedding） | “学习出来的位置” | 加到每个词元上的可学习向量，让 Transformer 知道每块来自哪里 |
| 前置层归一化（Pre-LN） | “子层之前做 LayerNorm” | 稳定的 Transformer 变体：使用 `x + sublayer(LN(x))`，而不是 `LN(x + sublayer(x))` |
| 多头注意力（Multi-head attention） | “并行注意力” | 将标准 Transformer 注意力拆到 num_heads 个独立子空间中，之后拼接 |
| ViT-B/16 | “基础规模，图像块 16” | 标准规模：dim=768、depth=12、heads=12、patch_size=16、image=224，约 86M 参数 |
| 数据高效图像 Transformer（Data-efficient Image Transformers，DeiT） | “数据高效的 ViT” | 仅在 ImageNet-1k 上使用强增强训练的 ViT，证明大型预训练数据集并非严格必需 |
| 掩码自编码器（Masked Autoencoder，MAE） | “遮蔽后重建” | 自监督预训练：遮蔽 75% 图像块并重建，是主流 ViT 预训练方案 |

## 延伸阅读(Lea más)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929)El artículo de la Comisión
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)Cómo hacer esto en ImageNet-1k
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): Producción en el uso de varios transformadores de visión
