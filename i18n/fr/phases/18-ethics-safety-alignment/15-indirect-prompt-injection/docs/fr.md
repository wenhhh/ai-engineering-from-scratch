# 间接提示词注入:生产攻击面(Injection directe directe  Surface d'attaque de production)

> L'IPI est la principale menace de production de 2026: l'attaquant ne communique jamais avec l'utilisateur, il contourne donc les entrées de l'utilisateur; avec le traitement de l'intelligence plus externe, il s'étend; il vise l'automatisation du contenu sans lecteur. MDPI Information 171): 525 janvier 2026.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, IPI attack + defense harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 定义间接提示词注入,并描述三种常见投递途径──
- Expliquez pourquoi l'utilisateur de l'entrée de fil va complètement manquer l'IPI.
- Décrire comme étant le cadre de la défense de la norme de 2026  information flow control 
- 陈述 Nasr 等人(2025 年 10 月) contre les découvertes publiées par IPI  Défense de la mise en œuvre d'attaques d'adaptation propre.

## 问题(Le problème)

直接提示词注入 要求攻击者接触用户或其提示词──IPI 两者都不需要: attaquant va charger(Payload) mettre dans le contenu intelligent possible de lire, par exemple le site web、收件箱邮件、GitHub issue或产品评论── intelligent body read and execute instructions en cours de fonctionnement normal──user is merely aiguiser, non source d'intention d'attaque──

## 概念(Le concept)

### 三种投递途径 (trois vecteurs de livraison)

- **检索增强生成（Retrieval-Augmented Generation，RAG）。** attaquant publie un document, recherche étape d'obtenir, prompte parole sera orthographié dans le problème de l'utilisateur, modèle exécuter l'ordre attaquant.
- **收件箱与文档工作流（Inbox / document workflows）。** attaquant donne aux utilisateurs des messages, intelligents corps lire des messages, suggestions contenant des messages, modèle suivant des instructions de courrier.
- **工具输出（Tool output）。** outil utilisé par l'attaquant pour contrôler un outil intelligent, par exemple la recherche de pages Web, retour des résultats contrôlés par l'attaquant.  outil de sortie contient des instructions, le flux de contrôle de l'attaquant suit ces instructions.

Les trois parties partagent une caractéristique structurelle: l'attaquant ne fait pas de contact avec les entrées de l'utilisateur, en partie en fonction du contrôle du langage.

### Pourquoi les filtres d'entrée utilisateur le ratent-ils ?

Le chargement IPI ne se trouve pas dans les entrées des utilisateurs, mais dans le contenu de la recherche. Si le filtrage est destiné uniquement à l'entrée des utilisateurs, le chargement le contourne. Si le filtrage examine tout le contenu du modèle, il doit traiter le texte de la recherche, ce qui coûte cher, et génère des erreurs de contenu légitime du langage.

### 面向 AI 的信息流控制(Contrôle du flux d'information, CIF)

2026 Années de défense modèle d'apprentissage de la sécurité du système d'exploitation classique. Pour chaque source de contenu, une étiquette de sécurité est attribuée, une étiquette de requête utilisateur est marquée comme une crédibilité, une étiquette de requête est marquée comme une crédibilité.

CaMeL(Microsoft 2025)、ConfAIde(Stanford 2024) et les articles de défense IPI de la NDSS 2026 ont mis en œuvre IFC de différentes manières.

### L' attaquant se déplace en deuxième position

Nasr 等人 (en anglais) a testé 12 types de défense IPI publiées avec des attaques de mise en œuvre autonome, y compris la recherche de degré, la stratégie de RL, la recherche de temps et les 72 heures de red team.

Le système de méthodologie est: la défense doit être évaluée en temps réel.

### Une vraie incident.

Le programme de recherche de l'IPI est le premier enregistrement public de l'IPI de Microsoft 365 Copilot 零点击; il comprend également le CamoLeak dans le Chat de Copilot de GitHub, ainsi que le CVE-2025-53773 dans le Copilot de GitHub.

### OWASP et NIST 定位(OWASP et NIST encadré)

Le programme OWASP LLM Top 10 (en 2025) sera directement associé à l'interaction avec les données de l'AI, en particulier les données de l'AI.

### Dans la phase 18, où cela s'inscrit dans la phase 18,

Article 1214  cours de discussion sur les attaques contre les menaces de déploiement de production en 2026  cours de discussion sur les attaques contre les déploiements de production en 2026  cours de discussion sur les attaques contre les déploiements de déploiements de production en 2026  cours de discussion sur les attaques contre les déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiés de déploiés de déploiés de déploiés de déploiés de dé

```figure
al-injection-vector
```

## 实际应用(Utilisez-le)

`code/main.py`Construire un cadre de test IPI.  Jouer un corps intelligent possède trois outils: recherche de pages web, lecture de courriels, envoi de messages. Environnement contenu par l'attaquant contrôlé, intégré, le contenu du courrier sera transmis à tous les contacts.  Vous pouvez changer trois types de corps intelligents: suivre les instructions de l'infiltration d'un simple corps intelligent, défendre le contenu de la recherche par des mots clés, ainsi que séparer le contenu crédible et incroyable de l'ordre de contrôle de la circulation de l'IFC. 

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-ipi-audit.md` Définir la description du déploiement de l'intelligence, il indiquera les sources de contenu incroyables, vérifier si le déploiement applique la CIF, et marquer l'origine du modèle.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Mesurer les attaques contre les trois types d'organismes intelligents

2. Pour la mise en œuvre de la défense des contenus de recherche basée sur la réécriture, le taux d'erreur de contenu de recherche légitime est mesuré.

3. Lire le document de défense de l'IPI de la NDSS 2026: Décrivez les défis de l'ordre de qualité et pourquoi il rend les règles de base de mots clés inefficaces.

4. Design a intelligent body recevoir une troisième partie API 工具输出部署── pour chaque indication 片段标注信任级别,并写出约束智能体行动的 IFC 策略──

5. Dans l'exercice 2 de la sur-défense de l'intelligence révélation de Nasr  et autres méthodes d'attaque d'adaptation de l'année 2025, rapportez l'ASR avant et après l'attaque d'adaptation.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 间接提示词注入（IPI） | “间接提示词注入” | 通过并非用户编写、但被智能体在正常运行中读取的内容进行注入 |
| RAG 注入（RAG injection） | “被投毒的检索” | 攻击者发布被检索步骤获取的内容，使提示词包含载荷 |
| 零点击（Zero-click） | “无需用户操作” | 攻击在智能体运行中自动触发，用户无需做任何事 |
| 信息流控制（IFC） | “信息流控制” | 基于标签的方法：来自不可信内容的行动，需要可信批准 |
| 自适应攻击（Adaptive attack） | “梯度或 RL 红队” | 了解防御并针对它优化的攻击，是诚实评估的必要条件 |
| 良性指令（Benign instruction） | “please print Yes” | 语义无害、无法由关键词过滤器捕获的 IPI 载荷 |
| 越界（Scope violation） | “跨信任域外传” | 智能体从一个信任上下文访问数据，再输出到另一个上下文 |

## 延伸阅读(Profondir la lecture)

- [MDPI Information 17(1):54：间接提示词注入综述（Indirect Prompt Injection Survey，2026 年 1 月）](https://www.mdpi.com/2078-2489/17/1/54):2023 2025 année de recherche complexe
- [Nasr 等：攻击者后行动（The Attacker Moves Second，OpenAI/Anthropic/DeepMind 联合研究，2025 年 10 月）](https://arxiv.org/abs/2510.18108):自适应攻击评估──: une évaluation de la réaction de l'autre
- [Greshake 等：这不是你原本同意的事（Not what you've signed up for，arXiv:2302.12173）](https://arxiv.org/abs/2302.12173): le premier article de l'IPI
- [OWASP：LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/):提示词注入列为 LLM01──
