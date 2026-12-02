# 潜空间扩散与稳定扩散(Latent Diffusion & Stable Diffusion)

> Trong 512×512 hình ảnh làm hình ảnh không gian mở rộng, tính toán phí như thảm họa. Rombach v.v.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 02（VAE），阶段 8 · 06（DDPM），阶段 7 · 09（视觉 Transformer）
**Time:** ~75 分钟

## 问题(Vấn đề)

5122 像素空间扩散 nghĩa là U-Net  xử lý hình dạng`[B, 3, 512, 512]`Trong khi đó, các trang web có thể được sử dụng để tạo ra các hình ảnh có thể được xem như là hình ảnh của một người.

Nhiều điểm trên mạng đều được chuyển giao qua mạng, những cấu trúc cao tần có thể được làm bởi các biến đổi tự lập trình lập trình.

Đó là phương pháp truyền tải ổn định. SD 1.x/2.x sử dụng 860M U-Net  xử lý.`64×64×4`潜变量,SDXL dùng 2.6B U-Net  xử lý `128×128×4`,SD3 sẽ U-Net 换成带流匹配(Flow Matching) của Transformer (Diffusion Transformer,DiT) ――Flux.1-dev(Black Forest Labs,2024) cung cấp 12B DiT-MMDiT 参数── chúng đều hoạt động trên cùng hai giai đoạn cơ sở──

## 概念(The Concept)

![潜空间扩散：VAE 压缩与潜空间内的扩散](../assets/latent-diffusion.svg)

**两个阶段，分别训练。**

1. **阶段 1：VAE。**编码器 $E(x) \to z$, giải mã $D(z) \to x$△ mục tiêu nồng độ: mỗi không gian轴下采样 8 倍, tái điều chỉnh đường, làm cho biến động tiềm ẩn tổng kích thước khoảng 1/16 của số hình ảnh.$z$过高斯,因为无需从 $z$精确采样) ❖常加入对抗损失训练,使解码图像清晰──

2. **阶段 2：在 $z$ 上扩散。**sẽ$z = E(x_{\text{real}})$视为数据,训练 U-Net (hoặc DiT) đối với $z_t$                                                                                                                                                                                                                                                              $z_0$, tái định$x = D(z_0)$

**文本条件（Text Conditioning）。**额外两个组件──结文本编码器(SD 1.x dùng CLIP-L,SD 2/XL dùng CLIP-L+OpenCLIP-G,SD3 和 Flux dùng T5-XXL)──交叉注意力(Cross-attention) 注入:每个 U-Net 块接收`[Q = image features, K = V = text tokens]`并混合──词元(Token) là cách duy nhất để văn bản ảnh hưởng đến hình ảnh──

**损失函数与第 06 课完全相同。**Tương tự như vậy trong DDPM/流匹配均差 (MSE) trên tiếng ồn, chỉ thay đổi dữ liệu.

## 架构变体(Các biến thể kiến trúc)

| 模型 | 年份 | 骨干 | 潜变量形状 | 文本编码器 | 参数 |
|-------|------|----------|--------------|--------------|--------|
| SD 1.5 | 2022 | U-Net | 64×64×4 | CLIP-L（77 词元） | 860M |
| SD 2.1 | 2022 | U-Net | 64×64×4 | OpenCLIP-H | 865M |
| SDXL | 2023 | U-Net + 精修器（Refiner） | 128×128×4 | CLIP-L + OpenCLIP-G | 2.6B + 6.6B |
| SDXL-Turbo | 2023 | 蒸馏模型 | 128×128×4 | 同上 | 1 至 4 步采样 |
| SD3 | 2024 | 多模态 DiT（Multimodal DiT，MMDiT） | 128×128×16 | T5-XXL + CLIP-L + CLIP-G | 2B / 8B |
| Flux.1-dev | 2024 | MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B |
| Flux.1-schnell | 2024 | 蒸馏 MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B，1 至 4 步 |

趋势: dùng DiT  thay thế U-Net(在潜变量图块上运行Transformer), mở rộng văn本编码器(T5 在提示词遵循上优于CLIP),增加潜变量通道(4 → 16 为更多细节留出空间)

```figure
noise-schedule
```

## 动手实现(Construit It)

