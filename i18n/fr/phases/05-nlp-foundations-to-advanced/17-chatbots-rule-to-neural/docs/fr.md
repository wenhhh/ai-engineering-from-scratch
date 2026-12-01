# 聊天机器人: de règles à réseaux de neurones,再到 LLM 智能体(Chatbots  Règles basées sur les neurones à des agents de LLM)

> ELIZA Utilise le modèle de correspondance. Réponse. Dialogue.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(Le problème)

L'utilisateur dit: 我想改变签航班――系统必须弄清用户想做什么、缺少哪些信息、如何获取信息,以及如何完成操作――接着用户说: 等等等,如果我改成取消呢?系统必须记住上下文、切换任务,并保留状态――

Pour les systèmes d'apprentissage automatique, le dialogue est difficile. L'entrée est ouverte, la sortie doit être en plusieurs rounds, le système peut également avoir besoin d'agir sur le monde réel, par exemple en modifiant les vols ou les frais de paiement.

L'architecture de l'ordinateur a connu quatre types de façons, chaque type de façons d'émerger est dû à l'échec de la précédente.

## 概念(Le concept)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪,19502001 (La moitié du siècle écrit)

La première méthode de développement est importante, car chaque système est le même système: l'entrée de correspondance, la sortie de la réponse prévue, la mise à jour de la quantité d'état.

**1950 年。**Turing propose une alternative opérationnelle: si le questionnaire ne peut pas distinguer l'équipement et l'homme par l'émission électronique, le problème philosophique perd son sens.

**1956 年。**Le nom a été évoqué: le séminaire d'été de Dartmouth a proposé l'intelligence artificielle, dont les suppositions sont que chaque caractéristique de l'intelligence peut être décrite de manière précise, permettant ainsi à l'appareil de la simuler.

**1966 年。**ELIZA a mis en œuvre les techniques de réflexion que vous allez construire à l'étape 1: décomposer les règles de l'entrée et de l'extraction des morceaux, réorganiser les règles de la séquence en tant que réponse aux problèmes.

**1972 年。**Stanford a développé PARRY pour simuler le parti pris, il complète la partie ELIZA 缺少: état interne 恐惧、愤怒, et la méfiance de variables numériques chaque cycle de mise à jour, et contrôler ensuite déclencher quel script, de sorte que la même entrée sera basée sur le dialogue précédent de produire une réponse différente  Dans le dialogue enregistré aveugle, psychiatrists distinguent PARRY et les performances de patients réels avec des spéculations aléatoires  Il est l'ancêtre direct du rôle conditionnel de contrôle  Condition de la personne  l'ancêtre direct de la personnalité  l'équivalent à trois points de fleurs pour réaliser les systèmes de suggestions  Les deux robots via ARPANET  dialoguer entre eux: traiter les scénaristes interviews par état de parti pris, constituant la première conversation entre les robots sur le réseau 

**1995 年。**ALICE  AIML  AIML  Élargissant la taille de la coupe ELIZA  AIML est utilisé pour le modèle et le modèle de coupe XML   方言 ∼ environ 40 000 个手写类别 带来了三次洛布纳奖 冠军 ∼ Il prouve les règles du système de l'expansion de la règle: plus de règles peuvent étendre la couverture, mais ne peuvent pas apporter la généralité ∼ Chaque règle est une charge de maintenance nécessaire

**2001 年。**SmarterChild a fourni ce kit à 3 millions d'utilisateurs de l'informatique instantanée, et a ajouté des requêtes post-terminales, a intégré le résultat dans le modèle.

Le même mécanisme, le nombre de règles en augmentation continue, s'est terminé non pas parce que quelqu'un l'a falsifié, mais parce que le coût de maintenance de l'état de la main-d'œuvre a augmenté avec la couverture de la ligne, l'attente des utilisateurs a augmenté avec la croissance des nouveaux produits vus autour de lui.

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**Le modèle de rédaction manuelle correspond à l'entrée et à la génération de réponses des utilisateurs. Les machines de répartition des idées seront requises en passant par le processus de définition préalable, les machines de remplissage de l'état rassembleront les informations nécessaires.

**基于检索（Retrieval-Based）。**Le système de FAQ, qui est similaire à celui de Zendesk, est plus efficace pour traiter les changements de contenu, ne génère pas de nouveaux contenus, donc il n'y a pas de sensation.

**神经网络（Neural，seq2seq）。**En effet, les utilisateurs de Google Facebook et Microsoft ont été déçus par la déception de leurs utilisateurs de chat en 2016-2019.

