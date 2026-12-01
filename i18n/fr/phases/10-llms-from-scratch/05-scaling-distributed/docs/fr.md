# 扩展规模:分布式训练、FSDP、DeepSpeed(Scaling: Formation distribuée, FSDP, DeepSpeed)

> 124M 模型能在单张GPU上训练――现在试试70亿参数:模型装不进显存,数据在单机上需要运行数周――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Utiliser PyTorch pour réaliser une formation de mise en œuvre de données parallèle distribuée, DDP, dans plusieurs GPUs.
- Pour déterminer la taille du modèle calculer le poids, l'état de l'optimisateur, la température, le budget de la mémoire activée, déterminer les exigences minimales de matériel
- 配置全分片数据并行(Full Sharded Data Parallel, FSDP) ou DeepSpeed 零冗余优化器(Zero Redundancy Optimizer, ZeRO) de la phase, va le modèle état de fragmentation à plusieurs GPU, capacité sur une seule carte de stockage du modèle

## 问题(Le problème)

Un modèle de paramètres 7B utilise 16 bits de float point,FP16), seulement le poids est nécessaire à 14GB. Adam 优化器 pour chaque paramètre extra conserve deux états, à savoir unétape 二阶矩估算, il a besoin de 28GB.

Il y a 80 Go de stockage.

80 Go sont utilisés 56 Go, il ne reste plus que 24 Go pour l'activation des calculs, c'est-à-dire qu'il faut conserver la valeur moyenne de l'action.

Réessayer 70B 参数。FP16 权重就有140GB,单卡放不下。仅存权重就至少需要2张A100,2 x 80GB = 160GB。加上优化器状态和梯度,需要更多:至少3张以上,根据实际分片策略往往需要8-16张。

Llama 3 405B en 16,384 张 NVIDIA H100 上训练, estimation du coût de calcul de 1 milliard de dollars. DeepSeek V3 通过架构与训练效率的设计,以约5.6亿美元训练出可比模型;混合专家(Mixure of Experts,MoE) rend chaque mot seulement activée partie paramètres.

Ce cours présente quatre stratégies possibles pour faire un entraînement à grande échelle: données alignées, volumes alignées, flux de données et flux de données.

## 概念(Le concept)

### Pourquoi il faut une distribution ?

Voici le calcul de l'incarnation du modèle réel, chaque chiffre est calculé par le calcul, et non par une estimation.

| 模型 | 参数量 | 权重（FP16） | Adam 状态 | 梯度（FP16） | 总计，不含激活 |
|-------|--------|----------------|-------------|------------------|----------------------|
| GPT-2 Small | 124M | 248 MB | 992 MB | 248 MB | 1.5 GB |
| Llama 3 8B | 8B | 16 GB | 64 GB | 16 GB | 96 GB |
| Llama 3 70B | 70B | 140 GB | 560 GB | 140 GB | 840 GB |
| Llama 3 405B | 405B | 810 GB | 3,240 GB | 810 GB | 4,860 GB |

Adam  état   Cette colonne est grande. Adam pour chaque paramètre conserve la moyenne de m et la différence de v, en utilisant 32 bits de float pointes 32 bits de float point,FP32) 70B 模型对应 70B x 4 octets x 2 = 560GB, il suffit d'optimisateur pour obtenir 7张 A100。

单张H100 有80GB──Llama 3 405B 至少需要61张H100 才能存下权重、优化器和梯度,加上激活还会更多──Meta 使用16384张GPU,不是因为想用,而是因为必须用──

### Numéro de données

C'est la stratégie distribuée la plus simple. Le modèle complet sera copié à N 张 GPU, chaque séquence d'entraînement divisée en N 份. Chaque GPU exécutera des échantillons de données à la fois à l'avant et à l'arrière, puis se répandra à la moyenne. Chaque GPU utilise la même échelle de la même échelle pour mettre à jour les copies, de sorte que toutes les copies restent en phase.

**优点：**吞吐量线性扩展──N 张 GPU Chaque étape de traitement N 倍数据, la communication est limitée à la moyenne de la échelle, peut être complétée par le calcul.

**缺点：**Chaque GPU conserve un modèle complet, l'état et la température de l'optimisateur.

