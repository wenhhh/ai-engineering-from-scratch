# 目标检测: desde零实现 YOLO(Detección de objetos  YOLO desde cero)

> 检测就是在特征图中运行分类与归归,再使用非极大值抑制清理结果──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释网格与框设计如何将检测变成密集预测问题,并说出输出张量每个数值的含义
- 计算边界框之间的交并比,并从零实现非极大值抑制
- En el preentrenamiento de la estructura de la construcción de la menor YOLO 风格检测头, contiene la clasificación 目标存在性和边界框回归损失
- 阅读一行检测指标(precision@0.5、recall、mAP@0.5、mAP@0.5:0.95), decide el siguiente paso para modificar qué

## 问题(El problema)

La prueba dice que el cuadrado es un perro. La prueba dice que el cuadrado es un perro. El cuadrado es un cuadrado de un cuadrado. El cuadrado es un cuadrado de un cuadrado. El cuadrado es un cuadrado de un cuadrado. El cuadrado es un cuadrado de un cuadrado. El cuadrado es un cuadrado de un cuadrado. El cuadrado es un cuadrado de un cuadrado.

检测也让视觉中的各种工程取舍同时出现──你需要准确的边界框(回归头)、每个框的正确类别(分类头)、模型知道何时没有目标可检测(目标存在性分数),以及每个真实目标恰好一个预测(非极大值抑制)──缺少任意一项,流水线都会漏检测目标、报告虚构边界框,或在略有不同的位置对同一目标预测十五次──

YOLO(You Only Look Once, Redmon 等,2016) a través de una primera tendencia de la red de roll积传播 completar todas las operaciones, haciendo posible el funcionamiento real tiempo.

## 概念(El concepto)

### 将检测视为密集预测(Detección como predicción densa)

C 个数值. YOLO 风格检测器 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输     输    输 输          输  输             输  输 输                                                                             `(S x S x (5 + C))`个数值, entre ellos S es espacio 网格大小──

```mermaid
flowchart LR
    IMG["输入 416x416 RGB"] --> BB["骨干网络<br/>(ResNet, DarkNet, ...)"]
    BB --> FM["特征图<br/>(C_feat, 13, 13)"]
    FM --> HEAD["检测头<br/>（1x1 卷积）"]
    HEAD --> OUT["输出张量<br/>(13, 13, B * (5 + C))"]
    OUT --> DEC["解码<br/>（网格 + sigmoid + exp）"]
    DEC --> NMS["非极大值抑制"]
    NMS --> RESULT["最终边界框"]

    style IMG fill:#dbeafe,stroke:#2563eb
    style HEAD fill:#fef3c7,stroke:#d97706
    style NMS fill:#fecaca,stroke:#dc2626
    style RESULT fill:#dcfce7,stroke:#16a34a
```

`S * S`个网格单元中, cada uno de ellos`B`个框──对于每个框:

- 4 个数值 describir几何信息:`tx, ty, tw, th`¿Qué es eso?
- 1 个数值是目标存在分数: ¿Hay algún centro de objetivo dentro de esta unidad?
- C 个数值是类概率──

Cada unidad de la comunidad`B * (5 + C)`个数值──VOC 设置 `S=13, B=2, C=20`时, cada unidad tiene un valor de 50 个数量.

### ¿Por qué usar la red y el cuadro?

Normal regreso para cada objetivo , ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡`(x, y, w, h)` Esta es una dificultad para la red de volúmenes, ya que la imagen plana no debe permitir que todas las predicciones se muevan a la misma distancia, cada objetivo en el espacio tiene su propia posición fija.

框(Anchor) resolver el segundo problema──3x3 卷积很难感受野为16 像素的特征单元中直接归归归一个500 像素宽的框──因此, nosotros lo definimos previamente para cada unidad `B`种先验框形,即框,预测相对各框的小偏移──模型学习选对框并微调它,而不是凭空回归──

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

现代检测器常使用特征金字塔网络(Feature Pyramid Network,FPN), por tipo de resolución con diferentes框集合:浅层高分辨率图上放小框,深层低分辨率图上放大框──思想相同,只是尺寸更多──

### 解码预测(Predicciones de decodificación)

