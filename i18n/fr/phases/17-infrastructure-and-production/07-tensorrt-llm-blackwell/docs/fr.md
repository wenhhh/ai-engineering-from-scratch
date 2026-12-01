# 硬件专用推理编译(Hardware-Specialized Inference Compilation):Blackwell 上的FP8与NVFP4

> 硬件专用推理编译以可移植性换吞吐量──仅支持NVIDIA、针对Blackwell 调优的TensorRT-LLM,是这个权衡取得回报的鲜明例──2026 Q1-Q2,SemiAnalysis InferenceX 在Dynamo 编排的GB200 NVL72 上测得:120B 模型每百万词元成本为$0.012，而 H100 + vLLM 为 $La technologie  va être deux types de flotage de format avec deux types de technologie de service superposé:FP8  sont toujours la clé de KV 缓存 et de l'attention interne, car ils nécessitent son champ d'action;NVFP4 4 微缩放,Microscaling) traitement du poids et de l'activation; Pluri-token prédiction,MTP) et préchargement / décomposition séparée de nouveau entraîner 2-3 jours de recettes 🏻 Le premier modèle prend en charge directement FP4 权重, sans entraînement de transfert 🏻 2026 année de formation de l'équipe d'ingénierie doit:TRT-LLM  Bien que l'attention soit ouverte, spécialisée en NVIDIA, et est destinée à l'optimisation de Blackwell, l'adoption est la capacité de transfert et de la capacité de décomposition 🏻 Précommande de la mise en œuvre, le modèle est destiné à un ensemble de calcul dur et de résolution propre.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化 FP8/NVFP4 显存与成本计算器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 13（量化，Quantization）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

-  Explication de pourquoi l'utilisation de la NVFP4 ,FP8  est encore essentielle à la KV 缓存和注意
- 计算前沿模型在BF16、FP8、NVFP4 下的HBM 占用,分析节省来自哪里──
- Il est également possible de détecter les données de l'entreprise en utilisant les données de l'entreprise.
- 判断何时值得接受 TRT-LLM's NVIDIA lock, afin d'obtenir une différence de coûts de 7 fois supérieure à Hopper 上 vLLM.

## 问题背景 (le problème)

La réponse dépend de quatre niveaux de sélection: Hardware代际: H100/H200 ou Blackwell B200/GB200) 精度(BF16 → FP8 → NVFP4) 服务引擎(vLLM、SGLang、TRT-LLM), ainsi que de la façon de编排(普通、分离式、Dynamo) ⋅

Hopper 加 vLLM 上,120B 混合专家(Mixure d'experts,MoE) modèle par million de mots$0.09；Blackwell 加 TRT-LLM + Dynamo 上，同一模型约 $0,012,便宜 7 倍──差距部分来自硬件:Blackwell 单 GPU LLM 吞吐量为Hopper的11-15 倍;部分来自技术:FP4 权重、MTP 草稿、预填充/解码分离,以及用于MoE 专家通信的NVLink 5 全互连通信(To-all) △

En dehors de la technologie NVIDIA, ces avantages ne peuvent être reproduits, c'est-à-dire le poids de la transfératibilité et de l'économie.

## 核心概念 (Le concept)

### Pourquoi FP8  est encore KV 缓存的最低精度(Pourquoi FP8 est encore le sol pour KV cache)

L'erreur courante de 2026 est de penser que NVFP4 s'applique à tous les endroits, en réalité ce n'est pas le cas.

NVFP4 (en 2025) est adapté au poids et à l'activation. La micro-réconciliation pour chaque bloc de poids fournit un facteur d'économisation indépendant, permettant au petit bloc de couvrir différentes dynamiques, évitant les pertes de l'économisation en fonction de la quantité de charge.

典型 Blackwell 配置:

- 权重:NVFP4,4 位 微缩放──
- 激活:NVFP4──
- KV 缓存:FP8。
- Attention à la réaction:FP32, assurer la douceur maximale  stabilité¬¬

### TRT-LLM 使用的 Blackwell 专属原语(Les primitifs spécifiques à Blackwell utilisés par TRT-LLM)

- **首日 FP4 权重（Day-0 FP4 weights）**: modèle de service commercial directement publié FP4 权重,TRT-LLM 无需训练后转换即可载;FP4 不需要 AWQ / GPTQ 步骤。
- **多词元预测（MTP）**Il s'agit d'un projet de loi de l'Union européenne sur la lutte contre la criminalité et la criminalité.
- **分离式服务（Disaggregated serving）**Le code est basé sur un GPU indépendant, via NVLink ou InfiniBand 传输 KV 缓存, avec Dynamo 阶段 17 · 20)理念相同──
- **全互连通信原语（All-to-all communication primitives）**Le réseau de télécommunications de NVLink 5 sera le MoE 专家通信延迟降至Hopper's三分之一,TRT-LLM's MoE 内核为此调优──
- **NVFP4 + MXFP8 微缩放（Microscaling）**Le Blackwell Tensor Core utilise des matériels pour accélérer le traitement des facteurs.

### 应记住的数值(Les nombres que vous devez mémoriser)

- HGX B200 通过 TRT-LLM 运行 GPT-OSS-120B: $0.02/M 词元。
- GB200 NVL72 通过 Dynamo 编排 TRT-LLM: $0.012/M 词元。
- H100 + VLLM: environ 0,09 $ / M 词元。
- Le TRT-LLM de 2026 a été mis à jour et a généré 2,8 fois la capacité de production.
- Blackwell 单 GPU LLM 吞吐量为Hopper's 11 à 15 fois
- MLPerf Inference v6.0(2026 年 4 月):Blackwell 在每项提交任务中占优──

### RP4 实际付出的质量代价(Quel coût en qualité du RP4 en fait)

NVFP4  très actif. Dans le processus de dépistage de travail intensif, comme la génération de codes de réflexion, le PFP4  le poids entraînera une dégradation visible.

规则是: engagement à adopter NVFP4 权重前, doit être vérifié sur son propre ensemble d'évaluation de la qualité des tâches

### Pourquoi est-ce que c'est NVIDIA ? Pourquoi est-ce que c'est NVIDIA ?

TRT-LLM est C++ + CUDA + 闭源内核, le modèle doit être conçu pour un GPU spécifique SKU 编译――不支持 AMD、Intel或 ARM――如果基础设施策略要求多供应商,TRT-LLM 服务层就不可行;你仍然可以在混合硬件上使用vLLM 服务――如果只使用NVIDIA,7倍差距足以补偿锁定代价――

### Récipit pratique de 2026

Lorsque le chiffre d'affaires annuel atteint 100 M$+, continuez à utiliser Hopper + vLLM 会错失 7-10 倍收益──, le coût principal de la charge sera transféré à Blackwell + TRT-LLM + Dynamo, le niveau d'expérimentation est conservé H100 + vLLM, pour assurer la vitesse de production du modèle──, chaque modèle transféré à NVFP4 entre en production avant de devoir être testé à la qualité──

### Les bénéfices supplémentaires du détachement

阶段 17 · 20 深入介绍 TRT-LLM's分离式服务,即独立预填池与解码池──Blackwell 上收益叠加:FP4 权重 × MTP 加速 × 分离式放置 × 缓存感知路由──7 倍数值假设使用这套完整技术──

```figure
pipeline-parallel
```

## 实际应用(Utilisez-le)

`code/main.py`計算模型在三套技术上 HBM 占用、内存带宽限时的解码吞吐量和每百万词元美元成本:H100 + BF16 + vLLM、H100 + FP8 + vLLM、B200 + NVFP4/FP8 + TRT-LLM──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-trtllm-blackwell-advisor.md` Selon la charge, la taille du modèle et la valeur des mots de l'année, juger si Blackwell + TRT-LLM vaut la peine d'être accepté par NVIDIA 锁定──

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Le taux de débit de 120B MoE, calculé H100 BF16、H100 FP8、B200 NVFP4/FP8 est de 30% de la part de l'élément activ.
2. 客户每年在H100+vLLM上花$2M──假设经济性相差7倍,为12个月内摊销TRT-LLM 迁移成本,需要购买多少块Blackwell GPU 才能达到亏平衡?
3. NVFP4 Précédent de poids après transfert, MATH 准确率 baisse 3 个百分点──
4. 阅读 MLPerf v6.0 推理结果── Quelles sont les missions de Blackwell par rapport à Hopper 差距 minimale, pourquoi ?
5. 计算 405B 模型在 NVFP4 权重、FP8 KV 缓存、128k 上下文下需要的HBM──单个GB200 NVL72 节点能否容纳?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [NVIDIA：Blackwell Ultra MLPerf Inference v6.0](https://developer.nvidia.com/blog/nvidia-blackwell-ultra-sets-new-inference-records-in-mlperf-debut/):2026 年 4 月 MLPerf 结果──
- [NVIDIA：Blackwell 上的 MoE 推理](https://developer.nvidia.com/blog/delivering-massive-performance-leaps-for-mixture-of-experts-inference-on-nvidia-blackwell/)NVLink 5 - L'interconnexion totale avec le MoE
- [TensorRT-LLM 概览](https://nvidia.github.io/TensorRT-LLM/overview.html): officiel de l'équipe de l'équipe
- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/):TRT-LLM de haut niveau de séparation
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/): édition de Blackwell Numéro de valeur de base de l'équipement
