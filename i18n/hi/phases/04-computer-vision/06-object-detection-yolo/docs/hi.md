# 目标检测:从零实现 YOLO(ऑब्जेक्ट डिटेक्शन  YOLO स्क्रैच से)

> 检测就是在特征图中运行分类与归归, पुनः गैर-极大值抑制清理结果的使用.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 解释网格与框设计 कैसे जांच को घनिष्ठ पूर्वानुमान समस्या में बदल दिया जाएगा, और प्रत्येक संख्यात्मक मूल्य के अर्थ का वर्णन किया गया है
- 计算边界框之间的交并比,并从零实现非极大值抑制
- पूर्व प्रशिक्षण में कम से कम YOLO 风格检测头, जिसमें分类, लक्ष्य अस्तित्व और सीमा सीमा फ्रेम वापसी हानि शामिल है
- 阅读一行检测指标(精度@0.5、回忆、mAP@0.5、mAP@0.5:0.95), निर्णय अगले कदम调整什么

## 问题(प्रश्न)

 यह छवि एक कुत्ता है  यह छवि एक कुत्ता है  यह परीक्षण एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह एक कुत्ता है  यह कुत्ता है 

检测也让视觉中的各种工程取舍同时出现──你需要准确的边界框 () ,每框的正确类别 () ,模型知道何时没有目标可检测的目标存在性分数),以及每个真实目标恰好一个预测 () ,流水线都会漏检测目标、报告虚构边界框,或在略有不同位置对同一目标预测十五次──

YOLO(You Only Look Once, Redmon 等,2016) के माध्यम से एक वक्र नेटवर्क एक वक्र अग्रिम प्रसार पूरा ऑपरेशन, वास्तविक समय संचालन हो संभव बनाने के लिए किया गया है।

## 概念(कन्सेप्ट)

### 将检测视为密集预测(घन भविष्यवाणी के रूप में पता लगाने)

प्रति छवि के लिए वर्गीकरण यंत्र C 个数值---YOLO 风格检测器 प्रति छवि के लिए प्रति छवि के लिए आउटपुट `(S x S x (5 + C))`个数值, जिसमें से S 空间网格大小──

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

`S * S`个网格单元中, प्रत्येक单元预测 `B`个框──对于每一个框:

- 4 个数值 विवरण几何信息:`tx, ty, tw, th`
- 1 个数值是目标存在分数: क्या इस इकाई के भीतर लक्ष्य का केंद्र स्थित है?
- C 个数值是类别概率──

प्रत्येक इकाई को`B * (5 + C)`个数值──VOC 设置 `S=13, B=2, C=20`时, प्रत्येक इकाई का 50 个数值

### क्यों उपयोग करें 网格和框(क्यों ग्रिड और एंकर)

सामान्य वापसी प्रत्येक लक्ष्य के लिए होगा ।`(x, y, w, h)` यह एक संकुल नेटवर्क के लिए बहुत मुश्किल है, क्योंकि समतल छवि सभी अनुमानों को समान दूरी पर समतल नहीं होने देना चाहिए, प्रत्येक लक्ष्य अंतरिक्ष में अपनी  निश्चित स्थिति है।

框(अंकर) हल दूसरा प्रश्न──3x3 卷积 बहुत मुश्किल से 16 像素 के लक्षणों के लिए एक इकाई में सीधे एक 500 像素宽的框 में वापस आ गया है।`B`种先验框形,即框,预测相对各框的小偏移──模型学习选对框并微调它,而不是凭空归归──

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

现代检测器常使用特征金字塔网络(Feature Pyramid Network,FPN), प्रत्येक प्रकार के फ़ैसला के साथ अलग-अलग 框集合:浅层高分辨率图上放小框,深层低分辨率图上放大框──思想相同,只是尺寸更多──

