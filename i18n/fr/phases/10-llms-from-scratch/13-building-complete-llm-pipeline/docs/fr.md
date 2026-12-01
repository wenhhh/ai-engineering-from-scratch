# 构建完整大语言模型流水线 (Construire un pipeline complet de la maîtrise en droit)

> Le contenu des cours 1 à 12 est le même de la même ligne de flux. Ce cours fournit une structure, les connecter à un bout à l'autre.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 的全部第 01-12 课
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Les deux sections de la section "Cursus", données, pré-entraînement, expansion, SFT, RLHF, DPO, CAI, évaluation, quantification, recommandation" sont regroupées en un ensemble de règles de flux de données réalisables.
- Contrat d'artisanat: chaque étape consomme quoi, produit quoi, ainsi que la phase suivante:
- 构建编排器(Orchestrator), suivre l'expérimentation、计算交付物哈希,并依据评估值控制发布决策
- 设计回滚方案(Rollback Plan): quelles sont les livraisons qui coûtent cher, quelles sont les prix et quelles sont les coûts de la livraison.

## 问题(Le problème)

Avant de commencer, chaque classe peut travailler indépendamment: un petit GPT, un petit GPT, un ensemble de données, un modèle de bonus, un DPO, un modèle de mesure, un système de mesure, un système de calcul, un serveur de calcul, un ordinateur de calcul, mais chacun a son propre ordinateur, son propre chemin de sortie et son propre système de production.

Le modèle de formation de l'avant-garde n'est pas un journal. Llama 3 405B a consommé environ 3 millions d'heures en 54 jours, DeepSeek-V3 utilise environ 2 800 millions d'heures en moyenne. Pendant ce temps, une fois un point de contrôle endommagé, une fois une contamination de données ou une fois une dégradation d'évaluation, tout peut faire perdre une semaine de temps réel et un mois de GPU.

C'est une pratique globale. Vous ne ferez pas de travail de bout en bout sur votre ordinateur, mais vous rédigez un coordonnateur de chaque étape, vous décrivez le processus de travail, vous contrôlez la publication des décisions, vous laissez un tiers refaire votre travail avec un seul document.

Ce modèle s'étend de 100M à 1T  Les paramètres restent inchangés  Les quatre composants suivants: le système de calcul, l'établissement de l'établissement de l'évaluation, la mise en place de l'établissement de l'établissement et le stockage des fournitures, déjà en mesure de fonctionner avec Llama 3, peuvent également fonctionner avec votre GPT de résidual  La différence est que la taille de chaque étape de la configuration est la taille du nombre, et non la structure de la ligne de flux 

## 概念(Le concept)

### Les douze étapes)

Chaque classe de la phase 10 est en phase de traitement de la phase de la ligne de décharge.

```mermaid
graph TD
    S1["01 分词器词表（Tokenizer Vocab）"] --> S2["02 已训练分词器"]
    S2 --> S3["03 分片数据集"]
    S3 --> S4["04 基座模型检查点"]
    S4 --> S5["05 扩展训练配方"]
    S5 --> S6["06 SFT 检查点"]
    S6 --> S7["07 奖励模型 + PPO 策略"]
    S6 --> S8["08 DPO 策略"]
    S7 --> S9["09 CAI / GRPO 改进策略"]
    S8 --> S9
    S9 --> S10["10 评估报告"]
    S9 --> S11["11 量化权重"]
    S11 --> S12["12 推理服务器"]
    S10 --> GATE["发布门槛（Ship Gate）"]
    S12 --> GATE

    style S1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style S4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style S9 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Les modifications de la phase 02 permettent de faire échouer toutes les transactions; les évaluations de la phase 10 permettent de faire échouer les décisions.

### Le Manifeste

运行清单(Manifest) est un document, décrivant complètement une seule opération, suffisamment pour être rechargée. Tout contenu qui est produit par la ligne de transport ne doit pas dépendre de l'état de l'émission.

```
pipeline_version: 1.2.3
seed: 42
git_commit: a1b2c3d4
stages:
  01_tokenizer:
    recipe: bpe_32k
    input_hash: sha256:...
    output_hash: sha256:...
    wall_clock_sec: 3600
    cost_usd: 12
