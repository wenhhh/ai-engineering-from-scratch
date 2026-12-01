# 推理平台经济性(Économie de la plateforme d'inférence):Fuyworks、Together、Baseten、Modal、Replicate、Anyscale

> Le marché de la conception de 2026 ne sera plus seulement le temps de location de GPU, mais il sera divisé en chips à configuration.$1/小时；$4B et 10T+ par jour 词元处理量说明, en fonction du modèle de la taille driven.$300M 的 E 轮融资，估值 $5B。竞争定位很明确:Fireworks 优化延迟,Together 优化模型目录广度,Baseten 打磨企业级体验,Modal 优化 Python 原生开发者体验(Developer Experience,DX),Replicate 扩展多模态覆盖,Anyscale 优化分布式 Python。本课提供一个可以交给创始人的选矩阵──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，单次调用经济性的简化比较器)
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台，Managed LLM Platforms）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il y a trois types de services qui sont classés dans les catégories suivantes:
- 解释为什么按词元API 定价会向服务引擎的成本曲线收,而不是向硬件成本曲线收──
- 計算至少三家服務商的实际单要求成本,并解释何时按分钟计费 (baseten、 modal) 比按词元计费划算──
- Pour déterminer le travail chargé choisir la plateforme par défaut:

## 问题背景 (le problème)

Vous avez déjà évalué les plateformes de gestion des fournisseurs de services cloud à grande échelle, et vous avez décidé de mettre en place des fournisseurs de services plus spécialisés, plus rapides, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus efficaces, plus plus efficaces, plus plus plus plus plus plus plus efficaces, plus efficaces, plus plus plus plus plus plus plus plus efficaces, plus plus plus plus plus efficaces, plus plus plus plus plus plus plus plus plus plus plus plus plus efficaces.$/M 词元，Baseten 按 $/分钟, Modal 按 $/秒，Replicate 按 $/次预测──不建立工作负载模型,就无法直接比较──

Les modèles de fonctionnement de la plateforme sont différents. Fireworks fonctionne sur le moteur de développement de la GPU partagée FireAttention, le taux de fonctionnement reflète sa courbe d'utilisation.

Ce cours est composé de six plateformes, expliquant dans quelles circonstances chacun a gagné.

## 核心概念 (Le concept)

### 三种细分市场(Les trois segments)

**定制芯片（Custom silicon）**Le même modèle est généralement déchiffré à une vitesse de 5 à 10 fois supérieure à celle du GPU 集群快 5-10 倍。 par mot de prix.

**GPU 平台（GPU platforms）**Les fonctionnalités de la gamme de processeurs de haute technologie sont les suivantes: baséten, ensemble, feu de travail, modal, annuelle, fonctionnement sur la GPU NVIDIA, en 2026, avec des applications AMD, parfois aussi avec des GPU à louer (RunPod, Lambda) et des services de gestion de réseau à grande échelle (Bedrock).

**API 优先模型市场（API-first marketplaces）**:Replicate、DeepInfra、OpenRouter、Fal。Catégorie large, selon la prédiction ou selon la seconde de paiement, soulignant le plus rapidement possible la première mise en service。

### Feu d'artifice: optimize延迟的 GPU 平台(Fireworks  plateforme GPU optimisée pour la latence)

- Utilisation de l'appareil FireAttention, diffusion en même temps que la mise en place de la ligne de contrôle.
- 面向非交互工作负载的批处理档位, le prix est d'environ 50% du rang de serveur sans serveur.
- Le modèle micro et le modèle de base utilisent le même tarif de service, par rapport à celui du fournisseur de services à prix augmenté de LORA, ce qui est une différence de nature.
- 2026: prix de location de GPU à la demande à partir du 1er mai 2026: augmentation de 1 $ / heure, utilisation à grande échelle à négocier prix de gros.
- 财务信号: évaluation de 4 B$, traitement quotidien de 10T+ 词元。

### Ensemble: 优化覆盖广度  Optimisé pour la largeur)

-  fournir plus de 200 modèles, y compris des modèles open source connectés en quelques jours de publication.
- La même LLM 模型比复制 便宜 50-70%; son Native Cloud 定位重量与目录广度──
-  par le biais de la même API  fournir des recommandations  micro-modification et formation

### Baseten:打磨企业级体验(Baseten  optimisé pour les entreprises)

- Truss 框架: utilise la même liste de couverture de modèle de dépendance, de clés et de configure de service.
- La GPU couvre de T4 à B200, par minute, et fournit des mesures raisonnables de réduction du démarrage du froid.
-  fournir SOC 2 Type II, doté de la capacité de formation HIPAA, est une option courante dans les domaines des sciences et de la finance et de la santé.
- 估值 $5B，于 2026 年 1 月完成 E 轮融资（来自 CapitalG、IVP、NVIDIA 的 $300 M)

### Modal:优化 Python 原生体验(Modal  Python natif optimisé)

- Utilisation pure Python pour réaliser l'infrastructure comme code`@modal.function(gpu="A100")`Le décorateur, est disponible en ligne.
- 按秒计费──预热后冷启动为 2-4s,小模型低于1s──
- À partir de 2025$1.1B 估值完成 $87M de B 轮融. Dans une enquête indépendante, les développeurs ont obtenu le plus de points.