### 解码预测(डिकोडिंग भविष्यवाणियों)

         `tx, ty, tw, th`न कि सीमा सीमा के लिए, बल्कि लक्ष्य के लिए, चित्रण के लिए परिवर्तन की आवश्यकता हैः

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`एकाइ के भीतर केंद्र की ओर मुड़ना सीमित करना;`exp`让宽度可以相对框自由缩放,符号不变;`stride`                                                                                                                                                                                                                                                              

### 交并比(संघ-पार के चौराहे,IoU)

检测中衡量两个边界框相似度的通用指标:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$पूरी तरह से समान है,$\mathrm{IoU} = 0$दिखाएँ कोई ओवरलैप नहीं। पूर्वानुमान के बक्से और वास्तविक बक्से के बीच का अंतर यह निर्धारित करता है कि पूर्वानुमान वास्तविक उदाहरण के लिए है या नहीं, सामान्य आवश्यकता है।$\mathrm{IoU} \ge 0.5$── दो पूर्वानुमान के बीच की IoU                                                                                                                                                                                                                                                         

### गैर-अधिकतम दमन

                                                                                                                                                                                                                                                              

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目标检测中典型值为0.45──较新检测器用 `soft-NMS``DIoU-NMS`替换标准 NMS,或直接学习抑制过程 (RT-DETR), लेकिन संरचना उद्देश्य समान है।

### 损失(हानि)

यूल  हानि  हानि के तीन प्रकार हैंः

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

 केवल लक्ष्य के एकों का योगदान शामिल है सीमा सीमा वापस लौटने और विभाजन हानि  कोई लक्ष्य के एकों का केवल लक्ष्य अस्तित्व हानि शामिल है, चर्च मॉडल चुपचाप रहता है`lambda_noobj`सामान्यतः कम से कम, लगभग 0.5 है, क्योंकि अधिकांश इकाइयां खाली हैं, अन्यथा कुल हानि का नेतृत्व करेगी।

现代变体用完全交并比比 (Complete IoU,CIoU) या दूरी交并比 (Distance IoU,DIoU) प्रतिस्थापन औसत त्रुटि (Mean Square Error,MSE)框损失,直接优化 IoU;用焦点损失 (焦点损失) 处理类别不平衡,用质量焦点损失平衡目标存在性――三部分结构不变――

### 检测指标(डिटेक्शन मेट्रिक्स)

准确率 का प्रत्यक्ष उपयोग परीक्षण में नहीं किया जा सकता है, निम्नलिखित चार संकेतकों में से एक हो सकता हैः

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**: नियत के लिए सही भविष्यवाणी में, वहाँ बहुत कुछ वास्तविक सही है
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**: असली लक्ष्य में ढूँढ पाया कितना
- **AP@0.5**                                                                                                                                                                                                                                                              
- **mAP@0.5:0.95**:                                                                                                                                                                                                                                                               

चारो को रिपोर्ट करना चाहिए। mAP@0.5  बहुत मजबूत、 mAP@0.5:0.95  बहुत कमजोर, यह दर्शाता है कि परीक्षक केवल कड़ाई से तैनात हो सकता है, सीमा सीमा फ्रेम पर्याप्त नहीं है; बेहतर फ्रेम वापसी हानि सुधार हेतु उपलब्ध है।

```figure
object-detection-nms
```

## 动手实现(यह निर्माण)

### 第 1 步:交并比(चरण 1: IoU)

इस वर्ग के आधार पर कामकाज।`(x1, y1, x2, y2)`格式的边界框数组──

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

返回形状为 `(N_a, N_b)`矩阵── एक वास्तविक फ्रेम से तुलना करने के लिए, उनमें से एक संख्या निर्धारित होगी `(1, 4)`

### 第 2 步:非极大值抑制 (अधिकतम नहीं)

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

结果确定,排序带来 `O(N log N)` जटिलता, और एक ही इनपुट पर मेल`torchvision.ops.nms`का व्यवहार

### 第 3 步:边界框编码与解码(चरण 3: बॉक्स एन्कोडिंग और डिकोडिंग)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(tx, ty, tw, th)`目標之间转换──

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

测试: केन्द्र के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर से एक ही इकाई के भीतर एक ही इकाई के भीतर से एक ही इकाई है।`encode` केन्द्र पर स्थानांतरण के लिए `decode``sigmoid`                                                                                                                                                                                                                                                              `1e-6`个单元──下文 `assign_targets` भंडारण एक ही लॉग, इसलिए जांच में `decode`期望的空间中训练──

### 第 4 步: न्यूनतम YOLO 检测头(चरण 4: एक न्यूनतम YOLO सिर)

एक 1x1 卷积, पुनः आकार के लिए`(B, S, S, num_anchors, 5 + C)`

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

输出形状:`(N, H, W, num_anchors, 5 + C)` अन्तिम维保存 `[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`

### 第 5 步:分配真实目标(चरण 5: मूल सत्य का असाइनमेंट)

प्रत्येक वास्तविक बक्स निर्णय कौन से से `(cell, anchor)`负责──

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

框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन 框 चयन  框 चयन   框 चयन   框 चयन   框 चयन   框 चयन   框 चयन   框 चयन   框 चयन   框 चयन   框   框   框                                                                                                                                                                     

### 第 6 步:三类损失(चरण 6: तीन नुकसान)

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

प्रत्येक YOLO पाठ्यक्रम में हार्ड कोड या स्कैन किया जाता है इन चार वजन हानि अनुपात महत्वपूर्ण हैः`lambda_coord=5, lambda_noobj=0.5`मूल YOLOv1 परिकल्पना के लिए, आज भी उचित मान है।

### 第7 步:推理流水线(चरण 7: इन्फरेंस पाइपलाइन)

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

यही पूर्ण मूल्यांकन पथ है:检测头 -> 解码 -> 值选 -> NMS。

## 实际应用(इसे उपयोग करें)

`torchvision.models.detection`提供概念结构相同的生产检测器, लोड预训练模型只需三行──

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

实时推理流水线 आमतौर पर उपयोग `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)` मॉडल के अंदर कोड और एनएमएस को समझने के लिए, आपके ऊपर निर्मित के समान वापस आएं `boxes / scores / labels`तीनों समूहों

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-detection-metric-reader.md`:将一行 `precision, recall, AP, mAP@0.5:0.95`标转成一句诊断和最有用下一项实验的提示词――
- `outputs/skill-anchor-designer.md`: दे定真实框数据集, में `(w, h)`ऊपर चलें k  औसत मूल्य जमा वर्ग, लौटें प्रत्येक FPN स्तर के 框集合及选择合适框数所需覆盖率统计的技能──

## 练习(अनुশীলन)

1. **（简单）**实现 `box_iou`, 1000 पर किसी भी सीमा के लिए सीमा के साथ`torchvision.ops.box_iou`तुलना करें, परीक्षण अधिकतम पूर्ण भिन्नता से छोटा है`1e-6`
2. **（中等）**`yolo_loss`改为使用 `CIoU`框损失而非 MSE का संस्करण── 100 张图像的合成数据集上,证明相同训练轮次下,CIoU 收后的 mAP@0.5:0.95 优于 MSE──
3. **（困难）**बहुआयामी तर्क को प्राप्त करनाः एक ही छवि को तीन अलग-अलग रिज़ॉल्यूशन इनपुट मॉडल, एक साथ एक पूर्वानुमान बॉक्स, अंतिम एक बार एनएमएस को निष्पादित करना।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640)इसके बाद हर एक युग में इस संरचना में सुधार हुआ है।
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767): बहुआयामी एफपीएन 风格检测头的论文,图解仍最清晰
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com): वर्तमान उत्पादन संदर्भ, ढाँचा, वृद्धि और प्रशिक्षण ढाँचा
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904): ए浅显语言介绍完整检测器家族, DETR、RetinaNet、FCOS और YOLO के संबंध को समझने के लिए बहुत मूल्यवान है