Originario`tx, ty, tw, th`No es un bordero de bordes, sino que regresa a la meta, el dibujo antes necesita cambiar:

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`La movilidad del centro se limitará a la unidad interna;`exp`让宽度可以相对框自由缩放, sin cambiar el símbolo;`stride`Se aclarará el red de la red en la imagen. Desde v2, cada versión de YOLO tiene los mismos pasos de decodificación.

### 交并比(Intersección sobre la Unión,IoU)

检测中衡量两边框相似度的通用指标:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$Se muestra completamente igual,$\mathrm{IoU} = 0$Indicar no sobreposición. En el caso de la realidad, la UO decide si la realidad es un caso real.$\mathrm{IoU} \ge 0.5$◊ IoU entre dos cuadros de predicción 则用于非极大值抑制 (Non-Maximum Suppression,NMS)去重──

### No muy grande de la supresión

En el cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro cuadro de cuadro de cuadro de cuadro cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento cuento

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目标检测中的典型值为0.45──较新检测器用 `soft-NMS`¿Qué es esto?`DIoU-NMS`替换标准 NMS,或直接学习抑制过程 (RT-DETR), pero el propósito estructural es el mismo.

### 损失(La pérdida)

YOLO  pérdida es tres clases de pérdida de la adición de derechos y:

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

 sólo contiene unidad de contribución objetivo  Frontera de regreso y de pérdida de clases                                                                                                                                                                                                                                                   `lambda_noobj`Normalmente es menor, alrededor de 0,5, porque la mayoría de las unidades están en vacío, de lo contrario, se conducirá a la pérdida total.

现代变体用完全交并比比 (Complete IoU, CIoU) o distancia交并比 (Distance IoU, DIoU) sustitución media de la forma de error (Median Square Error, MSE) de la caja de pérdida, directamente optimización IoU; con foco de pérdida (Focal Loss) de tratamiento (Class:Balance), con la calidad de foco de pérdida de equilibrio (Quote Focus Loss) de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la cubo de la

### 检测指标(Metricas de detección)

准确率 no puede ser utilizado directamente para la detección, los siguientes cuatro indicadores pueden:

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**En el caso de las previsiones, hay muchas cosas reales.
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**En el verdadero objetivo encontré lo que quería.
- **AP@0.5**:IU value de 0.5 时精确率召回率曲线下面积, por clase de un valor numérico―
- **mAP@0.5:0.95**En IoU valor 0.5、0.55、...、0.95  上对 AP 求平均──这是 COCO índice, más estricto, también más con información──

Cuatro cosas deben reportarse: mAP@0.5 很强、mAP@0.5:0.95 很弱, indicó que el inspector sólo puede ubicarse de manera aproximada, el marco de frontera no es suficiente para sujetarlo; se puede usar un marco mejor para regresar a la pérdida de reparación.

```figure
object-detection-nms
```

## 动手实现(Construirlo)

### 第 1 步:交并比(Pase 1: IoU)

La base de este curso es el cálculo.`(x1, y1, x2, y2)`格式的边界框数组──

```python
import numpy as np

def box_iou(boxes_a, boxes_b):
    ax1, ay1, ax2, ay2 = boxes_a[:, 0], boxes_a[:, 1], boxes_a[:, 2], boxes_a[:, 3]
    bx1, by1, bx2, by2 = boxes_b[:, 0], boxes_b[:, 1], boxes_b[:, 2], boxes_b[:, 3]

    inter_x1 = np.maximum(ax1[:, None], bx1[None, :])
    inter_y1 = np.maximum(ay1[:, None], by1[None, :])
    inter_x2 = np.minimum(ax2[:, None], bx2[None, :])
    inter_y2 = np.minimum(ay2[:, None], by2[None, :])

    inter_w = np.clip(inter_x2 - inter_x1, 0, None)
    inter_h = np.clip(inter_y2 - inter_y1, 0, None)
    inter = inter_w * inter_h

    area_a = (ax2 - ax1) * (ay2 - ay1)
    area_b = (bx2 - bx1) * (by2 - by1)
    union = area_a[:, None] + area_b[None, :] - inter
    return inter / np.clip(union, 1e-8, None)
