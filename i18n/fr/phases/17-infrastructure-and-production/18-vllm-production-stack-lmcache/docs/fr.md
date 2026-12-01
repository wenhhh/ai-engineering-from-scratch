# 生产服务:KV 卸载与缓存感知路由(Production Serving Stack  KV Offloading and Cache-Aware Routing)

> Le système de production de l'interface de téléchargement de KV est basé sur la base de données de la CPU. Il est possible de décharger des CPU sans utiliser de CPU. Il est possible de décharger des CPU sans utiliser de CPU. Il est possible de décharger des CPU sans utiliser de CPU.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 KV 溢出模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 06（SGLang/RadixAttention）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

-  dessiner les différentes couches de la pile de production de VLLM: routeurs, moteurs, véhicules à chargement et visibilité
- 解释 KV Offloading Connector API(v0.9.0+), ainsi que 0.11.0 de différences de chemin de cache de déchargement延迟。
- 量化 LMCache CPU-DRAM 何時有幫助(KV > HBM),何時只增加开销(KV 足够小,能放入HBM)
- Selon la mise en œuvre, le choix entre le déchargement du processeur VLLM et le connecteur LMCache est fait.

## 问题(Le problème)

Le système de calcul de la GPU est en train de se charger, et la production de données est en train de se multiplier.

L'augmentation du GPU permettra d'augmenter le coût de la GPU, l'augmentation de la capacité de HBM du GPU existant ne se fait pas. Mais le DRAM du CPU est très bon marché: un seul emplacement peut fournir 512 Go de stockage, retardé. Bien que le HBM soit plus élevé que plusieurs niveaux de quantité, il suffit de stocker temporairement pour maintenir la température de KV en cache.

LMCache permettra à KV de récupérer la cache vers le DRAM du processeur, de récupérer rapidement les demandes de récupération, et de récupérer le cache partagé de différents moteurs, sans avoir besoin de recharger chaque moteur.

## 概念(Le concept)

### VLLM 生产服务(vLLM série de production)

`github.com/vllm-project/production-stack`Pour la première fois, le gouvernement a décidé de mettre fin à la crise.

- **路由器（router）**Le projet de loi de la Commission sur les droits de l'homme (Code d'Action) est une initiative de la Commission européenne.
- **引擎（engines）**Le processus de travail, par bloc de GPU ou par groupe de TP/PP
- **KV 缓存卸载（KV cache offload）**:LMCache 部署 ou connecteur de vie
- **可观测性（observability）**Le programme de l'équipe de recherche est en cours de préparation.
- **控制平面（control plane）**: service de découverte, de configuration et de mise à jour

以 Helm chart + opérateur de forme de livraison

### L'API du connecteur de déchargement KV, v0.9.0+)

vLLM 0.9.0  Introduire l'API du connecteur, pour une connexion KV 缓存后端, le moteur déchargera le bloc sur le connecteur, le connecteur est responsable de le stocker, utilisable avec la RAM, le disque disque, l'objet de stockage ou le LMCache.

vLLM 0.11.0 (en 2026) a augmenté le chemin du déchargement à l'échelle de l'énergie: le déchargement peut être effectué à l'arrière-plan, de sorte qu'il ne bloquera généralement pas le moteur.

### Orig生 CPU  déchargement avec LMCache(déchargement de CPU natif contre LMCache)

**原生 vLLM CPU 卸载（native vLLM CPU offload）**: rôle à l'intérieur du moteur, va KV bloc stockée dans la RAM de l'hôte.

**LMCache 连接器（LMCache connector）**Le système de gestion de la gestion des données est un système de gestion de données qui permet de gérer les données de l'utilisateur.

单机机有HBM 压力时选择原生卸载――多机共享前时,例如使用共同系统提示词的RAG或共享模板的多租户服务,选择LMCache――

### 基准表现(comportement de référence)

测试使用分布在 4 个 a3-highgpu-4g 实例上的 16 块 H100(80 GB HBM):

- KV 占用低,提示词短、并发低: chaque configuration et基准 équivalent,LMCache 增加约35% 开销──
- LmCache commence à passer à travers le moteur avant de refaire usage et de générer des bénéfices.
- KV supérieur à HBM: le déchargement du processeur et de la LMCache ont considérablement augmenté la capacité de débit;

### LMCache 何時起決定性作用 (Quand la LMCache est décisive)

- Dans le service de location, différents services de location sont proposés.
- Dans le RAG, différentes enquêtes重复使用文档块──
- Comme le modèle de base, le KV est utilisé à réduire la répétition du travail.
- 频繁抢占工作负载: il est plus facile de récupérer la CPU que de la recharger.

### 何时不应启用 (Quand ne pas activer)

- HBM 压力小: seulement de la vente, pas de bénéfice.
- 上下文短(<1K 词元): le temps de transmission est supérieur au temps de rechargement.
- 单租户、单提示词工作负载: aucune occasion de réutilisation utilisable

### Avec la division des services (Integration avec une division des services)

Les avantages peuvent être ajoutés: du préchargement de la caisse à la transmission de la caisse à la mise en cache du code, si elle n'est pas utilisée, entrez dans la caisse de la caisse; la recherche ultérieure est obtenue à nouveau dans la caisse de la caisse.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- vLLM 0.9.0: édition de l'API du connecteur
- vLLM 0.11.0(2026 年 1 月): itinéraire de déchargement différent; l'impact du retard de la fin à la fin dépend de la charge de travail, du taux de vie et de la pression du système,并非绝对保证──
- 16 blocs de H100 基准:KV 占用超过HBM 时,LMCache 有帮助.
- HBM 压力小时: augmentation de 35% 开销, mais aucun bénéfice.

```figure
zero-sharding
```

## 动手使用(Utilisez-le)

`code/main.py`模拟频繁抢占工作负载, comparativement à l'utilisation et non de LMCache.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-vllm-stack-decider.md` Il est basé sur le mode de charge de travail et la déploiement de vLLM, décider si l'on utilise le déchargement de l'origine ‒ LMCache, ou bien les deux sont inutiles ‒

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Le taux d'utilisation de l'HBM atteint combien de temps, LMCache commence à planifier?
2. 某租户每小时 200次查询共享一个6K 词元系统提示词――计算 LMCache 预计能为每租户节省多少──
3. LMCache 服务器是单点故障;;设计高可用(HA) stratégies, y compris le副本和回归原生卸载;;
4. LMCache va enregistrer les données en utilisant le disque mécanique Ceph. Pour 70B FP8 sur KV 词元 4K  500 MB), comment comparer le temps de lecture et le temps de remplissage ?
5. 论证 vLLM 0.11.0 的异步路径是不是免费:开销藏在哪里?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Production-stack | “参考部署” | vLLM 的 Kubernetes Helm chart + operator |
| Connector API | “KV 后端接口” | vLLM 0.9.0+ 的可插拔 KV 存储接口 |
| 原生 CPU 卸载（Native CPU offload） | “引擎本地溢出” | 将 KV 存入同一引擎的宿主机 RAM |
| LMCache | “集群 KV 缓存” | 基于 CPU DRAM 与磁盘的跨引擎 KV 缓存服务器 |
| 0.11.0 异步路径（0.11.0 async） | “非阻塞卸载” | 将卸载隐藏在引擎执行流之后 |
| 抢占（Preemption） | “驱逐以腾出空间” | HBM 满时调整 KV 缓存存放位置 |
| 前缀复用（Prefix reuse） | “相同系统提示词” | 多个查询共享开头，从而命中缓存 |
| Ceph 层（Ceph tier） | “磁盘层” | 缓存层级中位于 DRAM 之下的持久化存储 |

## 延伸阅读(Profondir la lecture)

- [vLLM 博客：KV 卸载连接器（2026 年 1 月）](https://blog.vllm.ai/2026/01/08/kv-offloading-connector.html)
- [vLLM Production Stack 的 GitHub 仓库](https://github.com/vllm-project/production-stack):Helm chart + opérateur。
- [用于企业级 LLM 推理的 LMCache（arXiv:2510.09665）](https://arxiv.org/html/2510.09665v2)
- [LMCache 的 GitHub 仓库](https://github.com/LMCache/LMCache): connexion réalisée
- [vLLM 0.11.0 发布说明](https://github.com/vllm-project/vllm/releases): différence de chemin
