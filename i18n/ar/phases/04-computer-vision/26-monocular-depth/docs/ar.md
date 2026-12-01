# 单目深度与几何估计 (التقييمات الوحيدة للعمق والجيمية)

> التخطيط العميق هو صورة واحدة، كل صورة تعبر عن مسافة الجسم. في الماضي، لا يوجد رؤية ثنائية أو راديرات ليزر.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## 學习目標 (تعليم أهداف)

- 区分相对深度与度量深度,指出各生产模型 ((MiDaS、Marigold、Deepth Anything V3、ZoeDepth) حل أي نوع من
- استخدام على أساس DINOv2 骨干网络 عمق أي شيء V3, لا حاجة إلى تعيين أو التنبؤ بأي عمق من الصور
- تفسير الصور الواحدة لماذا يمكن أن تدعم التقديرات العميقة الواحدة، بما في ذلك التدريبات والترقيمات والمرحلة التي تعلمت، وكذلك المحتوى الذي لا يمكن استعاده، بما في ذلك الحجم المطلق والغطاء الجيمومي
- من خلال الصورة العميقة والحفرة الصورة داخل الدراجة، سيتم تحسين الاختبار الثاني الابعاد إلى ثلاث نقاط

## مشكلة (المشكلة)

الغموض هو محور غياب رؤية الكمبيوتر الثنائي الأبعاد. وبالإعطاء RGB، تعرف الأشياء التي تظهر في أي موقع من الصورة، ولكن لا تعرف كم هو بعيد.

单目深度估计(Monocular Depth Estimation), أي من单 RGB 预测深度,过去输出模糊且不可靠. إلى عام 2026، قام الكبار في التدريبات التدريبية بتغيير هذا النقطة: عمق أي شيء V3 استخدام结的 DINOv2 骨干网络,生成能泛化到室内、室外、医疗和卫星领域深度图.

العميقة هي أيضا الجسر بين الاختبار الثاني الأبعاد والفهم الثالث: سوف تكرر الصورة من مربع الاختبار إلى العميقة، يمكننا أن نرفع القطع الثانية الأبعاد إلى ثلاث نقاط.

## 核心概念 (المفهوم)

### 相对深度与度量深度 (مقارنة بمقارنة بعمق الميتر)

- **相对深度（Relative Depth）**: هناك ترتيب ولكن لا توجد وحدة حقيقية`z`△                                                                                                                                                                                                                                                              
- **度量深度（Metric Depth）**: يُعَبّر عن المسافة المطلقة للصورة، يُطلب من النموذج أن يتعلم العلاقة الإحصائية بين خط الصورة والمسافة الحقيقية.

MiDaS、عمق أي شيء V3 和 مارجولد 生成相对深度──زويعمق、UniDepth 和 متريك3D 生成度量深度──尺度模型对相机内参敏感,相对模型则不是──

### 编码器解码器模式(النمط المُرمّد-المُرمّد)

```mermaid
flowchart LR
    IMG["图像 (H x W x 3)"] --> ENC["冻结 ViT 编码器<br/>(DINOv2 / DINOv3)"]
    ENC --> FEATS["密集特征<br/>(H/14, W/14, d)"]
    FEATS --> DEC["深度解码器<br/>（卷积上采样器，<br/>DPT 风格）"]
    DEC --> DEPTH["深度图<br/>(H, W, 1)"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style DEC fill:#fef3c7,stroke:#d97706
    style DEPTH fill:#dcfce7,stroke:#16a34a
```

عمق أي شيء V3 结编码器,仅训练密集预测变压器(Dense Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将插值回图像分辨率并回归深度──

### لماذا مجرد الصورة يمكن أن تنتج عمق أيضا ((لماذا صورة واحدة تنتج عمق على الإطلاق))

الصور الثانية الامتعدامية تحتوي على العديد من المعلومات المتعلقة بالعمق:

- **透视（Perspective）**: في ثلاث ابعاد خطة في ثلاث ابعاد
- **纹理梯度（Texture Gradient）**: تكسيرات على سطح بعيدة
- **遮挡顺序（Occlusion Order）**: المواد القريبة تم تغطية المواد البعيدة
- **大小恒常性（Size Constancy）**: السيارات والبشر وغيرها من الأجسام المعروفة تقدم مقياس تقريب
- **大气透视（Atmospheric Perspective）**: الأجسام البعيدة عن الغرفة تبدو أفضل

في المليارات من الصور، تم تدريبات في التكنولوجيا الفيتولوجية لتدمير هذه الأسلحة.

### 单目深度不能做到什么 ((ما لا يمكن عمق واحد أن يفعل)

- استعادة في حالة عدم وجود كائن معروف في المشهد**绝对度量尺度（Absolute Metric Scale）** شبكة يمكن أن تتوقع  الكأس بعيدة عن 子  مرتين  لا أعرف إن كان الكأس في 1 米 أم 10 米 خارج 
-  العودة**被遮挡几何（Occluded Geometry）**لا يوجد شيء على ظهر الكرسي
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**على سبيل المثال، المرآة، الزجاج، والحائط المتوسط.

### عمق أي شيء V3 ((عمق أي شيء V3 في 2026)

- استخدام عادية DINOv2 ViT-L/14 作为结编码器──
- استخدام دبي تي 解码器
- في الصور المختلفة من مختلف المصادر، لا حاجة إلى مراقبة عميقة واضحة، باستثناء التوافق الضوئي.
- من**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**.
- في العمق الوحيد٬ أي وجهة نظر 几何٬ 视觉 染和相机位姿估计 达到最先进水平

هذا هو نموذج يمكن الاتصال به مباشرة عندما تحتاج إلى عمق عام 2026

### مارجولد: مع انتشار التقديرات على الغموض

مارجولد ((ك 等، CVPR 2024) سوف تقدر العمق مرة أخرى تكوينها لظروف التوسع، والظروف هي RGB، والهدف هو العمق.

### 内参与针孔相机(الداخل والكامرا)

سوف تكون عميقة`d`         `(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`:

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

داخل داخل من قابل للتبادل صورة صورة ملفات النموذج، EXIF) والبيانات، والتصوير المحدد أو النموذج المتفرد داخل المقدرة، على سبيل المثال المجال المطلوب، والعمق واحد، وليس في داخل داخل، ويمكن أيضا فرض 6070° 视场角، وقلة الرؤية، ووف) و سوف يتم وضع النقطة الرئيسية في مركز الصورة لتسليط النقطة.

### 评估(التقييم)

مؤشر معيار:

- **绝对相对误差（Absolute Relative Error，AbsRel）**:`mean(|d_pred - d_gt| / d_gt)`، كلما انخفضت، كانت نموذج الإنتاج عادة ما يكون 0.050.1‬
- **delta < 1.25（阈值准确率（Threshold Accuracy））**:满足 `max(d_pred/d_gt, d_gt/d_pred) < 1.25`نسبة الصورة،越高越好،SOTA 超 0.9──

بالنسبة إلى العمق (عمق أي شيء V3  MiDaS) ، تقييم استخدام هذه المؤشرات إلى مقياس ومحركات غير متغيرة

```figure
depth-sweep
```

## 动手构建(بنيها)

### 第 1 步:深度指标(خطوة 1: مقاييس العمق)

```python
import torch

def abs_rel_error(pred, target, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    return (torch.abs(pred - target) / target.clamp(min=1e-6)).mean().item()


def delta_accuracy(pred, target, threshold=1.25, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    ratio = torch.maximum(pred / target.clamp(min=1e-6), target / pred.clamp(min=1e-6))
    return (ratio < threshold).float().mean().item()
```

评估前始终屏蔽无效深度像素,包括零值、非数(NaN) 和和值──

### 第2 步:尺度与偏移对齐(خطوة 2: التنظيم على النطاق والتحرك)

بالنسبة لنموذج العمق النسبي، فإن مؤشر الحسابات السابق سوف يتوقع مع القيمة الحقيقية على الجانب الآخر.`a * pred + b = target`إجراء الحد الأدنى من المعدلات:

```python
def align_scale_shift(pred, target, mask=None):
    if mask is not None:
        p = pred[mask]
        t = target[mask]
    else:
        p = pred.flatten()
        t = target.flatten()
    A = torch.stack([p, torch.ones_like(p)], dim=1)
    coeffs, *_ = torch.linalg.lstsq(A, t.unsqueeze(-1))
    a, b = coeffs[:2, 0]
    return a * pred + b
```

评估 MiDaS / عمق أي شيء 时,先运行 `align_scale_shift`,再运行`abs_rel_error`.

### 第 3 步:将深度提升为点云(خطوة 3: رفع العمق إلى سحابة نقطة)

```python
import numpy as np

def depth_to_point_cloud(depth, intrinsics):
    H, W = depth.shape
    fx, fy, cx, cy = intrinsics
    v, u = np.meshgrid(np.arange(H), np.arange(W), indexing="ij")
    z = depth
    x = (u - cx) * z / fx
    y = (v - cy) * z / fy
    return np.stack([x, y, z], axis=-1)


depth = np.random.uniform(0.5, 4.0, (240, 320))
intr = (320.0, 320.0, 160.0, 120.0)
pc = depth_to_point_cloud(depth, intr)
print(f"point cloud shape: {pc.shape}  (H, W, 3)")
```

فان وظيفة يمكن أن تخدم التطبيقات التالية`.ply`, باستخدام MeshLab أو CloudCompare 打开──

### 第 4 步:用合成深度场景做冒烟测试(الخطوة 4: اختبار الدخان مع مشهد عمق اصطناعي)

```python
def synthetic_depth(size=96):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    # Floor: linear gradient from near (top) to far (bottom)
    depth = 1.0 + (yy / size) * 4.0
    # Box in the middle: closer
    mask = (np.abs(xx - size / 2) < size / 6) & (np.abs(yy - size * 0.6) < size / 6)
    depth[mask] = 2.0
    return depth.astype(np.float32)


gt = torch.from_numpy(synthetic_depth(96))
pred = gt + 0.3 * torch.randn_like(gt)  # simulated prediction
aligned = align_scale_shift(pred, gt)
print(f"before align  absRel = {abs_rel_error(pred, gt):.3f}")
print(f"after align   absRel = {abs_rel_error(aligned, gt):.3f}")
```

### 步骤 5: عمق أي شيء V2 用法(参考)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

فقط تحتاج إلى ثلاثة طريق`out["depth"]`هو PIL 灰度图像,需要转换为 NumPy 数组后再进行数学运算──Deepth Anything 3(2025 年 11 月发布) لا يمكن عبور هذا 流水线加载──它提供独立的`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`تحميل مقارنة مع نموذج عمق واحد`model.inference(images).depth`返回形状为 `[N, H, W]`                                                                                                                                                                                                                                                              

## 实际应用(استعمل ذلك)

- **Depth Anything V3**(Meta AI / ByteDance,20242026):: نسبياً إلى الحل المتبكر، إنتاج أسرع سرعة في الإنتاج
- **Marigold**(ETH,2024): 视觉质量最高,推理较慢──
- **UniDepth**(ETH,2024): في نفس الوقت تقييم حجم الغموض مع الجهاز
- **ZoeDepth**(Intel,2023): ماڊل القياس العميق، أكثر قداسة ولكن لا يزال موثوقا.
- **MiDaS v3.1**:أوّل لكن مستقر، هو مقارنة جيدة

典型集成模式:

1. 接收 RGB ──
2. نموذج عمق توليد عمق الصورة
3. 检测器生成边界框──
4. 通過深度                                                                                                                                                                                                                                                             
5.  遮、路径规划、对象尺寸估计、替代立体视觉──

للاستخدام في الوقت الحقيقي، يصل عمق Int8 قياسية أي شيء V2 صغير في مستوى الاستهلاك GPU  518x518

## 交付产物(شحن ذلك)

本课产出:

- `outputs/prompt-depth-model-picker.md`: حسب التأخير أو القياس أو النوع من المشهد والمتطلبات العميقة، اختر عمق أي شيء V3、مارجولد、UniDepth أو MiDaS‬
- `outputs/skill-depth-to-pointcloud.md`: من المهارات العميقة لتشكيل النقاط، صحيحة معالجة المشاريع`.ply`.

## 练习(تمارين)

1. **（简单）**في أي 10 张桌面照片运行 عمق أي شيء V2──将深度保存为灰度 PNG 并检查,找出一个深度预测看起来错误的对象,解释单目线索为什么失效──
2. **（中等）**给定 RGB 与 Depth Anything V2 的深度,提升为点云并使用 `open3d`染── مقارنة المشاهد الداخلية والخارجية، سجلت أي أكثر موثوقية──
3. **（困难）**قطة 5 صور تتغير فقط في مكان الكائن المعروف، على سبيل المثال، زجاجة نحو الصورة تقترب من 30 سم.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 单目深度（Monocular Depth） | “单图深度” | 从一帧 RGB 估计深度，无需立体视觉或 LiDAR |
| 相对深度（Relative Depth） | “有序深度” | 有顺序但没有现实单位的 z 值 |
| 度量深度（Metric Depth） | “绝对距离” | 以米表示的深度，需要标定或接受度量监督训练的模型 |
| 绝对相对误差（Absolute Relative Error，AbsRel） | “绝对相对误差” | $\lvert d_{\text{pred}} - d_{\text{gt}} \rvert / d_{\text{gt}}$ 的均值，标准深度指标 |
| 阈值准确率（Delta Accuracy） | “delta < 1.25” | 预测与真值差距在 25% 以内的像素比例 |
| 针孔相机（Pinhole Camera） | “fx, fy, cx, cy” | 将 (u, v, d) 提升为 (X, Y, Z) 的相机模型 |
| 密集预测 Transformer（Dense Prediction Transformer，DPT） | “密集预测 Transformer” | 冻结 ViT 编码器之上的卷积解码器，用于深度估计 |
| DINOv2 骨干网络（DINOv2 Backbone） | “有效的原因” | 无需深度标签就能跨领域泛化的自监督特征 |

## 延伸阅读(تعالي القراءة)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): استخدام DINOv2 编码器的SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/): بناء على التقديرات العميقة للتوسع
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913): معدل عمق
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS): كلاسيكيا مقابل عمق
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/): تحسين معدل الدقة العميقة
