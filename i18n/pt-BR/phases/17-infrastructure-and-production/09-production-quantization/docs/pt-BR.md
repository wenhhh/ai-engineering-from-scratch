# Produção Quantização:AWQ、GPTQ、GGUF K-quantes、FP8、MXFP4/NVFP4

> O formato quantificado não tem resposta geral, depende do hardware, do serviço motor e da carga de trabalho. GGUF Q4_K_M ou Q5_K_M  através de llama.cpp 和 Ollama CPU principal e de bordo de depósito. Em vLLM, o GPTQ ocupa o mesmo modelo básico para suportar vários LoRA 时, GPTQ 优优. AWQ em conjunto com Marlin-AWQ 内核, alcança cerca de 741 tok/s em um modelo de classe 7B, e INT4 Pass@1 最好, é o 2026 data center default seleção.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，不同格式的显存与吞吐量简化比较)
**Prerequisites:** 阶段 10 · 13（量化基础，Quantization foundations）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Há seis tipos de produção quantificada e suas vantagens para 2026.
- 根据硬件(CPU/GPU、Hopper/Blackwell) 、引擎(vLLM、TRT-LLM、llama.cpp) 和负载(常规聊天、推理过程、多 LoRA) 选择格式──
- 計算所選式省的权重显存,以及未受影响的KV 缓存──
- Diz-se que o fluxo de dados em áreas de quantificação do modelo de degradação de dados de calibração

## 问题背景 (O problema)

量化(Quantization) reduzir o grande armazenamento com HBM 带宽消耗, 正好满足解码需求──FP16 模型权重为140 GB,量化到INT4(AWQ或GPTQ) 后为35 GB,能装入单块H100并留出KV 缓存空间──这是很重要的,因为128并发序列、2k 上下文时,只有KV 缓存就有20-30 GB──

Mas a quantificação não é gratuita. A quantificação intensificada prejudica a qualidade, especialmente o processo de raciocínio.

## 核心概念 (O conceito)

### Os seis formatos)

| 格式 | 位数 | 优势场景 | 引擎 |
|--------|------|-----------|---------|
| GGUF Q4_K_M / Q5_K_M | 4-5 | CPU、边缘设备、笔记本 | llama.cpp, Ollama |
| GPTQ | 4-8 | vLLM 上的多 LoRA | vLLM, TGI |
| AWQ | 4 | 数据中心 GPU 生产服务 | vLLM (Marlin-AWQ), TGI |
| FP8 | 8 | Hopper/Ada/Blackwell 数据中心 | vLLM, TRT-LLM, SGLang |
| MXFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |
| NVFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |

### GGUF:CPU 与边缘默认选择(GGUF  o CPU/edge padrão)

GGUF é um formato de arquivo, e não um esquema quantificado, que irá transformar o K-quantico em Q2_K、Q3_K_M、Q4_K_M、Q5_K_M、Q6_K、Q8_0 embuxado em um mesmo recipiente.

Em vLLM há um custo de produção: 7B  93 tok/s, pois o formato não é voltado para a GPU  内核优化.

### GPTQ:vLLM 上的多 LoRA(GPTQ  multi-LoRA em vLLM)

GPTQ é um algoritmo de quantificação de formação e de preparação.

A vantagem única é que o GPTQ-Int4 em vLLM  suporta LoRA 适配器──如果基础模型上服务 10-50 微调变体,每个作为 LoRA,GPTQ 就是合适路径──截至2026年初,NVFP4 尚不支持 LoRA──

### AWQ: Datacenter GPU 默认选择(AWQ  o datacenter GPU padrão)

激活感知权重化 (Activação-consciente Quantização do Peso) durante a quantização (MQ) protege cerca de 1% do peso mais significativo.

Novo GPU  serviços devem ser escolhidos AWQ, excepto que precise de mais LoRA(GPTQ), ou para a Blackwell FP4(NVFP4)。

### FP8: programa de flexibilidade de mercado (FP8)

8 位浮点,接近无损且支持广泛──Hopper Tensor Core 原生加速 FP8,Blackwell 继承此能力──质量不能妥协的推理过程、医疗、代码生成任务,FP8 é uma escolha segura e padrão de 2026──显存储是INT4的一半,但质量风险低得多──

### MXFP4 / NVFP4:激进的黑威尔格式(MXFP4 / NVFP4 黑威尔侵略)

微缩放 FP4 为每一个权重块设置独立缩放因子──虽然激进,但有黑威尔电压芯硬件加速──相比 FP8,每词元字节数减半,即阶段 17 · 07 的经济收益──

