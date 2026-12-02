# 目標检测:从零实现 YOLO(Object Detection  YOLO from Scratch)

> 检测就是在特征图中运行分类与归归,再利用非极大值抑制清理结果──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 解释网格与框设计检测 nasıl yoğun öngörü sorunu haline gelecek, ve her sayısal değerin anlamını çıkarmak
- 計算边界框之间的交并比,并从零实现非极大值抑制
- Ön eğitim kemikleri üzerinde oluşturulan en az YOLO 风检测头, içerir 分类、目标存在性和边界框回归损失
- 阅读一行检测指标(precision@0.5、recall、mAP@0.5、mAP@0.5:0.95), decide next step调整什么

## 问题(Problem)

Çizgi: Bu resim bir köpek. Kontrol: Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu resim bir köpek. Bu yapı değişikliği tüm kendiliğinden oluşan sistemlere, denetim ürünlerine, dosya düzeni çözücülerine ve fabrikada görsel üretim hatlarına dayanır.

检测也让视觉中的各种工程取舍同时出现──你需要准确的边界框(回归头)、每个框的正确类别(分类头)、模型知道何时没有目标可检测(目标存在性分数),以及每个真目标恰好一个预测(非极大值抑制)──缺少任意一项,流水线都会漏检测目标、报告虚构边界框,或在略有不同位置对同一目标预测十五次──

YOLO(You Only Look Once, Redmon 等,2016) tarafından bir devrim ağının bir öne doğru yayılması tüm işlemleri tamamlamak, gerçek zamanın yürütülmesini mümkün kılmak için. Aynı yapısal kararlar hala modern denetleme makinesi (YOLOv8、YOLOv9、YOLO-NAS、RT-DETR) temelinde bulunmaktadır.

## 概念(Konsep)

### 将检测视为密集预测(Detection denli bir tahmin olarak)

C 个数值 C 个数值 C 个数值 C 个图像输出 YOLO 风格检测器 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图像输出 个图 图像输出 图 图 图像输出 图 图 图`(S x S x (5 + C))`个数值,其中 S is空间网格大小──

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

`S * S`个网格单元中,每个单元预测 `B`个框──对于每个框:

- 4 个数值描述几何信息:`tx, ty, tw, th`- Evet.
- 1 个数值是目标存在分数:  个体内有目标的中心位于该单元内吗?
- C 个数值是类概率──

Her birim .`B * (5 + C)`个数值──VOC 设置 `S=13, B=2, C=20`时, her birim 50 个数值.

### Neden kullanın 网格和框(Neden ağlar ve demirler)

Normal geri dönüş için her hedef için bir proje .`(x, y, w, h)`◊ Bu, bir yuvarlak ağ için zor bir durumdur, çünkü düz görüntüler tüm tahminlerin aynı mesafeye doğru hareket etmesine izin vermez, her hedef uzayda kendi  sabit konumuna sahiptir. ◊ Net格, her gerçek çerçeveyi, içinde bulunan merkezden gelen birimlere dağıtacak ve bu nedenle bu birimden sorumlu olan bu hedefe göre bu sorunu çözecektir.

框(Anchor) solve second problem──3x3 卷积 很难感受野为16 像素的特征单元中直接归归一个500 像素宽的框──因此,我们为每个单元预定义 `B`种先验框形,即框,预测对各框的小偏移──模型学习选对框并微调它,而不是凭空回归──

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

Modern testerser sık sık özellik kullanır.

### 解码预测(Kodulama tahminleri)

