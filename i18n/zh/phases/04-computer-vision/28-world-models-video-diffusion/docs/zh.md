# 世界模型与视频扩散 (世界模型和视频传播)

> 能预测场景未来几秒钟的视频模型,就是世界模拟器.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散）、阶段 4 第 12 课（视频理解）、阶段 4 第 23 课（DiT 与整流流）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 解释纯视频生成模型(Sora 2) 与动作条件世界模型(Genie 3、DreamerV3) 的区别
- 描述视频扩散变压器(分散变压器,DiT):时空图像块、三维位置编码、跨 (T,H,W) 词元的联合注意力
- 理世界模型如何接入机器人:视觉语言模型(视觉语言模型,VLM)规划 → 视频模型模拟 → 逆动力学输出动作
- 针对创意视频、交互仿真、自动驾驶合成等用例,选择Sora 2、Genie 3、Runway GWM-1世界、Wan-Video或 HunyuanVideo

## 问题问题问题

视频生成与世界建模在2026年走向融合――一个可以产生连贯的一分钟视频模型,在某种意义上已经学会了世界如何运动,包括对象恒存性,重力,因果关系和风格――如果让动作 ((向左走、开门) 成为预测条件,视频模型就成为可学习的模拟器,能够替代游戏引擎、驾驶模拟器或机器环境――

实际影响已经显现了――Genie 3 从单张图像生成可玩的环境;Runway GWM-1世界 合成无限可探索场景;Sora 2 生成带同步音频和物理建模一分钟视频――NVIDIA宇宙驱动、韦维盖亚-2 和特斯拉驾驶世界 生成真实驾驶视频,作为自动驾驶训练数据――世界模型范式正逐渐接管机器人的仿真迁移(真实到真实) ⋅

本课程是第四阶段的全局视角课程,将图像生成,视频理解与智能体推理连接到主流研究的发展架构模式.

## 核心概念 (概念)

### 世界建模的三个家族 (三个世界模型家庭)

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

- **Sora 2**没有动作接口,无法在展开过程中控制它.
- **Genie 3**,我知道.**GWM-1 Worlds**,我知道.**Mirage / Magica**是动作条件世界模型,从观测视频推断潜动作,再以动作为条件预测未来──它们可交互:按键或移动相机,场景会响应──
- **DreamerV3**与经典强化学习 (Reflection Learning,RL) 世界模型家族,在潜空间中以明确动作为条件预测,并使用奖励信号训练――视觉表现较弱,但更适合样本高效的RL――

### 视频 架构 视频 架构

```
视频潜变量：          (C, T, H, W)
空间分块：            每帧划分为 P_h x P_w 图像块网格
时间分块：            将 P_t 帧组合成一个时间块
最终词元：            (T / P_t) * (H / P_h) * (W / P_w) 个词元
```

位置编码是三维的:为每一个 (t, h, w) 坐标使用旋转嵌入或学习嵌入.

- **全联合注意力（Full Joint Attention）**关注所有词元,$N$个词元的复杂性为$O(N^2)$长视频难以接受
- **分离注意力（Divided Attention）**交替进行时间注意力:`(H*W) * T^2`) 与空间注意力:`T * (H*W)^2`时间表和大多数视频都使用这种方式.
- **窗口注意力（Window Attention）**在 (t, h, w) 局部窗口内计算,视频Swin 使用此方式──

2026年每一个视频扩散模型都采用了上述三种模式之一,再加上自适应层归结化 (Adaptive Layer Normalization,AdaLN) 条件调制 (第23课) 与整流流 (整流流) 修正流 (修改流) .

### 以动作为条件:潜动作模型 (潜动作模型)

精灵通过判别式预测连续两之间的动作,为每学习一个**潜动作（Latent Action）**△模型解码器随后以推断出的潜动作为条件,而不是明确的键盘按键. 在推理时,用户可以指定一个潜动,或从新的先验中采用一个动作,模型生成与其一致的下一──

索拉 完全跳过动作接口――解码器从过去时空词元预测后续时空词元,提示决定起始条件,生成过程中没有额外控制――

### 物理合理性 (物理可靠性)

索拉2在2026年发布时明确宣传**物理合理性（Physical Plausibility）**团队通过人工合理性评分测量;与Sora1相比,物体落下,角色碰撞以及故意失败的表现显著改善了.

