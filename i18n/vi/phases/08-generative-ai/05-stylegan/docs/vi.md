# StyleGAN(StyleGAN)

> 多数生成器将 $z$Cùng nhau vào từng tầng.$z$映射成中间变量 $w$, qua AdaIN trong mỗi phân giải cấp độ * inject * $w$ Chỉ có sự thay đổi này đã giải quyết được không gian tiềm ẩn, để bức ảnh cấp thực sự người ta khuôn mặt liên tục 7 năm trở thành một vấn đề đã được giải quyết.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 08（归一化），阶段 3 · 07（卷积神经网络）
**Time:** ~45 分钟

## 问题(Vấn đề)

DCGAN  thông qua một nhóm chuyển nhượng$z$映射为图像──问题是$z$控制一切:姿态、光照、身份、背景纠一起──沿着$z$Trong một cái gì đó, bốn người đều biến đổi. Bạn không thể yêu cầu mô hình của cùng một người, khác biệt tư thế.

Karras 等(2019,NVIDIA) đề xuất: Đừng trực tiếp$z$输入卷积层──用恒定的 `4×4×512`张量作为网络输入,学习一个八层多层感知机(Multilayer Perceptron,MLP),将 $z \in Z \to w \in W$△ thông qua * tự thích ứng thực例归归一化(Adaptive Instance Normalization,AdaIN) *在每个分辨率注入 $w$: trước tiên tập hợp các mô hình, tái sử dụng$w$                                                                                                                                                                                                                                                              

Kết quả là:$W$Trung高层风格(姿态、身份) 和精细风格(光照、颜色) 的轴大致正交──低分辨率层用图像A 的 $w$, độ phân giải cao cấp sử dụng hình ảnh B của $w$,即可交换两张图像的风格──这开启了编辑、跨领域风格化,以及整个StyleGAN反演

## 概念(The Concept)

![StyleGAN：映射网络、AdaIN 与逐层噪声](../assets/stylegan.svg)

**映射网络（Mapping Network）。** $f: Z \to W$, 8 tầng MLP$Z = \mathcal{N}(0, I)^{512}$$W$Không bắt buộc để phân phối cao, mà học cách thích nghi với hình dạng dữ liệu.

**合成网络（Synthesis Network）。**Từ học tập thường xuyên`4×4×512`开始── mỗi phân giải khối:`upsample → conv → AdaIN(w_i) → noise → conv → AdaIN(w_i) → noise`△ phân giải từng lần gấp đôi: 4、8、16、32、64、128、256、512、1024。

**AdaIN。**

```math
\mathop{\mathrm{AdaIN}}(x, y) = y_{\text{scale}} \cdot \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x)} + y_{\text{bias}}
```

Trong số đó $y_{\text{scale}}$Với$y_{\text{bias}}$Từ$w$Trong đó, các mô hình hình ảnh có thể được xem như là một mô hình hình ảnh của một giai đoạn và giai đoạn thứ hai.

**逐层噪声（Per-layer Noise）。**Các đặc điểm khác nhau bao gồm âm thanh cao nhất một đường, được học bởi các yếu tố nhỏ hơn cho từng đường.

**截断技巧（Truncation Trick）。**推理时采样 $z$,计算 $w = \text{mapping}(z)$, tái tính toán$w' = \hat{w} + \psi \cdot (w - \hat{w})$, trong số đó $\hat{w}$là một lượng lớn các mẫu$w$平均值──$\psi < 1$以多样性换质量──几乎每个 StyleGAN 演示都使用$\psi \approx 0.7$

## StyleGAN 1 đến 2 đến 3

| 版本 | 年份 | 创新 |
|---------|------|------------|
| StyleGAN | 2019 | 映射网络、AdaIN、噪声与渐进增长。 |
| StyleGAN2 | 2020 | 用权重解调（Weight Demodulation）替代 AdaIN（修复水滴伪影）；跳跃／残差架构；路径长度正则化。 |
| StyleGAN3 | 2021 | 无混叠卷积与等变卷积核，消除纹理粘在像素网格上的现象。 |
| StyleGAN-XL | 2022 | 类别条件、1024²、ImageNet。 |
| R3GAN | 2024 | 以更强正则化重塑方案；参数少 20 倍，在 FFHQ-1024 上缩小与扩散的差距。 |

Năm 2026, StyleGAN3 vẫn là một trong những trường hợp được chọn: a) tỷ lệ cao trong lĩnh vực nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ nhỏ, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ lệ lớn, tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ, tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ, tỷ tỷ tỷ tỷ tỷ tỷ số.$w$, tái biên tập $w$(■)                                                                                                                                                                                                                                                              

```figure
gx-stylegan-mapping
```

## 动手实现(Construit It)

`code/main.py`Trong một chiều trong thực hiện đồ chơi  nhẹ mô hình-GAN:映射 MLP 接收可学习常量向量并使用 $w$导出的缩放/偏置进行调制的合成函数,以及逐层噪音──它显示仿射调制注入$w$hiệu quả có thể tương đương hoặc tốt hơn.$z$拼接到生成器输入──

### 第 1 步:映射网络(Bước 1: mạng bản đồ)

```python
def mapping(z, M):
    h = z
    for i in range(num_layers):
        h = leaky_relu(add(matmul(M[f"W{i}"], h), M[f"b{i}"]))
    return h
```

### 第 2 步:自适应实例归一化 (Phase 2: Tiêu chuẩn hóa phiên bản thích ứng)

```python
def adain(x, w_scale, w_bias):
    mu = mean(x)
    sd = std(x)
    x_norm = [(xi - mu) / (sd + 1e-8) for xi in x]
    return [w_scale * xi + w_bias for xi in x_norm]
```

                                                                                                                                                                                                                                                              $w$经线性投影得到──

### 第 3 步: từng tầng tiếng ồn

```python
def add_noise(x, sigma, rng):
    return [xi + sigma * rng.gauss(0, 1) for xi in x]
```

Mỗi đường dẫn có thể học được.

## 常见陷(Thân thủng)

- **水滴伪影（Droplet Artifacts）。**AdaIN của StyleGAN 1 sẽ có giá trị trung bình là 0, dẫn đến hình dạng nước trong biểu tượng.
- **纹理粘连（Texture Sticking）。**StyleGAN 1、2 có cấu trúc theo hình ảnh của một hình ảnh không phải của một vật thể, được nhìn thấy trong các hình ảnh.
- **模式覆盖（Mode Coverage）。**截断 `ψ < 0.7`Nhìn như sạch, nhưng chỉ có từ khu vực thu thập hình dạng nhỏ; cần nhiều sự đa dạng khi sử dụng.`ψ = 1.0`
- **反演有损。**Sẽ thực sự chụp ảnh phản diễn đến$W$Thông thường dựa trên các thiết bị chỉnh sửa hoặc lập trình.

## 实际应用( Sử dụng nó)

| 用途 | 方法 |
|----------|----------|
| 照片级真实人脸（动漫、产品、窄领域） | StyleGAN3 FFHQ／自定义微调 |
| 从照片编辑人脸 | e4e 反演 + StyleSpace／InterFaceGAN 方向 |
| 换脸／表情动作重演 | StyleGAN + 编码器 + 混合 |
| 虚拟形象流水线 | StyleGAN3 配合自适应判别器增强（Adaptive Discriminator Augmentation，ADA）做少数据微调 |
| 少量图像的领域适应 | 冻结映射网络，微调合成网络 |
| 多模态或文本条件生成 | 不用它，改用扩散 |

Đối với sản phẩm xuất là trình bày cấp độ của một bức ảnh người, trong cùng chất lượng, StyleGAN trong chi phí suy luận,4090 lên <10ms) và độ rõ ràng trên chiến thắng phổ biến.

## 交付成果(Ship It)

保存 `outputs/skill-stylegan-inversion.md` kỹ năng tiếp nhận thực tế ảnh,输出:反演方法 (e4e/ReStyle/HyperStyle)$W$Trung chuyển động多远才出现伪影), cũng như đã được chứng minh có thể sử dụng các hướng dẫn biên tập danh sách ((年龄、表情、姿态) ]]

## 练习(Các bài tập)

