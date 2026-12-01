# 上下文工程:窗口、预算、记忆与检索(Engenharia de contexto: Windows, Orçamentos, Memória e Recuperação)

> 提示词工程只是子集,上下文工程(Context Engineering)才是全局──提示词是你输入的字符串,上下文则是进入模型窗口的全部内容:系统指令、检索文档、工具定义、对话历史、少样本示例和提示词本身──2026 优秀 AI 工程师也是上下文工程师──他们决定放进什么、排除什么,以及如何排序──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-02 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 11 · 15(提示词缓存,Prompt Caching):缓存友好布局是上下文工程的扩展──阶段 5 · 28(长上下文评估,Long-Context Evaluation)讲解如何使用NIAH/RULER 测量中间信息丢失──

## Objectivos de aprendizagem)

- 計算上下文窗口各组件的词元预算(Budget de tokens): sistema提示词、工具、历史、检索文档和生成余量
- 实现上下文窗口管理策略: dialog histórico截截止、摘要和滑动窗口(Fundação deslizante)
- Para a configuração de prioridades e sequências de componentes, o modelo deve estar o mais atento possível às informações mais relevantes.
- Construir baseado em tipo de consulta e disponível janela espaço movimento distribuição palavra-contos de

## 问题(O problema)

Claude Opus 4.7 tem 200K 词元窗口(测试版 1M), GPT-5 tem 400K, Gemini 3 Pro tem 2M, Llama 4 宣称 10M──在把它们填满之前,这些数字听起来很大──

Abaixo está uma verdadeira descrição do assistente de programação: sistema提示词 500 词元; 50 个工具的定义 8,000 词元;检索文档 4,000 词元;对话历史(10 轮) 6,000 词元;当前用户查询 200 词元;生成预算(最大输出) 4,000 词元── 22,700 词元,占据 128K 窗口的18%──

Mas atenção) custo não acompanha o crescimento linear do modelo.$O(n^2)$Embora a maioria dos modelos de produção utilize alta eficiência de atenção variável (), mais importante é que a taxa de precisão de pesquisa vai diminuir. A agulha em um Haystack mostrou que o modelo é difícil de encontrar.

实践结论是:有200K可用词元,不意味着使用满满200K就有效──精心选的10K词元上下文,往往胜过直接堆入的100K 上下文──上下文工程研究如何最大化窗口内的信噪比(Signal-to-noise ratio)──

Cada palavra da janela, ocupou uma posição de informação mais relevante. Cada ferramenta não tem relação com a definição de cada ciclo de conversa. Cada bloco não pode responder a um questionário.

## 概念(O conceito)

### 上下文窗口是稀缺资源 (a janela de contexto é um recurso escasso)

Para usar a janela de baixo, é necessário escolher o seu conteúdo.

```mermaid
graph TD
    subgraph Window["上下文窗口（128K 词元）"]
        direction TB
        S["系统提示词\n约 500 词元"] --> T["工具定义\n约 2K-8K 词元"]
        T --> R["检索上下文\n约 2K-10K 词元"]
        R --> H["对话历史\n约 2K-20K 词元"]
        H --> F["少样本示例\n约 1K-3K 词元"]
        F --> Q["用户查询\n约 100-500 词元"]
        Q --> G["生成预算\n约 2K-8K 词元"]
    end

    style S fill:#1a1a2e,stroke:#e94560,color:#fff
    style T fill:#1a1a2e,stroke:#0f3460,color:#fff
    style R fill:#1a1a2e,stroke:#ffa500,color:#fff
    style H fill:#1a1a2e,stroke:#51cf66,color:#fff
    style F fill:#1a1a2e,stroke:#9b59b6,color:#fff
    style Q fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#0f3460,color:#fff
```

Diferentes componentes competência espaço. Adicionar mais ferramentas significa deixar menos espaço para a história do diálogo. Adicionar mais pesquisas significa menos espaço para exemplos de amostras.

