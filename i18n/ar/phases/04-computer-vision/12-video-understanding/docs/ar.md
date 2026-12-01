# 视频理解:时序建模(فيديو فهم  نمذجة زمنية)

> 视频 هو سلسلة من الصور، بالإضافة إلى قوانينها الفيزيائية. كل نوع من نماذج الفيديو سوف تعتبر الوقت على محور إضافي.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

- 区分三类主要视频建模方法(二维网络加池化、三维卷积、时空变压器),并预测其成本与准确率的权衡
- في PyTorch تنفيذ 采采采采, 序池化和二维网络加池化基线分类器
-  شرح لماذا التكثيف  التكثيف  ثلاثية الأبعاد  النووي  منتقلها فعالة ImageNet 权重,以及分解式 (2+1) D 卷积有何不同
- فهم المعايير للتحركات تعريف المجموعة البيانية ومعايير:Kinetics-400/600、UCF101、Something-Something V2, وكذلك أفضل 1 ٪ من درجة الفيديو ودرجة الفيديو

## مشكلة (المشكلة)

فيديو واحد 30 ثانية، فيديو واحد 30 ثانية يحتوي على 900 صورة. الممارسة الأكثر مباشرة فيديو التقسيم هي تشغيل 900 صورة وتقسيم، ثم جمع النتائج بطريقة ما. عندما يمكن لأي شخص تقريباً أن يرى الحركة، مثل الرياضة، والتنمية، هذه الطريقة فعالة. ولكن عندما تحدد الحركة نفسها، فإنها سوف تفشل بشكل كبير:

كل نوع من المقاطع الفيديو هي: متى يتم بناء النظام، كيف يتم بناءه؟ الإجابة تحدد كل شيء آخر، بما في ذلك تكاليف الحساب، استراتيجيات التدريب المسبق، ويمكن استخدام ImageNet 权重، وكذلك مجموعة البيانات المستخدمة في التدريب.

هذا المرحلة لديها مقارنة مع المرحلة الصورة الحالية.

## مفهوم (المفهوم)

### 三大架构家族 (الأسرة المعماريّة الثلاثة)

```mermaid
flowchart LR
    V["视频片段<br/>（T 帧）"] --> A1["二维网络加池化<br/>逐帧运行二维 CNN，<br/>沿时间取平均"]
    V --> A2["三维卷积<br/>沿以下维度卷积<br/>T x H x W"]
    V --> A3["时空<br/>Transformer<br/>在 (t, h, w)<br/>词元间计算注意力"]

    A1 --> C["未归一化得分（Logits）"]
    A2 --> C
    A3 --> C

    style A1 fill:#dbeafe,stroke:#2563eb
    style A2 fill:#fef3c7,stroke:#d97706
    style A3 fill:#dcfce7,stroke:#16a34a
```

### 2维网络加池化(2D + حوض تجميع)

选择一个二维卷积神经网络(Convolutional Neural Network,CNN) ، على سبيل المثال ResNet、EfficientNet、ViT── على كل نموذج مستقلة للعمل على شبكة، على كل نموذج嵌入取平均或最大池化、注意力池化),再将池化后的向量送入分类器──

优点:
- 可直接迁移 ImageNet 预训练结果──
- 实现最简单――
- 成本低:T  * 单张图像推理成本──

缺点:
- لا يمكن أن تتعامل مع الحركة.
- 序池化与序无关; 开门和关门看起来相同.

适用场景: خارج المشاهدة مُهمات  小视频数据集上的迁移学习,以及初始基线──

### ثلاثى الأبعاد)

将二维 (H, W) 卷积核替换为三维 (T, H, W) 卷积核──网络同时沿空间和时间做卷积──早期代表包括C3D、I3D、SlowFast──

مهارات I3D: اختيار التدريبات الاحتياطية الثانية التابعة لـ ImageNet 模型, على طول الزمن الجديد, النسخة النسخة لكل التدريبات الاحتياطية الثانية, تحقيق التضخم (التضخم) ──3x3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──3 ──

优点:
- مباشرة على الحركة
- إمكانية التعلم في التنقل

缺点:
- 浮点运算量(FLOPs) تقريباً 3 مرات من كل عملية شبكة ثنائية الأبعاد، لأن كل 3x3 卷积核 أصبح 3x3x3──
- 时间卷积核较小;长程运动需要金字塔或双流方法──

适用场景:以运动为信号的动作识别,例如 Something-Something V2,以及运动特征占主导类别在动力学中.

### صانع صانع فاصل زمني

سوف تحويل الفيديو إلى كلمة في مجال الصور الفضائية، وتحساب الاهتمام بين جميع الكلمات.

需要关注的注意模式:
- **联合注意力（Joint）**: في (ت، ه، و) 上统一计算大规模注意力──成本随 `T*H*W`呈平方增长,开销很大.
- **分离注意力（Divided）**كل جزء لديه اثنين من الاهتمام الحسابات، مرة واحدة على طول الوقت، مرة واحدة على طول الفضاء، وتوسيع تكلفة التشابهات.
- **分解注意力（Factorised）**: مختلف المواد تبادل استخدام الوقت والمكان والتركيز

优点:
- في كل المراحل الرئيسية، يصل إلى أفضل مستويات تحسينات في مجال الفن،
- 通过图像块膨胀, 通过图像变压器 通过图像块膨胀, 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 通过图像变压器 转移
- 通过稀疏注意力支持长上下文视频──

缺点:
- الحسابات الطلبات الكبيرة
- يجب أن تختار بحذر نمط الاهتمام، وإلا فان الوقت الذي تعمل فيه يزداد بشكل كبير.

适用场景: مجموعة بيانات كبيرة 高保真视频理解,以及多模态任务的视频加文本

### 采样(تقطيع العينات

في كل 10 ثوانٍ، في كل 30 ثوانٍ، هناك 300، وكل 300 تم إرسالها إلى أي نموذج، فهي ضائعة.

- **均匀采样（Uniform sampling）**: في كل المقطع، يتم اختيار T ، هو طريقة مُختمّة لزيادة شبكة التواصل الثنائي.
- **密集采样（Dense sampling）**:随机选取连续 T 窗口──三维卷积常用这种方法,因为运动需要相邻──
- **多片段采样（Multi-clip）**: من نفس الفيديو采样多个T 窗口,分别分类,在测试时平均预测──

عادة تصل إلى 8、16、32 أو 64٬T 越大,时序信号越丰富,计算成本也越高──

### 评估(التقييم)

تم تقسيمها إلى درجتين:
- **片段级准确率（Clip-level accuracy）**النموذج فقط يشاهد واحد T 片段, تقرير top-k。
- **视频级准确率（Video-level accuracy）**: للمزيد من المقاطع في كل فيديو متوسط التوقعات؛ معدل الادقة أعلى، واكثر استقرارا.

始终同时报告两者──片段级 78%、视频级 82% 模型高度依赖测试时平均;80% / 81% 模型则具有更稳定的单段表现──

### 常见数据集(مجموعات بيانات سوف تقابل)

- **Kinetics-400 / 600 / 700**: مجموعة بيانات الحركة العامة: يحتوي على 400 ألف قطعة، تم توفيرها على عنوان URL على YouTube، والعديد منها قد فشلت بالفعل
- **Something-Something V2**تحركات محددة من الحركة، على سبيل المثال: 将 X 从左移至右──二维网络加池化无法解决──
- **UCF-101**.**HMDB-51**:年代较早,规模较小, ولكن ما زالت ستبيع نتائجها
- **AVA**: في الفضاء والزمان إجراء حركة* تحديد المواقع*,比分类更难──

```figure
v4-video-temporal
```

## 动手构建(بنيها)

### 第 1 步:采样器(خطوة 1: عينة الإطار)

على الاختيار المتوسط والمتعدد المستخدم في القائمة أو فيديو

```python
import numpy as np

def sample_uniform(num_frames_total, T):
    if num_frames_total <= T:
        return list(range(num_frames_total)) + [num_frames_total - 1] * (T - num_frames_total)
    step = num_frames_total / T
    return [int(i * step) for i in range(T)]


def sample_dense(num_frames_total, T, rng=None):
    rng = rng or np.random.default_rng()
    if num_frames_total <= T:
        return list(range(num_frames_total)) + [num_frames_total - 1] * (T - num_frames_total)
    start = int(rng.integers(0, num_frames_total - T + 1))
    return list(range(start, start + T))
```

两者都回归 `T`个索引,用于切片视频张量──

### 第2 步:二维网络加池化基线(خطوة 2: خطة أساسية 2D + حوض)

لـ 18 ريزنت في كل عملية، تم إجراء متوسط التجميع على الخصائص،

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

class FramePool(nn.Module):
    def __init__(self, num_classes=400, pretrained=True):
        super().__init__()
        weights = ResNet18_Weights.IMAGENET1K_V1 if pretrained else None
        backbone = resnet18(weights=weights)
        self.features = nn.Sequential(*(list(backbone.children())[:-1]))  # global avg pool kept
        self.head = nn.Linear(512, num_classes)

    def forward(self, x):
        # x: (N, T, 3, H, W)
        N, T = x.shape[:2]
        x = x.view(N * T, *x.shape[2:])
        feats = self.features(x).view(N, T, -1)
        pooled = feats.mean(dim=1)
        return self.head(pooled)

model = FramePool(num_classes=10)
x = torch.randn(2, 8, 3, 224, 224)
print(f"output: {model(x).shape}")
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
```

11000000 جزيئات، ImageNet 预训练,逐运行、平均、分类── بالنسبة للمهمة التي تمتلكها المطلوبين الخارجيين، فإن هذا القيادة من النموذج الثلاثي الأبعاد الحقيقي عادة ما تكون في 5-10 نقطة مئوية؛ في بعض الأحيان يكون أفضل أيضًا، لأنه يستخدم شبكة ImageNet الرئيسية القوية (البناية الخلفية) 

### 第3 步:I3D 风格的膨胀三维卷积(خطوة 3: مغامرة 3D المضخمة على الطراز I3D)

على طول الزمن الجديد، سيتم تحويل الحجم الثاني إلى الحجم الثالث.

```python
def inflate_2d_to_3d(conv2d, time_kernel=3):
    out_c, in_c, kh, kw = conv2d.weight.shape
    weight_3d = conv2d.weight.data.unsqueeze(2)  # (out, in, 1, kh, kw)
    weight_3d = weight_3d.repeat(1, 1, time_kernel, 1, 1) / time_kernel
    conv3d = nn.Conv3d(in_c, out_c, kernel_size=(time_kernel, kh, kw),
                        padding=(time_kernel // 2, conv2d.padding[0], conv2d.padding[1]),
                        stride=(1, conv2d.stride[0], conv2d.stride[1]),
                        bias=False)
    conv3d.weight.data = weight_3d
    return conv3d

conv2d = nn.Conv2d(3, 64, kernel_size=3, padding=1, bias=False)
conv3d = inflate_2d_to_3d(conv2d, time_kernel=3)
print(f"2D weight shape:  {tuple(conv2d.weight.shape)}")
print(f"3D weight shape:  {tuple(conv3d.weight.shape)}")
x = torch.randn(1, 3, 8, 56, 56)
print(f"3D output shape:  {tuple(conv3d(x).shape)}")
```

إضافة إلى`time_kernel`يمكن أن يجعل حجم التشغيل كبيرًا لا يتغير ، وهذا مهم للغاية لتجنب أول تعرض لتحطيم الحسابات

### 第 4 步:分解式 (2+1) D 卷积(خطوة 4: مقسومة (2+1) D conv)

تقسيم ثلاث ابعاد المكونات إلى اثنين الأبعاد المكونات الفضائية ومكونات الوقت.

```python
class Conv2Plus1D(nn.Module):
    def __init__(self, in_c, out_c, kernel_size=3):
        super().__init__()
        mid_c = (in_c * out_c * kernel_size * kernel_size * kernel_size) \
                // (in_c * kernel_size * kernel_size + out_c * kernel_size)
        self.spatial = nn.Conv3d(in_c, mid_c, kernel_size=(1, kernel_size, kernel_size),
                                 padding=(0, kernel_size // 2, kernel_size // 2), bias=False)
        self.bn = nn.BatchNorm3d(mid_c)
        self.act = nn.ReLU(inplace=True)
        self.temporal = nn.Conv3d(mid_c, out_c, kernel_size=(kernel_size, 1, 1),
                                  padding=(kernel_size // 2, 0, 0), bias=False)

    def forward(self, x):
        return self.temporal(self.act(self.bn(self.spatial(x))))

c = Conv2Plus1D(3, 64)
x = torch.randn(1, 3, 8, 56, 56)
print(f"(2+1)D output: {tuple(c(x).shape)}")
```

完整的R(2+1)D 网络相当把ResNet-18 في كل 3x3 卷积替换为 `Conv2Plus1D`.

## 实际使用(استعمل ذلك)

两个库覆盖生产环境中的视频工作:

- `torchvision.models.video`: provide带 Kinetics 预训权重的R(2+1)D、MViT、Swin3D,API 与图像模型相同──
- `pytorchvideo`(Meta): provide模型库、Kinetics / SSv2 / AVA 数据加载器和标准变换──

对于视觉语言视频模型,例如视频描述、视频问答,使用 `transformers`(`VideoMAE`.`VideoLLaMA`.`InternVideo`(‬)

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-video-architecture-picker.md`: وفقاً لدرجة أهمية المظهر والحركة، حجم المجموعة البيانية والمدفوعة الحسابية، اختيار 2维网络加池化 / I3D / (2+1) D / تحويلات
- `outputs/skill-frame-sampler-auditor.md`: فحص الفيديو تدفقات المياه مهارات الاختبار، علامة المؤشر差一错,`num_frames < T`时采样不均、缺少保持宽高比的裁剪等常见问题──

## 练习(تمارين)

1. **（简单）**估算 T=8 من FramePool مقابل T=8 من I3D 风格三维 ResNet 的浮点运算量──论证为什么二维网络加池化成本低 3-5 倍──
2. **（中等）**生成合成视频数据集:随机小球沿随机方向移动,按运动方向标注(从左到右从右从左斜向上) ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎   ︎ ︎ ︎ ︎ ︎ ︎      ︎                  
3. **（困难）**لنقوم بتبديل كل قناة في ResNet-18`Conv2Plus1D`، بناء R(2+1) D-18── من ImageNet 预训练的ResNet-18 膨胀第一卷积的权重──在练习2的运动数据集上训练,并超过 FramePool──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 二维网络加池化（2D + pool） | “逐帧分类器” | 对每个采样帧运行二维 CNN，沿时间对特征平均池化，再分类 |
| 三维卷积（3D convolution） | “时空卷积核” | 沿 (T, H, W) 做卷积的核，可原生建模运动 |
| 膨胀（Inflation） | “将二维权重提升到三维” | 沿新增时间轴重复二维卷积权重以初始化三维卷积，再除以 kernel_T，保持激活尺度 |
| (2+1)D | “分解式卷积” | 将三维拆成二维空间加一维时间；参数更少，中间增加非线性 |
| 分离注意力（Divided attention） | “先时间后空间” | 每层有两次注意力计算的 Transformer 模块：一次针对同帧词元，一次针对同位置词元 |
| 片段（Clip） | “T 帧窗口” | 采样得到的 T 帧子序列，是视频模型的输入单位 |
| 片段与视频准确率（Clip vs video accuracy） | “两种评估设置” | 片段：每个视频采样一次；视频：对多个采样片段求平均 |
| Kinetics | “视频领域的 ImageNet” | 400-700 个动作类别，300k 以上 YouTube 片段，是标准视频预训练语料 |

## 延伸阅读(تعالي القراءة)

- [I3D：动作识别将走向何方（Carreira 与 Zisserman，2017）](https://arxiv.org/abs/1705.07750): تعريف طريقة التكاثر و الدفعيات
- [R(2+1)D：深入审视时空卷积（Tran 等，2018）](https://arxiv.org/abs/1711.11248): التفكيك الكلي، حتى الآن لا يزال قوياً
- [TimeSformer：只需时空注意力吗？（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095): أول أداء قوي                                                                                                                                                                                                                                                             
- [VideoMAE（Tong 等，2022）](https://arxiv.org/abs/2203.12602): 视频掩码自编码器(Masked Autoencoder)