```

返回形状为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `(N_a, N_b)`Para comparar con un solo cuadro real, se establecerá un número de dos.`(1, 4)`¿Qué es eso?

### Sección 2: Represión de no máximo)

```python
def nms(boxes, scores, iou_threshold=0.45):
    order = np.argsort(-scores)
    keep = []
    while len(order) > 0:
        i = order[0]
        keep.append(i)
        if len(order) == 1:
            break
        rest = order[1:]
        ious = box_iou(boxes[[i]], boxes[rest])[0]
        order = rest[ious <= iou_threshold]
    return np.array(keep, dtype=np.int64)
```

 Resultados definidos, ordenados `O(N log N)`complejidad, y se ajustan a la misma entrada `torchvision.ops.nms`De comportamiento.

### Paso 3: Código y decodificación de caja)

En la imagen de la red de la realidad regreso `(tx, ty, tw, th)`目標之间转换──

```python
def encode(box_xyxy, cell_x, cell_y, stride, anchor_wh):
    x1, y1, x2, y2 = box_xyxy
    cx = 0.5 * (x1 + x2)
    cy = 0.5 * (y1 + y2)
    w = x2 - x1
    h = y2 - y1
    off_x = np.clip(cx / stride - cell_x, 1e-6, 1 - 1e-6)
    off_y = np.clip(cy / stride - cell_y, 1e-6, 1 - 1e-6)
    tx = np.log(off_x / (1 - off_x))
    ty = np.log(off_y / (1 - off_y))
    tw = np.log(w / anchor_wh[0] + 1e-8)
    th = np.log(h / anchor_wh[1] + 1e-8)
    return np.array([tx, ty, tw, th])


def decode(tx_ty_tw_th, cell_x, cell_y, stride, anchor_wh):
    tx, ty, tw, th = tx_ty_tw_th
    cx = (sigmoid(tx) + cell_x) * stride
    cy = (sigmoid(ty) + cell_y) * stride
    w = anchor_wh[0] * np.exp(tw)
    h = anchor_wh[1] * np.exp(th)
    return np.array([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2])


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))
```

测试: para el centro estrictamente se encuentra en el marco interno del unidad primero codificar y descifrar, debe poder volver a salir del marco original (solo hay un error de punto)`encode`La tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia de la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a la tendencia a a a a a a a a a a a a a la tendencia a a a a la tendencia a a a a a a a a a a a a a a a a a la tendencia a a a a a a a a a a a.`decode`En el centro`sigmoid`La diferencia de cambio de la línea de trabajo es muy alta.`1e-6`个单元──下文 `assign_targets` almacenamiento de la misma lógica, por lo tanto, la inspección en `decode`期望的空间中训练──

### 第 4 步: mínimo YOLO 检测头(Pase 4: Una cabeza mínima de YOLO)

Para el rasgo de ejecutar un 1x1 卷积, volver a plasmar`(B, S, S, num_anchors, 5 + C)`¿Qué es eso?

```python
import torch
import torch.nn as nn

class YOLOHead(nn.Module):
    def __init__(self, in_c, num_anchors, num_classes):
        super().__init__()
        self.num_anchors = num_anchors
        self.num_classes = num_classes
        self.conv = nn.Conv2d(in_c, num_anchors * (5 + num_classes), kernel_size=1)

    def forward(self, x):
        n, _, h, w = x.shape
        y = self.conv(x)
        y = y.view(n, self.num_anchors, 5 + self.num_classes, h, w)
        y = y.permute(0, 3, 4, 1, 2).contiguous()
        return y
