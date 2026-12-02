# Dünya Modelleri & Video Yayınlama)

> 能预测场景未来几秒的视频模型,就是世界模拟器──再动作为预测条件,就得到一个学习出来的游戏引擎──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散）、阶段 4 第 12 课（视频理解）、阶段 4 第 23 课（DiT 与整流流）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 解释纯视频生成模型(Sora 2) 动作条件世界模型(Genie 3、DreamerV3) 的区别
- 描述视频扩散 Transformer(Diffusion Transformer,DiT):时空图像块、三维位置编码、跨 (T, H, W) 词元的联合注意力
- 理世界模型如何接入机器人:视觉语言模型(Vision-Language Model,VLM)规划 → 视频模型模拟 → 逆动力学输出动作
- 针对创意视频、交互仿真、自动驾驶合成等用例,选择 Sora 2、Genie 3、Runway GWM-1 Worlds、Wan-Video 或 HunyuanVideo

## 问题(Problem)

Video üretimi ve dünya inşa etme 2026 yılında birleştirilmeye doğru ilerliyor. Bir anlık video üretimi yapabilmek için, bir anlamda, bir nesne'nin sabitliğinin, ağırlığının, nedenin ve biçiminin nasıl hareket ettiğini öğrenmiş bir video üretimi yapabilmek için bir video modeli, bir şekilde, bir oyun motorunun, bir sürücü modeli veya bir robot ortamının yerini alabilecek bir video modeli oluşturur.

实际影响已经显现了――Genie 3 从单张图像生成可玩的环境;Runway GWM-1 Worlds 合成无限可探索场景;Sora 2 生成带同步音频和物理建模 一分钟视频。NVIDIA Cosmos-Drive、Wayve Gaia-2 和 Tesla DrivingWorld 生成逼真驾驶视频,作为自动驾驶训练数据──世界模型范式正逐渐接管机器人仿真迁移(真实到真实) ⋅

Bu ders, 4. aşamada, görüntü üretimi, video anlayışı ve akıllı beden düşüncesi ile ana araştırma yönlendirici yapısal modeline bağlanan bir bütünsel bakış açısı kursu.

## 核心概念(Köncept)

### Dünya建模的三个家族 (Dünyanın üç modeli)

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

- **Sora 2**Bu, sadece video üretimi modelinin, hareketli bir arayüzün, açılış sürecinde kontrol edilemez olmasıdır.
- **Genie 3**- Evet.**GWM-1 Worlds**- Evet.**Mirage / Magica**Bu, bir videoyu izlemekten sonra, bir videoyu izlemekten sonra, bir videoyu izlemekten sonra, bir videoyu izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemekten sonra, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izlemek, bir video izleyerek, bir video izleyerek, bir video izleyerek, bir video izleyerek, bir video izleyerek, bir video izleyerek, bir video izleyerek, bir video izle bir video izleyerek, bir video izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir izle bir iz
- **DreamerV3**Klasik güçlendirme öğrenimi, RL) Dünya model ailesinin, potansiyel uzayda belirgin olarak hareket etmesi, ödül sinyal eğitimi kullanması.

### 视频 DiT 架构(Video DiT mimarisi)

```
视频潜变量：          (C, T, H, W)
空间分块：            每帧划分为 P_h x P_w 图像块网格
时间分块：            将 P_t 帧组合成一个时间块
最终词元：            (T / P_t) * (H / P_h) * (W / P_w) 个词元
```

位置编码是三维的:为每 (t, h, w) 坐标使用旋转嵌入或学习嵌入──注意力可采用:

- **全联合注意力（Full Joint Attention）**:所有词元关注所有词元,$N$个词元的复杂性为 $O(N^2)$,长视频 忍受难.
- **分离注意力（Divided Attention）**Zamanın değişmesi için:`(H*W) * T^2`) ile uzay dikkatini( aynı zamanda adımlar:`T * (H*W)^2`TimeSformer 和大多数视频 DiT kullanın bu şekilde
- **窗口注意力（Window Attention）**: (t, h, w) 局部窗口内计算,Video Swin 使用此方式──

2026 yılında her video yayılma modeli, yukarıdaki üç modelden birinden, yeniden özdeyiş aşama birleştirme, Adaptive Layer Normalization, AdaLN) şart düzeltme,

