# GPU Kubernetes Autonomie de l'expansion de la capacité de l'expansion de la capacité de l'expansion de la capacité de l'expansion de la capacité de l'expansion de la capacité de l'expansion de la capacité de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de l'expansion de la capacité de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion de l'expansion

> La mise en place d'un système de planification automatique de la mise en œuvre de l'expansion de la CPU est une opération de planification automatique de la mise en œuvre de l'expansion de la CPU.`DCGM_FI_DEV_GPU_UTIL`La mesure est de la proportion de l'espace: 100% 既可能对应 10 个请求,也可能对应 100 个.`WhenEmptyOrUnderutilized`La stratégie est en train de mettre fin à l'industrie des GPU.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，队列深度扩缩容器的简化模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 绘制扩缩容三层结构(节点创建、成组调度、应用层),指明各层工具──
- Pourquoi ?`DCGM_FI_DEV_GPU_UTIL`Il a été créé par le groupe de recherche de l'HPA en collaboration avec le groupe de recherche de l'HPA.
- 描述成组调度, ainsi que KAI Scheduler 防止部分分配故障: 8 blocs de GPU ont 7 blocs vacants et ainsi de suite
- Il est également connu pour avoir été un grand succès dans la production de graphes graphiques.`WhenEmptyOrUnderutilized`),并说明2026年的安全替代设置──

## 问题背景 (le problème)

Le groupe a fourni un service de Master en droit, en configurant HPA en`DCGM_FI_DEV_GPU_UTIL`Pour le signal, le taux d'utilisation du temps de travail a été de 100%, l'HPA n'est pas étendu, car il a déjà considéré que les ressources sont pleines.

Un autre problème est l'utilisation de l'étagère de l'autoscaler du cluster.

Il y a aussi un problème: vous devez déployer à travers 2 nœuds à l'aide de 7 blocs vide de GPU de 8 blocs ⋅ Modèle 70B ⋅ Cluster ⋅ GPU de 3 nœuds, il faut ajouter 1 nœud ⋅ Cluster Autoscaler ⋅ GPU de 1 bloc manquant ⋅ Créer un nœud ⋅ Kubernetes ⋅ Démarrer le dernier bloc de GPU ⋅ alors que 7 blocs sont réservés ⋅ GPU de 7 blocs ⋅ GPU de 7 blocs ⋅ Transition ⋅ Attendre 4 minutes, continuer à dépenser ⋅

La capacité de détection de la GPU en 2026 n'est pas à l'origine de la HPA, mais plutôt de la création de nœuds de composition, de la régulation de composition et de la capacité de détection de signaux d'application.

## 核心概念 (Le concept)

### 第 1 层:节点创建(Layer 1  provisioning node,Carpenter)

Carpenter 监视等待中的 Pod, en environ 45-60 secondes créer un module; Cluster Autoscaler  Créer un module GPU  Généralement, cela prend 90 à 120 secondes.`NodePool`Si le module a besoin de 8 blocs H100, et que le groupe n'a pas de nœud correspondant, le carpentre créera directement un, plutôt que de développer un groupe de nœuds existant.

**整合陷阱（The consolidation trap）**Carpenter est un homme.`consolidationPolicy: WhenEmptyOrUnderutilized`Pour le GPU, il est dangereux. Il mettra fin à la mise en service de GPU, le module sera déplacé vers des exemples plus abordables, plus adaptés à la réglementation. Pour le logiciel, cela signifie la mise en service de la demande, et le nouveau module rechargera le modèle 70B, la perte de la capacité de quelques minutes et entraînera l'échec de la demande.

Configuration de sécurité du GPU:

```yaml
disruption:
  consolidationPolicy: WhenEmpty
  consolidateAfter: 1h
```

Il permet à Karpenter d'intégrer les nœuds du vrai espace pendant une heure, mais ne déplace pas les tâches du système.

### La deuxième couche: 成组调度 (couche 2  agencement de gang, KAI Scheduler)

KAI Scheduler (initialement nommé Karp, en anglais)

**成组调度（Gang scheduling）**Il faut 8 blocs de GPU pour démarrer le Pod, ou 8 blocs pour démarrer ensemble, ou tout ne démarre pas.

**拓扑感知（Topology awareness）**: Identifier les GPU utilisant NVLink, les GPU qui sont dans le même appareil, les GPU qui sont entre eux via InfiniBand  connexion, selon le présent Pôle de recherche en profondeur-V3 67B 张量并行工作负载必须保持在同一 NVLink 域,KAI Scheduler va respecter cette exigence。

**分层队列（Hierarchical queues）**Les équipes de formation de l'équipe B peuvent s'emparer des ressources de production de l'équipe A en fonction des mêmes GPU.

KAI  comme réducteur d'aide et planificateur et non déployé, via la charge de travail  option de l'utiliser  RAI  et vLLM production-stack  sont fournis 

### 第 3 étage: la mise en œuvre des signaux de niveau de l'application

**HPA 陷阱（The HPA trap）**- Le numéro de la liste:`DCGM_FI_DEV_GPU_UTIL`Il est possible de calculer le taux d'utilisation de la GPU à l'échelle de l'échelle de l'échelle de production.

Pire encore, les moteurs VLLM et autres vont pré-distribuer KV 缓存显存,`--gpu-memory-utilization`Décider que même si une seule demande, la consommation de l'équipement reste à environ 90%, en fonction de l'équipement de l'équipement, la capacité de production ne diminuera jamais.

**2026 年的替代信号（2026 replacement signals）**- Le numéro de la liste:

- 队列深度(Deuxueur de file d'attente): attendre le pré-remplissage
- KV 缓存利用率(KV cache utilisation): répartition sur le bloc de séquence active.
- Chaque numéro de P99 TTFT:
- Il y a un nombre de demandes de service (en anglais seulement).

NVIDIA Dynamo Planner 和 llm-d Workload Variant Autoscaler Utilisez ces signaux pour augmenter le nombre de personnes qui sont en charge de la charge de travail.

### 何时使用哪种工具(Quand utiliser quoi)

| 扩缩容决策 | 工具 |
|----------------|------|
| 增删节点 | Karpenter |
| 调度多 GPU 作业 | KAI Scheduler |
| 增删副本 | Dynamo Planner / llm-d WVA，或基于队列深度的自定义 HPA |
| 选择 GPU 类型 | Karpenter NodePool |
| 抢占低优先级资源 | KAI Scheduler 队列 |

### 预填充与解码分离会增加复杂性(Le pré-remplissage/décodage désagrégé complique tout)

Si l'on utilise les deux types de poudres et différents signaux de déclenchement: les poudres de déclenchement en fonction de la profondeur de la file d'attente, les poudres de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement en fonction de la capacité de déclenchement.`Services`, selon les rôles de la configuration de l'HPA. Ne pas essayer d'utiliser le même HPA.

### Le début froid est aussi important ici.

Le temps de chargement des modèles est de 45 à 60 secondes, puis le chargement de 20 Go et le chargement du moteur d'initialisation, le chargement de la requête de chargement de 2 à 5 minutes.`min_workers=1`), ou dans l'application utilise un mécanisme similaire à Modal de contrôle de points de contrôle (checkpointing) ⋅

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- GPU 节点创建:Carpenter 约45-60s,Cluster Autoscaler 约90-120s。
- La mise en œuvre de la stratégie de l'AI prévient la part de la distribution des pertes, c'est-à-dire la défaillance des pièges.
- `DCGM_FI_DEV_GPU_UTIL`Il est également possible de faire des tests de détection de la fréquence de l'appareil.
- Carpenter `WhenEmptyOrUnderutilized`L'utilisation de la GPU dans le processus de mise à jour`WhenEmpty + consolidateAfter: 1h`Il y a une autre.

```figure
autoscaling
```

## 实际应用(Utilisez-le)

`code/main.py`En gros, le nombre de requêtes non satisfaites, le nombre de minutes et le nombre de points complets, sont calculés en fonction de la taille de la gamme de données.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-gpu-autoscaler-plan.md` Conçues en fonction de la forme et du SLO du groupe de travail, trois niveaux de schéma d'expansion automatique

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊突发负载下, la simple occupation de l'espace par rapport à HPA 丢弃, alors que la requête de la profondeur de la queue HPA 处理
2. Pour le H100 SXM5 上运行 Llama 3.3 70B FP8 的集群设计  Karpenter NodePool──指定 `capacity-type`- Je suis là.`disruption.consolidationPolicy`- Je suis là.`consolidateAfter`, ainsi que pour empêcher les charges non GPU de pénétrer dans ces points de contamination (Taint)
3. Le rapport de l'équipe de déploiement de cartes est en attente, car il existe des GPU disponibles, mais il est impossible de réguler.
4. Pour séparer le déploiement du préchargement du Pod et le déploiement du Pod, sélectionnez différents signes de déploiement,并论证──
5. Un service de production 24x7 produit en moyenne 60 demandes de perte par jour, P99 TTFT > 10s ⋅ calcul`WhenEmptyOrUnderutilized`Le coût de l'intégration

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Karpenter | “节点创建器” | Kubernetes 节点扩缩容器，创建耗时不到一分钟 |
| Cluster Autoscaler | “旧扩缩容器” | 较早的 Kubernetes 节点扩缩容器，按组扩容且较慢 |
| KAI Scheduler | “GPU 调度器” | 提供成组调度、拓扑和队列的辅助调度器 |
| 成组调度（Gang scheduling） | “全有或全无” | 原子调度 N 个 Pod，或全部延后 |
| 拓扑感知（Topology awareness） | “机架感知” | 依据 NVLink、IB 和机架位置放置 Pod |
| `DCGM_FI_DEV_GPU_UTIL` | “GPU 利用率” | 占空比指标，不适合作为 LLM 扩缩容信号 |
| 队列深度（Queue depth） | “等待的请求” | 预填充受限扩缩容的正确 HPA 信号 |
| KV 缓存利用率（KV cache utilization） | “显存压力” | 解码受限扩缩容的正确 HPA 信号 |
| 节点整合（Consolidation） | “Karpenter 整合” | 终止节点，迁往更便宜的实例类型 |
| `WhenEmpty + 1h` | “安全整合” | 不驱逐运行中 GPU 作业的策略 |

## 延伸阅读(Profondir la lecture)

- [KAI Scheduler GitHub 仓库](https://github.com/kai-scheduler/KAI-Scheduler): archives de conception et exemples de configuration
- [Karpenter 中断控制](https://karpenter.sh/docs/concepts/disruption/): intégration stratégique et GPU sécurité de configuration par défaut
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)Le plan de dynamo est élargi.
- [Ray 文档：RayClusters 的 KAI Scheduler](https://docs.ray.io/en/latest/cluster/kubernetes/k8s-ecosystem/kai-scheduler.html)Ray est un homme de la musique.
- [AWS EKS 计算与扩缩容最佳实践](https://docs.aws.amazon.com/eks/latest/best-practices/aiml-compute.html)Il est également un des principaux acteurs de la société.
- [llm-d GitHub 仓库](https://github.com/llm-d/llm-d)Chargement de travail Variant Autoscaler 设计。
