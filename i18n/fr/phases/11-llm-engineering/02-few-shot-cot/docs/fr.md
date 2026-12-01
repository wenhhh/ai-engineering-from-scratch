# Peu de photos, chaîne de pensée, arbre de pensée)

> 告诉模型做什么, est un mot de passe; il montre comment penser, est un design de conception.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- 选择并格式化示范样例, réaliser peu de suggestions de modèle, augmenter le taux de précision des tâches
- 运用思维链(Chain-of-Thought,CoT) Proposition, amélioration des questions d'application mathématique etc.
- 构建思维树(Tree-of-Thought)提示词,探索多条推理路并选择最佳路径
- En test de base standard (BENCHMARK) sur mesure de zéro échantillon, de moins de échantillon et de la CoT

## 问题(Le problème)

Vous avez construit une application de mathématiques de conseil. Vous avez écrit:  résoudre ce problème.

C'est pourquoi, dans le même temps, les résultats de la recherche ont été obtenus en termes de résultats de recherche et de résultats de recherche.

Ceci n'est pas un hasard, mais un moyen de travail de la réflexion. L'homme ne peut pas résoudre un problème à plusieurs étapes avec un seul soupçon, comme Transformer. Lorsque vous forcez un modèle à générer des mots intermédiaires (Token), ces mots deviennent les mots qui suivent. Chaque étape de la réflexion fournit un input.

Mais la réflexion progressive n'est qu'un point de départ. Si l'on adopte cinq méthodes de réflexion, on vote à nouveau la majorité. Si l'on laisse le modèle explorer un arbre de possibilités, évaluer les branches et les branches, si l'on utilise des méthodes de réflexion et des outils en échange, ces méthodes ne sont pas des hypothèses, mais des techniques qui ont été publiées et améliorées de manière quantitative.

## 概念(Le concept)

### 零样本与少样本:示例何时胜过指令(Zéro tir versus quelques tir: Lorsque les exemples battent les instructions)

零样本提示 (Zéro-shot prompting) donne seulement des tâches du modèle, ne fournit pas d'autres contenus.

Wei等(2022) a été mesuré sur 8 bases de référence. Pour des tâches simples comme les émotions, la différence de performance entre les échantillons zéro et les échantillons mineurs est de 2% et en moins. Pour des tâches complexes comme les calculs à plusieurs étapes et la logique des symboles, le taux de précision des échantillons mineurs a augmenté de 10 à 25%.

Tu montres directement le format de sortie, et non seulement la description; tu montres directement le processus de raisonnement, et non seulement l'explication.

```mermaid
graph TD
    subgraph Comparison["零样本与少样本（Zero-Shot vs Few-Shot）"]
        direction LR
        Z["零样本（Zero-Shot）\n‘为这条评论分类’\n模型猜测格式\nGSM8K 准确率 78%"]
        F["少样本（Few-Shot）\n‘以下是 3 个示例……\n现在为这条评论分类’\n模型匹配模式\nGSM8K 准确率 85%"]
    end

    Z ~~~ F

    style Z fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

**少样本占优的场景：**Les termes spécifiques dans le domaine des tâches sensibles au format, des catégories, des extractions structurées, ainsi que les tâches qui nécessitent un modèle adapté à un modèle spécifique.

**零样本占优的场景：** simple factuelle ∞ Exemples permettent de limiter les tâches créatives créatives, ainsi que de trouver de bons exemples de tâches plus difficiles que de rédiger de bonnes instructions ∞

### Pour les autres, il faut utiliser le même outil.

Les exemples ne sont pas les mêmes. Dans les tâches de catégorie, les exemples de sélection similaires à ceux d'entrée de but augmentent de 5 à 15% par rapport aux résultats de sélection aléatoire.

1. **语义相似度（Semantic similarity）**:选择嵌入空间 (en anglais seulement)
2. **标签多样性（Label diversity）**: exemple devrait couvrir toutes les catégories de sorties
3. **难度匹配（Difficulty matching）**: la complexité du problème de l'adaptation

Le nombre d'exemples de tâches optimales est de 3 à 5 ⋅ moins de 3 ⋅ moins de 3 ⋅ moins de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ plus de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + de 5 ⋅ + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +

### 思维链:给模型草稿纸 (Chain-of-Thought: Donner des modèles)

Le concept de la conception de l'image est simple: ne demandez pas seulement le modèle à la réponse, mais demandez-lui d'exprimer les étapes de la conception.

```mermaid
graph LR
    subgraph Standard["标准提示（Standard Prompting）"]
        Q1["问：Roger 有 5 个球。\n他买了 2 罐，每罐 3 个。\n一共有多少个球？"] --> A1["答：11"]
    end

    subgraph CoT["思维链提示（Chain-of-Thought Prompting）"]
        Q2["问：Roger 有 5 个球。\n他买了 2 罐，每罐 3 个。\n一共有多少个球？"] --> R2["Roger 原有 5 个。\n2 罐各 3 个 = 6。\n5 + 6 = 11."] --> A2["答：11"]
    end

    style Q1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R2 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style A2 fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Du point de vue du mécanisme, pourquoi est-ce efficace ?Le transformateur produit chaque mot dans la phrase qui suit la phrase qui suit. Sans CoT, le modèle doit réduire toute la logique à une fois avant et avant de se propager.

