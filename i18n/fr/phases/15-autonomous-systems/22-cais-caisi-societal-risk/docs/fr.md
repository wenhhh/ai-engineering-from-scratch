# CAIS、CAISI et les risques à l'échelle sociale

> Le Centre de sécurité de l'IA, CAIS; situé à San Francisco, en 2022, fondé par Hendrycks et Zhang) a publié quatre types de cadres de risque: mauvais usage, AI 竞赛, organisation风险, détérioration de l'IA; a également publié une déclaration de disparition en mai 2023 signée par des centaines de professeurs et de chefs d'entreprise. Le CAIS a produit en 2026: un tableau de bord de bord de l'IA évalué sur le modèle de pointe, un indice de travail à distance, une collaboration avec l'IA à grande échelle.

**Type:** Learn
**Languages:** Python（标准库，四类风险清单与缓解措施匹配器）, TypeScript
**Prerequisites:** 阶段 15 · 19（负责任扩展政策，RSP），阶段 15 · 20（准备度框架与前沿安全框架，PF + FSF）
**Time:** 约 45 分钟

## 问题(Le problème)

La première partie de la lecture de la première partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la deuxième partie de la partie de la deuxième partie de la partie de la deuxième partie de la partie de la deuxième partie de la partie de la deuxième partie de la partie de la deuxième partie de la partie de la deuxième partie de la

Il existe deux institutions différentes à prendre en compte. Le CAIS est une organisation de recherche à but non lucratif, qui publie un cadre de réflexion sur les risques d'IA, et coordonne des déclarations publiques. Le CAISI est le centre gouvernemental américain au sein du NIST, chargé de signer des accords volontaires avec les laboratoires, ainsi que de mener une évaluation des capacités non impliquées.

Le cadre de risque de quatre catégories de CAIS est le plus large de la littérature citant les risques de la société à grande échelle. Le risque de sécurité culturelle et organisationnelle est l'un des types, et le plus contrôlé directement par les praticiens.

## 概念(Le concept)

### CAIS:AI 安全中心 (Centre de sécurité de l'IA)

- 成立时间:2022年, fondée par Dan Hendrycks 和 Oliver Zhang 在旧金山.
- 法律地位:501(c) 3) non-profit organisations
- Déclaration de la Commission européenne sur le risque d'extinction, de centaines de chercheurs et de PDG 联署, soulignant que la réduction du risque d'extinction de l'IA, comme les autres risques de grande pandémie, de guerre nucléaire, devrait devenir une priorité mondiale.
- 2026: utilisation de l'AI Dashboard ∞ Index du travail à distance ∞ avec l'AI ∞

### Le cadre des quatre risques)

Le CAIS 框架将灾难性 AI 风险 est divisé en quatre catégories principales:

1. **恶意使用（Malicious use）**: les acteurs malveillants utilisent l'IA pour causer des blessures
2. **AI 竞赛（AI races）**: les pressions de concurrence entre les laboratoires, les entreprises ou les pays, la promotion du déploiement au-delà des frontières de sécurité.
3. **组织风险（Organizational risks）**Les problèmes de fonctionnement interne de la laboratoire (la culture de sécurité perdue, l'insuffisance de contrôle, l'absence de ressources de sécurité) entraînent une déploiement non sécurisé.
4. **失控 AI（Rogue AIs）**: Avoir une IA suffisamment capable de poursuivre des objectifs en conflit avec le bien-être humain.

Ce n'est pas la seule loi de classification, mais elle cite le plus de la plupart des lois de classification. Ces catégories ne sont pas interdépendantes: une organisation qui, dans la compétition, sacrifie son audit pour la vitesse, développe une IA incontrôlée, et implique l'ensemble des quatre types de risques.

### 组织风险体现在哪些方面(Là où vit le risque organisationnel)

Parmi les quatre catégories de risques, le risque organisationnel est le plus facile à adopter par les praticiens. La culture de sécurité du laboratoire, la rigueur de l'audit, les niveaux de défense et la sécurité de l'information, décident si les mesures de contrôle de la classe 1018 sont effectivement en place ou simplement un projet de liste qui n'a pas été approuvé.

组织风险的具体干预手段:

- **安全文化（Safety culture）**Les résultats de l'enquête CAIS permettent de prédire efficacement la mise en œuvre d'autres mesures d'intervention en cas de risque.
- **严格审计（Rigorous audits）**Les résultats de l'audit interne sont les seuls à avoir été obtenus par rapport à des résultats positifs.
- **多层防御（Multi-layered defenses）**Toutes les étapes ne sont pas suffisantes.
- **信息安全（Information security）**Le RAND SL-4 de la section 19 est un critère spécifique.

### CAISI:AI 标准与创新中心 (Centre pour les normes et l'innovation en matière d'IA)

- Il appartient au NIST.
- Avec les laboratoires de l'avant-garde, de mener à bien des projets d'accord volontaires.
-  éditer une évaluation des capacités non confidentielles, mettre l'accent sur la sécurité des réseaux, les risques liés aux armes biologiques et chimiques.
- Avec CAIS est un organisme différent; en abrégé facile à confondre; en vérifiant le site web (http://www.nist.gov), confirmez que vous lisez le contenu de l'organisme.

Par rapport à l'évaluation de la coopération entre METR et les laboratoires privés (§ 21), le CAISI joue un rôle de réaction publique et dirigée vers le gouvernement.

### Le projet de loi de la Californie SB-53

Le projet de loi du Sénat de l'État de Californie (constitution de 2025) concernant les risques de catastrophe du modèle de la première ligne comprend les éléments suivants:

- 触发州级义务的具体能力值──
- La protection des journalistes auprès des employés de laboratoires d'IA.
- Les besoins en matière de déclaration d'incidents de catastrophe.

Si la signature de la loi devient une loi, elle sera la première loi américaine sur les risques de catastrophe au niveau des États. Quoi qu'elle soit déjà signée, le cadre de la loi affectera la façon dont les autres organismes législatifs de l'État traiteront ce problème.

### La société ne risque pas à un seul niveau (le risque à l'échelle sociale n'est pas un problème à un seul niveau)

Le thème de la phase 15 est la défense en profondeur, qui s'applique également au niveau social.

- 实验室发布扩展政策 (第 19、20 课) ⋅
- Le ministère de l'Éducation et de la Santé a publié un rapport sur la situation des enfants.
- 公民社会跟踪并公开信息 (CAIS)
- Le gouvernement a mis en place des projets volontaires et établi des bases de contrôle.
- Les entreprises construisent des mesures de contrôle à plusieurs niveaux (§ 1018 课)

Cette phase définitive mettra en relation ces éléments: chaque classe précédente est plus importante que toute autre, pour la composition de la couche de défense.

```figure
a5-four-risks
```

## 动手使用(Utilisez-le)

`code/main.py`Il est un outil de compréhension du cadre, non remplaçant le jugement humain.

## 交付成果(Envoyez-le)

`outputs/skill-societal-risk-review.md`审查 déploiement de la situation de réaction aux risques à l'échelle sociale: quelles catégories de risques sont concernées, quelles mesures de réduction ont été mises en place, et quelle est la situation de l'exposition des risques organisés.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` introduire trois déploiements de synthèse de différentes tailles.

2. 完整阅读 CAIS's Four Classics of Risk Essays──选择一类风险, using two paragraphs describing you think this category is the most important development in 2026──

3. Lire la suite du projet de loi SB-53 de la Californie. Découvrez une disposition que vous pensez avoir renforcée la lutte contre le risque de catastrophe, ainsi qu'une disposition qui a affaibli la lutte et explique les raisons.

4.  choisi une production d'IA que vous connaissez  déploiement  propre ou déjà ouvert )  selon les différents moyens d'intervention de l'organisation  évaluation: sécurité culture  auditing strictement  multi-niveaux de défense  sécurité de l'information  lequel est le plus faible ?

5. 勾勒一2028年版四类风险框架,体现额外一年能力发展和额外一年部署经验──你将增加,删除或重组什么内容?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| CAIS | “AI 安全中心（Center for AI Safety）” | 非营利组织；四类风险框架；2023 年灭绝风险声明 |
| CAISI | “美国政府 AI 安全” | NIST 中心；自愿协议；非涉密评估 |
| 四类风险框架（Four-risk framework） | “CAIS 的分类法” | 恶意使用、AI 竞赛、组织风险、失控 AI |
| 恶意使用（Malicious use） | “恶意行为者使用 AI” | 生物武器、虚假信息、网络攻击 |
| AI 竞赛（AI races） | “竞争压力” | 实验室、企业或国家推动部署越过安全界限 |
| 组织风险（Organizational risk） | “实验室内部失灵” | 安全文化、审计、防御、信息安全 |
| 失控 AI（Rogue AI） | “失准智能体” | 有能力的 AI 追求与人类福祉冲突的目标 |
| 加利福尼亚州 SB-53（California SB-53） | “州级监管” | 2025–2026 年法案；如果签署，将成为美国首部州级灾难性风险法规 |

## 延伸阅读(Profondir la lecture)

- [AI 安全中心（Center for AI Safety）](https://safe.ai/) Four Classification de l'établissement de mise en œuvre du cadre de risque
- [CAIS — 可能导致灾难的 AI 风险（AI Risks that Could Lead to Catastrophe）](https://safe.ai/ai-risk) 四类风险论文──
- [CAIS — 2023 年 5 月灭绝风险声明（statement on extinction risk）](https://safe.ai/statement-on-ai-risk) 简短的联合声明。
- [NIST CAISI](https://www.nist.gov/caisi)  Centre d'IA et d'innovation du gouvernement 
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Connecter les engagements au niveau du laboratoire au cadre de risque à l'échelle sociale.
