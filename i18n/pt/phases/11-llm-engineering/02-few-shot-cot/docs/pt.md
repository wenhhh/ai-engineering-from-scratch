# Não há nada que possa ser feito para o seu futuro.

> 告诉模型做什么, é escrever um suporte; mostrar-lhe como pensar, é engineering design.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- 选择并格式化示范样例,实现少样本提示(Quase-shot prompting), o máximo possível para aumentar a precisão de tarefas
- 运用思维链(Chain-of-Thought,CoT) Sugir, melhorar a aplicação matemática de problemas etc.
- 构建思维树(Tree-of-Thought)提示词,探索多条推理路径并选择最佳路径
- Em testes de base padrão (BENCHMARK) de medição, a taxa de precisão de zero amostras, menos amostras e COT aumentou

## 问题(O problema)

Você construiu uma aplicação de matemática de orientação. Você pensou que já tinha chegado ao topo, na verdade não:

Adicionalmente, a taxa de precisão de um modelo é igual a 95%. O modelo é igual a 95%. A temperatura é igual a 95%. A única diferença é que você deu um modelo para um esboço de papel.

Não é um caso, mas um modo de trabalhar de raciocínio. O ser humano não resolve um problema de vários passos com um só pensamento, transformador também. Quando você força um modelo a gerar um termo intermediário.

Mas o pensamento passo a passo é apenas um ponto de partida. Se o modelo tiver cinco métodos de análise, será que se vai fazer a maioria das votações? Se o modelo explorar uma árvore de probabilidade, avaliar os seus ramos e cortar os ramos? Se o modelo tiver uma troca de ferramentas e ferramentas?

## 概念(O conceito)

### 零样本与少样本:示例何时胜过指令(Zero-Shot vs Few-Shot: When Examples Beat Instructions)

零样本提示 (零shot prompting) apenas dá um modelo de tarefas, não fornece outro conteúdo.

Wei等(2022) foi realizada em 8 bases de medição. Para tarefas simples como emoção, a diferença de desempenho de zero amostras e pequenas amostras é de 2% para dentro. Para tarefas complexas como aritmética e logística de vários passos, a taxa de precisão de pequenas amostras aumentou 10-25%.

O intuitivo é: o exemplo é uma instrução posterior à compressão. Você mostra diretamente o formato de saída, e não apenas descreve; o processo de dedução de demonstração direta, e não apenas explica.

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

**少样本占优的场景：**Termos específicos em matéria de tarefas sensíveis ao formato, categorias, extrações estruturadas, bem como qualquer tarefa que precise de um modelo adequado a um determinado modelo.

**零样本占优的场景：** simples fatos ∞ exemplos limitam tarefas criativas criativas, bem como encontrar bons exemplos de tarefas mais difíceis do que escrever boas instruções ∞

### 示例选择:相似优于随机(Exemplo Seleção: Batidas aleatórias semelhantes)

O exemplo não é igualmente eficaz. Em tarefas de classificação, o selecionamento e o objetivo são similares, o resultado da seleção é superior a 5-15% (Liu etc., 2022):

1. **语义相似度（Semantic similarity）**:选择嵌入空间 (espaço de inserção) 中最接近输入的示例
2. **标签多样性（Label diversity）**Exemplos:
3. **难度匹配（Difficulty matching）**: Complicidade do problema do objectivo de correspondência

O melhor exemplo de múltiplas tarefas é de 3-5 ⋅ menos de 3, o modelo não tem um modelo de levantamento de sinais suficiente; mais de 5, os lucros começam a diminuir, também serão desperdiçados em palavras da janela abaixo.

### 思维链:给模型草稿纸 (Chain-of-Thought: Giving Models Scratch Paper)

O pensamento é muito simples: não apenas exija que o modelo dê a resposta, mas primeiro exija que ele mostre os passos sugeridos.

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

Do mecanismo, por que é isso válido? Transformador: Cada palavra produzida se tornará a seguinte palavra. Sem CoT, o modelo deve reduzir toda a sua lógica para uma única forma de divulgação.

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

**关于推理模型（Reasoning models）。**O modelo de OpenAI e o DeepSeek-R1 etc., estarão na saída da resposta antes de executar a linha de pensamento interna.

A TCC tem duas formas:

**零样本 CoT（Zero-shot CoT）**Em 2022 foi publicado um estudo sobre a teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria.

**少样本 CoT（Few-shot CoT）**O modelo pode ver o formato de cálculo preciso que você espera.

**CoT 反而有害的场景**A velocidade é mais importante do que a taxa de precisão. O COT aumenta a venda de 50-200 palavras de sugestão por consulta. Para tarefas de alta densidade e baixa complexidade, é um desperdício de custos.

### 自一致性:多次采样,一次投票(Auto-Consistência: Amostra Muitos, Voto Uma vez)

Wang 等(2023) propôs autoharmonia ([[autoconsistência]]) ⋅ core洞见是:单条 CoT 路径可能包含推理错误,但如果采样 N 条独立推理路径 (((使用温度 > 0),再对最终答案进行多数投票,错误就会相互抵消──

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

No experimento inicial PaLM 540B, a autoconcordância de N=40 fez com que a GSM8K  precision rate aumentasse de 56,5% (sendo a única CoT) para 74,4% (em GPT-5 acima aumentou menor) (de 97% a 98%), pois a base precision rate já se aproximava de 和── o modelo mais adequado para a tecnologia  precision rate base CoT era de 60-85%:

代价是:N 个样本意味着N 倍 API 成本和延迟―― na prática,N=5 就能获得大部分收益――N=3 é realizar o mínimo número de votos significativos――对多数任务,N > 10 时收益递减――

### Pensa em que é que o que se passa é que o que se passa é que o que se passa é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que o que acontece é que é que o que acontece.

Yao 等(2023) propôs um pensamento em torno da árvore de pensamento, para que o mundo possa continuar a avançar, e para que o mundo explore várias ramificações, primeiro avaliar quais são as mais esperadas, e depois continuar.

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

A TT tem três componentes:

1. **思路生成（Thought generation）**: gerar vários candidatos
2. **状态评估（State evaluation）**Para cada candidato (avaliação de LLM)
3. **搜索算法（Search algorithm）**Para a árvore fazer uma pesquisa de maior amplitude (BFS) ou uma pesquisa de maior profundidade (DFS), cortar a menor parte da área

Em 24 pontos de jogo, em 24 jogos, usando o algoritmo de cálculo, o GPT-4 pode resolver 7,3% dos problemas.

Para cada um dos pontos da árvore, é necessário uma única fase de Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado em Mestrado

### ReAct: pensar e agir

Yao 等(2022) 把推理轨迹(Rasons traces) 与行动相结合──模型交替进行思考(生成推理) 和行动(调用工具、搜索、计算)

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

Em tarefas de tipo conhecimento intenso, o ReAct  é superior ao CoT puro, pois pode permitir que o raciocínio seja baseado em dados reais. Em HotpotQA, GPT-4  combina com o ReAct  alcança uma taxa de correspondência precisa de 35,1%, enquanto o CoT individual é de 29,4%                                                                                                                                                                                                                                                                                                                                                                                                                                                 

ReAct é a base da moderna IA 智能体 (Agen) ⋅ cada estrutura de inteligência (LangChain, CrewAI, AutoGen) ⋅ todos realizou um tipo de pensamento 行动 观察 ⋅ Thought-Action-Observation) ⋅ você vai construir um corpo inteiro completo na fase 14.

### 结构化提示:XML 标签、分隔符与标题(Structured Prompting: XML Tags, Delimiters, Heads)

Quando a estrutura é complexa, pode impedir que o modelo seja misturado em diferentes partes.

**XML 标签（XML tags）**(Em Claude 上效果最佳, em outros modelos também é confiável):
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

**Markdown 标题（Markdown headers）**(Página inicial):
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

**分隔符（Delimiters）**(simples mas válido):
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(Prompt Chaining: Sequência de decomposição)

Algumas tarefas são complicadas demais, um único suporte não pode ser superado.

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

串联优于单一提示词 há três razões:

1. **每一步更简单**O modelo só lida com uma tarefa definida, não necessariamente ao mesmo tempo e tudo.
2. **中间输出可检查**A correcção e a verificação podem ser realizadas através de passos:
3. **不同步骤可用不同模型**Com modelos baratos, com modelos caros.

###  desempenho comparativo  desempenho comparativo)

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

选择何种技术取决于三个因素: precision rate requirement、延迟预算和成本承受能力── para a maioria dos sistemas de produção, menos amostras de COT, mais três modelos de auto-concordância, cobrindo 90% dos casos de utilização──

```figure
few-shot-curve
```

## 动手实现(Construir)

Vamos construir um sistema de pesquisa de problemas matemáticos, vamos criar um pequeno modelo de sugestões, de raciocínio e de autoconsensão, vamos fazer uma linha de votação, e vamos voltar a fazer um problema para a linha de pensamento.

完整实现位于 `code/advanced_prompting.py`△: são componentes essenciais.

### 第 1 步:少样本示例库(Étap 1: Pouco-Shot Exemplo Store)

Primeiro, um exemplo de um pequeno conjunto de componentes, e o mais relevante é escolhido para um determinado problema.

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

Cada exemplo tem três partes: problema, cadeia de conclusões e resposta final.

### 第 2 步:思维链提示词构建器(Passo 2: Construtor de Promptos de Cadeia de Pensamento)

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

格式约束(A resposta é [número],即答案是[数字]) muito importante── não há,自一致性就无法抽取并比较不同样本的答案──

### 第 3 步:自一致性投票(Passo 3: Votação de autoconsistência)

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

温度设为0.7 很重要――在温度0.0 时,全部N个样本都会相同,失去采样意义――你需要足够的随机性来产生不同的推理路径,但又不能高到使模型胡言乱语――

### 第 4 步:思维树求解器 (Pase 4: Árvore-de-pensamento Solvente)

Para a questão do fracasso da raciocínio linear, explorar várias formas de avaliar qual é a direcção mais esperada.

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

### 第 5 步:完整流水线(Passo 5: Pipeline completa)

流水线通过升级策略 (Strategia de escalada) 组合所有技术──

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

升级逻辑如下:先尝试成本较低单条思维链(CoT) ⋅单条确定性路径没有投票占比,因此通过答案一致性检查其质量:温度为0 时得到的答案必须与多条采样路径的多数答案相同.

## 实际应用(Use It)

### 模板驱动的少样本提示词(Propostas de tiros poucos com base em modelos)

LangChain Input Tip Word Module and Output Resolve Support, pode simplificar menos padrão com Modelo de CoT:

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

LangChain também fornece`ExampleSelector`类, para uso em termos de semelhança de linguagem

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(Compilada Prompts)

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

DSPy `ChainOfThought`Automatos adicionais de rotas,`dspy.majority`实现自一致性:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### Comparativo: From-Scratch vs. Frameworks)

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(Enviá-lo)

本课产 出两份交付物物 (artifatos)

**1. 推理链提示词（Reasoning Chain Prompt）**(`outputs/prompt-reasoning-chain.md`): Pouco exemplo de produção CoT 提示词模板, suportada por auto-considência.

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(`outputs/skill-cot-patterns.md`): baseado no tipo de tarefa, na exigência de precisão e no custo de utilização, escolher o quadro de decisão adequado para a técnica de avaliação.

## 练习(Exercícios)

1. **测量差距**: Take 10 ways GSM8K 题目,分别用零样本、少样本、零样本 CoT 和少样本 CoT 求解,记录各自准确率── Em seu modelo, qual é a maior tecnologia que se desenvolve?

2. **示例选择实验**Para os mesmos 10 métodos, comparação de resultados semelhantes à seleção de exemplos e seleção manual, a quantidade de resultados é mais importante do que a quantidade.

3. **自一致性成本曲线**Em 20 vias GSM8K, em N=1、3、5、7、10 运行自一致性──绘制准确率与成本总词元数) 关系图── onde está a curva do seu modelo?

4. **构建 ReAct 循环**Para: ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒       ⇒                                                                                                                                                                                                                                                                                                                                            `eval()`Em um ensaio de ensaio, o resultado é reproduzido.

5. **将 ToT 用于创意任务**O que é que é um trabalho de criação? O que é um trabalho de criação?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读(Ler mais)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903)O que é que se passa com o Google Brain?
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171)O artigo 1.o contém todos os dados necessários.
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601)O resultado do jogo é o ponto de luz.
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629)A partir de agora, a tecnologia de inteligência artificial é a base para a inteligência artificial.
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916)O texto do texto é muito simples, mas o resultado é muito esperado.
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714):Khattab 等,2023──将提示视为编译问题──希望超越手工提示词工程时可读──
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning)O que é um sistema de gestão de dados?
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050)O modelo de remuneração do processo para cada passo da avaliação na cadeia, o modelo de remuneração do processo, o PRM, apresentação de um modelo de remuneração após o resultado da remuneração.
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314)O sistema de investigação da CoT 长度、自一致性采样和蒙特卡洛树搜索 (MCTS); quando a taxa de precisão é mais importante do que o atraso, é um desenvolvimento mais avançado do pensamento passo a passo.