**GSM8K 基准（小学数学，8.5K 道题）：**

| 模型 | 零样本（Zero-Shot） | 零样本 CoT | 少样本 CoT |
|-------|-----------|---------------|--------------|
| GPT-4o | 78% | 91% | 95% |
| GPT-5 | 94% | 97% | 98% |
| o4-mini（推理，Reasoning） | 97% | — | — |
| Claude Opus 4.7 | 93% | 97% | 98% |
| Gemini 3 Pro | 92% | 96% | 98% |
| Llama 4 70B | 80% | 89% | 94% |
| DeepSeek-V3.1 | 89% | 94% | 96% |

**关于推理模型（Reasoning models）。**Les modèles OpenAI (o3、o4-mini) et DeepSeek-R1 seront en phase de sortie avant la mise en œuvre interne de la chaîne de réflexion.

La TCC a deux formes:

**零样本 CoT（Zero-shot CoT）**Il est également possible de trouver des exemples de la façon dont les mots peuvent être utilisés pour les calculs et les calculs.

**少样本 CoT（Few-shot CoT）**Il est plus efficace que le CoT de zéro échantillon, car le modèle peut voir le format de la réflexion précise que vous attendez.

**CoT 反而有害的场景**Le coût de la production de la production de produits de haute densité est un gaspillage de coûts pour les tâches à haute densité et à faible complexité.

### 自一致性:多次采样,一次投票(Self-Conséquence: échantillonnage de nombreux, vote une fois)

Wang 等(2023) a proposé l'auto-cohérence (自一致性) ⋅核心洞见是:单条 CoT 路径可能包含推理错误, mais si le modèle N 条独立推理路径 (N 条独立推理路径) ⋅ température d'utilisation > 0), encore une fois, la majorité des votes sera faite sur l'explication finale, l'erreur se rencontrera mutuellement.