### 以动作为条件:潜动作模型 (Hekimler üzerinde koşullama: gizli eylem modelleri)

Genius 通过判别式预测连续两之间动作,为每学习一个**潜动作（Latent Action）** Model çözücü daha sonra, sonucu çıkarılan potansiyelini koşul olarak, belirsiz bir klavye tıklayarak belirleyebilir.

Sora  tamamen atladı 动作接口──解码器 過去时空词元预测后续时空词元,提示决定起始条件,生成过程中没有额外控制──

### 物理合理性 (Fizik mantıklılık)

Sora 2 2026 yılında yayınlanır**物理合理性（Physical Plausibility）**, ağırlık, denge, nesnelerin kalıcılığı ve sonuç ilişkileri dahil olmak üzere; ekipler, yapay mantıklılık dereceleri ile ölçüm yapmaktadır; Sora 1'e kıyasla, nesnelerin düşmesi, rol çarpması ve kasıtlı başarısızlık (örneğin atlama başarısızlığı) performansında belirgin bir gelişme olmuştur.

合理性 hâlâ ana başarısızlık noktasıdır.20242025 yılları insanlar İtalyan yemekleri veya su içmek için bir bardakla videolar, kalıcı bir nesne eksikliğini ortaya çıkardı.2026 yılları modelleri (Sora 2 、Runway Gen-5、HunyuanVideo) bu sorunları azaltmış, ancak ortadan kaldırmamıştır.

### 自动驾驶世界模型 (Özürlü sürüş dünyası modelleri)

驾驶世界模型以轨迹、边界框或导航地图为条件生成逼真道路场景,用途包括:

- **Cosmos-Drive-Dreams**(NVIDIA): Generate Number minutes driving video, RL 訓練 हेतु, RL 訓練 हेतु, RL 訓練 için kullanılır.
- **Gaia-2**(Wayve): stratejik değerlendirme için kullanılan, bir oranda yapılan bir olayın koşullandırılması için.
- **DrivingWorld**(Tesla): 模拟不同天气、时段和交通状况──
- **Vista**(ByteDance): Synthet可响应交互的驾驶场景──

Bu araçlar, gece yolculuk yapanların yolculukları, karada yolculuk edenlerin yolculukları, araç türlerinin daha azı gibi pahalı gerçek kenarlık sahne toplamalarını değiştirdi.

### 机器人技术:VLM、视频模型与逆动力学(Robotik stack: VLM + video modeli + ters dinamik)

Üç yapılama makinesi oluşuyor.

1. **VLM**解析目标, örneğin 拿起红色杯,规划高层动作序列──
2. **视频生成模型（Video Generation Model）**模拟执行各动作后的画面,预测未来 N  的观测──
3. **逆动力学模型（Inverse Dynamics Model）**提取能产生这些观测的具体电机指令──

Bu, ödül biçiminin (Reward Shaping) ve çok sayıda örnek tüketen RL'nin yerini aldı. Dünya modeli düşünce, ters hareketlilik ve sonuçlandırma sorumludur.

### 评估(Beyalanma)

- **视觉质量（Visual Quality）**:弗雷歇视频距离(Fréchet Video Distance,FVD) 、用户研究──
- **提示对齐（Prompt Alignment）**:逐 CLIPScore、视觉问答(Visual Question Answering,VQA)式评估──
- **物理合理性（Physical Plausibility）**: 基准套件上人工评分, örneğin Sora 2 内部基准、VBench──
- **可控性（Controllability）**Bu nedenle, bu, bir diğer dünya modelinin, hareketleri ölçmek ve gözlemlerin uyumluğunu ve önceki durumuna geri dönmek için kullanılabilirliği ile ilgili olarak görülmektedir.

### 2026年模型格局(2026'da model manzara)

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

## 动手构建(Build It)

### 第 1 步:视频三维分块(Adım 1: Video için 3D patchify)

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

步幅等于卷积核尺寸的三维卷积充当空分块器,生成 `(T, H, W) -> (T/2, H/2, W/2)`Ya sözcüğü.

### 第 2 步:三维旋转位置编码(Adım 2: 3D dönüm pozisyon kodlaması)

    `t`- Evet.`h`- Evet.`w`轴分别应用旋转位置嵌入(Rotary Position Embeddings,RoPE):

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

