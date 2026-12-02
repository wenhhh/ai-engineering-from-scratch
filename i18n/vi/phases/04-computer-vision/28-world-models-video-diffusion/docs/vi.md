# Thế giới模型与视频扩散(World Models & Video Diffusion)

> 能预测场景未来几秒的视频模型,就是世界模拟器.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散）、阶段 4 第 12 课（视频理解）、阶段 4 第 23 课（DiT 与整流流）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释纯视频生成模型(Sora 2) với động作条件世界模型(Genie 3、DreamerV3)
- 描述视频扩散 Transformer(Diffusion Transformer,DiT):时空图像块、三维位置编码、跨 (T, H, W) 词元的联合注意力
- 理世界模型如何接入机器人:视觉语言模型(Vision-Language Model,VLM)规划 → 视频模型模拟 → 逆动力学输出动作
- 针对创意视频、交互仿真、自动驾驶合成等例, chọn Sora 2、Genie 3、Runway GWM-1 Worlds、Wan-Video hoặc HunyuanVideo

## 问题(Vấn đề)

视频生成与世界建模在2026年走向融合―― một mô hình mô hình video có thể tạo ra liên tục một phút, theo một nghĩa nào đó đã học được thế giới vận động như thế nào, bao gồm các vật thể tồn tại, trọng lực, hệ quả và phong cách―― nếu làm cho động tác ((向左走、开门) trở thành điều kiện dự đoán, mô hình video trở thành mô hình mô hình có thể học được, có thể thay thế động cơ chơi game, mô hình lái xe hoặc môi trường máy tính.

实际影响已经显现了――Genie 3 từ đơn张图像生成可玩的环境;Runway GWM-1 Worlds 合成无限可探索场景;Sora 2 生成带同步音频和物理建模一分钟视频。NVIDIA Cosmos-Drive、Wayve Gaia-2 和 Tesla DrivingWorld 生成真实驾驶视频,作为自动驾驶训练数据──世界模型范式正逐渐接管机器人的仿真迁移(Sim-to-real) ⋅

Đây là chương trình toàn diện của giai đoạn 4, sẽ tạo ra hình ảnh, hiểu biết video và kết nối với lý luận về các cơ thể thông minh cho các mô hình cấu trúc đang đi vào nghiên cứu chính.

## 核心概念 (Phái niệm)

### Thế giới建模的三个家族 (Thảy gia đình mô hình hóa thế giới)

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

- **Sora 2**là một mô hình sản xuất video đơn giản, không có giao diện hoạt động, không thể điều khiển nó trong quá trình phát triển.
- **Genie 3****GWM-1 Worlds****Mirage / Magica**là động tác điều kiện thế giới mô hình, từ quan sát video 频道推断潜动作,再以动作为条件预测未来──它们可交互:按键或移动相机,场景会响应──
- **DreamerV3**Với các bài học tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập luyện tập tập tập tập luyện tập luyện tập luyện tập luyện tập luyện tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập

### 视频 DiT 架构(Video DiT kiến trúc)

```
视频潜变量：          (C, T, H, W)
空间分块：            每帧划分为 P_h x P_w 图像块网格
时间分块：            将 P_t 帧组合成一个时间块
最终词元：            (T / P_t) * (H / P_h) * (W / P_w) 个词元
```

位置编码是三维的:为每一个 (t, h, w) 坐标使用旋转嵌入或学习嵌入──注意力可采用:

- **全联合注意力（Full Joint Attention）**: tất cả từ ngữ关注 tất cả từ ngữ,$N$个词元的复杂性为 $O(N^2)$,长视频 khó chịu.
- **分离注意力（Divided Attention）**:交替进行时间注意力(同一空间位置跨时间:`(H*W) * T^2`) với không gian chú ý:`T * (H*W)^2`TimeSformer và đa số video DiT sử dụng phương pháp này
- **窗口注意力（Window Attention）**Trong (t, h, w) 局部窗口内计算,Video Swin 使用此方式──

2026 mỗi video phổ biến mô hình đều áp dụng một trong ba mô hình trên, tái thêm vào tự thích ứng lớp归归一化 (Adaptive Layer Normalization, AdaLN) điều kiện调制 (第 23 课) với整流流 (整流流) (Triệu lưu thông được sửa đổi)

### 以动作为条件:潜动作模型 (Công lý về hành động: mô hình hành động ẩn)

Genie 通过判别式预测连续两之间的动作,为每学习一个**潜动作（Latent Action）** Mô hình giải mã sau đó được đưa ra để đưa ra kết luận về động tác tiềm năng như một điều kiện, chứ không phải là một cái gì đó rõ ràng trên bàn phím.

Sora  hoàn toàn nhảy động tác接口──解码器 từ quá khứ时空词元预测后续时空词元,提示决定起始条件, trong quá trình tạo không có kiểm soát thêm nào──

### 物理合理性(Tình chất khả thi)

Sora 2 vào năm 2026 xuất bản**物理合理性（Physical Plausibility）**, bao gồm trọng lượng, cân bằng, sự tồn tại và kết quả của vật thể. Nhóm thông qua đánh giá hợp lý nhân tạo đo lường; so với Sora 1, sự xuất hiện của vật thể rơi, sự đâm thủ và thất bại cố ý (ví dụ: nhảy không thành công) đã được cải thiện rõ ràng.

合理性 vẫn là điểm thất bại chính. 20242025 年人吃意大利面或用玻璃杯喝水的视频暴露模型缺乏持久对象表示. 2026 年模型 ((Sora 2、Runway Gen-5、HunyuanVideo) giảm những vấn đề này, nhưng không loại bỏ.

### 自动驾驶世界模型 (tự động lái xe mô hình thế giới)

驾驶世界模型以轨迹、边界框或导航地图为条件生成真实的道路场景,用途包括:

- **Cosmos-Drive-Dreams**(NVIDIA): GenerateNumber分钟驾驶视频, được sử dụng để đào tạo RL
- **Gaia-2**(Wayve):以轨迹为条件合成场景,用于策略评估.
- **DrivingWorld**(Tesla):模拟不同天气、时段和交通状况──
- **Vista**(ByteDance): Synthet可响应交互的驾驶场景.

Chúng thay thế cho việc thu thập những cảnh cảnh thực tế đắt tiền, chẳng hạn như những người đi bộ đêm xuyên đường, băng thông đường, ít loại xe, nếu không có thể cần hàng triệu bảng để lái xe để thu thập.

### 机器人技术:VLM、视频模型与逆动力学(Robotics stack: VLM + mô hình video + động lực ngược)

3 bộ phận đang được hình thành:

1. **VLM**解析目标, ví dụ: 拿起红色杯子,规划高层动作序列──
2. **视频生成模型（Video Generation Model）**模拟执行各动作后的画面,预测未来 N的观测──
3. **逆动力学模型（Inverse Dynamics Model）**提取能产生这些观测的具体电机指令──

Đây là thay thế hình dạng hình thức thưởng (Reward Shaping) với việc tiêu tốn rất nhiều mẫu RL.

### 评估(Học xét)

- **视觉质量（Visual Quality）**:弗雷歇视频距离(Fréchet Video Distance,FVD) 、用户研究。
- **提示对齐（Prompt Alignment）**:逐 CLIPScore、视觉问答(Visual Question Answering,VQA)式评估。
- **物理合理性（Physical Plausibility）**: trong các bộ phận cơ bản, ví dụ: Sora 2 内部基准、VBench。
- **可控性（Controllability）**Đối với mô hình thế giới tương tác, đo lường động tác và quan sát, cũng như có thể trở lại trạng thái trước không.

### 2026 年模型格局(Mô hình phong cảnh năm 2026)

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

## 动手构建(Xây dựng nó)

### 第 1 步:视频三维分块(Bước 1: 3D patchify cho video)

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

bước chiều dài bằng với khối lượng hạt nhân kích thước của 3 chiều khối lượng tải vào lúc đó trống phân khối, tạo ra`(T, H, W) -> (T/2, H/2, W/2)`Từ từ:

### 第 2 步: 三维旋转位置编码(Bước 2: 3D mã hóa vị trí xoay)

沿 `t``h``w`轴分别应用旋转位置嵌入(Rotary Position Embeddings,RoPE):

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

Đây là hình thức đơn giản hóa. RoPE thực sự quay theo tần số chuyển sang đường dẫn, vị trí thông tin giống nhau.

### 第 3 步:分离注意力模块(Bước 3: Bảng chú ý phân chia)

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

时光注意力在各空间位置跨时间计算,空间注意力在各内跨位置计算──用两次 $O(T^2 + (HW)^2)$操作 thay thế một lần $O((THW)^2)$操作, đây là cốt lõi của TimeSformer 和所有现代视频 DiT.

### 第 4 步:组装微型视频 DiT(Bước 4: Sắp sáng một video nhỏ DiT)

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

Đây không phải là một máy tạo video có thể sử dụng, mà là xác minh hình dạng cấu trúc chính xác của mỗi thành phần.

### 第 5 步:检查形状(Bước 5: Kiểm tra hình dạng)

```python
vid = torch.randn(1, 4, 8, 16, 16)  # (N, C, T, H, W)
model = TinyVideoDiT()
out, grid = model(vid)
print(f"input  {tuple(vid.shape)}")
print(f"tokens grid {grid}")
print(f"output {tuple(out.shape)}")
```

分块后预期 được `grid = (4, 8, 8)`和 `out = (1, 256, 32)`; dự đoán đầu sau đó chiếu đến từng từ thời gian trống khối, có thể tái ngược phân khối phục hồi video.

## 实际应用( Sử dụng nó)

2026 年生产访问方式:

- **Sora 2 API**(OpenAI):文生视频、同步音频, sử dụng高端定价──
- **Runway Gen-5 / GWM-1**(Runway): 图生视频、交互世界──
- **Wan-Video 2.1 / HunyuanVideo**: Open Source từ quản lý:
- **Cosmos / Cosmos-Drive**(NVIDIA): n ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng
- **Genie 3**:研究预览, cần phải nộp đơn truy cập

构建交互世界模型演示时,先使用 Wan-Video保证质量,再叠加潜动作适配器提供交互――自动驾驶仿真则以Cosmos-Drive 作为2026年开放参考――

机器人实践中的技术:

1. 语言目标 → VLM(Qwen3-VL)→ 高层计划。
2. 计划 → 潜动作视频模型 → 想象展开──
3. 展开结果 → 逆动力学模型 → 低层动作──
4. 执行动作 → 将观测反到第 1 步──

## 交付产物(Ship It)

本课产 出:

- `outputs/prompt-video-model-picker.md`Theo nhiệm vụ, phép và chậm trễ, chọn Sora 2 ∼ Runway ∼ Wan ∼ Hunyuan Video hoặc Cosmos ∼
- `outputs/skill-physical-plausibility-checks.md`: định nghĩa kỹ năng kiểm tra tự động, bao gồm các đối tượng tồn tại, trọng lực và liên tục, giao hàng bất kỳ sản xuất video nào trước khi vận hành.

## 练习(Các bài tập)

1. **（简单）**计算 5 秒 360p 视频在补丁 t=2、补丁 h=8、补丁 w=8 时的词元数,推理该规模注意的内存需求──
2. **（中等）**Để thay thế mô hình tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập
3. **（困难）**构建最简单潜动作视频模型: sử dụng任意简单二维游戏的 (frame_t, action_t, frame_{t+1}) 三元组数据集,以动作嵌入为条件训练微型视频 DiT,展示不同动作产生不同后续──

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

## 延伸阅读(Vì tiếp tục đọc)

- [Sora 技术报告（OpenAI）](https://openai.com/index/video-generation-models-as-world-simulators/)
- [Genie：生成式交互环境（Bruce 等，2024）](https://arxiv.org/abs/2402.15391):潜动作世界模型
- [TimeSformer（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)Video: Video Transformer của phân biệt chú ý
- [DreamerV3（Hafner 等，2023）](https://arxiv.org/abs/2301.04104): dùng cho RL của mô hình thế giới
- [Cosmos-Drive-Dreams（NVIDIA，2025）](https://research.nvidia.com/labs/toronto-ai/cosmos-drive-dreams/): lái xe thế giới mô hình
- [2026 年十大视频生成模型（DataCamp）](https://www.datacamp.com/blog/top-video-generation-models)
- [从视频生成到世界模型：综述仓库](https://github.com/ziqihuangg/Awesome-From-Video-Generation-to-World-Model/)
