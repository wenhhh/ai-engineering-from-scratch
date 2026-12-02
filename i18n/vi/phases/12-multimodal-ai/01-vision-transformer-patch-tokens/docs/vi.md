# 视觉变换器与图像块词元原语(Vision Transformers và Patch-Token Primitive)

> Trước khi thực hiện bất kỳ xử lý đa mô hình nào, tất cả phải chuyển hình ảnh thành bộ chuyển đổi máy bay chuyển đổi. Phản ứng được đưa ra trong bài luận ViT năm 2020 là: 16x16 đối tượng hình ảnh khối, chiếu tuyến tính và vị trí nhúng. Năm sau, mỗi mô hình trước năm 2026 có độ phân giải gốc là 2576px.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，图像块分词器 + 几何计算器）
**Prerequisites:** 阶段 7（变换器，Transformers）、阶段 4（计算机视觉，Computer Vision）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将 HxWx3 图像转换为具有正确位置编码(Positional encoding) của 图像块词元序列──
- 根据给定的图像块大小、分辨率、隐藏维度和深度,计算 ViT的序列长度、参数和浮点运算量 (FLOPs) ⋅
- Nói ra để ViT từ năm 2020 nghiên cứu hướng đến năm 2026 sản xuất ba nâng cấp:自监督预训练(Tự giám sát trước đào tạo, DINO / MAE) 、寄存器词元和原生分辨率打包──
- 针对下游任务, trong CLS 池化(CLS pooling) 平均值池化(Mean pooling) và寄存器词元之间做出选择──

## 问题(Vấn đề)

变换器 xử lý là chuỗi khối lượng. Văn bản tự nó là chuỗi. Hình ảnh là một hình ảnh có đường dẫn hình ảnh hai chiều có ba màu, chứ không phải là chuỗi. Nếu mỗi hình ảnh đều được phẳng, một张 224x224 hình ảnh RGB sẽ trở thành 150.528 từ; trên một chiều dài như vậy, tự chú ý (Self-Attention) là hoàn toàn không thể thực hiện, vì việc bán ra nó theo chiều dài của chuỗi sẽ tăng gấp đôi.

Phương pháp trước năm 2020 đã được kết nối với mạng lưới thần kinh khối lượng trước (CNN) Trọng lượng: ResNet được tạo ra từ hình ảnh 7x7 Trọng lượng cấu thành 2048 维, tái đưa 49 từ này vào bộ chuyển đổi. Phương pháp này hiệu quả, nhưng thừa kế sự thay đổi của CNN, cũng mất khả năng chuyển đổi được hưởng lợi từ việc mở rộng quy mô.

Dosovitskiy 等人 (c.v.) đã đưa ra một câu hỏi trực tiếp: nhảy qua CNN 会怎么样? chia hình ảnh thành khối hình ảnh cố định kích thước lớn như 16x16), sẽ đưa mỗi khối hình ảnh tuyến tính vào một khối lượng, thêm vào vị trí, đưa chuỗi lại vào một bộ chuyển đổi bình thường.

Đến năm 2026, ViT nguyên ngữ đã trở thành cơ sở công nhận. Mỗi công khai được mở quyền重视觉语言模型 (Vision-Language Model, VLM) của thị giác tòa tháp (Vision Tower) là một số phiên bản sau đó của nó.

## 概念(The Concept)

### 将图像块作为词元(Patches như các token)

