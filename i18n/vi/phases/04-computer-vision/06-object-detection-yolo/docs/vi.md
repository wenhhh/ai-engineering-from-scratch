# 目标检测: từ零实现 YOLO(Khám phá đối tượng  YOLO từ đầu)

> 检测就是在特征图中运行分类与归归,再使用非极大值抑制清理结果──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 网格与框设计如何将检测转化为密集预测问题,并说出张量每个数值的含义
- 计算边界框之间的交并比,并从零实现非极大值抑制
- Trong quá trình huấn luyện xương xây dựng YOLO 风格检测头, chứa phân loại 目标存在性和边界框回归损失
- 阅读一行检测指标(precision@0.5、recall、mAP@0.5、mAP@0.5:0.95), quyết định bước tiếp theo điều chỉnh gì

## 问题(Vấn đề)

phân loại nói là  bức ảnh này là một con chó ∙ kiểm tra nói rằng  hình ảnh坐标 (112, 40, 280, 210) 处有一个狗,(400, 180, 560, 310) 处有一个猫, trong画面没有其他目标── từ mỗi bức ảnh dự đoán một nhãn, thành dự đoán số lượng biến đổi带标签边界框, cấu trúc này thay đổi dựa trên tất cả các hệ thống tự trị ∙ giám sát sản phẩm ∙文档布局解析器和工厂视觉生产线──

