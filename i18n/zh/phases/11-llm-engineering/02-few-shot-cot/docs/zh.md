# 想象链与思维树 (少见,思想链,思想树)

> 告诉模型做什么,是编写提示词;向它展示如何思考,是工程设计.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 选择并格式化示范样例,实现少样本提示(少拍提示),尽可能提高任务准确率
- 运用思维链(思维链,CoT) 推理,提高数学应用题等多步骤问题的准确率
- 构建思维树 (构建思维树) 提示词,探索多条推理路并选择最佳路径
- 在标准基准测试 (BENCHMARK) 上测量零样本、少样本与COT的准确率提升

## 问题问题问题

你构建了一个数学辅导应用.提示词写道:解答这个应用问题. 在标准小学数学基准 GSM8K 上,GPT-5的准确率达到94%.

加上五个英文单词Let's think step by step(让我们逐步思考),准确率就跳到91%──再加上几个完整解题例,可以达到95%──模型相同,温度相同,API 成本相同──唯一的区别是你给了模型草稿纸──

这不是巧合,而是推理工作方式――人类不会用一次思维跳跃解决多步骤的问题,变化器也一样――当你强制模型生成中间词元 (中文字符号) 时,这些词元将成为下一个词元的上下文――每一步推理都为下一步提供输入――模型确实是一个步骤计算出答案的――

但是, 逐步思考 只是一个起点. 如果采用五条推理路径,再进行多数投票,如果让模型探索一个可能性树,评估分支和剪枝,如果交换进行推理和工具使用?这些不是假设,而是已发表成果和量化提高的技术. 本课将逐步实现它们.

## 概念:概念

### 零样本与少样本:示例何时胜过指令(零射击对少数射击:当示例击败指示)

零样本提示 (零射击提示) 只给模型任务,不提供其他内容.

对于情感分类等简单任务,零样本与少样本的表现差距在2%以内.对于多步骤算术和符号推理等复杂任务,少样本使准确率提高了10-25%.

直观理解是:示例就是压缩后的指令――你直接展示输出格式,而不仅仅描述;直接示范推理过程,而不仅仅解释――模型对示例进行模式匹配,比解释抽象指令更可靠――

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

**少样本占优的场景：**对于形式敏感任务,分类,结构化抽取领域的专用术语,以及任何需要模型匹配特定模式的任务.

**零样本占优的场景：**简单的事实问题,示例会限制创造性的创意任务,以及寻找比编写好指令更困难的好示例任务.

### 示例选择:相似优于随机(示例选择:类似的跳动随机)

选择与目标输入相似的例子,比随机选择的效果高出5-15% (如2022) 设有三个原则:

1. **语义相似度（Semantic similarity）**:选择嵌入空间 (嵌入空间) 中最接近输入的示例
2. **标签多样性（Label diversity）**标示应覆盖所有输出类别
3. **难度匹配（Difficulty matching）**匹配目标问题的复杂程度

多数任务的最佳示例数量为3-5个. 模型没有足够的信号提取模式;超过5个,收益开始下降,还会浪费下文窗口词元.

### 思想链:给模型草稿纸 (给模型草稿纸)

思考很简单:不要只要求模型给答案,而是先要求它展示推理步骤.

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

从机制上看,为什么这有效?变化器生成的每个词元都会成为下一个词元的上下文――没有C.T.,模型必须把全部推理压缩到一次前向传播的隐藏状态中――有C.T.,模型把中间计算外化为词元,每个推理词元都会扩大有效计算深度――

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

**关于推理模型（Reasoning models）。**开放AI的 o 系列 (o3、o4 迷你) 和DeepSeek-R1等模型将在输出答案前面运行内部思维链.

有两种形式:

**零样本 CoT（Zero-shot CoT）**让我们逐步思考,无需示例――可吉马等 (在提示词末尾添加让我们逐步思考,无需示例――可吉马等) 表明,仅仅这个句子就能提高算术、常识和符号推理任务的准确率――

**少样本 CoT（Few-shot CoT）**提供包含推理步骤的示例. 它比零样本更有效,因为模型可以看到你期望的精确推理形式.

**CoT 反而有害的场景**简单事实回忆: 法国首都是什么?) 单步分类,速度比准确率更重要任务.

### 自一致性:多次采样,一次投票(自一致性: 样本多次投票一次)

等(2023)提出自一致性(自一致性) ⋅核心洞见是:单条 CoT 路径可能包含推理错误,但如果采样N 条独立推理路径(使用温度 > 0),再对最终答案进行多数投票,错误就会相互抵消──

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

在最初的PaLM 540B实验中,N=40的自一致性使 GSM8K准确率从56.5% (单次COT) 提高到74.4%. 在GPT-5上升较小,97%至98%),因为基础准确率已经接近和.该技术最适合的基础COT准确率为60-85%的模型:此时单路误常见,但并非系统性错误.对于推理模型,已经包含了内置内部采样.

代价是:N 个样本意味着N 倍API 成本和延迟――实践中,N=5 就能获得大部分收益――N=3 是进行有意义的投票的最低数量――对大多数任务,N > 10 时收益递减――

### 想维树:分支探索

等 (2023) 提出了思维树 (思维树) 思考树 (Tree of Thought) 推理路径前进,而探索多个分支,先评估最有希望,再继续.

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

只有三个组成部分:

1. **思路生成（Thought generation）**产生多个候选人 下一步
2. **状态评估（State evaluation）**:为每位候选人评分:
3. **搜索算法（Search algorithm）**树上进行广度优先搜索 (BFS) 或深度优先搜索 (DFS),剪去低分分支

在24点游戏中,使用算术运算组合4个数得到 24) 中,使用标准提示的GPT-4 能解决7.3%的问题.

树中的每个节点都需要一次调用. 树的分支因子为3个,深度为3个,最需要39次调用.

### 反应:思考与行动

等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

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

在知识密集型任务上,ReAct 优于纯CT,因为它可以让推理基于真实数据.在HotpotQA (多跳问答,多跳问答) 上,GPT-4 配合ReAct 达到35.1%的精确匹配率,而单独CT为29.4%.真正的优势在于观察结果可以纠正推理错误:模型可以在执行过程中更新计划.

反应是现代AI智能体的基础.每个智能体的框架. 长链,机器人,自动生成都实现了某种思考,行动,观察的循环.

### 结构化提示:XML标签、分隔符与标题(结构化提示:XML标签,界限符,标题)

提示词变复杂时,结构可以防止模型混各部分.

**XML 标签（XML tags）**(在Claude 上效果最佳,在其他模型上也可靠):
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

**Markdown 标题（Markdown headers）**其他类型:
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

**分隔符（Delimiters）**简单但有效的:
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(即时链接:序列分解)

有些任务太复杂,单个提示词无法胜任.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词输出.提示词输出.提示词输出.提示词输入.提示词输入.提示词输入.提示词串联.提示词串联.提示词串联.提示词串联.提示词串联.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词输入.提示词的输入.提示.提示词的链链接.提示.提示.提示.提示词的链接.提示.提示.提示.提示.提示.提示.提示.提示.提示.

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

串联优于单一提示词有三个原因:

1. **每一步更简单**模型只处理一个明确的任务,不必同时兼顾所有事情
2. **中间输出可检查**通过测试和纠正的步骤
3. **不同步骤可用不同模型**借助便宜模型抽取,借助昂贵模型推

### 性能比较 性能比较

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

选择何种技术取决于三个因素:准确率要求,延迟预算和承受成本能力――对于大多数生产系统,少样本的CT加上3种样本自一致性后备机制,可覆盖90%的使用场景――

```figure
few-shot-curve
```

## 动手实现(建立它)

我们将构建数学问题求解器,将少量提示,思考链推理和自一致性投票组合组合,再为难题加入思维树.

完整实现`code/advanced_prompting.py`△以下是关键组件──

### 第1步:少样本示例库(第一步:少拍示例店)

第一个组件管理少样本示例,并为给定问题选择最相关的示例.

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

每个示例都有三个部分:问题"",推理链和最终答案"",推理链使普通少样本示例变成CT少样本示例"",

### 第2步:思维链提示词构建器(步骤2:思想链提示构建器)

提示词构建器把系统消息、带推理链的少量样本示例和目标问题组装成一个提示词──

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

格式约束 答案是[数字],即答案是[数字]) 非常关键──没有它,自一致性就无法抽取并比较不同样本的答案──

### 第3步:自一致性投票 (第三步:自一致性投票)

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

设定温度为0.7 很重要. 在温度为0.0 时,所有的样本都会相同,失去相同的意义.

### 第4步:思维树求解器 (第4步:思想树解决器)

对于线性推理失败的问题,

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

评估器本身也是一个LLM调用. 你问模型:按0.0到1.0评分,这个推理路径有多少希望解决问题?

### 第五步:完整流水线(第五步:全管道)

流水线通过升级策略 (升级策略) 组合所有技术――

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

升级逻辑如下:先尝试成本较低的单条思维链 (CoT) ‧单条确定性路径没有投票占比,因此通过答案一致性检查其质量:温度为0 时得到的答案必须与多条采样路径的多数答案相同.如果两者不一致,或自一致性信任率低于0.8 ((5次采样中不足4次答案一致),则升级到思维树 (ToT) ‧这样可以平衡成本与准确率:大多数问题以低成本解决,难以获得更多计算资源.

## 实际应用 (使用它)

### 模板驱动的少样本提示词(模板驱动的少拍提示)

长链内置提示词模板和输出解析支持,能简化少样本与CoT模式:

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

长链还提供`ExampleSelector`类,用于语义相似度选择示例:

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(编译提示)

您不需要手工设计 提示词,只需要定义签名(签名),让 DSPy 优化提示词:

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

鱼类的`ChainOfThought`自动添加推理轨迹,`dspy.majority`实现自一致性:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### 对比:从零实现与框架 (比较:从零实现与框架)

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(发送它)

本课产 出两份交付物品

**1. 推理链提示词（Reasoning Chain Prompt）**(`outputs/prompt-reasoning-chain.md`):可用于生产的小样本 提示词模板,支持自一致性.

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(`outputs/skill-cot-patterns.md`):根据任务类型,准确率要求和成本约束选择合适推理技术的决策框架.

## 练习(练习)

1. **测量差距**取10道GSM8K题目,分别用零样本、少样本、零样本 CoT 和少样本 CoT 求解,记录各自的准确率――在你的模型上,哪种技术升级最大?

2. **示例选择实验**测量准确率差异:对相同的10个方法,比较随机选择示例与手工选择相似的示例效果,什么时候示例质量比数量更重要?

3. **自一致性成本曲线**在20道GSM8K题目上,以N=1、3、5、7、10 运行自一致性──绘制准确率与成本的关系图──你的模型的曲线拐点在哪里?

4. **构建 ReAct 循环**模型生成数学表达式时,使用Python的`eval()`在沙箱中执行,再反结果──测量以工具结果为基础推断是否优于纯的CoT──

5. **将 ToT 用于创意任务**创意写作任务:写一个既有趣又悲伤的6个词故事.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读(进一步阅读)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903)如何等,2022──Google Brain最初的CoT论文──阅读第2-3节了解核心结果──
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171)面表 1 包含所需的全部数据.
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601)现在,我们在游戏中看到的东西.
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629)现代人工智能体的基础.
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916)虽然方法很简单,但效果却是人意的.
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714)现在,我们已经开始了,我们已经开始了.
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning)提供商指导,介绍思维链何时成为按词元计费的内部推理模式,而不是提示词层技巧.
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050)通过推介后仅结果奖励后的推理监督信号.
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314)系统研究CT 长度、自一致性采样和蒙特卡洛树搜索 (MCTS);当准确率比延迟更重要时,这是逐步思考的进一步发展.