给定形状为`(H, W, 3)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `x`和图像块大小 `P`, sẽ cắt hình ảnh thành các khối hình ảnh không chồng chéo`(H/P) x (W/P)`Mỗi mảnh đều là một.`P x P x 3`                                                                                                                                                                                                                                                              `3 P^2`                                                                                                                                                                                                                                                              `(3 P^2, D)`                                                                                                                                                                                                                                                              `W_E`, đưa mỗi khối được mô hình được ẩn kích thước .`D`

Đối với ViT-B/16 cấu hình điển hình:
- Độ phân giải 224, hình ảnh khối lớn 16 → 网格 14x14 → 196 个 hình ảnh khối词元。
- Mỗi phần chứa`16 x 16 x 3 = 768`个像素值,投影到 `D = 768`
- Thêm một cái gì đó có thể học được`[CLS]`词元 → 序列长度为 197。

图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为`P`、 bước幅为 `P`、 xuất khẩu đường dẫn số`D`                                                                                                                                                                                                                                                              `nn.Conv2d(3, D, kernel_size=P, stride=P)`线性投影便于理解概念,卷积核形式则便于高效实现

### 位置嵌入(Tài đặt tích hợp)

图像块没有内在顺序,变换器把它们看作无序集合──早期 ViT 加入可学习的一个维位置嵌入──每个位置一个 768维向量,共 197 个) ⋅

现代视觉骨干网络(Backbone) sử dụng mã hóa vị trí quay 2 chiều (((2D-RoPE,Qwen2-VL của M-RoPE、SigLIP 2 của mặc định方案) hoặc phân giải式二维位置──2D-RoPE 根据图像块的(行、列)索引旋转查询向量和键向量,使模型从旋转角度推断二维相对位置──无需位置表,模型在推理时可以处理任意网格大小──

### CLS 词元、池化输出与寄存器词元(CLS token, kết hợp đầu ra và đăng ký token)

Làm thế nào để có thể biểu hiện hình ảnh? Có ba lựa chọn tồn tại:

1. `[CLS]`Từ từ:                                                                                                                                                                                                                                                              
2. 平均值池化──对图像块词元的输出隐藏状态取平均值──SigLIP、DINOv2以及大多数现代VLM使用这种方法──
3. 寄存器词元──Darcet 等人(2023) quan sát thấy, không có biểu tượng汇聚词元(Sink token) của ViT trong đào tạo sẽ tạo ra một số lượng lớn các khối hình ảnh giả, chiếm đoạt sự chú ý.

Việc chọn này sẽ ảnh hưởng đến nhiệm vụ hạ游. CLS 适合分类. Đối với việc đưa các khối hình ảnh vào mô hình ngôn ngữ lớn.

### 预训练:监督、对比、掩码与自蒸(Prenaying: giám sát, tương phản, che giấu, tự chưng cất)

ViT trong năm 2020 trên JFT-300M thông qua giám sát phân loại thực hiện đào tạo dự kiến, nhanh chóng được thay thế bởi các phương pháp sau:

- CLIP(2021): trong 400M đối với văn bản để thực hiện đối đối với học tập (Contra-
- MAE(2021,He 等人): phủ 75% khối hình ảnh, tái xây dựng hình ảnh.
- DINO(2021) / DINOv2(2023): sử dụng sinh viên giáo viên cấu trúc tự xăng (self-distillation), không cần nhãn hoặc mô tả.
- SigLIP / SigLIP 2(2023、2025): sử dụng sigmoid 损失的 CLIP,并通过 NaFlex 支持原生宽高比──它是2026年开放 VLM(Qwen、Idefics2、LLaVA-OneVision) trong chiếm ưu thế của thị trường塔──

预训练的选择决定骨干网络擅长什么:CLIP/SigLIP 适合文本进行语义匹配,DINOv2 适合密集视觉特征,MAE 适合作为下游微调(Fine-tuning)

### 缩放定律(Các quy mô quy mô)

ViT 缩放研究 ((Zhai 等人,2022) chứng minh, chất lượng của ViT theo quy tắc có thể dự đoán được theo quy mô mô mô hình, quy mô dữ liệu và số lượng tính toán:
- Mô hình lớn hơn + 更多的数据 → chất lượng tốt hơn.
- 图像块大小 là phương tiện điều chỉnh đo chiều dài và độ bảo mật của chuỗi. 图像块大小为 14 图像块 ((DINOv2/SigLIP SO400m) cấu hình điển hình) hơn so với 图像块大小为 16 图像产生更多词元; đối với nhận dạng ký tự quang học ((OCR) và nhiệm vụ dày đặc thuận lợi hơn, nhưng tốc độ chậm hơn.
- Độ phân giải là một phương tiện điều chỉnh chính khác. Từ 224 tăng lên 384 và trở lại 512, gần như luôn có ích, giá cả là tăng gấp đôi.

ViT-g/14(1B 参数,图像块 14,分辨率 224 → 256 个词元) và SigLIP SO400m/14(400M 参数,图像块 14) là hai bộ lập trình lớn của VLM được mở vào năm 2026。

### ViT 参数量(Tài số tham số cho một ViT)

完整计算见 `code/main.py`❖ Đối với độ phân giải là 224 của ViT-B/16:

```
patch_embed = 3 * 16 * 16 * 768 + 768  =  591k
cls + pos    = 768 + 197 * 768          =  152k
block        = 4 * 768^2 (QKVO) + 2 * 4 * 768^2 (MLP) + 2 * 2*768 (LN)
             = 12 * 768^2 + 3k          =  7.1M
