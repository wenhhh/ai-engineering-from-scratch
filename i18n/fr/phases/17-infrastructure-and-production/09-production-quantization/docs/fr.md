# Produit de la production: quantité:AWQ、GPTQ、GGUF K-quants、FP8、MXFP4/NVFP4

> Le format quantifié n'a pas de réponse générale, dépend du matériel, du moteur de service et de la charge de travail. Le GGUF Q4_K_M ou Q5_K_M 通过 llama.cpp 和 Ollama 主导 CPU et bordée de déploiement. Dans le vLLM, le GPTQ 占优.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，不同格式的显存与吞吐量简化比较)
**Prerequisites:** 阶段 10 · 13（量化基础，Quantization foundations）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Il y a six types de production quantifiée et ses avantages de 2026:
- Le système de gestion de la gestion des données est un système de gestion de données qui est utilisé pour la gestion des données.
- 計算所選式省的权重显存,以及未受影响的KV 缓存──
- Il est également possible de détecter les données de la concentration de données qui ont conduit à la détérioration du modèle de quantification du flux de domaine.

## 问题背景 (le problème)

量化(Quantization) réduit la stockage et la HBM 带宽消耗, juste pour répondre aux besoins en code;; 70B du modèle de FP16 权重为140 GB,量化到INT4(AWQ或GPTQ) 后为35 GB,能装入单块H100并留出KV 缓存空间;; Ceci est important, car 128并发序列、2k 上下文时,只有KV 缓存就有20-30 GB;;

Mais la quantification n'est pas gratuite. La quantification de l'énergie peut nuire à la qualité, en particulier à la complexité du processus de dépistage.

## 核心概念 (Le concept)

### Les six formats)

| 格式 | 位数 | 优势场景 | 引擎 |
|--------|------|-----------|---------|
| GGUF Q4_K_M / Q5_K_M | 4-5 | CPU、边缘设备、笔记本 | llama.cpp, Ollama |
| GPTQ | 4-8 | vLLM 上的多 LoRA | vLLM, TGI |
| AWQ | 4 | 数据中心 GPU 生产服务 | vLLM (Marlin-AWQ), TGI |
| FP8 | 8 | Hopper/Ada/Blackwell 数据中心 | vLLM, TRT-LLM, SGLang |
| MXFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |
| NVFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |

### GGUF:CPU avec le côté de la sélection

GGUF est un schéma de format de fichier, et non un schéma quantifié, qui va faire K-quantum variable Q2_K、Q3_K_M、Q4_K_M、Q5_K_M、Q6_K、Q8_0 封装在同一容器中──生产默认 Q4_K_M 和 Q5_K_M,以 4-5位获得接近BF16质量──它最适合CPU和边缘服务,因为 llama.cpp est actuellement le plus grand moteur de calcul de CPU de pointe──

Dans le vLLM, il y a un débit de 7 B environ 93 tok/s, car le format n'est pas destiné à l'optimisation interne du GPU.

### GPTQ:vLLM 上的多 LoRA(GPTQ  multi-LoRA dans le vLLM)

Le GPTQ est un algorithme de quantification de l'entraînement du processus de calibration.

Le GPTQ-Int4 est un avantage unique en ce qui concerne le VLLM.

### AWQ: GPU du centre de données 默认选择(AWQ  le GPU par défaut du centre de données)

激活感知权重化 (Activation-Aware Weight Quantization) Protection pendant la quantification d'environ 1% du poids le plus important.

Le nouveau GPU 服务应选 AWQ, sauf si vous avez besoin de plus de LoRA(GPTQ), ou de l'améliorer Blackwell FP4(NVFP4)。

### FP8: un programme de décomposition fiable (FP8)

8 points de décalage, proche de la perte et de soutien large. Le Hopper Tensor Core est le premier à accélérer la FP8, Blackwell réalise cette capacité.

### MXFP4 / NVFP4: activation de Blackwell format(MXFP4 / NVFP4  Blackwell agressive)

微缩放 FP4 为每块权重设置独立缩放因子──虽然激进,但有黑威尔电芯硬件加速──相比 FP8,每词元字节数减半,即阶段 17 · 07 的经济性收益──

Attention:
- 2026 année de début de mode sans LORA 支持。
- Le processus de production de la charge intensive se produit en baisse de la qualité visible.
- Il faut chaque modèle dans son propre évaluation.

