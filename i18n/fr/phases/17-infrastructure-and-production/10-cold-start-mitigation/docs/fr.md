# 无服务器 LLM 的冷启动缓解(Cold Start Mitigation pour les LLM sans serveur)

> Le modèle de la première génération de motos est un modèle qui a besoin de plusieurs minutes de service. Le modèle de la première génération de motos est un modèle qui a besoin de trois à huit minutes. Dans le cas d'un véritable serveur sans serveur, il n'y a pas de préchauffement, mais de service interruption.`min_workers=1`L'équipe de gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化冷启动路径模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 03（GPU 自动扩缩容，GPU Autoscaling）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 列出五层缓解冷启动缓解,并为每层说出一个工具或模式──
- Pour le modèle 70B, selon le point de création, le poids de téléchargement, le poids de chargement dans le HBM, le temps de démarrage du moteur et le temps de chargement total.
- 解释在线迁移为何传输输入词元(KB) plutôt que KV 缓存(GB), ainsi que le prix est recalculée。
- Pour le calcul de la charge de charge de la batterie: 付费, 付费, 接受冷启动尾延迟; pointé à l'importance de la mise en place `min_workers > 0`La valeur de l'AAS est de

## 问题背景 (le problème)

无服务器 LLM 端点夜间缩容容容到零, 8am 点流量突增──

1. Karpenter a créé une GPU.
2. Le récipient a un poids de 30 Go.
3. Le moteur sera chargé en HBM:45-120s, en fonction de la taille du modèle et de la vitesse de stockage.
4. VLLM ou TRT-LLM initiale CUDA 图、KV 缓存池、分词器:10-30s。

Le total de 220-510s, environ 3-8 minutes, est de retourner à un mot, alors que le SLA est de 2s──部署预热池(`min_workers=1`) Après, le problème semble disparaître, mais vous devez maintenant payer tout le temps pour un bloc de GPU 付費──5 商品各留一个预热副本,就算无人调用,每月也要付 5 × 24 × 30 = 3.600 GPU 小时──

L'objectif de la réduction du démarrage à froid est de maintenir l'économie du serveur sans en arriver à la lenteur du service toujours ouvert.

## 核心概念 (Le concept)

### 第 1 层: préposition节点镜像(Layer 1  images de nœuds pré-semencées,Bottlerocket)

AWS Bottlerocket 双卷架构将操作系统与数据分开.`EC2NodeClass`Le poids du nouveau module est déjà en activation, la deuxième étape et la troisième étape ont disparu.

Le GCP pour le traitement des données est la configuration de l'image VM de l'échelle de contenant pré-installée, Azure utilise le même modèle de gestion.

### 第2 层:模型流式加载(Layer 2  modèle de diffusion,Run:ai modèle de diffusion)

Il est nécessaire de charger le fichier complet après avoir répondu à la première demande, mais à chaque étape le pouvoir de chargement sera déversé dans le GPU 显存, le premier transformateur 块驻留后即可处理。NVIDIA Run:ai Model Streamer en 2026 vLLM 中原生提供, support S3、GCS、本地 NVMe。

### 第 3 层:GPU 显存快照(Layer 3  Snapshots de mémoire de la GPU,Modal)

Le module est chargé pour la première fois en GPU, y compris le poids, le CUDA 图、KV 缓存区域──.

### 第4 层:预热池(Layer 4  piscines chaudes,min_workers=1)

Le plus simple est de toujours garder une copie disponible, le coût pour un bloc de GPU, le temps et le temps.$0.85-$1,50/h pour éviter les 30s de démarrage froid; gros modèle plus prévoir: dépenser 4 $ / heure pour éviter 5 minutes de démarrage froid.

### 第 5 层:分层加载(Layer 5  Chargement à plusieurs niveaux,LLM sans serveur)

Le système de stockage sans serveurLLM va être déployé en couches: NVMe 快且容量大, DRAM 中等并承担中层, HBM 小但访问即时――权重预载到DRAM,再按需载入HBM──论文报告,相比简单磁盘到HBM加载,冷载延迟降低10-200倍── la production est encore en phase initiale, mais il existe déjà un système de stockage vLLM 集成──

### 第6 层:在线迁移,额外模式(Layer 6  migration en direct, modèle bonus)

节点因竞价实例回收或排空而不可用时,传统模式是冷启动另副本,并排空请求队列──在线迁移(Live migration) sera输入词元, seulement un nombre de KB, déplacé vers le point cible du modèle chargé, puis là-bas de nouveau calculer KV 缓存──重算比通过网络传输数 GB 的 KV 缓存便宜,适用于分离部署──