### Répliquer:多模态覆盖广度(Repliquer  largeur multimodal)

- 按预测计费, 是图像,视频和音频模型的默认平台.
-  posséder un système d'exploitation intégré, y compris Zapier、Vercel 和 CMS 插件──
- LLM, taux de concurrence inférieur, mais de nombreuses formes de classe.

### N'importe quelle échelle: Ray 原生 ((Anyscale  Ray native)

- Basé sur la construction de Ray, RayTurbo est un moteur de recherche spécialisé à toute échelle, avec vLLM.
- Le plus adapté à la charge de travail de Python est le plus grand de la carte de calcul.
- 提供托管 Ray 集群, avec Ray AIR 和 Ray Serve 紧密集成──

### 按词元与按分钟: chacun de ses propres何时胜出(par jeton par minute  lorsque chacun gagne)

工作负载对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用付费. 工作负载对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用付费. 工作负载对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费. 工作负载对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费. 工作负载对分钟计费合理;当GPU接近满载时,成本就能低于按元计费.

La règle générale est la suivante: le taux d'utilisation continue du GPU spécial dépasse environ 30% lorsque le temps de travail est supérieur à 30%, selon le temps de travail.

### Le moteur est le vrai fossé.

Les différentes plateformes de vLLM et SGLang affirment posséder des moteurs de développement autonomes, tels que FireAttention, RayTurbo et Baseten.

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- Les pompiers GPU 租价格自 2026年5月1日起提高 $1/小时──
- Les feux d'artifice 宣称:等效配置下延迟降至 vLLM 的四分之一──
- Ensemble de LLM 价格比 Répondre 低 50-70%──
- Baseten 估值 $5B（2026 年 1 月 E 轮，融资 $300 M)
- La valeur estimée de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la
- Le taux d'utilisation continue dépasse environ 30% lorsque le taux de réussite est supérieur à 30% par minute.

```figure
cost-per-token
```

## 实际应用(Utilisez-le)

`code/main.py`Basé sur la charge de travail synthétique, le modèle de prix transversale comparé par six fournisseurs de services, le rapport coût par jour en dollars et le coût réel par million de dollars en dollars en dollars.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-inference-platform-picker.md` Selon les travaux en charge, les SLA et le budget, choisir la principale plateforme de recommandation, et indiquer les meilleures options.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ Dans un bloc H100 上运行 70B 模型时, le taux d'utilisation continue atteint combien, Baseten(按分钟)比烟花(按词元)
2. 产品提供图像生成、聊天和语音转文字──为每种模态选择平台,并说明其统一的网关模式──
3. Les feux d'artifice pour le modèle principal  prix $1/小时── si 40% du trafic est transféré au rang de traitement en série 五折), élaborer un modèle de mélange composé 
4. Les clients de la société SOC 2 Type II, HIPAA et GPU spécialisés sont tenus de respecter les exigences de la société.
5. Comparer Llama 3.1 70B en Fireworks 无服务器、Together 按需、Baseten 专用和复制API 上每1000次预测的成本──每天10次预测时谁最便宜?每天10,000次呢?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 定制芯片（Custom silicon） | “非 GPU 芯片” | Groq LPU、Cerebras WSE、SambaNova RDU，针对解码优化 |
| FireAttention | “Fireworks 引擎” | 自研注意力内核，宣传延迟降至 vLLM 的四分之一 |
| Truss | “Baseten 的格式” | 模型封装清单，包含依赖、密钥和服务配置 |
| 按词元（Per-token） | “API 定价” | 按消耗词元收费，不为空闲付费 |
| 按分钟（Per-minute） | “专用资源定价” | 按 GPU 的实际占用时长收费，高利用率时占优 |
| 按预测（Per-prediction） | “Replicate 定价” | 按模型调用收费，常见于图像和视频 |
| RayTurbo | “Anyscale 引擎” | Ray 上的专有推理引擎，在 Ray 集群上与 vLLM 竞争 |
| 批处理档位（Batch tier） | “五折” | 低费率的非交互队列，常见于 Fireworks 和 OpenAI |
| 微调模型按基础费率计费（Fine-tuned at base rate） | “Fireworks LoRA” | LoRA 请求按基础模型费率收费，是差异化能力 |

## 延伸阅读(Profondir la lecture)

- [Fireworks 定价](https://fireworks.ai/pricing)Le taux de change est de 0,5% pour les entreprises.
- [Baseten 定价](https://www.baseten.co/pricing/):分钟费率、承诺容量、企业档位──
- [Modal 定价](https://modal.com/pricing):GPU 秒级费率与免费档位──
- [Together AI 定价](https://www.together.ai/pricing): le modèle et le taux de change
- [Anyscale 定价](https://www.anyscale.com/pricing)RayTurbo et les services de Ray
- [Northflank：Fireworks AI 替代方案](https://northflank.com/blog/7-best-fireworks-ai-alternatives-for-inference): comparer avec les évaluations
- [Infrabase：2026 年 AI 推理 API 服务商](https://infrabase.ai/blog/ai-inference-api-providers-compared)Le service commercial est à la disposition des autorités.
