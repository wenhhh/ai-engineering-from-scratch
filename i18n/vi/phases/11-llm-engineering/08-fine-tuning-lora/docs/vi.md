# 使用 LoRA 与 QLoRA 微调(Fine-Tuning với LoRA & QLoRA)

> Đối với mô hình 7B, thực hiện các điều chỉnh toàn diện cần 56GB lưu trữ hiển thị. Bạn không có nhiều điều chỉnh hiển thị như vậy, hầu hết các công ty cũng không có. LoRA chỉ tập luyện ít hơn 1% tham số, để có thể điều chỉnh trong mô hình 6GB lưu trữ hiển thị.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 10 Từ zero thực hiện vòng lặp SFT/DPO. 本课将这些循环连接到2026 年的 PEFT 工具套件 (PEFT、TRL、Unsloth、Axolotl、LLaMA-Factory) ⋅

## Học tập mục tiêu (Sự học tập mục tiêu)

- hướng tập luyện mô hình tập trung vào các mô hình tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung
- 计算 LoRA 相比全量微调节省的参数:维度为 $d_{\text{model}}$、秩为 $r$时, huấn luyện $2 \cdot r \cdot d$个参数, thay vì $d^2$个──
- Sử dụng QLoRA(4 位量化基座 + LoRA 适配器) mô hình nhỏ调, để nó có thể được lắp vào mức tiêu thụ GPU 显存──
- Để triển khai, và so sánh với tốc độ suy luận của không phù hợp, LoRA 权重合并回基座模型

## 问题(Vấn đề)

Bạn có một mô hình Llama 3 8B, mong nó có thể giải quyết vấn đề, nhưng nó có vấn đề chi phí.

Lám 3 8B có 80 tỷ tham số, fp16 下 mỗi tham số chiếm 2 字节, chỉ cần tải trọng trọng cần 16GB.

Một张 A100 80GB 才勉强装载下―― 在云服务商那里,两张A100 每小时收费 $3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40: Để điều chỉnh quá trình chạy 10 lần, chưa triển khai bất cứ thứ gì, đã chi 400 đô la.

扩展到Llama 3 70B 后, số lượng hơn đáng kinh ngạc: chỉ có trọng lượng chiếm 140GB.

Có một vấn đề sâu hơn: toàn bộ quyền sở hữu để sửa đổi mô hình; nếu sử dụng dữ liệu hỗ trợ khách hàng, khả năng sử dụng của mô hình có thể giảm.

Bạn cần một cách tập luyện ít hơn, ghi nhớ chiếm đóng ít hơn, và không phá hủy mô hình đã có kiến thức phương pháp.

## 概念(The Concept)

### LoRA:低秩适配 (được thích ứng với cấp thấp)

Edward Hu của Microsoft và đồng nghiệp của ông đã xuất bản vào tháng 6 năm 2021 LoRA。 bài luận của ông:

Số học biểu diễn như sau:

```math
y = Wx
```

Trong số đó $W$ $d_{\text{out}} \times d_{\text{in}}$Đối với 4096x4096 của sự chú ý chiếu, tổng cộng 16.777.216 个参数.

LoRA 结 $W$,并加入一个低排分解:

```math
y = Wx + BAx
```

Trong số đó $B$hình dạng$(d_{\text{out}} \times r)$- Tôi không biết.$A$Vì vậy$(r \times d_{\text{in}})$◯ ◯ ◯$r$远小于 $d$, thường lấy 8 ∼ 16 hoặc 32 ∼

 Đối với $r=16$của 4096x4096 层:
- Các nguyên tố: 4996 x 4096 = 16,777,216
- LoRA 参数:(4096 x 16) + (16 x 4096) = 65,536 + 65,536 = 131,072
- Tỷ lệ giảm sau: 131,072 / 16,777,216 = 0,78%

Chỉ tập 0,78% của các tham số, bạn có thể đạt được 95-100% chất lượng.

```mermaid
graph LR
    X["输入 x"] --> W["冻结的 W (d x d)"]
    X --> A["A (r x d)"]
    A --> B["B (d x r)"]
    W --> Plus["+（合并）"]
    B --> Plus
    Plus --> Y["输出 y"]

    style W fill:#1a1a2e,stroke:#e94560,color:#fff
    style A fill:#0f3460,stroke:#16213e,color:#fff
    style B fill:#0f3460,stroke:#16213e,color:#fff
```

Một sử dụng cao như phân bố bắt đầu, B bắt đầu là không. Vì vậy, LoRA đóng góp ban đầu là không, mô hình bắt đầu tập luyện từ hành vi ban đầu, dần dần học thích ứng.

### 缩放因子: Alpha(Sự mở rộng: Alpha)

LoRA 引入缩放因子 $\alpha$, kiểm soát mức độ ảnh hưởng của sản xuất:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

Khi đó$\alpha = r$时,缩放倍数为 1x.$\alpha = 2r$(常见默认值) khi, nhân số được giảm xuống 2x.

实践建议:
- $\alpha = 2 \cdot \text{rank}$是社区常见约定(原论文多数实验使用 $\alpha = \text{rank}$(■)
- $\alpha = \text{rank}$提供 1x 缩放, bảo quản nhưng ổn định.
- Hơn nữa $\alpha$Có nghĩa là mỗi bước mới hơn, có thể tăng tốc nhận, cũng có thể gây ra bất ổn.

### Trong những tầng nào áp dụng LoRA (Trong đâu áp dụng LoRA)

Transformer có nhiều lớp tính, không cần phải tất cả thêm LoRA.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

Điểm cân bằng tốt nhất của đa số nhiệm vụ là q_proj + v_proj. Nó hướng tới việc tự tập trung vào việc hỏi và dự đoán giá trị, kiểm soát mô hình quan tâm đến gì và lấy thông tin gì.

### 秩的选择(Sử chọn cấp)

秩 $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

Hu 等人 cho biết, đối với đơn giản nhiệm vụ,$r=4$已能捕获大部分适配──实践中最常选 $r=8$和 $r=16$ hơn $r=64$ Khá cải thiện chất lượng,并 bắt đầu mất lợi thế trong bộ nhớ của LoRA.

### QLoRA:4 位量化 + LoRA(4-Bit Quantization + LoRA)

Tim Dettmers của Đại học Washington và các đồng nghiệp của ông đã xuất bản QLoRA vào tháng 5 năm 2023;; suy nghĩ của mình là định lượng mô hình cơ sở kết luận thành độ chính xác 4 điểm, tái lắp đặt LoRA 适配器 fp16.

Điều này đã thay đổi đáng kể nhu cầu bộ nhớ:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

QLoRA có ba công nghệ đóng góp:

**NF4（正态浮点 4 位，Normal Float 4-bit）**: chuyên về các loại dữ liệu mới được thiết kế để trọng lượng mạng thần kinh. NF4 sẽ đặt 16 cấp lượng hóa trên các điểm phân chia của phân bố chuẩn chuẩn chuẩn, theo quan điểm về lý thuyết thông tin, đối với dữ liệu phân bố chuẩn là tốt nhất.

**双重量化（Double quantization）**: định lượng thường tự mình cũng chiếm trong bộ nhớ. Mỗi nhóm 64 个权重需要一个 fp32 缩缩因子,4 字节),7B 模型因此额外占用0.4GB.

**分页优化器（Paged optimizers）**Trong quá trình tập luyện, trạng thái tối ưu hóa máy có thể vượt quá GPU 显存.

### 质量问题 (Tắc vấn chất lượng)

减少参数或量化基座会损害质量吗?多篇论文的结果如下:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$LoRA trên đa số các cơ sở và toàn bộ số lượng nhỏ khác nhau không đến 1%.$r=16$Lệ thống Quá trình Lái Lạc không đến một trăm điểm.$r=64$Quá trình sử dụng kho lưu trữ giảm 90%

### 实际成本(Tài phí thực tế)

Trong 50.000 mẫu trên nhỏ调 Llama 3 8B(3 轮次):

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

单张消费级 GPU trên QLoRA chi phí so với một bữa ăn trưa thấp hơn. Điều này giải thích tại sao cộng đồng quyền mở có thể giảm thiểu sự phát triển vào năm 2023, cũng giải thích tại sao mỗi khuôn khổ đào tạo dưới đây đều được đồng ý cung cấp QLoRA vào năm 2026.

### 2026 年 PEFT 技术(The 2026 PEFT stack)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则: nghiên cứu hoặc một lần thực nghiệm → PEFT──可重复的生产流水线 → 启动 Unsloth 内核的 Axolotl──临时原型 → LLaMA-Factory──

### 合并适配器(Tích ứng hợp nhất)

 tập sau sẽ có hai phần:结的基座模型和一个小型LoRA 适配器(通常10-100MB)。

1. **保持分离**:先加载基座模型,再加载适配器.

2. **永久合并**:计算 $W' = W + (\alpha/r) \cdot BA$, hãy lưu kết quả cho mô hình hoàn chỉnh mới.

服务多个任务 (客服适配器、代码适配器、翻译适配器) khi giữ phân chia;部署单一专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**(Yadav 等,2023): cắt cắt 幅值小的参数, giải quyết符号冲突, tái合并, giảm sự nhiễu giữa các bộ máy thích ứng.
- **DARE**(Yu 等,2023): hợp并前随机丢弃部分适配器参数,并重新缩小其余参数──组合能力的效果出人意料地好──
- **任务算术（Task arithmetic）**Đơn vị: trực tiếp tăng giảm trọng lượng của bộ điều chỉnh.

### 何时不应微调 (Khi không phải để Fine-Tune)

微调 là lựa chọn thứ ba, chứ không phải lựa chọn đầu tiên.

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少样本示例,使用思维链――这不花钱,几分钟就能完成――如果提示词已经满足80%需求,你很可能不需要微调――

**第二：检索增强生成（RAG）。**Nếu mô hình cần hiểu dữ liệu cụ thể của bạn, thì việc tìm kiếm thông tin trong công nghệ sẽ dễ dàng hơn.

**第三：微调（fine-tuning）。**Khi bạn cần mô hình sử dụng lời khuyên không thể thực hiện khi sử dụng phong cách, hình thức hoặc mô hình suy luận cụ thể; khi sử dụng kết cấu kết hợp khi sử dụng; khi sử dụng mô hình lớn để sử dụng mô hình nhỏ; khi trì hoãn và không thể chịu đựng ít lời khuyên hơn khi sử dụng.

```mermaid
graph TD
    Start["需要改善模型行为？"] --> PE["尝试提示词工程"]
    PE -->|"有效"| Done["交付"]
    PE -->|"还不够"| RAG["需要外部知识？"]
    RAG -->|"是"| RAGBuild["构建 RAG 流水线"]
    RAG -->|"否，需要改变风格/格式"| FT["使用 LoRA/QLoRA 微调"]
    RAGBuild -->|"有效"| Done
    RAGBuild -->|"还需要改变风格"| FT
    FT --> Done

    style Start fill:#1a1a2e,stroke:#e94560,color:#fff
    style Done fill:#0f3460,stroke:#16213e,color:#fff
```

```figure
lora-params
```

## 动手构建(Xây dựng nó)

Chúng tôi sử dụng PyTorch tinh khiết từ không để thực hiện LoRA, không phụ thuộc vào kho dư thừa, cũng không có phép thuật. Bạn sẽ xây dựng tầng LoRA, đưa nó vào mô hình, mô hình đào tạo, đưa trọng lượng lại và quay lại.

### 第 1 步: LoRA 层 (Lớp LoRA)

```python
import torch
import torch.nn as nn
import math

class LoRALayer(nn.Module):
    def __init__(self, in_features, out_features, rank=8, alpha=16):
        super().__init__()
        self.rank = rank
        self.alpha = alpha
        self.scaling = alpha / rank

        self.A = nn.Parameter(torch.randn(in_features, rank) * (1 / math.sqrt(rank)))
        self.B = nn.Parameter(torch.zeros(rank, out_features))

    def forward(self, x):
        return (x @ self.A @ self.B) * self.scaling
```

Một sử dụng thu nhỏ sau khi tự nhiên bắt đầu, B bắt đầu là 0, b.

### 第 2 步:LoRA 包装的线性层(LoRA-Wrapped Linear Layer)

```python
class LinearWithLoRA(nn.Module):
    def __init__(self, linear, rank=8, alpha=16):
        super().__init__()
        self.linear = linear
        self.lora = LoRALayer(
            linear.in_features, linear.out_features, rank, alpha
        )

        for param in self.linear.parameters():
            param.requires_grad = False

    def forward(self, x):
        return self.linear(x) + self.lora(x)
```

Đường nguyên thủy được kết hợp, chỉ có LoRA 参数(A 和 B) có thể đào tạo。

### 第 3 步:向模型注入 LoRA (Đan vào LoRA vào mô hình)

```python
def inject_lora(model, target_modules, rank=8, alpha=16):
    for param in model.parameters():
        param.requires_grad = False

    lora_layers = {}
    for name, module in model.named_modules():
        if isinstance(module, nn.Linear):
            if any(t in name for t in target_modules):
                parent_name = ".".join(name.split(".")[:-1])
                child_name = name.split(".")[-1]
                parent = dict(model.named_modules())[parent_name]
                lora_linear = LinearWithLoRA(module, rank, alpha)
                setattr(parent, child_name, lora_linear)
                lora_layers[name] = lora_linear
    return lora_layers
```

Trước kết luận trong mô hình, lặp lại cây mô hình, tìm tên phù hợp với mục tiêu của lớp tính, thay thế với LoRA  gói phiên bản.

### 第 4 步:统计参数(Định nghĩa đếm)

```python
def count_parameters(model):
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    frozen = total - trainable
    return {
        "total": total,
        "trainable": trainable,
        "frozen": frozen,
        "trainable_pct": 100 * trainable / total if total > 0 else 0
    }
```

### 第 5 步:合并回权重(Merge Weights Back)

```python
def merge_lora_weights(model):
    for name, module in model.named_modules():
        if isinstance(module, LinearWithLoRA):
            with torch.no_grad():
                merged = (
                    module.lora.A @ module.lora.B
                ) * module.lora.scaling
                module.linear.weight.data += merged.T
            parent_name = ".".join(name.split(".")[:-1])
            child_name = name.split(".")[-1]
            if parent_name:
                parent = dict(model.named_modules())[parent_name]
            else:
                parent = model
            setattr(parent, child_name, module.linear)
```

合并后 LoRA 层 biến mất, thích ứng đã được tích tụ trọng lượng, mô hình lớn giống như nguyên thủy, không có lý do để mở bán.

### 第 6 步:模拟 QLoRA 量化(Chim định lượng QLoRA)

```python
def quantize_to_nf4(tensor, block_size=64):
    blocks = tensor.reshape(-1, block_size)
    scales = blocks.abs().max(dim=1, keepdim=True).values / 7.0
    scales = torch.clamp(scales, min=1e-8)
    quantized = torch.round(blocks / scales).clamp(-8, 7).to(torch.int8)
    return quantized, scales

def dequantize_from_nf4(quantized, scales, original_shape):
    dequantized = quantized.float() * scales
    return dequantized.reshape(original_shape)
```

Thông qua đó, mỗi nhóm sẽ được 64 trọng lượng được chiếu lên 16 cấp độ phân tán để mô phỏng 4 bit định lượng.

### 第7 步: training loop (trình tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập

```python
def train_lora(model, data, epochs=5, lr=1e-3, batch_size=4):
    optimizer = torch.optim.AdamW(
        [p for p in model.parameters() if p.requires_grad], lr=lr
    )
    criterion = nn.MSELoss()

    losses = []
    for epoch in range(epochs):
        epoch_loss = 0.0
        n_batches = 0
        indices = torch.randperm(len(data["inputs"]))

        for i in range(0, len(indices), batch_size):
            batch_idx = indices[i:i + batch_size]
            x = data["inputs"][batch_idx]
            y = data["targets"][batch_idx]

            output = model(x)
            loss = criterion(output, y)

            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item()
            n_batches += 1

        avg_loss = epoch_loss / n_batches
        losses.append(avg_loss)

    return losses
```

### 第8 步:完整演示(Full Demo)

```python
def demo():
    torch.manual_seed(42)
    d_model = 256
    n_classes = 10

    model = nn.Sequential(
        nn.Linear(d_model, 512),
        nn.ReLU(),
        nn.Linear(512, 512),
        nn.ReLU(),
        nn.Linear(512, n_classes),
    )

    n_samples = 500
    x = torch.randn(n_samples, d_model)
    y = torch.randint(0, n_classes, (n_samples,))
    y_onehot = torch.zeros(n_samples, n_classes).scatter_(1, y.unsqueeze(1), 1.0)

    data = {"inputs": x, "targets": y_onehot}

    params_before = count_parameters(model)

    lora_layers = inject_lora(
        model, target_modules=["0", "2"], rank=8, alpha=16
    )

    params_after = count_parameters(model)

    losses = train_lora(model, data, epochs=20, lr=1e-3)

    merge_lora_weights(model)
    params_merged = count_parameters(model)

    return {
        "params_before": params_before,
        "params_after": params_after,
        "params_merged": params_merged,
        "losses": losses,
    }
```

演示 tạo một mô hình nhỏ, đâm vào LoRA trong hai tầng, tập luyện sau tập tập tập trung trọng lượng. Trong thời gian tập tập LoRA, số tham số có thể tập trung từ toàn xuống khoảng 1%, tập hợp sau tập trung tái tạo cấu trúc ban đầu.

## 实际使用(Tận dụng nó)

借助 Hugging Face 生态, trong thực tế mô hình áp dụng LoRA 约需 20 行代码:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import LoraConfig, get_peft_model, TaskType

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "v_proj"],
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
```

Đối với QLoRA, thêm bit vàbytes 量化:

```python
from transformers import BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    quantization_config=bnb_config,
    device_map="auto",
)

model = get_peft_model(model, lora_config)
```

Đó là cách.  Tập luyện vòng lặp và dữ liệu dòng chảy không thay đổi.  基座模型现在采用4位存储,LoRA 适配器以fp16 训练,整体可装入6GB 显存量.

Sử dụng Hugging Face Trainer 训练:

```python
from transformers import TrainingArguments, Trainer
from datasets import load_dataset

dataset = load_dataset("tatsu-lab/alpaca", split="train[:5000]")

training_args = TrainingArguments(
    output_dir="./lora-llama",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_strategy="epoch",
    optim="paged_adamw_8bit",
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()

model.save_pretrained("./lora-adapter")
```

保存的适配器大小为10-100MB,基座模型不变──你可以在 Hugging Face Hub 分享适配器,无需重新分发完整模型──

## 交付产物(Ship It)

本课产 出:
- `outputs/prompt-lora-advisor.md`: giúp bạn cho các nhiệm vụ cụ thể quyết định LoRA 秩、目标模块及超参数的提示词。
- `outputs/skill-fine-tuning-guide.md`: dạy cho cơ thể thông minh thông qua quyết định quyết định khi nào và làm thế nào để điều chỉnh kỹ năng.

## 练习(Các bài tập)

1. **秩消融研究（Rank ablation study）。**phân biệt với thứ 2、4、8、16、32、64 运行演示, vẽ kết quả mất mát với thứ thứ 6, tìm điểm giảm lợi nhuận, tức là thứ 2, tăng gấp đôi không làm mất một nửa vị trí, đối với 256 维特征 đơn giản phân loại nhiệm vụ, điểm này nên ở r=8-16 左右.

2. **目标模块比较（Target module comparison）。** sửa đổi inject_lora, phân biệt chỉ đối với lớp "0""", chỉ đối với lớp 2""", chỉ đối với lớp "4" và toàn bộ ba tầng.

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在量化_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均差、最大绝对差以及原始与重重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**Trong các tập hợp dữ liệu khác nhau (trên tập số liệu và số liệu không thường) tập luyện hai LoRA 适配器并保存── chỉ tải một lần mô hình cơ sở, sau đó chuyển đổi bộ điều chỉnh, xác nhận hai người tạo ra các đầu vào khác nhau.

5. **合并与未合并推理（Merge vs. unmerged inference）。**Đối với cùng 100 đầu vào, so sánh LoRA 模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容差 1e-5 内) ・再测试两者推理速度:合并后应略快,因为 chỉ cần một矩阵乘法, chứ không phải hai lần。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 低秩适配（LoRA） | “高效微调” | 冻结基座权重，训练两个小矩阵 A、B，其乘积近似完整权重更新 |
| 量化 LoRA（QLoRA） | “在笔记本上微调” | 以 4 位 NF4 加载基座，在其上以 fp16 训练 LoRA 适配器，使 7B 微调可在 6GB 显存内完成 |
| 秩（Rank，r） | “模型能学多少” | A、B 矩阵的内维度；控制表达能力与参数量的权衡 |
| Alpha | “LoRA 学习率” | 应用于 LoRA 输出的缩放因子；$\alpha/r$ 缩放适配对最终输出的贡献 |
| 正态浮点 4 位（NF4） | “4 位量化” | 量化级别位于正态分布分位点的 4 位数据类型，对神经网络权重最优 |
| 适配器（Adapter） | “训练得到的小部分” | 独立保存为文件（10-100MB）的 LoRA A、B 矩阵，可加载到基座模型的任意副本上 |
| 目标模块（Target modules） | “在哪些层使用 LoRA” | 注入 LoRA 适配器的特定线性层（q_proj、v_proj 等） |
| 合并（Merging） | “融入进去” | 计算 $W + (\alpha/r) \cdot BA$ 并替换原始权重，消除推理时适配器开销 |
| 分页优化器（Paged optimizers） | “训练别 OOM” | GPU 显存耗尽时，将优化器状态（Adam 动量、方差）卸载到 CPU |
| 灾难性遗忘（Catastrophic forgetting） | “微调破坏了其他一切” | 更新全部权重导致模型失去先前学会的能力 |

## 延伸阅读(Vì tiếp tục đọc)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: Low-Rank Adaptation of Large Language Models)(2021): đề xuất bài luận ban đầu về phương pháp phân giải thấp, trong GPT-3 175B 上以低至 4 的秩测试──
- Dettmers 等,QLoRA:量化语言模型的高效微调(QLoRA: hiệu quả điều chỉnh các mô hình ngôn ngữ được định lượng)(2023): giới thiệu NF4、双重量化、分页优化器,使单张 48GB GPU có thể微调 65B 模型──
- PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- Yadav 等,TIES-Merging: solve模型合并中的干扰(TIES-Merging: Solving Interference When Merging Models)(2023): trong tình huống không giảm chất lượng组合多个 LoRA 适配器的技术。
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290):DPO 推导;SFT 后偏好微调阶段, không cần thiết
- [TRL 文档](https://huggingface.co/docs/trl/)- Có thể là:`SFTTrainer``DPOTrainer``KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/):让微调吞吐量翻倍、内存减半的融合内核;TRL 底层性能层
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/):YAML 配置的多 GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
