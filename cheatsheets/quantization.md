---
id: quantization
title: 模型量化格式对比
code: QF
subtitle: 按硬件、推理引擎与负载选型权重格式，涵盖位宽、显存、命令以及容易损失精度的常见陷阱。
hue: 30
sources: phases/10-llms-from-scratch/11-quantization, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/09-production-quantization, phases/11-llm-engineering/08-fine-tuning-lora
source_hash: a4a824ff902ab0d0
---

## 生产量化格式横向对比
type: comparison
span: 2
from: phases/17-infrastructure-and-production/09-production-quantization/docs/en.md

| 维度 | GGUF Q4_K_M | GPTQ | AWQ | FP8 |
|---|---|---|---|---|
| 比特位宽 | 4-5 | 4-8 | 4 | 8 |
| 最佳场景 | CPU、端侧、笔记本 | vLLM 多 LoRA 并发 | 数据中心 GPU 生产环境 | Hopper/Ada/Blackwell 机房 |
| 支持引擎 | llama.cpp, Ollama | vLLM, TGI | vLLM (Marlin-AWQ), TGI | vLLM, TRT-LLM, SGLang |
| vLLM 7B 吞吐 | ~93 tok/s | ~712 tok/s | ~741 tok/s | 未提供数据 |
| 算子核加速 | GPU 上无专用核 | Marlin：比非 Marlin 快 2.6 倍 | Marlin-AWQ：比朴素快 10.9 倍 | Hopper Tensor Core 原生支持 |
| 精度表现 | 4-5 位下接近 BF16 | 需过校准集 | INT4 下 Pass@1 最佳 | 近乎无损 |

## 各格式选用时机
type: tips
from: phases/17-infrastructure-and-production/09-production-quantization/docs/en.md, phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md

- CPU 或端侧推理：选用 GGUF Q4_K_M。
- GPU 服务日常对话且无需挂载 LoRA：选用 AWQ。
- GPU 服务且需多 LoRA 并发：选用带 Marlin 核的 GPTQ。
- 复杂推理类负载：选用 FP8。
- 已验证质量的 Blackwell 数据中心部署：选用 NVFP4 + FP8 KV。
- 单张消费级 GPU 上微调：选用 NF4 基座配合 QLoRA。
- 拿不准选哪个：在每个候选格式上跑 1,000 条样本评测。

## 数值位布局
type: concepts
from: phases/10-llms-from-scratch/11-quantization/docs/en.md, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell/docs/en.md

- **FP32**: 1 符号位、8 指数位、23 尾数位，常用于累加器。
- **BF16**: 1 符号位、8 指数位、7 尾数位，动态范围与 FP32 相同。
- **FP16**: 1 符号位、5 指数位、10 尾数位，最大可表示约 65,504。
- **FP8 E4M3**: 1 符号位、4 指数位、3 尾数位，适合推理权重与激活值。
- **FP8 E5M2**: 1 符号位、5 指数位、2 尾数位，适合训练反向梯度。
- **INT8**: 取值 -128 到 127 共 256 档，需配合缩放因子。
- **INT4**: 仅 16 个离散档位，需用 GPTQ 或 AWQ 保住模型质量。
- **NVFP4**: 4 位浮点，每块共享一个缩放因子，面向 Blackwell 架构。

## 量化与反量化代码
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/11-quantization/code/main.py, phases/10-llms-from-scratch/11-quantization/docs/en.md

```python
def quantize_symmetric(tensor, num_bits=8):
    qmin = -(2 ** (num_bits - 1))  # 8 位下对应 -128
    qmax = 2 ** (num_bits - 1) - 1  # 8 位下对应 127
    abs_max = np.max(np.abs(tensor))  # 逐张量统计：共用一个缩放因子
    if abs_max == 0:
        return np.zeros_like(tensor, dtype=np.int32), 1.0
    scale = abs_max / qmax
    quantized = np.clip(np.round(tensor / scale), qmin, qmax).astype(np.int32)
    return quantized, float(scale)

def dequantize_symmetric(quantized, scale):
    return quantized.astype(np.float64) * scale  # 舍入误差至多为 scale / 2

zero_point = int(np.round(qmin - t_min / scale))  # 非对称量化的零点偏移
```

## Llama 3 70B 实测数据对比
type: comparison
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

| 指标 | FP16 | FP8 | GPTQ INT4 | AWQ INT4 |
|---|---|---|---|---|
| 模型体积 | 140GB | 70GB | 35GB | 35GB |
| 困惑度 (WikiText-2) | 3.12 | 3.14 | 4.32 | 4.18 |
| MMLU 得分 | 79.5% | 79.3% | 77.8% | 78.1% |
| 吞吐量 (A100 tokens/s) | 38 | 55 | 72 | 75 |

## PTQ 与 QAT 对比
type: comparison
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