```mermaid
graph TD
    P["问题：‘商店有 48 个苹果。\n周一卖出 1/3，\n周二卖出剩余的 1/4。\n还剩多少个？’"]

    P --> Path1["路径 1：48 - 16 = 32\n32 - 8 = 24\n答案：24"]
    P --> Path2["路径 2：48 的 1/3 = 16\n剩余：32\n32 的 1/4 = 8\n32 - 8 = 24\n答案：24"]
    P --> Path3["路径 3：卖出 48/3 = 16\n48 - 16 = 32\n卖出 32/4 = 8\n32 - 8 = 24\n答案：24"]
    P --> Path4["路径 4：卖出 1/3：48 - 12 = 36\n卖出 1/4：36 - 9 = 27\n答案：27"]
    P --> Path5["路径 5：周一：48 * 2/3 = 32\n周二：32 * 3/4 = 24\n答案：24"]

    Path1 --> V["多数投票（Majority Vote）\n24：4 票\n27：1 票\n最终：24"]
    Path2 --> V
    Path3 --> V
    Path4 --> V
    Path5 --> V

    style P fill:#1a1a2e,stroke:#ffa500,color:#fff
    style Path1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path4 fill:#1a1a2e,stroke:#e94560,color:#fff
    style Path5 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style V fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Dans l'expérience initiale de PaLM 540B, l'autodiscipline de N=40 a permis de faire passer le taux de précision de GSM8K de 56,5% à 74,4%. Dans le GPT-5, le taux de précision de base est passé de 97% à 98%.

En pratique, N=5 est le nombre minimum de votes significatifs pour la plupart des tâches, N > 10 est le nombre minimum de votes pour la plupart des tâches.

### Pensée de l'arbre de la pensée: exploration branche)

Le projet de loi de 2023 a été adopté par le Conseil des ministres de l'Europe et de la Communauté européenne.

```mermaid
graph TD
    Root["问题"] --> B1["思路 1a"]
    Root --> B2["思路 1b"]
    Root --> B3["思路 1c"]

    B1 --> E1["评估：0.8"]
    B2 --> E2["评估：0.3"]
    B3 --> E3["评估：0.9"]

    E1 -->|继续| B1a["思路 2a"]
    E1 -->|继续| B1b["思路 2b"]
    E3 -->|继续| B3a["思路 2a"]
    E3 -->|继续| B3b["思路 2b"]

    E2 -->|剪枝| X["X"]

    B1a --> E4["评估：0.7"]
    B3a --> E5["评估：0.95"]

    E5 -->|最佳路径| Final["解答"]

    style Root fill:#1a1a2e,stroke:#ffa500,color:#fff
    style E2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style X fill:#1a1a2e,stroke:#e94560,color:#fff
    style E5 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Final fill:#1a1a2e,stroke:#51cf66,color:#fff
    style B1 fill:#1a1a2e,stroke:#808080,color:#fff
    style B2 fill:#1a1a2e,stroke:#808080,color:#fff
    style B3 fill:#1a1a2e,stroke:#808080,color:#fff
    style B1a fill:#1a1a2e,stroke:#808080,color:#fff
    style B1b fill:#1a1a2e,stroke:#808080,color:#fff
    style B3a fill:#1a1a2e,stroke:#808080,color:#fff
    style B3b fill:#1a1a2e,stroke:#808080,color:#fff
    style E1 fill:#1a1a2e,stroke:#808080,color:#fff
    style E3 fill:#1a1a2e,stroke:#808080,color:#fff
    style E4 fill:#1a1a2e,stroke:#808080,color:#fff
```

Il y a trois composantes:

1. **思路生成（Thought generation）**: générer plusieurs candidats
2. **状态评估（State evaluation）**Pour chaque candidat, il est possible de suivre un programme de formation en droit en tant qu'évaluateur.
3. **搜索算法（Search algorithm）**Pour les arbres effectuer une recherche de préférence à largeur ou à profondeur

Dans le jeu de 24, avec un ensemble de calculs, on obtient 24, en utilisant le GPT-4 de la norme, on peut résoudre 7,3% des problèmes.

Pour chaque élément d'un arbre, il faut une fois de plus de 3 branches de bois, le plus souvent de 3 branches de bois, il faut 39 branches de bois.

### Réaction: penser et agir)

Il est également possible de trouver des solutions à des problèmes de santé et de santé.

```mermaid
graph LR
    Q["问题：\n埃菲尔铁塔\n所在国家的\n人口是多少？"]
    T1["思考：需要先\n找到埃菲尔铁塔\n位于哪个国家"]
    A1["行动：搜索\n‘埃菲尔铁塔位置’"]
    O1["观察：\n法国巴黎"]
    T2["思考：现在需要\n法国的人口"]
    A2["行动：搜索\n‘法国人口 2024’"]
    O2["观察：\n6,840 万"]
    T3["思考：已得到\n答案"]
    F["答案：\n6,840 万"]

    Q --> T1 --> A1 --> O1 --> T2 --> A2 --> O2 --> T3 --> F

    style Q fill:#1a1a2e,stroke:#ffa500,color:#fff
    style T1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O1 fill:#1a1a2e,stroke:#808080,color:#fff
    style T2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O2 fill:#1a1a2e,stroke:#808080,color:#fff
    style T3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Sur les tâches de type connaissance intensive, ReAct est supérieur à la pure CoT, car il permet de faire des raisonnements basés sur des données réelles.

ReAct est la base de l'IA moderne 智能体 (agent) ⋅ chaque cadre de l'IA moderne  LongChain、 CrewAI、 AutoGen) ⋅ ont réalisé une sorte de cycle de pensée 行动 观察 ⋅ Pensée  Action  Observation ⋅ vous allez construire un intelligent complet en phase 14.

### 结构化提示:XML 标签、分隔符与标题(Promptage structuré: Étiquettes XML, délimiteurs, en-têtes)

Lorsque la structure est complexe, elle peut empêcher le modèle de se mélanger à différentes parties.

**XML 标签（XML tags）**(sur Claude, le meilleur effet, sur les autres modèles aussi fiable):
```
<context>
你正在审查一个拉取请求（Pull request）。
代码库使用 TypeScript 和 React。
</context>

<task>
审查以下差异，查找缺陷、安全问题和风格违规。
</task>

<diff>
{diff_content}
</diff>

<output_format>
逐条列出问题，包含：文件、行号、严重程度（critical/warning/info）、描述。
</output_format>
```

**Markdown 标题（Markdown headers）**(Page d'accueil):
```
## 角色（Role）
金融科技公司的资深安全工程师。

## 任务（Task）
分析此 API 端点的漏洞。

## 输入（Input）
{api_code}

## 规则（Rules）
- 聚焦 OWASP Top 10
- 为每项发现评级：critical、high、medium、low
- 包含修复步骤
```

**分隔符（Delimiters）**(Simple mais efficace):
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(Prompt Chaining: Décomposition séquentielle)

Quelques tâches sont trop compliquées, un seul seul mot de passe est incapable de surmonter.

```mermaid
graph LR
    I["原始输入"] --> P1["提示词 1：\n提取\n关键事实"]
    P1 --> O1["事实"]
    O1 --> P2["提示词 2：\n分析\n事实"]
    P2 --> O2["分析"]
    O2 --> P3["提示词 3：\n生成\n建议"]
    P3 --> F["最终输出"]

    style I fill:#1a1a2e,stroke:#808080,color:#fff
    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O1 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O2 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style P3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

串联优于单一提示词 Il y a trois raisons:

1. **每一步更简单**Le modèle ne traite qu'une tâche spécifique, pas nécessairement en même temps que tout.
2. **中间输出可检查**: entre étapes de vérification et de correction
3. **不同步骤可用不同模型**Avec un modèle bon marché, avec un modèle cher

### 性能比较(Compariation de performances)

| 技术 | 最适合 | GSM8K 准确率（GPT-5） | API 调用次数 | 词元开销 | 复杂度 |
|-----------|----------|------------------------|-----------|----------------|------------|
| 零样本 | 简单任务 | 94% | 1 | 无 | 极低 |
| 少样本 | 格式匹配 | 96% | 1 | 200-500 词元 | 低 |
| 零样本 CoT | 快速提升推理 | 97% | 1 | 50-200 词元 | 极低 |
| 少样本 CoT | 最大化单次调用准确率 | 98% | 1 | 300-600 词元 | 低 |
| 自一致性（N=5） | 高影响推理任务 | 98.5% | 5 | 5 倍词元成本 | 中 |
| 推理模型（o4-mini） | 直接替代 CoT | 97% | 1 | 隐藏（内部 2-10 倍） | 极低 |
| 思维树 | 搜索/规划问题 | N/A（24 点游戏为 74%） | 10-40+ | 10-40 倍词元成本 | 高 |
| ReAct | 有知识依据的推理 | N/A（HotpotQA 为 35.1%） | 3-10+ | 不固定 | 高 |
| 提示词串联 | 复杂多步骤任务 | 96%（流水线） | 2-5 | 2-5 倍词元成本 | 中 |

选择何种技术取决于三个因素: exigences de précision, retard budgétaire et capacité de prise de coûts.

```figure
few-shot-curve
```

## 动手实现(Cachez-le)

Nous allons construire un système de recherche de solutions de problèmes mathématiques, nous allons créer quelques exemples de suggestions, de raisonnements de pensée et de votes de cohérence, nous allons composer une ligne de débit, et nous allons réintégrer les problèmes de pensée.

完整实现位于 `code/advanced_prompting.py`以下是关键组件──

### 第 1 步:少样本示例库(Étapes 1: magasin d'exemples à quelques coups)

Première partie de la gestion de la petite échantillon, et pour la sélection des problèmes les plus pertinents.

```python
GSM8K_EXAMPLES = [
    {
        "question": "Janet's ducks lay 16 eggs per day. She eats three for breakfast every morning and bakes muffins for her friends every day with four. She sells every egg at the farmers' market for $2. How much does she make every day at the farmers' market?",
        "reasoning": "Janet's ducks lay 16 eggs per day. She eats 3 and bakes 4, using 3 + 4 = 7 eggs. So she has 16 - 7 = 9 eggs left. She sells each for $2, so she makes 9 * 2 = $18 per day.",
        "answer": "18"
    },
    ...
]
```

Chaque exemple a trois parties: problème, chaîne de suggestion et réponse finale.

### 第 2 步:思维链提示词构建器(Étapes 2: Créateur de la chaîne de pensée)

提示词构建器把系统消息、带推理链的少样本示例和目标问题组装成一个提示词──

```python
def build_cot_prompt(question, examples, num_examples=3):
    system = (
        "You are a math problem solver. "
        "For each problem, show your step-by-step reasoning, "
        "then give the final numerical answer on the last line "
        "in the format: 'The answer is [number]'."
    )

    example_text = ""
    for ex in examples[:num_examples]:
        example_text += f"Q: {ex['question']}\n"
        example_text += f"A: {ex['reasoning']} The answer is {ex['answer']}.\n\n"

    user = f"{example_text}Q: {question}\nA:"
    return system, user
```

格式约束(La réponse est [numéro],即答案是[数字]) très important。 sans elle, la conformité ne peut pas être extraite et comparée à des réponses de différents échantillons。

### 第3 步:自一致性投票(Étape 3: Votage d'autodiscipline)

采样 N 条推理路径,取多数答案──

```python
def self_consistency_solve(question, examples, client, model, n_samples=5):
    system, user = build_cot_prompt(question, examples)

    answers = []
    reasonings = []
    for _ in range(n_samples):
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user}
            ],
            temperature=0.7
        )
        text = response.choices[0].message.content
        reasonings.append(text)
        answer = extract_answer(text)
        if answer is not None:
            answers.append(answer)

    vote_counts = Counter(answers)
    best_answer = vote_counts.most_common(1)[0][0] if vote_counts else None
    confidence = vote_counts[best_answer] / len(answers) if best_answer else 0

    return best_answer, confidence, reasonings, vote_counts
