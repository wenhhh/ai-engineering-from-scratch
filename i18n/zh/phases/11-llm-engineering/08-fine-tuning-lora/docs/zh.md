# 使用LoRA与QLoRA微调(与LoRA和QLoRA进行精细调节)

> 对于7B模型进行全量微调需要56GB的显存储.你没有这么多的显存储,大多数公司也没有.LoRA只训练不到1%的参数,就能在6GB的显存储中微调与一个模型.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 10 从零实现SFT/DPO循环. 本课将这些循环连接到2026年的PEFT工具套件.

## 学习目标 (学习目标)

- 预训模型的注意力层注入低级适配器矩阵 (A 和 B),实现LoRA──
- 计算LoRA 相比全量微调节省的参数:维度为$d_{\text{model}}$秩为$r$时,训练$2 \cdot r \cdot d$个参数,而不是$d^2$个个
- 使用QLoRA(4位量化基座 + LoRA 适配器)微调模型,使其能够装入消费级GPU 显存.
- 将LoRA权重合并回基座模型部署,并比较无适配器时推理速度.

## 问题问题问题

你有一个基座模型Llama 3 8B,希望它以公司的口吻回复客户支持工单――监督微调(SFT) 可以解决问题,但它存在成本问题――

全量微调更新模型的每个参数――Llama 3 8B 有80亿个参数,fp16 下每个参数占2字节,仅载重需要16GB──训练还需要梯度(16GB)、亚当 优化器状态(动量 + 方差占32GB) 以及激活值──总计:单个8B 模型约需要56GB 显存量──

一张A100 80GB 才刚强装下去了.$3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $为了调整超参数运行10次实验,

扩展到Llama 3 70B 后,数字更惊:仅权重占140GB──你需要一个集群,每次实验费用超过100美元──

还有更深层次的问题――全量微调修改模型的所有权重;如果使用客户支持数据微调,模型的通用能力可能会下降――这被称为灾难性遗忘 (Catastrophic Forgetting):模型在你的任务上变得好,但在其他任务上变得差异――

你需要一个训练参数较少,内存占用较低,不会破坏模型已知的方法.

## 概念:概念

### 低秩适配 (低级适配)

微软的爱德华·胡及其同事于2021年6月发表了LoRA──论文的洞见是:微调中的权重更新具有较低的内在矩阵──不必更新4096x4096 权重矩阵中全部1670万个参数;更新中的有效信息可以由矩阵捕获为16或32个矩阵──

数学表达如下:

```math
y = Wx
```

其中$W$是 $d_{\text{out}} \times d_{\text{in}}$矩阵──对4096x4096的注意力投影,共有16777 216个参数──

洛拉 结$W$,并加入一个低排序分解:

```math
y = Wx + BAx
```

其中$B$的形状为$(d_{\text{out}} \times r)$没有任何$A$为$(r \times d_{\text{in}})$〔名〕$r$远小于$d$平均8/16或32个.

对于$r=16$它们是:
- 原始参数:4096 x 4096 = 16,777,216
- 参数:(4096 x 16) + (16 x 4096) = 65,536 + 65,536 = 131,072
- 缩减后比例:131,072 / 16,777,216 = 0.78%

只有训练0.78%的参数,就能获得95-100%的质量.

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

由于使用高斯随机分布初始化,B初始化为零.因此,LoRA最初的贡献为零,模型从原始行为开始训练,逐渐学习适应.

### 缩放因子:Alpha(规模因素:Alpha)

引入缩放因子$\alpha$控制低排行更新对输出的影响程度:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

当 当$\alpha = r$时,缩放倍数为1x.$\alpha = 2r$随着这种超参数的缩小为2x,它独立于基础学习率,控制了LoRA路径的学习率.

实践建议:
- $\alpha = 2 \cdot \text{rank}$是社区常见约定(原论文多数实验使用 $\alpha = \text{rank}$
- $\alpha = \text{rank}$提供1x缩放,保守但稳定.
- 更高的$\alpha$换句话说,每一步都会变得更大,也会加快收费,也会造成不稳定.

### 在哪些层应用LORA(在哪里应用LORA)

变压器有很多线性层,不必全部添加LoRA.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

多数任务的最佳平衡点是q_proj + v_proj──它针对自注意中的查询和值投影,控制模型关注什么以及提取什么信息──加入MLP层有助于生成代码等复杂任务,但参数翻倍,在比较简单任务上的收益下降──

### 秩的选择(排名选择)

秩子$r$控制适应的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

对于简单任务,$r=4$已能捕获大部分适配──实践中最常选的$r=8$和 $r=16$超过$r=64$很少改善质量,并开始失去洛拉的内存优势.

### 化量化+洛拉(4位量化+洛拉)

华盛顿大学的蒂姆·德特默斯及其同事在2023年5月发表了QLoRA──其思路是将结论的基座模型量化到4位精度,再上传fp16的LoRA适配器──

这大大改变了内存需求:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

罗拉有三项技术贡献:

**NF4（正态浮点 4 位，Normal Float 4-bit）**专为神经网络权重设计的新数据类型――神经网络权重重致敬正态分布――NF4将16个量化级别放在标准正态分布的分位点上,从信息论角度来看,对正态分布数据最优.相比平均4位量化(INT4) 或标准浮动4,它损失的信息更少――

**双重量化（Double quantization）**双重量化将这些常量化为fp8,把开销降至0.1GB──单项虽然小,积累也可观──

**分页优化器（Paged optimizers）**训练长序列时,优化器状态 (Adam 的动量和方差) 可能超出GPU 显存量. 分页优化器利用NVIDIA 统一内存,在显存耗尽时自动将优化器状态转换为CPU RAM,需要时重换.

### 质量问题 (质量问题)

减少参数或量化基座会损害质量吗?多篇论文的结果如下:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$基本的LORA与全量微调差不多于1%$r=16$利率再损失不到百分点.$r=64$基本追平全量微调,同时减少90%内存占用量.

### 实际成本 (实际成本)

在5万个样本上微调 拉马3 8B(3轮次):

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

单张消费级GPU上QLoRA的成本比一顿午餐还低. 这解释了为什么开放权重微调社区在2023年爆发,也解释了下面的每个训练框架为什么在2026年都默认提供QLoRA.

### 2026 年 PEFT 技术(2026 年 PEFT 堆)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则:研究或一次性实验 → PEFT──可重复的生产流水线 → 启动无内核的轴──临时原型 → LLaMA-工厂──

### 合并适配器(融合适配器)

训练后会得到两个部分:结的基座模型和一个小型的LoRA适配器 (通常是10-100MB) 可选择:

1. **保持分离**首先加载基座模型,再加载适配器.

2. **永久合并**计算$W' = W + (\alpha/r) \cdot BA$结果保存为新的完整模型. 合并后大小与原型相同,没有推断开销,也没有适应器需要管理.

服务多个任务 (客服适配器、代码适配器、翻译适配器) 时保持分离;部署单一专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
- **DARE**组合能力的效果出人意料地好――
- **任务算术（Task arithmetic）**直接加减适配器权重. 把代码适配器与数学适配器相加,常能得到两者都擅长的模型.

### 何时不应微调(当不是为了调)

微调是第三选择,而不是第一选择.

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少量样本示例,使用思维链――这不花钱,几分钟就能完成――如果提示词满足了80%的需求,你很可能不需要微调――

**第二：检索增强生成（RAG）。**如果模型需要了解你的特定数据,检索比把知识融入权力更便宜,更容易维护.

**第三：微调（fine-tuning）。**当你需要模型采用提示词无法实现的特定风格,格式或推理模式时使用;需要一致的结构化输出时使用;需要把大模型蒸为小模型时使用;延迟重要且无法承担少量样本提示额外词元时使用.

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

## 动手构建(建造它)

我们使用纯 PyTorch 从零实现 LoRA,不依赖额外库,也没有魔法――你将构建 LoRA 层,将其注入模型、训练模型,再把权重合并回去――

### 第1步:洛拉层 (洛拉层)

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

经过缩放后的随机值初始化,B初始化为零.乘积BA 开始为零,因此模型从原始行为开始.

### 第2步:LoRA 包装的线性层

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

原始线性层被结结,只有LoRA参数(A 和B) 可训练──

### 第3步:向模型注入LoRA (注入LoRA到模型中)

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

在最后模型中的每个参数,再遍历模型树,找到名称匹配目标的线性层,用LoRA 包装版本替换――整个模型中只有LoRA 的A、B矩阵可训练――

### 第4步:统计参数 (数值参数)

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

### 第5步:合并回权重 (重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量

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

合并后LoRA层消失,适配已融入权重,模型大小与原来相同,没有推断开销.

### 第6步:模拟QLoRA 量化(模拟QLoRA量化)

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

这将通过每组 64 个权重映射到 16 个分离级别来模拟 4 位量化.

### 第7步:训练循环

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

### 第8步:完整演示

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

演示创建一个小模型,在两个层中注入LoRA,训练后把重量合并回去.

## 实际使用(使用它)

借助拥抱脸 生态,在真实模型上应用LoRA 约需要20 行代码:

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

对于QLoRA,加入位和字节量化:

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

基座模型现在采用4位存储,LoRA 适应器以fp16 训练,整体可装入6GB 显存储.

使用拥抱面部训练师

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

保存的适配器大小为10-100MB,基座模型不变――你可以在 Hugging Face Hub 分享适配器,无需重新分发完整模型――

## 交付产物(运输它)

本课产出:
- `outputs/prompt-lora-advisor.md`帮助你决定具体任务的 LoRA 秩、目标模块及超参数的提示词──
- `outputs/skill-fine-tuning-guide.md`通过决策树判断何时以及如何微调的技能.

## 练习(练习)

1. **秩消融研究（Rank ablation study）。**分别以排列2、4、8、16、32、64 运行演示,绘制最终损失与排列的关系――找到收益递减点,即排列翻倍不再让损失减半的位置――对256维特征的简单分类任务,该点应在r=8-16左右――

2. **目标模块比较（Target module comparison）。**修改注射_lora,分别只针对层 "0""",2""",4"层"",以及全部三层――每个变体训练20轮,比较收速度和最终损失――这应对实际选择的选择,即项目、项目或所有线性层的决策――

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在量化_到_nf4 / 量化_从_nf4 前后的权重矩阵,计算平均差距,最大绝对差距以及原始与重建权重的相关性──尝试区块_尺寸为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**在不同数据集中 (偶数索引和奇数索引) 上练两个 LoRA 适配器并保存.

5. **合并与未合并推理（Merge vs. unmerged inference）。**对相同的100个输入,比较LoRA模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容量差 1e-5内) ⋅再测试两者推理速度:合并后应略快,因为只需要一次矩阵乘法,而不是两次──

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 胡等,LoRA:大语言模型的低排适配(LoRA:大语言模型的低排适应) (2021):提出低排分解方法的原始论文,在GPT-3 175B 上以低至4的排测试.
- 测量语言模型的高效微调 (QLoRA: 量化语言模型的高效微调) (2023):引入NF4、双重量化、分页优化器,使单张48GB的GPU可以微调65B模型――
- 面的面的态度中 LoRA、QLoRA 及其他参数高效方法的标准库──
- ,TIES-Merging:解决模型合并中的干扰,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290)后的偏好微调阶段,无需奖励模型.
- [TRL 文档](https://huggingface.co/docs/trl/)其他:`SFTTrainer`,我知道.`DPOTrainer`,我知道.`KTOTrainer`及与PEFT/bitsandbytes/Unsloth 集成接口的官方参考.
- [Unsloth 文档](https://docs.unsloth.ai/)让微调吞吐量翻倍,内存减半的融合内核;TRL 底层的性能层.
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/)编程:YAML 配置的多GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
