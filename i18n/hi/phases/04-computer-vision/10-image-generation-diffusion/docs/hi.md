# 图像生成:扩散模型(इमेज जनरेशन  विसारण मॉडल)

> 扩散模型学习去噪音――训练它从带噪图片中删除少量噪音,再反向重复一千次,就得到图像生成器――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, स्पष्टीकरण`q(x_t | x_0)`क्यों किसी भी तरह से नहीं
-  DDPM 风格训练目标, प्रति चरण जोड़ा गया शोर वापस लौटना, तथा शुद्ध शोर से प्रति चरण छवि के लिए नमूना मशीन वापस लौटना
-  समय के साथ निर्माण समय की स्थिति के साथ यू-नेट, पर्याप्त छोटे सीपीयू पर प्रशिक्षण करने के लिए, किसी भी समय कदम की आवाज का पूर्वानुमान कर सकते हैं
-  व्याख्या डीडीपीएम और डीडीआईएम  के बीच अंतर और अनुकूलन परिदृश्य, धारा 23                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

## 问题(प्रश्न)

GAN एक बार उत्पन्नः इनपुट शोर, आउटपुट छवि, केवल एक बार पूर्ववर्ती प्रसारण की आवश्यकता है। यह तेजी से, लेकिन कठिन प्रशिक्षण प्रदान करता है। प्रसारण मॉडल पीढ़ी उत्पन्न करता हैः शुद्ध शोर से शुरू होता है, छोटे चरणों से शोर तक, छवि धीरे-धीरे दिखाई देती है। यह धीमी गति से, लेकिन आसान प्रशिक्षण प्रदान करता है। पिछले पांच वर्षों में, आसान प्रशिक्षण का लाभ उठता हैः किसी भी छोटे समूह को विस्तार मॉडल का प्रशिक्षण करने में सक्षम होना चाहिए और एक उचित नमूना प्राप्त करना चाहिए, जबकि GAN प्रशिक्षण को कई वर्षों के असफलता से गुजरना चाहिए ताकि वह कौशल को प्राप्त कर सके।

स्थिरता के अलावा, विस्तारित युग संरचना ने आधुनिक छवि उत्पादन की विभिन्न क्षमताओं को भी संभव बनाया हैः पाठ की स्थिति, छवि सुधार, संपादन, अल्ट्रा-रिज़ॉल्यूशन और नियंत्रित शैली। नमूना चक्र प्रत्येक चरण में एक नया संयंत्र में डाला जा सकता है। इस हस्तक्षेप बिंदु से समझाया गया है कि क्यों स्थिर विसारण, छवि, डॉल-ई 3, मिडयात्रा, और विभिन्न नियंत्रित छवि मॉडल जो आप उपयोग करेंगे, सभी विस्तार पर आधारित हैं।

इस वर्ग में न्यूनतम शोर का प्रसार होने की संभावना मॉडल का निर्माण किया गया है।

## 概念(कन्सेप्ट)

### 前向过程 (पूर्ववर्ती प्रक्रिया)

取图像 `x_0`, कम मात्रा में उच्च शोर प्राप्त करने के लिए जोड़ें `x_1`, एक और एक मिल जाओ`x_2` निरंतर $T$步, जब तक `x_T` लगभग शुद्ध उच्च शोर से अलग नहीं हो सकता

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`                                                                                                                                                                                                                                                              $T=1000$步内 0.0001 线性 से बढ़कर 0.02  तक 步内 प्रत्येक कदम से थोड़ा छोटा संकेत, नई शोर में डालना 

### 闭式跳转 (बंद-रूप की छलांग)

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️`x_0`采样 `x_t`

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

यह विधि वास्तव में उपयोग के लिए व्यापक है।`t`, सीधे से`x_0`采样 `x_t`, प्रशिक्षण को पूरा करने के लिए एक कदम, बिना किसी आवश्यकता के पूरे मार्कोव श्रृंखला को तैयार करने के लिए।

### 反向过程 (परतवर्ती प्रक्रिया)

पूर्ववर्ती प्रक्रिया स्थिर, तंत्र नेटवर्क सीखने का विपरीत प्रक्रिया है।`p(x_{t-1} | x_t)`扩散模型不直接预测 `x_{t-1}`, और पूर्वानुमान$t$步加入的噪音 `epsilon`, फिर से गणित सूत्रों द्वारा यह निर्धारित किया गया है ।`x_{t-1}`

```mermaid
flowchart LR
    X0["x_0<br/>（干净图像）"] --> Q1["q(x_t|x_0)<br/>加噪"]
    Q1 --> XT["x_t<br/>（带噪）"]
    XT --> MODEL["model(x_t, t)"]
    MODEL --> EPS["预测的 epsilon"]
    EPS --> LOSS["与真实 epsilon<br/>计算 MSE"]

    XT -.->|采样| STEP["p(x_{t-1}|x_t)"]
    STEP -.-> XT1["x_{t-1}"]
    XT1 -.->|重复 1000 次| X0S["x_0（采样结果）"]

    style X0 fill:#dcfce7,stroke:#16a34a
    style MODEL fill:#fef3c7,stroke:#d97706
    style LOSS fill:#fecaca,stroke:#dc2626
    style X0S fill:#dbeafe,stroke:#2563eb
