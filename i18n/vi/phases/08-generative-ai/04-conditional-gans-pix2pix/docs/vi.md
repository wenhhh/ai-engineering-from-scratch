# 条件生成对抗网络与 Pix2Pix(Conditional GANs & Pix2Pix)

> Sự đột phá lớn đầu tiên trong năm 2014 đến 2017 là kiểm soát GAN 生成什么: phụ lục 标签、图像或句子──Pix2Pix đã thực hiện phiên bản điều kiện hình ảnh, trong lĩnh vực hạn chế hình ảnh đến nhiệm vụ hình ảnh, cho đến nay vẫn vượt qua tất cả các mô hình hình ảnh văn bản phổ biến──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 06（U-Net），阶段 3 · 07（卷积神经网络）
**Time:** ~75 分钟

## 问题(Vấn đề)

无条件 GAN 随机生成人脸,演示有用,生产无用. 你想要的是:*草图转照片*、*地图转航拍照片*、*白天场景转夜晚*、*灰度图上色*──这些任务都给定输入图像.$x$, yêu cầu xuất có một số nghĩa đối với các mối quan hệ$y$ Mỗi người $x$Có rất nhiều lý do.$y$△ bình phương sai lầm (Medium Square Error, MSE) Đánh chúng thành một nhóm模糊; đối kháng sẽ không mất, vì  trông thật  yêu cầu rõ ràng.

条件生成对抗网络(Conditional Generative Adversarial Network,cGAN;Mirza 与 Osindero,2014) sẽ được điều kiện $c$Đồng thời gia nhập$G$和 $D$Các thiết bị này được sử dụng để tạo ra các mô hình hình ảnh, các máy phát triển là U-Net, các thiết bị phân loại dựa trên các khối hình ảnh, các thiết bị phân loại là PatchGAN, và các thiết bị phân loại là L1 .

## 概念(The Concept)

![Pix2Pix：U-Net 生成器与 PatchGAN 判别器](../assets/pix2pix.svg)

**条件 G。** $G(x, z) \to y$ Trong Pix2Pix,$z$Không có tiếng ồn nhập, vì Isola  phát hiện ra tiếng ồn rõ ràng sẽ bị bỏ qua.

**条件 D。** $D(x, y) \to [0, 1]$◊输入是(条件,输出) *This对*。关键区别在此:D 必须判断 $y$$x$Một致, không chỉ $y$Có thật không?

**U-Net 生成器。**带跨越瓶的跳跃连接(Skip Connection) 编码器和解码器── đối với các nhiệm vụ nhập và输出 chia sẻ cấu trúc tầng thấp 边缘、轮) 关键──没有跳连接,高频细节会消失──

**PatchGAN 判别器。**D 不输出 đơn lẻ thực giả số, và输出 $N \times N$网格, mỗi đơn vị đánh giá khoảng 70×70 像素的感受野,最后取平均──这是马尔可夫随机场(Markov Random Field) giả định: thực tế cảm giác là ở một phần──训练更快,参数更少,输出更清晰──

**损失。**

```math
\begin{aligned}
\text{loss}_G &= -\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1 \\
\text{loss}_D &= -\log D(x, y) - \log(1 - D(x, G(x)))
\end{aligned}
```

L1 项稳定训练,将 G 推向已知目标──L1 hơn L2 产生更清晰的边缘,因为 đòi hỏi là trung位数而非平均值──Pix2Pix 默认$\lambda = 100$

## CycleGAN: không có thành phần đối với dữ liệu 

Pix2Pix  cần thành đối với $(x, y)$数据──CycleGAN(Zhu 等,2017) thông qua gia nhập*循环一致性(Cycle Consistency) *损失取消这一要求──两个生成器分别为 $G: X \to Y$和 $F: Y \to X$, tập luyện$F(G(x)) \approx x$且 $G(F(y)) \approx y$ như vậy không cần phải làm cho ví dụ, cũng có thể chuyển đổi ngựa thành ngựa  mùa hè chuyển đổi thành mùa đông

Năm 2026, các nhiệm vụ không phụ thuộc vào hình ảnh được sử dụng chủ yếu để mở rộng (ControlNet、IP-Adapter) thay vì CycleGAN, nhưng ý tưởng thống nhất vòng lặp vẫn tồn tại trong hầu hết các bài báo thích ứng trong lĩnh vực không phụ thuộc.

```figure
gx-patchgan
```

## 动手实现(Construit It)

`code/main.py`Trong một dimension dữ liệu để thực hiện các điều kiện nhỏ GAN.$c$là một phân bố các loại để tạo ra một mẫu.

### 第 1 步: trong G 与 D 的输入中附加条件(Bước 1: thêm điều kiện cho cả đầu vào G và D)

```python
def G(z, c, params):
    return mlp(concat([z, one_hot(c)]), params)

def D(x, c, params):
    return mlp(concat([x, one_hot(c)]), params)
```

独热编码(One-hot Encoding) 最简单──较大模型使用学习得到的嵌入(Embedding) 逐特征线性调制(Feature-wise Linear Modulation,FiLM) 或交叉注意力(Cross-attention)。

### 第 2 步: tiến hành điều kiện đào tạo

```python
for step in range(steps):
    x, c = sample_real_conditional()
    noise = sample_noise()
    update_D(x_real=x, x_fake=G(noise, c), c=c)
    update_G(noise, c)
```

Các máy sinh sản phải phù hợp với * phân bố thực sự của một điều kiện nhất định, chứ không phải là phân bố bên cạnh.

### 第 3 步:逐类验证输出(Bước 3: xác minh đầu ra mỗi lớp)

```python
for c in [0, 1]:
    samples = [G(noise, c) for noise in batch]
    mean_c = mean(samples)
    assert_near(mean_c, real_mean_for_class_c)
```