Önemli`tx, ty, tw, th`Sınır çerçevesinin bir parçası değil, ama hedefe geri dönmek, çizim öncesi değişim gerektirir:

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`Merkez hareketini birim içi sınırlamak;`exp`让宽度可以相对框自由缩放,符号不改变;`stride`Bu, bir görüntü olarak yeniden oluşturulacak.

### 交并比(Bölge Üzerine Çarpışma,IoU)

检测中衡量两个边界框相似度的通用指标:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$Tamamen aynı,$\mathrm{IoU} = 0$Gösterme hiçbir üst üstelik değildir.$\mathrm{IoU} \ge 0.5$△ iki önleme çerçevesinin arasındaki IoU △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △

### Fif极大值抑制 (maksimum olmayan baskın)

NMS'in en yüksek tahminini, onun IoU'nun  değerinden daha fazla diğer tahminleri, kaldırmak için, birbirine yakın çerçevelerde yapılan eğitimlerin en yüksek tahminini, genellikle aynı amaçla öne süren bir çerçevelerin üzerinde yapılan tahminleri, oluşturur.

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目標检测中的典型值为0.45──较新检测器用 `soft-NMS`- Evet.`DIoU-NMS`替换标准 NMS,或直接学习抑制过程 (RT-DETR), ancak yapı amaçları aynıdır.

### 损失(Kayba)

YOLO  kaybı üç tür kaybın artıverisi ve:

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

只有包含目标的单元贡献边界框归归和分类损失――没有目标的单元只包含目标存在性损失,教会模型保持沉默――`lambda_noobj`Genellikle daha küçük, yaklaşık 0.5, çünkü birimlerin büyük çoğunluğu boşlukta, yoksa toplam kayıpları yönlendirecektir.

现代变体用完全交并比比 (Complete IoU, CIoU) 或距离交并比 (Distance IoU, DIoU) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方均差 (U) 换方差 (U) 换方均差) 换方差 (U) 换方均差 (U) 换方差 (U) 换方差 (U) 换方差 (U) 换方差 (U) 换方差 (U) 换分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分) 差 (共) 差) 差 (共) 差)

### 检测指标(Detection metrikleri)

准确率 doğrudan test için kullanılamaz, aşağıdaki dört gösterge olabilir:

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**: 计为正例的预测中, çok fazla gerçek doğru var.
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**Gerçek hedefler içinde buldum.
- **AP@0.5**U  değerinin 0.5 时精确率召回率曲线下面积,每类数值──
- **mAP@0.5:0.95**Bu, COCO göstergesidir, en sıkı, en fazla bilgi miktarıdır.

Dört ödevi rapor edilmelidir. MAP@0.5  çok güçlü, mAP@0.5:0.95  çok zayıf, denetçi sadece kaba bir konumlandırma yapabilir, sınır çerçevesinin yeterince yapışmayacağı; daha iyi bir çerçeve kullanılabilir.

```figure
object-detection-nms
```

## 动手实现(Build It)

### 第 1 步:交并比(Adım 1: IoU)

Bu ders için temel işlemler.`(x1, y1, x2, y2)`格式的边界框数组──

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

返回形状为 `(N_a, N_b)`İki IoU 矩阵── tek gerçek çerçeve ile karşılaştırıldığında, bunların birinde bir sayı oluşturulur.`(1, 4)`- Evet.

### 第 2 步:非极大值抑制 (Adım 2: Maksimum olmayan baskı)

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

Sonuç kesin, sıralama getirir.`O(N log N)`复杂性, ve aynı girişlere uyumlu `torchvision.ops.nms`Davranışları:

### 第 3 步:边界框编码与解码(Adım 3: Kutunun kodlanması ve çözümü)

Bilgileşme ve ağın gerçek dönüşümünde.`(tx, ty, tw, th)`目標之间转换──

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

测试: Center strictly located within the unit's box (Büyük bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümüne gönderilmektedir.`encode`Merkezde hareketlilik oranı (logit)`decode`İçeride`sigmoid`Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç`1e-6`个单元──下文 `assign_targets`存储相同的logit,因此检测头在 `decode`期望的空间中训练──

### 第 4 步:最小 YOLO 检测头(Adım 4: En az YOLO başı)

Bir 1x1 卷, yeniden şekillendirilmek için`(B, S, S, num_anchors, 5 + C)`- Evet.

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

输出形状:`(N, H, W, num_anchors, 5 + C)`Son bir kaydı.`[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`- Evet.

### 第 5 步:分配真实目标(Adım 5: Temel gerçek görevlendirme)

Her gerçek çerçeve hangisini belirler.`(cell, anchor)`- Sorumlu.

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

框选择采用与真实框形 IoU 最佳的规则, low cost approximate, yOLOv2/v3 配分方式与一致──v5 及后续版本用任务对齐匹配、动态 k等更复杂策略完善相同思想──

### 第 6 步: 三类损失(Sat 6: Üç kayıp)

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

Her YOLO öğretimi, bu dört kayıp ağırlığı için çok önemlidir.`lambda_coord=5, lambda_noobj=0.5`YOLOv1'ün orijinal öyküsüne göre, bugüne kadar hâlâ mantıklı bir öntanımdır.

### 第7 步:推理流水线(Adım 7: İndirim boru hattı)

解码检测头原始输出,应用 sigmoid/exp, according to objective existence性值选,再执行 NMS──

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

İşte tam değerlendirme yolu:检测头 -> 解码 -> 值选 -> NMS。

## 实际应用(Use It)

`torchvision.models.detection`提供概念结构相同的生产检测器,预训练模型只需三行──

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

实时推理流水线通常使用 `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)`◊ Modelin içi kod ve NMS'i anlamak, üzerinde oluşturulanların aynı şeylerini geri göndermek.`boxes / scores / labels`Üç ümmet.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-detection-metric-reader.md`:将一行 `precision, recall, AP, mAP@0.5:0.95`İndekmark Transform into a sentence diagnosis and the most useful next experiment's tip words──
- `outputs/skill-anchor-designer.md`:给定真实框数据集,在 `(w, h)`Ünlü çalışmalar k 均值聚类, geri dönmek FPN 级 框集合及选择合适框数所需覆盖率统计的技能──

## 练习(Eğitimler)

1. **（简单）** gerçekleştirmek `box_iou`, 1000'e kadar , herhangi bir sınır çerçevesinde`torchvision.ops.box_iou`Benzet, test en büyük mutlak fark küçük `1e-6`- Evet.
2. **（中等）**- Ben de .`yolo_loss`改为使用 `CIoU`MSE'nin versiyonu değil, çerçeve kaybı. 100 张 resim içeren bir sentez verisi üzerinde, aynı eğitim sırasını kanıtlayan, CIoU 收后的 mAP@0.5:0.95 优于 MSE。
3. **（困难）**Çok boyutlu düşünceyi gerçekleştirmek: Aynı görüntüyü üç çözünürlüklü giriş modeli ile, birleştirerek bir önceki tahmin çerçevesinde, bir kez NMS gerçekleştirmek için, bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir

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

## 延伸阅读(Daha Fazla Okumak)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640)Bu yapıdaki her gelişme sonradan gerçekleşmiştir.
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767): çok boyutlu FPN 风格检测头的论文,图解仍最清晰
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com): Current production reference, coverage dataset formattı, güçlendirme ve eğitim biçimi
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904)DETR、RetinaNet、FCOS ve YOLO arasındaki ilişkiyi anlamak için çok değerlidir.
