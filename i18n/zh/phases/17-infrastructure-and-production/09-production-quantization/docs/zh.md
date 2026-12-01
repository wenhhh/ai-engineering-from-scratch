# 生产量化(生产量化):AWQ、GPTQ、GGUF K-量子、FP8、MXFP4/NVFP4

> 量化格式没有通用答案,取决于硬件,服务引擎和工作负载. 通过 llama.cpp 和 Ollama 主导CPU与边缘部署. 在vLLM上需要同一基础模型承载多个LoRA 时,GPTQ占优势. AWQ与Marlin-AWQ内核相配,在7B级模型上达到约741个托克/s,并且INT4 Pass@1 最好的是2026年数据中心默认选择.FP8在Hopper,Ada,Blackwell上仍是中断方案,接近无损的支持广泛.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，不同格式的显存与吞吐量简化比较)
**Prerequisites:** 阶段 10 · 13（量化基础，Quantization foundations）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 谈出六种生产量化格式及其2026年优势场景.
- 根据硬件(CPU/GPU、Hopper/Blackwell) 、引擎(vLLM、TRT-LLM、llama.cpp) 和负载(常规聊天、推理过程、多 LoRA) 选择格式──
- 计算所选格式节省权重显存,以及未受影响的KV缓存.
- 报告指出,导致领域流量量化模型退化的校准数据集陷.

## 问题背景问题

量化(量化) 减少显存与HBM 带宽消耗,正好满足解码需求――FP16的70B模型权重为140GB,量化到INT4(AWQ或GPTQ) 后为35GB,能装入单块H100并留出KV 缓存空间――这很重要,因为128并发序列、2k上下文时,只有KV 缓存就有20-30GB――

但是量化并非免费的. 激进量化会损害质量,特别是推理过程密集任务. 格式与引擎兼容性不同,硬件原生支持的精度也不同.

## 核心概念 (概念)

### 六种格式 (六种格式)

| 格式 | 位数 | 优势场景 | 引擎 |
|--------|------|-----------|---------|
| GGUF Q4_K_M / Q5_K_M | 4-5 | CPU、边缘设备、笔记本 | llama.cpp, Ollama |
| GPTQ | 4-8 | vLLM 上的多 LoRA | vLLM, TGI |
| AWQ | 4 | 数据中心 GPU 生产服务 | vLLM (Marlin-AWQ), TGI |
| FP8 | 8 | Hopper/Ada/Blackwell 数据中心 | vLLM, TRT-LLM, SGLang |
| MXFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |
| NVFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |

### 关键字:CPU 与边缘默认选择

格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格格

在vLLM中有吞吐量代价:7B约93t/s,因为格式不针对GPU内核优化――只有部署目标为CPU/边缘时才使用GGUF,其他情况不用――

###            

马林内核使其在GPU上很快,比非马林GPTQ加快2.6倍;7B约712个/秒.

独特优势是GPTQ-Int4 在vLLM 支持LoRA 适配器――如果基础模型上服务10-50个微调变体,每个作为LoRA,GPTQ就是合适的路径――截至2026年初,NVFP4 尚不支持LoRA――

### 数据中心GPU默认选择 (AWQ 数据中心GPU默认)

激活感知权重化(激活意识权重量化) 在量化期间保护约1% 最显著的权重――马林-AWQ 内核比朴素方案快 10.9倍;7B 约 741 托克/秒,在INT4 格式中通过@1 最佳。

新GPU 服务应选 AWQ,除非需要多 LoRA(GPTQ),或激进Blackwell FP4(NVFP4)。

### 可靠的折中方案 (可靠的中部)

8位浮点,接近无损且支持广泛――Hopper Tensor Core 原生加速FP8,Blackwell 继承这一能力――质量无法妥协的推理过程、医疗、代码生成任务中,FP8是2026年安全默认选择――显存储省是INT4的一半,但质量风险低得多――

### 黑的激进格式 (MXFP4 / NVFP4 黑的侵略性)

微缩小FP4 为每块权重设置独立缩小因子――虽然激进,但有黑电压核心硬件加速――相比FP8,每字元字节数量减半,即阶段17·07的经济收益――

注意事项:
- 2026年初尚无LORA支持
- 推理过程密集负载会出现可见质量下降.
- 必须在自己的评估集验证中进行模型.

### 校准陷 (校准陷)

标准化数据集 (C4或WikiText) 通常是C4或WikiText──代码,医疗,法律等领域的模型若使用通用网络文本校准,算法会错误决定保护哪些权重,HumanEval 的 Pass@1可能下降几百分点──

修复方式是使用领域内数据校准,通常有数百个领域的样本就够了.

