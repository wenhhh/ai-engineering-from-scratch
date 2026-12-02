# Kontrol Net ̊LoRA ̊条件控制(ControlNet, LoRA & Kondisyonlama)

> Kontrol Net, sadece metin üzerine, kontrol sinyalleri zorluyor. Kontrol Net, size derinlik çizimleri, pozisyona yapılmış yapı, çizim veya kenar çizimleri kullanarak yayılma modelini geliştirmenizi sağlar. LoRA, size sadece 10 milyon parametreyi eğitmenizi sağlar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题(Problem)

穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿红 穿 穿红 穿红 穿红 穿 穿红                                                                                              

Bu nedenle, bu sistemin en iyi şekilde kullanılması için, bu sistemin kontrol netini oluşturmak için, 2.6.B  параметрli SDXL kemiklerini oluşturmak ve bu sistemin diğer özelliklerini de geliştirmek için, bu sistemin kontrol netini oluşturmak için kullanılır.

Yeni bir model öğretmek istiyorsun, tüm modelleri eğitmek istemiyorsun, bu yüzden bu düşük sıralama adaptasyonudur.

ControlNet + LoRA + 文本,就是 2026 yıl pratikçilerin araç kutusu. Çoğu üretim görüntü akım su hattı SDXL / SD3/Flux 基 modelleri üzerinde 2 ila 5 个 LoRA、1 ila 3 个 ControlNet 和一个 IP-Adapter △

## 概念(Konsep)

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### ControlNet(Zhang等,2023)(ControlNet (Zhang et al., 2023))

取预训练 SD,*克隆* U-Net'in kodlayıcı yarı bölümü,结原网络──训练克隆网络接收额外条件输入(边缘、深度、姿态)──通过*零卷积(Zero Convolution) *跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量)。

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化, ControlNet'in, 恒等作用den başlaması, 訓練前も原モデルを破壊する──標準拡大損失, 図 1M 组 (提示词、条件、画像) 三元组上訓練──

Çeşitli ControlNet biçimleri küçük bir yanlışıyla teslimatlı

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### LoRA(Hu 等,2021)(LoRA (Hu et al., 2021))

Modeldeki herhangi bir ırk seviyesine$W \in \mathbb{R}^{d \times d}$, 结 $W$İşlemleri:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

İçlerinden $r \ll d$ dikkat genellikle sırada 4 ila 16, ağırlık küçük sırada 64 ila 128  yenileme parametreler sayısı $2 \cdot d \cdot r$- Hayır .$d^2$✿SDXL dikkat ✿$d=640$- Evet.$r=16$, her adaptör 410k yerine 20k 参数, 20 defa daha az.

推理时可以缩放LORA:$W' = W + \alpha \cdot B A$- Evet.$\alpha = 0.5\text{-}1.5$很常见──多种LORAs可相加叠, ancak yine de birbirleriyle bağlantılı olmayacaklarına dikkat etmelisiniz──

### IP-Adapter ((Ye等,2023) ((IP-Adapter (Ye et al., 2023))

Bir biçimli adapteci, bir biçimli adapteci kullanır. Bir biçimli adapteci kullanır.

## 组合矩阵(Komposibilite matrisi)

| 工具 | 控制内容 | 大小 | 使用时机 |
|------|------------------|------|-------------|
| ControlNet | 空间结构（姿态、深度、边缘） | 70-360MB | 精确布局、构图 |
| LoRA | 风格、主体、概念 | 20-200MB | 个性化、风格 |
| IP-Adapter | 参考图像中的风格或主体 | 20MB | 文本无法描述外观 |
| 文本反演（Textual Inversion） | 将单个概念表示为新词元 | 10KB | 旧方案，大多已被 LoRA 替代 |
| DreamBooth | 针对主体全量微调 | 2-5GB | 强身份保持、高计算预算 |
| T2I-Adapter | 更轻的 ControlNet 替代方案 | 70MB | 边缘设备、推理预算受限 |

ControlNet 约等于空间控制,LoRA 约等于语义控制──两者一起使用──

```figure
v4-controlnet-zero
```

## 动手实现(Build It)

`code/main.py`Bir boyutta iki mekanizma vardır:

1. **LoRA。**结预训线性层 $W$❖ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯$BA$,使 $W + BA$匹配目标线性层――展示 $r = 1$足以完美学习秩为 1 的修正──

2. **轻量 ControlNet。**Bir 结基模型预测器, 额外信号的读取额外信号的侧支网络──侧支输出由初始化为零的可学习标量门控──本例的零卷积版本)──训练并观察门值逐渐增加──

### 第 1 步:LoRA 数学(Adım 1: LoRA matematik)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### 第 2 步:零初始化侧支网络(Adım 2: sıfır-init yan ağ)

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

İlk adım, çıkış ve temel model tamamen aynıdır.`gate`, felaketli hareketler olmayacak.

## 常见陷(Şeytanlar)

