# Video Anlayış  Zamanlı Modelleme)

> 视频, bir dizi görüntü, bunların bağlantısı üzerine fizik kuralları vardır. Her türlü video modeli zamanını ek bir etek olarak görür.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 区分三类主要视频建模方法(二维网络加池化、三维卷积、时空 Transformer), ve maliyetinin ve doğruluk oranının ağırlığını tahmin et
- PyTorch'de 采采采,时序池化和二维网络加池化基线分类器 gerçekleştirmek
- 解释为什么I3D 膨胀三维卷积核能有效迁移 ImageNet 权重,以及分解式 (2+1)D 卷积有何不同
- Anlamak standard hareket tanımlama veri kümesi ve gösterge:Kinetik-400/600、UCF101、Bir Şey-Bir Şey V2, ayrıca film seviyesinin ve video seviyesinin en iyi 1  doğruluk oranı

## 问题(Problem)

Bir bölüm 30 saniye  30  video 900 张图像を含みます. En doğrudan video sınıflandırma uygulaması 900 张图像分类 çalıştırmak, sonra bir şekilde sonuçları toplamaktir. Neredeyse herkes hareketleri görüyorsa, örneğin spor 、 健身 video, bu yöntem işe yarar.

Her video yapısının temel sorusu: Nasıl yapılır? ve nasıl yapılır?

Bu ders, duruşsal görüntü dersinden daha kısa.

## 概念(Konsep)

### 三大架构家族 (Üç mimari aile)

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

### İki boyutlu bir havuz

选取一个二维卷积神经网络 (Convolutional Neural Network,CNN),例如ResNet、EfficientNet、ViT──对每种采样独立运行网络,对逐嵌入取平均或最大池化、注意力池化),再将池化后的向量送入分类器──

优点:
- 可直接迁移 ImageNet 预训练结果──
- 实现最简单――
- 成本低:T  * 单张图像推理成本──

缺点:
- 动作只是外观的聚合――
- Zaman sırasıyla bir bağlantısı yok; open ve 关门 aynı görünüyor.

适用场景: 超观为主的任务、小视频数据集上的迁移学习,以及初始基线──

### Üç boyutlu dönüşümler

将二维 (H, W) 卷积核替换为三维 (T, H, W) 卷积核──网络同时沿空间和时间做卷积──早期代表包括 C3D、I3D、SlowFast──

I3D teknikleri: Seçim öncesi eğitimin iki boyutlu ImageNet  modeli, yeni gelişen zaman boyunca her iki boyutlu kıvrım çekirdekini kopyalamak,  büyüme (inflasyon) ──3x3 二维卷积变为 3x3 三维卷积── böylece üç boyutlu model güçlü bir öncesi eğitim ağırlığını elde edebilir, baştan eğitim gerektirmez.

优点:
- 直接对运动建模──
- I3D                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

缺点:
- 浮点运算量 (FLOPs) yaklaşık olarak her 3x3 卷积核'un 3x3x3 olarak dönüştüğü için 2 düzeyde ağın 3 katı.
- 时间卷积核较小;长程运动需要金字塔或双流方法──

适用场景: 运动为信号的动作识别,例如 Something-Something V2,以及 运动中特征占主导类的类──

### 时空 Transformer(Spacio-temporal transformerler)

Video'yu TimeSformer'a, ViViT'e, Video Swin'e, VideoMAE'ye dönüştürmek için, tüm kelimeler arasında dikkat hesaplamak için video'yu zaman boşluğu görüntüleme şeklinde dönüştürmek için,

需要关注的注意模式:
- **联合注意力（Joint）**: (t, h, w) 上统一计算大规模注意力──成本随 `T*H*W`呈平方增长,开销很大──
- **分离注意力（Divided）**Her modülün iki kez dikkatli hesaplanması vardır, bir kez zaman boyunca, bir kez uzay boyunca, genişleme maliyetinin yakınlığı ⇒
- **分解注意力（Factorised）**: farklı modüler değişimi zaman ve uzay dikkatini kullanmak için

优点:
- Bu, en iyi teknolojiye ulaşma oranını elde etmenin en önemli temelinde bulunmaktadır.
- 通过图像块膨胀,从图像 Transformer(ViT)迁移──
- 通过稀疏注意力支持长上下文视频──

缺点:
- 計算需求大──
- Dikkatli bir şekilde dikkatli bir seçim yapılması gerekir, aksi takdirde çalışma süresi hızla artır.

适用场景: 高保真视频理解,以及多模态任务的视频加文本

### 采样(Kâmbeler örneği)

Bir bölüm 10 saniye, bir saniye 30 'un bölümü 300 'dir; tüm 300 'ü herhangi bir modelde göndermek çok harcadı. Standart strateji aşağıdakiler:

- **均匀采样（Uniform sampling）**Bu, iki boyutlu bir ağ birikimi yöntemidir.
- **密集采样（Dense sampling）**Bu yöntem her zaman kullanılır çünkü hareketler birbirine yakın olmalıdır.
- **多片段采样（Multi-clip）**: Aynı videolardan birçok video,  Windows,分分类,在测试时平均预测──

T genellikle 8、16、32 veya 64¬T 越大,时序信号越丰富,计算成本也越高──

### 评估(Beyalanma)

İki aşama ayrılmış:
- **片段级准确率（Clip-level accuracy）**Model sadece bir T 片段, rapor top-k。
- **视频级准确率（Video-level accuracy）**: her video için bir çok bölüm için ortalama tahmin; doğruluk oranı daha yüksek, ayrıca daha sabit.

始终同时报告两者──片段级 78%、视频级 82% 模型高度依赖测试时平均;80% / 81% 模型则具有更稳固的单片段表现──

### 常见数据集(Bilirsiniz)

- **Kinetics-400 / 600 / 700**Genel Hareket Verileri: 400.000'den fazla bölüm içermektedir.
- **Something-Something V2**: 運動定義的动作,例えば将 X左移至右──二维网络加池化无法解决──
- **UCF-101**- Evet.**HMDB-51**Daha erken yaşlarda, daha küçük, ama sonuçlarını rapor edecektir.
- **AVA**:: 空間と時間中進行動作*定位*,比分类更難──

```figure
v4-video-temporal
```

## 动手构建(Build It)

### 第 1 步:采样器(Adım 1: Çerçeve örneği)

Listeler veya videolar için kullanılan ortalama ve yoğun örnekleme cihazları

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

两者都回归  İki kişi geri dönüyor`T`个索引,用于切片视频张量──

### 第 2 步:二维网络加池化基线(Adım 2: 2D+pool temel çizgi)

Her seferinde 2D ResNet-18 çalışması için, özelliklere ortalama bir şekilde yeniden sınıflandırma yapılır.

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

ImageNet'in 预训练,逐运行、平均、分类── dış görünüşlü görevler için, bu temel çizgiyle gerçek üç boyutlu model arasındaki fark genellikle 5-10% arasında; bazen daha iyi, çünkü daha güçlü ImageNet 主干网络ı kullanıyor.

### 第 3 步:I3D 风格的膨胀三维卷积(Adım 3: I3D tarzı şişmiş 3D konvoy)

Yeni bir zaman akciyle yeniden yüklenir, tek bir iki boyutlı bölge üç boyutlu bölgeye dönüştürülür.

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

Üstelik`time_kernel`能使激活幅大致保持不变, bu ilk kez önde gelen hesaplama yıkımının önlenmesi için çok önemlidir.

### 第 4 步:分解式 (2+1) D卷积(Adım 4: Factorized (2+1) D conv)

Üç boyutlu bir bölümü iki boyutlu bir uzay bölümü ile bir boyutlu bir zaman bölümü olarak ayırmak.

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

完整的 R(2+1) D 网络  ResNet-18 中每3x3 卷积替换为 `Conv2Plus1D`- Evet.

## 实际使用(Yapın)

两个库覆盖生产环境中的视频工作:

- `torchvision.models.video`:提供带 Kinetics 预训权重的 R(2+1) D、MViT、Swin3D,API与图像模型相同──
- `pytorchvideo`(Meta):提供模型库、Kinetics / SSv2 / AVA 数据加载器和标准变换──

对于视觉语言视频模型,例如视频描述、视频问答,使用 `transformers`(`VideoMAE`- Evet.`VideoLLaMA`- Evet.`InternVideo`)。

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-video-architecture-picker.md`Görünüm ve hareketin önemine göre, veri kümesinin büyüklüğü ve hesaplama bütçesi, seçmek için iki boyutlu bir ağ oluşturmak / I3D / (2+1) D / Transformer'ın önerisi kelimesi:
- `outputs/skill-frame-sampler-auditor.md`Video: Check频流水线采样机的技能,标记索引差一错,`num_frames < T`时采样不均、缺少保持宽高比的剪裁等常见问题──

## 练习(Eğitimler)

1. **（简单）**估算 T=8'in FramePool ile T=8'in I3D 风格三维 ResNet'in浮点运算量──论证为什么二维网络加池化成本低 3-5倍──
2. **（中等）**生成合成视频数据集:随机小球沿随机方向移动, according to movement direction 标注(左到右从右到左斜向上) ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎  ︎ ︎ ︎ ︎  ︎ ︎  ︎   ︎                  
3. **（困难）**ResNet-18'de her bir Conv2d'i değiştirmek için`Conv2Plus1D`, R(2+1) D-18── ImageNet 预训的ResNet-18 膨胀第一卷积的权重──在练习2 的运动数据集上训练,并超过 FramePool──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [I3D：动作识别将走向何方（Carreira 与 Zisserman，2017）](https://arxiv.org/abs/1705.07750):介绍膨胀方法和 Кинетика 数据集
- [R(2+1)D：深入审视时空卷积（Tran 等，2018）](https://arxiv.org/abs/1711.11248)Bu günlere kadar güçlü bir temel oluşturmaktadır.
- [TimeSformer：只需时空注意力吗？（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)İlk performanslı video transformer
- [VideoMAE（Tong 等，2022）](https://arxiv.org/abs/2203.12602)Video: video: maskelenmiş oto kodlayıcı