Atenção:
- 2026 尚無 LoRA 支持──
- 推理过程密集负载会出现可见质量下降──
-  deve cada modelo em sua avaliação 

### 校准陷(A armadilha de calibração)

AWQ e GPTQ 需要校准数据集(Calibration dataset), normalmente C4 ou WikiText──代码、医疗、法律等领域模型若用通用网络文本校准,算法会错误决定保护哪些权重,HumanEval 的 Pass@1可能下降几百分点──

O método de modificação é a classificação de dados dentro do campo de uso, geralmente centenas de áreas de amostra são suficientes.

### KV 缓存陷(A armadilha do cache KV)

AWQ vai reduzir o peso de 4 bits, mas KV 缓存独立, ainda é FP16/FP8―70B AWQ 模型的预算:

- 权重: cerca de 35 GB, de 140 GB 量化为INT4──
- 128 并发 × 2k 上下文的 KV 缓存: cerca de 20 GB。
- 激活: cerca de 5 GB.
- 总计: cerca de 60 GB, pode ser instalado em H100 80 GB.

 Após a quantificação do modelo, apenas 4 GB esta simples afirmação foi ignorada em 30 a 50 GB¬¬HBM  orçamento deve ser considerado em geral¬¬

Além disso, KV 缓存量化 (FP8 KV ou INT8 KV) é uma escolha independente, tem seu próprio peso, influencia diretamente a precisão da atenção, não é um custo-benefício.

### AWQ INT4 para o processo de avaliação tem risco ((AWQ INT4 é perigoso para o raciocínio)

O desenvolvimento de código-fonte é claramente influenciado pela quantificação de atividade. A AWQ INT4 em MATH perde cerca de 3 a 5 pontos por cento.

### 2026 年选型指南(2026 guia de escolha)

- CPU/margem de serviço:GGUF Q4_K_M, directamente selecioná-lo.
- GPU 服务、常规聊天、无 LoRA:AWQ。
- GPTQ 搭配 Marlin.
- 推理过程负载:FP8──
- Centro de dados e qualidade de Blackwell já verificado: NVFP4 + FP8 KV
-  não está definido: cada tipo de candidatura é executado em 1.000 样本评估──

```figure
gpu-memory-breakdown
```

## 实际应用(Use It)

`code/main.py`Para diferentes tamanhos do modelo, calcular seis tipos de formações de ocupação de armazenamento (peso + KV + activar) e de tomada relativa, demonstrar quando KV  armazenamento dominante  quando a armazenamento de peso comprimido é planejado, bem como quando FP8 é uma escolha segura 

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?dtype=fp8&users=64)交互示例展示了NVIDIA L4 上的 FP8表现──权重从15.28 GB 降至8.81 GB,KV 池从24.094 增长至142.369 词元,64 并发用户下实测输出吞吐量从250.85 提升至735.91 词元/秒──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-quantization-picker.md` De acordo com o hardware, a dimensão do modelo, o tipo de carga e a tolerância à qualidade, escolher um formato e elaborar um programa de classificação/verificação.

## 练习(Exercícios)

1. 运行 `code/main.py`△70B 模型在 128 并发、2k 上下文下, de todos os formatos HBM total é quanto?
2. Você tem um modelo de código 7B, escolhe o formato e a teoria. Se você errar em tolerância à qualidade, qual é o caminho para a recuperação?
3. 计算医疗领域模型 AWQ 校准所需数据集大小―― Por que os dados não são cada vez melhores?
4. 阅读 Marlin-AWQ 内核论文或发行说明,用三句话解释为何 7B 上 AWQ 达到 741 tok/s,而原始 GPTQ 约 712──
5. Qual é o tempo necessário para manter o peso do AWQ em relação ao FP8 KV?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [VRLA Tech：2026 年 LLM 量化](https://vrlatech.com/llm-quantization-explained-int4-int8-fp8-awq-and-gptq-in-2026/)Comparar com o nível de concentração.
- [Jarvis Labs：vLLM 量化完整指南](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks):: por forma de divisão de volume de produção
- [PremAI：2026 年 GGUF、AWQ、GPTQ 与 bitsandbytes 对比](https://blog.premai.io/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/):逐格式选型──
- [vLLM 文档：量化](https://docs.vllm.ai/en/latest/features/quantization/index.html):支持格式和参数──
- [AWQ 论文（arXiv:2306.00978）](https://arxiv.org/abs/2306.00978):原始 AWQ 形式化描述──
- [GPTQ 论文（arXiv:2210.17323）](https://arxiv.org/abs/2210.17323):原始 GPTQ 形式化描述──
