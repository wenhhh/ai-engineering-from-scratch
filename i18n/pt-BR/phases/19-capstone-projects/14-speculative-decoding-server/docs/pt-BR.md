# 综合实践 14:投机解码推理服务器(Servidor de inferência de descodificação especulativa)

> 投机解码(Speculative Decoding) 让低成本草稿模型提出词元,再由目标模型一次验证,如今是生产就绪的优化,而不是研究技巧。 vLLM 0.7 EAGLE-3 em p-EAGLE-3 fornece em tráfego real 2,53 倍吞吐量。 P-EAGLE(AWS 2026) 进一步推进并行投机(Parallel Speculation) ‧SGLang ‧SpeciForge ‧Special Large Size Training Draft Drafthead (Draft Head), Red Hat ‧Speculators Center lançou um modelo aberto regularmente visto em um plano de produção ‧TensorRT-LLM ‧Tensor ‧LLM ‧将投机解码 como uma capacidade de produção da plataforma NVIDIA ‧2026 ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ 

**Type:** Capstone
**Languages:** Python（服务）, C++ / CUDA（内核检查）, YAML（配置）, TypeScript
**Prerequisites:** 阶段 3（深度学习）、阶段 7（Transformer）、阶段 10（从零构建大语言模型）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P3 · P7 · P10 · P17
**Time:** 30 小时

## 问题(Problema)

投机解码在 2026年成为通用能力──EAGLE-3 草稿头使用目标模型隐藏状态(Hidden State) 训练,提前预测 N个词元;目标模型一次验证──6080%的接受率──(Acceptance Rate) 转化为23倍端到端吞吐量──vLLM 0.7 原生集成这个能力,SGLang + SpecForge 提供训练流水线──Red Hat's Speculators 为 Llama 3.3 70B、Qwen3-Coder-30B 混合专家模型──Mixture of Experts,MoE)、GPT-OSS-120B 发布对齐草稿──

工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而不是模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型―― 工程功夫在服务运维,而非模型. 工程功夫在服务运维,而非模型. 工程功夫在服务运维,而非模型. 工程功夫的受接受率随流量分布漂移随流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流流

## 概念(Concept)

O código de cálculo tem duas camadas.**草稿（Draft）**模型(EAGLE-3 头、ngram 或与目标对齐的较小模型) Cada passo propõe um 个候选词元──**目标（Target）**模型一次验证全部 k 个;被接受的前替代贪心路径 (贪心路径)                                                                                                                                                                                                                                                 

A EAGLE-3 é superior à NGRAM 草稿──P-EAGLE e a lançamento de projetos, para apoiar um projeto mais profundo.

部署采用Kubernetes──vLLM 0.7 Cada GPU 或张量并行(Tensor Parallelism) 分片运行一个副本──HPA 根据队列等待时间而不是 CPU自动扩缩容量──FP8(Marlin) 和INT4(AWQ) 量化使显存需求控制在H100 / H200 容量内──端到端报告包括吞吐量,接受率,批量 1/8/32 时的p50/p99,以及每百万词元美元成本──

## Arquitetura

```
请求入口（Request Ingress）
    |
    v
vLLM 服务器（0.7）或 SGLang（0.4）
    |
    +-- 草稿：EAGLE-3 头 | P-EAGLE 并行 | ngram 备用
    +-- 目标：Llama 3.3 70B | Qwen3-Coder-30B | GPT-OSS-120B
    |     量化为 FP8-Marlin 或 INT4-AWQ
    |
    v
验证计算（Verify Pass）：目标模型批量处理 k 个草稿词元
    |
    v（接受前缀；对被拒绝后缀重新采样）
    v
词元流返回客户端
    |
    v
Prometheus 指标：吞吐量、接受率、队列等待、p50/p99 延迟
    |
    v
HPA 使用队列等待指标
```

## 技术(Stack)

- Serviço:vLLM 0,7 ou SGLang 0,4
- 投机方法:Eagle-3 草稿头、P-Eagle 并行投机、ngram 备用
- 草稿训练:SpecForge(SGLang) ou Especulators do Red Hat
- 目标模型:Llama 3.3 70B、Qwen3-Coder-30B MoE、GPT-OSS-120B
- 量化:FP8(Marlin) 、INT4 AWQ
- 部署:Kubernetes + NVIDIA  dispositivo插件;HPA 使用队列等标
- 评估:ShareGPT、MT-Bench-v2、GSM8K、HumanEval, para medição de taxas de aceitação em diferentes domínios
- Referência:TensorRT-LLM 投机解码, como fabricante

```figure
cf-spec-decode
```

## 动手实现(Construir)

1. **目标模型准备（Target Model Prep）。**选择 Llama 3.3 70B──通过 Marlin 量化到 FP8,在单张 H100(或两卡张量并行) 上使用vLLM 0.7 部署──

