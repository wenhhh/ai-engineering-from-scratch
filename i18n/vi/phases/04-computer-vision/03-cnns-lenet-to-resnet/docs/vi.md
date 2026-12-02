# 卷积神经网络: từ LeNet đến ResNet(CNN  LeNet đến ResNet)

> Trong ba thập kỷ qua, mỗi CNN chính đều đã thêm một ý tưởng mới trên cùng một cách thức 卷积、非线性、下采样── theo thứ tự học những ý tưởng này──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 理 LeNet-5 -> AlexNet -> VGG -> Inception -> Lưu ý cấu trúc của ResNet, nói ra mỗi gia đình đóng góp
- Trong PyTorch thực hiện LeNet-5、VGG 风格模块 và ResNet BasicBlock, mỗi thực hiện không quá 40 行
- Giải thích kết nối rác rác tại sao một mạng 1.000 tầng không thể đào tạo sẽ trở thành mạng đạt được mức độ tốt nhất
- 阅读现代骨干网络(ResNet-18、ResNet-50), trước khi xem nguồn trước tiên dự đoán xuất dạng、 cảm giác野和参数

## 问题(Vấn đề)

Năm 2011, tốt nhất ImageNet phân loại máy tính trước 5 tỷ lệ chính xác) khoảng 74%。 Năm 2012, AlexNet đạt 85%。 Năm 2015, ResNet đạt 96%。 không có dữ liệu mới, cũng không có thế hệ GPU mới, những tiến bộ này đến từ kiến trúc tư tưởng。 kỹ sư hình ảnh phải biết mỗi ý tưởng xuất phát từ bài luận nào, bởi vì bạn trong năm 2026 giao hàng mỗi hệ thống sản xuất, là sự tái hợp của các bộ phận này, và những ý tưởng này vẫn đang di chuyển: phân tích khối lượng từ CNN  hướng tới Transformer,残差 từ ResNet  hướng đến tất cả các mô hình ngôn ngữ lớn(Large Language Model,LLM), phân tích cũng xuất hiện trong mô hình phổ biến.

Theo quy trình nghiên cứu các mạng này cũng có thể tránh một sai lầm phổ biến: xác định các mạng có quy mô LeNet có thể giải quyết vấn đề, nhưng trực tiếp chọn các mô hình lớn nhất. MNIST không cần ResNet.

## 概念(The Concept)

### 改变视觉的四个想法(Những ý tưởng thay đổi tầm nhìn)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

Trong lĩnh vực hình ảnh cổ điển, không có tiến bộ nào khác có thể so sánh với bốn bước này.

### LeNet-5(1998)

Máy nhận dạng số của Yann LeCun, khoảng 60.000 个参数── hai khối tích hợp mô-đun、 hai tầng kết nối toàn bộ, cũng như tanh 激活── nó đã thiết lập tất cả các mô-đun kế thừa của CNN:

```
输入 (1, 32, 32)
  卷积 5x5 -> (6, 28, 28)
  平均池化 2x2 -> (6, 14, 14)
  卷积 5x5 -> (16, 10, 10)
  平均池化 2x2 -> (16, 5, 5)
  展平 -> 400
  全连接 -> 120
  全连接 -> 84
  全连接 -> 10
```

Ngày nay được gọi là cấu trúc của CNN, tức là khối lượng và các mô hình thay đổi, cuối cùng là một phân loại nhỏ tiếp theo, bản chất là tăng số tầng, mở rộng đường dẫn và cải thiện chức năng kích hoạt sau đó của LeNet.

### AlexNet(2012)

Ba thay đổi đã cùng nhau mang lại đột phá của ImageNet:

1. 用**修正线性单元（Rectified Linear Unit，ReLU）**替代 tanh──梯度不再消失,训练加速六倍──
2. Trong toàn kết nối sử dụng**随机失活（Dropout）**                                                                                                                                                                                                                                                              
3. **深度和宽度**❖ 5 lớp liên kết 3 lớp liên kết 6 triệu tham số mô hình chia thành 2 GPU

论文图 2 仍将 GPU 拆分成两条并行流――这种并行是硬件限制下的应对措施,而不是架构洞见,但上述三种想法仍然存在于你使用的每个模型中――

### VGG(2014)

VGG đặt ra câu hỏi: Nếu chỉ sử dụng 3x3 卷积,并 liên tục tăng cường mạng, sẽ xảy ra gì?

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