**LLM 智能体（LLM Agents）。**Le modèle linguistique est situé dans le cycle de planification, de manipulation et de vérification des résultats. Il ne s'agit pas d'un cycle de discussion avec des robots de langage, mais d'un cycle de planification:

Les quatre types de relations ne sont pas à la fois à remplacer. Les quatre types de relations de production de 2026 seront à la fois à travers le monde:

## 动手实现(Cachez-le)

### 步骤 1: Basé sur les règles du modèle de correspondance

```python
import re


class RulePattern:
    def __init__(self, pattern, response_template):
        self.regex = re.compile(pattern, re.IGNORECASE)
        self.template = response_template


PATTERNS = [
    RulePattern(r"my name is (\w+)", "Nice to meet you, {0}."),
    RulePattern(r"i (need|want) (.+)", "Why do you {0} {1}?"),
    RulePattern(r"i feel (.+)", "Why do you feel {0}?"),
    RulePattern(r"(.*)", "Tell me more about that."),
]


def rule_based_respond(user_input):
    for pattern in PATTERNS:
        m = pattern.regex.match(user_input.strip())
        if m:
            return pattern.template.format(*m.groups())
    return "I don't understand."
```

20 行代码实现 ELIZA──反射技巧, par exemple我感到难过 → 你为什么感到难过,就是 Weizenbaum's 1966 classique démonstration de thérapeute psychologique, qui a encore une valeur pédagogique

### 步骤 2: Basé sur le questionnaire

Cette démonstration est nécessaire.`pip install sentence-transformers`, il introduira la torche.`code/main.py`改用标准库实现的Jaccard相似度, de sorte que le cours peut ne pas dépendre de la fonctionnalité de la bibliothèque extérieure.

```python
from sentence_transformers import SentenceTransformer
import numpy as np


FAQ = [
    ("how do i reset my password", "Go to Settings > Security > Reset Password."),
    ("how do i cancel my order", "Go to Orders, find the order, click Cancel."),
    ("what is your return policy", "30-day returns on unused items, original packaging."),
]


encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
faq_questions = [q for q, _ in FAQ]
faq_embeddings = encoder.encode(faq_questions, normalize_embeddings=True)


def faq_respond(user_input, threshold=0.5):
    q_emb = encoder.encode([user_input], normalize_embeddings=True)[0]
    sims = faq_embeddings @ q_emb
    best = int(np.argmax(sims))
    if sims[best] < threshold:
        return None
    return FAQ[best][1]
```

Refusez la réponse basée sur value                                                                                                                                                                                                                                                        `None`,交由系统升级处理──

### 步骤 3: génération neuronale

Utilisation de petits instructions micro-codateurs décodeurs(FLAN-T5), ou traversé de modèles de dialogue micro-modèles. En 2026, elles seront utilisées de manière indépendante pour ne pas répondre aux exigences de production, apparaîtront contradictions, problèmes de course et erreurs de fait, mais resteront en tant que composants de phrases naturelles du système mixte.

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(Agent Loop)

L'économie de la production en 2026:

```python
def agent_loop(user_message, tools, llm, max_steps=5):
    history = [{"role": "user", "content": user_message}]
    for _ in range(max_steps):
        response = llm(history, tools=tools)
        tool_call = response.get("tool_call")
        if tool_call:
            tool_name = tool_call.get("name")
            args = tool_call.get("arguments")
            if not isinstance(tool_name, str) or tool_name not in tools:
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": str(tool_name), "content": f"error: unknown tool {tool_name!r}"})
                continue
            if not isinstance(args, dict):
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": tool_name, "content": f"error: arguments must be a dict, got {type(args).__name__}"})
                continue
            fn = tools[tool_name]
            result = fn(**args)
            history.append({"role": "assistant", "tool_call": tool_call})
            history.append({"role": "tool", "name": tool_name, "content": result})
        else:
            return response["content"]
    return "I could not complete the task in the step budget."
```

需要明确三点:工具是LLM可调用函数;当LLM 返回最终答案而非工具调用时,循环终止;步骤预算可以防止含糊任务导致无限循环──

实际生产还会加入:检索优先依关联,在每次LLM调用前注入相关文档;防护规则,无确认则拒绝破坏性操作;可观测性,记录每一步;以及评估,自动检查智能体行为是否符合规范──

### 步骤 5:混合路由(Carrée hybride)

```python
def hybrid_chat(user_input):
    if is_destructive_action(user_input):
        return structured_flow(user_input)

    faq_answer = faq_respond(user_input, threshold=0.6)
    if faq_answer:
        return faq_answer

    return agent_loop(user_input, tools, llm)


def is_destructive_action(text):
    danger_words = ["delete", "cancel", "charge", "refund", "transfer"]
    return any(w in text.lower() for w in danger_words)
```

