# 目标检测:从零实现 YOLO(Object Detection  YOLO do zero)

> O teste é realizado em cada posição de cada traço, com o resultado de limpeza de uma reutilização de um supressão de não-muito-valor.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 解释网格与框设计如何将检测变成密集预测问题,并说出张量输出张量每个数值的含义
- 計算边界框之间的交并比,并从零实现非极大值抑制
- Na pré-treinamento, os membros do corpo devem ser formados por um conjunto de componentes de cada tipo de teste, incluindo uma divisão de classes, um objetivo de existência e um limite de perda de volta.
- 阅读一行检测指标(precision@0.5、recall、mAP@0.5、mAP@0.5:0.95), decide next step调整什么

## 问题(O problema)

O teste diz que o quadro é um cachorro. O teste diz que o quadro é um sitemap (112, 40, 280, 210)  em um cão,  400, 180, 560, 310)  em um gato, no quadro não há outro objetivo .

检测也让视觉中的各种工程取舍同时出现──你需要准确的边界框 (?? 归头) 、每个框的正确类别 (?? 分类头) 、模型知道何时没有目标可检测 (?? 目标存在性分数),以及每个真实目标恰好一个预测 (?? 目标不极大值抑制)──缺少任意一项,流水线都会漏检测目标、报告虚构边界框,或在略有不同的位置对同一目标预测十五次──

YOLO(You Only Look Once, Redmon 等,2016) através de uma fase de desenvolvimento da rede de roll积传播, completa toda a operação, tornando possível o funcionamento real.

## 概念(O conceito)

### 将检测视为密集预测(Detecção como previsão densa)

Classificador para cada imagem de saída C 个数值。YOLO 风格检测器 para cada imagem de saída `(S x S x (5 + C))`个数值, em que S é o espaço 网格大小──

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

`S * S`个网格单元中, cada um deles pré-`B`个框──对于每个框:

- 4 个数值 descrição de informações:`tx, ty, tw, th`- Não.
- 1 个数值是目标存在分数: Existe o centro do objetivo localizado dentro desta unidade?
- C 个数值是类概率──

Cada unidade comum`B * (5 + C)`个数值──VOC 设置 `S=13, B=2, C=20`时, cada unidade é de 50 个数值.

### Por que usar redes e quadros?

Normal regresso para cada objetivo pré-conhecimento absolutamente `(x, y, w, h)` Isto é muito difícil para a rede de volumes, pois a imagem em plano não deve permitir que todas as previsões se movam na mesma distância, cada objetivo no espaço tem sua própria posição fixa.

框(Anchor) resolver o segundo problema──3x3 卷积很难感受野为16 像素的特征单元中直接归归一个500 像素宽的框──因此, nós definimos cada unidade `B`O modelo de aprendizagem é uma forma de pré-experiência, ou seja, um pré-estimado em relação a cada um dos quadros.

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

现代检测器常使用特征金字塔网络(Feature Pyramid Network,FPN), por tipo de resolução com diferentes框集合:浅层高分辨率图上放小框,深层低分辨率图上放大框──思想相同,只是尺度更多──

### 解码预测(Descodificação previsões)

