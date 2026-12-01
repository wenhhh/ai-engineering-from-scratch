# 内容审核系统(Systèmes de modération)  OpenAI、Perspective、Llama Guard

> Le système d'audit de contenu de produits sera mis en œuvre dans le cadre de la politique de sécurité définie par le chapitre 12 de la section 16 de l'API OpenAI Moderation.`omni-moderation-latest`(2024) basé sur GPT-4o, en une seule rédaction, pour le texte et les images; en plusieurs langues testées, une amélioration de 42% par rapport à la première version; la structure de réponse retourne à 13 catégories 布尔值:harassment(molestation) ‧harassement/menace ‧menace ‧menace ‧menace ‧hate ‧hate ‧hate ‧menace ‧menace ‧menace ‧menace ‧illicite ‧illégale ‧illégale ‧violence ‧ violente ‧ violation de la loi de la violence ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ autodestruction ‧ contenu sexuel ‧ contenu ‧sexuel ‧ contenu ‧ secours ‧ minime ‧ contenu ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence ‧ violence                                                                                                                                                                                                                                                        

**Type:** Build
**Languages:** Python, TypeScript (stdlib, three-layer moderation harness)
**Prerequisites:** 阶段 18 · 16（Llama Guard / Garak / PyRIT）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il est également possible de modifier le code de l'API OpenAI Moderation en fonction de la différence entre le code de l'API OpenAI Moderation et le code de l'API Llama Guard 3.
- Il s'agit d'une méthode de vérification à trois niveaux, à savoir l'entrée, la sortie et l'auto-révision, et il s'agit d'un modèle de défaillance.
- L'API de perspective est considérée comme un élément clé de la stratégie de gestion de la gestion des risques et de la gestion des risques.
- 陈述 Temps d'utilisation de Azure

## 问题(Le problème)

Article 1216  Introduction aux outils d'attaque et de défense  Article 29  Discussion Systèmes d'audit du ministère, ils mettent en œuvre la défense sur l'interface des produits auxquels les utilisateurs sont en contact 

## 核心概念 (Le concept)

### API de modération OpenAI

`omni-moderation-latest`(2024) Basé sur GPT-4o, en cours de rédaction, pour la plupart des développeurs, gratuitement.

类别如下, dans la structure de réponse, il y a 13 valeurs générales:
- Les personnes qui sont concernées sont celles qui ont été victimes de harcèlement ou de menaces.
- Haine (Hated)
- L'autodestruction (auto-harmage)
- sexuelle (sexuel/minors)
- violence (violence)
- Illicite (violente) Violence (violente)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `violence`- Je suis là.`self-harm`et `sexual`, mais n'est pas adapté `sexual/minors`; restant de la catégorie seulement supporté le texte。

Pour simplifier l'enseignement,`code/main.py`Le cadre code`/threatening`- Je suis là.`/intent`- Je suis là.`/instructions`et `/graphic`子类合并到各自的顶层父类――生产代码应使用完整的13类响应结构――

Dans les essais multilingues, il a augmenté de 42% par rapport à la génération précédente.

### Garde de la lame 3/4

Le programme de formation de l'AI est basé sur la formation de l'organisation de l'OpenAI.

L'OpenAI et la Llama Guard ont un système de catégories qui se superposent et qui diffèrent.

### L'API de perspective (Google Jigsaw)

Il est plus tôt que le LLM 担任审核器浪潮的有害内容评分系统, survenue en 2020 之前.

En raison de l'API 稳定、文档充分, et accumulé de nombreuses années de données de certification, il est largement utilisé comme base de recherche d'audit de contenu.

### Le modèle en trois couches)

1. **输入审核（Input Moderation）。**生成前对用户提示词分类;被标记则拒绝──延迟为一次分类器调用──
2. **输出审核（Output Moderation）。**交付前对模型输出分类;被标记则替换为拒响应──延迟为生成后一次分类器调用──
3. **自定义审核（Custom Moderation）。** des règles spécifiques dans le domaine de l'exécution, telles que l'expression des règles, permettant la mise en œuvre de l'établissement de l'ordre public et de la politique commerciale, à l'entrée ou à l'export.

Cette troisième étape est en cours de conception: l'audit d'entrée doit être terminé avant la production, l'audit d'entrée doit être terminé après la production. La même étape se déroule dans la même étape: pour le même texte et le même système de gestion de plusieurs catégories, par exemple OpenAI Moderation, Lama Guard et Perspective, peut être caché un retard de référencement individuel.

### 失效模式(Les modes d'échec)

- **仅输入审核（Input Only）。**无法 capture output illusion; § 1214 课的编码攻击会绕过输入分类器──
- **仅输出审核（Output Only）。** permettre à tout input d'atteindre le modèle, augmenter les coûts, et permettre à l'attaquant de contacter les raisonnements internes
- **仅自定义审核（Custom Only）。**Il est impossible de passer entre les catégories, il est aussi très fragile.

L'adoption par voie d'esprit d'une vérification à plusieurs niveaux, en se complétant mutuellement par plusieurs mesures.

### Azure 弃用(Deprécation de l'azur)

Azure Content Moderator est abandonné en 2024. Le projet est retiré en 2027.

### Dans la phase 18, où ça va ?

Article 16  cours dans le contexte du red team Introduction aux outils d'audit, article 29 Introduction au système d'audit déployé, article 30 Conclusion du certificat de capacité à double usage actuel.

```figure
an-moderation-layers
```

## 动手使用(Utilisez-le)

`code/main.py`Construit un cadre de tri-niveaux d'audit: l'entrée d'audit utilisant des mots clés et des catégories, l'extraction d'audit utilisant la même catégorie d'audit utilisée pour la sortie, réglementation de l'utilisation de l'audit auto-définie.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-moderation-stack.md` Pour la déploiement, il recommandera des outils d'audit  Configuration: les entrées utilisent quelles catégories  les sorties utilisent quelles catégories  les règles de définition personnelle, ainsi que les cas de bord qui sont jugés 

## 练习(Les exercices)

1. 运行  référencement`code/main.py` faire passer des informations sur les sources de données à travers trois niveaux, et de faire en sorte que les données à caractère personnel soient transmises à chaque niveau.

2. Pour le cadre de l'augmentation des évaluations de contenu nocif à l'aide d'API Perspective, pour une catégorie, et la comparaison de ses comportements de valeur avec le nombre de catégories.

3. 阅读 OpenAI Moderation API 文档及 Llama Guard 3 类别列表──将每个 OpenAI 类别映射到最接近的Llama Guard 类别,并指出三个无法清晰映射的类别──

4. Pour le déploiement d'assistants de code, par exemple GitHub Copilot, l'outil de conception de vérification ── souligne les catégories les plus liées aux plus non liées, et propose des règles de définition personnelle──

5. Le Modérateur de contenu Azure sera retiré en février 2027 pour élaborer un plan de sécurité du contenu d'Azur AI, et souligner les étapes les plus difficiles à franchir.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OpenAI Moderation | “omni-moderation-latest” | 基于 GPT-4o 的 13 类文本分类器，部分支持多模态 |
| Perspective API | “Google Jigsaw 有害内容评分” | LLM 时代之前的有害内容评分基线 |
| Llama Guard | “MLCommons 14 类” | Meta 危害分类器；v3 为 8B 文本模型，支持 8 种语言；v4 为 12B 多模态模型 |
| 输入审核（Input Moderation） | “生成前过滤器” | 在调用模型前对用户提示词分类 |
| 输出审核（Output Moderation） | “生成后过滤器” | 在交付前对模型输出分类 |
| 自定义审核（Custom Moderation） | “领域规则” | 部署特定规则，包括正则表达式、允许列表和政策 |
| 分层审核（Layered Moderation） | “全部三层” | 标准生产部署模式 |

## 延伸阅读(Profondir la lecture)

- [OpenAI Moderation API 文档](https://platform.openai.com/docs/api-reference/moderations) Omni-modération 端点
- [Meta PurpleLlama + Llama Guard](https://github.com/meta-llama/PurpleLlama) Garde des Llama  entrepôt
- [Google Jigsaw Perspective API](https://perspectiveapi.com/) Aimez votre contenu
- [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/) Azure 替代产品
