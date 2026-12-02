# Sự pha trộn ổn định:架构与微调(Stable Diffusion  Architecture & Fine-Tuning)

> Stable Diffusion trong dự kiến đào tạo VAE của tiềm năng không gian vận hành DDPM, thông qua giao thông chú ý nhận văn bản điều kiện, sử dụng nhanh xác định con số phân tích tìm kiếm giải pháp,并 bởi không phân loại dẫn kiểm soát.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 5 bộ phận của dòng nước: VAE, văn bản lập trình, U-Net, điều chỉnh, kiểm tra an ninh, và tác dụng thực tế của chúng
- Giải thích sự mở rộng tiềm năng, cũng như tại sao ở 4x64x64  tiềm năng không gian thay vì 3x512x512  hình ảnh trên tập luyện, có thể giảm 48 lần tính toán mà không mất chất lượng
- Sử dụng `diffusers`Tạo hình ảnh, thực hiện hình ảnh, sửa chữa hình ảnh và ControlNet dẫn đầu
- Trong tập dữ liệu tự định nhỏ sử dụng LoRA 微调 Stable Diffusion, và đưa ra khi tải LoRA 适配器

## 问题(Vấn đề)

直接在 512x512 RGB 图像上训练 DDPM 成本高──每个训练步骤都需要反向传播经过看3x512x512 = 786,432 输入值的U-Net,样本则需要同一个U-Net的50多次前向传播──达到2022年发布的稳定扩散1.5质量水平时,像素空间扩散大约需要256 GPU 月训练,在消费级 GPU 上每张图像生成1030秒──

让开权重写图可用的技巧 là**潜在扩散（Latent diffusion）**, bởi Rombach等 được xuất bản trên CVPR 2022。先训练 VAE,将 3x512x512 图像映射为 4x64x64 潜在张量并还原,再在潜在空间扩散──计算量减少 `(3*512*512)/(4*64*64) = 48x`, cùng GPU trên lấy mẫu từ vài giây xuống hai giây trong vòng.

Hầu hết các mô hình tạo hình ảnh hiện đại, chẳng hạn như SDXL、SD3、FLUX、HunyuanDiT、Wan-Video, đều là mô hình phổ biến tiềm ẩn, chỉ thay đổi trên các điều kiện văn bản và U-Net hoặc DiT.

## 概念(The Concept)

### 流水线(Đường ống)

```mermaid
flowchart LR
    TXT["文本提示词"] --> TE["文本编码器<br/>（CLIP-L 或 T5）"]
    TE --> CT["文本<br/>嵌入"]

    NOISE["噪声<br/>4x64x64"] --> UNET["UNet<br/>（通过交叉注意力<br/>关注文本的<br/>去噪器）"]
    CT --> UNET

    UNET --> SCHED["调度器<br/>（DPM-Solver++、<br/>Euler）"]
    SCHED --> LATENT["干净潜在表示<br/>4x64x64"]
    LATENT --> VAE["VAE 解码器"]
    VAE --> IMG["512x512<br/>RGB 图像"]

    style TE fill:#dbeafe,stroke:#2563eb
    style UNET fill:#fef3c7,stroke:#d97706
    style SCHED fill:#fecaca,stroke:#dc2626
    style IMG fill:#dcfce7,stroke:#16a34a
```

- **变分自编码器（Variational Autoencoder，VAE）**:结的自编码器──编码器将图像变为潜在表示,用于图生图与训练;解码器将潜在表示归原为图像──
- **文本编码器（Text encoder）**:SD 1.x/2.x dùng CLIP 文本编码器,SDXL dùng CLIP-L + CLIP-G,SD3/FLUX dùng T5-XXL,产生词元嵌入序列──
- **U-Net**Trong mỗi cấp độ phân giải có một lớp chú ý giao thông từ biểu hiện tiềm năng关命令本嵌入的.
- **调度器（Scheduler）**:采样算法,如DDIM、Euler、DPM-Solver++──选择 sigma,将预测噪声重新混入潜在表示──
- **安全检查器（Safety checker）**:可选的输出图像过器,检测不适合工作场合(NSFW) hoặc vi phạm pháp luật Nội dung。

### 无分类器引导(Giới thiệu không có phân loại,CFG)

