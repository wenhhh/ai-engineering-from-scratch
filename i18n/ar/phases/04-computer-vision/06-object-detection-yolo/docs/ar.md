# 目标检测:从零实现 YOLO(اكتشاف الأشياء  YOLO من الصفر)

> الاختبار هو في كل مكان يتم تنفيذها من خلال التصفية والعودة، وإعادة استخدام غير القيمة العالية لتحجب نتائج التنظيف.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 解释网格与框设计 كيف سيتم تحويل الاختبار إلى مشكلة التنبؤ المكثف ، وتحديد معنى إصدار 张量 لكل قيمة عددية
- 计算边界框之间的交并比,并从零实现非极大值抑制
- في التدريب الاولي على العظام بناء الحد الأدنى من YOLO 风格检测头,包含分类、 هدف وجودية والحدود إطار العودة إلى الخسارة
- 阅读一行检测指标(精度@0.5、回忆、mAP@0.5、mAP@0.5:0.95), decide next step调整什么

## مشكلة (المشكلة)

                                                                                                                                                                                                                                                              

检测也让视觉中的各种工程取舍同时出现──你需要准确的边界框(归头)、每个框的正确类别(分类头)、模型知道何时没有目标可检测(目标存在性分数),以及每个真实的目标恰好一个预测(非极大值抑制)──缺少任意一项,流水线都会漏检测目标、报告虚构边界框,或在略有不同的位置对同一目标预测十五次.