### La trappe de calibration

AWQ et GPTQ 需要校准数据集(Calibration dataset), généralement C4 ou WikiText──代码、医疗、法律等领域模型若用通用网络文本校准,算法会错误决定保护哪些权重,HumanEval 的 Pass@1可能下降几百分点──

La méthode de révision est la classification des données dans le domaine d'utilisation, généralement des centaines de domaines sont suffisants.

### KV 缓存陷(Le piège de cache KV)

AWQ réduira son poids à 4 places, mais KV 缓存独立, reste pour le budget du modèle AWQ FP16/FP8―70B:

- 权重: environ 35 Go, de 140 Go 量化为 INT4──
- 128 并发 × 2k 上下文的 KV 缓存: environ 20 Go.
- Environ 5 Go.
- 总计: environ 60 Go, pouvant être installé dans H100 80 Go.

 Après la quantification du modèle, seulement 4 Go  cette simple formule a été négligée en plus de 30 à 50 Go ⋅ HBM  Budget doit être considéré dans son ensemble ⋅

En outre, le KV 缓存量化 (FP8 KV ou INT8 KV) est un choix indépendant, ayant son propre poids, ayant une incidence directe sur la précision de l'attention, et non pas sans prix.

### L'AWQ INT4 est dangereux pour le raisonnement)

Le processus de calcul doit être livré FP8 ou BF16, et accepter le coût de stockage évident。

### Guide de sélection de 2026

- CPU/GGUF Q4_K_M, directement sélectionné
- Le service de la GPU, la conversation habituelle, le travail de la GPU.
- Je suis en train de faire une petite tournée avec Marlin.
- 推理过程负载:FP8──
- Le centre de données Blackwell et sa qualité ont été validés: NVFP4 + FP8 KV
- 无法确定: chaque candidat est soumis à une évaluation de 1000 échantillons.

```figure
gpu-memory-breakdown
```

## 实际应用(Utilisez-le)

`code/main.py`Pour les différentes tailles de modèle, calculer les six types de prise de stockage de la capacité de charge + KV + activation) et la capacité de débit relative, démontrer quand KV  cache dominant, quand le régime de compression de la charge et quand FP8 est une sélection sûre.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?dtype=fp8&users=64)L'exemple de l'interaction montre la performance du FP8 de NVIDIA L4 en haut. Le poids est passé de 15,28 Go à 8,81 Go, le KV est passé de 24,094 à 142,369 Voz, 64 et le résultat est passé de 250,85 à 735,91 Voz/s.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-quantization-picker.md` Selon le matériel, la taille du modèle, le type de charge et la tolérance à la qualité, choisir le format et élaborer un programme de certification.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` 70B 模型在 128并发、2k 上下文下, selon les formes, le total HBM est combien?
2. Vous avez un modèle de code 7B, choisissez le format et les thèmes. Si vous avez une mauvaise compréhension de la tolérance de la qualité, quel est le chemin de récupération ?
3. 计算医疗领域模型 AWQ 校准所需数据集大小―― Pourquoi les données ne sont-elles pas de plus en plus bonnes ?
4. 阅读 Marlin-AWQ 内核论文或发行说明,用三句话解释为何 7B 上 AWQ 达到 741 tok/s, alors que le GPTQ original 约 712。
5. Quel est le moment de conserver le poids de la VF8 et le poids de la VF16 ?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [VRLA Tech：2026 年 LLM 量化](https://vrlatech.com/llm-quantization-explained-int4-int8-fp8-awq-and-gptq-in-2026/): comparer à la base de données
- [Jarvis Labs：vLLM 量化完整指南](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks): selon le format de la division du volume de débit
- [PremAI：2026 年 GGUF、AWQ、GPTQ 与 bitsandbytes 对比](https://blog.premai.io/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/):: à la fois
- [vLLM 文档：量化](https://docs.vllm.ai/en/latest/features/quantization/index.html): support format et paramètres
- [AWQ 论文（arXiv:2306.00978）](https://arxiv.org/abs/2306.00978): original AWQ  formalized description。
- [GPTQ 论文（arXiv:2210.17323）](https://arxiv.org/abs/2210.17323):original GPTQ  formalité description。