**计算：**Il est également possible de modifier le nombre de paquets de données par rapport à la taille de la série.

```mermaid
graph TD
    subgraph DataParallel["数据并行（N=4 张 GPU）"]
        B["完整批次\n(1024 个样本)"] --> S["拆分"]
        S --> G1["GPU 1\n完整模型副本\n256 个样本"]
        S --> G2["GPU 2\n完整模型副本\n256 个样本"]
        S --> G3["GPU 3\n完整模型副本\n256 个样本"]
        S --> G4["GPU 4\n完整模型副本\n256 个样本"]
        G1 --> AR["全归约（AllReduce）\n平均梯度"]
        G2 --> AR
        G3 --> AR
        G4 --> AR
        AR --> U["更新\n（所有 GPU 相同）"]
    end

    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style G1 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G3 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style AR fill:#1a1a2e,stroke:#51cf66,color:#fff
    style U fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### 张量并行(Paralelisme de la tension)

Répartition d'une seule couche en plusieurs GPUs.

Pour une autre version, le GPU est utilisé pour une série de quatre ou plusieurs couches de graphisme.

**优点：**Réduire le poids du modèle à 8 GPU par carte, conservant environ 8,75 B de poids de paramètres.

**缺点：**Chaque niveau nécessite une GPU rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus rapide, une GPU plus plus rapide, une GPU plus plus plus rapide, une GPU plus plus plus plus rapide, une GPU plus plus plus plus plus rapide, une GPU plus plus plus plus plus plus plus plus plus rapide, une GPU plus plus plus plus plus plus plus plus plus plus plus plus plus rapide, une GPU plus plus plus plus plus plus plus plus plus plus plus plus plus plus plus plus, plus plus plus plus plus plus plus plus plus plus, plus plus plus plus plus plus, plus plus plus de GPU plus de GPU plus, plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus de plus

**实际应用：**Megatron-LM a créé une ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de

### 流水线并行(Parallélisme du pipeline)

按层拆分模型。GPU 1 运行第1-8层,GPU 2 运行第9-16层,GPU 3 运行第17-24层,GPU 4 运行第25-32层。数据沿流水线流动:GPU 1 计算自己的层并把激活发发送给 GPU 2,GPU 2 计算后发送给 GPU 3,依次类推──

**优点：**La GPU 间通信 est très faible, seulement en activation de la phase limite, par rapport à la phase ou au pouvoir important petit plus, la bande passante est faible, donc adapté à la phase transnationale.

**缺点：**流水线气泡 (流水线气泡)  流水线泡)  简单流水线有N个阶段时,GPU utilization rate只有1/N──

**GPipe 和 PipeDream**En décomposant les lots en petits lots pour résoudre le problème de la bulle. Le GPU 1 complète les petits lots 1 et commence immédiatement les petits lots 2, permettant à chaque étape de la ligne d'eau de calculer la surépidémie.

### L'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de référentientientientière (FSDP (FSDP (FSDP)

FSDP combine l'expansionnalité des parallèles de données avec l'efficacité de la mémoire des fragments.

Chaque niveau de la mise en œuvre de la politique de sécurité**全收集（All-gather）**, de l'ensemble du GPU  collecter des paramètres complets à chaque GPU  内存中.**归约散发（Reduce-scatter）**, partageant les échelles, pour que chaque carte ne survienne qu'à 1/N de la échelle.

**70B 模型在 8 张 GPU 上的计算：**

| 组件 | 不使用 FSDP | 使用 FSDP |
|-----------|-------------|-----------|
| 权重（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| Adam 状态（FP32） | 每卡 560 GB | 每卡 70 GB |
| 梯度（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| **总计** | **每卡 840 GB** | **每卡 105 GB** |

Il faut au moins 16 cartes pour être inférieure à 80 Go, ou combiner activation checkpointing), en revanche, les réguler activément au lieu de les conserver.

Parce que chaque couche doit être recueillie avant, le coût de la communication est plus élevé que le coût de la collecte de données ordinaire.

```mermaid
graph TD
    subgraph FSDP["全分片数据并行（FSDP，4 张 GPU）"]
        direction TB
        S["模型：4 层，已分片"]

        subgraph GPU1["GPU 1"]
            G1S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU2["GPU 2"]
            G2S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU3["GPU 3"]
            G3S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU4["GPU 4"]
            G4S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end

        AG["全收集（All-Gather）\n（重建完整参数\n在每层之前）"]
        FW["前向传播\n（临时保存完整参数）"]
        RS["归约散发（Reduce-Scatter）\n（分发梯度分片\n在反向传播之后）"]

        S --> GPU1
        S --> GPU2
        S --> GPU3
        S --> GPU4
        GPU1 --> AG
        GPU2 --> AG
        GPU3 --> AG
        GPU4 --> AG
        AG --> FW
        FW --> RS
    end

    style G1S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G3S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G4S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style AG fill:#1a1a2e,stroke:#e94560,color:#fff
    style FW fill:#1a1a2e,stroke:#51cf66,color:#fff
    style RS fill:#1a1a2e,stroke:#e94560,color:#fff