```

输出形状:`(N, H, W, num_anchors, 5 + C)`❖ Última conservación `[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`¿Qué es eso?

### 第 5 步: distribuir verdadero objetivo

Para cada verdadera caja decide por cuál.`(cell, anchor)` Responsable

```python
def assign_targets(boxes_xyxy, classes, anchors, stride, grid_size, num_classes):
    num_anchors = len(anchors)
    target = np.zeros((grid_size, grid_size, num_anchors, 5 + num_classes), dtype=np.float32)
    has_obj = np.zeros((grid_size, grid_size, num_anchors), dtype=bool)

    for box, cls in zip(boxes_xyxy, classes):
        x1, y1, x2, y2 = box
        cx, cy = 0.5 * (x1 + x2), 0.5 * (y1 + y2)
        gx, gy = int(cx / stride), int(cy / stride)
        bw, bh = x2 - x1, y2 - y1

        ious = np.array([
            (min(bw, aw) * min(bh, ah)) / (bw * bh + aw * ah - min(bw, aw) * min(bh, ah))
            for aw, ah in anchors
        ])
        best = int(np.argmax(ious))
        aw, ah = anchors[best]

        off_x = np.clip(cx / stride - gx, 1e-6, 1 - 1e-6)
        off_y = np.clip(cy / stride - gy, 1e-6, 1 - 1e-6)
        target[gy, gx, best, 0] = np.log(off_x / (1 - off_x))
        target[gy, gx, best, 1] = np.log(off_y / (1 - off_y))
        target[gy, gx, best, 2] = np.log(bw / aw + 1e-8)
        target[gy, gx, best, 3] = np.log(bh / ah + 1e-8)
        target[gy, gx, best, 4] = 1.0
        target[gy, gx, best, 5 + cls] = 1.0
        has_obj[gy, gx, best] = True
    return target, has_obj
```

框选择采用与真实框形 IoU 最佳的规则, es un poco más caro, es compatible con el modo de distribución de YOLOv2/v3──v5 及后续版本用任务对齐匹配、动态 k等更复杂策略完善相同思想──

### Seis pasos: tres pérdidas

```python
def yolo_loss(pred, target, has_obj, lambda_coord=5.0, lambda_obj=1.0, lambda_noobj=0.5, lambda_cls=1.0):
    has_obj_t = torch.from_numpy(has_obj).bool()
    target_t = torch.from_numpy(target).float()

    # box-regression loss: only on cells with objects
    box_pred = pred[..., :4][has_obj_t]
    box_true = target_t[..., :4][has_obj_t]
    loss_box = torch.nn.functional.mse_loss(box_pred, box_true, reduction="sum")

    # objectness loss
    obj_pred = pred[..., 4]
    obj_true = target_t[..., 4]
    loss_obj_pos = torch.nn.functional.binary_cross_entropy_with_logits(
        obj_pred[has_obj_t], obj_true[has_obj_t], reduction="sum")
    loss_obj_neg = torch.nn.functional.binary_cross_entropy_with_logits(
        obj_pred[~has_obj_t], obj_true[~has_obj_t], reduction="sum")

    # classification loss on cells with objects
    cls_pred = pred[..., 5:][has_obj_t]
    cls_true = target_t[..., 5:][has_obj_t]
    loss_cls = torch.nn.functional.binary_cross_entropy_with_logits(
        cls_pred, cls_true, reduction="sum")

    total = (lambda_coord * loss_box
             + lambda_obj * loss_obj_pos
             + lambda_noobj * loss_obj_neg
             + lambda_cls * loss_cls)
    return total, {"box": loss_box.item(), "obj_pos": loss_obj_pos.item(),
                   "obj_neg": loss_obj_neg.item(), "cls": loss_cls.item()}
```

Cada programa de YOLO se codifica o se escanea con la fuerza de los cuatro.`lambda_coord=5, lambda_noobj=0.5`Para la respuesta original de YOLOv1, hasta el momento sigue siendo un valor de referencia razonable.

### Sección 7: Introducción de la línea de flujo de agua

解码检测头原始输出,应用 sigmoid/exp,按目标存在性值选,再执行 NMS──

```python
def postprocess(pred_tensor, anchors, stride, img_size, conf_threshold=0.25, iou_threshold=0.45):
    pred = pred_tensor.detach().cpu().numpy()
    grid_h, grid_w = pred.shape[1], pred.shape[2]
    num_anchors = len(anchors)

    boxes, scores, classes = [], [], []
    for gy in range(grid_h):
        for gx in range(grid_w):
            for a in range(num_anchors):
                tx, ty, tw, th, obj, *cls = pred[0, gy, gx, a]
                score = sigmoid(obj) * sigmoid(np.array(cls)).max()
                if score < conf_threshold:
                    continue
                cls_idx = int(np.argmax(cls))
                cx = (sigmoid(tx) + gx) * stride
                cy = (sigmoid(ty) + gy) * stride
                w = anchors[a][0] * np.exp(tw)
                h = anchors[a][1] * np.exp(th)
                boxes.append([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2])
                scores.append(float(score))
                classes.append(cls_idx)

    if not boxes:
        return np.zeros((0, 4)), np.zeros((0,)), np.zeros((0,), dtype=int)
    boxes = np.array(boxes)
    scores = np.array(scores)
    classes = np.array(classes)
    keep = nms(boxes, scores, iou_threshold)
    return boxes[keep], scores[keep], classes[keep]
```

Éste es el camino completo de evaluación:检测头 -> 解码 -> 值选 -> NMS。

## 实际应用(Use It)

`torchvision.models.detection`提供概念结构相同的生产检测器, carga pre-entrenamiento modelo sólo necesita tres ramas.

```python
import torch
from torchvision.models.detection import fasterrcnn_resnet50_fpn_v2

model = fasterrcnn_resnet50_fpn_v2(weights="DEFAULT")
model.eval()
with torch.no_grad():
    predictions = model([torch.randn(3, 400, 600)])
print(predictions[0].keys())
print(f"boxes:  {predictions[0]['boxes'].shape}")
print(f"scores: {predictions[0]['scores'].shape}")
print(f"labels: {predictions[0]['labels'].shape}")
```

实时推理流水线 usualmente se utiliza `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)` El modelo interno está comprendido en el código y NMS, regresando al mismo que el que se construye en el modelo.`boxes / scores / labels`Tres grupos.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-detection-metric-reader.md`:将一行 `precision, recall, AP, mAP@0.5:0.95`Indicativo de la prueba y de la prueba más útil siguiente.
- `outputs/skill-anchor-designer.md`: Give Definit Real Box Dataset, en el`(w, h)`Sobre la aplicación de k 均值聚类, regresar a cada FPN 层的框集合及选择合适框数所需覆盖率统计的技能──

