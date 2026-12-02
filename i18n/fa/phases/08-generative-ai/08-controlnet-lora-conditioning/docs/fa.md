# کنترل شبکه ̊LoRA و شرایط کنترل ControlNet, LoRA & Conditioning)

>  فقط بر اساس متن، کنترل سیگنال بسیار دشوار است.‬ControlNet 让你克隆预训扩散模型,使用深度图,姿态骨架,涂或边缘图引导它.‬LoRA 让你只训练1000万参数,就能微调200亿参数的模型.‬‬دوستهم با هم از انتشار ثابت از بازی به تبدیل به 2026 ‬تصاویر流水线 در دسترس هر سازمان.‬

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题(مشکل)

穿红 زنان در خیابان های شلوغ 狗 چنین نکاتی، هیچ نمادی از اینکه سگ در * کجا* است، نمی گوید زن چیست؟

برای هر سیگنال (تصاویر) از مدل وضعیت جدید، قیمت بیش از حد بالا است. شما می خواهید 结 2.6B 参数 SDXL 骨干، اضافه کردن یک شبکه کوچک در قسمت های زیر از شرایط خواندن، اجازه دهید آن را به تقویت ویژگی های وسط骨干.

شما همچنین می خواهید که مدل را به مفهوم جدید آموزش دهید (( چهره تان٬ محصولات٬ سبک) ، و به طور کامل به مدل خود آموزش ندهید، و به طور کامل به مدل خود آموزش دهید که به اندازه ی 100 برابر باشد.

ControlNet + LoRA + 文本,就是 2026 سال تمرین کنندگان ابزارک. بیشتر تولید تصاویر流水线 در SDXL / SD3/Flux 基模型 روی هم 2 تا 5 个 LoRA、1 تا 3 个 ControlNet 和一个 IP-Adapter.

## مفهوم

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### ControlNet(Zhang 等,2023)(ControlNet (Zhang و همکارانش، 2023))

取预训 SD,*克隆* U-Net 编码器半部,结原网络──训练克隆网络接收额外条件输入(边缘、深度、姿态) ・・・通过*零卷积(零卷积) *跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量) ・・・

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化 به معنای ControlNet از恒等作用 آغاز، آموزش پیش از هم تخریب مدل اصلی نیست.

انواع کنترل شبکه از طریق مدل های کوچک:

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### LoRA(Hu 等,2021)(LoRA (Hu et al., 2021))

برای هر سطحی از مدل ها$W \in \mathbb{R}^{d \times d}$, 结 $W$并加入低排增量:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

در میان آنها$r \ll d$ توجه معمولا با رتبه 4 تا 16، وزن کم و مرتب با رتبه 64 تا 128$2 \cdot d \cdot r$، بجاي اين$d^2$✿SDXL توجه کنید$d=640$$r=16$، هر سازنده برای 20k 参数 به جای 410k، کمتر از 20 برابر است.

推理时 می توان LRA را کوچک کرد:$W' = W + \alpha \cdot B A$$\alpha = 0.5\text{-}1.5$ بسیار معمول است.  چندین LORA می توانند به هم اضافه شوند.

### آداپتور IP ((Ye 等,2023) ((آداپتور IP (Ye et al., 2023))

یک دستگاه کوچک برای دریافت تصاویر از خارج از متن استفاده می کند. برای تولید تصاویر از طریق یک کلیپ (Clip Image Coder) استفاده می شود.

## 组合矩阵 ((مدرسه ترکیب)

| 工具 | 控制内容 | 大小 | 使用时机 |
|------|------------------|------|-------------|
| ControlNet | 空间结构（姿态、深度、边缘） | 70-360MB | 精确布局、构图 |
| LoRA | 风格、主体、概念 | 20-200MB | 个性化、风格 |
| IP-Adapter | 参考图像中的风格或主体 | 20MB | 文本无法描述外观 |
| 文本反演（Textual Inversion） | 将单个概念表示为新词元 | 10KB | 旧方案，大多已被 LoRA 替代 |
| DreamBooth | 针对主体全量微调 | 2-5GB | 强身份保持、高计算预算 |
| T2I-Adapter | 更轻的 ControlNet 替代方案 | 70MB | 边缘设备、推理预算受限 |

ControlNet 约等于空间控制,LoRA 约等于语义控制.

```figure
v4-controlnet-zero
```

## 动手实现(بنیادش کنید)

`code/main.py`در یک طول دو دستگاه شبیه سازی:

1. **LoRA。**结预训线性层 $W$✿ آموزش پایین رتبه$BA$،使 $W + BA$匹配目标线性层―― نمایش$r = 1$足以完美学习秩为 1 的修正──