```

### ZERO à haute vitesse

ZeRO de DeepSpeed, c'est-à-dire Zero Redundancy Optimizer, est similaire au concept de FSDP, mais développé indépendamment par Microsoft. Il définit trois étapes, dont le degré augmente progressivement:

| 阶段 | 分片内容 | 内存节省 | 通信 |
|-------|--------|---------------|---------------|
| ZeRO-1 | 仅优化器状态 | 约缩小 4 倍 | 与数据并行相同 |
| ZeRO-2 | 再加梯度 | 约缩小 8 倍 | 稍多 |
| ZeRO-3 | 再加参数 | 约缩小 N 倍，N 张 GPU | 每层全收集 |

ZeRO-3 est un modèle de détection de la FSDP, nom différent, mécanisme identique.

DeepSpeed a également introduit ZeRO-Offload, qui permettra d'optimiser l'état du processeur pour décharger le processeur à un niveau plus facile, mais capable de libérer le GPU.

### 混合精度训练(Trainage de précision mixte)

现代训练同时使用多种浮点格式:

- **前向传播：**Le nombre de mémoires de la base de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure
- **主权重（Master weights）：**FP32,32 位──由优化器维护,保证权重更新的数值精度──
- **损失缩放（Loss scaling）：**Le facteur de décomposition de la perte de la valeur est le facteur de décomposition de la perte de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de

BF16 et FP32 ont la même gamme d'indices, moyenne à 8 indices, mais la précision est réduite, le nombre final à seulement 7 indices, FP32 à 23 places.

Le traitement de la quantité de contenu de Google (Tensor Processing Unit,TPU) utilise à l'origine le BF16──NVIDIA A100、H100 avec le support FP16 et BF16──L'industrie a beaucoup déménagé vers le BF16, car elle a perdu des pertes et réduit les problèmes──

**7B 模型的内存比较：**

| 精度 | 权重 | 优化器 | 梯度 | 总计 |
|-----------|---------|-----------|-----------|-------|
| 全部 FP32 | 28 GB | 56 GB | 28 GB | 112 GB |
| 混合精度，BF16 + FP32 主权重 | 14 GB | 56 GB | 14 GB | 84 GB |

L'état de l'optimisateur est toujours FP32, il occupe la majeure partie de la mémoire.

### Megatron-LM avec trois dimensions并行(Megatron-LM et parallélisme 3D)

Les entraînements de grande envergure réels sont composés de trois catégories:

- Dans les groupes d'utilisateurs**数据并行**, étendre la masse
- Dans le cadre de l'utilisation**张量并行**, décomposez la couche à 8 张 GPU
- Dans le cadre de l'utilisation**流水线并行**, décomposez les couches en différentes machines

Llama 3 405B dans 16 384 张 H100
- 节点内 8 路张量并行, par节点 8 张 GPU
- 16 étapes de la ligne de circulation
- Résidu de la dimension sur 128 路数据并行,16,384 / 8 / 16 = 128

Cette décomposition en trois dimensions, 8 x 16 x 128 = 16,384, permet de développer la formation à plusieurs milliers de GPUs.

DeepSeek V3  adopte différentes méthodes ⋅ ses composants techniques mixtes ⋅ activent seulement 671B ⋅ 37B ⋅ donc chaque GPU doit simplement calculer les paramètres actifs, et conserver la correspondance ⋅ elles utilisent 2.048 张 H800 ⋅ entraînement, pas jusqu'à 1/8, le coût de Meta GPU ⋅$5.6M，Meta 则估计为 $100 M.

```mermaid
graph TD
    subgraph ThreeD["三维并行（Llama 3 405B）"]
        direction TB
        subgraph DP["数据并行（128 路）\n把批次拆到 128 组"]
            subgraph PP["流水线并行（16 路）\n把层拆到 16 个阶段"]
                subgraph TP["张量并行（8 路）\n把每层拆到 8 张 GPU"]
                    G1["GPU 1\n第 1-N 层的切片"]
                    G2["GPU 2\n第 1-N 层的切片"]
                    G8["GPU 8\n第 1-N 层的切片"]
                end
            end
        end
    end

    N1["总计： 8 x 16 x 128 = 16,384 GPUs"]

    style G1 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G8 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style N1 fill:#1a1a2e,stroke:#e94560,color:#fff