### - Não, não, não.

É a mais importante descoberta prática do engenharia de texto superior. O modelo se concentra mais no início e no fim do texto inferior.

Liu 等(2023) realizou um teste de sistema. Eles colocaram um documento relevante em 20 posições diferentes entre os documentos.

Isso afeta diretamente o design do projeto:

- Colocar as informações mais importantes em primeiro lugar (sistema de instruções, comando)
- Colocar as perguntas atuais e as mais relacionadas em seguida em última instância (por causa da diferença de proximidade)
- A região de baixa prioridade é a região de baixa prioridade.
- 必須在中部放入信息时,在末尾重复关键点

```mermaid
graph LR
    subgraph Attention["上下文中的注意力分布（Attention Distribution Across Context）"]
        direction LR
        P1["位置 0-20%\n高注意力\n（系统提示词）"]
        P2["位置 20-40%\n中等"]
        P3["位置 40-70%\n低注意力\n（中间信息丢失）"]
        P4["位置 70-90%\n中等"]
        P5["位置 90-100%\n高注意力\n（当前查询）"]
    end

    style P1 fill:#51cf66,color:#000
    style P2 fill:#ffa500,color:#000
    style P3 fill:#ff6b6b,color:#fff
    style P4 fill:#ffa500,color:#000
    style P5 fill:#51cf66,color:#000
```

### 上下文组件(Componentes de contexto)

**系统提示词（System prompt）**O código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código

**工具定义（Tool definitions）**Cada ferramenta aumenta 50-200 palavras (nome, descrição, parametros) ⋅ 50 ferramentas (dois mil e cinco mil palavras), ocupa 7500 palavras (dois mil e cinco mil palavras) antes do início da conversa.

**检索上下文（Retrieved context）**O que é que é um "exame" é um "exame" que é feito por um usuário de um sistema de dados.

**对话历史（Conversation history）**A resposta de cada usuário e assistente foi:

**少样本示例（Few-shot examples）**Exemplos de dois ou três exemplos de melhoria da qualidade da saída, muitas vezes superiores a mil palavras, mas também ocupam espaço.

**生成预算（Generation budget）**Para o modelo responder a palavras pré-reservadas, o modelo não responde a espaço.

### 上下文 compressão estratégias (contexto compressão estratégias)

**历史摘要（History summarization）**O que é um diálogo de 10 linhas de conversação de 2.000 palavras?

**相关性过滤（Relevance filtering）**De acordo com a pesquisa atual, por pesquisa, o conteúdo é inferior ao valor do documento. Se o conteúdo é de 10 blocos, mas apenas 3 blocos são relevantes, é de 7 blocos.

**工具裁剪（Tool pruning）**O código não precisa de ferramentas, o problema de dia não precisa de ferramentas de sistema de documentos.

**递归摘要（Recursive summarization）**O artigo de 50 páginas pode ser modificado para capturar 500 palavras de resumos de pontos-chave.

### 记忆系统(Sistemas de memória)

上下文工程跨越三时间尺度──

**短期记忆（Short-term memory）**A partir de hoje, o programa é desenvolvido em todo o mundo.

**长期记忆（Long-term memory）**O código de Claude será guardado em um arquivo CLAUDE.md, o ChatGPT será guardado em uma função de memória.

**情景记忆（Episodic memory）**O que é um problema de identificação? O que é um problema de identificação?

```mermaid
graph TD
    subgraph Memory["记忆架构（Memory Architecture）"]
        direction TB
        STM["短期记忆（Short-term Memory）\n（当前对话）\n直接放入上下文窗口"]
        LTM["长期记忆（Long-term Memory）\n（事实、偏好）\n数据库 -> 会话开始时检索"]
        EM["情景记忆（Episodic Memory）\n（历史交互）\n嵌入 -> 按相似度检索"]
    end

    Q["当前查询"] --> STM
    Q --> LTM
    Q --> EM

    STM --> CW["上下文窗口"]
    LTM --> CW
    EM --> CW

    style STM fill:#1a1a2e,stroke:#51cf66,color:#fff
    style LTM fill:#1a1a2e,stroke:#0f3460,color:#fff
    style EM fill:#1a1a2e,stroke:#e94560,color:#fff
    style CW fill:#1a1a2e,stroke:#ffa500,color:#fff
```