2 3x3 卷积 với 1 5x5 卷积观察 tương tự 5x5 输入区域, nhưng số参数 nhỏ hơn$2 \cdot 9 \cdot C^2 = 18C^2$Đối với$25 \cdot C^2$Trong khi đó, còn một ReLU.VGG sẽ phát triển quan sát này thành một cấu trúc hoàn chỉnh.

Giá cả là 1,38 tỷ đô la, tập luyện chậm, tăng giá cao.

### Tiến hành, cùng năm)

Đối với  nên sử dụng nhiều khối lượng, Google trả lời là: tất cả các loại  dùng,并行运行.

```mermaid
flowchart LR
    IN["输入特征图"] --> A["1x1 卷积"]
    IN --> B["3x3 卷积"]
    IN --> C["5x5 卷积"]
    IN --> D["3x3 最大池化"]
    A --> CAT["沿通道轴<br/>拼接"]
    B --> CAT
    C --> CAT
    D --> CAT
    CAT --> OUT["下一模块"]

    style IN fill:#dbeafe,stroke:#2563eb
    style CAT fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

Các phân đoạn có chiều dài: 1x1  đường hỗn hợp, 3x3  nắm bắt cấu trúc cơ sở, 5x5  nắm bắt mô hình lớn hơn, 池化提取平移不变特征──拼接让下层选择有用的分支──Inception v1 在每个分支内部使用 1x1卷积作为瓶,将参数控制在合理范围──

### 退化问题 (vấn đề phân rã)

Đến năm 2015, VGG-19 có thể làm việc, VGG-32 không làm việc. Độ sâu nguyên thủy nên có ích, nhưng sau khoảng 20 tầng, việc đào tạo và thử nghiệm mất mát đều thay đổi.

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

VGG có thể hoạt động trong 19 tầng, vì các khối được xuất bản trong cùng kỳ này đã được bình thường hóa, để giá trị hoạt động duy trì một mức độ hợp lý.

### ResNet(2015)

Anh Zhang Ren Sun đề xuất một thay đổi, giải quyết những vấn đề này:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`Ý nghĩa là lớp này luôn có thể được thông qua.`F(x)`变为零来选择什么都不做――现在,1000层 ResNet 最差也不会比单层网络差,因为 mỗi khối bổ sung có một con đường thoát đơn giản. Với sự đảm bảo này, trình tối ưu hóa sẽ có thể làm cho mỗi khối chơi* một điểm* tác dụng; tác dụng này được chồng lên 100 lần, đạt được mức tốt nhất.

```mermaid
flowchart LR
    X["输入 x"] --> F["F(x)<br/>卷积 + BN + ReLU<br/>卷积 + BN"]
    X -.->|恒等跳跃连接| PLUS(["+"])
    F --> PLUS
    PLUS --> RELU["ReLU"]
    RELU --> OUT["y"]

    style X fill:#dbeafe,stroke:#2563eb
    style PLUS fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

两种模块变体随处可见:

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): 2 3x3 卷积, nhảy 连接跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152)::1x1 降维、3x3 中间处理、1x1 升维, nhảy nối跨越三者──通道数高时成本更低──

Khi nhảy nối cần phải跨越下采样 (stride=2) thì,恒等路径 được thay thế bằng 1x1 卷积 của step=2,以匹配形状──

### 残差为何不仅影响视觉 (Tại sao các dư thừa quan trọng hơn tầm nhìn)

Ý tưởng này thực sự không chỉ về phân loại hình ảnh, mà là chuyển mạng hầm từ  chỉ có thể cầu nguyện để tồn tại  thành công cụ kỹ thuật đáng tin cậy  có thể mở rộng .

```figure
pooling
```

## 动手实现(Construit It)

### 第 1 步:LeNet-5(Bước 1: LeNet-5)

Một điều chỉnh hiện đại đơn giản và trung thực với thiết kế ban đầu của LeNet:tanh 激活、平均池化──唯一的现代化调整,正在下游使用`nn.CrossEntropyLoss`, chứ không phải là kết nối cao nguyên.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class LeNet5(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.conv1 = nn.Conv2d(1, 6, kernel_size=5)
        self.conv2 = nn.Conv2d(6, 16, kernel_size=5)
        self.pool = nn.AvgPool2d(2)
        self.fc1 = nn.Linear(16 * 5 * 5, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, num_classes)

    def forward(self, x):
        x = self.pool(torch.tanh(self.conv1(x)))
        x = self.pool(torch.tanh(self.conv2(x)))
        x = torch.flatten(x, 1)
        x = torch.tanh(self.fc1(x))
        x = torch.tanh(self.fc2(x))
        return self.fc3(x)

net = LeNet5()
x = torch.randn(1, 1, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

预期输出:`output: torch.Size([1, 10])``params: 61,706`Đó là khởi đầu của bộ phân loại số hoàn chỉnh của hiện đại.

### 第 2 步:VGG 模块(Bước 2: Một khối VGG)

Một mô-đun có thể sử dụng được: hai 3x3 卷积、ReLU、批归归归归归归归归归归最大池归归归──

```python
class VGGBlock(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm2d(out_c)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = F.relu(self.bn2(self.conv2(x)))
        return self.pool(x)

class MiniVGG(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.stack = nn.Sequential(
            VGGBlock(3, 32),
            VGGBlock(32, 64),
            VGGBlock(64, 128),
        )
        self.head = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(128, num_classes),
        )

    def forward(self, x):
        return self.head(self.stack(x))

net = MiniVGG()
x = torch.randn(1, 3, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

Đối với các bước nhập kích thước CIFAR sử dụng ba mô-đun VGG, tái nối tự thích ứng và một lớp tính, khoảng 290.000 tham số, đủ để xử lý CIFAR-10:

### 第 3 步:ResNet 基本模块(Bước 3: Một ResNet BasicBlock)

Các mô-đun cấu trúc cốt lõi của ResNet-18 và ResNet-34:

```python
class BasicBlock(nn.Module):
    def __init__(self, in_c, out_c, stride=1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, stride=1, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_c)
        if stride != 1 or in_c != out_c:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_c, out_c, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm2d(out_c),
            )
        else:
            self.shortcut = nn.Identity()

    def forward(self, x):
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = out + self.shortcut(x)
        return F.relu(out)
```

卷积层 cài đặt `bias=False`Có một số phần tử beta của BN đã được xử lý, phần tử phụ còn lại sẽ bị lãng phí.`shortcut`Chỉ cần có một khối lượng thực sự khi thay đổi bước hoặc số đường dẫn, nếu không thì không làm bất kỳ thay đổi nào trong các bản đồ như vậy.

### 第 4 步:小型 ResNet(Bước 4: Một ResNet nhỏ)

堆叠四组 BasicBlock, được能处理 CIFAR 尺寸输入的ResNet

```python
class TinyResNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.stem = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, stride=1, padding=1, bias=False),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
        )
        self.layer1 = self._make_group(32, 32, num_blocks=2, stride=1)
        self.layer2 = self._make_group(32, 64, num_blocks=2, stride=2)
        self.layer3 = self._make_group(64, 128, num_blocks=2, stride=2)
        self.layer4 = self._make_group(128, 256, num_blocks=2, stride=2)
        self.head = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(256, num_classes),
        )

    def _make_group(self, in_c, out_c, num_blocks, stride):
        blocks = [BasicBlock(in_c, out_c, stride=stride)]
        for _ in range(num_blocks - 1):
            blocks.append(BasicBlock(out_c, out_c, stride=1))
        return nn.Sequential(*blocks)

    def forward(self, x):
        x = self.stem(x)
        x = self.layer1(x)
        x = self.layer2(x)
        x = self.layer3(x)
        x = self.layer4(x)
        return self.head(x)

net = TinyResNet()
x = torch.randn(1, 3, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

Bốn nhóm, mỗi nhóm hai mô-đun.

### 第 5 步: So sánh các参数 với hiệu quả đặc điểm (Phase 5: So sánh hiệu quả từ tham số đến tính năng)

让同样输入通过三个网络, so sánh số lượng.

```python
def summary(name, net, x):
    y = net(x)
    params = sum(p.numel() for p in net.parameters())
    print(f"{name:12s}  input {tuple(x.shape)} -> output {tuple(y.shape)}  params {params:>10,}")

x = torch.randn(1, 3, 32, 32)
summary("LeNet5",     LeNet5(),       torch.randn(1, 1, 32, 32))
summary("MiniVGG",    MiniVGG(),      x)
summary("TinyResNet", TinyResNet(),   x)
```

Ba mô hình, ba thời đại, ba số lượng các tham số. Sau vài vòng đào tạo, CIFAR-10 tỷ lệ xác thực lớn:

## 实际应用( Sử dụng nó)

`torchvision.models`提供上述所有模型的预训练版本──不同家族使用相同调用签名, đây chính là ý nghĩa của 骨干网络抽象──

```python
from torchvision.models import resnet18, ResNet18_Weights, vgg16, VGG16_Weights

r18 = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
r18.eval()

print(f"ResNet-18 params: {sum(p.numel() for p in r18.parameters()):,}")
print(r18.layer1[0])
print()

v16 = vgg16(weights=VGG16_Weights.IMAGENET1K_V1)
v16.eval()
print(f"VGG-16   params: {sum(p.numel() for p in v16.parameters()):,}")
```

ResNet-18 có 1.170 triệu tham số, VGG-16 có 1.38 tỷ, cả hai của ImageNet 首选准确率 (Top-1 chính xác) gần nhau, tương đương là 69.8% và 71.6%──残差连接带来12 lần tăng hiệu quả tham số. Do đó, các biến thể ResNet từ năm 2016 đã thống trị đến năm 2021 ViT xuất hiện, và vẫn chiếm ưu thế trong việc thực hiện triển khai hạn chế trong tính toán.

迁移学习 (tiến đổi học tập) 配方始终相同:加载预训模型、结骨干网络、替换分类头──

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

Chỉ cần 3 bước, bạn sẽ có được một lớp CIFAR phân loại, kế thừa ImageNet  đào tạo vào các biểu tượng thay đổi.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-backbone-selector.md`Theo nhiệm vụ, quy mô tập dữ liệu và ngân sách tính toán chọn lựa phù hợp CNN Gia đình (LeNet/VGG/ResNet/MobileNet/ConvNeXt)
- `outputs/skill-residual-block-reviewer.md`Đọc: 模块, đánh dấu nhảy kết nối sai lầm kỹ năng, bao gồm bước thay đổi khi thiếu đường lối chia rẽ, đường lối kích hoạt thứ tự, cũng như BN đối với vị trí của thêm.

## 练习(Các bài tập)

1. **（简单）**手工 từng tầng计算`TinyResNet`               `sum(p.numel() for p in net.parameters())`So sánh: Phần lớn ngân sách các tham số được chi tiêu trên khối lượng, BN hay phân loại?
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), sử dụng nó xây dựng cho CIFAR's ResNet-50 风格网络──与`TinyResNet`So sánh số lượng:
3. **（困难）**Từ `BasicBlock`Trung chuyển nhảy kết nối, trên CIFAR-10 trên phân biệt đào tạo 34 模块 của普通网络 và 34 模块 của ResNet, mỗi đào tạo 10 个轮次―― vẽ hai training mất mát轮次随着变化的曲线――复现 He 等人图 1 kết quả: 普通深层网络收收到的损失高于对应的浅层网络――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 骨干网络（Backbone） | “模型” | 产生特征图并将其送入任务头的卷积模块堆叠 |
| 残差连接（Residual connection） | “跳跃连接” | `y = F(x) + x`；让优化器通过将 F 设为零学到恒等映射，使任意深度可以训练 |
| 基本模块（BasicBlock） | “两个 3x3 卷积加跳跃连接” | ResNet-18/34 的模块：卷积、BN、ReLU、卷积、BN、相加、ReLU |
| 瓶颈模块（Bottleneck） | “1x1 降维、3x3、1x1 升维” | ResNet-50/101/152 的模块；3x3 在较窄通道上运行，因此通道数高时成本低 |
| 退化问题（Degradation problem） | “越深越差” | 超过约 20 个普通卷积层后，训练与测试误差都增大；靠残差连接而非更多数据解决 |
| 输入干层（Stem） | “第一层” | 将三通道输入转换为基础特征宽度的初始卷积；ImageNet 通常用 7x7、步幅 2，CIFAR 用 3x3、步幅 1 |
| 任务头（Head） | “分类器” | 最后一个骨干模块之后的层：自适应池化、展平、一个或多个线性层 |
| 迁移学习（Transfer learning） | “预训练权重” | 加载在 ImageNet 上训练的骨干网络，只针对当前任务微调任务头 |

## 延伸阅读(Vì tiếp tục đọc)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385): ResNet 论文, mỗi张图都值得研究
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556):VGG 论文, vẫn còn hiểu tại sao sử dụng 3x3 là tài liệu tốt nhất
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)AlexNet,终结手工特征时代的论文
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842):Inception v1, trong đó các ý tưởng của 波器 vẫn xuất hiện trong 视觉变压器 中