```

La température de 0,7 est importante. À 0,0, toutes les modèles sont identiques, perdant leur sens.

### 第 4 步:思维树求解器 (étape 4: Solveur de l'arbre de la pensée)

Pour résoudre les problèmes de l'échec de la logique, explorer les différentes méthodes, évaluer quelle est la direction la plus souhaitable.

```python
def tree_of_thought_solve(question, client, model, breadth=3, depth=3):
    thoughts = generate_initial_thoughts(question, client, model, breadth)
    scored = [(t, evaluate_thought(t, question, client, model)) for t in thoughts]
    scored.sort(key=lambda x: x[1], reverse=True)

    for current_depth in range(1, depth):
        next_thoughts = []
        for thought, score in scored[:2]:
            extensions = extend_thought(thought, question, client, model, breadth)
            for ext in extensions:
                ext_score = evaluate_thought(ext, question, client, model)
                next_thoughts.append((ext, ext_score))
        scored = sorted(next_thoughts, key=lambda x: x[1], reverse=True)

    best_thought = scored[0][0] if scored else ""
    return extract_answer(best_thought), best_thought
```

评估器本身也是一次LLM调用──你问模型:按0.0到1.0 评分, this 推理路径有多少希望解决问题?这是T's key洞见:模型评估自己的部分解──

### 第5 步:完整流水线(Étapes 5: Pipeline complète)

流水线通过升级策略 (stratégie d'escalade) 组合所有技术──

```python
def solve_with_escalation(question, examples, client, model):
    single_answer, _ = few_shot_cot_solve(question, examples, client, model)

    sc_answer, confidence, _, _ = self_consistency_solve(
        question, examples, client, model, n_samples=5
    )

    if confidence >= 0.8 and single_answer == sc_answer:
        return sc_answer, "self_consistency", confidence

    tot_answer, _ = tree_of_thought_solve(question, client, model)
    return tot_answer, "tree_of_thought", None
```

La logique de mise à niveau est la suivante: d'abord essayer de coûter moins cher à un seul modèle de conception (CoT) ⋅ un seul modèle de détermination n'a pas de pourcentage de vote, de sorte que la conformité de la réponse est vérifiée par un contrôle de qualité: la température est de 0 ⋅ la réponse obtenue doit être la même que la plupart des solutions de plusieurs modèles ⋅ Si les deux sont incompatibles, ou si la confiance en conformité est inférieure à 0,8 ⋅ 5 fois la réponse n'est pas fournie, alors la mise à niveau est effectuée à un modèle de conception (ToT) ⋅ ainsi, on peut équilibrer les coûts et la précision: la plupart des problèmes sont moins coûteux à résoudre, il est difficile d'obtenir plus de ressources de calcul ⋅

## 实际应用(Utilisez-le)

### 模板驱动的少样本提示词(Promptes de quelques coups animés par des modèles)

LangChain Input Presentation Word Module et sortes de résolution supportés, pouvant simplifier peu de modèle avec le mode CoT:

```python
from langchain_core.prompts import FewShotPromptTemplate, PromptTemplate
from langchain_openai import ChatOpenAI

