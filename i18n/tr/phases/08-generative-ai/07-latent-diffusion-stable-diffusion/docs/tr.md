# 潜空间扩散与稳定扩散(Latent Diffusion & Stable Diffusion)

> 512×512 ıfı üzerinde yapılmış resim alanı genişletilmesi, hesaplama kaybı gibi felaket. Rombach vb.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 02（VAE），阶段 8 · 06（DDPM），阶段 7 · 09（视觉 Transformer）
**Time:** ~75 分钟

## 问题(Problem)

5122 像素空间扩散 anlamı U-Net 处理形为 `[B, 3, 512, 512]`U-Net'in her bir örneklemesi 100 GFLOPS'e ihtiyaç duyar. 50 adım ise her bir görüntüde 5 TFLOPS'dir.

Çoğu yüklem noktası, tüm bu yüklem noktası, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem noktası ile bağlantılı olarak, tüm bu yüklem nokta, tüm bu yüklem nokta, her iki katı ile bağlantılı olarak, tüm bu yüklem nokta, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, aynı şekilde, kullanılabilir.

Bu, Stabil Diffusion 方案──SD 1.x/2.x 860M U-Net  işlemleri ile`64×64×4`潜变量,SDXL 2.6B U-Net 处理 `128×128×4`,SD3 U-Net'i 换成带流匹配 (Flow Matching) 扩散变压器 (Diffusion Transformer,DiT) ・Flux.1-dev (Black Forest Labs, 2024) 12B 参数 DiT-MMDiT── hepsi aynı iki aşamada çalışmaktadır.

## 概念(Konsep)

![潜空间扩散：VAE 压缩与潜空间内的扩散](../assets/latent-diffusion.svg)

**两个阶段，分别训练。**

1. **阶段 1：VAE。**编码器 $E(x) \to z$, çözücü $D(z) \to x$△ Sıkıştırma hedefi: Her uzay轴下采样 8 倍, yeniden düzenle yol, potansiyel değişimi toplam büyüklüğü yaklaşık olarak 1/16 için.$z$Çok yüksek, çünkü hiç bir şey gerekmiyor.$z$精确采样) ▽常加入对抗损失训练,使解码图像清晰──

2. **阶段 2：在 $z$ 上扩散。**- Ben de .$z = E(x_{\text{real}})$视为数据,训练 U-Net(或 DiT)对 $z_t$Bu da bir şey.$z_0$,再令 $x = D(z_0)$- Evet.

**文本条件（Text Conditioning）。**额外两个组件──结文本编码器(SD 1.x 用 CLIP-L,SD 2/XL 用 CLIP-L+OpenCLIP-G,SD3 和 流x 用 T5-XXL)──交叉注意力(Cross-attention) 注入:每个 U-Net 块接收 `[Q = image features, K = V = text tokens]`并混合──词元(Token) metin görüntüleri etkilemenin tek yoludır.

**损失函数与第 06 课完全相同。**Aynı şekilde, gürültü üzerindeki DDPM/流匹配均差 (MSE) de, yalnızca değişik veri alanı vardır.

## 架构变体(Arkitektür çeşitleri)

| 模型 | 年份 | 骨干 | 潜变量形状 | 文本编码器 | 参数 |
|-------|------|----------|--------------|--------------|--------|
| SD 1.5 | 2022 | U-Net | 64×64×4 | CLIP-L（77 词元） | 860M |
| SD 2.1 | 2022 | U-Net | 64×64×4 | OpenCLIP-H | 865M |
| SDXL | 2023 | U-Net + 精修器（Refiner） | 128×128×4 | CLIP-L + OpenCLIP-G | 2.6B + 6.6B |
| SDXL-Turbo | 2023 | 蒸馏模型 | 128×128×4 | 同上 | 1 至 4 步采样 |
| SD3 | 2024 | 多模态 DiT（Multimodal DiT，MMDiT） | 128×128×16 | T5-XXL + CLIP-L + CLIP-G | 2B / 8B |
| Flux.1-dev | 2024 | MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B |
| Flux.1-schnell | 2024 | 蒸馏 MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B，1 至 4 步 |

趋势: DiT 替换U-Net(在潜变量图块上运行Transformer),扩大文本编码器(T5 在提示词遵循上优于CLIP),增加潜变量通道(4 → 16 为更多细节留出空间)

```figure
noise-schedule
```

## 动手实现(Build It)

`code/main.py`DDPM'nin 6. sınıfında kullanılan sabit 0.5 kat genişletilmiş kodlayıcı ve onun tam tersine işletim çözücü; gerçek VAE 会是卷积网络), ve sınıflandırıcı-özgür rehberlik, CFG'den oluşan bir sınıf koşullarına katılır.

### 第 1 步:编码器与解码器(Adım 1: kodlayıcı/dekodör)

```python
def encode(x):    return x * 0.5          # toy "compression" to smaller scale
def decode(z):    return z * 2.0
```

Gerçekten de, eğitimde iyi bir güç var.$z$Ünlü bir iş, ilgilenmek gerekmiyor.

### İkinci adım:`z`空间扩散(Adım 2: z- uzaydaki yayılma)

6. Sınıf ile aynı DDPM.$z = E(x)$                                                                                                                                                                                                                                                              $z_0$后,用 $D(z_0)$Çözüm.

### 第 3 步:无分类器引导(Adım 3: sınıflandırıcıdan bağımsız rehberlik)

訓練時以 10% 概率丢弃类别标签(换为空词元) ⋅推理时计算 $\epsilon_{\text{cond}}$ile$\epsilon_{\text{uncond}}$Sonra:

```python
eps_cfg = (1 + w) * eps_cond - w * eps_uncond
```