Thông thường văn bản điều kiện cho mỗi lời khuyên `c`Học tập`epsilon_theta(x_t, t, c)` CFG trong các hoạt động trên mạng lưới tương tự, với tỷ lệ 10%  bị bỏ rơi`c`, thay đổi cho không gian nhúng, để một mô hình đồng thời dự đoán điều kiện với không điều kiện tiếng ồn:

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`là dẫn dắt mạnh mẽ,`w=0`Không có điều kiện,`w=1`Vì điều kiện bình thường,`w>1`Ưu tiên của sự đa dạng, để output hơn tuân theo lời khuyên.`w=7.5`

CFG 使文生图 đạt được chất lượng sản xuất. Không có nó,提示词对输出影响弱; có nó,提示词主导输出.

### 潜在空间几何(Xeometry không gian tiềm ẩn)

VAE có bốn kênh tiềm năng không chỉ biểu hiện hình ảnh nén, mà là một dòng hình, thuật toán của nó vận hành về mặt lớn đối với các ý nghĩa biên tập, gợi ý từ工程 và插值 đều xảy ra trên nó; U-Net cũng sẽ xây dựng toàn bộ ngân sách sử dụng cho không gian này.

两个推论:

1. **图生图（Img2img）**: hình ảnh编码为潜在表示,加入部分噪音,运行去噪器,再解码──编码近似可逆, do đó giữ lại cấu trúc hình ảnh, nội dung则按提示词变──
2. **图像修补（Inpainting）**: giống như hình ảnh, nhưng các thiết bị ồn chỉ cập nhật khu vực ẩn, khu vực không ẩn giữ mã hóa sau tiềm năng biểu tượng.

### U-Net 架构(Khảo trình U-Net)

SD U-Net là thứ 10 课 TinyUNet 的放大版,增加三项内容:

- Mỗi không gian đều có độ phân giải.**Transformer 模块**, bao gồm sự chú ý tự và hướng tới văn bản được nhúng vào.
- **时间嵌入（Time embedding）**: đối với âm thanh编码 sử dụng nhiều tầng cảm nhận máy ((MLP) ⋅
- 编码器 và giải mã器 giữa đối ứng phân giải**跳跃连接（Skip connections）**

SD 1.5  tổng tham số khoảng 8.6 tỷ, SDXL khoảng 26 tỷ, FLUX khoảng 120 tỷ.

### LoRA 微调(LoRA tinh chỉnh)

Stable Diffusion 完整微调需要 20 GB以上显存,更新 8.6亿参数。低秩适配(Low-Rank Adaptation,LoRA) 结基础模型,将小型低秩分解矩阵注入注意力层。SD LoRA 适配器通常为1050 MB,在单张消费级 GPU 上练1060分钟,推理时作为直接插入的修改加载。

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

Hầu hết các cộng đồng đều thông qua LoRA, CIVITAI và Hugging Face quản lý hàng triệu người.

### 常见调度器(Các lập trình viên bạn sẽ thấy)

- **DDIM**: xác định性, khoảng 50 bước, đơn giản
- **Euler 祖先采样（Euler ancestral）**:随机,3050 步,样本略具更多变化──
- **DPM-Solver++ 2M Karras**: xác định性,2030 步,生产默认选择──
- **LCM / TCD / Turbo**: sự phù hợp mô hình với biến thể, hy sinh phần chất lượng thay đổi 14 步采样

Trong `diffusers`Trung chuyển điều chỉnh chỉ cần một dòng, đôi khi không cần phải tập luyện để giải quyết các vấn đề mẫu.

```figure
cv3-latent-compression
```

## 动手实现(Construit It)

本课端到端使用 `diffusers`, thay vì xây dựng lại từ zero Stable Diffusion, cần xây dựng lại VAE, văn bản lập trình, U-Net và điều chỉnh máy có từng lớp học chuyên môn, đây là mục tiêu là học tập sử dụng sản xuất API.

### 第 1 步:文生图(Bước 1: Text-to-image)

```python
import torch
from diffusers import StableDiffusionPipeline

pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

image = pipe(
    prompt="a dog riding a skateboard in tokyo, studio ghibli style",
    guidance_scale=7.5,
    num_inference_steps=25,
    generator=torch.Generator("cuda").manual_seed(42),
).images[0]
image.save("dog.png")
```

`float16`sẽ giảm đáng kể, không có tổn thất chất lượng.`num_inference_steps=25`, phù hợp với DDIM `num_inference_steps=50`

### 第 2 步:更换调度器(Bước 2: Thay đổi lập trình viên)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器 trạng thái với U-Net 权重解, có thể sử dụng DDPM 训练, sử dụng lại bất kỳ调度器采样。

### 第 3 步:图生图(Bước 3: Hình ảnh-đến hình ảnh)

```python
from diffusers import StableDiffusionImg2ImgPipeline
from PIL import Image

img2img = StableDiffusionImg2ImgPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

init_image = Image.open("dog.png").convert("RGB").resize((512, 512))
out = img2img(
    prompt="a dog riding a skateboard, oil painting",
    image=init_image,
    strength=0.6,
    guidance_scale=7.5,
).images[0]
```

`strength`biểu hiện để âm thanh trước gia nhập bao nhiêu tiếng ồn,0.0 không thay đổi,1.0 hoàn toàn tái tạo.

### 第 4 步:图像修补(Bước 4: Đơn)

```python
from diffusers import StableDiffusionInpaintPipeline

inpaint = StableDiffusionInpaintPipeline.from_pretrained(
    "runwayml/stable-diffusion-inpainting",
    torch_dtype=torch.float16,
).to("cuda")

image = Image.open("dog.png").convert("RGB").resize((512, 512))
mask = Image.open("dog_mask.png").convert("L").resize((512, 512))

