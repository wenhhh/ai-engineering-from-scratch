# C'est un système de recherche multi-modèle qui est utilisé pour la recherche de données.

> 视觉原生文档检索增强生成(RAG) 只是一段. 生产多模态RAG 更广,跨文本、图像、音频和视频检索,支持旅行规划(帮我找到一个安静的有自然光的纯素早餐店) 医疗分诊  图片和这些笔记对应哪些伤害) 电商( 找自拍的穿搭相似且有我的尺寸的服装) 和现场服务  结合这段动机声音诊断和零件照片) 等工作流 ∙  关于2025年的课题综述,由Aboorabi 等人 、 Mei 等人 ٬ Zhao 等人撰写,系统整理了这些问题: 跨模索检查,检查,融合,生成,关联, 关联, 模拟设计, 阅读并评估综合流程的水源.

**Type:** Build
**Languages:** Python（标准库，带融合的跨模态检索器 + 有据生成器）, TypeScript
**Prerequisites:** 阶段 12 · 23（ColPali），阶段 11（RAG 基础）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- 设计跨模态检索:文本 → 图像、图像 → 文本、音频 → 视频等──
- Comparer trois stratégies de fusion:
-                                                                                                                                                                                                                                                               
- 列出 2025 年三篇经典多模态 RAG 综述及其子问题分类──

## 问题(Le problème)

单模态 RAG 已是成熟模式:嵌入查询、嵌入分块、检索、填入大语言模型(LLM) ――多模态 RAG 需要:

1. Il y a plusieurs types de modèles qui doivent être intégrés dans un espace de compatibilité.
2. 融合不同模态的检索结果──
3. 跨模态引用来源的生成依据关联──
4. 覆盖跨模态信号的评估指标──

Les résultats de l'ensemble de 2025 ont été identiques.

## 概念(Le concept)

### 跨模态检索(Récupération par mode croisé)

给定模态 A 的查询,检索模态 B 的文档──有三种模式:

1. CLAP et CLIP dans le domaine du partage génèrent du texte + images / textes + audio.

2. 逐模态编码器 + 转换──文本编码器 + 图像编码器 + 在空间之间映射的小型转换模块──包括 Gupta等人的 Sen2Sen 和其他 2024年设计──灵活,但增加复杂度──

3. Pour les modèles de langage à usage courant, utilisez le modèle de langage à usage courant.

选择:文本 + 图像用 CLIP / SigLIP 2;文本 + 音频用 CLAP; poursuivre la recherche de la qualité du langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage à travers le langage.

### 融合策略(stratégies de fusion)

检索到了 10 个结果:5 张图像、3 段文本、2 个音频片段── comment se compose-t-il ?

Le nombre de conversions est le plus bas. Chaque modèle a son propre référentiel, chacun de ses propres référentiels.

基于注意力融合──拼接所有检索项,让小型注意力网络赋权──需要训练──

MoE 融合──门控网络路由到模态专属专家── différents types de requêtes utilisant différents routes; problèmes visuels donnant une image plus de pouvoir.

Si les tests A/B montrent des résultats clairs dans votre domaine, réélevons-les à MoE。

### 生成依据关联(Génération de la mise à terre)

L'AML doit citer chaque demande de contrôle.

- 文本来源: référence standard `[1]`Il y a une autre.
- 图像来源:`[img 3]`, avec une brève description:.
- Le groupe de musique`[audio 2 at 0:34]`Il y a une autre.

UTM: chaque sujet dans l'objectif de l'entraînement est marqué par un indice de source.

### 2025 年综述(Les enquêtes de 2025)

Les questions à poser dans n'importe quelle modalité:

Le projet de conception est utile à l'évaluation.

Zhao 等人(arXiv:2503.18016): face vers le visuel 综述──对 ColPali 系列工作介绍较强──

阅读三者可了解 Jusqu'à 2025 春季's best technical level── la plupart des problèmes sont encore à résoudre──

### Le projet de loi de la Commission sur les droits de l'homme (CEDEFOP)

Le projet de loi de 2022 (en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: MuRAG, en anglais: muRAG, muRAG, muRAG, muRAG, mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mubla: mu

### Exemple de produit de voyage (exemple de planificateur de voyage de production)

Aide-moi à trouver une maison tranquille, avec une lumière naturelle,

Le réseau de distribution

1. Le récit de la première partie de la série est le récit de la première partie de la série.
2. 逐模态检索:
   - Dans les commentaires, effectuer un examen de texte:
   - Dans la photo du restaurant, effectuer une recherche d'images:
   - Dans les épisodes de son environnement, effectuer des enregistrements audio: 低分贝,无音乐──
3. 融合分数── chaque restaurant a un ensemble de分数──
4. Il y a aussi des questions de santé et de santé.

Le texte est bien supérieur à la RAG. Chaque modèle est complété uniquement par les signaux omis par la littérature.

### 智能体式多模态 RAG(agents multimodal RAG)

Do jump: si la première demande n'est pas retournée à haute confiance, LLM va réécrire la demande et refaire la demande.

- Le programme de recherche est un programme de recherche de recherche et de recherche de recherche.
- 检索图像 → LLM 发现一张含菜单 → 检索菜单文本 → 回答──

Il augmente la complexité, mais peut traiter une seule enquête, une enquête impossible à traiter.

### 评估(Évaluation)

L'évaluation de l'état de l'entreprise n'est pas encore mature.

- Chaque mode de Rappel@k。
- Résultats de la fusion
- Les résultats de l'enquête sont satisfaits.
- 任务专属指标(完成的预订、发生的购买)

没有标准基准覆盖所有模态──多数论文在领域专属任务上评估──

```figure
contrastive-matrix
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- Les trois types de références sont utilisées dans les restaurants communs.
- Utilisation de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composants de la composition des composition de la composition de la composition des composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de la composition de
- 输出带引用 终极答案的生成器 ──
- 置信度较低时改写查询的简单智能体循环──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-multimodal-rag-designer.md` Les spécifications des produits du processus de recherche à plusieurs modes, les conceptions des enquêteurs, les fusions, les générateurs et les évaluations

## 练习(Les exercices)

1. 提出医疗分诊多模态 RAG:查询 = 伤处照片 + 文本症状── quels sont les modèles de quels sont les connaissances de la bibliothèque de contrôle ?

2. La fusion par numéros est une simple augmentation de puissance et... quels sont les défauts de fusion par MoE qui peuvent être évités ?

3. 阅读 Aboutorabi 等人的分类(第3节)。三种经典子问题是什么? comment映射到你选择的产品?

4. Pour les voyageurs, les plans de voyage sont à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois à la fois.

5. Le taux de précision augmente suffisamment pour payer le retard.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 跨模态检索（Cross-modal retrieval） | “用一种模态查询，检索另一种” | 文本查询检索图像；图像查询检索文本；需要共享空间或转换器 |
| 分数融合（Score fusion） | “合并分数” | 对逐模态检索分数加权求和；最简单的融合 |
| MoE 融合（MoE fusion） | “按模态路由的专家” | 门控网络为每个查询选择信任哪种模态的分数 |
| 有据生成（Grounded generation） | “引用来源” | 答案中的每个主张都标注来源索引 |
| MuRAG | “首个多模态 RAG” | 奠定多模态 RAG 模式的 2022 年论文 |
| 智能体式多跳（Agentic multi-hop） | “改写并重试” | 首轮置信度较低时，LLM 重新查询检索器 |

## 延伸阅读(Profondir la lecture)

- [Abootorabi 等人：以任意模态提问（Ask in Any Modality，arXiv:2502.08826）](https://arxiv.org/abs/2502.08826)
- [Mei 等人：多模态 RAG 综述（A Survey of Multimodal RAG，arXiv:2504.08748）](https://arxiv.org/abs/2504.08748)
- [Zhao 等人：视觉 RAG 综述（Vision RAG Survey，arXiv:2503.18016）](https://arxiv.org/abs/2503.18016)
- [Chen 等人：MuRAG（arXiv:2210.02928）](https://arxiv.org/abs/2210.02928)
- [Liu 等人：REACT（arXiv:2301.10382）](https://arxiv.org/abs/2301.10382)