模式是:破坏性操作使用确定性规则,预设 FAQ 使用检索,其余使用 LLM 智能体──这是2026年客服系统上线的方案──

## 实际应用(Utilisez-le)

2026:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

L'environnement de production a toujours adopté des routes mixtes. Il n'y a pas de structure unique capable de traiter toutes les demandes.

## 生产中仍然存在的失败模式(Les modes d'échec qui continuent de naviguer)

- **自信地编造（Confident Fabrication）。**LLM 智能体声称完成实际未完成操作──缓解方法:验证结果、记录工具调用, aucun outil réussi ne permet de retourner à la loi 声称完成操作──
- **提示注入（Prompt Injection）。**Utilisateur pour insérer le système de suggestions de texte.

  Le taux de réussite des attaques est en constante évolution. Dans les contextes de programmation et d'utilisation des outils généraux, le taux de réussite des tests de modèle avant est d'environ 0,58,5%.

  缓解方法: dans l'ensemble du cycle, l'utilisateur sera considéré comme incroyable; l'outil sera utilisé pour nettoyer; l'outil sera sorti avec le principal mot de passe; l'utilisation du modèle de planification, de planification, de vérification, de réalisation, de planification, de planification, de réinitialisation, de réinitialisation, d'imposition de nouveaux outils à l'extérieur du programme; de confirmation des exigences d'exploitation destructives; le champ de compétence des outils suit le principe de la limite minimale de compétence.

  Il est nécessaire de disposer d'un niveau de défense extérieur à la mise en œuvre, par exemple le LLM Guard, pour permettre des tests de liste et des tests de signification.
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法:
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重, ainsi que par le biais de LLM 裁判判断是否取得进展──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文──缓解方法: résumé des anciens轮次、 selon la similitude de recherche des périodes historiques, ou utiliser le modèle de langage ci-dessous──

## 交付成果(Envoyez-le)

保存为 `outputs/skill-chatbot-architect.md`- Le numéro de la liste:

```markdown
---
name: chatbot-architect
description: 为给定用例设计聊天机器人技术栈。
version: 1.0.0
phase: 5
lesson: 17
tags: [nlp, agents, chatbot]
---

给定产品背景（用户需求、合规约束、可用工具、数据量），输出：

1. 架构（Architecture）。规则、检索、神经网络、LLM 智能体或混合架构，说明各路径的去向。
2. 适用时选择 LLM。指出模型系列（Claude、GPT-4、Llama-3.1、Mixtral），匹配工具使用质量和成本要求。
3. 依据关联策略（Grounding Strategy）。RAG 数据源、检索方法（见第 14 课）、工具契约。
4. 评估计划（Evaluation Plan）。在留出对话上评估任务成功率、工具调用正确率、跑题率和幻觉率。

对于支付、账户删除、数据修改等破坏性操作，如果没有结构化确认流程，拒绝推荐纯 LLM 智能体。只要智能体对任何内容拥有写权限，就拒绝跳过提示注入审计。
```

## 练习(Les exercices)

1. **简单。**实现上述规则响应,编写为咖啡店点单机器人 10 模式――测试重复下单、修改、取消、意图不清等边界情况――
2. **中等。**Construire des FAQ + LLM 回退的混合系统── Pour les produits SaaS 准备 50 条预设 FAQ,LLM 回退时检索文档站点── sur 100 vrais clients, mesurer le taux de refus et le taux de précision──
3. **困难。** réaliser le cycle de l'intelligence, fournir la recherche, lire les données utilisateur, envoyer des courriels, trois outils  évaluer les 50 scénarios de test de l'essai, rapporter le taux de réussite des tâches et les cas de réussite de l'essai 

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读(Profondir la lecture)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238)Le dialogue est établi pour des travaux de base dans le domaine.
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf): 原始规则 聊天机器人论文──
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):L'émotion changeante de l'architecture de PARRY, le premier est en état de discussion.
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239): Google a publié un article sur les appareils intelligents avant de l'obtenir.
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): pour le modèle de cycle de l'intelligence
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024 année de production, 2026 année encore applicable.
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173):: suggestion pour les articles
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/): sera inséré dans la liste des questions de sécurité les plus importantes.
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/): la mise en place de la défense de niveau pratique, y compris la planification de l'exécution et le processus de confirmation des utilisateurs.
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection): des conseils indirects pour l'injection de données qui entraînent une fuite de données, une explication de la raison pour laquelle un corps intelligent possédant des pouvoirs d'écriture a besoin de fonctionner en cas de défense.