out = inpaint(
    prompt="a cat",
    image=image,
    mask_image=mask,
    guidance_scale=7.5,
).images[0]
```

掩码白色像素是需要重新生成的区域,黑色像素保留──

### 第 5 步:加载 LoRA(Bước 5: LoRA tải)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`(c) để sử dụng kiểu này:`lora_scale`控制强度:0.0 表示无效,1.0 表示完整效果──`fuse_lora`会就地将适配器并进权重以提高速度, nhưng sau đó không thể chuyển đổi trực tiếp适配器.`pipe.unfuse_lora()`

### 第 6 步:LoRA 训练概要(Bước 6: LoRA đào tạo, phác thảo)

Thực sự LoRA  luyện tập nằm `peft`Hoặc`diffusers.training`, tổng thể như sau:

```python
# Pseudocode
for step, batch in enumerate(dataloader):
    images, prompts = batch
    latents = vae.encode(images).latent_dist.sample() * 0.18215

    t = torch.randint(0, num_train_timesteps, (batch_size,))
    noise = torch.randn_like(latents)
    noisy_latents = scheduler.add_noise(latents, noise, t)

    text_emb = text_encoder(tokenizer(prompts))

    pred_noise = unet(noisy_latents, t, text_emb)  # LoRA weights injected here

    loss = F.mse_loss(pred_noise, noise)
    loss.backward()
    optimizer.step()
```

只有LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradient checkpointing) 时,8 GB 显存即可容纳──

## 实际应用( Sử dụng nó)

生产中实际需要作出的选择:

- **模型家族**SD 1.5 适合开源社区微调,SDXL 适合更高保真度,SD3 / FLUX 适合最佳水平及严格许可要求.
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, độ chậm yêu cầu thấp hơn 1 giây với LCM-LoRA。
- **精度**0480/4090 dùng`float16`,A100 及更新硬件用 `bfloat16`, hiển thị tồn tại紧张时通过`bitsandbytes`Sử dụng `int8`
- **条件控制**: văn bản thuần túy có thể sử dụng, kiểm soát mạnh hơn để tăng ControlNet trên dòng chảy cơ bản, sử dụng Canny 边缘、深度或姿态。

 khối lượng sản xuất các công cụ cộng đồng là `AUTO1111`- `ComfyUI`; sản xuất API `diffusers`加 `accelerate`, hoặc cộng tác với TensorRT 编译的`optimum-nvidia`

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-sd-pipeline-planner.md`Theo dự án dự kiến, mục tiêu và giấy phép, chọn SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`: For self-defined data set edit complete LoRA  training config, containing image description、秩、批次大小和学习率的技能──

## 练习(Các bài tập)

1. **（简单）**用 `[1, 3, 5, 7.5, 10, 15]`Trung `guidance_scale`生成同一提示词,描述图像变化―― từ cái gì dẫn giá trị bắt đầu xuất hiện giả ảnh?
2. **（中等）**取任意真实照片, trong `StableDiffusionImg2ImgPipeline`Trung `strength`分别设为`[0.2, 0.4, 0.6, 0.8, 1.0]`◊ Nguyên nhân nào có thể giữ lại cấu trúc khi thay đổi phong cách? Tại sao 1.0 hoàn toàn bỏ qua nhập?
3. **（困难）**Sử dụng 1020 张 hình ảnh đào tạo LoRA của cùng đối tượng, ví dụ như vật 、 biểu tượng hoặc vai trò, và tạo ra cảnh mới của đối tượng đó.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 潜在扩散（Latent diffusion） | “在潜在表示中扩散” | 在 VAE 潜在空间 4x64x64 而非像素空间 3x512x512 运行完整 DDPM，节省 48 倍计算 |
| VAE 缩放因子（VAE scale factor） | “0.18215” | 将 VAE 原始潜在表示缩放到近似单位方差的常数，每条 SD 流水线都硬编码它 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 混合条件与无条件噪声预测，是影响最大的单项推理调节参数 |
| 调度器（Scheduler） | “采样器” | 将噪声与模型预测变为去噪潜在轨迹的算法 |
| 低秩适配（LoRA） | “低秩适配器” | 在不改基础权重的前提下微调注意力层的小型低秩分解矩阵 |
| 交叉注意力（Cross-attention） | “文本图像注意力” | 从潜在词元到文本词元的注意力，在 U-Net 每层级注入提示词信息 |
| ControlNet | “结构条件” | 单独训练的适配器，通过额外输入如 Canny、深度、姿态、分割引导 SD |
| DPM-Solver++ | “默认调度器” | 二阶确定性常微分方程求解器，2026 年低步数 20–30 步下质量最佳 |

## 延伸阅读(Vì tiếp tục đọc)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752): Thảo luận về sự phân tán ổn định, bao gồm các thí nghiệm tiêu hóa thiết kế khác nhau
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)LoRA được sử dụng trong quá trình xử lý ngôn ngữ tự nhiên, hầu như không cần phải sửa đổi khi chuyển sang SD
- [diffusers 文档](https://huggingface.co/docs/diffusers): Various SD / SDXL / SD3 / FLUX 流水线的参考
