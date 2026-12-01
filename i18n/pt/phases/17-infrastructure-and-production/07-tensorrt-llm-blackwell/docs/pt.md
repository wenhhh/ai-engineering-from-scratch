# 硬件专用推理编译(Hardware-Specialized Inference Compilation):Blackwell 上的FP8与NVFP4

> 硬件专用推理编译以可移植性换吞吐量──仅支持 NVIDIA、针对Blackwell 调优的TensorRT-LLM, é um exemplo bem claro de este peso obter retorno──2026 Q1-Q2,SemiAnalysis InferenceX em GB200 NVL72 编排的Dynamo 上测得:120B 模型每百万词元成本为$0.012，而 H100 + vLLM 为 $O FP8 continua a ser o chave para o KV 缓存和注意内核, pois eles precisam de seu alcance dinâmico; NVFP4(4 微缩放,Microscaling) processar peso e ativação; Multi-token prediction, MTP) e pre-fill/decode segregação reaprecia 2-3 dias 收益.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化 FP8/NVFP4 显存与成本计算器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 13（量化，Quantization）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Explicação de por que o poder de usar NVFP4 ,FP8  em KV 缓存和注意仍关键
- 计算前沿模型在BF16、FP8、NVFP4 下的HBM 占用,分析节省来自哪里──
- Exposição: R.A.R.A.R.A.
- 判断何时值得接受 TRT-LLM 的 NVIDIA 锁定, para obter uma diferença de custo 7 vezes maior do que Hopper 上 vLLM 

## 问题背景 (O problema)

A resposta depende de quatro níveis de seleção: hardware代际: Hopper H100/H200 ou Blackwell B200/GB200) 精度(BF16 → FP8 → NVFP4) 服务引擎(vLLM、SGLang、TRT-LLM), bem como编排方式(普通、分离式、Dynamo) ⋅

Hopper 加 vLLM 上,120B 混合专家(Mixura de Especialistas, MoE)模型 per milion palavras元约 $0.09；Blackwell 加 TRT-LLM + Dynamo 上，同一模型约 $0,012,便宜 7 倍──差距部分来自硬件:Blackwell 单 GPU LLM 吞吐量为Hopper的11-15 倍;部分来自技术:FP4 权重、MTP 草稿、预填充/解码分离,以及用于MoE 专家通信的NVLink 5 全互连通信(All-to-all)

O objetivo da aula é compreender o número de diferenças entre as diferentes tecnologias e as escolhas que contribuem.

## 核心概念 (O conceito)

### Por que FP8  ainda é KV 缓存的最低精度(Por que FP8 ainda é o piso para cache KV)

O erro comum de 2026 é pensar que o NVFP4 se aplica a todos os lugares, na realidade não é o caso.

NVFP4 ((2025-2026) aplica-se ao peso e à atividade. A micro-agregação para cada bloco de peso fornece um fator de agregação independente, fazendo com que os pequenos blocos cobram diferentes níveis de movimento, evitando a perda de agregação de volume.

典型 Blackwell 配置:

- 权重:NVFP4,4 位微缩放──
- 激活:NVFP4──
- KV 缓存:FP8──
- Nota: FP32, garantir suavidade máxima  estabilidade.

### TRT-LLM 使用的 Blackwell 专属原语(Os primitivos específicos de Blackwell que o TRT-LLM usa)

- **首日 FP4 权重（Day-0 FP4 weights）**Modelo de serviço: modelo de serviço: diretamente emissão FP4 权重,TRT-LLM 无需训练后转换即可载;FP4 不需要 AWQ / GPTQ 步骤。
- **多词元预测（MTP）**O processo de desenvolvimento de um sistema de ensino superior é o mesmo que o de EAGLE (fase 17 · 05) mas integrado na formação de um sistema de ensino superior.
- **分离式服务（Disaggregated serving）**O código está localizado em uma GPU independente, através de NVLink ou InfiniBand 传输 KV 缓存, com Dynamo 阶段 17 · 20)理念相同──
- **全互连通信原语（All-to-all communication primitives）**A NVLink 5 vai colocar o MoE 专家通信延迟降至Hopper's三分之一,TRT-LLM's MoE 内核为此调优──
- **NVFP4 + MXFP8 微缩放（Microscaling）**O Blackwell Tensor Core usa hardware acelerado para processamento de fatores.

### 应记住的数值 (Os números que você deve memorizar)

- HGX B200 通過 TRT-LLM 运行 GPT-OSS-120B: $0.02/M 词元。
- GB200 NVL72 通過Dynamo 编排 TRT-LLM: $0.012/M 词元。
- 可比负载下 H100 + vLLM: cerca de $0,09/M 词元。
- O TRT-LLM de 2026 tr tr três meses  actualização traz 2,8 倍吞吐量──
- Blackwell 单 GPU LLM 吞吐量为Hopper的11-15 倍──
- MLPerf Inference v6.0(2026 年 4 月):Blackwell 在每项提交任务中占优──

### FP4 实际付出的质量代价(O que o FP4 realmente custa em qualidade)

NVFP4  muito ativo. Em processos de cálculo intenso, como a geração de código, o peso do FP4 pode causar uma diminuição visível.