`code/main.py`Trong lớp 06  DDPM 上叠加玩具一维VAE( được sử dụng để trình bày bộ lập trình tập hợp tập hợp cố định 0.5 倍 và các bộ giải mã ngược hoạt động chính xác; thực tế VAE 会是卷积网络),并通过无分类器引导(Classifier-Free Guidance,CFG)加入类别条件.

### 第 1 步:编码器与解码器(Bước 1: mã hóa/bẻ decoder)

```python
def encode(x):    return x * 0.5          # toy "compression" to smaller scale
def decode(z):    return z * 2.0
```

Thực sự VAE có một tập luyện tốt về trọng lượng. Trong giáo dục, hình ảnh này đủ để giải thích sự lan rộng của nó.$z$上运行,无需关心原始数据空间──

### 第 2 步: trong`z`空间扩散(Bước 2: phân tán trong không gian z)

DDPM giống như thứ 06                                                                                                                                                                                                                                                            $z = E(x)$   $z_0$后,用 $D(z_0)$解码.

### 第 3 步:无分类器引导(Bước 3: hướng dẫn không có phân loại)

训练时以 10% 概率丢弃类别标签(换为空词元) ――推理时计算 $\epsilon_{\text{cond}}$Với$\epsilon_{\text{uncond}}$, rồi:

```python
eps_cfg = (1 + w) * eps_cond - w * eps_uncond
```

$w = 0$表示无引导(完整多样性),$w = 3$là giá trị cố định,$w = 7+$会和/过度化──

### 第 4 步:文本条件,概念而非代码(Bước 4: Điều kiện văn bản (định nghĩa, không phải mã))

U结文编码器的输出替换类别标签.

```python
h = h + CrossAttention(Q=h, K=text_embed, V=text_embed)
```

Đó là sự khác biệt duy nhất về chất lượng giữa mô hình phổ biến và phân bố ổn định.

## 常见陷(Thân thủng)

- **VAE 尺度不匹配。**SD 1.x VAE 编码后应用缩放常量(`scaling_factor ≈ 0.18215`                                                                                                                                                                                                                                                              
- **文本编码器静默出错。**SD3  cần ít nhất 128 词元 của T5-XXL, quay lại chỉ CLIP 会损失信息──必需检查 `use_t5=True`,否则提示词保真度骤降──
- **混用潜空间。**SDXL、SD3、Flux 使用不同 VAE。在SDXL 潜变量上训练的低秩适配(Low-Rank Adaptation,LoRA) không thể sử dụng SD3。Hugging Face diffusers 0.30+ 拒绝加载不匹配检查点。
- **CFG 太高。** `w > 10`产生过和、油图像,过拟提示词而牺牲多样性──最佳区间为`w = 3-7`
- **负向提示词泄漏。**空负向提示词变成空词元; có nội dung của负向提示词成为 $\epsilon_{\text{uncond}}$                                                                                                                                                                                                                                                              

## 实际应用( Sử dụng nó)

2026 年生产技术:

| 目标 | 推荐骨干 |
|--------|----------------------|
| 窄领域、成对数据、从零训练模型 | SDXL 微调（LoRA／全量），交付最快 |
| 开放领域文生图、开放权重 | Flux.1-dev（12B，Apache／非商业）或 SD3.5-Large |
| 最快推理、开放权重 | Flux.1-schnell（1 至 4 步，Apache）或 SDXL-Lightning |
| 最佳提示词遵循、托管 | GPT-Image／DALL-E 3（仍然）、Midjourney v7、Imagen 4 |
| 编辑工作流 | Flux.1-Kontext（2024 年 12 月），原生接收图像与文本 |
| 研究、基线 | SD 1.5，虽旧但研究充分 |

## 交付成果(Ship It)

保存 `outputs/skill-sd-prompter.md` kỹ năng nhận văn bản 提示词与目标风格,输出:模型与检查点、CFG 尺度、采样器、负向提示词、分辨率、可选 ControlNet/IP-Adapter组合,以及逐步质量检查清单──

## 练习(Các bài tập)

1. **简单。**使用引导 $w \in \lbrace 0, 1, 3, 7, 15 \rbrace$运行 `code/main.py`, theo các loại ghi chép mẫu giá trị trung bình.$w$Các loại trung bình trung bình chuyển từ và vượt qua trung bình dữ liệu thực?
2. **中等。**Chuyển đồ chơi 线性编码器 thành 带重建损失的 tanh-MLP 编码器和解码器―― tái tập luyện 扩散 扩散 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变量 变 变 变 变 变 变 变 变     变            变    变 变      变     变      变            变                                                                                                               
3. **困难。**用 diffuser 配置真实 稳定扩散 推理:加载 `sdxl-base`,CFG=7,运行 30 个 Euler 步并计时――再换成 `sdxl-turbo`,4 步、CFG=0── cùng một chủ đề、 chất lượng khác nhau, mô tả biến đổi及原因──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 第一阶段（First Stage） | “VAE” | 训练好的编码器与解码器，将 512² 压缩为 64²。 |
| 第二阶段（Second Stage） | “U-Net” | 潜空间上的扩散模型。 |
| CFG | “引导尺度” | $(1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$；调节条件强度。 |
| 空词元（Null Token） | “空提示词嵌入” | 用于 $\epsilon_{\text{uncond}}$ 的无条件嵌入。 |
| 交叉注意力（Cross-attention） | “文本进入的方式” | 每个 U-Net 块将文本词元作为 K 和 V 进行注意力计算。 |
| DiT | “扩散 Transformer” | 用潜变量图块上的 Transformer 替代 U-Net，扩展性更好。 |
| MMDiT | “多模态 DiT” | SD3 架构，文本与图像流通过联合注意力交互。 |
| VAE 缩放因子（VAE Scaling Factor） | “魔法数字” | 潜变量除以约 5.4，让扩散在单位方差空间运行。 |

## 生产说明: 在 8GB 消费级 GPU 上运行 Flux-12B(Lưu ý sản xuất: chạy Flux-12B trên một GPU tiêu dùng 8GB)

参考流体集成是我只有消费级GPU,能交付吗?的典型方案──技巧是将生产推理文献中的同一套调节方法应用到扩散 DiT:

1. **错峰加载（Staggered Loading）。**Flux có bốn không cần thiết đồng thời ở lại hiển thị lưu trữ của mạng: T5-XXL 文本编码器(fp32 约 10 GB) ∙CLIP-L(小) ∙12B MMDiT, cũng như VAE。先编码提示词,*删除*编码器,加载 DiT,去噪,*删除* DiT,重新加载 VAE 解码──消费级 8GB GPU 每次只能容纳一个阶段──
2. **通过 bitsandbytes 做 4 位量化（Quantization）。**T5 编码器和 DiT 都使用 `BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)` Nội dung giảm 8 lần; theo Aritra's基准测试 (được ghi trong bài viết),
3. **CPU 卸载（CPU Offload）。** `pipe.enable_model_cpu_offload()`随着前向传播自动在CPU与GPU之间交换模块──延迟增加10%至20%,但让流水线可运行──

内存计算: 量化 T5 为`10 GB T5 / 8 = 1.25 GB`, định lượng DiT vì`12 B params × 0.5 bytes = ~6 GB`,另加激活──用 stas00 的术语,这是张量并行(Tensor Parallelism,TP) =1 推理的极端形:无模型并行,量化至极致──生产会在 H100 上运行 TP=2 或 TP=4;单台开发笔记本则使用此方案──

## 延伸阅读(Vì tiếp tục đọc)

- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752): Sự pha trộn ổn định
- [Podell 等（2023）：SDXL：改进潜空间扩散模型以合成高分辨率图像（SDXL: Improving Latent Diffusion Models for High-Resolution Image Synthesis）](https://arxiv.org/abs/2307.01952):SDXL:
- [Peebles 与 Xie（2023）：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers，DiT）](https://arxiv.org/abs/2212.09748)Đồ:
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3、MMDiT。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)CFLG:
- [Labs（2024）：Flux.1，Black Forest Labs 公告（Black Forest Labs announcement）](https://blackforestlabs.ai/announcing-black-forest-labs/):Flux.1 系列。
- [Hugging Face Diffusers 文档](https://huggingface.co/docs/diffusers/index): trên tất cả các điểm kiểm tra để thực hiện.