合理性仍然是主要失效点――20242025年人吃意大利面或用玻璃杯喝水的视频暴露了模型缺乏持久对象表示――2026年模型 ((Sora 2、Runway Gen-5、HunyuanVideo) 减少了这些问题,但并没有消除――

### 自动驾驶世界模型 (自动驾驶世界模型)

驾驶世界模型以轨迹、边界框或导航地图为条件生成真实的道路场景,用途包括:

- **Cosmos-Drive-Dreams**车驾驶视频,用于RL训练
- **Gaia-2**:以轨迹为条件合成场景,用于策略评估.
- **DrivingWorld**模拟不同天气,时段和交通状况.
- **Vista**通过"ByteDance"进行了互动的驾驶场景.

它们取代了昂贵的真实边缘场景采集,例如夜间行人穿过马路,结路口,少见车型,否则可能需要数百万英里驾驶才能收集.

### 机器人技术:VLM、视频模型与逆动力学(机器人堆:VLM +视频模型 +反动力学)

正在形成的三组件机器人闭环:

1. **VLM**解析目标,例如拿起红色杯子,规划高层动作序列
2. **视频生成模型（Video Generation Model）**模拟执行各动作后的画面,预测未来 N  的观测──
3. **逆动力学模型（Inverse Dynamics Model）**提取能产生这些观测的具体电机指令.

这取代了奖励塑形 (Reward Shaping) 与耗费大量的样本的RL. 世界模型负责想象,逆动力学负责关闭环执行.

### 评估

- **视觉质量（Visual Quality）**视频距离: 频道: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距离: 视频距距离: 视频距离: 视频距离: 视频距: 视频距离: 视频距离: 视频距: 视频距: 视频距离: 视频距: 视频距: 视频距离: 视频距离: 视频距: 视频距离: 视频
- **提示对齐（Prompt Alignment）**视觉问答:逐CLIPScore、视觉问答
- **物理合理性（Physical Plausibility）**根据"Sora 2内部基准"",VBench"",
- **可控性（Controllability）**针对互动世界模型,衡量动作与观测的一致性以及是否能够恢复前来的状态.

### 2026年模型格局 (模型景观2026年)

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

## 动手构建(建造它)

### 第1步:视频三维分块(步骤1: 3D补丁视频)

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

步幅等于卷积核尺寸的三维卷积充当空块器,生成`(T, H, W) -> (T/2, H/2, W/2)`的词元网格.

### 第2步:三维旋转位置编码(步骤2: 3D旋转位置编码)

沿着`t`,我知道.`h`,我知道.`w`轴分别应用旋转位置嵌入:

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

这就是简化加法形式. 真正的ROPE 频率旋转成通道,位置信息相同.

### 第3步:分离注意力模块(步骤3: 分离注意力区块)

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

时间注意力在各个空间位置跨时间计算,空间注意力在各个内部跨位置计算.$O(T^2 + (HW)^2)$操作代替一次$O((THW)^2)$操作,这是TimeSformer和所有现代视频的核心.

### 第4步:组装微型视频 DiT(步骤4:编写一个小视频 DiT)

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

这不是可用的视频生成器,而是验证每个组件的形状正确的结构演示.

### 第5步:检查形状 (第5步:检查形状)

```python
vid = torch.randn(1, 4, 8, 16, 16)  # (N, C, T, H, W)
model = TinyVideoDiT()
out, grid = model(vid)
print(f"input  {tuple(vid.shape)}")
print(f"tokens grid {grid}")
print(f"output {tuple(out.shape)}")
```

分块后预期得到`grid = (4, 8, 8)`和 `out = (1, 256, 32)`预测头随后投影到逐词元时空块,可再逆分块恢复视频──

## 实际应用 (使用它)

2026 年生产访问方式:

- **Sora 2 API**果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果:
- **Runway Gen-5 / GWM-1**现在,我在着一个人.
- **Wan-Video 2.1 / HunyuanVideo**开源自托管
- **Cosmos / Cosmos-Drive**开放权重的驾驶仿真.
- **Genie 3**需要申请访问.

构建交互世界模型演示时,先使用 Wan-Video保证质量,再叠加潜动作适配器提供交互――自动驾驶仿真则以Cosmos-Drive作为2026年开放参考――

机器人实践中的技术:

1. 语言目标 → VLM(Qwen3-VL)→ 高层计划──
2. 计划 → 潜动作视频模型 → 想象展开──
3. 展开结果 → 逆动力学模型 → 低层动作──
4. 执行动作 → 将观测反到第1步.

## 交付产物(运输它)

本课产出:

- `outputs/prompt-video-model-picker.md`根据任务,许可和延迟,选择Sora 2,Runway,Wan,Hunyuan视频或宇宙.
- `outputs/skill-physical-plausibility-checks.md`定义自动检查的技能,覆盖对象恒存性,重力和连续性,在交付任何生成视频前运行.

## 练习(练习)

1. **（简单）**计算 5 秒 360p 视频在补丁 t=2、补丁 h=8、补丁 w=8 时的词元数,推理该规模的注意力内存需求――
2. **（中等）**将上述分离注意力模块替换为全联合注意力模块,测量形状和参数,解释真实视频模型为什么需要分离注意力――
3. **（困难）**构建最简单潜动作视频模型:使用任意简单二维游戏的 (frame_t, action_t, frame_{t+1}) 三元组数据集,以动作嵌入为条件训练微型视频 DiT,展示不同动作产生不同后续──

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Sora 技术报告（OpenAI）](https://openai.com/index/video-generation-models-as-world-simulators/)
- [Genie：生成式交互环境（Bruce 等，2024）](https://arxiv.org/abs/2402.15391)潜动作世界模型
- [TimeSformer（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)视频变压器的分离注意力
- [DreamerV3（Hafner 等，2023）](https://arxiv.org/abs/2301.04104):用于RL的世界模型
- [Cosmos-Drive-Dreams（NVIDIA，2025）](https://research.nvidia.com/labs/toronto-ai/cosmos-drive-dreams/)驾驶世界模型
- [2026 年十大视频生成模型（DataCamp）](https://www.datacamp.com/blog/top-video-generation-models)
- [从视频生成到世界模型：综述仓库](https://github.com/ziqihuangg/Awesome-From-Video-Generation-to-World-Model/)