规则是: compromissos de adotar NVFP4 权重前, deve verificar a qualidade da tarefa em seu próprio conjunto de avaliação.

### Por que é NVIDIA  bloqueio de decisão ((Por que é uma decisão NVIDIA-bloqueio)

TRT-LLM é C++ + CUDA + 闭源内核, modelo precisa de ser dirigido a GPU específica SKU 编译―― não suporta AMD、Intel ou ARM。 Se a estratégia de infraestrutura exige mais fornecedores, TRT-LLM 服务层就不可行; você ainda pode usar vLLM 服务在混合硬件上――

### 2026 年实践方案 (receita prática de 2026)

Quando o orçamento anual for atingido em US$ 100 milhões, continue a usar Hopper + vLLM 会错失 7-10 倍收益──将主要成本负载迁移到Blackwell + TRT-LLM + Dynamo, experimental layer retendo H100 + vLLM, para garantir a velocidade de produção dos modelos.

### O prémio de desagregação)

阶段 17 · 20 深入介绍 TRT-LLM's分离式服务,即独立预填池与解码池──Blackwell 上收益叠加:FP4 权重 × MTP 加速 × 分离式放置 × 缓存感知路由──7 倍数值假设使用这套完整技术──

```figure
pipeline-parallel
```

## 实际应用(Use It)

`code/main.py`計算模型在三套技术上 HBM 占用、内存带宽限时的解码吞吐量和每百万词元美元成本:H100 + BF16 + vLLM、H100 + FP8 + vLLM、B200 + NVFP4/FP8 + TRT-LLM──运行它,查看叠加效应及每项变化对差距的贡献──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-trtllm-blackwell-advisor.md` De acordo com a carga, a dimensão do modelo e a quantidade de palavras do ano, julgar se Blackwell + TRT-LLM vale a pena aceitar a NVIDIA  lock 

## 练习(Exercícios)

1. 运行 `code/main.py` O volume de 120B MoE, calculado H100 BF16、H100 FP8、B200 NVFP4/FP8 de 30%, é o volume de volume de 120B MoE, calculado H100 BF16、H100 FP8、B200 NVFP4/FP8 de 30%, e o volume de volume de 120B MoE, calculado H100 BF16、H100 FP8、B200 NVFP4/FP8 de 30%, é o volume de volume de 120B MoE, calculado H100 BF16、H100 BF16、H100 BF16, calculado H100 BF16, calculado H100 BF160, calculado H100 BF160, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, calculado H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H100, ou H200, ou H200, ou H200, ou H200, ou H200, ou H200, ou H200, ou H200, ou H200, ou H200
2. 客户每年在H100 + vLLM 上花$2M──假设经济性相差 7x,为12个月内摊销TRT-LLM 迁移成本,需要购买多少块Blackwell GPU 才能达到亏平衡?
3. A NVFP4  Peso de transferência, MATH  Precisão de taxa de redução 3 个百分点── dá dois rotos de recuperação: Qualidade prioridade reter FP8  Peso de transferência, custo prioridade áreas de data
4. 阅读MLPerf v6.0 推理结果── Qual é a menor diferença entre Blackwell e Hopper?
5. 計算 405B 模型在 NVFP4 权重、FP8 KV 缓存、128k 上下文下需要的HBM──单个GB200 NVL72 节点能否容纳?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| FP8 | “八位浮点” | 8 位浮点，因动态范围用于 KV 缓存和注意力 |
| NVFP4 | “四位微缩放” | NVIDIA 的 4 位微缩放浮点格式，用于 Blackwell 权重和激活 |
| MXFP8 | “MX 八位” | 微缩放 FP8 变体，由 Blackwell Tensor Core 硬件加速 |
| 首日 FP4（Day-0 FP4） | “直接交付 FP4 权重” | 模型服务商发布的权重已是 FP4，无训练后转换 |
| 多词元预测（MTP） | “一次预测多个词元” | TRT-LLM 集成的推测解码草稿（阶段 17 · 05） |
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 两者使用独立 GPU 池，通过 NVLink/IB 传输 KV |
| 全互连通信（All-to-all） | “MoE 专家通信” | 将词元路由到专家 GPU 的通信模式，NVLink 5 延迟降至三分之一 |
| InferenceX | “SemiAnalysis 推理基准” | 2026 年行业认可的单词元成本基准 |

## 延伸阅读(Ler mais)

- [NVIDIA：Blackwell Ultra MLPerf Inference v6.0](https://developer.nvidia.com/blog/nvidia-blackwell-ultra-sets-new-inference-records-in-mlperf-debut/):2026 年 4 月 MLPerf 结果──
- [NVIDIA：Blackwell 上的 MoE 推理](https://developer.nvidia.com/blog/delivering-massive-performance-leaps-for-mixture-of-experts-inference-on-nvidia-blackwell/)NVLink 5 - Comunicação total com MoE
- [TensorRT-LLM 概览](https://nvidia.github.io/TensorRT-LLM/overview.html)O que é que é o que é?
- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/):TRT-LLM superior de divisão em formato de arranjo
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)O que é o "Blockwell Number Value"
