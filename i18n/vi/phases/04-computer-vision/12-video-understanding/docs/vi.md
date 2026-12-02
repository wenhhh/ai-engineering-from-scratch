# 视频理解:时序建模(Video hiểu  Temporal Modeling)

> Video là một loạt các hình ảnh, cộng với các quy tắc vật lý của chúng. Mỗi loại video mô hình sẽ xem thời gian như một trục phụ (xích) để thực hiện một chuỗi tính toán chú ý (xích) để chuyển đổi, hoặc tạo ra các đặc điểm của việc tái tập hóa (xích) để tăng thêm.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分三类主要视频建模方法(二维网络加池化、三维卷积、时空变压器),并 dự đoán cân bằng chi phí và tỷ lệ chính xác của nó
- Trong PyTorch thực hiện 采采采,时序池化和二维网络加池化基线分类器
- 解释 tại sao I3D 膨胀三维卷积核能有效迁移 ImageNet 权重,以及分解式 (2+1)D 卷积有何不同
- Nghĩ chuẩn động tác nhận dạng tập dữ liệu và chỉ số:Kinetics-400/600、UCF101、Something-Something V2, cũng như tỷ lệ chính xác top-1 của đoạn phim và video

## 问题(Vấn đề)

Một đoạn 30 giây, mỗi giây 30  video có chứa 900张图像. Phương pháp phân loại video trực tiếp nhất là chạy 900 lần phân loại hình ảnh, sau đó theo một cách nào đó tập hợp kết quả. Khi hầu như mọi người có thể xem động tác, ví dụ thể dục, 、 thể dục video, phương pháp này hiệu quả; nhưng khi động tác được xác định bởi động tác, nó sẽ thất bại nghiêm trọng:

Các vấn đề cốt lõi của mỗi video là: Khi nào để xây dựng cấu trúc thời gian, làm thế nào để xây dựng?

Bài học này có ý nghĩa hơn các bài học hình ảnh tĩnh ngắn hơn. Cơ chế xử lý hình ảnh cốt lõi đã được thiết kế, hiểu video chủ yếu tập trung vào các mô hình thời gian.

## 概念(The Concept)

### 三大架构家族 (Tri gia đình kiến trúc)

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

### 二维网络加池化(2D + bể bơi)

选择一个二维卷积神经网络 (Convolutional Neural Network,CNN), ví dụ như ResNet,EfficientNet,ViT, đối với mỗi mẫu mạng hoạt động độc lập, đối với từng mẫu 嵌入取平均, hoặc最大池化,注意力池化), tái sẽ gửi khối lượng sau khi池化 vào phân loại.

优点:
- 可直接迁移 ImageNet 预训练结果──
- 实现最简单――
- 成本低:T  * 单张图像推理成本──

缺点:
- Không thể đối phó với động thái.
- Thời gian trôi qua không liên quan đến trật tự;  mở cửa và  đóng cửa trông giống nhau.

适用场景: ngoài quan sát chủ yếu nhiệm vụ, 小视频数据集迁移学习,以及初始基线.

### 三维卷积(3D biến dạng)

将二维 (H, W) 卷积核替换为三维 (T, H, W) 卷积核──网络同时沿空间和时间做卷积──早期代表包括C3D、I3D、SlowFast──

Kỹ năng của I3D: Chọn tập luyện hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh hình ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh ảnh

优点:
- 直接对运动建模──
- I3D  phát triển miễn phí mang đến khả năng học tập di chuyển

缺点:
- 浮点运算量 (FLOPs) là khoảng 3 lần so với các mạng lưới 2 chiều, vì mỗi 3x3 卷积核 đã trở thành 3x3x3──
- Thời gian: 积核较小; 长程运动需要金字塔或双流方法──

适用场景:以运动为信号的动作识别, ví dụ Something-Something V2, cũng như các đặc điểm运动占主导类别在运动中.

### 时空 Transformer(Tình biến không gian-thời gian)

将视频转为时空图像块网格中的词元, và tính toán chú ý giữa tất cả các từ.

需要关注的注意模式:
- **联合注意力（Joint）**:在 (t, h, w) 上统一计算大规模注意力──成本随 `T*H*W`呈平方增长,开销 rất lớn.
- **分离注意力（Divided）**Mỗi mô-đun có hai lần tính toán chú ý, một lần theo thời gian, một lần theo không gian, mở rộng chi phí gần như là tính chất.
- **分解注意力（Factorised）**:不同模块交替使用时间注意力与空间注意力──

优点:
- Trong các cơ sở chính đạt được hiện tại tốt nhất (State of the Art, SOTA) tỷ lệ xác thực.
- 通过图像块膨胀, từ图像 Transformer (ViT)迁移――
- 通过稀疏注意力支持长上下文视频──

缺点:
- 计算需求大――
- 必须谨慎选择注意力模式,否则运行时间会急剧增加――

适用场景: tập hợp dữ liệu lớn, hiểu video, cũng như video thêm văn bản của nhiều mô hình nhiệm vụ.

### 采样(Phác mẫu khung)

Một đoạn 10 giây, mỗi giây 30 đoạn có 300 đoạn; đưa tất cả 300 đoạn vào bất kỳ mô hình nào là rất lãng phí.

- **均匀采样（Uniform sampling）**Trong suốt đoạn phim, trung bình chọn T , là phương pháp cố định của việc tăng cường mạng lưới hai chiều.
- **密集采样（Dense sampling）**:随机选取连续 T 窗口──三维卷积常用这种方法,因为运动需要相邻──
- **多片段采样（Multi-clip）**Từ: Từ cùng một video 采样多个 T 窗口,分别分类, 在测试时平均预测──

T thường là 8、16、32 hoặc 64。T 越大,时序信号越丰富,计算成本也越高。

### 评估(Học xét)

Được chia thành hai cấp độ:
- **片段级准确率（Clip-level accuracy）**Mô hình chỉ xem một đoạn phim, báo cáo top-k。
- **视频级准确率（Video-level accuracy）**: cho mỗi video có nhiều đoạn dự đoán trung bình; tỷ lệ xác thực cao hơn, cũng ổn định hơn.

始终同时报告两者──片段级 78%、视频级 82% 模型高度依赖测试时平均;80% / 81% 模型则具有更稳固的单段表现──

### 常见数据集(Datosets bạn sẽ gặp)

- **Kinetics-400 / 600 / 700**:: tập dữ liệu động tác chung: bao gồm 400k đoạn, được cung cấp trên URL YouTube, nhiều liên kết đã bị mất hiệu lực:
- **Something-Something V2**: bởi động tác được định nghĩa bởi động tác, ví dụ: X chuyển từ trái sang phải.
- **UCF-101****HMDB-51**:年代较早,规模较小, nhưng vẫn sẽ báo cáo kết quả.
- **AVA**: trong không gian và thời gian thực hiện động tác* định vị*, tỷ lệ phân loại khó hơn。

```figure
v4-video-temporal
```

## 动手构建(Xây dựng nó)

### 第 1 步:采样器(Bước 1: Chụp mẫu)

Đối với các máy lấy mẫu trung bình và các máy lấy mẫu mật thiết sử dụng trong danh sách hoặc video.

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

两者都回归 `T`个索引, dùng để cắt片视频张量──

### 第 2 步:二维网络加池化基线(Bước 2: Một 2D + pool cơ sở)

Đối với mỗi hoạt động 2D ResNet-18, đối với các đặc điểm được trung bình phân tích, phân loại lại.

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

Đối với các nhiệm vụ khác với mô hình 3 chiều thực sự, sự khác biệt này thường nằm trong 5-10 điểm phần trăm; đôi khi còn tốt hơn, vì nó đã sử dụng mạng lưới ImageNet chủ yếu mạnh hơn (Backbone).

### 第 3 步:I3D 风格的膨胀三维卷积(Bước 3: Một con thùng 3D phong cách I3D)

沿新增时间轴重重权重,将单个二维卷积转为三维卷积──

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

Ngoài ra`time_kernel`能使 kích hoạt độ lớn để giữ không thay đổi, điều này là rất quan trọng để tránh lần đầu tiên trước tiên để tính toán phá hủy tập hợp lại.

### 第 4 步:分解式 (2+1)D卷积(Stage 4: Tỷ lệ nhân tố (2+1)D conv)

Để phân chia 3 chiều về 2 chiều về không gian và 1 chiều về thời gian, có cùng cảm giác, ít hơn các tham số, có tỷ lệ chính xác cao hơn ở một số cơ sở.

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

完整的 R(2+1) D 网络相当于把ResNet-18 trong mỗi 3x3 卷积替换为 `Conv2Plus1D`

## 实际使用(Tận dụng nó)

两个库覆盖生产环境中的视频工作:

- `torchvision.models.video`:提供带 Kinetics 预训权重的 R(2+1) D、MViT、Swin3D,API 与图像模型相同──
- `pytorchvideo`(Meta): cung cấp mô hình库、Kinetics / SSv2 / AVA 数据加载器和标准变换──

Đối với mô hình video, ví dụ: video mô tả, video câu hỏi, sử dụng`transformers`(`VideoMAE``VideoLLaMA``InternVideo`(■)

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-video-architecture-picker.md`Theo tầm quan trọng của hình ảnh và vận động, quy mô tập hợp dữ liệu và ngân sách tính toán, chọn hai chiều mạng tích lũy / I3D / (2+1)D / Transformer's Tip Words。
- `outputs/skill-frame-sampler-auditor.md`: kiểm tra kỹ năng của máy lấy mẫu video, đánh dấu chỉ số差一错,`num_frames < T`时采样不均、缺少保持宽高比的裁剪等常见问题──

## 练习(Các bài tập)

1. **（简单）**Ước tính T=8 của FramePool với T=8 của I3D 风格三维 ResNet của浮点运算量──论证为什么二维网络加池化成本低 3-5 倍──
2. **（中等）**生成合成视频数据集:随机小球沿随机方向移动,按运动方向标注(从左到右从右到左斜向上)                                                                                                                                                                                                                                           
3. **（困难）**将 ResNet-18 trong mỗi Conv2d  thay đổi thành `Conv2Plus1D`, xây dựng R(2+1) D-18── từ ImageNet 预训的 ResNet-18 膨胀第一个卷积的权重──在练习2的运动数据集上训练,并超过 FramePool──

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

## 延伸阅读(Vì tiếp tục đọc)

- [I3D：动作识别将走向何方（Carreira 与 Zisserman，2017）](https://arxiv.org/abs/1705.07750):介绍膨胀方法和动力学 数据集
- [R(2+1)D：深入审视时空卷积（Tran 等，2018）](https://arxiv.org/abs/1711.11248): phân chia như khối lượng, cho đến nay vẫn là lực基线
- [TimeSformer：只需时空注意力吗？（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095):首个性能强的视频变压器
- [VideoMAE（Tong 等，2022）](https://arxiv.org/abs/2203.12602)Video:                                                                                                                                                                                                                                                              