### 预热池计算(La mathématiques de la piscine chaude)

Pour les services de P99 TTFT SLA en 2s, la question n'est pas de savoir si il faut préchauffer la batterie, mais de savoir combien de préchauffage nécessaire, distribué aux routes.

- Les méthodes de communication de haute valeur, telles que les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, les discussions en ligne, etc.`min_workers=1-2`Il y a une autre.
- 后台批处理路径,如夜间分类:允许缩小到零,可接受 5-10 分钟冷启动──
- Résultats de la formation:`min_workers`, utiliser une capacité spéciale

### 先测量再优化 (mesure avant d'optimiser)

Nouveau point sur 70B  Modèle à déclencher à froid, par exemple:

| 阶段 | 时间 | 缓解措施 |
|-------|------|-----------|
| 节点创建 | 50s | Bottlerocket + 预置镜像、预热池 |
| 镜像拉取 | 180s | 预置数据卷，可消除 |
| 权重载入 HBM | 75s | 模型流式加载减半；GPU 快照消除 |
| 引擎初始化 | 20s | 持久化 CUDA 图缓存 |
| 首次前向 | 3s | 固有延迟下限 |
| **原始冷启动总计** | **328s** | |
| **缓解后总计** | **~15s** | 降低 22 倍 |

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- Modal: 2 à 4 secondes, utilisez la GPU 快照──
- Basé à 5 à 10 secondes, préchauffement inférieur à une seconde.
- 70B à la suite de 3 à 8 minutes.
- Retour:ai Modèle Streamer:权重加载约加速 2 倍。
- L'utilisation de la technologie de gestion de données sans serveur est un facteur de décalage de la charge de la mise à jour.

```figure
cold-start-pipeline
```

## 实际应用(Utilisez-le)

`code/main.py`Pour les mesures de réduction, les mesures de réduction des coûts de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-cold-start-planner.md` Selon la taille du modèle et la forme du flux, choisir les mesures de réduction à appliquer.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Lorsque le taux de demande de calcul est atteint, le prix de préchauffement par rapport au début du processus de démarrage conduit à une perte de SLO supplémentaire et le coût de la demande est moins cher.
2. 部署 13B 模型,P99 TTFT SLA 为 3s──选择能达到目标、层数最小的缓解组合──
3. Bottlerocket  préposition éliminer l'image de prise, mais le poids reste à partir de l'image de prise en charge dans HBM。 rapide照后端 NVMe 读取为 7 GB/s 时,计算 70B 模型实际耗时──
4. 无服务器服务商 Modal 提供 GPU 快照,团队以快照泄露个人身份信息(PII) 为由拒绝──论证
5. 设计分档预热池策略: payer用户、试用用户、批处理负载各需要多少预热副本?展示计算。

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 冷启动（Cold start） | “长时间停顿” | 新副本从请求到首词元的时间 |
| 预热池（Warm pool） | “最少常开实例” | `min_workers >= 1`，至少一个副本就绪 |
| 预置镜像（Pre-seeded image） | “预制 AMI” | 容器权重预先驻留的节点镜像 |
| Bottlerocket | “AWS 节点系统” | AWS 面向容器优化的操作系统，支持双卷快照 |
| 模型流式加载器（Model streamer） | “流式加载” | 重叠权重 I/O 与计算准备 |
| GPU 快照（GPU snapshot） | “恢复检查点到 HBM” | 序列化加载后 GPU 状态，重启时反序列化 |
| 分层加载（Tiered loading） | “NVMe + DRAM + HBM” | 存储层级结构，按需加载 |
| 在线迁移（Live migration） | “移动词元” | 传输 KB 级输入，在目标重算 KV |
| `min_workers` | “预热副本数” | 无服务器最少保活数量 |
| 缩容到零（Scale-to-zero） | “完全无服务器” | 空闲不收费，但承担完整冷启动代价 |

## 延伸阅读(Profondir la lecture)

- [Modal：冷启动性能](https://modal.com/docs/guide/cold-start): publicité et structure des points de contrôle
- [AWS Bottlerocket 仓库](https://github.com/bottlerocket-os/bottlerocket)Le modèle de l'écriture est le suivant:
- [NVIDIA Run:ai Model Streamer 仓库](https://github.com/run-ai/runai-model-streamer)Le pouvoir de calcul et de calcul
- [Baseten — 冷启动（Cold starts）](https://docs.baseten.co/deployment/autoscaling/cold-starts) 预热操作指南。
- [ServerlessLLM 论文（USENIX OSDI'24）](https://www.usenix.org/conference/osdi24/presentation/fu):: dégagement de conception
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/): délocalisation de la déploiement en ligne
