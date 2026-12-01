# Autos de la visión supervisa  SimCLR, DINO, MAE)

> 标签是监督视觉的瓶──自监督预训练 eliminó esta dependencia: desde 100M 张无标签图像学习视觉特征, reutilizar 10k 张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- Desde la implementación de InfoNCE  Perdida, explicar por qué el lote de 512 fue eficaz, mientras que 32 se fracasó
- Explicar por qué el 75% de la proporción de oscurecimiento de MAE no es arbitrario y la diferencia entre el 15% de la proporción de oscurecimiento de la misma y el texto BERT
- Utiliza DINOv2 o MAE de ImagenNet  Checkpoint para realizar búsquedas y muestras de datos

## 问题(El problema)

监督式 ImageNet tiene 1.3M 张标签图像, estimación de costos de los marcadores hasta 1000 millones de dólares. 医疗和工业数据集更小,标签更贵. Cada equipo de visualización se pregunta: ¿Podría primero usar un barato preentrenamiento de datos sin etiqueta, como YouTube , webpage grabando imágenes, cámaras de red, imágenes satelitales, análisis de satélites, reutilizar pequeños grupos de marcadores?

El aprendizaje de autocontrol (en inglés: Self-Supervised Learning, SSL) es la respuesta. En LAION o JFT, el moderno autocontrol de visión (en inglés: Self-Supervised Learning, SSL) es un proceso de aprendizaje que puede alcanzar o superar la tasa de supervisión.

观念变化在于,代理任务,即模型在训练中要完成任务,不必等于下游任务――, es importante que debe obligar al modelo a aprender características útiles―, predicción de la grasa, el color, la rotación de la imagen y la división de la rotación de ángulos, la reconstrucción de los bloques de imágenes, todos han sido eficaces―, puede extenderse a una escala masiva.

## 概念(El concepto)

### 三类方法 (tres familias)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### Para la comparación de aprendizaje (SIMCLR)

Para una aplicación de imágenes, dos veces se mejoran, se obtienen dos imágenes. Dejan que ambas pasen por el mismo codificador y la misma cabeza de proyección. Minimizan una pérdida de este tipo:

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

Esto es lo que InfoNCE 损失──每一个正品样本需要很多负样本,因此批量大小很重要,SimCLR 需要512-8192──MoCo 引入保存过去批次特征的动量队列(Momentum Queue),将负样本数量与批量大小解──

### Teacher-student,DINO)

两个 similares estructuras de red, entre ellos: estudiantes y profesores.  El peso del profesor es el índice de peso del estudiante.  El promedio exponencial de movimiento, EMA)  Los dos reciben imágenes para aumentar la capacidad de visión.  Entrenamiento de los estudiantes para producir resultados, no se utiliza un modelo negativo.

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

Por qué no se desplome en una temperatura menor? Prevención de una determinada dimensión de la ocupación dominante, Prevención de la producción en una distribución media.

DINOv2 extenderá DINO  hasta 142M 张精选图像── obtener características en el proceso de análisis de imágenes y la previsión de datos de la información de la información de la información de la información de la información.

### 掩码重建 (Reconstrucción enmascarada, MAE)

遮蔽 ViT 输入的75% 图像块, sólo se verá el 25% 送入编码器──小型解码器接收编码器输出,以及放置在遮蔽位置的掩码词元,训练目标是重建被遮蔽图像块的像素──

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

Para que MAE tenga efectos:

- **75% 遮蔽比例（Mask ratio）**Si sólo se reconstruye un 25%, la tarea es casi demasiado simple, ya que la altura de la imagen es muy relacionada, CNN puede realizarla fácilmente.
- **非对称编码器与解码器（Asymmetric encoder/decoder）**: grandes ViT 编码器只看可见图像块; pequeños解码器,8层、512维, responsable de la reconstrucción。预训比朴素BEiT 快3倍。
- **像素空间重建目标（Pixel-space reconstruction target）**:Bei BEIT's vocabulario objetivo más sencillo, en ViT 上效果也更好──

预训练后丢弃解码器,编码器就是特征提取器──

### ¿Por qué es el 75% y no el 15%?

BERT 遮蔽 15% 的词元,MAE 遮蔽 75%──区别在于信息密度──

- Aunque solo se predica un 15%, sigue siendo difícil, ya que en cada posición de cobertura hay muchos complementos razonables.
-  de un bloque de imágenes  más bajo, el vecino no cubierto generalmente puede determinar con precisión la imagen del bloque cubierto . Si hacer que la predicción dependa de la comprensión de la lengua, se obtiene un gran obstrucción.

El 75% es suficiente para que el espacio fuera de la máquina no pueda resolver la tarea, el programador debe mostrar el contenido de la imagen.

### 线性探测评估 (evaluación de la sonda lineal)

Después de la formación, la evaluación está en el estándar.**线性探测（Linear Probe）**结编码器, en sus características utiliza ImageNet 标签训练单个线性分类器,报告 top-1 准确率──

