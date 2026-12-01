# العالم النموذج مع فيديو انتشار

> يمكن أن تتوقع المشهد في المستقبل، هو جهاز المزيّن العالمي.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散）、阶段 4 第 12 课（视频理解）、阶段 4 第 23 课（DiT 与整流流）
**Time:** 约 75 分钟

## 學习目標 (تعليم أهداف)

- 解释纯视频生成模型(Sora 2) و动作条件世界模型(Genie 3、DreamerV3)
- 描述视频扩散 محول: 时空图像块、三维位置编码、跨 (T, H, W) 词元的联合注意力
- 理世界模型如何接入机器人:视觉语言模型(Vision-Language Model,VLM)规划 → 视频模型模拟 → 逆动力学输出动作
- 针对创意视频、交互仿真、自动驾驶合成等用例,选择 Sora 2、Genie 3、Runway GWM-1 Worlds、Wan-Video 或 HunyuanVideo

## مشكلة (المشكلة)

视频生成与世界建模在2026年走向融合――模型, 视频生成与世界建模在2026年走向融合――模型, 视频生成连连连的一分钟视频的模型, 视频生成与世界建模在2026年走向融合――模型, 视频生成与世界建模在2026年走向融合――模型, 视频生成连连连的一分钟视频的模型, 视频生成的模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频模型, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 视频, 

实际影响已经显现了――Genie 3 从单张图像生成可玩的环境;Runway GWM-1 Worlds 合成无限可探索场景;Sora 2 生成带同步音频和物理建模一分钟视频。NVIDIA Cosmos-Drive、Wayve Gaia-2 和 Tesla DrivingWorld 生成逼真驾驶视频,作为自动驾驶训练数据──世界模型范式正逐渐接管机器人的仿真迁移(Sim-to-real) ٬

هذا الدراسة هي دراسة عالمية في المرحلة 4 ، والتي ستقوم بتوليد الصور والتفاهم في الفيديو مع التفكير الذكي للاتصال مع النمط الإنشائي المتجه للدراسة الرئيسية.

## 核心概念 (المفهوم)

### العالم建模的三个家族 (ثلاثة عائلات من النموذجية العالمية)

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

- **Sora 2**هو نموذج إنتاج الفيديو المقطوعة، لا يوجد رابط تحرك، لا يمكن التحكم فيه أثناء عملية التشغيل.
- **Genie 3**.**GWM-1 Worlds**.**Mirage / Magica**هو تحرك الظروف العالمية النموذج، من مشاهدة الفيديو التأكيد على التحركات، وإعادة التأثير كظروف التنبؤ بالمستقبل──
- **DreamerV3**مع كلاسيكية القوة والتعلم ((التعلم التمهيدي، ر.ل.)

### 视频 ديت 架构(فيديو ديت معمارية)

```
视频潜变量：          (C, T, H, W)
空间分块：            每帧划分为 P_h x P_w 图像块网格
时间分块：            将 P_t 帧组合成一个时间块
最终词元：            (T / P_t) * (H / P_h) * (W / P_w) 个词元
```

位置编码是三维的:为每一个 (t, h, w) 坐标使用旋转嵌入或学习嵌入──注意力可采用:

- **全联合注意力（Full Joint Attention）**:所有词元关注所有词元,$N$تعقيد الكلمات$O(N^2)$,长视频 صعبة تحملها
- **分离注意力（Divided Attention）**:交替进行时间注意力:`(H*W) * T^2`) مع الاهتمام الفضائي ((( نفس الوقت`T * (H*W)^2`■■TimeSformer 和多数视频 DiT استخدام هذا النوع
- **窗口注意力（Window Attention）**: في (ت, ه, و) 局部窗口内计算,فيديو سوين استخدام هذا النوع

2026 سنة كل نموذج نشر الفيديو يستخدم واحد من هذه الطرق الثلاثة، وإعادة إضافة نفسها إلى التكيف مع التكيف مع التكيف مع الطبقة المعتادة، (Adaptive Layer Normalization, AdaLN)

### 以动作为条件:潜动作模型 ((تعيين على الإجراءات: نماذج الإجراءات الخفية)

جيني 通過判別式预测连续两之间的动作,为每学习一个**潜动作（Latent Action）** المُحدد بعد ذلك يُستَمِرُ في إستنتاج الحركة كشرط، وليس كفتحة مفاتيح واضحة على المفتاح.

سورا  تماما قفز عن التشغيل 接口──解码器 من الماضي 时空词元预测 后续 时空词元,提示决定起始条件,在生成过程中没有额外控制──

### 物理合理性(الموافقة الجسدية)

سورا 2 في عام 2026 إصدار**物理合理性（Physical Plausibility）**، بما في ذلك الوزن والتوازن، وتحقيق وجود الجسم والعلاقة الجانبية. تمت معدل معايير معقولة عن طريق الاختبار الصناعي؛ على سبيل المثال، تمت تحسينات كبيرة في أداء السور 1، في حالة سقوط الجسم، وتصادم الأدوار، والفشل المقصود (مثل القفز غير الناجح).

合理性 لا يزال نقطة فاشلة رئيسية. 20242025 2025 2025 2025 2024 2025 2024 2025 2024 2025 2024 2025 2026 2026 2026 2026 2024 2024 2024 2024 2024 2024 2024 2024 2024 2024 2024 2024 2025 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20  20 20 20 20  20 20  20   20   20 20     20    20                                                                

### نموذج العالم الذاتي القيادة النظامية (موديل العالم القيادة الذاتية)

驾驶世界模型以轨迹、边界框或导航地图为条件生成逼真道路场景,用途包括:

- **Cosmos-Drive-Dreams**(NVIDIA): توليد عدد من دقائق القيادة فيديو, للمستخدمين في تدريبات الـ RL
- **Gaia-2**(الوسيلة): في المجال المختلف، يستخدم لتقييم الاستراتيجية.
- **DrivingWorld**(تيسلا):模拟不同天气、时段和交通状况──
- **Vista**(بايت دانس): سينما قيادة يمكن أن تستجيب للتفاعل

وقد استبدلت هذه المواقع المثيرة للفضول، مثل المشي الليلي المتشغّل في الطريق، والمركبات المثيرة للثلج، والنوع القليل من السيارات، وإلا قد تحتاج إلى ملايين من الجنيهات القادمة لجمعها.

### 机器人技术:VLM、视频模型与逆动力学(الروبوتات كومة: VLM + نموذج الفيديو + ديناميكا عكسية)

ثلاثة أجزاء تُشكّل:

1. **VLM**解析目标, مثلا拿起红色杯子,规划高层动作序列──
2. **视频生成模型（Video Generation Model）**模拟执行各动作后的画面,预测未来 N 的观测──
3. **逆动力学模型（Inverse Dynamics Model）**提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能产生 these observations 提取能做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做做

هذا استبدل صيغة المكافأة (Reward Shaping) مع نموذج RL كبير المستهلك.

### 评估(التقييم)

- **视觉质量（Visual Quality）**:弗雷歇视频距离(Fréchet Video Distance,FVD)
- **提示对齐（Prompt Alignment）**:逐 CLIPScore、视觉问答(الرد على الأسئلة المرئية، VQA)式评估。
- **物理合理性（Physical Plausibility）**: في المجموعة المُعدّة على المُعدّات الإصطناعية، على سبيل المثال سورا 2 内部基准、VBench
- **可控性（Controllability）**: على نحو متواصل النموذج العالمي، قياس التحركات مع الملاحظة التناغم، وكذلك إمكانية العودة إلى الحالة السابقة.

### 2026 年模型格局(المشهد النموذجي في 2026)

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

## 动手构建(بنيها)

### 第 1 步:视频三维分块(خطوة 1: 3D إصلاح للفيديو)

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

步幅等于卷积核尺寸的三维卷积充当空分块器,生成 `(T, H, W) -> (T/2, H/2, W/2)`كلمة "شبكة"

### 第 2 步: 三维旋转位置编码(خطوة 2: 3D تحديد الموقف المدار)

على طول`t`.`h`.`w`轴分别应用旋转位置嵌入(موضع الدورانية التوابل،RoPE):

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

هذا هو شكل مُبسط للمزيد من المعلومات.

### 第3 步:分离注意力模块(خطوة 3: كتلة الانتباه)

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

الاهتمام بالوقت في كل مكان عبر الوقت الحساب، الاهتمام بالمكان في كل مكان داخل المكان الحساب.$O(T^2 + (HW)^2)$操作 بديل مرة واحدة $O((THW)^2)$操作, هذا هو قلب TimeSformer 和所有现代视频 DiT

### 第4 步:组装微型视频 DiT(خطوة 4: قم بتكوين فيديو صغير DiT)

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

هذا ليس مولد فيديو متاح، بل يثبت كل مكون على شكل صحيح

### 第5 步:检查形状(خطوة 5: تحقق من الأشكال)

```python
vid = torch.randn(1, 4, 8, 16, 16)  # (N, C, T, H, W)
model = TinyVideoDiT()
out, grid = model(vid)
print(f"input  {tuple(vid.shape)}")
print(f"tokens grid {grid}")
print(f"output {tuple(out.shape)}")
```

分块后预期 حصلت على`grid = (4, 8, 8)`和 `out = (1, 256, 32)`؛ التنبيهات ثم الإشارة إلى كل كلمة في الوقت الفارغ، يمكن إعادة العكس إلى كل جزء من المقطع

## 实际应用(استعمل ذلك)

2026 سنة

- **Sora 2 API**(OpenAI):文生视频、同步音频,采用高端定价──
- **Runway Gen-5 / GWM-1**(الرحلة):图生视频、交互世界。
- **Wan-Video 2.1 / HunyuanVideo**: مفتوحة المصدر
- **Cosmos / Cosmos-Drive**(نفيدا): "إطلاق السيارات"
- **Genie 3**:研究预览,需要申请访问。

构建交互世界模型演示时,先使用 Wan-Video保证质量,再叠加潜动作适配器提供交互――自动驾驶仿真则以Cosmos-Drive 作为2026年开放参考――

机器人实践中的技术:

1. 语言目标 → VLM(Qwen3-VL)→ 高层计划。
2. 计划 → 潜动作视频模型 → 想象展开。
3. 展开结果 → 逆动力学模型 → 低层动作──
4. 执行动作 → 将观测反到第 1 步──

## 交付产物(شحن ذلك)

本课产出:

- `outputs/prompt-video-model-picker.md`و حسب المهمة أو الإذن أو التأخير، اختر سورا 2 أو رينواي أو وان أو هونوين فيديو أو كوسموس
- `outputs/skill-physical-plausibility-checks.md`: تحديد مهارات التفتيش الذاتي، تغطية الجوهر الحيالى والثقل والمتواصلة، في تسليم أي إنتاج فيديو قبل النشاط

## 练习(تمارين)

1. **（简单）**计算 5 秒 360p 视频在补丁-t=2、补丁-h=8、补丁-w=8 时的词元数,推理该规模注意力内存需求──
2. **（中等）**سوف نستبدل ما سبق من وحدات الاهتمام المفصلة بكمية وحدات الاهتمام المشتركة ، والشكل والعناصر ، ونتفسر لماذا تحتاج إلى الاهتمام المفصلة.
3. **（困难）**构建最简单潜动作视频模型: باستخدام أي简单二维游戏的 (frame_t, action_t, frame_{t+1}) 三元组数据集,以动作嵌入为条件训练微型视频 DiT,展示不同动作产生不同后续──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Sora 技术报告（OpenAI）](https://openai.com/index/video-generation-models-as-world-simulators/)
- [Genie：生成式交互环境（Bruce 等，2024）](https://arxiv.org/abs/2402.15391):潜动作世界模型
- [TimeSformer（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095): فيديو ترانسفورمتر
- [DreamerV3（Hafner 等，2023）](https://arxiv.org/abs/2301.04104): للمستخدمين RL
- [Cosmos-Drive-Dreams（NVIDIA，2025）](https://research.nvidia.com/labs/toronto-ai/cosmos-drive-dreams/): القيادة العالمية
- [2026 年十大视频生成模型（DataCamp）](https://www.datacamp.com/blog/top-video-generation-models)
- [从视频生成到世界模型：综述仓库](https://github.com/ziqihuangg/Awesome-From-Video-Generation-to-World-Model/)
