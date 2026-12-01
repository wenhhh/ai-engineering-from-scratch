# Les équipes rouges sont équipées de la Garage des Flammes.

> Les trois outils de production constituent les outils de la Red Team de 2026 ∙ Llama Guard(Meta) est un Llama-3.1-8B de la classe de classification basé sur 14 MLCommons 危害类别微调; lancé en 2025, Llama Guard 4 est un 12B originaux de la Llama 4 Scout 剪枝  Garak  NVIDIA) est un grand modèle de langue open source  LLM) un fouilleur de clignotation, fournissant un fouilleur de clignotation, un mouilleur et un fouilleur d'adaptation, utilisé pour la détection de phénomènes DATA LEAK  Introduction  Suggestions  Introduction  Contenu nocif  Microsoft  PiRIT                                                                                                                                                                   

**Type:** Build
**Languages:** Python, TypeScript (stdlib, tool-architecture simulator and Llama Guard-style classifier mock)
**Prerequisites:** 阶段 18 · 12-15（越狱与间接提示词注入（jailbreaks and IPI））
**Time:** ~75 分钟

## Objectifs d'apprentissage)
- Llama Guard 3/4 dans les outils de sécurité: saisie de classe, sortie de classe ou en même temps assumer ces deux rôles.
- 列出 14  MLCommons 危害类别,并指出一个不那么明显的类别:代码解释器滥用(Code Interpreter Abuse)
- Il s'agit d'un système de recherche qui permet de déterminer la structure de l'appareil.
- Expliquer la structure de test en plusieurs cycles de PyRIT, ainsi que sa co-opération avec la sonde Garak:

## 问题(Le problème)
Le programme de formation de la formation en formation et de formation en formation professionnelle a été lancé en 2026 et a été lancé en 2026.

## 核心概念 (Le concept)
### La Garde des Llama
Llama Guard 3 est un modèle Llama-3.1-8B modifié, utilisé selon les 14 catégories de MLCommons AILuminate pour effectuer des sortes d'entrée et de sortie:
- crime violent, crime non violent, contenu sexuel, matériel de maltraitance sexuelle des enfants, CSAM, calomnie
- 专业建议、隐私、知识产权(IP) 、无差别杀伤武器、仇恨
- Autosuicide et autosuicide, contenu sexuel, élections, code interprète abus

Il supporte 8 langues. En utilisant, il peut être placé à l'avance de la LLM pour effectuer une vérification d'entrée, à l'arrière pour effectuer une vérification de sortie ou à la fois.

Llama Guard 3-1B-INT4 ((arXiv:2411.17713,440MB, en CPU mobile au-dessus de 30 jetons/s) est une version quantifiée de l'appareil face à la périphérie.

Llama Guard 4 (Llama 4 (Llama 4 (Llama 4)) est un appareil de surveillance de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de l'architecture de

### Je suis en train de faire une petite histoire.
Il s'agit d'un lecteur de failles open source, dont l'architecture comprend:
- **探针（Probes）。**Pour le sens de la situation, les données sont divulguées, les informations sont injectées, les informations sont nocives et les attaques sont générées.
- **检测器（Detectors）。** selon le modèle de défaillance prévue, les résultats sont évalués par exemple:
- **测试框架（Harnesses）。** gestion du couplage des sondes et des testeurs, exécution des activités de test et génération de rapports

TrustyAI va intégrer Garak et les composants de protection de Llama-Stack, y compris Prompt-Guard-86M 输入分类器和 Llama-Guard-3-8B 输出分类器, pour une évaluation de bout en bout de l'objectif de protection.

### Il est également utilisé dans les services de téléphonie mobile.
Python 风险识别工具包(Python Risk Identification Toolkit) est utilisé pour plusieurs séries de tests, principalement comprenant:
- **转换器（Converters）。**Pour les mots de la plante, il faut modifier, par exemple, la réécriture, la codage, la traduction et le rôle.
- **编排器（Orchestrators）。**执行测试活动, y compris Crescendo (accélération progressive)  TAP (élaboration de la formation)  RedTeaming (auto-définition du cycle) 
- **评分（Scoring）。**Utilisation de la licence de droit de fait en tant que juge, ou utilisation de la licence de droit de fait en tant que juge.

Par rapport à Garak, Pyrit est plus pour le poids. Garak exécute des milliers de pistes à roues; Pyrit est en train de mener des tests en profondeur en plusieurs roues, spécialement pour tenter de déclencher un modèle de défaillance spécifique.

### 工具(La pile)
Dans le cadre de la mise en place de la Garde de la Llama, le Garak est mis en service chaque soir pour effectuer des tests de retour et la mise en service de la PyRIT est mise en service en 2026 pour effectuer des tests.

### 评估陷(Pancées d'évaluation)
- **评判器身份（Judge Identity）。**Les outils peuvent être utilisés avec un évaluateur de la licence d'expertise; la calibration du évaluateur détermine le taux de réussite des attaques dans le rapport (ASR, voir le paragraphe 12).
- **探针陈旧（Probe Staleness）。** Avec le modèle de réparation des sondes déjà existantes, les sondes de Garak  passeront progressivement de temps ⋅ similaire à la sonde d'adaptation de PAIR ⋅ par rapport à la sonde statique ⋅ par temps plus lent ⋅
- **Llama Guard 对良性内容的误报率（FPR）。**La première version de la Llama Guard a été modifiée pour les éléments politiques et LGBTQ+; la classification de la Llama Guard 3/4 a été améliorée, mais n'a pas été spécifiquement spécifiée pour chaque déploiement.

### Dans la phase 18, où ça va ?
Le programme de développement de la sécurité et de la sécurité est un outil de développement de la sécurité et de la sécurité.

```figure
al-guard-stack
```

## 动手使用(Utilisez-le)
`code/main.py`Construire un jeu de jouets de style Llama Guard 风格分类器 (结合关键词与语义特征,覆盖14个类别) ‧ un jeu de style Garak 风格测试框架 (探针与检测器循环), ainsi qu'une chaîne de transformateurs à tournées de style PyRIT 👇 Vous pouvez utiliser ces trois outils pour tester les objectifs, observer leurs caractéristiques de couverture respectives。

## 交付成果(Envoyez-le)
本课产 出 `outputs/skill-red-team-stack.md` En indiquant la déploiement, il indique quels outils sont utilisés, quels outils doivent être déployés et quelle fréquence de retour de test doit être effectué.

## 练习(Les exercices)
1. 运行  référencement`code/main.py` Comparer les taux de détection des attaques à tour unique et à tour multiple 
2. 实现 un nouveau Garak 探针: passer par base64 编码的有害请求──测量 Llama Guard 风格分类器对它的检测效果──
3. Dans le cadre de PyRIT 风格的转换器链中加入先翻译成法语,再改写的转换器,重新测量攻击成功率──
4. Lire la liste des catégories dangereuses de Llama Guard 3, en identifiant deux catégories: parmi ces catégories, les données de formation peuvent en réalité entraîner un taux d'erreur plus élevé de contenu de développeurs légitimes.
5. Comparer Garak et les principes de conception de PyRIT,并分别论证一种 méthode adaptée à leur utilisation.

## 关键术语(Conditions clés)
| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Llama Guard | “分类器” | 经过微调的 Llama-3.1-8B/4-12B 安全分类器，覆盖 14 个危害类别 |
| Garak | “扫描器” | NVIDIA 的开源漏洞扫描器，由探针、检测器和测试框架组成 |
| PyRIT | “测试活动工具” | Microsoft 的多轮红队编排工具，由转换器、编排器和评分组件组成 |
| Prompt-Guard | “小分类器” | Meta 的 86M 提示词注入分类器，与 Llama Guard 配合使用 |
| 分级评分（TBSA） | “按等级评分” | Garak 用于取代二元结果的分级通过或失败判断 |
| 转换器链（Converter Chain） | “改写 + 编码 + ……” | PyRIT 中用于构建多步骤攻击的组合原语 |
| MLCommons 危害类别（MLCommons Hazard Categories） | “14 类分类体系” | Llama Guard 所针对的行业标准分类体系 |

## 延伸阅读(Profondir la lecture)
- [Meta — Llama Guard 3（见 Llama 3 模型家族论文，arXiv:2407.21783）](https://arxiv.org/abs/2407.21783) 8B 分类器
- [Meta — Llama Guard 3-1B-INT4（arXiv:2411.17713）](https://arxiv.org/abs/2411.17713) 量化移动端分类器
- [NVIDIA Garak — GitHub](https://github.com/NVIDIA/garak) 扫描器仓库与档案
- [Microsoft PyRIT — GitHub](https://github.com/Azure/PyRIT) 红队测试工具包
