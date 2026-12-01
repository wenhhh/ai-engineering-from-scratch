# 提示词缓存与语义缓存经济性(Cachage rapide et économie du caching sémantique)

> **定价快照日期：2026-04。**Les valeurs ci-dessous sont tirées du tableau des tarifs des services de recrutement lors de la publication de ce cours; avant de citer l'extérieur, il faut le vérifier en fonction du lien.

> 缓存有两层──L2 是服务商级提示词/前缓存,复用重复前的注意力 KV──Anthropic 文档宣称长提示词成本最多降低90%、延迟降低85%;Claude 3.5 Sonnet 缓存读取$0.30/M，新输入 $3.00/M,TTL pour 5 minutes, 1 heure TTL  options d'écriture sur préférence basée sur le prix 2 fois plus cher que le prix de base de l'écriture.docs.anthropic.com,2026-04)。OpenAI pour ≥1024 词元提示词自动缓存,缓存输入与新输入折扣约90%(platform.openai.com,2026-04), les différents modèles de prix précises en temps réel sont exprimés en taux de pré-écriture. L1 est une application de niveau de cache de terminologie Semantic caching), intégré dans la phase de mise en cache dépasse complètement la phase de mise en œuvre LLM. 服务商95% 准确率配正率, non de mise en cache  平均率 Production du rapport de mise en cache du contenu du chat  证约到结构化 最高 70% alors que dans le groupe fixe de mots  提示  智能化 社区  74%  Rapport du projet de service de développement des deux entreprises, les demandes de mise en cache de l'écriture de la première phase                                                                                                                        

**Type:** Learn
**Languages:** Python (标准库，简化双层缓存模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 区分 L2 提示词/前缓存,即服务商 KV 复用,与 L1 语义缓存,即相似提示词绕过 LLM。
- 解释 Antropic 的 `cache_control`Le prix de la vente est de 5 minutes, 1 heure et 2 fois le TTL.
- 根据命中率、提示词/响应比例和词元价格,计算预期月度节省──
-  souligner que la croissance des comptes est de 5 à 10 fois plus rapide que la coïncidence avec le mode, ainsi que le taux de décalage des missions.

## 问题背景 (le problème)

RAG 服务加提示词缓存,账单不变――测得命中率只有7%――提示词看似静态,实际系统提示词含精确到分钟的日期、请求 ID,以及为了多样性随机重排的例子――每请求都写新条目,读取为零――

Une autre situation est que le système intelligent pour chaque utilisateur a effectué 10 fois la mise en œuvre des outils, 10 fois la première mise en cache avant de terminer la mise en cache et de parvenir au service.

Le cache est un ensemble de protocoles, et non un open; deux niveaux de traitement de deux types de fail-storms.

## 核心概念 (Le concept)

### L2: service商提示词/前缓存(L2  prompte mise en cache du fournisseur/préfixe)

服务商保存可缓存前的注意力 KV,下个匹配请求复用──你支付一次写入费,后续读取接近免费──

**Anthropic（Claude 3.5 / 3.7 / 4 系列）**: requête dans la définition de l'image`cache_control`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$0.30/M，对比新输入 $3.00/M,便宜 10倍(docs.anthropic.com,截至2026-04)。Opus/Haiku 等模型费率单独发布,必须核对实时定价页。

**OpenAI**Pour les personnes âgées de plus de 10 ans, les données de l'entreprise sont disponibles sur les réseaux sociaux de l'entreprise.`usage.cached_tokens`Mesurer ses propres résultats.

**Google（Gemini）**: par API évidente  effectuer sur le cache de texte, 1M 词元上下文让缓存更划算──

**自托管（vLLM、SGLang）**La radixattention est le même mode, il suffit d'utiliser son propre calcul.

### L1: l'application级语义缓存(L1  mise en cache sémantique au niveau de l'application)

调用 LLM 前,先对提示词计算哈希和嵌入,查找相似缓存请求,余弦相似度通常要求0.95以上──命中就返回缓存响应,未命中才调用 LLM 并缓存结果──

Open source programme avec une similitude de vecteur redis GPTCache Qdrant, commercial programme avec un cache porte-clés Helicone Cache 

Le taux de réaction de la réserve de retour est le taux de réaction de la réserve de retour, en termes de taux de réaction de la réserve de retour, en termes de taux de réaction de la réserve de retour.

- - Je suis en train de vous parler.
- 结构化 FAQ / 客服: 40 à 70%
- C'est un problème de 20 à 30%, les changements vont aussi gâcher la vie.
- 语音智能重复提示词:50-80%,语音归一化为固定集合──

### Il s'agit d'un modèle de parallélisation.

智能体并行发发 10 fois tool调用, ont les mêmes 4K 词元系统提示词――Anthropic 缓存按请求写入,服务商看到提示词约300 ms 后第一次写入完成――请求 2-10 在同一毫秒窗口到达,均未命中,付出10次写入溢价,没有读取折扣――

修复采用先串行一个,再并行展开:单独发请求 1,等它填好缓存,再发 2-10──首个工具调用增加300 ms,但避免了账单膨胀 5-10 倍──

### 动态内容反模式(Le contenu dynamique anti-pattern)

系统提示词如下:

```
你是一个乐于助人的助手。当前时间为 14:32:17。
用户 ID：abc123。今天是星期二……
```

Chaque requête est unique, chaque requête est écrite,

修复是将真正静态的内容转移到缓存前, dans le cas où le contenu est en état de réaction, en ajoutant le contenu en état de réaction à la limite du caché:

```
[cacheable]
你是一个乐于助人的助手。[规则、示例、指令]
[/cacheable]
[dynamic, not cached]
当前时间：14:32:17。用户：abc123。
```

Le projetDiscovery a ainsi permis de passer du 7% à 74% du taux de réussite et de publier une analyse du processus.

### Charges de nuit surchargées de traitement et de stockage de stockage de stockage de stockage + cache pour les charges de travail de nuit)

Les services de traitement de l'API (en série) sont fournis à 24 heures sur 24 avec 50% de réduction, les importations de caisse et de recouvrement apportent environ 10 fois le bénéfice.

### 应记住的数值 (Les nombres que vous devez vous rappeler)

定价于 2026-04 从链接服务商文档采集,每隔几个月可能变化,使用前重新核对──

- Le son de Claude 3.5 est un sonnet de la science de l'humanité.
- Le prix de vente est de 5 minutes TTL = 1,25 fois, 1 heure TTL = 2 fois.
- Le caisse automatique OpenAI est applicable à ≥ 1024 词元, le taux actuel du caisse de saisie est d'environ 10% du prix de la nouvelle saisie.
- Le taux de réserve de réserve de voix: 10% ouverte, FAQ structurée, 70% ou plus, 50% ou 50% du nombre de voix intelligentes sur le groupe de mots.
- ProjetDiscovery:移出动态前后, taux de réussite 7% → 74%
- L'échéance de la première mise en cache, le rapport typique de l'inflation de la balance 510 倍──

```figure
semantic-cache-hit
```

## 实际应用(Utilisez-le)

`code/main.py`Dans le cas de la charge mixte, le stockage est en L1 + L2 et le coût de la mise en balance est en L1 + L2

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-cache-auditor.md` Selon les recommandations de la Commission et de la Commission, l'audit peut être effectué et recommandé à nouveau.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Combien de change a été fait ?
2. 系统提示词含日期,将其移出,展示修改前后的命中率计算──
3. 根据自己的请求到达率,计算 1 小时 TTL(写入 2倍) 亏平点对 5 分钟 TTL(1.25倍) 的
4. 语义缓存值 0.95 时命中 20%, décroissant à 0.85 时命中 50%, mais il y a eu une erreur de缓存响应──选择正确值并论证──
5. Chaque problème d'utilisateur est traité 10 fois, réécrit pour un programme de stockage convivial, sans augmenter le délai de traitement.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| L2 提示词缓存（L2 prompt cache） | “前缀缓存” | 服务商为重复前缀保存 KV |
| `cache_control` | “Anthropic 缓存标记” | 显式标记可缓存块的属性 |
| 缓存写入溢价（Cache write premium） | “写入税” | 首次未命中写缓存的额外费用，1.25 倍或 2 倍 |
| L1 语义缓存（L1 semantic cache） | “嵌入缓存” | 调用 LLM 前在应用层计算哈希与嵌入 |
| GPTCache | “LLM 缓存库” | 常用开源 L1 缓存库 |
| 缓存命中率（Cache hit rate） | “命中/总数” | 从缓存提供服务的请求比例 |
| 并行化反模式（Parallelization anti-pattern） | “N 次写入陷阱” | N 个并行请求发生 N 次未命中 |
| 动态内容陷阱（Dynamic content trap） | “提示词内时间陷阱” | 前缀中的动态字节破坏命中率 |
| RadixAttention | “副本内缓存” | SGLang 前缀缓存实现 |

## 延伸阅读(Profondir la lecture)

- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching): officiel `cache_control`语义与 TTL。
- [OpenAI 提示词缓存](https://platform.openai.com/docs/guides/prompt-caching): comportement de stockage automatique et conditions d'utilisation
- [TianPan：生产 LLM 语义缓存](https://tianpan.co/blog/2026-04-10-semantic-caching-llm-production)
- [ProjectDiscovery：通过提示词缓存降低 59% LLM 成本](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching)
- [DigitalOcean / Anthropic：提示词缓存](https://www.digitalocean.com/blog/prompt-caching-with-digital-ocean)