- **LoRA 缩放过大。** $\alpha = 2$Ya da$\alpha = 3$Bu, normalde daha fazla gelişmiş bir etki oluşturur, ancak aşırı bir biçimlendirme veya zararlı bir çıkış meydana gelir.$\alpha \le 1.5$- Evet.
- **ControlNet 权重冲突。**姿态 ControlNet 和深度 ControlNet tüm ağırlık 1.0 ile kullanılır, genellikle aşırı kontrol edilir.
- **LoRA 用错基模型。**SDXL LoRA, SD 1.5'e yükseltilmiştir.
- **文本反演漂移。**Bir kontrol noktasının eğitimi kelimelerinin diğer kontrol noktasına değiştirilmesi ciddi bir şekilde taşınır.
- **LoRA 权重合并与存储。**LoRA'yı 基 model ağırlığı hızlandırmak için                                                                                                                                                                                                                                                        $\alpha$Bu iki versiyonu koruyor.

## 实际应用(Use It)

| 目标 | 2026 年流水线 |
|------|---------------|
| 复现品牌美术风格 | 约 30 张精选图像上训练秩 32 的 LoRA |
| 将我的脸放入生成图像 | DreamBooth 或 LoRA + IP-Adapter-FaceID |
| 指定姿态与提示词 | ControlNet-Openpose + SDXL + 文本 |
| 感知深度的构图 | ControlNet-Depth + SD3 |
| 参考图与提示词 | IP-Adapter + 文本 |
| 精确布局 | ControlNet-Scribble 或 ControlNet-Canny |
| 替换背景 | ControlNet-Seg + 局部重绘（Inpainting，第 09 课） |
| 快速单步风格 | SDXL-Turbo 上的 LCM-LoRA |

## 交付成果(Gemiş Yap)

保存 `outputs/skill-sd-toolkit-composer.md` beceriler alım görevleri:  input material:提示词、可选参考图、可选姿态、可选深度、可选涂), output tool组合、权重,以及可复现的种子方案──

## 练习(Eğitimler)

1. **简单。**- Evet .`code/main.py`LRA 秩 中将`r`1 变 4 〜 hangi sıralama 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
2. **中等。** İki hedef değişikliği için ayrı ayrı eğitim LoRA, birlikte yüklenmek ve göstermek                                                                                                                                                                                                                                                                                                                                  
3. **困难。**Uzd difüserler 叠加 SDXL-base + Canny-ControlNet(权重 0.8) + 风格 LoRA($\alpha$0.8) + IP-Adapter(权重 0.6);;改变组合权重,测量弗雷歇起始距离(FID)与提示词遵循的权衡──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ControlNet | “空间控制” | 克隆编码器与零卷积跳跃连接，读取条件图像。 |
| 零卷积（Zero Convolution） | “从恒等开始” | 初始化为零的 1×1 卷积；ControlNet 起初无操作。 |
| LoRA | “低秩适配器” | $W + BA$，$r \ll d$；比全量微调少 100 倍参数。 |
| 秩 r（rank r） | “调节参数” | LoRA 压缩程度，通常 4 至 16，重度个性化为 64 以上。 |
| $\alpha$ | “LoRA 强度” | 运行时缩放 LoRA 增量。 |
| IP-Adapter | “参考图像” | 通过 CLIP 图像词元实现的小型图像条件适配器。 |
| DreamBooth | “完整主体微调” | 用主体约 30 张图像训练整个模型。 |
| 文本反演（Textual Inversion） | “新词元” | 只学习新词嵌入；旧方法，大多已被替代。 |

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(İstimate notu: LoRA swaps, ControlNet laneleri, çoklu kiracı hizmetleri)

Gerçekçi bir yazılım olarak hizmet,SaaS) aynı kontrol noktasında yüzlerce LoRA ve on sonraki Kontrol Net'i sunacak.

- **热切换 LoRA，不合并。**- Ben de .$W' = W + \alpha \cdot B \cdot A$Bu, her adım için %3 ile %5 arasında bir değer oluşturur.$\alpha$和基模型──将 LoRA 作为 秩 r 增量热驻留显存;diffuser 提供 `pipe.load_lora_weights()`+ `pipe.set_adapters([...], adapter_weights=[...])`,逐请求激活──切换成本是 `2 · d · r · num_layers`Bir saniye kadar süren bir yük.
- **ControlNet 是第二条注意力通路。**Klon kodlayıcı ve temel model paralel çalışmalar. İki ağırlık 1.0'ın Kontrol ağıdır. Bu, bir adım için iki kez daha fazla bir yolla yayılmasını, bir seferde birleştirilmesini değil, yayılmasını ifade eder.
- **LoRA 也量化。**基模型量化后(见第 07 课,8GB 上的流),LoRA 增量也能良好量化为 8位或 4位──量化低秩适配(Quantized LoRA,QLoRA)式加载允许在 4位 流基模型上叠加 5至10 洛拉,未爆内存──

Flux Özel örnek:Niels'in Flux-on-8GB  Notlar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `weight_name="pytorch_lora_weights.safetensors"`叠加风格 LoRA(`pipe.load_lora_weights("user/style-lora")`) hala kullanılabilir. 2026 yılında çoğu SaaS kurumu tarafından sağlanan bir programdır.

## 延伸阅读(Daha Fazla Okumak)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)Kontrol Net.
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685)LoRA, ilk olarak LLM için kullanılır, sonra yayılmaya aktarılır.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721):IP-Adapter
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453)Kontrol Net'in alternatif sistemi:
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)- Hayal sandalyesi.
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet)Reference: Su Hızları