12 blocks    = 85M
final LN    = 1.5k
total       ≈ 86M
```

加载检查点(Checkpoint) trước, trước tiên sử dụng phương pháp này để tính toán từng ViT──骨干网络规模决定下游 VLM 的显存(VRAM) 下限──

### 2026 年生产配置(2026 cấu hình sản xuất)

2026 Phần lớn các bộ lập trình VLM 配备, là với phân giải sinh học gốc (NaFlex) chạy SigLIP 2 SO400m/14── cấu hình của nó bao gồm:
- 400M 参数:
- 图像块大小 14,默认分辨率 384 → Mỗi张图像 729 个图像块词元──
- 图像级任务采用平均值池化;视觉问答(VQA)时,全部729 图像块流入 LLM。
- 4 个寄存器词元, trong giao cho LLM trước bỏ rơi
- 采用带图像级缩缩 2D-RoPE, để hỗ trợ sinh hoạt rộng cao.

Mỗi quyết định trong cấu hình này có thể được truy cập vào các bài báo có thể đọc được.

```figure
image-patch-tokens
```

## 实际应用( Sử dụng nó)

`code/main.py`là hình ảnh khối phân từ器和几何计算器──输入为图像H、W、图像块P、隐藏维度D、深度L,输出包括:

- Hình dạng và chiều dài của chuỗi của các phân đoạn sau:
- 合成的8x8 像素玩具图像的词元序列(逐步走过展平 + 投影路径) ⋅
- 按图像块嵌入,位置嵌入,变换器块和输出头分分的参数──
- 目标分辨率下 mỗi lần chuyển tiếp
- ViT-B/16 @ 224、ViT-L/14 @ 336、DINOv2 ViT-g/14 @ 224、SigLIP SO400m/14 @ 384 的对比表──

运行它, sẽ phân tích với dữ liệu công bố đối chiếu.

## 交付成果(Ship It)

本课交付 `outputs/skill-patch-geometry-reader.md` Đưa ViT 配置(图像块大小、分辨率、隐藏维度、深度), nó sẽ tạo ra số lượng từ, số lượng参数 và lượng lưu trữ, và giải thích dựa trên.

## 练习(Các bài tập)

1. 计算 Qwen2.5VL 在原生 1280x720 输入、图像块大小为 14 时的图像块词元序列长度──与仅使用 CLS表示相比如何?

2. Một 1080p (1920x1080) tạo ra bao nhiêu từ trong một khối hình ảnh lớn trong 14 时? 1 đoạn 30 FPS ∙ 5 phút tổng số video tạo ra bao nhiêu từ trong một video?

3. Sử dụng Python để thực hiện định giá trung bình của các từ trong hình ảnh.`forward`返回结果一致──

4. 阅读视觉变换器需要寄存器(Vision Transformers Need Registers) (arXiv:2309.16588) 第 3 节──用两句说明寄存器吸收了什么伪影,以及为什么这会影响下游密集预测──

5. 修改 `code/main.py`以支持分块打包(Patch-n'-pack): cho một danh sách hình ảnh có độ phân giải khác nhau, tạo ra một chuỗi sau khi打包及块对角注意掩码──学到第 12.06 课时进行对照验证──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 图像块（Patch） | “16x16 像素的正方形” | 输入图像中固定大小、互不重叠的区域，转换为一个词元 |
| 图像块嵌入（Patch embedding） | “线性投影” | 将展平后的图像块像素映射到 D 维向量的共享可学习矩阵（或 stride=P 的 Conv2d） |
| CLS 词元（CLS token） | “分类词元” | 前置的可学习向量，其最终隐藏状态表示整张图像；2026 年已非必选 |
| 寄存器词元（Register token） | “汇聚词元” | 额外的可学习词元，吸收 ViT 在预训练中产生的高范数注意力伪影 |
| 位置嵌入（Position embedding） | “位置信息” | 通过逐位置向量或旋转让模型感知序列顺序；2D-RoPE 是现代默认方案 |
| 网格（Grid） | “图像块网格” | 给定分辨率和图像块大小时，图像块构成的 (H/P) x (W/P) 二维数组 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 的特性：单个模型无需重新训练，就能服务多种宽高比和分辨率 |
| 骨干网络（Backbone） | “视觉塔” | 预训练图像编码器，其图像块词元输出会送入 VLM 中的 LLM |
| 池化（Pooling） | “图像级摘要” | 将图像块词元转换为一个向量的策略：CLS、均值、注意力池化或基于寄存器的方式 |
| 图像块 14 与 16（Patch 14 vs 16） | “更细与更粗的网格” | 图像块 14 为每张图像生成更多词元，OCR 保真度更好但更慢；图像块 16 是经典默认值 |

## 延伸阅读(Vì tiếp tục đọc)

- [Dosovitskiy 等人：《一张图像值 16x16 个词（An Image is Worth 16x16 Words）》（arXiv:2010.11929）](https://arxiv.org/abs/2010.11929)原始 ViT。
- [He 等人：《掩码自编码器是可扩展的视觉学习器（Masked Autoencoders Are Scalable Vision Learners）》（arXiv:2111.06377）](https://arxiv.org/abs/2111.06377)MAE、自监督预训――
- [Oquab 等人：DINOv2（arXiv:2304.07193）](https://arxiv.org/abs/2304.07193) quy mô lớn không có nhãn tự蒸──
- [Darcet 等人：《视觉变换器需要寄存器（Vision Transformers Need Registers）》（arXiv:2309.16588）](https://arxiv.org/abs/2309.16588)寄存器词元和伪影分析──
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)2026 năm 默认视觉塔──
- [Zhai 等人：《扩展视觉变换器（Scaling Vision Transformers）》（arXiv:2106.04560）](https://arxiv.org/abs/2106.04560) kinh nghiệm缩放定律──