```

```figure
paged-kv-cache
```

## 动手实现(Cachez-le)

### 步骤 1:模拟数据并行(Étapes 1: Simuler le parallélisme des données)

Pour les décomposer en GPU, chaque carte est mise en œuvre sur sa propre pièce, à nouveau en moyenne.

```python
import numpy as np

def simulate_data_parallelism(data, num_gpus, model_fn):
    batch_size = len(data)
    shard_size = batch_size // num_gpus
    remainder = batch_size % num_gpus

    gpu_losses = []
    gpu_gradients = []

    offset = 0
    for gpu_id in range(num_gpus):
        extra = 1 if gpu_id < remainder else 0
        shard = data[offset:offset + shard_size + extra]
        offset += shard_size + extra

        loss, grad = model_fn(shard)
        gpu_losses.append(loss)
        gpu_gradients.append(grad)

    avg_loss = np.mean(gpu_losses)
    avg_gradient = np.mean(gpu_gradients, axis=0)

    return avg_loss, avg_gradient
```

L'ensemble des données est en moyenne, est la seule communication possible. En réalité, le NVIDIA GPU utilise NVIDIA 集合通信库 (NVIDIA Collective Communications Library, NCCL) pour réaliser l'ensemble des données.

### 步骤 2:模拟张量并行(Étapes 2: Simuler le parallélisme de la tension)

Pour le calcul de la gravité de la matrice, on peut décomposer plusieurs GPU, chaque carte exécutant une partie de la matrice, puis reassembler le résultat.

```python
def simulate_tensor_parallelism(input_data, weight_matrix, num_gpus):
    d_in, d_out = weight_matrix.shape
    assert d_out % num_gpus == 0, f"d_out {d_out} not divisible by num_gpus {num_gpus}"
    shard_size = d_out // num_gpus

    partial_results = []
    for gpu_id in range(num_gpus):
        start = gpu_id * shard_size
        end = start + shard_size
        weight_shard = weight_matrix[:, start:end]

        partial = input_data @ weight_shard
        partial_results.append(partial)

    full_output = np.concatenate(partial_results, axis=-1)

    direct_output = input_data @ weight_matrix
    error = np.abs(full_output - direct_output).max()

    return full_output, error