2. **轻量 ControlNet。**یک مدل اصلی پیش بینی کننده، به علاوه خواندن سیگنال اضافی بخش شبکه── بخش خروجی از ابتدا به طور صفر قابل یادگیری است.

### 第 1 步:LoRA 数学( مرحله 1: LoRA ریاضی)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### 第2 步:零初始化侧支网络( مرحله 2: شبکه جانبی صفر-init)

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

第0 步输出与基模型完全相同――早期训练缓慢更新 `gate`، نمیشه فاجعه ای پیش بیاد

## 常见陷(مصیبات)

- **LoRA 缩放过大。** $\alpha = 2$یا$\alpha = 3$این روش معمول است که به طور معمول، تولیدات بیش از حد خراب یا خراب می شود.$\alpha \le 1.5$
- **ControlNet 权重冲突。**姿态 ControlNet 和深度 ControlNet با وزن 1.0 استفاده می شود، معمولا کنترل بیش از حد می شود.
- **LoRA 用错基模型。**SDXL LoRA در SD 1.5 بالا به خاطر توجه و عدم مطابقت و بی ثباتی.
- **文本反演漂移。**در یک نقطه چک کردن کلمه ی آموزش به نقطه ی دیگری تغییر می کند.
- **LoRA 权重合并与存储。**می توان وزن مدل LoRA را به سرعت افزایش داد، اما در زمان کاهش وزن، از دست می دهد.$\alpha$قدرت: نگه داشتن دو نسخه

## 实际应用(استفاده کنید)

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

## 交付成果(باده اش)

保存 `outputs/skill-sd-toolkit-composer.md` مهارت های دریافتی (), input material:提示词,可选参考图,可选姿态,可选深度,可选涂), output tool kit,权重,以及可复现的种子方案

## تمرینات

1. **简单。**در`code/main.py`中将 لورا 秩 `r`از 1 تا 4... کدام رتبه می تواند به طور دقیق با هدف 2 مطابقت داشته باشد؟
2. **中等。**针对 دو هدف تغییر در آموزش LoRA، با هم بارگذاری و نشان دادن یکدیگر.
3. **困难。**استفاده از پخش کننده ها 叠加 SDXL-base + Canny-ControlNet(权重 0.8) + 风格 LoRA($\alpha$0.8) + IP-Adapter(权重 0.6) ――改变组合权重,测量弗雷歇起始距离(FID) 与提示词遵循的权衡──

## 关键术语(شهرهای کلیدی)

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

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(نوتی تولید: سوئیپ های LoRA، خطوط کنترلنت، خدمات چند مستاجر)

واقعاً برنامه نویسی به عنوان یک سرویس (SaaS) در همان نقطه چک ارائه می شود صدها LoRA و 10 ControlNet.

- **热切换 LoRA，不合并。**.$W' = W + \alpha \cdot B \cdot A$با مدل اصلی، می توان به هر مرحله 3 تا 5 درصد را به سرعت در نظر گرفت، اما ثابت شد.$\alpha$وکی مدل:                                                                                                                                                                                                                                                             `pipe.load_lora_weights()`+ `pipe.set_adapters([...], adapter_weights=[...])`, ,                                                                                                                                                                                                                                                              `2 · d · r · num_layers`个权重,MB 级,耗时不到一秒.
- **ControlNet 是第二条注意力通路。**克隆编码器与基模型并行运行――两个权重分别为1.0的ControlNet، بدین معناست که هر مرحله به دو بار به سمت جلو گسترش می یابد، نه یک بار به سمت هم گسترش می یابد――批量大小余量按平方下降――每活跃ControlNet 预算约1.5倍单步成本――
- **LoRA 也量化。**基模型量化后(见第07 课,8GB 上的流),LoRA 增量也能良好量化为8位或4位──量化低排适应(Quantized LoRA,QLoRA)式加载允许在4位 流 基模型上叠加5至10个LoRA,无爆内存──

فلکس خاص مثال: Niels's Flux-on-8GB  یادداشت                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `weight_name="pytorch_lora_weights.safetensors"`叠加风格 لورا`pipe.load_lora_weights("user/style-lora")`) هنوز هم قابل اجرا است. این یک برنامه برای تحویل بیشتر سازمان های SaaS در سال 2026 است.

## 延伸阅读( ادامه مطلب)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)کنترولنت
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685):LoRA، ابتدا برای LLM استفاده می شود، بعد به گسترش منتقل می شود.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721):آداپتور IP-
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453):Lehere ControlNet 替代方案
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)خوابگاه خواب
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet): راجع به جریان آب