| 维度 | PTQ（训练后量化） | QAT（量化感知训练） |
|---|---|---|
| 计算成本 | 数分钟到数小时 | 需要完整训练流程 |
| INT8 质量 | 极佳（损失 < 0.1%） | 极佳 |
| INT4 质量 | 配合 GPTQ/AWQ 表现良好（1-3% 损失） | 更优（损失 < 1%） |
| INT2 质量 | 较差 | 部分任务仍可用 |
| 校准数据 | 128-1024 条样本即可 | 需要完整训练数据集 |

## 量化敏感度（从低到高）
type: flow
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

1. **模型权重**: 分布接近零均值高斯，INT4 配合 GPTQ 或 AWQ 可稳定工作。
2. **中间激活值**: 分布更宽且含离群值，使用 INT8 须格外谨慎。
3. **KV 缓存**: 量化误差会在后续所有生成词元上持续累积，建议用 FP8 或 INT8。
4. **注意力 Logits**: Softmax 会指数放大误差，务必保持 FP16。

## HBM 显存预算：70B AWQ 部署
type: architecture
from: phases/17-infrastructure-and-production/09-production-quantization/docs/en.md

```arch
node | w | 1,1 | 模型权重 | ~35 GB INT4 | store
node | kv | 2,1 | KV 缓存 | ~20 GB, 128 x 2k | store
node | act | 3,1 | 激活显存 | ~5 GB | store
node | gpu | 2,2 | H100 80GB | 总计 ~60 GB | gpu
edge | w | gpu |
edge | kv | gpu |
edge | act | gpu |
```

## 量化与部署命令
type: task-table
span: 2
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

| 任务 | 代码 |
|---|---|
| 转换为 GGUF 格式 | `python llama.cpp/convert_hf_to_gguf.py <model> --outtype f16 --outfile <f16>.gguf` |
| 量化为 Q4_K_M | `llama.cpp/build/bin/llama-quantize <f16>.gguf <out>.gguf Q4_K_M` |
| 启动 GGUF 服务 | `llama.cpp/build/bin/llama-server -m <out>.gguf -c 4096 -ngl 99` |
| 配置 GPTQ 参数 | `GPTQConfig(bits=4, group_size=128)` |
| 执行 GPTQ 校准 | `model.quantize(calibration_texts[:128], batch_size=1)` |
| 配置 AWQ 缩放步骤 | `AWQModifier(duo_scaling="both")` |
| 配置 AWQ 量化方案 | `QuantizationModifier(ignore=["lm_head"], scheme="W4A16_ASYM", targets=["Linear"])` |
| 部署 AWQ 或 GPTQ 服务 | `vllm serve <model> --max-model-len 8192` |

## 4 位 QLoRA 基座配置
type: annotated-code
lang: python
from: phases/11-llm-engineering/08-fine-tuning-lora/docs/en.md

```python
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,  # 以 4 位加载并冻结基座权重
    bnb_4bit_quant_type="nf4",  # 按正态分位数划分量化档位
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,  # 将缩放常数二次量化至 fp8
)
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    quantization_config=bnb_config,
    device_map="auto",
)
model = get_peft_model(model, lora_config)  # LoRA 适配器仍以 fp16 训练
```

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/09-production-quantization/docs/en.md, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell/docs/en.md, phases/10-llms-from-scratch/11-quantization/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| HumanEval Pass@1 掉分严重 | 使用通用网页文本做的校准 | 改用同领域分布内数据做校准 |
| 加载 4 位模型后依然 HBM 溢出 | KV 缓存仍占 FP16/FP8 空间 | 统筹预算权重、KV 缓存与激活显存 |
| MATH 推理基准掉了约 3-5 分 | 对推理模型使用了 AWQ INT4 | 改用 FP8 或 BF16 部署推理模型 |
| 7B 模型在 vLLM 仅跑 ~93 tok/s | 用了不适配的引擎跑 GGUF | 改用 llama.cpp 服务 GGUF 格式 |
| 注意力分数分布彻底崩塌 | 将 KV 缓存量化到了 FP4 | 保持 KV 缓存使用 FP8 精度 |
| 朴素 INT4 彻底摧毁模型能力 | 舍入误差不断累积放大 | 改用带校准的 GPTQ 或 AWQ |
| 困惑度增量 > 2.0 | 量化过程出了严重异常 | 核查量化方法配置与缩放因子 |
| NVFP4 上无法挂载 LoRA | 暂不支持 LoRA（2026 年初现状） | 在 vLLM 中改用 GPTQ-Int4 |

## 常见问题
type: qa
from: phases/10-llms-from-scratch/11-quantization/docs/en.md, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell/docs/en.md, phases/17-infrastructure-and-production/09-production-quantization/docs/en.md

- **困惑度增量多少算表现良好？** 控制在 0.5 以内即为优秀。
- **GPTQ 通常需要多少条校准样本？** 128 条样本是常见标准配置。
- **Blackwell 架构的典型配置是什么？** NVFP4 权重与激活、FP8 KV 缓存、FP32 注意力累加器。
- **选 AWQ 还是 GPTQ？** 两者 4 位显存占用相同，主要依据是否需要 LoRA 支持来选。
- **70B 模型转 GGUF Q4_K_M 有多大？** 约占 40GB，在 64GB M3 Max 上可达 10-15 tokens/s。
