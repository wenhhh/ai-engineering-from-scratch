---
id: lora-fine-tuning
title: 使用 LoRA 进行微调
code: FT
subtitle: 添加 LoRA 适配器、为 QLoRA 加载 4-bit 基座、掩蔽 SFT 标签、训练、合并与调试。基于 PyTorch、PEFT 与 bitsandbytes。
hue: 310
sources: phases/11-llm-engineering/08-fine-tuning-lora, phases/10-llms-from-scratch/06-instruction-tuning-sft, phases/19-capstone-projects/38-classifier-finetuning, phases/19-capstone-projects/39-instruction-tuning-sft
source_hash: 60af43ccc4316d8c
---

## 常用任务
type: task-table
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/19-capstone-projects/39-instruction-tuning-sft/code/main.py, phases/19-capstone-projects/38-classifier-finetuning/code/main.py

| 任务 | 代码 |
|---|---|
| 为模型添加 LoRA | `model = get_peft_model(model, lora_config)` |
| 显示可训练参数占比 | `model.print_trainable_parameters()` |
| 以 4-bit 加载基座模型 | `BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4")` |
| 统计可训练参数 | `count_parameters(model)` |
| 仅保存适配器权重 | `model.save_pretrained("./lora-adapter")` |
| 将适配器合并回 W | `merge_lora_weights(model)` |
| 在损失中跳过掩蔽标签 | `F.cross_entropy(..., ignore_index=ignore_index)` |
| 仅训练分类头 | `freeze_body(model)` |

## 单层中的 LoRA 路径
type: architecture
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md

```arch
node | x | 1,1 | 输入 x |
node | w | 2,1 | 冻结权重 W | out x in
node | a | 2,2 | A | r x in，高斯初始化
node | b | 3,2 | B | out x r，零初始化
node | s | 4,2 | 缩放 | alpha / r
node | add | 4,1 | 相加 | Wx + 缩放后 BAx
node | y | 5,1 | 输出 y |
node | m | 5,2 | 合并权重 W' | W + (alpha/r) BA
edge | x | w |
edge | x | a |
edge | a | b |
edge | b | s |
edge | w | add |
edge | s | add |
edge | add | y |
edge | s | m | 合并
```

## 从零实现 LoRA
type: annotated-code
lang: python
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/11-llm-engineering/08-fine-tuning-lora/code/lora.py

```python
class LoRALayer(nn.Module):
    def __init__(self, in_features, out_features, rank=8, alpha=16):
        super().__init__()
        self.scaling = alpha / rank  # 缩放因子 alpha / r
        self.A = nn.Parameter(torch.randn(in_features, rank) * (1 / math.sqrt(rank)))
        self.B = nn.Parameter(torch.zeros(rank, out_features))  # BA 初始为零
    def forward(self, x):
        return (x @ self.A @ self.B) * self.scaling  # 缩放后的低秩更新

class LinearWithLoRA(nn.Module):
    # __init__ 包装线性层并构建 self.lora
        for param in self.linear.parameters():
            param.requires_grad = False  # 冻结原权重 W
    def forward(self, x):
        return self.linear(x) + self.lora(x)  # Wx + 缩放后 BAx
```

## 使用 PEFT 进行 QLoRA 微调
type: annotated-code
lang: python
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md

```python
bnb_config = BitsAndBytesConfig(load_in_4bit=True,  # 4-bit 基座权重
    bnb_4bit_quant_type="nf4",  # NF4 量化分级
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True)  # 连同量化缩放因子一起量化
model = AutoModelForCausalLM.from_pretrained("<model>",
    quantization_config=bnb_config, device_map="auto")
lora_config = LoraConfig(task_type=TaskType.CAUSAL_LM, r=16,
    lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "v_proj"])  # 注入 Query 与 Value 投影层
model = get_peft_model(model, lora_config)  # 添加低秩矩阵 A 和 B
model.save_pretrained("./lora-adapter")  # 仅 10-100MB 的适配器文件
```

## 单步 SFT 训练流程
type: flow
from: phases/19-capstone-projects/39-instruction-tuning-sft/docs/en.md, phases/19-capstone-projects/39-instruction-tuning-sft/code/main.py

1. **Template**: 每条样本拼接为 `<INST> instruction <RESP> response`。
2. **Tokenize**: 字节 ID 加上特殊标记 `INST_ID = 256`、`RESP_ID = 257`、`PAD_ID = 258`。
3. **Collate**: `sft_collate` 将每个批次填充至该批最长序列长度。
4. **Mask**: 在指令部分、填充部分及边界位置将标签设为 `-100`。
5. **Forward**: 模型会读取完整序列（包含指令部分）。
6. **Loss**: `shifted_loss` 用位置 i 预测 i+1，并设置 `ignore_index=-100`。
7. **Step**: Adam 更新模型主体参数；每 5 个 epoch 计算一次精确匹配率。

## 核心公式
type: concepts
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/10-llms-from-scratch/06-instruction-tuning-sft/docs/en.md

- **LoRA 前向传播**: $y = Wx + BAx$，其中 $W$ 保持冻结。
- **缩放更新**: $y = Wx + \frac{\alpha}{r} \cdot BAx$
- **参数量**: 秩 $r$ 仅训练 $2 \cdot r \cdot d$ 个参数，而非完整的 $d^2$。
- **计算示例**: 4096x4096 矩阵取 $r=16$ 时，16,777,216 个参数中仅训练 131,072 个，占比 0.78%。
- **权重合并**: $W' = W + (\alpha/r) \cdot BA$。矩阵尺寸不变，推理零额外开销。
- **全量微调显存**: 8B 模型在 fp16 下含梯度与 Adam 状态约需 56GB 显存。