يوولو ((أنت تبحث مرة واحدة فقط ، ريدمون وغيره 2016) من خلال شبكة卷积一次前向传播完成全部操作,使实时运行成为可能.

## مفهوم (المفهوم)

### 将检测视为密集预测(الاكتشاف كتنبؤ كثيف)

 分类器对每张图像输出 C 个数值──YOLO 风格检测器对每张图像输出 `(S x S x (5 + C))`个数值,其中 S 是空间网格大小──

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

`S * S`个网格单元中, كل单元预测 `B`个框──对于每个框:

- 4 个数值描述几何信息:`tx, ty, tw, th`.
- 1 个数值是目标存在性分数: هل يوجد مركز للهدف يقع داخل هذه الوحدة؟
- C 个数值是类概率──

كل وحدة`B * (5 + C)`个数值──VOC 设置 `S=13, B=2, C=20`时, كل وحدة لها 50 个数值.

### لماذا تستخدم الشبكة و مربع

عادةً ما نعود إلى كل هدف`(x, y, w, h)` هذا أمر صعب على شبكة الكولومات، لأن الصورة المسبقة لا ينبغي أن تجعل جميع التنبؤات تتحرك على نفس المسافة، كل هدف في الفضاء له موقع خاص به.

框(Anchor) حل مشكلة ثانية‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬`B`种先验框形,即框,预测相对各框的小偏移──模型学习选对框并微调它,而不是凭空回归──

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

现代检测器常使用特征金字塔网络(Feature Pyramid Network,FPN), لكل نوع من الاختلافات مع مجموعة من الصور:

### 解码预测(تنبؤات فك التشفير)

أصلي`tx, ty, tw, th`ليس الحدود، بل العودة إلى الهدف، والرسومات تحتاج إلى تغيير:

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`تحديد تحركات المركز داخل الوحدة`exp`让宽度可以相对框自由缩放,不改变符号;`stride`ستقوم الشبكة بتقليصها إلى صورة.

### 交并比(تقاطع على الاتحاد،IoU)

检测中衡量2框边界相似度 عام المؤشر:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$تمثل نفس الشيء تماماً$\mathrm{IoU} = 0$تعبر عن عدم التداخل.$\mathrm{IoU} \ge 0.5$◊ يو بين مربعين التوقيت 则用于非极大值抑制 (Non-Maximum Suppression,NMS)

### غير عالية القيمة (غير القيمة القصوى)

في مجال التدريب على الجوار، والتي تستخدم دائما لنفس الغرض للتنبؤ على الجوار.

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目標检测中的典型值为0.45──较新检测器用 `soft-NMS`.`DIoU-NMS`替换标准 NMS,或直接学习抑制过程(RT-DETR), ولكن الهدف الهيكلي هو نفسه.

### 损失(الخسارة)

يولو الخسارة هي ثلاثة فئات من الخسارة:

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

只有 واحد يحتوي على الهدف المساهمة الحدود إعادة التأثير والفصل الخسارة `lambda_noobj`عادةً يكون أقل، حوالي 0.5، لأن معظم الوحدات تكون فارغة، وإلا سيؤدي إلى الإضرارات الإجمالية.

现代变体用完全交并比比(Complete IoU,CIoU) أو المسافة交并比(Distance IoU,DIoU) استبدال متوسط الفوارق خطأ,MSE) مربع متوسط، إضاعة مربع،تحسين مباشرة IoU; مع تركيز خسارة(خسارة مركزية) معالجة类别不平衡, مع质量焦点损失平衡目标存在性──三部分结构不变──

### 检测指标(مقاييس الكشف)

准确率 لا يمكن استخدامها مباشرة في الاختبار، ويمكن أن تكون هناك أربعة مؤشرات:

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**: مُعدل للصواب في التنبؤات، هناك الكثير من الصواب الحقيقي
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**: في الهدف الحقيقي وجدت كم
- **AP@0.5**: يبلغ قيمة                                                                                                                                                                                                                                                            
- **mAP@0.5:0.95**: في يو يو                                                                                                                                                                                                                                                             

أربع أشياء يجب أن تقرر. mAP@0.5 很强、 mAP@0.5:0.95 很弱, يظهر أن المحقق يمكن فقط تحديد القليل، الحدود لا يكفي لتصقق; قابلة للاستخدام أفضل مربع للعودة إلى الخسارة.

```figure
object-detection-nms
```

## 动手实现(بنيها)

### 第 1 步:交并比(خطوة 1: IoU)

أساس هذه الدورة`(x1, y1, x2, y2)`格式的边界框数组──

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

返回形状为 `(N_a, N_b)`المقياس مع مربع حقيقي واحد، سوف يتم تعيين عدد واحد من`(1, 4)`.

### 第2 步: غير عالية القيمة (غير عالية القيمة)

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

نتيجة تحديد، ترتيب`O(N log N)`التعقيد، وتطابق على نفس الإدخال`torchvision.ops.nms`من تصرفاتها

### 第3 步:边界框编码与解码(خطوة 3: تشفير وتشفير الصندوق)

في الصور المرتبطة بالشبكة العودة الفعلية`(tx, ty, tw, th)`目標之间转换──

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

测试: على المركز صارمة تقع في الصفوف الداخلية للقطعة، يجب أن يتم إعادة الصفوف الأصلية.`encode`سوف يكون مركز الانتقال لـ عدة احتمالات`decode`中 `sigmoid`                                                                                                                                                                                                                                                              `1e-6`个单元──下文 `assign_targets`تخزين نفس اللوجيت، لذلك اختبار رأس في`decode`期望的空间中训练──

### 第 4 步:最小 YOLO 检测头(خطوة 4: رأس YOLO الحد الأدنى)

لـ (تأثير) التنفيذ 1x1 卷积,重塑为`(B, S, S, num_anchors, 5 + C)`.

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

输出形状:`(N, H, W, num_anchors, 5 + C)` ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬`[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`.

### 第5 步:分配真实目标(خطوة 5: تحديد الحقيقة الأساسية)

كل مربع حقيقي يقرر من أيّ`(cell, anchor)`المسؤولة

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

框选择采用与真实框形 IoU 最佳的规则,这是低成本近似,符合YOLOv2/v3 的分配方式──v5 及后续版本用任务对齐匹配、动态 k等更复杂策略完善相同思想──

### 第 6 步: 三类损失(خطوة 6: الخسائر الثلاثة)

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

كل يوم يولو تعليمي كل مرة يتم تصفيفها أو مسحها هذه الأربعة خسائر الوزن.`lambda_coord=5, lambda_noobj=0.5`على الصعيد الأصلي من مقال YOLOv1 ، حتى الآن لا يزال معقولة القيمة المخصصة.

### 第7 步:推理流水线(خطوة 7: خط أنابيب الإستثمار)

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

هذا هو طريق التقييم الكامل:检测头 -> 解码 -> 值选 -> NMS。

## 实际应用(استعمل ذلك)

`torchvision.models.detection`提供概念结构相同的生产检测器, تحميل نموذج التدريب المسبق فقط تحتاج إلى ثلاثة صفات.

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

实时推理流水线 عادة ما تستخدم `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)` النموذج الداخلي يدرك الكود و NMS، العودة إلى نفس ما تم بناؤه فوق `boxes / scores / labels`ثلاثة أفراد

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-detection-metric-reader.md`:将一行 `precision, recall, AP, mAP@0.5:0.95`معدل تحويل إلى معنى التشخيص والأكثر فائدة من معنى التجربة التالية
- `outputs/skill-anchor-designer.md`: give determin true box داتا كومبيل، في `(w, h)`أعلى النشاطات المحددة لـ k                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

## 练习(تمارين)

1. **（简单）** تحقيق `box_iou`، في 1000 على الحدود المتاحة`torchvision.ops.box_iou`مقارنة، التحقق أكبر مطلق فرق صغير`1e-6`.
2. **（中等）**ستعمل`yolo_loss`改为使用 `CIoU`في مجموعة بيانات مركبة تحتوي على 100 صورة، يثبت نفس التدريبات في الجولة التالية،
3. **（困难）**تطبيق التفكير متعدد الأبعاد: تطبيق نفس الصورة على ثلاث نماذج دخول ذات قرار، مع التفكير في إطار التوقعات، والتنفيذ في آخر مرة في NMS.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640): لا يزال كل يوولو بعد ذلك هو تحسين على هذا الهيكل
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767): إدخال مقالات متعددة الأطوال في FPN 风格检测头的论文,图解仍最清晰
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com): تحليلات الإنتاج الحالية، تغطية المجموعة البيانية
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904):以浅显语言介绍完整检测器家族, لفهم علاقة DETR、RetinaNet、FCOS و YOLO قيمة كبيرة
