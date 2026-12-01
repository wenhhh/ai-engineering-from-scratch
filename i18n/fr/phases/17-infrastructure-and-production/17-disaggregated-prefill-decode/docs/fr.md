# 预填充与解码分离(Décompression pré-remplissage/décodage):NVIDIA Dynamo

> Le projet de projet de la société Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dynamo Dyn$2M 量级的推理支出节省 30–40%，即每年 $600 à 800 000 $.$2M→$600800K sont le résultat intégré interne, non pas un cas unique publié, appliqué uniquement à des échelons de référence quantitatives, mais non à des citations en fonction de la valeur de ces données.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的分离与混部对比模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 08（推理指标）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi les précharges et les décompressions nécessitent des GPU différentes, et quantifier les pertes causées par le mélange.
- 绘制分离架构:预填充池、解码池、通过NIXL 传输 KV的链路,以及路由器──
- Il est également possible de décrire les conditions de la mise en œuvre de la structure de l'entreprise.
- 区分 NVIDIA Dynamo (位于服务之上) avec llm-d (Kubernetes 原生),并将两者匹配到适当运维环境──

## 问题(Le problème)

Vous êtes en train de travailler sur 8 blocs H100 Llama 3.3 70B. Pour les longs propositions de mots de compression, la plupart des calculs se produisent au cours de la phase de pré-compression, la GPU apparaît pendant le décompression. Pour les autres types de travaux, c'est-à-dire les longs propositions de mots de compression, la situation est inverse.

L'impact sur le budget est que: 2040% du temps de la GPU est gaspillé sur des ressources non correspondantes. Vous achetez H100 avec des capacités de calcul limitées, mais avec des décocs de stockage limités; ou achetez H100 avec une bande passante HBM, mais avec des charges de calcul limitées.

Le dépôt de la réserve de données est effectué en fonction de la taille de la réserve de données.

## 概念(Le concept)

### Pourquoi les goulots d'étranglement diffèrent-ils ?

**预填充（prefill）**En effet, le système de transformation est un système de transformation de la structure de la structure de l'élément de transformation.

**解码（decode）**Chaque fois que l'on génère un mot, chaque génération reçoit le poids total.

Pour les combiner, il faut acheter des GPU pour les deux. Les deux aspects sont bons, mais peu importe où ils sont utilisés, le prix est le même. Après une augmentation de la taille, vous souhaitez précharger la pile en utilisant la H100 et la capacité de calcul forte de la configuration, décoder la pile en utilisant la H200 et la réserve de ressources de stock forte de la configuration, ou en utilisant la quantification plus active.

### 架构(L'architecture)

```
            ┌──────────────┐
  请求 →    │    路由器    │ ───────────────────────┐
            └──────┬───────┘                        │
                   │                                │
                   ▼（仅提示词）                    │
            ┌──────────────┐    KV 缓存     ┌───────▼──────┐
            │   预填充池   │ ─── NIXL ────► │    解码池    │
            │ （计算密集） │                │ （内存密集） │
            └──────────────┘                └──────┬───────┘
                                                   │ 词元
                                                   ▼
                                                 客户端
```

NIXL est le mécanisme de transmission entre les points de NVIDIA. Il existe des RDMA/InfiniBand qui les utilisent, sinon ils reviennent à TCP. Le délai de transmission est inégal: pour les modèles 70B FP8, le KV de KV 缓存 nécessite généralement 2080ms.

### Dynamo et llm-d

**NVIDIA Dynamo**(GTC 2025  édition 1.0 officiellement disponible):
- 作为编排器运行在 vLLM、SGLang 和 TRT-LLM 之上──
- Planner Profiler  mesures de travail, charge de travail, SLA Planner Automatique de configuration pré-remplissage et décomposition proportion
- 核心使用 Rust,并支持 Python 扩展──
- 吞吐量增益:NVIDIA 报告 DeepSeek-R1 MoE 在 GB200 NVL72 + Dynamo 上、中等延迟区间内提升 6 倍(developer.nvidia.com,2025-06);社区关于完整Blackwell + Dynamo + DeepSeek-R1 服务最高 30 倍报告缺少单一一手来源,应视为趋势性描述──
- GB300 NVL72 + Dynamo: selon Dynamo 产品页面(developer.nvidia.com,未注明期),MoE 吞吐量相比Hopper最高提升 50 倍。

**llm-d**(Red Hat + AWS, Kubernetes 原生):
- 预填充、解码和路由器分别作为独立 Kubernetes Service──
- 按角色配置 HPA,预填充使用队列深度信号,解码使用 KV利用率信号──
- `topologyConstraint packDomain: rack`Le préchargement et le décompte des exemples seront concentrés sur la même planche, afin de réaliser un transfert KV à haut bande passante.
- Ilm-d 0.5(2026):分层 KV 卸载、缓存感知 LoRA 路由、UCCL 网络、缩容到零──

Si vous souhaitez utiliser un ordinateur de gestion situé sur le service, choisissez Dynamo. Si vous souhaitez utiliser les capacités de base de la vie de Kubernetes, vous avez décidé de mettre en place un système de gestion de la vie de la CNCF.

### 经济性 (économie)

内部 résultat global, non seulement un cas publié, mais uniquement en référence quantitative:

- Les dépenses de travail et de formation sont estimées à 2 millions de dollars par an.
- 切换为使用 动态的分离式服务──
- La demande de réponse est toujours en cours.
- 报告的节省为每年 $600K–$800 000 et une diminution de 30 à 40%
- Il n'y a pas de nouveaux appareils.

Ce chiffre, dérivé de l'ensemble des informations communiquées par plusieurs clients, n'est pas un seul cas. Le point de données public le plus proche est: Baseten utilise Dynamo KV 路由后,TTFT accélère 2 fois, la débit augmente de 61%; baseten.co,2025-10); VAST + CoreWeave prévoit que, au KV, le taux de résultat est de 4060% et que le nombre de mots disponibles pour chaque dollar augmente de 60130%.

### 何时不应分离 (Quand ne pas être décomposé)

- 提示词少于512词元,且输出少于200词元:传输开销超过收益──
- 型集群 ((<4 块 GPU): ne peut pas former assez de ressources disponibles
- L'équipe ne peut pas gérer les deux GPU autonomes, mais ce n'est pas facile à transporter.
- 没有 RDMA 网络:TCP 的传输开销更高──

### 路由器与阶段 17 · 11 的集成(Le routeur s'intègre à la phase 17 · 11)

Les requêtes seront soumises à la capacité de déchiffrement de son précédent; si elles ne correspondent pas, elles seront ensuite remplies à l'avance.

### Le MoE de Blackwell est le nombre réel.

GB300 NVL72 + Dynamo comparé à Hopper 基准, montre 50 fois plus de MoE 吞吐量──MoE 专家路由在预填充阶段偏重计算,在解码阶段偏重内存(专家缓存), de sorte que la séparation de l'architecture peut optimiser simultanément les deux aspects──2026

### 应记住的数字(Les nombres que vous devriez vous souvenir)

基准数字会变化,NVIDIA 和推理服务 季度都会发布更新结果──引用 引用 引用 引用 引用 引用

- GB200 NVL72 + Dynamo 上的DeepSeek-R1:中等延迟区间内,相比基准吞吐量约提升6倍(developer.nvidia.com,2025-06);社区对完整Blackwell + Dynamo 服务最高30倍的说法是趋势性汇总,缺少单一手来源──
- GB300 NVL72 + Dynamo:相比Hopper,MoE 吞吐量最高提升 50 倍(developer.nvidia.com,未注明期)
- 省参考值,内部综合结果而非单个案例: dans le cas où le SLA ne change pas, de chaque année $2M 支出中节省 $600 à 800K.
- Répartition de la valeur:提示词 >512 词元,且输出 >200 词元。
- 通过 NIXL 传输 KV:70B FP8 模型上,4K 提示词的 KV 传输需要 2080ms──

```figure
prefill-decode-split
```

## 动手使用(Utilisez-le)

`code/main.py`• la comparaison entre la partition et le service séparé, le rapport de la partition et le rapport de la partition, le rapport de la partition et le rapport de la partition;

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-disaggregation-decider.md` Il est déterminé si l'adoption d'une structure séparée est basée sur la charge de travail et le groupe de travail.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`                                                                                                                                                                                                                                                              
2. Pour P99 pré longueur de 8K 输出 de 300 词元 RAG 服务设计预填池和码池──
3. Pour utiliser complètement Kubernetes, pour Python, il n'y a pas de meilleur équipe, choisissez un parmi Dynamo et llm-d.
4. 计算 KV 传输成本:70B FP8 上的4K 预填充 = 约500 MB KV──RDMA 100 GB/s 下,传输 = 5ms;TCP 10 GB/s 下 = 50ms──哪个会影响你的SLA?
5. Le MoE 专家路由会改变 KV 访问模式―― si le MoE pour chaque mot activé différents spécialistes, comment se démarque le démarrage ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 为两个阶段使用独立 GPU 池 |
| NIXL | “NVIDIA 传输” | Dynamo 的节点间 KV 传输机制（RDMA/TCP） |
| NVIDIA Dynamo | “编排器” | 位于 vLLM/SGLang/TRT-LLM 之上的协调器 |
| llm-d | “Kubernetes 原生” | Red Hat + AWS 的 K8s 分离式服务栈 |
| Planner Profiler | “Dynamo 自动配置” | 测量工作负载，配置资源池比例 |
| SLA Planner | “Dynamo 策略” | 自动匹配预填充与解码速率，以满足 SLO |
| `packDomain: rack` | “llm-d 拓扑” | 将预填充与解码放在同一机架，以加快 KV 传输 |
| UCCL | “统一集合通信” | llm-d 0.5 中支持缩容到零的网络层 |
| MoE 专家路由（MoE expert routing） | “逐词元选择专家” | DeepSeek-V3 的模式，分离架构有助于优化 |

## 延伸阅读(Profondir la lecture)

- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/)
- [NVIDIA：在 Kubernetes 上部署分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)
- [TensorRT-LLM 分离式服务博客](https://nvidia.github.io/TensorRT-LLM/blogs/tech_blog/blog5_Disaggregated_Serving_in_TensorRT-LLM.html)
- [llm-d 的 GitHub 仓库](https://github.com/llm-d/llm-d)
- [llm-d 0.5 发布说明](https://github.com/llm-d/llm-d/releases)