Bu basitleştirilmiş bir artış biçimidir. Gerçek RoPE, geçitlere doğru fırlanır.

### 第3 步:分离注意力模块(Adım 3: Bölünmüş dikkat bloğu)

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

Zaman dikkatı her bir uzay konumunda zaman hesaplama, uzay dikkatı her bir yerin içinde iki kez hesaplama.$O(T^2 + (HW)^2)$Bir kere değiştirmek için.$O((THW)^2)$操作, bu TimeSformer 和所有现代视频 DiT'in merkezi.

### 第 4 步:组装微型视频 DiT(Adım 4: Küçük bir video DiT yazın)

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

Bu kullanılabilir bir video üreticisi değil, her bileşenin şeklini doğru yapısal gösterim olarak doğruladı.

### 第 5 步:检查形形(Adım 5: Şekilleri kontrol edin)

```python
vid = torch.randn(1, 4, 8, 16, 16)  # (N, C, T, H, W)
model = TinyVideoDiT()
out, grid = model(vid)
print(f"input  {tuple(vid.shape)}")
print(f"tokens grid {grid}")
print(f"output {tuple(out.shape)}")
```

Bölümün son beklentisi`grid = (4, 8, 8)`和 `out = (1, 256, 32)`;预测头随后投影到逐词元时空块,可再逆分块恢复视频──

## 实际应用(Use It)

2026 yıl üretim ziyaret biçimi:

- **Sora 2 API**(OpenAI):文生视频、同步音频,高端定价采用──
- **Runway Gen-5 / GWM-1**(Runway): 图生视频、交互世界──
- **Wan-Video 2.1 / HunyuanVideo**Açık kaynaklı bir yönetim.
- **Cosmos / Cosmos-Drive**(NVIDIA): Özgürlükten dolayı kullanmak zorunda kaldım.
- **Genie 3**Araştırma öncesi, ziyaret başvurusu gerekmektedir.

构建交互世界模型演示时,先用 Wan-Video保证质量,再叠加潜动作适配器提供交互――自动驾驶仿真则以Cosmos-Drive 作为 2026年开放参考――

机器人实践中的技术:

1. 语言目标 → VLM(Qwen3-VL)→ 高层计划。
2. 计划 → 潜动作视频模型 → 想象展开──
3. 展开结果 → 逆动力学模型 → 低层动作──
4. 执行动作 → 将观测反到第 1 步──

## 交付产物(Gemiş Ol)

本课产 出:

- `outputs/prompt-video-model-picker.md`Görevime göre Sora 2'yi seç. Runway, Wan, Hunuan Video veya Cosmos.
- `outputs/skill-physical-plausibility-checks.md`: defines automatic inspection skills, covering objects恒存性、重力和连续性, in delivery any generating video 

## 练习(Eğitimler)

1. **（简单）**計算 5 秒 360p 视频在补丁-t=2、补丁-h=8、补丁-w=8 时的词元数,推理该规模注意的内存需求──
2. **（中等）**Bu konularda, tüm birleşik dikkat modüllerine, ölçüm şekli ve parametrelerine, neden ayırmak gerektiği açıklanmaktadır.
3. **（困难）**构建最简单潜动作视频模型:任意简单二维游戏的 (frame_t, action_t, frame_{t+1}) 三元组数据集,动作嵌入为条件训练微型视频 DiT,展示不同动作产生不同后续──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Sora 技术报告（OpenAI）](https://openai.com/index/video-generation-models-as-world-simulators/)
- [Genie：生成式交互环境（Bruce 等，2024）](https://arxiv.org/abs/2402.15391):潜动作世界模型
- [TimeSformer（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)Video Transformer'ın ayrıntılı dikkat
- [DreamerV3（Hafner 等，2023）](https://arxiv.org/abs/2301.04104): RL'de kullanılan dünya modeli
- [Cosmos-Drive-Dreams（NVIDIA，2025）](https://research.nvidia.com/labs/toronto-ai/cosmos-drive-dreams/):驾驶世界模型
- [2026 年十大视频生成模型（DataCamp）](https://www.datacamp.com/blog/top-video-generation-models)
- [从视频生成到世界模型：综述仓库](https://github.com/ziqihuangg/Awesome-From-Video-Generation-to-World-Model/)