- SimCLR ResNet-50: alrededor del 71% ((2020 años)
- DINO ViT-S/16: alrededor del 77%(2021 años)
- MAE ViT-L/16: aproximadamente 76%(2022 años)
- DINOv2 ViT-g/14: alrededor del 86%(2023 años)

La investigación lineal mide la calidad de las características; las modificaciones suelen aumentar de 2 a 5 puntos porcentuales, pero también se mezclan en el efecto de la reentrenamiento y la producción.

```figure
data-augmentation
```

## 动手构建(Construirlo)

### 第 1 步:双视图增强流水线(Pase 1: Dual-view amplificación de la tubería)

```python
import torch
import torchvision.transforms as T

two_view_train = lambda: T.Compose([
    T.RandomResizedCrop(96, scale=(0.2, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.4, 0.4, 0.4, 0.1),
    T.RandomGrayscale(p=0.2),
    T.ToTensor(),
])


class TwoViewDataset(torch.utils.data.Dataset):
    def __init__(self, base):
        self.base = base
        self.aug = two_view_train()

    def __len__(self):
        return len(self.base)

    def __getitem__(self, i):
        img, _ = self.base[i]
        v1 = self.aug(img)
        v2 = self.aug(img)
        return v1, v2
```

Cada vez que__getitem__Vuelve a dos imágenes de la misma imagen, no necesita etiqueta.

### Sección 2: Información 损失

```python
import torch.nn.functional as F

def info_nce(z1, z2, tau=0.1):
    """
    z1, z2: (N, D) L2-normalised embeddings of paired views
    """
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)  # (2N, D)
    sim = z @ z.T / tau              # (2N, 2N)

    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))

    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
```

调用前对嵌入进行 L2 归一化──`tau=0.1`Es el valor de la simCLR 默认; temperatura cada vez menor, pérdida cada vez más alta, necesidad de muestras negativas cada vez más.

### Paso 3: Control de la salud mental de la información (InfoNCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

Los mismos tipos de parados se producen con menor pérdida, en grandes cantidades y bajo temperaturas, cerca de 0−16 por cada lote de muestras, y se producen en forma de parados.$\log(2N-1) \approx \log(31) \approx 3.4$¿Qué es eso?

### 第 4 步:MAE 风格遮蔽 (Etaposo 4: Enmascaramiento al estilo MAE)

```python
def random_mask_indices(num_patches, mask_ratio=0.75, seed=0):
    g = torch.Generator().manual_seed(seed)
    n_keep = int(num_patches * (1 - mask_ratio))
    perm = torch.randperm(num_patches, generator=g)
    visible = perm[:n_keep]
    masked = perm[n_keep:]
    return visible.sort().values, masked.sort().values


num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)
print(f"visible: {len(visible)} / {num_patches}")
print(f"masked:  {len(masked)} / {num_patches}")
```

简单、快速,给定种子后结果确定──实际 MAE 实现会批量处理,并保留独立掩码为每样本──

## 实际使用(Use It)

DINOv2 es el estándar de producción para 2026:

```python
import torch
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base")
model.eval()

# Per-image embeddings for zero-shot retrieval
with torch.no_grad():
    inputs = processor(images=[pil_image], return_tensors="pt")
    outputs = model(**inputs)
    embedding = outputs.last_hidden_state[:, 0]  # CLS token
```

El diseño de 768 dimensiones de embedaje es la base de la búsqueda de imágenes moderna, la búsqueda de imágenes y la búsqueda de datos de datos.

图文嵌入中的对应选择是 SigLIP o OpenCLIP;对 MAE 风格微调,`timm`仓库提供所有 MAE 检查点──

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-ssl-pretraining-picker.md`Según la cantidad de datos, el recurso de cálculo y las tareas de selección de las tareas de simulación de datos (SimCLR / MAE / DINOv2)
- `outputs/skill-linear-probe-runner.md`: Habilidad para la evaluación de la investigación lineal para combinar el codificador con un conjunto de datos con etiquetas.

## 练习(Ejercicios)

1. **（简单）**验证: para una buena instalación, la baja temperatura hará que InfoNCE 损失降低; para una instalación rápida, la baja temperatura hará que la pérdida aumente.`tau in [0.05, 0.1, 0.2, 0.5]`La relación con la pérdida.
2. **（中等）**实现 DINO 风格的中心缓冲区──展示没有中心化时,学生会在数轮内塌为常数向量──
3. **（困难）**En el 10o curso de TinyUNet, en el CIFAR-100 se ha entrenado MAE.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自监督（Self-supervised） | “无需标签” | 用代理任务从无标签数据产生有用表示 |
| 代理任务（Pretext task） | “替代任务” | 自监督学习期间使用的目标，例如重建图像块、匹配视图，预训练后丢弃 |
| 线性探测（Linear probe） | “冻结编码器加线性头” | 标准自监督评估，只在冻结特征上训练线性分类器 |
| InfoNCE | “对比损失” | 对余弦相似度做 softmax，正样本对作为目标类别，其余都是负样本 |
| 指数移动平均教师（EMA teacher） | “移动平均教师” | 教师权重是学生权重的指数移动平均，BYOL、MoCo、DINO 使用此方法 |
| 遮蔽比例（Mask ratio） | “隐藏图像块的百分比” | MAE 中被遮蔽图像块的占比，视觉为 75%，文本为 15% |
| 表示坍塌（Representation collapse） | “常数输出” | 编码器对所有输入输出同一常数向量的自监督失败，可用中心化、锐化或负样本防止 |
| DINOv2 | “生产自监督主干” | Meta 2023 年的自监督 ViT，2026 年最强的通用图像特征 |

## 延伸阅读(Lea más)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709):对比学习参考
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294)El método de los profesores estudiantiles
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT's掩码自编码器预训练
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT  ampliar para la producción de características utilizables