### 动态上下文组装(Ansembleia de Contexto Dinâmico)

关键洞见是: diferentes consultas necessitam diferentes 上下文;;静态系统提示词 + 静态工具 + 静态历史会造成浪费;;

1. Categoria de inquérito
2. 选择相关工具(不是全部工具)
3. 检索相关文档( não é um conjunto fixo)
4. 包含相关历史轮次(不是全部历史)
5. Adicionar exemplos de tipos de tarefas de correspondência
6. 按重要性排序全部内容:关键的在最前,重要的在最后,可选的在中间

Esta é a diferença entre uma boa aplicação da IA e uma aplicação superior.

```figure
lost-in-the-middle
```

## 动手实现(Construir)

### 第 1 步:词元计数器(Passo 1: Contador de tokens)

无法测量就无法制定预算――构建简单词元计计器 (construir simples palavras-chave calculador)

```python
import json
import numpy as np
from collections import OrderedDict

def count_tokens(text):
    if not text:
        return 0
    return int(len(text.split()) * 1.3)

def count_tokens_json(obj):
    return count_tokens(json.dumps(obj))
```

### 第 2 步:上下文预算管理器(Étapes 2: Gestor de orçamento contextual)

É um abstracto central. O gerenciador de orçamento acompanha o número de palavras usadas em cada componente, e obriga a executar o limite máximo.

```python
class ContextBudget:
    def __init__(self, max_tokens=128000, generation_reserve=4000):
        self.max_tokens = max_tokens
        self.generation_reserve = generation_reserve
        self.available = max_tokens - generation_reserve
        self.allocations = OrderedDict()

    def allocate(self, component, content, max_tokens=None):
        tokens = count_tokens(content)
        if max_tokens and tokens > max_tokens:
            words = content.split()
            target_words = int(max_tokens / 1.3)
            content = " ".join(words[:target_words])
            tokens = count_tokens(content)

        used = sum(self.allocations.values())
        if used + tokens > self.available:
            allowed = self.available - used
            if allowed <= 0:
                return None, 0
            words = content.split()
            target_words = int(allowed / 1.3)
            content = " ".join(words[:target_words])
            tokens = count_tokens(content)

        self.allocations[component] = tokens
        return content, tokens

    def remaining(self):
        used = sum(self.allocations.values())
        return self.available - used

    def utilization(self):
        used = sum(self.allocations.values())
        return used / self.max_tokens

    def report(self):
        total_used = sum(self.allocations.values())
        lines = []
        lines.append(f"Context Budget Report ({self.max_tokens:,} token window)")
        lines.append("-" * 50)
        for component, tokens in self.allocations.items():
            pct = tokens / self.max_tokens * 100
            bar = "#" * int(pct / 2)
            lines.append(f"  {component:<25} {tokens:>6} tokens ({pct:>5.1f}%) {bar}")
        lines.append("-" * 50)
        lines.append(f"  {'Used':<25} {total_used:>6} tokens ({total_used/self.max_tokens*100:.1f}%)")
        lines.append(f"  {'Generation reserve':<25} {self.generation_reserve:>6} tokens")
        lines.append(f"  {'Remaining':<25} {self.remaining():>6} tokens")
        return "\n".join(lines)
```

### 第 3 步:针对中间信息丢失的重排(Passo 3: Perdido no Reordem do Médio)

实现重排策略: as disposições mais importantes são colocadas no primeiro e último, e as mais não importantes no meio.