```

阶段 N's output哈希就是阶段 N+1's input哈希── tout décalage s'arrête sur la ligne de débit, de sorte que le plus tôt possible, des collègues de l'autre continent découvrent des données endommagées, et peuvent également vérifier de la même manière si leur réposition sur la phase de détermination a généré des livraisons similaires à la vôtre──

En pratique, l'équipe utilise un petit modèle YAML et un contrôleur de liste pour effectuer des comparaisons différentes avec la première opération réussie.

### 交付物类型(Typage d'artisanat)

Chaque étape de sortie est un type de livraison. Ce n'est pas un catalogue non transparent, ni un pickle, mais un type de nom de modèle connu.

| 阶段 | 交付物类型 | 关键字段 |
|-------|--------------|-----------|
| 01-02 | 分词器（Tokenizer） | vocab.json、merges.txt、config.json、哈希 |
| 03 | 数据集（Dataset） | shards[]、行数、词元数、去重统计 |
| 04-05 | 检查点（Checkpoint） | weights.safetensors、config.json、优化器状态、步数 |
| 06 | 监督微调模型（SFT Model） | 检查点 + SFT 配方 + 数据混合比例 |
| 07 | 奖励模型（Reward Model） | RM 检查点 + 偏好数据哈希 |
| 08-09 | 策略（Policy） | 检查点 + 参考哈希 + beta + 已消耗 KL 预算 |
| 10 | 评估报告（Eval Report） | 基准分数 + 回归差异 + 评估数据哈希 |
| 11 | 量化模型（Quantized Model） | 量化权重 + 校准数据 + 相对 FP16 的准确性差值 |
| 12 | 服务器规格（Server Spec） | 端点 + 模型哈希 + 配置 + 可观测性挂钩 |

Le type mécanisme prévient le mode de défaillance le plus courant: mettre la sortie de la phase 08 en entrée de la phase 06 en sorte que le modèle d'entraînement du DPO soit diffusé le long du chemin de la SFT.

### L'Eval Gate est une porte d'entrée.

La mise en œuvre n'est pas une formation achevée, mais une formation achevée et évaluée.

```
gates:
  mmlu:      >= baseline + 0.5   # 不得退化
  humaneval: >= baseline + 1.0
  truthfulqa: >= baseline         # 不得下降
  safety_refusal_rate: <= 0.05
  kl_from_reference: <= 25.0
  cost_total_usd: <= 50000
```

Chaque entré est une valeur numérique, ne peut pas être une valeur de référence, ne peut pas être une signature subjective. Si toutes les entrées sont passées, les livraisons sont marquées comme émises; si elles ne sont pas émises, les résultats de la mise en œuvre sont suspendus, l'auditeur désigné attend l'exemption précise, l'exemption elle-même est également enregistrée dans le tableau.

两门能阻止多数灾难――*回归) *门要求新模型在核心基准上至少不低于旧模型,用于捕获训练缺陷――*KL 预算(KL Budget) *门要求对齐后策略对参考模型的漂移不超过X,用于发现过对齐――每条生产流水线都有两者――

### Le chef de l'orchestre

Le codeur est un petit morceau de code, responsable de lire le code, de suivre les livraisons et de mettre fin à tout contrat. Il n'est pas Airflow, ni Kubeflow.

编排器职责很集中:

1. Du tableau de bord à la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la carte de la
2. Pour chaque étape, vérifier si la sortie prévue existe déjà et si elle est correcte, si elle est passée.
3. 运行阶段, capture stdout/stderr, mesure du temps et des coûts réels
4. 验证输出哈希是否符合 les prévisions de la phase de sortie de l'appel de l'offre
5. 失败时写出部分清单,记录确切失败阶段,并以非零状态退出──

Cela nécessite environ 200 pages Python, comme dans ce cours.`code/main.py`◊ réellement l'utilisation de la ligne de fond`torchrun`Ou `ray`Le rédacteur de l'édition fonctionne lui-même sur un seul appareil.

### 实验跟踪与交付物存储(Expérience Tracking et stockage d'artifacts)

Deux systèmes externes pour la conduite de l'eau fournissent un soutien de base.

**实验跟踪器（Experiment Tracker，wandb、neptune、mlflow）。**按阶段记录损失曲线、评估标标标和系统遥测──三周后需要比较运行A与B,就去跟踪器中查看──团队几乎总使用托管跟踪器,因为自编编写会占据本应投入训练的时间──

**交付物存储（Artifact Store，S3、R2、GCS）。**Utilisé pour le stockage des objets immutables des points de contrôle, des ensembles de données, des composants et des rapports d'évaluation, les livraisons sont effectuées selon l'adresse, et non selon le nom du dossier.`latest.pt`Ce type de nom de fichier est facile à utiliser,`ckpt-7b-step-20000-sha256:abc123.safetensors`C'est une affaire.

编排器向两者写入──跟踪器供应人查看图表, livré objet stockage pour la prochaine phase recherche d'entrée──

### 成本核算 (coût de calcul)

Une formation de premier plan a un montant précis, le budget est en vigueur en deux parties.

**运行前估算（Pre-run Estimate）。**De la liste des opérations de calcul prévue à l'avance, le taux de débit est supérieur à celui du budget.

**运行中跟踪（In-run Tracking）。**Chaque étape mettra en place un registre du temps et des coûts réels. Chaque étape se termine par un contrôle du budget restant. Si une étape dépasse le budget, l'évaluation du nouveau budget restant est effectuée au cours de la prochaine étape.

Llama 3  报告的成本为 $61M，DeepSeek-V3 报告的主要预训练成本为 $5.6M: la différence provient principalement de l'efficacité des matériaux et de l'hybridation des experts; mais on peut voir les coûts concrets parce que les deux équipes suivent les étapes et non seulement le suivi des opérations.

### 可复现性与确定性 (Réproducibilité contre déterminisme)

Les deux sont différents. Les deux sont différents. Les deux sont différents.

La formation de modèle de langage moderne est réalisable, mais elle est incertaine. L'incertitude du système de formation distribuée, de la cube de calcul, du flash-attn et de la concentration mixte, qui a entraîné des différences de niveau entre 1 et 5 dans le nombre de points de déplacement de différentes fonctions, n'a pas d'effet sur l'indicateur final qui est inchangé, mais rend l'essai de différence de niveau incapable de se faire.

```mermaid
graph LR
    M["运行清单（Manifest）v1.2.3"] --> O["编排器（Orchestrator）"]
    O --> S["阶段 01 → 12"]
    S --> AS["交付物存储（Artifact Store）\n（内容寻址）"]
    S --> ET["实验跟踪器（Experiment Tracker）\n（指标、曲线）"]
    AS --> GATE["评估门槛（Eval Gate）"]
    ET --> GATE
    GATE -->|通过| SHIP["发布（Ship）"]
    GATE -->|失败| ROLL["回滚方案（Rollback Plan）"]

    style M fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#e94560,color:#fff
    style SHIP fill:#1a1a2e,stroke:#51cf66,color:#fff
    style ROLL fill:#1a1a2e,stroke:#c0392b,color:#fff
```

### Retour à la planche

运行开始前,写清每阶段失败后的处理,分为三类──

- **重跑便宜**(数小时):分词器、评估、量化、推理服务器, directement à nouveau
- **中等成本**(数天):SFT、DPO、CAI, conserver le modèle de base, seulement recourir à la phase de préparation.
- **昂贵**Le programme de randonnée n'est pas de randonnée, mais de recourir à un dernier point de contrôle valide pour modifier les données de randonnée plus abordable.

La phase dépend du type et de la différence, donc le rédacteur peut automatiquement calculer le rollout de la collection: faire défaut de la phase et de toutes les générations ultérieures à la phase 06 (SFT) Failure va faire défaut de la phase 06 ̊07 ̊08 ̊09 ̊10 ̊11 ̊12 ̊; phase 11 (quantitalisation) Failure va faire défaut seulement de la phase 11 ̊12 ̊̊̊̊¬¬¬¬¬¬¬¬¬.

### 2026 年观察到的生产配方(Reçets de production observés en 2026)

Le nombre de membres du groupe a été identique.

- Le code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code de code
- 预训练:10-20T 词元, principalement en ligne, codes et données de synthèse, 采用 Muon或 AdamW 优化器,FSDP2或DeepSpeed ZeRO-3,梯度检查点(Gradient Checkpointing),BF16 权重与FP32 主副本。
- 监督微调(Supervisé Fine-tuning,SFT):500k-2M instruction pour, mélangé données artificielles et synthétiques, pour évaluer les données de sérieusement à la charge.
- Pour l'alignement: DPO ou CAI + GRPO。 seulement lorsque le signal de préférence est trop large、 DPO est difficile à traiter lorsque l'on utilise RLHF。
- 评估:MMLU-Pro、MATH、HumanEval+、GPQA、SWE-Bench Verified、LiveBench, ainsi que les publices qui n'ont jamais vu de résidences privées
- 量化: service utilisation 4 位 GPTQ ou AWQ;准确性差值
- 服务:vLLM、TensorRT-LLM ou même le moteur de développement, adoption de la continuité de traitement de la série、 proposer le code et la valeur de la clé de la mise en cache de la mise en œuvre.

Le nombre de valeurs change chaque mois, les structures ne changent pas.

```figure
beam-search
```

## 动手实现(Cachez-le)

Ce code de cours est un éditeur et un inspecteur de liste, et non un script de formation de 12 parties. Chaque étape utilise un emplacement pour réaliser des simulations, des formes de génération et des livraisons de sorties correctes.

完整实现见 `code/main.py`❖ Une partie clé:

- `Manifest`Les données de la série sont fournies par le groupe de données.
- `Stage`Les données de type: nom, type, entrée, sortie, coût, temps réel.
- `Orchestrator.run()`Il est également possible de faire des recherches sur les différents types de produits.
- `EvalGate.check()`: Read取值, comparer avec le dernier rapport d'évaluation, retour par défaut
- `ArtifactStore`(内存实现): selon le cas de S3
- `CostTracker`: étape par étape et suivi cumulé, au-delà de la limite de temps arrêté.

`main.py`Le projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet

## 实际应用(Utilisez-le)

Le processus de travail standard a trois articles de commande.

```bash
python code/main.py plan    # 验证清单、估算成本、打印 DAG
python code/main.py run     # 执行阶段，写入 manifest.out.yaml
python code/main.py gate    # 读取 manifest.out.yaml，应用评估门槛，决定发布或暂缓
```

Rust 版本运行相同 `plan`步骤:

```bash
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson plan
```

Chaque première opération`plan`La plupart des défauts de la ligne de transport sont manifestes à la phase de planification, par exemple, la défaillance de la valeur de la porte, la détérioration du temps et la surcharge budgétaire.`plan`没有成本,运行 `run`Il est important de noter que les coûts de production sont réduits.

`gate`输出为 `SHIP`Ou `HOLD: <reason>` la mise en œuvre de la suspension n'a pas été un échec, mais un point de décision

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-llm-pipeline-reviewer.md` Entrer dans le projet de liste des flux de l'eau, il examinera l'ensemble des accords: type de phase, chaîne de répartition, porte, programme de roulement, estimation des coûts, manque d'évaluation, porte, KL, budget, ou liste de fonctionnement de l'évaluation et de la formation, tous seront rejetés.

## 练习(Les exercices)

1.  élargir le programme, soutenir la phase 07 et 08 et l'exécuter, utiliser la base de normes `concurrent.futures`模块── confirmer le bilan final des deux étapes de sortie, puis les entrées de la phase 09 哈希是两者的确定性组合──

2. 添加污染检查) 门──给定评估数据集哈希与训练数据集分片,计算重叠(精确字符串匹配或13 元语法匹配) 重叠超过0.1% 时失败──输入被污染的训练集,确认门会暂缓运行结果发布──

3. De la première nature de la mise en œuvre de l'estimation des coûts. Etape 04 (pre-training) Le montant de l'estimation des coûts est de 6 x params x jetons, en supposant que le BF16 de H100 est de 989 TFLOPs, le taux d'utilisation des coûts de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitation de l'exploitant.

4. 实现部分回滚──模拟阶段 09(CAI) échoue, puis rentre à 09 à 12, conserve 01-08 缓存──编排器应通过哈希识别缓存交付物品并跳过它们──测量对整体重跑节省的实际时间──

5. 添加可观测性(Observability) ―― pour chaque étape émet OpenTelemetry 跨度(Span), attributs contenant les paramètres 已见元数、损失和成本── seront envoyés à travers le pays collecteur──重点 n'est pas un tableau de bord, mais avec un suivi ID 追溯 de chaque étape 健康状况──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 运行清单（Manifest） | “配方文件” | 描述流水线版本、种子、逐阶段配置和门槛阈值的 YAML 或 JSON，足以重放一次运行 |
| 内容寻址（Content-addressed） | “按哈希而非名称” | 按内容 SHA-256 存储交付物，避免混淆版本 A 和 B |
| 评估门槛（Eval Gate） | “发布标准” | 基准指标和安全分数的数值阈值，通过后才能将交付物标为可发布 |
| KL 预算（KL Budget） | “对齐漂移多远” | 对齐阶段累计 $\mathrm{KL}(\text{policy} \Vert \text{reference})$ 的上限，以门槛强制执行 |
| 模型浮点运算利用率（Model FLOPs Utilization，MFU） | “用了多少 GPU” | 实际 FLOPs 除以理论峰值，70B 规模通常为 40%，7B 为 55% |
| 回滚方案（Rollback Plan） | “坏了怎么办” | 预先为各阶段写好的失败动作：重跑、回退、修改输入后重训 |
| 编排器（Orchestrator） | “指挥者” | 读取清单、调度阶段、验证哈希，并在任何契约违反时停止的进程 |
| 交付物存储（Artifact Store） | “权重的版本化 S3” | 不可变、内容寻址的对象存储，是检查点、数据集和评估报告的唯一事实来源 |
| 可复现（Reproducible） | “重放得到相同指标” | 权重逐位不同但下游指标等价，是分布式大语言模型训练的现实目标 |
| 成本门槛（Cost Gate） | “不能超过 X” | 运行前成本估算与运行中跟踪器；估算超预算时流水线拒绝启动 |

## 延伸阅读(Profondir la lecture)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)Les informations les plus détaillées sur les lignes de transport en commun, les données, les entraînements, la coordination et l'évaluation
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)L'efficacité est prioritaire, le coût est d'environ un dixième de l'entraînement de niveau 3 de Llama
- [Kaplan 等，2020：《神经语言模型的缩放定律》](https://arxiv.org/abs/2001.08361): relation de calcul initiale, données et paramètres
- [Hoffmann 等，2022：《训练计算最优的大语言模型（Chinchilla）》](https://arxiv.org/abs/2203.15556): modification du plan, réécriture et mise à jour du budget moderne
- [PyTorch FSDP2 文档](https://pytorch.org/docs/stable/fsdp.html): dans PyTorch 2.4+ 中替代 FSDP1 的分布式训练原语
- [Weights & Biases 大语言模型报告](https://wandb.ai/site/solutions/llms/): vrais détails et expériences de suivi des résultats des travaux de l'étude