## 默认值
type: defaults
from: phases/11-llm-engineering/08-fine-tuning-lora/outputs/skill-fine-tuning-guide.md, phases/11-llm-engineering/08-fine-tuning-lora/outputs/prompt-lora-advisor.md, phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/10-llms-from-scratch/06-instruction-tuning-sft/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| r | 16 | 大多数任务的稳妥起步值 |
| lora_alpha | 32 | 通常取 2 倍秩；alpha = rank 较为保守 |
| lora_dropout | 0.05 | 数据量低于 5K 条时可设 0.1 |
| target_modules | `["q_proj", "v_proj"]` | 仅在效果不足时扩展到更多层 |
| QLoRA 学习率 | 2e-4 | 高于全量微调的学习率 |
| LoRA fp16 学习率 | 5e-5 | 低于 QLoRA |
| 全量 SFT 学习率 | 2e-5 | Llama 2 Chat 标准，约为预训练的 1/15 |
| Epochs | 1-3 | 轮数过多容易过拟合 |

## 故障排查
type: troubleshooting
from: phases/11-llm-engineering/08-fine-tuning-lora/outputs/skill-fine-tuning-guide.md, phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/10-llms-from-scratch/06-instruction-tuning-sft/docs/en.md, phases/19-capstone-projects/39-instruction-tuning-sft/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| Llama 模型训练出现 NaN 损失 | 未设置 pad token | 显式设置填充 token |
| 损失不下降 | LoRA 学习率过低 | 尝试提高到 2e-4 |
| 训练损失下降但评测效果差 | 过拟合 | 减少轮数、增大 dropout 或扩充数据 |
| 复杂任务表现较弱 | 秩过低或目标模块不够 | 尝试 r=32 或加入 MLP 层 |
| SFT 后通用能力下降 | 学习率过高 | 改用 1e-5 至 5e-5 并训练 1-3 轮 |
| 模型在续写/复述指令部分 | 未设置损失掩码 | 将指令与填充位置标签设为 `-100` |
| 长序列下显存溢出（OOM） | 优化器状态超出 GPU 显存 | 使用 `optim="paged_adamw_8bit"` |

## 缩写词表
type: glossary
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/10-llms-from-scratch/06-instruction-tuning-sft/docs/en.md

- **LoRA**: 低秩自适应（Low-Rank Adaptation）。冻结 W，仅训练 A 和 B。
- **QLoRA**: 量化 LoRA。使用 4-bit NF4 基座配合 fp16 适配器。
- **NF4**: Normal Float 4。按正态分位数划分的 16 个量化级别。
- **PEFT**: Hugging Face 参数高效微调库，支持 LoRA、QLoRA、DoRA 和 IA3。
- **TRL**: Hugging Face 强化/监督微调训练库，提供 SFT、DPO、GRPO、PPO 和 ORPO 训练器。
- **SFT**: 有监督微调（Supervised Fine-Tuning），基于指令与回复配对数据训练。
- **ChatML**: 对话角色格式，使用 `<|im_start|>` 与 `<|im_end|>` 分隔符。
- **Double quantization**: 二次量化，将每个分块的量化缩放因子再量化为 fp8。

## 常见问题
type: qa
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/19-capstone-projects/39-instruction-tuning-sft/docs/en.md, phases/11-llm-engineering/08-fine-tuning-lora/outputs/skill-fine-tuning-guide.md

- **为什么矩阵 B 要零初始化？** 这使 BA 初始为零，训练从基座模型的原始行为平滑起步。
- **alpha 起什么作用？** 它以 alpha / r 的比例独立缩放低秩更新幅度，与基础学习率解耦。
- **应该合并权重还是分开部署？** 同时服务多任务时保持分离，单一固定模型时合并以消除延迟开销。
- **为什么要掩蔽指令部分的损失？** 若不掩蔽，模型会把容量花在预测提示词上，稀释对回复信号的学习。
- **什么时候不该微调？** 提示工程已够用、需要注入实时事实知识（应选 RAG），或样本少于 500 条时。

## 实用建议
type: tips
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md, phases/11-llm-engineering/08-fine-tuning-lora/outputs/skill-fine-tuning-guide.md, phases/19-capstone-projects/38-classifier-finetuning/docs/en.md, phases/10-llms-from-scratch/06-instruction-tuning-sft/docs/en.md

- 按顺序尝试：先做提示工程，再上 RAG，最后才考虑微调。
- 每 100 步在留出集上评测一次，保留验证损失最优的检查点。
- 在 200+ 条留出样本上对比“基座 + 提示词”与“基座 + LoRA”的效果。
- 若只有约 800 条分类样本，可冻结主体仅训练分类头。
- 监控原始文本上的交叉熵损失；若上升超过 10-15%，说明 SFT 过拟合过猛。

## 方法选型
type: command-table
from: phases/11-llm-engineering/08-fine-tuning-lora/outputs/prompt-lora-advisor.md, phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md

| 选择 | 适用条件 |
|---|---|
| 全量微调（7B 约需 56GB） | 显存 >= fp16 模型体积的 2 倍 |
| fp16 基座 LoRA（约需 18GB） | 显存 >= fp16 模型体积 |
| 4-bit 基座 QLoRA（约需 6GB） | 显存 >= 模型体积 / 4 |
| `r=16` | 多领域任务、指令遵循、日常对话 |
| `r=32` | 代码生成、复杂推理、数学任务 |