```

L'erreur doit être correcte à zéro ou à l'échelle de l'épreuve de la machine.

列并行(Colonne-parallèle) L'étage de ligne décompose la dimension de sortie,合并时拼接;行并行(Row-parallèle) Décompose la dimension de sortie,合并时求和和。Transformer la première hauteur de la ligne du réseau de la première ligne de ligne avec la ligne de ligne, la deuxième hauteur avec la ligne de ligne, afin d'éviter toute rechute entre les deux niveaux。

### 步骤 3:模拟流水线并行(Étape 3: Simuler le parallélisme du pipeline)

Pour décomposer le modèle en GPU virtuel, il est possible de démontrer la question de la bulle de l'air dans la phase suivante du calcul.

```python
def simulate_pipeline_parallelism(num_layers, num_stages, num_microbatches):
    layers_per_stage = num_layers // num_stages

    timeline = {}
    clock = 0

    for mb in range(num_microbatches):
        for stage in range(num_stages):
            start_time = max(
                timeline.get((stage, mb - 1, "fwd"), (0, 0))[1] if mb > 0 else 0,
                timeline.get((stage - 1, mb, "fwd"), (0, 0))[1] if stage > 0 else 0,
            )
            end_time = start_time + layers_per_stage
            timeline[(stage, mb, "fwd")] = (start_time, end_time)

    last_fwd_end = max(v[1] for v in timeline.values())

    for mb in range(num_microbatches - 1, -1, -1):
        for stage in range(num_stages - 1, -1, -1):
            deps = [last_fwd_end]
            if mb < num_microbatches - 1 and (stage, mb + 1, "bwd") in timeline:
                deps.append(timeline[(stage, mb + 1, "bwd")][1])
            if stage < num_stages - 1 and (stage + 1, mb, "bwd") in timeline:
                deps.append(timeline[(stage + 1, mb, "bwd")][1])
            start_time = max(deps)
            end_time = start_time + layers_per_stage
            timeline[(stage, mb, "bwd")] = (start_time, end_time)

    total_time = max(v[1] for v in timeline.values())
    compute_time = num_microbatches * num_stages * layers_per_stage * 2
    bubble_fraction = 1.0 - compute_time / (total_time * num_stages)

    return timeline, total_time, bubble_fraction
```

4 étapes ∙ 1 micro-partie, le taux de bouffée est de 75%, à tout moment trois tiers dans quatre cartes ∙ 16 micro-partie, il est de 19% ∙ Le coût de l'élimination des bouffées est de l'inventaire: il faut conserver en même temps toutes les activations en cours ∙

### 步骤 4: le compteur de mémoire

精确计算训练 l'accès à la mémoire de modèle de taille.

```python
def memory_calculator(
    params_billions,
    precision_bytes=2,
    optimizer="adam",
    num_gpus=1,
    sharding="none",
    sequence_length=2048,
    batch_size_per_gpu=1,
    hidden_dim=None,
    num_layers=None,
):
    params = params_billions * 1e9

    weight_memory = params * precision_bytes

    if optimizer == "adam":
        optimizer_memory = params * 4 * 2
    elif optimizer == "sgd":
        optimizer_memory = params * 4
    else:
        optimizer_memory = 0

    gradient_memory = params * precision_bytes

    total_no_activation = weight_memory + optimizer_memory + gradient_memory

    if hidden_dim and num_layers:
        activation_per_layer = (
            sequence_length * batch_size_per_gpu * hidden_dim * precision_bytes * 4
        )
        activation_memory = activation_per_layer * num_layers
    else:
        activation_memory = params * precision_bytes * 0.5

    if sharding == "fsdp" or sharding == "zero3":
        weight_memory /= num_gpus
        optimizer_memory /= num_gpus
        gradient_memory /= num_gpus
    elif sharding == "zero2":
        optimizer_memory /= num_gpus
        gradient_memory /= num_gpus
    elif sharding == "zero1":
        optimizer_memory /= num_gpus

    per_gpu_total = weight_memory + optimizer_memory + gradient_memory + activation_memory

    return {
        "params_billions": params_billions,
        "weights_gb": weight_memory / 1e9,
        "optimizer_gb": optimizer_memory / 1e9,
        "gradients_gb": gradient_memory / 1e9,
        "activations_gb": activation_memory / 1e9,
        "per_gpu_total_gb": per_gpu_total / 1e9,
        "total_across_gpus_gb": per_gpu_total * num_gpus / 1e9,
        "fits_on_80gb": per_gpu_total / 1e9 <= 80,
        "num_gpus": num_gpus,
        "sharding": sharding,
    }
```

Ce calculateur répond à toutes les questions posées par les ingénieurs: I need how much张 GPU?Envoyer la taille du modèle, voir si elle est mise en bas.

### 步骤 5: Mixed精度模拟(Étape 5: Simulation de précision mixte)

Comparer la prise de mémoire de FP32、FP16 et de l'entraînement à l'exactitude mixte

```python
def mixed_precision_comparison(params_billions):
    params = params_billions * 1e9

    fp32_weights = params * 4
    fp32_optimizer = params * 4 * 2
    fp32_gradients = params * 4
    fp32_total = fp32_weights + fp32_optimizer + fp32_gradients

    fp16_weights = params * 2
    fp16_master = params * 4
    fp16_optimizer = params * 4 * 2
    fp16_gradients = params * 2
    fp16_total = fp16_weights + fp16_master + fp16_optimizer + fp16_gradients

    mixed_weights = params * 2
    mixed_optimizer = params * 4 * 2
    mixed_gradients = params * 2
    mixed_total = mixed_weights + mixed_optimizer + mixed_gradients

    return {
        "fp32_total_gb": fp32_total / 1e9,
        "fp16_with_master_gb": fp16_total / 1e9,
        "mixed_bf16_gb": mixed_total / 1e9,
        "savings_vs_fp32": 1 - mixed_total / fp32_total,
    }
```

La plupart des gens sont surpris: l'exactitude mixte ne permettra pas de réduire la mémoire à moitié.

## 实际应用(Utilisez-le)

### 运行全部模拟(Run toutes les simulations)

```python
def run_all_demos():
    print("=" * 70)
    print("DATA PARALLELISM SIMULATION")
    print("=" * 70)

    np.random.seed(42)
    data = np.random.randn(64, 32)
    weight = np.random.randn(32, 16)

    def model_fn(batch):
        output = batch @ weight
        loss = np.mean(output ** 2)
        grad = 2 * batch.T @ (batch @ weight) / len(batch)
        return loss, grad

    for n_gpus in [1, 2, 4, 8]:
        loss, grad = simulate_data_parallelism(data, n_gpus, model_fn)
        print(f"  {n_gpus} GPUs: loss={loss:.4f}, grad_norm={np.linalg.norm(grad):.4f}")

    print()
    print("=" * 70)
    print("TENSOR PARALLELISM SIMULATION")
    print("=" * 70)

    x = np.random.randn(4, 8192)
    W = np.random.randn(8192, 8192)

    for n_gpus in [1, 2, 4, 8]:
        output, error = simulate_tensor_parallelism(x, W, n_gpus)
        print(f"  {n_gpus} GPUs: output_shape={output.shape}, max_error={error:.2e}")

    print()
    print("=" * 70)
    print("PIPELINE PARALLELISM SIMULATION")
    print("=" * 70)

    for n_mb in [1, 4, 8, 16, 32]:
        _, total_t, bubble = simulate_pipeline_parallelism(32, 4, n_mb)
        print(f"  {n_mb:2d} micro-batches: total_time={total_t:4d}, bubble={bubble:.1%}")

    print()
    print("=" * 70)
    print("MEMORY CALCULATOR")
    print("=" * 70)

    configs = [
        (7, "none", 1),
        (7, "fsdp", 8),
        (70, "none", 1),
        (70, "fsdp", 8),
        (70, "fsdp", 16),
        (405, "fsdp", 64),
        (405, "fsdp", 128),
    ]

    print(f"  {'Model':>8} {'Sharding':>8} {'GPUs':>5} {'Per-GPU':>10} {'Fits 80GB':>10}")
    print("  " + "-" * 50)
    for params, shard, gpus in configs:
        result = memory_calculator(params, num_gpus=gpus, sharding=shard)
        fits = "Yes" if result["fits_on_80gb"] else "No"
        print(f"  {params:>6}B {shard:>8} {gpus:>5} {result['per_gpu_total_gb']:>8.1f}GB {fits:>10}")

    print()
    print("=" * 70)
    print("MIXED PRECISION COMPARISON")
    print("=" * 70)

    for params_b in [7, 13, 70, 405]:
        result = mixed_precision_comparison(params_b)
        print(f"  {params_b}B: FP32={result['fp32_total_gb']:.0f}GB, "
              f"Mixed BF16={result['mixed_bf16_gb']:.0f}GB, "
              f"Savings={result['savings_vs_fp32']:.0%}")
```

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-distributed-training-planner.md` La taille du modèle d'entrée et le matériel disponible, cette partie de la formule Prompt) fournira un plan de formation déployé complet: stratégie de mise en œuvre, budget de stockage, déploiement de la communication et débit prévu 

## 练习(Les exercices)

1. 修改内存计算器,加入激活检查点──启用后,仅每第 K 层保存激活,典型 K=1,表示全部重算──展示内存与计算的权衡:节省多少内存,训练慢多少?

2. 扩展流水线并行模拟,实现 PipeDream 使用 一前向一反向(One Forward, One Backward,1F1B)调度──对 4 阶段、8 微批次,与简单调度比气泡比例──1F1B 更早开始反向传播,因此峰值内存应更小──

3. 实现梯度累积 (accumulation de gradients) 模拟器── ne se produit pas dans chaque petit groupe, mais dans le local K 步再归归约── démontrer comment la communication sera réduite K 倍, en même temps obtenir le même degré final, donc la formation est la même──

4. Construire un estimateur de coûts ⋅ donner une taille de modèle ⋅ objectif ⋅ nombre de composants ⋅ type de GPU ⋅ A100 ⋅$2/hr，H100 为 $3,50/h, ainsi que des stratégies de mise en œuvre, des estimations de la formation et des coûts de formation en dollars.$100M，DeepSeek V3 约 $5,6 M.

5. Pour le calcul de l'équipement de stockage, rejoignez ZeRO-Offload. Supposons que chaque module de CPU soit en stockage de 512 Go, NVMe 2TB.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据并行（Data parallelism） | “每卡复制模型” | 每卡处理不同数据分片，每步后通过全归约平均梯度 |
| 张量并行（Tensor parallelism） | “把一层拆到多个 GPU” | 划分权重矩阵，每卡计算部分矩阵乘法，需要快速 NVLink 互连 |
| 流水线并行（Pipeline parallelism） | “把层拆到多个 GPU” | 每卡运行不同层组，数据通过微批次流经流水线，减少气泡 |
| 全分片数据并行（Fully Sharded Data Parallel，FSDP） | “全部分片” | 每卡保存权重、梯度、优化器状态的 1/N，计算前全收集 |
| 零冗余优化器（Zero Redundancy Optimizer，ZeRO） | “DeepSpeed 版 FSDP” | 三个阶段依次分片优化器状态、再加梯度、再加参数 |
| 全归约（All-reduce） | “跨 GPU 求平均” | 集合操作，每卡最终得到所有 GPU 输入之和或平均值，通常采用环形全归约 |
| 全收集（All-gather） | “从所有 GPU 收集” | 集合操作，每卡最终得到全部 GPU 数据的拼接，FSDP 用它重建完整参数 |
| 归约散发（Reduce-scatter） | “求和并分发” | 先归约求和，再把不同块散发到不同 GPU，FSDP 用它分片梯度 |
| 混合精度（Mixed precision） | “半精度训练” | 前向、反向采用 FP16/BF16，优化器状态采用 FP32；节省约 25% 而非 50% 内存，因为优化器占主导 |
| 流水线气泡（Pipeline bubble） | “流水线空闲时间” | GPU 等待前一阶段数据的空闲时间占比，可用更多微批次降低 |

## 延伸阅读(Profondir la lecture)

- [Rajbhandari 等，2020：《ZeRO：面向万亿参数模型训练的内存优化》](https://arxiv.org/abs/1910.02054)-- 定义三个分片阶段的DeepSpeed ZeRO 论文
- [Shoeybi 等，2020：《Megatron-LM：利用模型并行训练数十亿参数语言模型》](https://arxiv.org/abs/1909.08053)-- NVIDIA 面向变压器 的张量并行
- [Narayanan 等，2021：《使用 Megatron-LM 在 GPU 集群上高效训练大规模语言模型》](https://arxiv.org/abs/2104.04473)-- 结合数据、张量、流水线的三维并行
- [Zhao 等，2023：《PyTorch FSDP：扩展全分片数据并行的经验》](https://arxiv.org/abs/2304.11277)-- PyTorch 原生 FSDP 实现
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- 16,384 张 GPU  entraînement et trois dimensions
- [DeepSeek-V3 技术报告](https://arxiv.org/abs/2412.19437)-- 混合专家架构如何将训练成本降低一个数量级