## 常见陷(Thân thủng)

- **忽略条件。**G 学会了边缘化,D 因条件信号太弱而从不惩罚──修复:更强地给 D 注入条件(在早期层,而不仅在末层),使用投影判别器(Projection Discriminator;Miyato 与 Koyama,2018)。
- **L1 权重太低。**G 漂向任意看似真实但不忠于输入的输出──Pix2Pix 类任务从 $\lambda \approx 100$开始──
- **L1 权重太高。**G 生成模糊输出, vì L1  vẫn là $L_p$范数──训练稳定后向下退火──
- **D 中的真实目标泄漏。**sẽ$(x, y)$拼接为 D 输入,而不只是$y$否则 D 无法检查一致性
- **类内模式崩溃（Mode Collapse）。**Mỗi loại có thể tự do sụp đổ.

## 实际应用( Sử dụng nó)

2026 năm hình ảnh đến hình ảnh nhiệm vụ hiện tại:

| 任务 | 最佳方法 |
|------|---------------|
| 草图 → 照片，同领域、成对数据 | Pix2Pix／Pix2PixHD（仍然快且清晰） |
| 草图 → 照片，无配对 | 配合 Scribble 条件模型的 ControlNet |
| 语义分割 → 照片 | SPADE／GauGAN2 或 SD + ControlNet-Seg |
| 风格迁移（Style Transfer） | 扩散搭配 IP-Adapter 或 LoRA；GAN 方法属于旧方案 |
| 深度 → 照片 | Stable Diffusion 上的 ControlNet-Depth |
| 超分辨率（Super-resolution） | Real-ESRGAN（GAN）、ESRGAN-Plus 或 SD-Upscale（扩散） |
| 上色 | ColTran、基于扩散的上色器或 Pix2Pix-color |
| 白天 → 夜晚、季节、天气 | CycleGAN 或基于 ControlNet 的方案 |

Pix2Pix vẫn là một công cụ thích hợp: a) Có hàng ngàn thành viên cho ví dụ; b) nhiệm vụ nhỏ và lặp lại; c) cần suy nghĩ nhanh.

## 交付成果(Ship It)

保存 `outputs/skill-img2img-chooser.md` kỹ năng nhận nhiệm vụ mô tả  dữ liệu khả dụng                                                                                                                                                                                                                                                        

## 练习(Các bài tập)

1. **简单。**修改 `code/main.py`, tăng thứ ba của các loại.
2. **中等。**Trong một chiều thiết lập sẽ được chuyển đổi thành cảm giác mất mát như với một kết nối nhỏ D làm đặc điểm 提取器)
3. **困难。**Trong một chiều thiết lập xây dựng CycleGAN: hai phân bố, hai máy tạo, vòng lỗ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 条件 GAN（Conditional GAN） | “带标签的 GAN” | G(z, c)、D(x, c)。两个网络都能看到条件。 |
| Pix2Pix | “图像到图像 GAN” | 使用 U-Net G、PatchGAN D 和 L1 损失的成对 cGAN。 |
| U-Net | “带跳跃连接的编码器与解码器” | 对称卷积网络，跳跃连接保留高频信息。 |
| PatchGAN | “局部真实感分类器” | D 输出逐图块分数，而非全局分数。 |
| CycleGAN | “无配对图像转换” | 两个 G 加循环一致性损失，无需成对数据。 |
| SPADE | “GauGAN” | 用语义图归一化中间激活，实现分割到图像生成。 |
| FiLM | “逐特征线性调制” | 条件产生逐特征仿射变换，低成本实现条件控制。 |

## 生产说明:Pix2Pix 作为延迟受限场景的基线(Lưu ý sản xuất: Pix2Pix như một đường cơ sở bị ràng buộc bởi độ trễ)

Có quá trình đối với dữ liệu và nhiệm vụ nhỏ gọn(草图 → 染、语义图 → 照片、白天 → 夜晚) Khi,Pix2Pix 单次推理的延迟比扩散低于一个数级――生产对比通常如下:

| 路径 | 步数 | 单张 L4 在 512² 下的典型延迟 |
|------|-------|----------------------------------------|
| Pix2Pix（U-Net 前向传播） | 1 | ~30 ms |
| SD-Inpaint 或 SD-Img2Img | 20 | ~1.2 s |
| SDXL-Turbo Img2Img | 1-4 | ~0.15-0.35 s |
| ControlNet + SDXL base | 20-30 | ~3-5 s |

Pix2Pix trong trạng thái ngập số lượng dung lượng trên thắng出 (xNUMXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

## 延伸阅读(Vì tiếp tục đọc)

- [Mirza 与 Osindero（2014）：条件生成对抗网络（Conditional Generative Adversarial Nets）](https://arxiv.org/abs/1411.1784):cGAN 论文。
- [Isola 等（2017）：使用条件对抗网络进行图像到图像转换（Image-to-Image Translation with Conditional Adversarial Networks）](https://arxiv.org/abs/1611.07004):Pix2Pix:
- [Zhu 等（2017）：使用循环一致对抗网络进行无配对图像转换（Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks）](https://arxiv.org/abs/1703.10593): CycleGAN:
- [Wang 等（2018）：使用条件 GAN 合成高分辨率图像（High-Resolution Image Synthesis with Conditional GANs）](https://arxiv.org/abs/1711.11585):Pix2PixHD
- [Park 等（2019）：使用空间自适应归一化进行语义图像合成（Semantic Image Synthesis with Spatially-Adaptive Normalization）](https://arxiv.org/abs/1903.07291): SPADE/GauGAN。
- [Miyato 与 Koyama（2018）：带投影判别器的 cGAN（cGANs with Projection Discriminator）](https://arxiv.org/abs/1802.05637):投影 D:
