# विश्व मॉडल के साथ वीडियो प्रसारण

> 能预测场景未来几秒的视频模型,就是世界模拟器──再动作为预测条件,就得到一个学习出来的游戏引擎──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散）、阶段 4 第 12 课（视频理解）、阶段 4 第 23 课（DiT 与整流流）
**Time:** 约 75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 解释纯视频生成模型(Sora 2) से动作条件世界模型(Genie 3、DreamerV3) के अंतर
- 描述视频扩散 ट्रांसफार्मर(विसारण ट्रांसफार्मर,DiT):时空图像块、三维位置编码、跨 (T, H, W) 词元的联合注意力
- 理世界模型如何接入机器人:视觉语言模型(Vision-Language Model,VLM)规划 → 视频模型模拟 → 逆动力学输出动作
- 针对创意视频、交互仿真、自动驾驶合成等उपयोग उदाहरण, चुनें सोरा 2、Genie 3、 रनवे GWM-1 वर्ल्ड्स、वैन-वीडियो या हनुआनवीडियो

## 问题(प्रश्न)

视频生成与世界建模在2026年走向融合―― एक ऐसा मॉडल जो एक मिनट में लगातार एक मिनट का वीडियो उत्पन्न कर सके, एक अर्थ में यह सीख चुका है कि दुनिया कैसे चलती है, जिसमें वस्तुओं की स्थायित्व, गुरुत्वाकर्षण, कारण संबंध और शैली शामिल हैं। यदि यह क्रिया ([[左走、 खुला द्वार]]) पूर्वानुमान की शर्त बन जाती है, तो वीडियो मॉडल सीखना योग्य अनुकरणकर्ता बन जाता है, जो गेम इंजनों का विकल्प बन सकता है, ड्राइविंग अनुकरणकर्ता या मशीनों का वातावरण।

实际影响已经显现了――Genie 3 From Single张图像生成可玩的环境;Runway GWM-1 Worlds 合成无限可探索场景;Sora 2 生成带同步音频和物理建模一分钟视频。NVIDIA कॉस्मोस-ड्राइव、 वेव गाय-2 和 टेस्ला ड्राइविंग वर्ल्ड 生成逼真驾驶视频,作为自动驾驶训练数据──世界模型范式正逐渐接管机器人仿真迁移(真实到真实) ⋅

यह कक्षा चरण 4 की एक समग्र दृष्टिकोण पाठ्यक्रम है, जो मुख्यधारा के अध्ययन के लिए एक ढांचागत मॉडल के रूप में छवि उत्पादन, वीडियो समझ और बुद्धिमान शरीर के विचार से जुड़ने के लिए है।

## 核心概念 (कन्सेप्ट)

### विश्व建模的三个家族 (विश्व मॉडल के तीन परिवार)

```mermaid
flowchart LR
    subgraph GEN["纯视频生成"]
        G1["文本 / 图像提示"] --> G2["视频 DiT"] --> G3["视频帧"]
    end
    subgraph ACTION["动作条件世界模型"]
        A1["过去帧 + 动作"] --> A2["潜动作视频 DiT"] --> A3["后续帧"]
        A3 --> A1
    end
    subgraph RL["用于 RL 的世界模型（DreamerV3）"]
        R1["状态 + 动作"] --> R2["潜空间转移模型"] --> R3["下一潜变量 + 奖励"]
        R3 --> R1
    end

    style GEN fill:#dbeafe,stroke:#2563eb
    style ACTION fill:#fef3c7,stroke:#d97706
    style RL fill:#dcfce7,stroke:#16a34a
```

- **Sora 2**यह एक सुसंगत शुद्ध वीडियो उत्पादन मॉडल है, जिसमें कोई गतिशील इंटरफ़ेस नहीं है, और इसे प्रदर्शन प्रक्रिया में नियंत्रित नहीं किया जा सकता है।
- **Genie 3****GWM-1 Worlds****Mirage / Magica**                                                                                                                                                                                                                                                              
- **DreamerV3**के साथ क्लासिक कँश्मीरी अभ्यास (Reflection Learning,RL) विश्व मॉडल परिवार, ने एक स्पष्ट रूप से स्थिति पूर्वानुमान के रूप में प्रयोग किया, और पुरस्कार संकेत प्रशिक्षण का उपयोग किया।

### 视频 DiT 架构(वीडियो DiT वास्तुकला)

```
视频潜变量：          (C, T, H, W)
空间分块：            每帧划分为 P_h x P_w 图像块网格
时间分块：            将 P_t 帧组合成一个时间块
最终词元：            (T / P_t) * (H / P_h) * (W / P_w) 个词元
```

位置编码是三维的:为每一个 (t, h, w) 坐标使用旋转嵌入或学习嵌入──注意力可采用:

- **全联合注意力（Full Joint Attention）**:所有词元关注所有词元,$N$个词元的复杂性为 $O(N^2)$,长视频难以承受──
- **分离注意力（Divided Attention）**समय ध्यान करने के लिए एक ही स्थान में समय के साथ एक ही स्थान में समय के साथ एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक ही स्थान में एक स्थान में एक`(H*W) * T^2`) के साथ अंतरिक्ष ध्यान ((`T * (H*W)^2`)―TimeSformer 和多数视频 DiT इस पद्धति का प्रयोग करें―
- **窗口注意力（Window Attention）**: (t, h, w) 局部窗口内计算,Video Swin इस तरीके से उपयोग करना

2026 साल प्रत्येक वीडियो प्रसारण मॉडल में उपरोक्त तीनों में से एक को अपनाया गया है, पुनः स्व-अनुकूलन परत को एकीकरण में जोड़ा गया है।

### 以动作为条件:潜动作模型 (क्रियाओं पर शर्त लगानाः लटेंट एक्शन मॉडल)

जीनी 通过判别式预测连续两之间动作,为每学习一个**潜动作（Latent Action）**️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

सोरा  पूर्ण कूद गया 动作接口──解码器 अतीत के समय से 解码器

### 物理合理性 (भौतिक तर्कसंगतता)

सोरा 2 में 2026 वर्ष में प्रकाशित होने पर स्पष्ट प्रचार**物理合理性（Physical Plausibility）**, जिसमें वजन, संतुलन, वस्तुओं की स्थायित्व और परिणाम संबंध शामिल हैं। टीमों ने कृत्रिम तर्कसंगतता के मूल्यांकन के माध्यम से माप किया; सोरा 1, वस्तुओं के गिरने, भूमिका के टकराव और मनमाने ढंग से विफल होने (जैसे, असफल कूद) के प्रदर्शन में स्पष्ट सुधार हुआ है।

合理性 अभी भी मुख्य विफलता बिंदु है। 20242025 साल के लोग इटली में खा रहे हैं या कांच के कप के साथ पानी पी रहे हैं।

### स्वयंचलित ड्राइविंग विश्व मॉडल)

驾驶世界模型以轨迹、边界框或导航地图为条件生成逼真道路场景, उपयोग में शामिल हैंः

- **Cosmos-Drive-Dreams**(NVIDIA): उत्पन्न संख्या分钟驾驶视频, प्रयोग किया जाता है RL प्रशिक्षण
- **Gaia-2**(Wayve): इस पर विचार करने के लिए, इस पर विचार करने के लिए एक रणनीति का उपयोग किया जाता है।
- **DrivingWorld**(टेस्ला): विभिन्न मौसम, मौसम और यातायात की स्थिति के अनुरूप।
- **Vista**(बाइटडांस): संश्लेषित करने योग्य संवाद का ड्राइविंग दृश्य

उन्होंने महंगे वास्तविक परिदृश्यों के संग्रह को बदल दिया, जैसे कि रात के समय यात्री सड़क पर घूमते हैं, ठंडे रास्ते पर चलते हैं, वाहनों के प्रकार कम होते हैं, अन्यथा संग्रह करने के लिए लाखों इंच की आवश्यकता हो सकती है।

### 机器人技术:VLM、视频模型与逆动力学(रोबोटिक्स स्टैक:VLM + वीडियो मॉडल + उलट गतिशीलता)

तीन घटक अवस्थित हैं:

1. **VLM**解析目标, उदाहरण के लिए 拿起红色杯,规划高层动作序列──
2. **视频生成模型（Video Generation Model）**模拟执行各动作后的画面,预测未来 N 的观测──
3. **逆动力学模型（Inverse Dynamics Model）**提取能产生这些观测的具体电机指令──

यह पुरस्कार के आकार को बदलकर (Reward Shaping) RL के बड़े पैमाने पर नमूना लागत के साथ बदल गया है।

### 评估(मूल्यांकन)

- **视觉质量（Visual Quality）**:弗雷歇视频距离(Fréchet Video Distance,FVD) 、用户研究──
- **提示对齐（Prompt Alignment）**:逐 CLIPScore、视觉问答(दृश्य प्रश्न उत्तर,VQA)式评估。
- **物理合理性（Physical Plausibility）**: में基准套件上人工评分, उदा. सोरा 2 内部基准、VBench
- **可控性（Controllability）**: परस्पर विश्व मॉडल, माप गति और अवलोकन की सामंजस्य, तथा पूर्ववर्ती स्थिति में लौटने की क्षमता पर ध्यान केंद्रित करना।

### 2026 साल मॉडल格局(2026 में मॉडल परिदृश्य)

| 模型 | 用途 | 参数量 | 输出 | 许可 |
|-------|-----|------------|--------|---------|
| Sora 2 | 文生视频、音频 | — | 1 分钟 1080p 视频与音频 | 仅 API |
| Runway Gen-5 | 文本或图像生成视频 | — | 10 秒片段 | API |
| Runway GWM-1 Worlds | 交互世界 | — | 无限三维展开 | API |
| Genie 3 | 从图像生成交互世界 | 110 亿以上 | 可玩的画面 | 研究预览 |
| Wan-Video 2.1 | 开放文生视频 | 140 亿 | 高质量片段 | 非商用 |
| HunyuanVideo | 开放文生视频 | 130 亿 | 10 秒片段 | 宽松许可 |
| Cosmos / Cosmos-Drive | 自动驾驶仿真 | 70–140 亿 | 驾驶场景 | NVIDIA 开放许可 |
| Magica / Mirage 2 | AI 原生游戏引擎 | — | 可修改世界 | 产品 |

```figure
v4-world-rollout
```

## 动手构建(इसे बनाएं)

### 第 1 步:视频三维分块(चरण 1: वीडियो के लिए 3D पैच)

```python
import torch
import torch.nn as nn


class VideoPatch3D(nn.Module):
    def __init__(self, in_channels=4, dim=64, patch_t=2, patch_h=2, patch_w=2):
        super().__init__()
        self.proj = nn.Conv3d(
            in_channels, dim,
            kernel_size=(patch_t, patch_h, patch_w),
            stride=(patch_t, patch_h, patch_w),
        )
        self.patch_t = patch_t
        self.patch_h = patch_h
        self.patch_w = patch_w

    def forward(self, x):
        # x: (N, C, T, H, W)
        x = self.proj(x)
        n, c, t, h, w = x.shape
        tokens = x.reshape(n, c, t * h * w).transpose(1, 2)
        return tokens, (t, h, w)
```

步幅等于卷积核尺寸 के तीन आयाम卷积充当空分块器,生成 `(T, H, W) -> (T/2, H/2, W/2)`कीवर्ड की सूची

### 第 2 步:三维旋转位置编码(चरण 2: 3D घूर्णन स्थिति एन्कोडिंग)

沿 `t``h``w`轴分别应用旋转位置嵌入(रोटरी स्थिति एम्बेडिंग,RoPE):

```python
def rope_3d(tokens, t_dim, h_dim, w_dim, grid):
    """
    tokens: (N, T*H*W, D)
    grid: (T, H, W) sizes
    t_dim + h_dim + w_dim == D
    """
    T, H, W = grid
    n, seq, d = tokens.shape
    if t_dim + h_dim + w_dim != d:
        raise ValueError(f"t_dim+h_dim+w_dim ({t_dim}+{h_dim}+{w_dim}) must equal D={d}")
    assert seq == T * H * W
    t_idx = torch.arange(T, device=tokens.device).repeat_interleave(H * W)
    h_idx = torch.arange(H, device=tokens.device).repeat_interleave(W).repeat(T)
    w_idx = torch.arange(W, device=tokens.device).repeat(T * H)
    # Simplified: just scale channels by frequencies. Real RoPE rotates pairs.
    freqs_t = torch.exp(-torch.log(torch.tensor(10000.0)) * torch.arange(t_dim // 2, device=tokens.device) / (t_dim // 2))
    freqs_h = torch.exp(-torch.log(torch.tensor(10000.0)) * torch.arange(h_dim // 2, device=tokens.device) / (h_dim // 2))
    freqs_w = torch.exp(-torch.log(torch.tensor(10000.0)) * torch.arange(w_dim // 2, device=tokens.device) / (w_dim // 2))
    emb_t = torch.cat([torch.sin(t_idx[:, None] * freqs_t), torch.cos(t_idx[:, None] * freqs_t)], dim=-1)
    emb_h = torch.cat([torch.sin(h_idx[:, None] * freqs_h), torch.cos(h_idx[:, None] * freqs_h)], dim=-1)
    emb_w = torch.cat([torch.sin(w_idx[:, None] * freqs_w), torch.cos(w_idx[:, None] * freqs_w)], dim=-1)
    return tokens + torch.cat([emb_t, emb_h, emb_w], dim=-1)
```

यह एक सरल और अधिक प्रारूप है। वास्तविक रोपी आवृत्ति के अनुसार मार्ग पर घूमता है, स्थान जानकारी समान है।

### 第3 步:分离注意力模块(चरण 3: विभाजित ध्यान ब्लॉक)

```python
class DividedAttentionBlock(nn.Module):
    def __init__(self, dim=64, heads=2):
        super().__init__()
        self.time_attn = nn.MultiheadAttention(dim, heads, batch_first=True)
        self.space_attn = nn.MultiheadAttention(dim, heads, batch_first=True)
        self.ln1 = nn.LayerNorm(dim)
        self.ln2 = nn.LayerNorm(dim)
        self.ln3 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(nn.Linear(dim, 4 * dim), nn.GELU(), nn.Linear(4 * dim, dim))

    def forward(self, x, grid):
        T, H, W = grid
        n, seq, d = x.shape
        # time attention: same (h, w), across t
        xt = x.view(n, T, H * W, d).permute(0, 2, 1, 3).reshape(n * H * W, T, d)
        a, _ = self.time_attn(self.ln1(xt), self.ln1(xt), self.ln1(xt), need_weights=False)
        xt = (xt + a).reshape(n, H * W, T, d).permute(0, 2, 1, 3).reshape(n, seq, d)
        # space attention: same t, across (h, w)
        xs = xt.view(n, T, H * W, d).reshape(n * T, H * W, d)
        a, _ = self.space_attn(self.ln2(xs), self.ln2(xs), self.ln2(xs), need_weights=False)
        xs = (xs + a).reshape(n, T, H * W, d).reshape(n, seq, d)
        xs = xs + self.mlp(self.ln3(xs))
        return xs
```

 समय ध्यान विभिन्न स्थानों पर समय गणना, अंतरिक्ष ध्यान विभिन्न स्थानों पर उपयोग करें$O(T^2 + (HW)^2)$操作代替一次 $O((THW)^2)$操作, यह TimeSformer 和所有现代视频 DiT का केंद्र है

### 第4 步:组装微型视频 DiT(चरण 4: एक छोटा वीडियो DiT रचना)

```python
class TinyVideoDiT(nn.Module):
    def __init__(self, in_channels=4, dim=64, depth=2, heads=2):
        super().__init__()
        self.patch = VideoPatch3D(in_channels=in_channels, dim=dim, patch_t=2, patch_h=2, patch_w=2)
        self.blocks = nn.ModuleList([DividedAttentionBlock(dim, heads) for _ in range(depth)])
        self.out = nn.Linear(dim, in_channels * 2 * 2 * 2)

    def forward(self, x):
        tokens, grid = self.patch(x)
        for blk in self.blocks:
            tokens = blk(tokens, grid)
        return self.out(tokens), grid
```

यह एक उपलब्ध वीडियो जनरेटर नहीं है, बल्कि प्रत्येक घटक के आकार का सत्यापन सही संरचनात्मक प्रदर्शन है।

### 第 5 步:检查形状(चरण 5: आकारों की जांच करें)

```python
vid = torch.randn(1, 4, 8, 16, 16)  # (N, C, T, H, W)
model = TinyVideoDiT()
out, grid = model(vid)
print(f"input  {tuple(vid.shape)}")
print(f"tokens grid {grid}")
print(f"output {tuple(out.shape)}")
```

分块后预期 प्राप्त `grid = (4, 8, 8)`和 `out = (1, 256, 32)`; पूर्वानुमान के बाद प्रति शब्द समय रिक्त ब्लॉक में प्रक्षेपण, पुनः उल्टा विभाजन पुनः प्राप्ति वीडियो

## 实际应用(इसे उपयोग करें)

2026 साल उत्पादन यात्रा पद्धति:

- **Sora 2 API**(OpenAI):文生视频、同步音频, उच्चतम मूल्य को अपनाकर
- **Runway Gen-5 / GWM-1**(Runway):图生视频、交互世界──
- **Wan-Video 2.1 / HunyuanVideo**: खुलने वाला स्रोत
- **Cosmos / Cosmos-Drive**(NVIDIA): खुला अधिकार重的驾驶仿真──
- **Genie 3**:研究预览,需要申请访问──

建交互世界模型演示时,先用 Wan-Video保证质量,再叠加潜动作适配器提供交互――自动驾驶仿真则以宇宙驱动 作为 2026年开放参考――

机器人实践中的技术:

1. 语言目标 → VLM(Qwen3-VL)→ 高层计划──
2. 计划 → 潜动作视频模型 → 想象展开──
3. 展开结果 → 逆动力学模型 → 低层动作──
4. 执行动作 → 将观测反到第 1 步──

## 交付产物(जहाज यह)

本课产出:

- `outputs/prompt-video-model-picker.md`: मिशन के अनुसार, अनुमति और देरी, चुनें सोरा 2, रनवे, वान, हनुमान वीडियो या कॉस्मोस
- `outputs/skill-physical-plausibility-checks.md`: स्वचालित जांच की क्षमता को परिभाषित करें, वस्तुओं की स्थिरता, भार और निरंतरता को कवर करें, किसी भी उत्पादन वीडियो को वितरित करें।

## 练习(अनुশীলन)

1. **（简单）**计算 5 秒 360p 视频在补丁-t=2、补丁-h=8、补丁-w=8 时的词元数,推理该规模注意力内存需求──
2. **（中等）**उपरोक्त विभक्त ध्यान मॉड्यूल को पूर्ण संयुक्त ध्यान मॉड्यूल, माप आकार और तत्व के लिए प्रतिस्थापित करना, वास्तविक वीडियो मॉडल को स्पष्ट करना क्यों विभक्त ध्यान की आवश्यकता है।
3. **（困难）**构建最简单潜动作视频模型:任意简单二维游戏的 (frame_t, action_t, frame_{t+1}) 三元组数据集,以动作嵌入为条件训练微型视频 DiT,展示不同动作产生不同后续──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 世界模型（World Model） | “学习出来的模拟器” | 给定状态与动作，预测未来观测的模型 |
| 视频 DiT（Video DiT） | “时空 Transformer” | 使用三维分块与分离注意力的扩散 Transformer |
| 潜动作（Latent Action） | “推断出的控制” | 从帧对推断的离散或连续动作潜变量，用于下一帧生成的条件 |
| 分离注意力（Divided Attention） | “先时间后空间” | 每个模块执行两次注意力，先跨时间再跨空间，使 $O(N^2)$ 成本可控 |
| 对象恒存性（Object Permanence） | “物体持续存在” | 视频模型必须学习的场景属性，在食物与玻璃器皿上是经典失效点 |
| 弗雷歇视频距离（Fréchet Video Distance，FVD） | “视频分布距离” | 弗雷歇 Inception 距离（Fréchet Inception Distance，FID）的视频对应指标，主要视觉质量指标 |
| 逆动力学模型（Inverse Dynamics Model） | “观测转动作” | 给定当前状态与下一状态，输出连接两者的动作，闭合机器人控制回路 |
| Cosmos-Drive | “NVIDIA 驾驶仿真” | 用于 RL 与评估的开放权重自动驾驶世界模型 |

## 延伸阅读( आगे पढ़ना)

- [Sora 技术报告（OpenAI）](https://openai.com/index/video-generation-models-as-world-simulators/)
- [Genie：生成式交互环境（Bruce 等，2024）](https://arxiv.org/abs/2402.15391):潜动作世界模型
- [TimeSformer（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)वीडियो ट्रांसफार्मर का अलग ध्यान
- [DreamerV3（Hafner 等，2023）](https://arxiv.org/abs/2301.04104): RL के लिए उपयोग किया जाता है
- [Cosmos-Drive-Dreams（NVIDIA，2025）](https://research.nvidia.com/labs/toronto-ai/cosmos-drive-dreams/):驾驶世界模型
- [2026 年十大视频生成模型（DataCamp）](https://www.datacamp.com/blog/top-video-generation-models)
- [从视频生成到世界模型：综述仓库](https://github.com/ziqihuangg/Awesome-From-Video-Generation-to-World-Model/)
