# 硬件专用推理编译(硬件专业化推理编译):黑上的FP8与NVFP4

> 硬件专用推理编译以可移植性换吞吐量――仅支持NVIDIA、针对Blackwell 调整的TensorRT-LLM,是这个权重获得回报的鲜明例子――2026年Q1-Q2,半分析InferenceX 在 Dynamo 编排的 GB200 NVL72 上测得:120B 模型每百万词元成本为$0.012，而 H100 + vLLM 为 $技术将两种浮点格式与两种服务技术叠加组合:FP8 仍然是KV缓存和注意力内核的关键,因为它们需要其动态范围;NVFP4(4位微缩放,微量化) 处理重量和激活;多词元预测(多代币预测,MTP) 和预充/解码分离再带来2-3天收益.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化 FP8/NVFP4 显存与成本计算器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 13（量化，Quantization）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 解释为什么在NVFP4时,FP8对KV的缓存和注意力仍然很重要.
- 计算前沿模型在BF16、FP8、NVFP4下HBM占用,分析节省来自哪里.
- 描述TRT-LLM使用的黑专属功能:首日FP4、MTP、分离式服务、全互连通信原语──
- 判断什么时候值得接受TRT-LLM的NVIDIA锁定,以获得与Hopper上VLLM的7倍成本差距.

## 问题背景问题

2026年推理经济前沿问题是每美元能产生多少词元──答案取决于四层选择:硬件代际(Hopper H100/H200或Blackwell B200/GB200) 精度(BF16 → FP8 → NVFP4) 服务引擎(vLLM、SGLang、TRT-LLM),以及编排方式(普通、分离式、Dynamo)──

珀加 vLLM 上,120B 混合专家(专家混合,MoE)模型每百万词元约 $0.09；Blackwell 加 TRT-LLM + Dynamo 上，同一模型约 $部分来自硬件:黑单 GPU LLM 吞吐量为Hopper的11-15倍;部分来自技术:FP4权重、MTP草稿、预填充/解码分离,以及用于MoE专家通信的NVLink 5 全互联通信(所有) ⋅

在NVIDIA技术之外无法复制这些收益,这是可移植性转换经济性的权衡.本课程重点是了解各技术选择分别贡献了多少差距.

## 核心概念 (概念)

### 为什么FP8 仍然是KV 缓存的最低精度(为什么FP8仍然是KV缓存的地板)

2026年常见错误是认为NVFP4适用于所有地方,实际并非如此. 缓存需要FP8,即8位浮点数,因为注意力键和值的动态范围很宽. 将KV量化为FP4会造成灾难性精度损失:分布尾部丢失,注意力分数崩.

NVFP4 (2025-2026) 适用于重量和激活.微缩为每个重量块提供独立缩缩因子,让小块覆盖不同动态范围,避免按张量统一缩缩的损失.

典型的黑布莱克韦尔配置:

- 权重:NVFP4,4 位微缩放
- 激活:NVFP4──
- 缓存:FP8──
- 注意力累加器:FP32,保障软度最大稳定性.

### 专属原语 (特种)

- **首日 FP4 权重（Day-0 FP4 weights）**模型服务商直接发布FP4 权重,TRT-LLM 无需训练后转换即可加载;FP4 不需要 AWQ / GPTQ 步骤。
- **多词元预测（MTP）**们的发展与们的发展都相似,但集成到TRT-LLM 构建.
- **分离式服务（Disaggregated serving）**通过NVLink或InfiniBand传输KV缓存,与Dynamo (第17段) 进行相同的处理.
- **全互连通信原语（All-to-all communication primitives）**由于这些问题,我们必须要做出一些决定.
- **NVFP4 + MXFP8 微缩放（Microscaling）**黑电压芯 用硬件加速缩放因子处理.

### 应记住的数值 (你应该记住的数字)

- 通过TRT-LLM运行GPT-OSS-120B:0.02/M 词元。
- 通过 迪纳摩 编排 TRT-LLM:$0.012/M 词元。
- 可比负载下H100+vLLM:约0.09美元/M 词元──
- 2026年三月的TRT-LLM更新带来2.8倍吞吐量
- 黑单 GPU LLM 吞吐量为霍珀的11-15倍.
- 黑在每项提交任务中占优.

### 实际付出的质量代价

在推理过程中密集的工作负载上,如思维链,数学,长上下文代码生成,FP4 权重会导致可见退化.

规则是:承诺采用NVFP4权重前,必须在自己的评估集中验证任务质量.

### 为什么这是NVIDIA 锁定决策(为什么这是NVIDIA锁定决策)

如果基础设施策略要求多家供应商,TRT-LLM 服务层就不可行;你仍然可以在混合硬件上使用vLLM 服务. 如果只使用NVIDIA,7倍差距足以补偿锁定代价.

### 实践方案 (2026年实践方案)

随着年推理账单达到1亿美元以上,继续使用Hopper + vLLM 会错失7-10倍收益.将主要成本负载迁移到Blackwell + TRT-LLM + Dynamo,实验层保留H100 + vLLM,以保证模型代速度.

### 分离部署额外收益 (分类奖金)

阶段 17 · 20 深入介绍TRT-LLM的分离式服务,即独立预填池与解码池──Blackwell 上收益叠加:FP4 权重 × MTP 加速 × 分离式放置 × 缓存感知路由──7倍数值假设使用这个套装完整技术──

```figure
pipeline-parallel
```

## 实际应用 (使用它)

`code/main.py`计算模型在三套技术上 HBM 占用、内存带宽限时的解码吞吐量和每百万元美元词费:H100 + BF16 + vLLM、H100 + FP8 + vLLM、B200 + NVFP4/FP8 + TRT-LLM──运行它,查看叠加效应及每项变化对差距的贡献──

## 交付成果(发送它)

本课产出发 `outputs/skill-trtllm-blackwell-advisor.md`根据负载量,模型规模和年度词元量,判断黑尔+TRT-LLM是否值得接受NVIDIA 锁定

## 练习(练习)

1. 运行`code/main.py`△对活跃参数占30%的120B MoE,计算H100 BF16、H100 FP8、B200 NVFP4/FP8的内存带宽限解码吞吐量──最大跃升来自哪里?
2. 客户每年在H100+vLLM上花费2M美元. 假设经济性差距是7倍,为12个月内摊销TRT-LLM迁移成本,需要购买多少块布莱克威尔GPU才能达到亏平衡?
3. 根据NVFP4权重转换后,MATH准确率下降3个百分点――给出两条恢复路径:质量优先保留FP8权重,成本优先领域数据校准――
4. 阅读MLPerf v6.0 推理结果. 黑尔与霍珀的差距为什么最小?
5. 计算 405B 模型在 NVFP4 权重、FP8 KV 缓存、128k 上下文下需要的HBM──单个 GB200 NVL72 节点能否容量?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [NVIDIA：Blackwell Ultra MLPerf Inference v6.0](https://developer.nvidia.com/blog/nvidia-blackwell-ultra-sets-new-inference-records-in-mlperf-debut/):2026 年 4 月 MLPerf 结果──
- [NVIDIA：Blackwell 上的 MoE 推理](https://developer.nvidia.com/blog/delivering-massive-performance-leaps-for-mixture-of-experts-inference-on-nvidia-blackwell/)互联网与核电部
- [TensorRT-LLM 概览](https://nvidia.github.io/TensorRT-LLM/overview.html)官方引擎文档:
- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/)的分离式编排
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)发布黑尔数值的基准套件.
