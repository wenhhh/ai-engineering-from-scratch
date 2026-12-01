# 扩散模型:从零实现 DDPM(نموذجات الانتشار  DDPM من الصفر)

> وقد قدم هوين آبيل (2020) خطة لا يمكن التخلي عنها في مجال كامل: باستخدام 1000 خطوة صغيرة لزيادة الضوضاء وتدمير البيانات، تدريب شبكة عصبية للتنبؤ بالضوضاء، وإعادة في عملية التفكير في عملية التحول العكسي.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## مشكلة (المشكلة)

أنت بحاجة$p_{\text{data}}(x)$إنتاج ضد شبكة ((GAN) 极小极大博经常发散,变分自编码器(VAE) 高斯解码器产生模糊样本。你真正需要的训练目标应:(a) 是单一稳定损失(无点,无极小极大博);(b) 是$\log p(x)$                                                                                                                                                                                                                                                              

سوهل-ديكسشتاين وغيرها ((2015) أعطى الإجابة النظرية: تحديد خطوة خطوة إضافة عالية للضوضاء سلسلة ماركوف ((Markov Chain))$q(x_t \mid x_{t-1})$, إعادة التدريب على التسلسل$p_\theta(x_{t-1} \mid x_t)$去噪──何、ain、Abbeel(2020)说明损失可简化为一行:预测噪声,并理了数学推导──2020年它还只是新奇方法;2021年产生最先进样本;2022年成为稳定的扩散;2026年则已成为底层基础──

## مفهوم (المفهوم)

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**分 $T$个小步添加高的噪音. تعبيرها المُغلق، أي سببها المُحَاكِمَة على النحو الرياضي، في الخطوات المتراكمة لا تزال منتشرةً عالية:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

بينها، على$\beta_t$调度有 $\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$‬ ‫جعلي$\beta_t$في$T=1000$步中 من 1e-4 线性 ارتفاع إلى 0.02$x_T$على نحو ما$\mathcal{N}(0, I)$.

**反向过程（Reverse Process）$p_\theta$。**تعلم التنبؤات المتزايدة من الضجيج$\epsilon_\theta(x_t, t)$-أعطينا$x_t$, حسب التأثير:

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

من بينهم$\sigma_t$لأجل$\sqrt{\beta_t}$أو تعلم الاختلافات التي تُكتسبها.$q(x_{t-1} \mid x_t, x_0)$解出 $x_{t-1}$,再将$x_0$بدلاً من ذلك، فإنّه من الضجيج.

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

من البيانات$x_0$,随机选择$t$, مثل$\epsilon \sim \mathcal{N}(0, I)$، مع التعبير المغلق مرة واحدة حساب مع الضجيج$x_t$ثم عد إلى الضجيج.

**采样（Sampling）。**من$x_T \sim \mathcal{N}(0, I)$开始,按 $t = T$إلى 1 代反向步,即完成.

## لماذا يعمل)

ثلاثى直觉:

1. **去噪容易，生成困难。**في$t=T$عندما تكون البيانات ضجة فهي مشكلة بسيطة، والشبكة هي مشكلة بسيطة.$t=0$时网络只需要清理少量像素──中$t$مشكلة صعبة، ولكن جميع مستويات الضجيج الكبيرة تتجاوز نفس الوزن.

2. **变相的分数匹配（Score Matching）。**(فنسنت) ((2011) دليل، التنبؤات الضجيج = التقديرات$\nabla_x \log q(x_t \mid x_0)$،即*分数(Score) *。反向随机微分方程(Stochastic Differential Equation,SDE) يستخدمها على طول درجة الدرجة الكثافة ، لتشكيل منطقة ذات احتمالية عالية

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界 كل خطوة زمنية لديها KL 项. بعد اعتماد DDPM 参数化، هذه النقاط تبسيط لتقديم عدد محدد من ضجيج التنبؤ MSE؛

```figure
diffusion-denoise
```

## 动手实现(بنيها)

`code/main.py` تحقيق 1维 DDPM‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬$(x_t, t)$وخرجت الآلات التعرفية المتعددة الطبقات الصغيرة للتنبؤ بالضوضاء.

### 第 1 步:正向调度的闭式形式(خطوة 1: الجدول الزمني المضي قدما (شكل مغلق))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### ثانياً: مرة واحدة`x_t`(خطوة 2: عينة x_t في إطلاق واحد)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第3 步:一次训练步骤(خطوة 3: خطوة تدريبية واحدة)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### 第4 步:反向采样(خطوة 4: أخذ العينات العكسية)

```python
def sample(model, alpha_bars, T, rng):
    x = rng.gauss(0, 1)
    for t in range(T - 1, -1, -1):
        eps_hat = model_forward(model, x, t)
        beta_t = 1 - alphas[t]
        x = (x - beta_t / math.sqrt(1 - alpha_bars[t]) * eps_hat) / math.sqrt(alphas[t])
        if t > 0:
            x += math.sqrt(beta_t) * rng.gauss(0, 1)
    return x
```

على 40 مرحلة زمنية ∙ 24 وحدة MLP المشكلة الاولى، حوالي 200 دورة تدريبية ∙

## 时间条件(تعيين الوقت)

网络需要知道正在对什么时间步步去噪音.

- **正弦嵌入（Sinusoidal Embedding）。**类似 محول 位置编码──$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$◊ عبر MLP 后广播进网络‬
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**سيتم وضع كل قطعة في الصورة لتنسيق / تحويل المقطع

玩具代码使用正弦嵌入再拼接──生产 U-Net 使用 FiLM──

## عادةً ما تكون في حيل

- **调度影响很大。**线性 $\beta$هو DDPM 默认值,但余弦调度(نيكل و درياول,2021) في نفس الحساب الكمية تحت FID 更好──质量停滞时切换调度──
- **时间步嵌入容易出问题。**سوف أبدأ$t$作为浮点数输入在一维玩具中可行,图像中不行;始终使用恰当嵌入──
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**في الحيّة (تـ)$\epsilon$           $v = \alpha \cdot \epsilon - \sigma \cdot x$(أفضل استقرار) ؛SDXL、SD3、Flux 都使用它──
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件 $\epsilon$، ثم على$\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合،$w \approx 3\text{-}7$△见第 08 课──
- **1000 步太多。**生产使用去噪散隐式模型 ((إدانة النموذج الضمني للتنشر،DDIM؛20 إلى 50 步)、DPM-Solver ((10 إلى 20 步) أو蒸(1 إلى 4 步)。见第 12 课──

## 实际应用(استعمل ذلك)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(Flow Matching،第 13 课) هو منافس من 2024 إلى 2026 سنوات، في نفس الجودة عادة ما يفترض أسرع──

## 交付成果(شحن ذلك)

保存 `outputs/skill-diffusion-trainer.md` مهارات الاستخدام المعلومات وميزانية الحساب،输出:调度(线性/余弦/sigmoid) 预测目标(ε/v/x) 步数、引导尺度、采样器类别和评估方案──

## 练习(تمارين)

1. **简单。**ستعمل`code/main.py`ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت ت
2. **中等。**من ε 预测改成 v 预测,重新推导反向步骤,比较最终样本质量──
3. **困难。**加入 CFG──以类别标签 $c \in \lbrace 0, 1 \rbrace$في حالة التدريب، على نحو 10% احتمالية إلقاء العلامات،$\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$ قياس$w = 0, 1, 3, 7$时条件模式命中率──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 正向过程（Forward Process） | “加噪” | 破坏数据的固定马尔可夫链 $q(x_t \mid x_{t-1})$。 |
| 反向过程（Reverse Process） | “去噪” | 重建数据的学习链 $p_\theta(x_{t-1} \mid x_t)$。 |
| β 调度（β Schedule） | “噪声阶梯” | 每步方差，可以是线性、余弦或 sigmoid。 |
| α̅ | “Alpha bar” | 累积乘积 $\prod (1 - \beta)$；给出从 $x_0$ 得到 $x_t$ 的闭式形式。 |
| 简单损失（Simple Loss） | “噪声上的 MSE” | $\lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$；所有变分推导最终归于此。 |
| ε 预测（ε-prediction） | “预测噪声” | 输出所加噪声，标准 DDPM 做法。 |
| v 预测（V-prediction） | “预测速度” | 输出 $\alpha \cdot \epsilon - \sigma \cdot x$，跨 t 的条件性质更好。 |
| 去噪扩散概率模型（Denoising Diffusion Probabilistic Model，DDPM） | “那篇论文” | Ho 等，2020；线性 β、1000 步、U-Net。 |
| DDIM | “确定性采样器” | 非马尔可夫采样器，20 至 50 步，训练目标相同。 |
| 无分类器引导（Classifier-Free Guidance） | “CFG” | 混合条件和无条件噪声预测，强化条件控制。 |

## النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج: النتائج:

المقالة التالية: "الإنتاج لا يفعل ذلك".

1. **更快采样器，同一模型。**DDIM(20 إلى 50 步)、DPM-Solver++(10 إلى 20)、UniPC(8 إلى 16)。 مباشرة بديل ضد التحول،不动训练好 $\epsilon_\theta$权重──延迟降低 20 至 50 倍──
2. **蒸馏（Distillation）。**訓練學生用更少步数匹配教师:渐进蒸(تقدمي التقطير؛2 → 1)、一致性模型(موديلات التوافق؛ أي步数 → 1 إلى 4)、LCM、SDXL-Turbo、SD3-Turbo──再降低 5 إلى 10 倍延迟,但需要重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`、تنسورRT-LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     `xformers`/SDPA 注意力、bf16 权重──每步延迟约降低 2 倍,可与 (1)、(2) 叠加──

المناقشة الميزانية من منتجات الإنتاج والانشطة الموسيقية`num_steps × step_cost + VAE_decode`,吞吐量为`batch_size × (num_steps × step_cost)^-1` أول كلمة في الوقت الحالي (TIME TO FIRST TEKEN,TTFT) 很小(一步); يساوي كل وقت للإنتاج (TIME per Output Token,TPOT)  حجم الوقت هو الوقت الكامل للرد، لأن الصورة التي يراها المستخدم يولدها هي مرة واحدة كلها تظهر──

## 延伸阅读(تعالي القراءة)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585):超前的扩散论文──
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239):DDPM
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502):DDIM،更少步数──
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672):余弦调度、可学习方差──
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233):分类器引导。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)(CFG)
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364):统一符号,最清晰的方案──