## 练习(Ejercicios)

1. **（简单）**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `box_iou`, en 1.000 para el marco de fronteras de la`torchvision.ops.box_iou`Comparar, prueba máxima absoluta diferencia menor que `1e-6`¿Qué es eso?
2. **（中等）**¿ Qué ?`yolo_loss`改为使用 `CIoU`En el conjunto de datos de 100 imágenes, demostrando la misma formación en la siguiente ronda, CIoU 收后的 mAP@0.5:0.95 优于MSE。
3. **（困难）**实现推理多尺度: realizar la misma imagen en tres modelos de entrada de resolución, juntar y predicir, y finalmente ejecutar una vez NMS.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 锚框（Anchor） | “边界框先验” | 每个网格单元上的预定义框形状，网络预测相对它的偏移而非绝对坐标 |
| 交并比（Intersection-over-Union，IoU） | “重叠度” | 两个框的交集面积除以并集面积，是检测中的通用相似度指标 |
| 非极大值抑制（Non-Maximum Suppression，NMS） | “去重” | 保留最高分预测，移除与其重叠超过阈值的预测的贪心算法 |
| 目标存在性（Objectness） | “这里有东西吗” | 每个锚框、每个单元的标量，预测是否有目标中心位于该单元内 |
| 网格步幅（Grid stride） | “下采样倍数” | 每个网格单元对应的像素数；416 像素输入配 13 格检测头，步幅为 32 |
| 平均精度均值（Mean Average Precision，mAP） | “平均精度的平均值” | 对精确率召回率曲线下面积按类别求平均，COCO 还按 IoU 阈值平均 |
| AP@0.5 | “PASCAL VOC AP” | IoU 阈值为 0.5 的平均精度，是较宽松的版本 |
| mAP@0.5:0.95 | “COCO AP” | 对 0.5..0.95、步长 0.05 的 IoU 阈值求平均，是严格版本和当前社区标准 |

## 延伸阅读(Lea más)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640)En el futuro, cada uno de los proyectos de desarrollo de la estructura se ha mejorado.
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767): introducción de la FPN de múltiples dimensiones 风格检测头的论文,图解仍最清晰
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com): actual producción referencia, cobertura de datos conjunto formato, aumento y formación de la formación
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904)En el contexto de la investigación, el estudio de la tecnología de detección de datos (RETINET) y la investigación de la tecnología de detección de datos (YOLO) se ha desarrollado en el campo de la detección de datos (RETINET).