example_prompt = PromptTemplate(
    input_variables=["question", "reasoning", "answer"],
    template="Q: {question}\nA: {reasoning} The answer is {answer}."
)

few_shot_prompt = FewShotPromptTemplate(
    examples=examples,
    example_prompt=example_prompt,
    suffix="Q: {input}\nA: Let's think step by step.",
    input_variables=["input"]
)

llm = ChatOpenAI(model="gpt-4o", temperature=0.7)
chain = few_shot_prompt | llm
result = chain.invoke({"input": "If a train travels 120 km in 2 hours..."})
```

LangChain est également fourni`ExampleSelector`类, pour être utilisé selon l'exemple de sélection de la similitude:

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(Compiles de commentaires)

DSPy 把提示策略视为可优化模块──你无需手工设计 CoT 提示词,只需定义签名(Signature),让 DSPy 优化提示词:

```python
import dspy

dspy.configure(lm=dspy.LM("openai/gpt-4o", temperature=0.7))

class MathSolver(dspy.Module):
    def __init__(self):
        self.solve = dspy.ChainOfThought("question -> answer")

    def forward(self, question):
        return self.solve(question=question)

solver = MathSolver()
result = solver(question="Janet's ducks lay 16 eggs per day...")
```

Le DSPy `ChainOfThought`Automatisez-vous à la mise en œuvre de la procédure de mise en œuvre,`dspy.majority`实现自一致性:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### Pourcentage: de zéro réalisation à cadre (comparaison: de zéro à cadre)

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(Envoyez-le)

Le projet de loi sur les droits de l'homme est un projet de loi de loi sur les droits de l'homme.

**1. 推理链提示词（Reasoning Chain Prompt）**(le secteur de l'énergie)`outputs/prompt-reasoning-chain.md`): peu d'échantillons pouvant être produits CoT 提示词模板, support de l'autodiscipline.

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(le secteur de l'énergie)`outputs/skill-cot-patterns.md`): Selon le type de tâche, les exigences de précision et les coûts sont limités à choisir le cadre de décision approprié pour la technique de calcul.

## 练习(Les exercices)

1. **测量差距**: Prenez 10 voies GSM8K 题目, séparément avec zéro échantillon、 petit échantillon、 zéro échantillon CoT 和 petit échantillon CoT 求解, enregistrer leur taux de précision.

2. **示例选择实验**: Pour les mêmes 10 questions, comparer l'effet de l'exemple de sélection aléatoire à celui de sélection manuelle similaire, mesurer la différence de taux de précision.

3. **自一致性成本曲线**Le tableau de la relation entre le taux de précision et le coût est le tableau de la courbe de votre modèle.

4. **构建 ReAct 循环**Pour les modèles générant des expressions mathématiques, utilisez Python.`eval()`Dans une boîte à outils, il est possible de réaliser des résultats réguliers.

5. **将 ToT 用于创意任务**:将将思维树求解器改用创意写作任务:写一个既有趣又悲伤的6词故事――使用LLM 作为评估器――分支探索是否产生更好的创意输出比单次生成?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读(Profondir la lecture)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903)Le projet de loi de la Commission sur les droits de l'homme (Codex) a été publié en décembre 2012 par le gouvernement de la République de Chine.
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171)Le tableau 1 contient toutes les données nécessaires.
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601)Le résultat du jeu est le point de lumière.
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629)Le troisième chapitre explique le cycle de l'observation.
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916)Le projet de loi de la Commission sur les droits de l'homme (CEDEAO) a été adopté en décembre 2022 par le Conseil de l'Europe.
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714):Khattab 等,2023──将提示视为编译问题──希望超越手工提示词工程时可读──
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning)Le modèle de conception interne de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure de la structure
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050)Le modèle de récompense du processus pour chaque étape de l'évaluation de la chaîne (PRM), présentation des recommandations et des résultats après la récompense.
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314)Le système de recherche du COT 长度、自一致性采样和蒙特卡洛树搜索 (MCTS); lorsque le taux de précision est plus important que le retard, c'est un développement ultérieur de la pensée progressive.