### 卡斯存陷 (KV缓存陷)

 AWQ将权重缩小到4位,但KV 缓存独立,仍为FP16/FP8──70B AWQ 模型的预算:

- 权重:约35GB,从140GB 量化为INT4──
- 存储量:约20GB.
- 激活:约5GB
- 总计:约60GB,能装入H10080GB.

模型量化后,只有4GB这种简单的说法忽略了另外30-50GB──HBM预算必须整体考虑──

另外,KV 缓存量化 (FP8 KV 或 INT8 KV) 是独立的选择,有自己的权力,直接影响注意力准确性,并非无代价收益.

### 对于推理过程有风险 (AWQ INT4对推理过程有风险)

思想链、数学、长上下文代码生成都会明显受到激进量化影响──AWQ INT4 在 MATH 上损失约3-5个百分点──推理过程密集负载应交付FP8或BF16,并接受显存成本──

### 2026年选型指南(2026选选指南)

- 处理器/边缘服务:GGUF Q4_K_M,直接选择它.
- 没有任何问题.
- 现在,我们要去做什么?
- 推理过程负载:FP8。
- 黑数据中心且质量已验证:NVFP4 + FP8 KV──
- 无法确定:每种候选人格式运行 1,000 样本评估.

```figure
gpu-memory-breakdown
```

## 实际应用 (使用它)

`code/main.py`根据不同模型规模,计算六种形式的显存占用量 (权重+KV+ 激活) 和相对吞吐量,展示何时KV 缓存主导性"",何时权重压缩划算,以及何时FP8是安全选择――

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?dtype=fp8&users=64)交互示例显示了NVIDIA L4 上的FP8表现──权重从15.28GB降至8.81GB,KV池从24.094增至142.369词元,64并发用户下实测输出吞吐量从250.85提升至735.91词元/秒──

## 交付成果(发送它)

本课产出发 `outputs/skill-quantization-picker.md`△根据硬件,模型规模,负载类型和质量耐受性,选择格式并制定校准/验证计划.

## 练习(练习)

1. 运行`code/main.py`△70B 模型在 128 并发 、2k 上下文下,各格式总HBM是多少?哪种可以装入单块H100 80GB?
2. 你有一个7B代码模型,选择格式并论证. 如果误判质量耐受性,恢复路径是什么?
3. 计算医疗领域模型 AWQ 校准所需数据集大小――为什么数据不越来越好?
4. 阅读Marlin-AWQ 内核论文或发行说明,用三句话解释为何7B 上 AWQ 达到741个单/秒,而原始 GPTQ 约712。
5. 如何保持BF16KV?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| GGUF | “llama.cpp 格式” | 封装 K-quant 变体的文件格式，CPU/边缘默认 |
| Q4_K_M | “Q4 K M” | 4 位 K-quant 中等方案，生产 GGUF 默认 |
| GPTQ | “按字母读 GPTQ” | 带校准的训练后 INT4，vLLM 中支持 LoRA |
| AWQ | “按字母读 AWQ” | 激活感知 INT4，Marlin 内核，INT4 下最佳 Pass@1 |
| Marlin 内核（Marlin kernels） | “快速 INT4 内核” | Hopper 上的定制 INT4 CUDA 内核，加速 10 倍 |
| FP8 | “八位浮点” | Hopper/Ada/Blackwell 上的安全精度默认值 |
| MXFP4 / NVFP4 | “四位微缩放” | Blackwell 的 4 位浮点，逐块缩放因子 |
| 校准数据集（Calibration dataset） | “校准数据” | 用于选择量化参数的输入文本，必须匹配领域 |
| KV 缓存量化（KV cache quantization） | “KV INT8” | 与权重量化独立，影响注意力准确性 |

## 延伸阅读(进一步阅读)

- [VRLA Tech：2026 年 LLM 量化](https://vrlatech.com/llm-quantization-explained-int4-int8-fp8-awq-and-gptq-in-2026/)基准与基准相比
- [Jarvis Labs：vLLM 量化完整指南](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)按格式划分的吞吐量数值.
- [PremAI：2026 年 GGUF、AWQ、GPTQ 与 bitsandbytes 对比](https://blog.premai.io/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/)逐格式选型──
- [vLLM 文档：量化](https://docs.vllm.ai/en/latest/features/quantization/index.html)支持格式和参数
- [AWQ 论文（arXiv:2306.00978）](https://arxiv.org/abs/2306.00978)基本的描述:原始 AWQ 形式化描述
- [GPTQ 论文（arXiv:2210.17323）](https://arxiv.org/abs/2210.17323)基本的信息:
