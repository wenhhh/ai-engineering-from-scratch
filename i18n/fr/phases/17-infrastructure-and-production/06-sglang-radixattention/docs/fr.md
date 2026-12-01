# Précédent: RadixAttention avec KV 复用

> Pour utiliser KV comme stockage dans le base numérique du arbre de radix, le mode de réglage a également changé: le modulateur de capture de cache n'a pas adopté le premier service vLLM, le premier venu, le premier servi, le FCFS), mais a priorité pour traiter les demandes de partage avant plus longues, en fait équivalant à la profondeur prioritaire du base numérique, rendant la branche de chauffage à HBM.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化基数树缓存与缓存感知调度器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 14（智能体式 RAG，Agentic RAG）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 绘制 RadixAttention:前如何存入基数树,同一分支下序列如何共享 KV块──
- 解释缓存感知调度(cache-conscious scheduling), ainsi que pourquoi le FCFS ne convient pas à la pré密集流量。
-  Selon le taux de prévision et la distribution de la durée des données, le calcul de la charge de travail est estimé à un taux d'accélération.
- Il est également possible de faire des remarques sur les résultats obtenus par les entreprises.

## 问题背景 (le problème)

经典服务将每个请求的提示词当作不透明内容──即使5000 RAG 请求都以同样的2000 词元系统提示词和检查前导内容开头,vLLM 仍将这2,000 词元前预填充5000次──GPU 反复做同工作──

关键观察是: 智能体和RAG 工作负载的提示词几乎总是有长共享前──系统提示词、工具模式、少样本示例、检索头、对话历史都会跨请求重复──若将该前的KV 缓存存一次后复用,就无需再预填──

RadixAttention est ainsi. Les mots sont basés sur l'index de base, chaque nœud possède des blocs KV de la séquence de mots dans le chemin de la racine à ce nœud. Les nouveaux requêtes traversent l'arbre. Les nœuds correspondants sont réutilisés à nouveau avec leurs blocs KV. Les coûts de remplissage sont modifiés par rapport aux nouveaux ajouts, et non par rapport aux instructions complètes.

难点在调度──如果两个请求共享2000 词元前,第三只共享200 词元,你希望一起处理前两个,让长前留在HBM──FCFS 只是看谁先来,可能在下一个长前请求到来前就淘汰热门分支──

## 核心概念 (Le concept)

### 基数树作为 KV 索引(L'arbre radix comme indice de KV)

基数树又称压缩字典树(Compact trie), séquence de mots de stockage。 chaque section possède un segment de mots de gamme et un bloc KV calculé pour elle, les subsequences vont prolonger le séquence d'un ou plusieurs mots。

```
根节点
 |- "你是一位乐于助人的助手……"      （2,000 词元，124 个 KV 块）
      |- "上下文：<doc A>……"        （500 词元，31 块）
           |- "问题：Alice……"       （80 词元，5 块）
           |- "问题：Bob……"         （95 词元，6 块）
      |- "上下文：<doc B>……"        （520 词元，33 块）
```

Les requêtes de réception comportaient des éléments de référence: les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, les données de réception, etc.

### 缓存感知调度 (cache-conscious scheduling)

Si le cache est répété, il n'y a pas de sens à utiliser le nombre de bases.

1. **深度优先派发（Depth-first dispatch）**: Lorsqu'une requête est sélectionnée dans la queue, la priorité sélectionnée est dans la même requête que la collection de la mise en œuvre actuelle, afin que la chaîne de sélection reste présente.
2. **分支级 LRU，而非块级 LRU（LRU at branch level, not block level）**: élimination de toute la branche, à partir de la plus courte feuille de l'utilisation, et non d'un seul bloc, afin de faire correspondre la forme du caisse au nombre de troncs de base

FCFS 违反两者──共享2000词元的请求排在仅共享50词元的请求后,为接纳后者,2,000词元分支被淘汰──

### 应记住的基准数值(Les numéros de référence que vous devriez mémoriser)

- Llama 3.1 8B、H100、ShareGPT 1K 提示词:SGLang 约 16,200 tok/s,vLLM 约 12,500,领先约 29%──
- Avant de commencer, il est possible de modifier le code de la page d'accueil.
- 语音克隆工作负载:前缓存命中中率 86,4%。
- Le taux de réussite de la production de clients est de 50 à 99%, dépend du terme de référence.
- En 2026, il sera déployé à plus de 400 000 blocs de GPU.

### La commande est arrivée.

6.4 倍依赖一致的提示词模板顺序――如果客户端部分请求使用 `[system, tools, context, history, question]`, autres requêtes d'utilisation `[system, context, tools, history, question]`Les arbres sont deux séquences différentes.

Le système d'ingénierie peut contrôler: le modèle de parole est le clé de stockage.

Dans le cas réel de l'étude: une fois que le contenu dynamique est déplacé vers un autre type de contenu, le taux de conservation de l'un des déploiements est passé de 7% à 74%.

### Le nombre de joueurs de la série est de 4,0%.

Une scène avantageuse:
- RAG: le même contrôle prévient le contenu, différents problèmes.
- 智能体: le même outil mode, différentes demandes.
- Je suis en train de parler avec vous.
- PrécédentContent de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la traduction de la langue française.

无优势、吞吐量 Return to VLLM 水平的场景:
- 提示词的独特单次生成,如代码补全、无系统提示词的开放聊天──
- Chaque requête est en avant de traverser un contenu unique.

### Pourquoi c'est un problème de régulateur, et pas simplement un problème de noyau ?

Le KV 复用可实现为内核技巧──SGLang's洞见是: seulement le régulateur maintient la chaleur, le réutilisation est bénéfique──Paule 

### Avec vLLM

两者并非严格对立──2026年,vLLM 增加前缓存(`--enable-prefix-caching`Le VLLang est toujours égal ou meilleur dans le service général de mode de préface.

```figure
roofline
```

## 实际应用(Utilisez-le)

`code/main.py`实现简化基数树 KV 缓存与两种调节策略:FCFS 和缓存感知──它运行两者均工作负载,报告前缓存命中率及吞吐量差异,再运行顺序打乱的负载,展示6.4倍优势如何崩──

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?workload=shared&shared=4096)L'exemple de l'interaction montre que le vrai L4 运行中的基数缓存──四分组各自 possède 4,096 词的系统提示词──每组的第一请求会计算其提示词;当该提示词仍然留在缓存中时,同组后续请求只需要计算128 词的问题──关闭基数缓存后,中位首词的延迟会从479 ms 跃升至 14,706 ms──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-radix-scheduler-advisor.md` Selon la description du travail, y compris le modèle de travail, le modèle de recherche, le nombre de locataires, le programme de répartition des propositions et la conclusion de l'adoption de la SGLang.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ Comparé au FCFS et au cache, la différence entre le prélèvement et le déchargement est-elle différente ou est-elle différente ?
2. 修改负载,随机打乱提示词中 `[system, tools, context]`Comment le taux de vie change-t-il, pourquoi ?
3. 计算 Llama 3.1 8B 将2000 词元系统提示词作为基数树一个分支持持续存在的HBM 成本,与不复用前的16 序列批次比较──
4. 阅读 SGLang RadixAttention 论文,用三句话解释前密集负载下,树状 LRU 淘汰为何优于块状 LRU。
5. Le taux de réussite de la clientèle est de 8% seulement.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| RadixAttention | “SGLang 那个机制” | 用基数树索引 KV 缓存，共享前缀复用块 |
| 基数树（Radix tree） | “压缩字典树” | 每节点拥有词元范围及其 KV 块的树 |
| 缓存感知调度器（Cache-aware scheduler） | “热门分支优先” | 优先处理共享驻留分支的请求 |
| 前缀缓存命中率（Prefix-cache hit rate） | “提示词有多少免费” | 由复用 KV 块提供的提示词词元比例 |
| 先来先服务（FCFS） | “先到先服务” | 会破坏前缀局部性的默认调度 |
| 分支级 LRU（Branch-level LRU） | “淘汰叶子” | 与基数树形状匹配的淘汰策略 |
| 提示词模板顺序（Prompt template ordering） | “缓存键” | 提示词组成部分的顺序决定树能共享什么 |
| 系统提示词固定驻留（System prompt pinning） | “驻留前缀” | 固定不变系统部分，避免反复淘汰抖动 |

## 延伸阅读(Profondir la lecture)

- [SGLang GitHub 仓库](https://github.com/sgl-project/sglang): source code et archives
- [SGLang 文档](https://sgl-project.github.io/)RadixAttention et régulation
- [SGLang 论文：高效编程大语言模型（arXiv:2312.07104）](https://arxiv.org/abs/2312.07104): conception de référence
- [LMSYS 博客：带 RadixAttention 的 SGLang](https://www.lmsys.org/blog/2024-01-17-sglang/): base de la valeur numérique et de la régulation
- [vLLM：前缀缓存](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/):vLLM  lui-même similaire à la réalisation de base de l'arbre, pour comparer