1. **简单。**分別用 `adain_on=True`和 `adain_on=False`运行 `code/main.py`❖ So sánh tỷ lệ phân tán xuất của biến động cố định với biến động gây nhiễu
2. **中等。**实现混合正则化(Mích hợp quy định): đối với tập luyện$w_a$$w_b$, Synthèse phần trước sử dụng$w_a$, phần cuối sử dụng$w_b$◊ giải mã器 ¿¿学到解风格?
3. **困难。**取预训练 StyleGAN3 FFHQ 模型(ffhq-1024.pkl), trong có标签样本上训练支持向量机(Support Vector Machine,SVM), tìm kiểm soát微笑的$w$方向; báo cáo thúc đẩy多远后身份开始漂移──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 映射网络（Mapping Network） | “那个 MLP” | $f: Z \to W$，八层，将潜空间几何与数据统计解耦。 |
| W 空间（W Space） | “风格空间” | 映射网络的输出，大致解耦。 |
| AdaIN | “自适应实例归一化” | 归一化特征图，再由 $w$ 投影进行缩放和平移。 |
| 截断技巧（Truncation Trick） | “Psi” | $w = \text{mean} + \psi \cdot (w - \text{mean})$，$\psi<1$ 以多样性换质量。 |
| 路径长度正则化（Path-length Regularization） | “PL 正则化” | 惩罚单位 $w$ 变化引起的过大图像变化，使 $W$ 更平滑。 |
| 权重解调（Weight Demodulation） | “StyleGAN2 的修复” | 归一化卷积权重而非激活，消除水滴伪影。 |
| 无混叠（Alias-free） | “StyleGAN3 的技巧” | 加窗 sinc 滤波器，消除纹理粘附像素网格。 |
| 反演（Inversion） | “为真实图像找到 w” | 优化或编码 $x \to w$，使 $G(w) \approx x$。 |

## 生产说明:为何 2026 年仍交付 StyleGAN(Lưu ý sản xuất: tại sao StyleGAN vẫn được bán vào năm 2026)

StyleGAN3 trong 4090 上生成一张 10242 FFHQ 人脸不到10 ms:`num_steps = 1`, không có VAE 解码, không có giao giao lưu chú ý tính toán. Từ góc độ sản xuất, đây là độ chậm của máy tạo hình ảnh.**300 倍** Đối với các sản phẩm trong lĩnh vực nhỏ (với dịch vụ hình ảnh ảo, giấy tờ nhận dạng, dòng nước, vật liệu tạo ra), nó có tổng chi phí sở hữu (Total Cost of Ownership, TCO) trên chiến thắng.

2 tác động:

- **无需调度器，也无需批处理器。** đạt được tỷ lệ chiếm đóng mục tiêu nhất.  Bước tiếp tục xử lý đối với mô hình ngôn ngữ lớn (LLM) và phổ biến là rất quan trọng, nhưng ở đây số lượng các hoạt động trên mỗi yêu cầu là giống nhau, do đó không có lợi ích.
- **截断 `ψ` 是安全调节参数。** `ψ < 0.7`Từ mô hình mô hình vùng nhỏ của phạm vi giá trị mạng chiếu. Đây là phương tiện duy nhất có thể kiểm soát mô hình khác nhau.`ψ`, người dùng cao cấp thì nâng cao nó.

## 延伸阅读(Vì tiếp tục đọc)

- [Karras 等（2019）：基于风格的 GAN 生成器架构（A Style-Based Generator Architecture for GANs）](https://arxiv.org/abs/1812.04948):StyleGAN:
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958):StyleGAN2。
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423):StyleGAN3。
- [Tov 等（2021）：为 StyleGAN 图像操作设计编码器（Designing an Encoder for StyleGAN Image Manipulation）](https://arxiv.org/abs/2102.02766)Đánh giá:
- [Sauer 等（2022）：StyleGAN-XL：将 StyleGAN 扩展到大型多样数据集（StyleGAN-XL: Scaling StyleGAN to Large Diverse Datasets）](https://arxiv.org/abs/2202.00273):StyleGAN-XL
- [Huang 等（2024）：R3GAN：GAN 已死，GAN 万岁！（R3GAN: The GAN is dead; long live the GAN!）](https://arxiv.org/abs/2501.05441):现代最小 GAN 方案。