```

### 训练损失 (प्रशिक्षण हानि)

प्रत्येक प्रशिक्षण चरण:

1. 采样真实图像 `x_0`
2. से $[1, T]$均采样时间步 `t`
3. 采样噪音 `epsilon ~ N(0, I)`
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`
5. उपयोग नेटवर्क पूर्वानुमान `epsilon_theta(x_t, t)`
6.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `|| epsilon - epsilon_theta(x_t, t) ||^2`

 केवल यही है                                                                                                                                                                                                                                                             

### डीडीपीएम 采样器 (उत्पादक, डीडीपीएम)

生成时, से `x_T ~ N(0, I)`बाहर निकलना, आगे बढ़ने के लिए कदम से कदम।

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

关键在于: सामान्य परिस्थितियों में विपरीत दिशा में वितरण का कोई ज्ञात बंद रूप नहीं है, लेकिन इस विशिष्ट उच्च पूर्ववर्ती प्रक्रिया के लिए जटिल संख्याएं हैं जो बेयज़ के नियम से आती हैं।

### क्यों 1000 कदम है

पूर्ववर्ती शोर विनियमन प्रत्येक चरण में शामिल शोर को पर्याप्त रूप से कम करने के लिए, विपरीत चरणों को उच्च के करीब बनाने के लिए।$T=1000$配线性调度是DDPM 默认设置──

### डीडीआईएम:采样加速 20倍

训练相同,采样改变──去噪散隐式模型(Denoising Diffusion Implicit Model,DDIM;Song等,2020) ने निश्चितता के विपरीत प्रक्रिया को परिभाषित किया, बिना किसी भारी प्रशिक्षण के समय से आगे बढ़ने योग्य कदम──DDIM के 50 步采样接近DDPM के 1000 步质量── उत्पादन प्रणाली सभी DDIM या अधिक तेज़ चर का उपयोग करती है, जैसे कि डीपीएम-सोलवर、ईलर 祖先采样──

### 时间条件(समय की स्थिति)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音――现代扩散模型通过正弦时间嵌入注入 `t`, विचार और ट्रांसफार्मर  स्थान कोड समान, यू-नेट में जोड़ दिया प्रत्येक स्तर के विशेषता चित्र में

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 समय की शर्तें नहीं, नेटवर्क को छवि से ही शोर स्तर का अनुमान लगाना चाहिए, हालांकि संभव है, लेकिन नमूना दक्षता बहुत कम है

```figure
cv-diffusion-image
```

## 动手实现(यह निर्माण)

### 第 1 步:噪声调度(चरण 1: शोर अनुसूची)

```python
import torch

def linear_beta_schedule(T=1000, beta_start=1e-4, beta_end=2e-2):
    return torch.linspace(beta_start, beta_end, T)


def precompute_schedule(betas):
    alphas = 1.0 - betas
    alphas_cumprod = torch.cumprod(alphas, dim=0)
    return {
        "betas": betas,
        "alphas": alphas,
        "alphas_cumprod": alphas_cumprod,
        "sqrt_alphas_cumprod": torch.sqrt(alphas_cumprod),
        "sqrt_one_minus_alphas_cumprod": torch.sqrt(1.0 - alphas_cumprod),
        "sqrt_recip_alphas": torch.sqrt(1.0 / alphas),
    }

schedule = precompute_schedule(linear_beta_schedule(T=1000))
```

预计算一次, प्रशिक्षण एवं नमूना समय सूचकांक के अनुसार提取──

### 第 2 步:前向扩散(चरण 2: आगे फैलाव, q_sample)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

एक पंक्ति बंद कर दिया गया है`t`यह एक समय के साथ एक प्रतिबिंब है।

### 第3 步:带时间条件的微型 U-Net(चरण 3: एक छोटा समय-कंडीशनिंग U-Net)

```python
import torch.nn as nn
import torch.nn.functional as F
import math

def timestep_embedding(t, dim=64):
    half = dim // 2
    freqs = torch.exp(-math.log(10000) * torch.arange(half, device=t.device) / half)
    args = t[:, None].float() * freqs[None]
    emb = torch.cat([args.sin(), args.cos()], dim=-1)
    return emb


class TinyUNet(nn.Module):
    def __init__(self, img_channels=3, base=32, t_dim=64):
        super().__init__()
        self.t_mlp = nn.Sequential(
            nn.Linear(t_dim, base * 4),
            nn.SiLU(),
            nn.Linear(base * 4, base * 4),
        )
        self.t_dim = t_dim
        self.enc1 = nn.Conv2d(img_channels, base, 3, padding=1)
        self.enc2 = nn.Conv2d(base, base * 2, 4, stride=2, padding=1)
        self.mid = nn.Conv2d(base * 2, base * 2, 3, padding=1)
        self.dec1 = nn.ConvTranspose2d(base * 2, base, 4, stride=2, padding=1)
        self.dec2 = nn.Conv2d(base * 2, img_channels, 3, padding=1)
        self.time_proj = nn.Linear(base * 4, base * 2)

    def forward(self, x, t):
        t_emb = timestep_embedding(t, self.t_dim)
        t_emb = self.t_mlp(t_emb)
        t_proj = self.time_proj(t_emb)[:, :, None, None]

        h1 = F.silu(self.enc1(x))
        h2 = F.silu(self.enc2(h1)) + t_proj
        h3 = F.silu(self.mid(h2))
        d1 = F.silu(self.dec1(h3))
        d2 = torch.cat([d1, h1], dim=1)
        return self.dec2(d2)
```

दो स्तरीय यू-नेट, ️ समय की स्थिति में डाला गया ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 第 4 步: प्रशिक्षण चक्र (चरण 4: प्रशिक्षण चक्र)

```python
def train_step(model, x0, schedule, optimizer, device, T=1000):
    model.train()
    x0 = x0.to(device)
    bs = x0.size(0)
    t = torch.randint(0, T, (bs,), device=device)
    noise = torch.randn_like(x0)
    x_t = q_sample(x0, t, noise, schedule)
    pred = model(x_t, t)
    loss = F.mse_loss(pred, noise)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    return loss.item()
```

यह पूर्ण प्रशिक्षण चक्र हैः कोई गैन नहीं, कोई विशेष हानि नहीं, केवल एक बार एमएसई को नियोजित करना।

### 第 5 步:DDPM 采样器(चरण 5: नमूना, DDPM)

```python
@torch.no_grad()
def sample(model, schedule, shape, T=1000, device="cpu"):
    model.eval()
    x = torch.randn(shape, device=device)
    betas = schedule["betas"].to(device)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"].to(device)
    sqrt_recip_alphas = schedule["sqrt_recip_alphas"].to(device)

    for t in reversed(range(T)):
        t_batch = torch.full((shape[0],), t, dtype=torch.long, device=device)
        eps = model(x, t_batch)
        coef = betas[t] / sqrt_one_minus_a[t]
        mean = sqrt_recip_alphas[t] * (x - coef * eps)
        if t > 0:
            x = mean + torch.sqrt(betas[t]) * torch.randn_like(x)
        else:
            x = mean
    return x
```

1000 बार पूर्ववर्ती प्रसारण एक बैच नमूना उत्पन्न करना ⋅ वास्तविक कोड में बदला जाना ⋅ डीडीआईएम 50 ̊ चरणों में नमूना मशीन ⋅

### 第 6 步:DDIM 采样器,确定性且约快 20 倍(चरण 6:DDIM नमूना, निर्धारात्मक, ~20 गुना तेज़)

```python
@torch.no_grad()
def sample_ddim(model, schedule, shape, steps=50, T=1000, device="cpu", eta=0.0):
    model.eval()
    x = torch.randn(shape, device=device)
    alphas_cumprod = schedule["alphas_cumprod"].to(device)

    ts = torch.linspace(T - 1, -1, steps + 1).round().long()
    for i in range(steps):
        t = ts[i]
        t_prev = ts[i + 1]
        t_batch = torch.full((shape[0],), t, dtype=torch.long, device=device)
        eps = model(x, t_batch)
        a_t = alphas_cumprod[t]
        a_prev = alphas_cumprod[t_prev] if t_prev >= 0 else torch.tensor(1.0, device=device)
        x0_pred = (x - torch.sqrt(1 - a_t) * eps) / torch.sqrt(a_t)
        sigma = eta * torch.sqrt((1 - a_prev) / (1 - a_t) * (1 - a_t / a_prev))
        dir_xt = torch.sqrt(1 - a_prev - sigma ** 2) * eps
        noise = sigma * torch.randn_like(x) if eta > 0 else 0
        x = torch.sqrt(a_prev) * x0_pred + dir_xt + noise
    return x
```

调度在 `t_prev = -1`处结束, इसलिए अंतिम चरण उपयोग `a_prev = 1.0`, लौटें अवशेष शोर का干净 `x0_pred``eta=0`完全确定, एक ही शोर输入始终产生相同输出──当调度访问每时间步`steps=T`) समय,`eta=1` डीडीपीएम को बहाल करना

## 实际应用(इसे उपयोग करें)

生产工作使用 `diffusers`:

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

इस पुस्तकालय में मौजूदा समायोजक उपलब्ध हैं। डीडीपीएम, डीडीआईएम, डीपीएम-सोल्वर, यूलर, हेन) ̊, यू-नेट, वीनसैट और वीनसैट और वीनसैट के लिए सहायक उपकरण उपलब्ध हैं।

अध्ययन में, केथरीन क्रॉसन के `k-diffusion` सबसे विश्वसनीय संदर्भ प्राप्ति तथा सर्वोत्तम चैंपियन वेरिएंट प्रदान करना

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-diffusion-sampler-picker.md`: गुणवत्ता लक्ष्य, देरी बजट एवं शर्त प्रकार चयन DDPM / DDIM / DPM-Solver / Euler का सुझाव शब्द
- `outputs/skill-noise-schedule-designer.md`: निर्धारित टी के साथ लक्ष्य विनाश की डिग्री, उत्पन्न लाइनर, अतिरिक्त स्ट्रिंग या सिग्मोइड बीटा 调度, तथा समय के साथ परिवर्तनशील शोर के साथ निदान के कौशल

## 练习(अनुশীলन)

1. **（简单）**दृश्यमानता पूर्ववर्ती प्रक्रिया: 取一张图像,绘画 `t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`, प्रमाणीकरण`x_1000`यह शुद्ध उच्च शोर की तरह लग रहा है.
2. **（中等）**संश्लेषित गोल डेटाबेस पर प्रशिक्षण TinyUNet 20 个轮次,采样 16 个圆形――DDPM (DDPM) 1000 步) और DDIM (DDIM) 50 步) की तुलना करेंः एक ही शोर से उत्पन्न होने वाली बीज से क्या समान छवि उत्पन्न होती है?
3. **（困难）**实现余弦噪音调度(निचोल 与 धारिवाल,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向过程（Forward process） | “逐步加噪” | 在 $T$ 步内将图像破坏成高斯噪声的固定马尔可夫链 |
| 反向过程（Reverse process） | “逐步去噪” | 从噪声逐步回到图像的学习分布 |
| 噪声预测（Epsilon prediction） | “预测噪声” | 训练目标：`epsilon_theta(x_t, t)` 预测第 $t$ 步加入的噪声 |
| Beta 调度（Beta schedule） | “噪声量” | $T$ 个小方差组成的序列，定义每步加入多少噪声 |
| $\bar{\alpha}_t$ | “累计保留因子” | 到时间 $t$ 为止 $(1 - \beta_s)$ 的乘积，$t$ 越大，剩余信号越少 |
| DDPM 采样器（DDPM sampler） | “祖先采样、随机” | 从条件高斯分布采样每个 $x_{t-1}$，共 1000 步 |
| DDIM 采样器（DDIM sampler） | “确定、快速” | 将采样改写为确定性常微分方程（ODE），20–100 步即可获得相近质量 |
| 时间条件（Time conditioning） | “告诉模型哪个 t” | 将 $t$ 的正弦嵌入注入 U-Net，让它知道噪声水平 |

## 延伸阅读( आगे पढ़ना)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): फैलाव को उपलब्ध कराए और FID पर GAN को हराए
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672):余弦调度与 v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502): वास्तविक समय पर विचार को संभव बनाने के लिए निश्चितता का नमूना
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364):统一审视各种扩散设计选择,是当前最佳参考
