# ControlNet、LoRA 与条件控制(ControlNet, LoRA & Conditioning)

> Chỉ dựa trên văn bản, kiểm soát tín hiệu là rất khó khăn. ControlNet 让你克隆预训扩散模型, sử dụng độ sâu图,姿态骨架,涂或边缘图引导它. LoRA 让你只训练1000万参数,就能微调200亿参数的模型.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题(Vấn đề)

Những người phụ nữ mặc đỏ                                                                                                                                                                                                                                                            

Để mỗi tín hiệu (~gestition, depth, canny, split) từ 0 training new condition model, cost over high. Bạn muốn kết thúc SDXL 骨干 2.6B 参数, thêm một mạng nhỏ bên cạnh điều kiện đọc, để nó thúc đẩy các đặc điểm trung gian của xương.

Bạn cũng muốn dạy mô hình mới khái niệm ((( mặt bạn、 sản phẩm、风格), không tập trung vào toàn bộ mô hình, mong muốn tăng số lượng nhỏ 100 lần.

ControlNet + LoRA + 文本,就是 2026 年的实践者工具箱──多数生产图像流水线将在SDXL/SD3/Flux基模型上叠加 2 至 5 个 LoRA、1 至 3 个 ControlNet 和一个 IP-Adapter──

## 概念(The Concept)

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### ControlNet(Zhang 等,2023)(ControlNet (Zhang et al., 2023))

取预训练 SD,*克隆* U-Net's编码器半部,结原网络──训练克隆网络接收额外条件输入(边缘、深度、姿态)──通过*零卷积(Zero Convolution) *跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量)。

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化 nghĩa là ControlNet từ恒等作用开始,训练前也不会破坏原模型──用标准扩散损失,在1M组提示词、条件、图像) 三元组上训练──

Các mô hình ControlNet như các mô hình phụ trợ nhỏ giao dịch:

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### LoRA(Hu 等,2021)(LoRA (Hu et al., 2021))

Đối với bất kỳ lớp tính trên mô hình$W \in \mathbb{R}^{d \times d}$,结 $W$并加入低排增量:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

Trong số đó $r \ll d$ chú ý thường dùng ở mức 4 đến 16, trọng lượng nhỏ điều chỉnh ở mức 64 đến 128 $2 \cdot d \cdot r$, thay vì $d^2$✿SDXL 注意力若 $d=640$$r=16$, mỗi bộ điều chỉnh là 20k 参数 thay vì 410k, ít hơn 20 lần.

推理时可以缩小Lora:$W' = W + \alpha \cdot B A$$\alpha = 0.5\text{-}1.5$Nhiều LoRA có thể được lắp đặt, nhưng vẫn cần lưu ý rằng chúng sẽ không liên kết.

### IP-Adapter ((Ye 等,2023) ((IP-Adapter (Ye et al., 2023)))

Một bộ chuyển đổi văn bản bên ngoài cũng nhận được hình ảnh * điều kiện của một bộ chuyển đổi nhỏ. Sử dụng CLIP 图像编码器 để tạo hình ảnh từ ngữ.

## 组合矩阵(Matrix khả năng so sánh)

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

## 动手实现(Construit It)

`code/main.py`Trong một chiều, có hai cơ chế:

1. **LoRA。**结预训线性层 $W$❖                                                                                                                                                                                                    $BA$,使 $W + BA$匹配 mục tiêu 线性层――展示 $r = 1$足以完美学习秩为 1 的修正──

2. **轻量 ControlNet。**Một mô hình cơ bản  dự đoán, cộng với đọc thêm tín hiệu  bên cạnh mạng ;; bên cạnh đầu ra từ khởi nghiệp thành 0 của có thể học được mô hình  kiểm soát 

### 第 1 步:LoRA 数学(Bước 1: LoRA toán học)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### 第 2 步:零初始化侧支网络(Bước 2: mạng bên không-init)

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

第0 步输出与基模型完全相同.`gate`, sẽ không xảy ra thảm họa.

## 常见陷(Thân thủng)

- **LoRA 缩放过大。** $\alpha = 2$Hoặc$\alpha = 3$Thực hành tăng cường hiệu quả thường gặp, nhưng sẽ tạo ra quá nhiều kiểu hóa hoặc sản xuất bị hư hỏng.$\alpha \le 1.5$
- **ControlNet 权重冲突。**姿态 ControlNet 和深度 ControlNet đều sử dụng trọng lượng 1.0, thường sẽ quá kiểm soát.
- **LoRA 用错基模型。**SDXL LoRA trong SD 1.5 上因注意力维度不匹配而静默无效──diffuser 0.30+ 会警告──
- **文本反演漂移。**Trong một điểm kiểm tra tập từ từ được chuyển sang điểm kiểm tra khác sẽ bị di chuyển nghiêm trọng.
- **LoRA 权重合并与存储。**Có thể tăng LoRA  vào cơ sở mô hình trọng lượng để tăng tốc tính toán $\alpha$                                                                                                                                                                                                                                                              

## 实际应用( Sử dụng nó)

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

## 交付成果(Ship It)

保存 `outputs/skill-sd-toolkit-composer.md` kỹ năng nhận nhiệm vụ:                                                                                                                                                                                                                                                           

## 练习(Các bài tập)

1. **简单。**Trong `code/main.py`Trung tướng LoRA 秩 `r`Từ 1 变 đến 4 ⋅ nào có thể chính xác phù hợp với mục tiêu tăng của 2 ̊?
2. **中等。**针对 2 mục tiêu thay đổi phân biệt tập luyện LoRA, cùng tải và hiển thị sự tương tác.
3. **困难。**用 diffuser 叠加 SDXL-base + Canny-ControlNet(权重 0.8) + 风格 LoRA($\alpha$0.8) + IP-Adapter(权重 0.6);;改变组合权重,测量弗雷歇起始距离(FID) 与提示词遵循的权衡──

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

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(Lưu ý sản xuất: LoRA swaps, ControlNet lanes, dịch vụ cho nhiều người thuê)

Trong một bài báo về các vấn đề về các chương trình học tập và các chương trình học tập, các chuyên gia đã thảo luận về các tình huống của LLM trong quá trình tiếp tục xử lý với LoRAX/S-LoRA:

- **热切换 LoRA，不合并。**sẽ$W' = W + \alpha \cdot B \cdot A$                                                                                                                                                                                                                                                              $\alpha$和基模型──将 LoRA 作为排列 r 增量热驻留显存;diffuser 提供 `pipe.load_lora_weights()`+ `pipe.set_adapters([...], adapter_weights=[...])`,逐请求激活──切换成本是 `2 · d · r · num_layers`个权重,MB 级, mất thời gian không đến một giây.
- **ControlNet 是第二条注意力通路。**克隆编码器与基模型并行运行──两个权重分为 1.0 的控制网, nghĩa là mỗi bước tăng lên hai lần chuyển tiếp truyền tải, không phải là một lần cộng并传播──批量大小余量按平方下降──每活跃控制网 预算约1.5倍单步成本──
- **LoRA 也量化。**基模型量化后(见第07 课,8GB 上的流),LoRA 增量也能良好量化为8位或4位;;量化低排适应(Quantized LoRA,QLoRA)式加载允许在4位 流 基模型上叠加5至10 LoRA,而不爆内存;;

Tương tự: Niels' Flux-on-8GB  sổ tay sẽ được định lượng thành 4 điểm; được sử dụng trên mô hình định lượng`weight_name="pytorch_lora_weights.safetensors"`叠加风格 LoRA(`pipe.load_lora_weights("user/style-lora")`) vẫn có thể vận hành. Đây là chương trình giao dịch của hầu hết các tổ chức SaaS vào năm 2026

## 延伸阅读(Vì tiếp tục đọc)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)ControlNet:
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685)LoRA, ban đầu được sử dụng cho LLM, sau đó được chuyển sang phổ biến.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721): IP-Adapter
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453):Leher of ControlNet 替代方案。
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)Đường mơ.
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet): Reference流水线。