检测也让视觉中的各种工程取舍同时出现――你需要准确的边界框 (??)  (??)  (??)  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  () )  ()  ()  ()  ()  ()  ()  () )  ()  ()  ()  ()  (

YOLO(You Only Look Once, Redmon 等,2016) thông qua một lần trước tiên truyền tải mạng lưới卷积完成全部操作,使实时运行成为可能.

## 概念(The Concept)

### 将检测视为密集预测(Khám phá như dự đoán dày đặc)

phân loại thiết bị cho mỗi bức ảnh xuất C 个数值――YOLO 风格检测器 cho mỗi bức ảnh xuất `(S x S x (5 + C))`个数值, trong đó S là không gian 网格大小──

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

`S * S`个网格单元中, mỗi đơn vị预测 `B`个框── đối với mỗi框:

- 4 个数值 mô tả几何信息:`tx, ty, tw, th`
- 1 个数值 là mục tiêu tồn tại 个数: Có trung tâm của mục tiêu nằm trong đơn vị này không?
- C 个数值 là loại概率.

Mỗi đơn vị chung`B * (5 + C)`个数值──VOC 设置 `S=13, B=2, C=20`时, mỗi đơn vị có giá trị số 50 个.

### Tại sao sử dụng 网格和框( Tại sao lưới và neo)

Thông thường quay lại sẽ có mỗi mục tiêu dự đoán tuyệt đối `(x, y, w, h)`◊ Điều này rất khó khăn đối với mạng lưới khối lượng, bởi vì hình ảnh không nên để tất cả các dự đoán đều di chuyển cùng một khoảng cách, mỗi mục tiêu trong không gian có vị trí riêng của họ.

框(Anchor) giải quyết vấn đề thứ hai. 3x3 卷积 rất khó nhận thức được trong 16 像素的特征单元中直接归纳到一个500 像素宽的框.`B`种先验框形,即框,预测 so với từng框的小偏移──模型学习选对框并微调它,而不是凭空回归──

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

现代检测器常使用特征金字塔网络 (FPN), mỗi loại phân giải theo các khung khác nhau tập hợp: tầng浅高分辨率图上放小框, tầng sâu thấp phân giải图上放大框──思想相同,只是尺寸更多──

### 解码预测(Các dự đoán giải mã)

原始 `tx, ty, tw, th`Không phải là khung biên giới, mà là quay lại mục tiêu, vẽ trước cần phải thay đổi:

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`Để hạn chế chuyển hướng trung tâm trong đơn vị;`exp`让宽度可以相对框自由缩放,而不改变符号;`stride`Từ v2 ắt đầu, mỗi bước giải mã của phiên bản YOLO đều giống nhau.

### 交并比(Tạm vi Liên minh,IoU)

检测中衡量 2 khung biên giới điểm chung:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$biểu hiện hoàn toàn giống nhau,$\mathrm{IoU} = 0$biểu hiện không chồng lên.                                                                                                                                                                                                                                                            $\mathrm{IoU} \ge 0.5$△ IoU giữa hai khung dự đoán 则用于抑制非极大值 (Non-Maximum Suppression,NMS) để重量

### Không cực lớn giá trị ức chế (không phải ức chế tối đa)

Trong hệ thống tập trung trên các khung cạnh, thường được dự đoán với cùng mục tiêu.

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目标检测中的典型值为0.45──较新检测器用 `soft-NMS``DIoU-NMS`替换标准 NMS,或直接学习抑制过程 (RT-DETR), nhưng cấu trúc có cùng mục đích.

### 损失(The mất mát)

YOLO  mất là ba loại mất tích gia tăng và:

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

只有包含目标的单元贡献边界框归归和分类损失――没有目标的单元只贡献目标存在性损失,教会模型保持沉默――`lambda_noobj`Thông thường nhỏ hơn, khoảng 0,5, vì hầu hết các đơn vị đều không có, nếu không sẽ chiếm tổng lỗ.

现代变体用完全交并比较 (Complete IoU, CIoU) 或距离交并比较 (Distance IoU, DIoU) thay thế trung bình差差 (Medium Square Error, MSE) 框损失,直接优化 IoU;用焦点损失 (Focal loss) xử lý类别不平衡,用质量焦点损失平衡目标存在性――三部分结构不变――

### 检测指标(Métrics phát hiện)

准确率 không thể được sử dụng trực tiếp để kiểm tra, bốn chỉ số sau đây có thể:

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**Trong dự đoán đúng đắn, có nhiều điều đúng thực tế.
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**: thực mục tiêu trong tìm thấy bao nhiêu.
- **AP@0.5**:IoU  giá trị là 0,5 时精确率召回率曲线下的面积, cho mỗi loại một số giá trị.
- **mAP@0.5:0.95**Trong IoU 值 0.5、0.55、...、0.95 上对 AP 求平均── đây là chỉ số COCO, nghiêm ngặt nhất, cũng có thông tin nhất──

Các bài báo cần được báo cáo: mAP@0.5  rất mạnh, mAP@0.5:0.95  rất yếu, cho thấy máy kiểm tra chỉ có thể định vị vặt, khung biên giới không đủ gắn liền; có thể sử dụng khung tốt hơn để quay lại lỗ sửa chữa.

```figure
object-detection-nms
```

## 动手实现(Construit It)

### 第 1 步:交并比(Step 1: IoU)

本课的基础运算──接收两个 `(x1, y1, x2, y2)`格式的边界框数组──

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

返回形状为 `(N_a, N_b)`Trong khi đó, các mô hình có thể được so sánh với các mô hình thực tế.`(1, 4)`

### 第 2 步:非极大值抑制 (Phase 2: Phá chế không tối đa)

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

Kết quả xác định, xếp hạng mang lại`O(N log N)`复杂度, và phù hợp trên cùng một đầu vào `torchvision.ops.nms`Động thái của mình.

### 第 3 步:边界框编码与解码(Bước 3: Mã hóa và giải mã hộp)

Trong hình ảnh của các biểu tượng và mạng thực sự trở lại`(tx, ty, tw, th)`目标之间转换――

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

测试: đối với trung tâm nghiêm khắc nằm trong khung đơn vị trước编码再解码,应能恢复出原框( chỉ có浮点错误) `encode`将中心偏移存为对数几率 (được chuyển đổi thành số)`decode`Trung `sigmoid`                                                                                                                                                                                                                                                              `1e-6`个单元──下文 `assign_targets`存储 cùng logit, do đó kiểm tra đầu trong `decode`期望的空间中训练──

### 第 4 步: YOLO tối thiểu 检测头(Bước 4: Một đầu YOLO tối thiểu)

Đối với các đặc điểm thực hiện một 1x1 卷积, tái tạo`(B, S, S, num_anchors, 5 + C)`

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

输出形状:`(N, H, W, num_anchors, 5 + C)`                                                                                                                                                                                                                                                              `[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`

### 第 5 步: phân phối thực tế mục tiêu (Phase 5: Đề xuất thực tế)

Vì mỗi khung thực sự quyết định bởi cái nào `(cell, anchor)`负责:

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

框 chọn sử dụng 与真实框形 IoU 最佳的规则, đây là chi phí thấp gần như, phù hợp với cách phân phối của YOLOv2/v3──v5 及后版本用任务对齐匹配、动态 k等更复杂策略完善相同思想──

### 第 6 步: 三类损失(Bước 6: Ba lỗ)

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

Mỗi chương trình YOLO sẽ mã hóa hoặc quét các phần này.`lambda_coord=5, lambda_noobj=0.5`Đối với bài luận YOLOv1 nguyên thủy, cho đến nay vẫn là giá trị cố định hợp lý.

### 第7 步:推理流水线(Bước 7: Đường ống dẫn dẫn)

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

Đây là đường đánh giá đầy đủ:检测头 -> 解码 -> 值选 -> NMS。

## 实际应用( Sử dụng nó)

`torchvision.models.detection`提供概念结构相同的生产检测器, tải trước 训练模型 chỉ cần ba行.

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

实时推理流水线 thường sử dụng `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)` Mô hình bên trong là hiểu mã và NMS, trở lại cùng với các cấu trúc trên bạn`boxes / scores / labels`三元组──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-detection-metric-reader.md`:将一行 `precision, recall, AP, mAP@0.5:0.95`Chỉ số chuyển thành một câu chẩn đoán và những lời khuyên hữu ích nhất về các thí nghiệm sau đây:
- `outputs/skill-anchor-designer.md`: Give Definit Real Box Data Collection, trong `(w, h)`上运行 k 平均值聚类, quay lại các FPN 层级的框集合及选择合适框数所需覆盖率统计的技能──

## 练习(Các bài tập)

1. **（简单）**实现 `box_iou`, trong 1000 đối với các khung biên giới tùy chọn`torchvision.ops.box_iou`So sánh, chứng minh tối đa tuyệt đối khác biệt nhỏ hơn `1e-6`
2. **（中等）**sẽ`yolo_loss`改为使用 `CIoU`框损失而不是 MSE 版本── trong bao gồm 100 张图像的合成数据集, chứng minh cùng một tập luyện轮次下,CIoU 收后的 mAP@0.5:0.95 优于 MSE──
3. **（困难）**Thực hiện các quy định đa quy mô: sẽ sử dụng cùng một hình ảnh với ba mô hình đầu vào phân giải, hợp đồng và dự đoán khung, cuối cùng cùng cùng một lần thực hiện một NMS.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640): Thì cơ luận, sau đó mỗi YOLO đều là cải tiến về cấu trúc này
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767): giới thiệu nhiều quy mô FPN 风格检测头的论文,图解仍最清晰
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com): hiện tại sản xuất tham khảo, bao gồm dữ liệu tập hợp hình dạng, tăng cường và đào tạo
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904):以浅显语言介绍完整检测器家族, quan hệ của DETR、RetinaNet、FCOS với YOLO rất có giá trị đối với sự hiểu biết