$w = 0$Gösterme:$w = 3$- Evet, evet.$w = 7+$会和/过度化──

### 第 4 步:文本条件,概念而非代码(Adım 4: Metin koşullandırması (konsept, kod değil))

Metin kodlayıcılarının çıkışı değişimi sınıfı etiketleri.

```python
h = h + CrossAttention(Q=h, K=text_embed, V=text_embed)
```

Bu, kategorik koşullar yayılma modeli ile sabit yayılma arasındaki tek gerçek farkıdır.

## 常见陷(Şeytanlar)

- **VAE 尺度不匹配。**SD 1.x VAE 编码后应用缩放常量(`scaling_factor ≈ 0.18215`U-Net'in ciddi hataların farkında olması için U-Net'in kendiliğinden bir kontrol noktası oluşturmasını sağlayacağını unutmayın.
- **文本编码器静默出错。**SD3  minimum 128 词元 T5-XXL, geri dönüş sadece CLIP 会损失信息──必需检查 `use_t5=True`,否则提示词保真度骤降──
- **混用潜空间。**SDXL、SD3、Flux kullanımı farklı VAE。
- **CFG 太高。** `w > 10`产生过和、油图像,过拟提示词而牺牲多样性──最佳区间为 `w = 3-7`- Evet.
- **负向提示词泄漏。**空负向提示词成为空词元;有内容的负向提示词成为 $\epsilon_{\text{uncond}}$                                                                                                                                                                                                                                                              

## 实际应用(Use It)

2026 yıl üretim teknolojisi:

| 目标 | 推荐骨干 |
|--------|----------------------|
| 窄领域、成对数据、从零训练模型 | SDXL 微调（LoRA／全量），交付最快 |
| 开放领域文生图、开放权重 | Flux.1-dev（12B，Apache／非商业）或 SD3.5-Large |
| 最快推理、开放权重 | Flux.1-schnell（1 至 4 步，Apache）或 SDXL-Lightning |
| 最佳提示词遵循、托管 | GPT-Image／DALL-E 3（仍然）、Midjourney v7、Imagen 4 |
| 编辑工作流 | Flux.1-Kontext（2024 年 12 月），原生接收图像与文本 |
| 研究、基线 | SD 1.5，虽旧但研究充分 |

## 交付成果(Gemiş Yap)

保存 `outputs/skill-sd-prompter.md` beceriler:                                                                                                                                                                                                                                                                           

## 练习(Eğitimler)

1. **简单。**使用引导 $w \in \lbrace 0, 1, 3, 7, 15 \rbrace$运行  İşlem`code/main.py`, sınıf kayıtları örneği ortalama değerı.$w$Aşağı sınıf ortalama değer gerçek verilerin ortalama değerinden uzak ve üstündür?
2. **中等。**Oyuncak Linear Kodlayıcıları Yeniden Yapım Kayıpları ile Değiştirmek Tanh-MLP Kodlayıcıları ve Çözücüleri. Yeni potansiyel değişkenlikte yeniden eğitimi yayılmak.
3. **困难。**Utilisasyon Diffuser 配置真实  Stabil Diffusion 推理:加载 `sdxl-base`,CFG=7,运行 30 个 Euler 步并计时――再换成 `sdxl-turbo`,4 步、CFG=0── Aynı konu、 farklı kalite, değişim ve nedenlerin açıklaması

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

## 生产说明:在 8GB 消费级 GPU 上运行 Flux-12B(Prodüksiyon notu: 8GB tüketici GPU'da Flux-12B çalıştırmak)

参考Flux 集成 is 我只有消费级GPU,能交付吗?'ın tipik şablonı──技巧 is to produce the same set of three adjustment methods in the suggested literature applied to the spread of the word:

1. **错峰加载（Staggered Loading）。**Flux has four free simultaneously reside significant-preserve of network: T5-XXL 文本编码器(fp32 约 10 GB) ∙CLIP-L(小) ∙12B MMDiT,以及 VAE──先编码提示词,*删除*编码器,加载 DiT,去噪,*删除* DiT,再加载 VAE 解码──消费级 8GB GPU 每次只能容纳一个阶段──
2. **通过 bitsandbytes 做 4 位量化（Quantization）。**T5 编码器和 DiT 都使用 `BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)`⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒    ⇒ ⇒    ⇒ ⇒     ⇒ ⇒     ⇒    ⇒ ⇒                                                                                                                                                                                             
3. **CPU 卸载（CPU Offload）。** `pipe.enable_model_cpu_offload()`                                                                                                                                                                                                                                                              

内存计算: 量化 T5 为`10 GB T5 / 8 = 1.25 GB`, ölçmek için`12 B params × 0.5 bytes = ~6 GB`,另加激活──使用 stas00 的术语,这是张量并行(Tensor Parallelism,TP) =1 推理的极端形:无模型并行,量化到极致──生产会在 H100 上运行 TP=2 或 TP=4;单台开发笔记本则使用此方案──

## 延伸阅读(Daha Fazla Okumak)

- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752):Stabil Diffusion。
- [Podell 等（2023）：SDXL：改进潜空间扩散模型以合成高分辨率图像（SDXL: Improving Latent Diffusion Models for High-Resolution Image Synthesis）](https://arxiv.org/abs/2307.01952)- Evet.
- [Peebles 与 Xie（2023）：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers，DiT）](https://arxiv.org/abs/2212.09748)- Hayır.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3、MMDiT。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)- Evet.
- [Labs（2024）：Flux.1，Black Forest Labs 公告（Black Forest Labs announcement）](https://blackforestlabs.ai/announcing-black-forest-labs/):Flux.1 系列。
- [Hugging Face Diffusers 文档](https://huggingface.co/docs/diffusers/index)Bu konuda:
