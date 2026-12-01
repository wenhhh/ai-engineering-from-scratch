# Également 3 推测解码(Également 3 Décodage spéculatif en production)

> 推测解码(Décodage spéculatif) va rapidement le modèle de schéma et le modèle objectif: le schéma propose K 个词元, le modèle objectif une fois de plus vers le calcul de validation, les mots acceptés ne génèrent plus de coûts supplémentaires. En 2026, EAGLE-3 est une variable de classe de production, il est basé sur le modèle objectif caché et non sur l'état d'origine du schéma de formation des mots, sera le taux d'acceptation de la discussion générale alpha augmenté à 0,6-0,8♦ Le vrai problème n'est pas que le schéma a beaucoup de rapidité, mais que le flux est beaucoup plus élevé.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化接受率模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 18（多词元预测，Multi-Token Prediction）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Pour le modèle de rédaction, expliquez ce que l'Eagle-3 a changé par rapport à l'Eagle-2.
- 定义接受率(Acceptation rate)alpha, selon alpha 和草稿长度 K 计算预期加速比,识别目标并发下亏平衡 alpha──
- Expliquer pourquoi le code de détection de vLLM de 2026 doit être activé, et non démarré, ainsi que pourquoi le démarrage de l'alpha ne doit pas être de production contre mode.
- 编写测量计划,明确基准、提示词分布、并发测试点和门禁指标──

## 问题背景 (le problème)

解码受内存带宽限制──H100 上运行 Llama 3.3 70B FP8 时, chaque étape de décompression doit être tirée de HBM 读取全部约70 GB 权重,并为每序列输出一个词元──解码期间 GPU 计算单元几乎置,瓶是 HBM 带宽,而不是矩阵乘法吞吐量──

推测解码利用这个空隙──先使用低成本草稿模型生成 K 个候选词元,再让目标模型一次前向计算验证全部 K 个──每个通过验证的词元实际上没有额外花费成本,因为成本摊入目标模型原本要进行的 K 元批量前向计算──

Le modèle de rédaction classique utilise la même série de petits modèles, par exemple Llama 3.2 1B pour Llama 3.3 70B 起草── il est efficace, mais acceptable en général, car le petit modèle est détourné de l'objectif──EAGLE、EAGLE-2、EAGLE-3  directement dans l'état interne du modèle de rédaction, ce qui rend la rédaction du rédaction plus proche de l'objectif, de sorte que l'alpha de la rédaction du modèle de rédaction est augmentée à 0,6-0,8−0.

限制是:2026 vLLM de l'EGLE-3  doit être activé, clairement configuré `speculative_config`◊ ne pas mettre en place ne pas accélérer. ◊ ne pas d'abord mesurer le flux réel alpha en équipe, souvent constater que le retard final ne diminue pas.

## 核心概念 (Le concept)

### 推测解码 réellement entraîné des bénéfices

没有推测解码时, per word元成本为一个目标模型前向计算──草稿长度 K、接受率 alpha 下, per word元的预期期目标前向的预期词元数为`1 + K * alpha`◊ Accélération par`(1 + K * alpha) / (1 + epsilon)`, dont l'epsilon est un épisode de la série K=5 ≈ alpha=0.7:`(1 + 5*0.7) / (1 + 0.1) = 4.5 / 1.1 = 4.1x`◊ Le résultat réel est généralement de 2 à 3 fois, car le volume de production alpha   très peu est si élevé, et les grandes quantités de sous-épsilon augmenteront ◊

### Pourquoi alpha est le seul indicateur important ?

拒绝的词元不会随空消失:第一个被拒绝的词元需要目标模型再做一次前向计算――alpha 降至0.4 时,你应承担草稿、验证和重生开销――高并发,例如 256 并发时,解码批量已经足够大,仅目标模型与目标模型加验的内存带宽差距缩小――在大多数 2026年硬件上,alpha 低于0.55 时推测解码收益为负面

alpha 随工作负载变化──在 ShareGPT 式通用聊天天,使用 ShareGPT 训练的EAGLE-3 达到 0.6-0.8──在代码、医疗、法律等领域流量上,通用数据训练的草稿头将降至 0.4-0.6──在训练领域专用草稿头可以恢复 alpha; par rapport au modèle cible, c'est une tâche de formation léger et rapide──阶段 7 · 16 和阶段 10 · 15 引用数更高)──那是与草稿模型训练数据相匹配的对话基准的每个词元率──在规划时请接受本页面给出的区间准,并实测你的流量上 alpha──

### Les générations d'aigles à un coup d'œil)

- **经典草稿模型（Classic draft model）**Les projets de développement de la société civile sont en cours de réalisation.
- **EAGLE-1（2024）**: dans la dernière couche de l'état caché de l'objectif entraînement de la seule ébauche, alpha environ 0,5-0,6, augmenter la quantité de paramètres sur le modèle objectif.
- **EAGLE-2（2025）**Le projet de loi de la République de Suisse est un projet de loi de la République de Suisse.
- **EAGLE-3（2025-2026）**Le programme de formation est basé sur la formation de la formation en ligne.

### 2026 年生产实施步骤 (la recette de production de 2026)

1. Avant de déployer un modèle pur objectif, dans le but de réaliser des mesures basées sur le TTFT、ITL 和吞吐量──
2.  À travers VLLM `speculative_config` Activation du projet EAGLE-3, 重跑基准──
3. Résultats de l'évaluation`spec_decode_metrics.accepted_tokens_per_request` rapport de cette valeur, à l'exception de la longueur du projet demandé, est obtenue alpha¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
4. Si la distribution de la production de flux sur alpha < 0,55, ou dans le domaine de la formation spécialisé EAGLE-3 草稿──
5. Dans la production, confirmez que le P99 ITL n'a pas changé.

### 生产陷:P99 尾延迟(La trappe de production:P99 queue)

推测解码会降低平均 ITL,但不调优可能使P99 变差──被拒绝的草稿触发双遍执行序列:草稿、验证失败、重生──满批次时,两次执行会串行化──应观察P99 ITL,而不是P50──

### EAGLE-3 已部署在哪里 (où l'EAGLE-3 est déjà déployé)

Google a déployé le code de détection de données en 2025 dans le cadre de ses analyses d'IA, afin de fournir une réponse plus rapide et de la même qualité.`speculative_config` comme interface archivée, sa fonctionnalité est proposée à la fois par le code et par le bloc de remplissage préalable.

### Un jeu de calcul à la fois (et même à la fois)

预期 accélération比:`S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead)`Il est en train de mourir.`S = 1`Je suis là .`alpha_breakeven = verify_overhead / K` Typical verify_overhead 约0.15、K=5 时:`alpha_breakeven = 0.03` Mais c'est juste le calcul original.                                                                                                                                                                                                                                                          

### 何时不使用推测解码 (Quand ne pas utiliser le décoding spéculatif)

- 延迟不重要、批次为 1 的离线生成, utilisant un modèle pur objectif.
- 输出很短,少于50 词元时,草稿与验证成本占主导地位.
- 专业领域没有领域训练的草稿头时,alpha 太低──
- 想当然地认为任意两项功能都能组合──应核查所使用的版本的vLLM 兼容性矩阵:v0.18.0 将推测解码与分块预填标记为兼容──

```figure
mx-speculative-tree
```

## 实际应用(Utilisez-le)

`code/main.py`针对不同 alfa与草稿长度 K,模拟启用和不启用推测解码的解码循环,打印亏平衡 alpha、实测加速比和尾延迟行为──运行多组 (alpha, K),精确观察推测解码何时不再划算──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-eagle3-rollout.md` Selon le modèle de référence  la description et la mise en œuvre de l'objectif de distribution du trafic, élaborer des étapes EAGLE-3 上线计划: mesure de la ligne de base  activation de la configuration  mesure alpha ✓ alpha >= 0,55 ⋅ interdiction  surveillance P99 ITL 

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Qu'est-ce que le taux de débit de l'alpha ?
2. 假设生产流量为70% 通用聊天、30%代码──ShareGPT 训练的EAGLE-3 在聊天天天上为0.7,代码上为0.4──混合 alpha是多少? 推测解码是否带来正确收益?
3. 阅读 vLLM de `speculative_config`文档──列出三种模式(草稿模型、EAGLE、N-gram),并核查您使用的vLLM 版本中, elles peuvent être séparées avec quelles combinaisons de fonctionnalités──
4.  Après le lancement de l'EAGLE-3, la moyenne de l'ITL a diminué de 25%, mais la P99 ITL a augmenté de 15%―, le diagnostic et la mise en place de mesures de réduction―.
5. 计算 Llama 3.3 70B  EAGLE-3 草稿头显存成本, Comparé à la mise en œuvre Llama 3.2 1B 作为经典草稿相比?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 推测解码（Speculative decoding） | “草稿加验证” | 低成本模型提出 K 词元，目标模型一次前向验证全部 K 个 |
| 接受率 alpha（Acceptance rate alpha） | “推测接受率” | 目标接受的草稿词元比例，是唯一重要的指标 |
| 草稿长度 K（Draft length K） | “spec k” | 每次目标前向前草稿提出的词元数，典型为 4-8 |
| 验证开销 epsilon（Verify overhead epsilon） | “推测开销” | 验证加重新生成相对纯目标前向的额外成本，随批次增大 |
| EAGLE-3 | “最新 EAGLE” | 2025-2026 年变体，多目标层训练草稿头，聊天 alpha 为 0.6-0.8 |
| `speculative_config` | “vLLM 推测配置” | vLLM V1 的显式启用入口，不默认启用就没有加速 |
| N-gram 推测解码（N-gram spec decode） | “N-gram 草稿” | 在 GPU 上查找提示词 N-gram 起草，兼容分块预填充 |
| 盈亏平衡 alpha（Break-even alpha） | “无收益 alpha” | 推测解码加速收益为零时的 alpha，应在生产并发下观察 |
| 被拒草稿双遍执行（Rejected-draft two-pass） | “重新生成成本” | 草稿被拒后执行两次目标前向，是 P99 尾延迟来源 |

## 延伸阅读(Profondir la lecture)

- [vLLM：推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode/)- Le numéro de la liste:`speculative_config`Et V1 分块预填充兼容性权威资料──
- [vLLM 推测配置 API](https://docs.vllm.ai/en/latest/api/vllm/config/speculative/):精确字段集合──
- [EAGLE 论文（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077): le détail de l'original de l'Eagle 草稿头形式化描述──
- [EAGLE-2 论文（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858)Le projet de loi sur les arbres et les arbres
- [UC Berkeley EECS-2025-224 技术报告](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-224.html)Le système de gestion de la gestion des risques
- [BentoML：推测解码](https://bentoml.com/llm/inference-optimization/speculative-decoding): production sur ligne propre