Originário`tx, ty, tw, th`Não é um bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`O desvio do centro será limitado ao interior da unidade;`exp`让宽度可以相对框自由缩放,而不改变符号;`stride`A partir de v2, cada versão do YOLO é igual.

### 交并比(Intersecção-a-União,IoU)

检测中衡量两边框相似度的通用指标:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$Expressão totalmente igual,$\mathrm{IoU} = 0$Indica não sobreposição. O valor entre o quadro de previsão e o quadro de realidade determina se o quadro de previsão é um caso real, normalmente exigindo$\mathrm{IoU} \ge 0.5$◊ IoU entre dois pre­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

### Não-o máximo de supressão)

Na sequência de um sistema de controle de dados, o sistema de controle de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目標检测中的典型值为0.45──较新检测器用 `soft-NMS`- Não.`DIoU-NMS`替换标准 NMS,或直接学习抑制过程 (RT-DETR), mas o objetivo estrutural é o mesmo.

### 损失(A perda)

A perda de YOLO é de três classes:

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

 só contém unidades de contribuição de objetivo  limite de regresso e de classificação de perdas  não tem unidades de contribuição de objetivo  existência de perdas, o modelo da igreja permanece silencioso`lambda_noobj`Normalmente, cerca de 0,5, porque a maioria das unidades está em vazio, caso contrário, irá conduzir a perda total.

现代变体用完全交并比比较 (Complete IoU, CIoU) or distance交并比比较 (Distance IoU, DIoU) substituir mediação de erro (Mean Square Error, MSE) 框损失,直接优化 IoU;用焦点损失 (Focal Loss) 处理类别不平衡,用质量焦点损失平衡目标存在性――三部分结构不变――

### 检测指标(metricas de detecção)

A taxa de precisão não pode ser utilizada diretamente para a detecção, sendo que os seguintes quatro indicadores podem ser:

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**No caso dos números de previsão, há muitas coisas verdadeiras.
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**O meu objetivo é encontrar o que é que eu quero.
- **AP@0.5**O valor de IOU é de 0,5 时精确率召回率曲线下面面积, por classe de um valor numérico.
- **mAP@0.5:0.95**O valor de 0,55 ̊... ̊ 0,95 ̊ é o indicador de COCO mais rigoroso e também o mais informativo.

O sistema de teste de alta precisão, baixa precisão, baixa precisão, deve reduzir o valor da confiança ou aumentar o peso da existência do objetivo.

```figure
object-detection-nms
```

## 动手实现(Construir)

### 第 1 步:交并比(Passo 1: IoU)

O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`(x1, y1, x2, y2)`格式的边界框数组──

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

返回形状为 `(N_a, N_b)`Comparar com um único quadro real, um dos dois conjuntos é definido como`(1, 4)`- Não.

### 第 2 步:非极大值抑制 (Não-máxima supressão)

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

Resultados definidos, sequência trazendo`O(N log N)`Complicidade e correspondência`torchvision.ops.nms`De comportamento.

### 第 3 步:边界框编码与解码(Passo 3: codificação e decodificação de caixa)

Em imagens de segmentação e retorno real da rede`(tx, ty, tw, th)`目標間轉換──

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

测试: para o centro estritamente localizado dentro do quadro do único, primeiro codificar e re-descombinar, deve ser possível recuperar o quadro original.`encode`A concentração de um centro de transferência é proporcional ao número de chances (logit), ou seja:`decode`- Não .`sigmoid`O que é o que acontece com o sistema de transferência de dados?`1e-6`个单元──下文 `assign_targets`存储相同的 logit, portanto,检测头在 `decode`期望的空间中训练──

### 第 4 步: mínima YOLO 检测头(Passo 4: Uma cabeça mínima de YOLO)

Para executar um 1x1 卷积, reformulação para `(B, S, S, num_anchors, 5 + C)`- Não.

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

输出形状:`(N, H, W, num_anchors, 5 + C)`                                                                                                                                                                                                                                                              `[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`- Não.

### 第 5 步: distribuir verdadeiros objetivos (Etap 5: atribuição de verdade fundamental)

Para cada quadro real decidir por qual `(cell, anchor)`- Não.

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

框选择采用与真实框形 IoU 最佳的规则, é de baixo custo, aproximada, com o modo de distribuição de YOLOv2/v3 em conformidade.

### 第 6 步: 三类损失(Passo 6: As três perdas)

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

Cada programa de YOLO vai codificar ou espremer estas quatro perdas de peso.`lambda_coord=5, lambda_noobj=0.5`Para o original YOLOv1 论文, até hoje ainda é um valor de referência razoável.

### 第 7 步:推理流水线(Passo 7: Pipeline de inferência)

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

É o caminho completo para a avaliação:

## 实际应用(Use It)

`torchvision.models.detection`提供概念结构相同的生产检测器, carga pré-entrenamento modelo apenas precisa de três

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

实时推理流水线                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)` O modelo interno está em código de compreensão e NMS, retornar ao mesmo que o que você construiu sobre ele.`boxes / scores / labels`Três grupos.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-detection-metric-reader.md`- Não .`precision, recall, AP, mAP@0.5:0.95`Indicativo transformado em um diagnóstico e o mais útil seguinte experiência de sugestão.
- `outputs/skill-anchor-designer.md`: give determin real box dados, em `(w, h)`Na primeira fase, os dados são apresentados em um conjunto de quadros de cada nível de FPN e são apresentados em um conjunto de quadros de cada nível de FPN.

## 练习(Exercícios)

1. **（简单）** realização `box_iou`, em 1000 para o cadastro de fronteira arbitrário`torchvision.ops.box_iou`Comparar, verificar o maior absoluto diferença menor do que `1e-6`- Não.
2. **（中等）**- Não .`yolo_loss`改为使用 `CIoU`Em um conjunto de dados de 100 imagens, comprovando a mesma formação, a CIoU 收后的 mAP@0.5:0.95 优于MSE。
3. **（困难）**实现多尺度推理: colocar a mesma imagem em três modelos de entrada de resolução, juntar e fazer uma previsão, finalmente executar uma vez o NMS.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640)A partir de agora, cada YOLO foi feito para melhorar esta estrutura.
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767)Introdução de vários estudos de PPN, ilustração ainda mais clara
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com)A formação de um grupo de dados é um dos principais elementos que contribuem para a formação de um grupo de dados.
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904)A relação entre DETR、RetinaNet、FCOS e YOLO é muito valiosa para compreender:
