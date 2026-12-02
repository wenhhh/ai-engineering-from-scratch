# 视频理解:时序建模(فهمبرداری ویدیویی  مدل سازی موقتی)

> 视频 یک سری تصاویر است که به علاوه قوانین فیزیکی آنها را به هم متصل می کند. هر نوع مدل ویدیو زمان را به عنوان محور اضافی مشاهده می کند.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标 (هدف های یادگیری)

- 区分三类主要视频建模方法(二维网络加池化、三维卷积、时空变压器),并预测其成本与准确率的权衡
- در PyTorch، پیاده سازی 采集, زمان ترتیب و دو بعدی شبکه های افزوده
- توضیح اینکه چرا I3D  انفلاسیون三维卷积核能有效迁移 ImageNet 权重,以及分解式 (2+1)D 卷积有何不同
- درک استاندارد حرکت شناسایی مجموعه داده ها و شاخص:کینتیک-400/600 UCF101  چیزی-چیزی V2 و همچنین درجه فیلم و درجه ویدیو

## 问题(مشکل)

یک بخش 30 ثانیه٬ هر ثانیه 30  در یک ویدیو 900 عکس وجود دارد. شیوه ای مستقیم برای تقسیم بندی ویدیو این است که 900 عکس را اجرا کنید و سپس به نوعی نتیجه را جمع کنید. وقتی تقریباً همه می توانند در یک ویدیو حرکت کنند، مانند ورزش٬ ورزش٬ ورزش، این روش موثر است. اما وقتی حرکت توسط خود حرکت تعریف می شود، این کار به شدت ناکارآمد است: چیزی را از چپ به راست پیشنهاد می کند که در هر واحد به نظر می رسد فقط دو شی ثابت است.

پرسش اصلی هر نوع معماری ویدیویی این است که: زمان ساخت و ساز و ساز و ساز چگونه؟ پاسخ به بقیه موارد، از جمله هزینه های محاسبه، استراتژی های پیشگیری و استفاده مجدد از ImageNet و همچنین مجموعه داده های مورد استفاده برای آموزش، تعیین می شود.

این دوره به طور خلاصه از دوره ای که به صورت تصویری جامد اختصاص دارد کوتاه تر است. مکانیسم پردازش تصویری هسته ای در حال حاضر در دسترس است.

## مفهوم

### 三大架构家族 (۳ خانواده معماری)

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

### 2-维网络加池化(2D + حوضچه)

选取一个二维卷积神经网络(Convolutional Neural Network,CNN) ،例如ResNet、EfficientNet、ViT──对每种采样独立运行网络,对逐嵌入取平均或最大池化、注意力池化),再将池化后的向量送入分类器──

优点:
- 可直接迁移 ImageNet 预训练结果──
- 实现最简单――
- 成本低:T  * 单张图像推理成本──

缺点:
- 无法对运动建模――动作只是外观的聚合――
- زمان ترتیب با ترتیب مرتبط نیست.

适用场景: خارج از دید: وظایف

### 三维卷积(3D پیچ و جوی)

将二维 (H, W) 卷积核替换为三维 (T, H, W) 卷积核――网络同时沿空间和时间做卷积――早期代表包括C3D、I3D、SlowFast──

تکنیک های I3D: انتخاب تمرینات پیشگیری از دو ابعاد ImageNet 模型, در امتداد افزایش زمان، تکرار هر دو ابعاد卷积核, تحقق膨胀 (膨胀) ──3×3 二维卷积变为 3x3 三维卷积──

优点:
- 直接对运动建模:
- I3D  انفلاسیون رایگان 带来迁移学习能力

缺点:
- 浮点运算量 (FLOPs) تقریباً 3 برابر از شبکه های دو بعدی در هر مرحله ای است، زیرا هر 3x3 卷积核 به 3x3x3 تبدیل شده است.
- 时间卷积核较小;长程运动需要金字塔或双流方法──

适用场景:以运动为信号的动作识别,例如 Something-Something V2,以及在运动中运动特征占主导类别.

### 时空 ترانسفورماتور (ترانسفورماتور زمان و فضا)

برای تبدیل ویدیو به زمان و تصاویر در بلاک شبکه، توجه را در میان تمام کلمات محاسبه کنید.

需要关注的注意模式:
- **联合注意力（Joint）**در (t, h, w) 上统一计算大规模注意力──成本随 `T*H*W`呈平方增长,开销很大.
- **分离注意力（Divided）**: هر ماژول دو بار توجه را محاسبه می کند، یک بار در طول زمان، یک بار در طول فضا، هزینه های گسترش نزدیک به خطی است.
- **分解注意力（Factorised）**: مختلف模块交替 استفاده از زمان توجه و فضائی توجه

优点:
- در هر زمینه اصلی به دست آوردن بهترین وضعیت هنر، SOTA)
- از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر، از طریق تصویر،
- 通过稀疏注意力支持长上下文视频──

缺点:
- 计算 نیاز بزرگ
-  باید با احتیاط انتخاب کنید روش توجه، در غیر این صورت زمان اجرا به شدت افزایش می یابد

适用场景: مجموعه داده های بزرگ 高保真视频理解,以及多模态任务的视频加文本

### 采样(برنامه نمونه گیری)

یک بخش 10 ثانیه٬ هر ثانیه 30 ثانیه٬ 300 ثانیه دارد٬ تمام 300 ثانیه را به هر مدل ارسال کنید بسیار ضایع می شود٬ استراتژی استاندارد این است:

- **均匀采样（Uniform sampling）**در کل فیلم، T  را انتخاب کنید، یک روش متمایز برای جمع آوری شبکه های دو بعدی است.
- **密集采样（Dense sampling）**:随机选取连续 T 窗口──三维卷积常用这种方法,因为运动需要相邻──
- **多片段采样（Multi-clip）**: از یک و همان ویدیو از طریق چند پنجره T ,分分类,在测试时平均预测──

T معمولاً 8、16、32 یا 64٬T 越大,时序信号越丰富,计算成本也越高──

### 评估(مقدره)

دو طبقه تقسیم شده:
- **片段级准确率（Clip-level accuracy）**مدل فقط به یک قسمت نگاه می کنه، گزارش بالا
- **视频级准确率（Video-level accuracy）**: برای هر ویدیو چندین قسمت پیش بینی می شود متوسط; نرخ دقت بالاتر، نیز پایدارتر.

始终同时报告两者──片段级 78%、视频级 82% مدل高度依赖测试时平均;80% / 81% مدل则具有更稳固的单片段表现──

### 常见数据集(تعدادات داده ای که می بینید)

- **Kinetics-400 / 600 / 700**:: کلیه اطلاعات حرکت:: شامل 400 هزار قسمت از یوتیوب است که بسیاری از لینک ها در حال حاضر غیرفعال هستند
- **Something-Something V2**حرکت توسط حرکت تعریف شده، به عنوان مثال 将 X از چپ به راست منتقل──
- **UCF-101****HMDB-51**:年代早期,规模 کوچکتر, اما هنوز هم نتایج را گزارش می دهد
- **AVA**: در فضا و زمان انجام حرکت* موقعیت*،比分类更难――

```figure
v4-video-temporal
```

## 动手构建(بنیاد آن)

### 第 1 步:采样器( مرحله 1: نمونه گیری قاب)

برای نمونه گیری متوسط و فشرده در لیست یا حجم ویدیو استفاده می شود.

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

دوتا هم برگشتند`T`个索引,用于切片视频张量──

### 第2 步:二维网络加池化基线( مرحله 2: یک خط پایه 2D+پول)

برای هر عملیات دو بعدی ResNet-18، برای ویژگی ها، بازتویزی، بازتویزی،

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

برای وظایف غیرنظامیان، این کِلیژ با مدل های واقعی سه بعدی معمولاً بین ۵ تا ۱۰ درصد فاصله دارد؛ گاهی بهتر است، زیرا از شبکه اصلی ImageNet قدرتمندتر استفاده می کند.

### 第3 步:I3D 风格的膨胀三维卷积( مرحله 3: یک کنسول 3D طرح I3D انفجاری)

沿新增时间轴重重重重,将单个二维卷积转为三维卷积.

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

از`time_kernel`能使激活幅度大致保持不变, this for avoiding the first time forward to calculation damage batch regulation (بخش عادی سازی) آمار بسیار مهم است.

### 第 4 步:分解式 (2+1)D卷积( مرحله 4: فاکتور (2+1)D conv)

در دو بعدی، حجم را به دو بعدی تقسیم کنید. در برخی از نقاط، مقدار دقیق بیشتر است.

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

完整的 R(2+1) D 网络 برابر به هر 3x3 卷积换为`Conv2Plus1D`

## 实际使用(استفاده کنید)

两个库覆盖生产环境中的视频工作:

- `torchvision.models.video`:提供带 Кинетика 预训权重的 R(2+1) D、MViT、Swin3D,API با مدل تصویر یکسان
- `pytorchvideo`(Meta): ارائه مدل库、کینیتیک / SSv2 / AVA 数据载体和标准变换――

对于视觉语言视频模型,例如视频描述、视频问答,使用 `transformers`(`VideoMAE``VideoLLaMA``InternVideo`)

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-video-architecture-picker.md`: بر اساس اهمیت ظاهری و حرکتی٬ حجم و بودجه محاسبه، انتخاب کنید
- `outputs/skill-frame-sampler-auditor.md`: چک چکش وی دیو جریان آبی مهارت های دستگاه نمونه گیری، نشان دادن شاخص差一错、`num_frames < T`时采样不均、缺少保持宽高比的剪裁等常见问题──

## تمرینات

1. **（简单）** تخمین T=8 FramePool با T=8 I3D 风格三维 ResNet 浮点运算量──论证为什么二维网络加池化成本低 3-5 倍──
2. **（中等）**生成合成视频数据集:随机小球沿随机方向移动,按运动方向标注(从左到右从右到左斜向上) ︎.
3. **（困难）**به هر کنترول ResNet-18 تبدیل می شود`Conv2Plus1D`, ساخت R(2+1) D-18── از ImageNet 预训的 ResNet-18 膨胀第一卷积的权重──在练习2的运动数据集上训练,并超过 FramePool──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [I3D：动作识别将走向何方（Carreira 与 Zisserman，2017）](https://arxiv.org/abs/1705.07750):介绍 انفلاسیون روش و کینتکس 数据集
- [R(2+1)D：深入审视时空卷积（Tran 等，2018）](https://arxiv.org/abs/1711.11248): تجزیه شده و در حال انجام، تا به امروز هنوز هم
- [TimeSformer：只需时空注意力吗？（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095): اولین ویدیو ترانسفورماتور
- [VideoMAE（Tong 等，2022）](https://arxiv.org/abs/2203.12602):视频掩码自编码器(Masked Autoencoder) پیشگیری,当前主流预训方案