2. **草稿来源（Draft Source）。**Os especuladores do Red Hat  obter um plano de EAGLE-3, ou através do treinamento SpecForge ⋅carregado para o vLLM 投机解码配置──

3. **基线数值（Baseline Numbers）。**启用投机前,测量批量 1/8/32 的词元/秒、p50/p99 延迟、GPU utilization rate并发布──

4. **启用 EAGLE-3（Enable EAGLE-3）。**切换配置,重跑相同基准──报告加速比、接受率、p99 尾部延迟变化──

5. **并行投机（P-EAGLE）。**Informação e lançamento, medição de profundidade da árvore de rascunho e da linha de EAGLE-3                                                                                                                                                                                                                                                

6. **领域流量（Domain Traffic）。**Em um mesmo servidor, ShareGPT, HumanEval e o volume de tráfego em áreas especiais,

7. **第二目标模型（Second Target Model）。**O MoE é mais complicado, pois existe um MoE 路由噪音 (Route Noise) 報告結果──

8. **K8s 水平扩缩容（K8s HPA）。**Em K8s, o Ministério da Defesa, HPA  Tracking `queue_wait_ms`◊ exibição de carga transformada em três vezes

9. **成本比较（Cost Comparison）。**Em comparação com o Anthropic Claude Sonnet 4.7 e o OpenAI GPT-5.4, a mesma avaliação calcula o custo por milhão de dólares.

## 实际应用(Use It)

```
$ curl https://infer.example.com/v1/chat/completions -d '{"messages":[...]}'
[serve]     vLLM 0.7, Llama 3.3 70B FP8, EAGLE-3 active
[decode]    bs=8, accepted_tokens_per_step=3.2, acceptance_rate=0.76
[latency]   first-token 42ms, full-response 980ms (620 tokens)
[cost]      $0.34 per 1M output tokens at sustained throughput
```

## 交付成果(Enviá-lo)

`outputs/skill-inference-server.md`描述交付物:经过测量投机解码服务、完整基准报告与K8s 部署──

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 相比基线的实测加速比 | 两个模型在质量匹配时吞吐量达到 2.5 倍以上 |
| 20 | 真实流量接受率 | 逐分布接受率报告 |
| 20 | P99 尾部延迟纪律 | 批量 1/8/32 时，启用与禁用投机的 p99 |
| 20 | 运维（Ops） | K8s 部署、HPA 按队列等待扩缩容、平稳发布 |
| 15 | 报告与方法 | 清楚解释改动及原因 |
| **100** | | |

## 练习(Exercícios)

1. 测量草稿落后目标一个版本时的接受率退化,例如 Llama 3.3 -> 3.4 漂移──construção de vigilância

2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

3. 运行受控 MoE 实验:同一个Qwen3-Coder-30B,比较注入与不注入路由噪音的情况――测试草稿接受率敏感性――

4. 扩展到H200(141 GB) ⋅报告每副本模型大小余量增加多少,以及能否提供未量化 Llama 3.3 70B 服务──

5. Em um mesmo hardware H100, o TensorRT-LLM é um teste de base, que é melhor do que o VLLM em quais aspectos.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 草稿模型（Draft Model） | “投机者（Speculator）” | 提出 N 个词元供目标验证的小模型 |
| EAGLE-3 | “2026 草稿架构” | 使用目标隐藏状态训练的草稿头；接受率约 75% |
| P-EAGLE | “并行投机” | 草稿分支树，由目标一次验证 |
| 接受率（Acceptance Rate） | “命中率” | 无需重新采样就被接受的草稿词元比例 |
| 量化（Quantization） | “FP8 / INT4” | 降低权重精度，让显存容纳更大模型 |
| 队列等待（Queue Wait） | “HPA 指标” | 请求在推理开始前于待处理队列等待的时间 |
| Speculators 中心（Speculators Hub） | “对齐草稿” | Red Hat Neural Magic 为常见开放模型提供 EAGLE 草稿的中心 |

## 延伸阅读(Ler mais)

- [vLLM EAGLE 与 P-EAGLE 文档](https://docs.vllm.ai): referência serviços
- [P-EAGLE（AWS 2026）](https://aws.amazon.com/blogs/machine-learning/p-eagle-faster-llm-inference-with-parallel-speculative-decoding-in-vllm/)O que é o problema?
- [SGLang SpecForge](https://github.com/sgl-project/SpecForge)Draft: Training Stream
- [Red Hat Speculators](https://github.com/neuralmagic/speculators):对齐草稿中心
- [TensorRT-LLM 投机解码](https://nvidia.github.io/TensorRT-LLM/):厂商替代方案
- [Fireworks.ai 服务架构](https://fireworks.ai/blog): Referência comercial
- [EAGLE-3 论文（arXiv:2503.01840）](https://arxiv.org/abs/2503.01840)O método é:
- [vLLM 仓库](https://github.com/vllm-project/vllm): código e base