```python
def reorder_lost_in_middle(items, scores):
    paired = sorted(zip(scores, items), reverse=True)
    sorted_items = [item for _, item in paired]

    if len(sorted_items) <= 2:
        return sorted_items

    first_half = sorted_items[::2]
    second_half = sorted_items[1::2]
    second_half.reverse()

    return first_half + second_half

def score_relevance(query, documents):
    query_words = set(query.lower().split())
    scores = []
    for doc in documents:
        doc_words = set(doc.lower().split())
        if not query_words:
            scores.append(0.0)
            continue
        overlap = len(query_words & doc_words) / len(query_words)
        scores.append(round(overlap, 3))
    return scores
```

### 第 4 步:对话历史压缩器(Passo 4: Compressor História da conversação)

总结旧对话轮次,释放词元预算──

```python
class ConversationManager:
    def __init__(self, max_history_tokens=5000):
        self.turns = []
        self.summaries = []
        self.max_history_tokens = max_history_tokens

    def add_turn(self, role, content):
        self.turns.append({"role": role, "content": content})
        self._compress_if_needed()

    def _compress_if_needed(self):
        total = sum(count_tokens(t["content"]) for t in self.turns)
        if total <= self.max_history_tokens:
            return

        while total > self.max_history_tokens and len(self.turns) > 4:
            old_turns = self.turns[:2]
            summary = self._summarize_turns(old_turns)
            self.summaries.append(summary)
            self.turns = self.turns[2:]
            total = sum(count_tokens(t["content"]) for t in self.turns)

    def _summarize_turns(self, turns):
        parts = []
        for t in turns:
            content = t["content"]
            if len(content) > 100:
                content = content[:100] + "..."
            parts.append(f"{t['role']}: {content}")
        return "Previous: " + " | ".join(parts)

    def get_context(self):
        parts = []
        if self.summaries:
            parts.append("[Conversation Summary]")
            for s in self.summaries:
                parts.append(s)
        parts.append("[Recent Conversation]")
        for t in self.turns:
            parts.append(f"{t['role']}: {t['content']}")
        return "\n".join(parts)

    def token_count(self):
        return count_tokens(self.get_context())
```

### 第 5 步:动态工具选择器(Passo 5: Selector de ferramentas dinâmicas)

Apenas contém ferramentas relacionadas com inquéritos atuais.

```python
TOOL_REGISTRY = {
    "read_file": {
        "description": "Read contents of a file",
        "tokens": 120,
        "categories": ["code", "files"],
    },
    "write_file": {
        "description": "Write content to a file",
        "tokens": 150,
        "categories": ["code", "files"],
    },
    "search_code": {
        "description": "Search for patterns in codebase",
        "tokens": 130,
        "categories": ["code"],
    },
    "run_command": {
        "description": "Execute a shell command",
        "tokens": 140,
        "categories": ["code", "system"],
    },
    "create_calendar_event": {
        "description": "Create a new calendar event",
        "tokens": 180,
        "categories": ["calendar"],
    },
    "list_emails": {
        "description": "List recent emails",
        "tokens": 160,
        "categories": ["email"],
    },
    "send_email": {
        "description": "Send an email message",
        "tokens": 200,
        "categories": ["email"],
    },
    "web_search": {
        "description": "Search the web for information",
        "tokens": 140,
        "categories": ["research"],
    },
    "query_database": {
        "description": "Run a SQL query on the database",
        "tokens": 170,
        "categories": ["code", "data"],
    },
    "generate_chart": {
        "description": "Generate a chart from data",
        "tokens": 190,
        "categories": ["data", "visualization"],
    },
}

def classify_intent(query):
    query_lower = query.lower()

    intent_keywords = {
        "code": ["code", "function", "bug", "error", "file", "implement", "refactor", "debug", "test"],
        "calendar": ["meeting", "schedule", "calendar", "appointment", "event"],
        "email": ["email", "mail", "send", "inbox", "message"],
        "research": ["search", "find", "what is", "how does", "explain", "look up"],
        "data": ["data", "query", "database", "chart", "graph", "analytics", "sql"],
    }

    scores = {}
    for intent, keywords in intent_keywords.items():
        score = sum(1 for kw in keywords if kw in query_lower)
        if score > 0:
            scores[intent] = score

    if not scores:
        return ["code"]

    max_score = max(scores.values())
    return [intent for intent, score in scores.items() if score >= max_score * 0.5]

def select_tools(query, token_budget=2000):
    intents = classify_intent(query)
    relevant = {}
    total_tokens = 0

    for name, tool in TOOL_REGISTRY.items():
        if any(cat in intents for cat in tool["categories"]):
            if total_tokens + tool["tokens"] <= token_budget:
                relevant[name] = tool
                total_tokens += tool["tokens"]

    return relevant, total_tokens
```

### 第 6 步:完整上下文组装流水线(Passo 6: Pipeline de montagem de contexto completo)

连接所有组件──给定查询,动态组装最佳上下文──

```python
class ContextEngine:
    def __init__(self, max_tokens=128000, generation_reserve=4000):
        self.budget = ContextBudget(max_tokens, generation_reserve)
        self.conversation = ConversationManager(max_history_tokens=5000)
        self.system_prompt = (
            "You are a helpful AI assistant. You have access to tools for "
            "code editing, file management, web search, and data analysis. "
            "Use the appropriate tools for each task. Be concise and accurate."
        )
        self.knowledge_base = [
            "Python 3.12 introduced type parameter syntax for generic classes using bracket notation.",
            "The project uses PostgreSQL 16 with pgvector for embedding storage.",
            "Authentication is handled by Supabase Auth with JWT tokens.",
            "The frontend is built with Next.js 15 using the App Router.",
            "API rate limits are set to 100 requests per minute per user.",
            "The deployment pipeline uses GitHub Actions with Docker multi-stage builds.",
            "Test coverage must be above 80% for all new modules.",
            "The codebase follows the repository pattern for data access.",
        ]

    def assemble(self, query):
        self.budget = ContextBudget(self.budget.max_tokens, self.budget.generation_reserve)

        system_content, _ = self.budget.allocate("system_prompt", self.system_prompt, max_tokens=1000)

        tools, tool_tokens = select_tools(query, token_budget=2000)
        tool_text = json.dumps(list(tools.keys()))
        tool_content, _ = self.budget.allocate("tools", tool_text, max_tokens=2000)

        relevance = score_relevance(query, self.knowledge_base)
        threshold = 0.1
        relevant_docs = [
            doc for doc, score in zip(self.knowledge_base, relevance)
            if score >= threshold
        ]

        if relevant_docs:
            doc_scores = [s for s in relevance if s >= threshold]
            reordered = reorder_lost_in_middle(relevant_docs, doc_scores)
            doc_text = "\n".join(reordered)
            doc_content, _ = self.budget.allocate("retrieved_context", doc_text, max_tokens=3000)

        history_text = self.conversation.get_context()
        if history_text.strip():
            history_content, _ = self.budget.allocate("conversation_history", history_text, max_tokens=5000)

        query_content, _ = self.budget.allocate("user_query", query, max_tokens=500)

        return self.budget

    def chat(self, query):
        self.conversation.add_turn("user", query)
        budget = self.assemble(query)
        response = f"[Response to: {query[:50]}...]"
        self.conversation.add_turn("assistant", response)
        return budget


def run_demo():
    print("=" * 60)
    print("  Context Engineering Pipeline Demo")
    print("=" * 60)

    engine = ContextEngine(max_tokens=128000, generation_reserve=4000)

    print("\n--- Query 1: Code task ---")
    budget = engine.chat("Fix the bug in the authentication module where JWT tokens expire too early")
    print(budget.report())

    print("\n--- Query 2: Research task ---")
    budget = engine.chat("What is the best approach for implementing vector search in PostgreSQL?")
    print(budget.report())

    print("\n--- Query 3: After conversation history builds up ---")
    for i in range(8):
        engine.conversation.add_turn("user", f"Follow-up question number {i+1} about the implementation details of the system")
        engine.conversation.add_turn("assistant", f"Here is the response to follow-up {i+1} with technical details about the architecture")

    budget = engine.chat("Now implement the changes we discussed")
    print(budget.report())

    print("\n--- Tool Selection Examples ---")
    test_queries = [
        "Fix the bug in auth.py",
        "Schedule a meeting with the team for Tuesday",
        "Show me the database query performance stats",
        "Search for best practices on error handling",
    ]

    for q in test_queries:
        tools, tokens = select_tools(q)
        intents = classify_intent(q)
        print(f"\n  Query: {q}")
        print(f"  Intents: {intents}")
        print(f"  Tools: {list(tools.keys())} ({tokens} tokens)")

    print("\n--- Lost-in-the-Middle Reordering ---")
    docs = ["Doc A (most relevant)", "Doc B (somewhat relevant)", "Doc C (least relevant)",
            "Doc D (relevant)", "Doc E (moderately relevant)"]
    scores = [0.95, 0.60, 0.20, 0.80, 0.50]
    reordered = reorder_lost_in_middle(docs, scores)
    print(f"  Original order: {docs}")
    print(f"  Scores:         {scores}")
    print(f"  Reordered:      {reordered}")
    print(f"  (Most relevant at start and end, least relevant in middle)")
```

## 实际应用(Use It)

### 运行框架管理的上下文(Harmage-Managed Context)

Claude Code 分层管理上下文──系统提示词包含行为规则和工具定义──约6K词元)──打开文件时,其内容被注入上下文;搜索时,结果被加入;旧对话轮次被总结──CLAUDE.md 提供跨会话持久保存的长期记忆──

关键工程决策是:Claude Code não coloca todo o código em conjunto no texto seguinte, mas em conformidade com a procura de documentos relacionados.

### 动态上下文加载(Dynamic Context Loading)

Cursor para toda a biblioteca de códigos gerar índices de inserção. Depois de uma consulta de entrada, ele usa a semelhança de vector para pesquisar os blocos de códigos e documentos mais relevantes, apenas esses fragmentos entram na janela de texto abaixo.

模式是: embed todo o conteúdo, por requisito de pesquisa, apenas embed o conteúdo importante.

### 助手长期记忆 (Assistente de Memória de longo prazo)

ChatGPT irá manter as preferências e fatos dos usuários em memória de longo prazo. Quando cada conversa começa, busque memórias relacionadas e coloque em um sistema de palavras-chave.

### 作为上下文工程的RAG(RAG como Engenharia de Contexto)

检索增强生成(Retrieval-Augmented Generation,RAG) é formalizada 下文工程── não colocar conhecimento em seu modelo (→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-context-optimizer.md`Introdução Sistema de Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Introdução Intr

Também vai surgir.`outputs/skill-context-engineering.md`O quadro de decisão da linha de fluxo de água em conformidade com o tipo de tarefa, a dimensão e a atraso do orçamento no projeto de orçamento.

## 练习(Exercícios)

1. Para conteúdoBudget 类添加词元浪费检测器──marcar o uso de mais de 30% 预算组件,并针对组件类建议缩略 (→ "contextoBudget 类添加词元浪费检测器") ──marcar o uso de mais de 30% 预算组件,并针对组件类建议缩略 (→ "contextoBudget 类添加词元浪费检测器──marcar o uso de mais de 30% 预算组件,并针对组件类建议缩略策略──历史摘要"",工具剪剪、文档重排序) ──marcar o uso de mais de 30% 预算组件,并针对组件类建议缩略 (→ "context 类型预算 类编辑 文件剪辑 文件剪辑 文件重排序") ──marcar ──marcar ──marcar ──marcar 

2. Para fazer o seu teste, você deve ter um texto de texto em seu arquivo.

3. 构建上下文回放 (Context Replay) 工具──给定对话记录,通过 ContextEngine 回放, demonstrar como a distribuição orçamental varia gradualmente── desenhar a utilização de cada componente de palavras em curva de tempo, encontrar a começar a comprimir sobre a seguinte rotada──

4.  implementar selecionadores de ferramentas baseados em prioridades. Não apenas é feito um selecionador de ferramentas, mas também um número de relações entre cada ferramenta e a consulta atual.

5. 构建多策略上下文压缩机. 实现三种压缩策略. 构建多策略上下文压缩机. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 构建多策略上下文压缩机. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 构建多策略上下文压缩机. 构建多策略上多策略. 构建多策略上下文压缩机. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略. 实现三种压缩策略.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 上下文窗口（Context window） | “模型能读多少” | 模型单次前向传播处理的最大词元数（输入 + 输出）；GPT-5 为 400K，Claude Opus 4.7 为 200K（测试版 1M），Gemini 3 Pro 为 2M |
| 上下文工程（Context engineering） | “高级提示词工程” | 决定上下文窗口放什么、按什么顺序和优先级放置的学科，涵盖检索、压缩、工具选择和记忆管理 |
| 中间信息丢失（Lost-in-the-middle） | “模型忘记中间的内容” | 实证发现：LLM 更关注上下文开头和结尾，中部信息的准确率下降 10-20% |
| 词元预算（Token budget） | “还剩多少词元” | 在组件（系统提示词、工具、历史、检索、生成）间明确分配窗口容量，并设置组件上限 |
| 动态上下文（Dynamic context） | “即时加载内容” | 根据意图分类、相关工具选择和检索结果，为每个查询以不同方式组装上下文窗口 |
| 历史摘要（History summarization） | “压缩对话” | 用简洁摘要替换旧对话原文，在保留关键信息的同时减少词元成本 |
| 工具裁剪（Tool pruning） | “只放相关工具” | 分类查询意图，仅包含匹配的工具定义，降低 60-80% 工具词元成本 |
| 长期记忆（Long-term memory） | “跨会话记住” | 存入数据库、在会话开始时检索的事实和偏好，如 CLAUDE.md、ChatGPT Memory 及类似系统 |
| 情景记忆（Episodic memory） | “记住特定历史事件” | 将历史交互存为嵌入，在当前查询与过去对话相似时检索 |
| 生成预算（Generation budget） | “留给答案的空间” | 为模型输出预留的词元；上下文占满窗口后，模型就没有回答空间 |

## 延伸阅读(Ler mais)

- [Liu 等，2023：《迷失在中间：语言模型如何使用长上下文》（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172)Relativamente ao estudo da autoridade da dependência da atenção, mostrando que o modelo é difícil de processar informações no contexto.
- [Anthropic 上下文检索博文（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval): Antropic  como realizar blocos de pesquisa de inteligência, o fracasso de pesquisa será reduzido 49%
- [Simon Willison 的《上下文工程》（Context Engineering）](https://simonwillison.net/2025/Jun/27/context-engineering/)A sua nomeação e sua distinção entre o termo "inglês" e "inglês" são:
- [LangChain 的 RAG 文档（Documentation on RAG）](https://python.langchain.com/docs/tutorials/rag/): vai fazer o processo de produção de pesquisa como uma prática de implementação do modelo de engenharia
- [Greg Kamradt 的大海捞针测试（Needle in a Haystack test）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack): revela todos os modelos principais existem em posição dependente de pesquisa falha base
- [Pope 等：《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102)Como mudar o orçamento de cálculo?
- [Agrawal 等：《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369)A teoria da teoria é que o tempo de produção é muito mais longo do que o tempo de produção.
- [Ainslie 等：《GQA：从多头检查点训练广义多查询 Transformer 模型》（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints，EMNLP 2023）](https://arxiv.org/abs/2305.13245)O processo de produção de KV de um módulo de código-fonte é reduzido em 8 vezes em caso de perda de qualidade.
