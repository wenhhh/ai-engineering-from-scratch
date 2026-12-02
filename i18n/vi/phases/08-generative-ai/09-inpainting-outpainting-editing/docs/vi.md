# 局部重绘、扩图与图像编辑(Tài họa, Bức tranh ngoài và chỉnh sửa hình ảnh)

> 文生图创造新内容,局部重绘修改既有内容──在生产中,70%可计费图像工作是编辑:换背景、去标志、扩画布、重生一只手──局部重绘是扩散发挥价值的地方──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 8 · 08（ControlNet 与 LoRA）
**Time:** ~75 分钟

## 问题(Vấn đề)

客户发来一张完美产品图,背景却有分散注意的标牌――你想抹掉标牌,剩余像素完全不变――不能从零文生图,否则颜色、光照、产品角度都会变――你只想重新生成*掩码区域*,并让它遵循周围上下文――

Đây là một phần của bản vẽ.

- **局部重绘（Inpainting）。**Cần tạo lại ẩn chứa bên trong, giữ lại hình ảnh bên ngoài.
- **扩图（Outpainting）。**重新生成掩码外部 (hoặc vẽ ngoài), giữ bên trong (保留 bên trong).
- **图像编辑（Image Editing）。**重新生成整张图, nhưng giữ nguyên ngữ nghĩa hoặc cấu trúc phù hợp với bản gốc图 (SDEdit,InstructPix2Pix)

2026 年 每条扩散流水线都提供局部重绘模式:Flux.1-Fill、Stable Diffusion Inpaint、SDXL-Inpaint、DALL-E 3 Edit──它们遵循相同的原理──

## 概念(The Concept)

![局部重绘：感知掩码的去噪，通过重新注入保留上下文](../assets/inpainting.svg)

### 朴素方法及其问题(Phương pháp ngây thơ (và lý do tại sao nó sai)

带掩码运行标准文生图. Mỗi bước lấy, hãy thay thế vùng không ẩn chứa của biến thể带噪潜量 thành kết quả sau khi ảnh sạch được mở rộng. Có thể sử dụng, nhưng hiệu quả khác nhau.

### 专用局部重绘模型 (Mô hình vẽ đúng)

n tập sửa đổi sau U-Net, nhập thông từ 4 改为 9:

```text
input = concat([ noisy_latent (4ch), encoded_image (4ch), mask (1ch) ], dim=channel)
```

 ngoài đường là VAE 编码后的源图像副本与单通道掩码──训练时随时遮盖图像区域,让模型只对掩码区进行噪音;非掩码区作为干净条件信号提供──推理时模型能看到掩码周围内容,生成协调的补充──

SD-Inpaint、SDXL-Inpaint、Flux-Fill 都采用这种9通道(或类似)输入──diffuser 提供`StableDiffusionInpaintPipeline``FluxFillPipeline`

### SDEdit(Meng 等,2022):无需重训的编辑(SDEdit (Meng et al., 2022)  tự do chỉnh sửa)

Để tạo ra tiếng ồn lên một số trung tâm.`t`, sau đó sử dụng từ mới sẽ phản向链 từ `t`运行到0──无需重训──起始 `t`Trong sự thật và sáng tạo tự do

- `t/T = 0.3`→  gần như giống như hình ảnh, chỉ có một sự thay đổi nhỏ trong phong cách
- `t/T = 0.6`→ Trung度编辑, giữ lại cấu trúc粗
- `t/T = 0.9`→ Từ gần như tạo ra tiếng ồn, rất ít lưu giữ

### InstructPix2Pix(Brooks 等,2023)(InstructPix2Pix (Brooks et al., 2023))

Trong `(input_image, instruction, output_image)`三元组上微调扩散模型──推理时同时输入图像和文本指令──改成日落加一条龙) 为条件──有两个无分类器引导──Classifier-Free Guidance,CFG) 尺度:图像尺度、文本尺度──

### RePaint(Lugmayr 等,2022)(RePaint (Lugmayr et al., 2022))

Bảo tồn tiêu chuẩn không điều kiện mở rộng mô hình. Trong mỗi bước ngược chiều, đôi khi nhảy trở lại trạng thái lớn hơn tiếng ồn và tái tạo, để tránh biên giới giả mờ. Không có đào tạo tốt khi sử dụng mô hình vẽ lại địa phương.

```figure
inpaint-mask-reinject
```

## 动手实现(Construit It)

`code/main.py`Trong 5 chiều dữ liệu thực hiện đồ chơi một chiều vẽ lại cơ sở dữ liệu hỗn hợp. Chúng tôi tập DDPM trên 5 chiều, mỗi mẫu được tạo thành từ 5 điểm nổi trong hai  một.

### 第 1 步:五维 DDPM 数据(Step 1: 5-D DDPM dữ liệu)

```python
def sample_data(rng):
    cluster = rng.choice([0, 1])
    center = [-1.0] * 5 if cluster == 0 else [1.0] * 5
    return [c + rng.gauss(0, 0.2) for c in center], cluster
```

### 第 2 步: trong toàn bộ 5维上训练去噪器(Bước 2: tàu denoiser trên tất cả 5 dims)

标准 DDPM──网络对五维带噪音输入输出五维噪音预测──

### 第 3 步:推理时执行感知掩码的反向过程(Bước 3: khi suy luận, mặt nạ nhận thức ngược)

```python
def inpaint_step(x_t, mask, clean_image, alpha_bars, t, rng):
    # replace unmasked dims with a freshly noised version of the clean source
    a_bar = alpha_bars[t]
    for i in range(len(x_t)):
        if not mask[i]:
            x_t[i] = math.sqrt(a_bar) * clean_image[i] + math.sqrt(1 - a_bar) * rng.gauss(0, 1)
    # ...then run the normal reverse step on x_t
```

Đây là phương pháp đơn giản, có hiệu quả đối với đồ chơi một chiều dữ liệu.

### 第 4 步:扩图(Bước 4: vẽ)

扩图就是反转掩码的局部重绘:遮住新建的、原本不存在的画布,用原图填满其余部分──训练目标完全相同──

## 常见陷(Thân thủng)

- **接缝（Seams）。**朴素方法留下可见边界, vì gradient information cannot cross over掩码──修复:掩码膨胀 8 đến 16 像素, hoặc sử dụng mô hình vẽ lại chuyên dụng ở địa phương──
- **掩码泄漏（Mask Leakage）。**条件图像未遮盖区域质量差或有噪音,会污染掩码内生成──先去噪音或轻微模糊──
- **CFG 与掩码大小交互。**Cao CFG gia tăng ảm đạm sẽ tạo ra  và sửa chữa.
- **SDEdit 保真度断崖。**Từ `t/T = 0.5`Đến`t/T = 0.6`就可能失去主体身份──扫描参数并保存检查点──
- **提示词不匹配。**提示词应描述*整张*图像,而不仅仅是新内容──用一只猫坐在椅子,而不是一只猫──

## 实际应用( Sử dụng nó)

| 任务 | 流水线 |
|------|----------|
| 移除物体，小掩码 | SD-Inpaint 或 Flux-Fill，标准提示词 |
| 替换天空 | SD-Inpaint + “日落时的蓝天” |
| 扩展画布 | SDXL 扩图模式（8px 羽化）或 Flux-Fill 配扩图掩码 |
| 重新生成手／脸 | SD-Inpaint，提示词重新描述主体，另加 ControlNet-Openpose |
| 改变一个区域的风格 | 在掩码区以 `t/T=0.5` 运行 SDEdit |
| “改成日落” | InstructPix2Pix 或 Flux-Kontext |
| 替换背景 | SAM 掩码 → SD-Inpaint |
| 超高保真 | 最难情况用 Flux-Fill 或 GPT-Image（托管） |

SAM(Meta của Segment Anything,2023)加扩散局部重绘,是 2026 年背景移除流水线──SAM 2(2024)可处理视频──

## 交付成果(Ship It)

保存 `outputs/skill-editing-pipeline.md` kỹ năng nhận bản đồ, biên tập mô tả, có thể chọn ẩn dụ, hoặc SAM 提示),输出: ẩn dụ tạo phương pháp, mô hình và văn bản, hoặc mô hình vẽ lại, cũng như chất lượng kiểm tra

## 练习(Các bài tập)

1. **简单。**Trong `code/main.py`Trung sẽ được phủ định tỷ lệ từ 0,2  đổi thành 0,8 ⋅ đến tỷ lệ nào, trong đó, chất lượng vẽ nặng của cơ bản (Based by Coverage Remains) giống như không có điều kiện tạo ra?
2. **中等。**实现 RePaint: mỗi 10 个反向步骤跳回 5 步 (nâng tiếng ồn),再再去噪──测掩码边缘边界残差是否减小──
3. **困难。**Sử dụng Hugging Face Diffusers trong 20 个人的脸重生任务上比较 SD 1.5 Inpaint + ControlNet-Openpose 和 Flux.1-Fill──分别为姿态遵循与身份保持打分──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 局部重绘（Inpainting） | “填洞” | 重新生成掩码内部，保留外部像素。 |
| 扩图（Outpainting） | “扩画布” | 重新生成画布外部，保留内部。 |
| 9 通道 U-Net（9-channel U-Net） | “专用局部重绘模型” | 输入为 `noisy \| encoded-source \| mask` 的 U-Net。 |
| SDEdit | “带噪声等级的图生图” | 加噪至时间 `t`，用新提示词去噪。 |
| InstructPix2Pix | “纯文本编辑” | 在（图像、指令、输出）三元组上微调扩散。 |
| RePaint | “无需重训” | 反向过程周期性加噪，以减少接缝。 |
| SAM | “Segment Anything” | 通过点击或框选生成掩码，配合局部重绘。 |
| Flux-Kontext | “带上下文编辑” | 接收参考图与编辑指令的 Flux 变体。 |

## 生产说明:编辑流水线对延迟敏感(Lưu ý sản xuất: edit pipelines là nhạy cảm với độ trễ)

Người dùng chỉnh sửa hình ảnh thời gian dự kiến quay trở lại dưới 5 giây. L4 lên 10242 của 30 bước SDXL-Inpaint 需 3 đến 4 giây, còn có SAM 掩码生成(约200 ms) và VAE 编解码(合计约500 ms) 

- **SAM-H 较慢。**10242 下 SAM-H 约200 ms, SAM-ViT-B 约40 ms,质量损失小──SAM 2(视频) tăng thời gian维开销,单图编辑不要使用它──
- **尽可能跳过编码。** `pipe.image_processor.preprocess(img)`编码为潜变量──若保持上次生成的潜变量(代编辑界面很常见),通过 `latents=...`直接传入, nhảy qua một lần VAE 编码.
- **掩码膨胀也影响吞吐量。**小掩码 có nghĩa là phần lớn U-Net được lãng phí, vì không bị chặn hình ảnh sẽ được cố định bất cứ cách nào.`diffusers`của `StableDiffusionInpaintPipeline`始终运行完整 U-Net; chỉ có 9 通道专用局部重绘变体利用掩码计算──
- **Flux-Kontext 是 2025 年的答案。**Đối với`(source_image, instruction)`单次前向传播,无独立掩码,无 SDEdit 噪声扫描──H100 上约 1.5 秒交付一次编辑──架构启示:合并阶段──

## 延伸阅读(Vì tiếp tục đọc)

- [Lugmayr 等（2022）：RePaint：使用去噪扩散概率模型进行局部重绘（RePaint: Inpainting using Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2201.09865):无需训练的局部重绘──
- [Meng 等（2022）：SDEdit：使用随机微分方程引导图像合成与编辑（SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations）](https://arxiv.org/abs/2108.01073)- Đúng rồi.
- [Brooks、Holynski、Efros（2023）：InstructPix2Pix](https://arxiv.org/abs/2211.09800):文本指令编辑。
- [Kirillov 等（2023）：分割一切（Segment Anything）](https://arxiv.org/abs/2304.02643)- Được rồi, được rồi.
- [Ravi 等（2024）：SAM 2：分割图像与视频中的一切（SAM 2: Segment Anything in Images and Videos）](https://arxiv.org/abs/2408.00714):视频 SAM。
- [Hertz 等（2022）：通过交叉注意力控制实现提示词到提示词图像编辑（Prompt-to-Prompt Image Editing with Cross-Attention Control）](https://arxiv.org/abs/2208.01626): chú ý cấp độ 编辑
- [Black Forest Labs（2024）：Flux.1-Fill 与 Flux.1-Kontext](https://blackforestlabs.ai/flux-1-tools/):2024 năm 2017
