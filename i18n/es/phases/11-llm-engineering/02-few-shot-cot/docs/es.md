# 少样本、思维链与思维树 (Few-Shot, Chain-of-Thought, Tree-of-Thought)

> 告诉模型做什么, es escribir un consejo; mostrarle cómo pensar, es diseño de ingeniería. En el mismo modelo, la misma tarea, en los mismos datos, la tasa de precisión es de 78% a 91% de diferencia, no proviene de un mejor modelo, sino de una mejor estrategia de razonamiento.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 选择并格式化示范样例,实现少样本提示(Poco tiro de la solicitud), lo posible para mejorar la precisión de tareas
- 运用思维链(Chain-of-Thought,CoT) Sugerencia, mejora de los problemas de aplicación matemática etc. Precisión de los problemas de varios pasos
- 构建思维树(Tree-of-Thought)提示词,探索多条推理路径并选择最佳路径
- En el estándar de base de pruebas (BENCHMARK) se mide 0 muestras, menos muestras y la tasa de precisión de la CoT aumenta

## 问题(El problema)

Tu construiste una aplicación de asesoramiento matemático. Proponentes. Escribió:  Respuesta a esta pregunta.  En el estándar de matemáticas de la escuela primaria GSM8K, la precisión de GPT-5 alcanzó el 94%.

Además de cinco palabras en inglés, pensemos paso a paso, la tasa de precisión se eleva hasta el 91% y se puede alcanzar el 95%. El modelo es el mismo, la temperatura es la misma, la API es la misma.

Esto no es una casualidad, sino un modo de trabajo de la raciocinio. La humanidad no puede resolver el problema de varios pasos con un solo pensamiento, transformador también. Cuando se obliga a un modelo a generar palabras intermedias (token), estos términos se convierten en las siguientes palabras. Cada paso de la raciocinio proporciona un paso a seguir. El modelo es realmente un paso para calcular la respuesta.

Pero el pensamiento paso a paso es sólo un punto de partida. Si se adoptan cinco rutas de la racionalización, se vuelve a votar con mayoría. Si se permite que el modelo explore un árbol de posibilidades, evalúe las ramas y las ramas. Si se realiza una rotación de la racionalización y el uso de herramientas.

## 概念(El concepto)

### 零样本与少样本: ejemplos何时胜过指令(Cero disparos vs Pocos disparos: Cuando los ejemplos superan las instrucciones)

零样本提示 (Zero-shot prompting) sólo da tareas al modelo, no proporciona otro contenido.

Para las tareas simples como las categorías de emoción, la diferencia de rendimiento entre el 0 y el 0 muestra y el 0 muestra se encuentra en un 2% en el interior de las tareas complejas como el cálculo de múltiples pasos y la hipótesis de símbolos, la tasa de precisión de la muestra se ha incrementado entre un 10 y un 25% en el caso de las tareas complejas como el cálculo de múltiples pasos y la hipótesis de símbolos.

Tu puedes mostrar directamente el formato de salida, no sólo describir; el proceso de cálculo de la demostración directa, no sólo explicar.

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

**少样本占优的场景：**Los términos específicos en el ámbito de las tareas de forma sensible, de las categorías, de la extracción estructural, así como de cualquier tarea que requiera un modelo que se ajuste a un modelo específico.

**零样本占优的场景：** simple fact problem  ejemplos limitan las tareas creativas, así como encontrar buenos ejemplos de tareas más difíciles que escribir buenas instrucciones

### Ejemplo de selección: Similar Beats Random)

En las tareas de clasificación, la selección con el objetivo de entrada es similar a la muestra, el efecto de la selección de la elección es superior en 5-15% (¡Liu etc., 2022)

1. **语义相似度（Semantic similarity）**:选择嵌入空间 (espacio de embedimiento)
2. **标签多样性（Label diversity）**: ejemplos deben cubrir todas las categorías de salida
3. **难度匹配（Difficulty matching）**: Complejidad del problema de la compatibilidad

El número de ejemplos de tareas múltiples es de 3-5 ⋅ menos de 3, el modelo no tiene un modelo de elevación de señales suficiente; más de 5, los beneficios comienzan a disminuir, también se perderán en la ventana de abajo.

### Pensamiento: Dar modelos papel de raspado)

Pensamiento es simple: no sólo requiere que el modelo dé la respuesta, sino que primero requiere que muestre los pasos de la idea.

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

Desde el mecanismo, ¿por qué es esto efectivo?El transformador produce cada palabra en la siguiente palabra en la siguiente. Sin CoT, el modelo debe comprimir toda la lógica hasta una vez hacia adelante y se transmite hacia adelante.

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

**关于推理模型（Reasoning models）。**Los modelos de OpenAI (o series o series o o o 4-mini) y DeepSeek-R1 etc., se ejecutarán en la salida de la respuesta antes de que se ejecute la cadena de pensamiento interna.

La CTP tiene dos formas:

**零样本 CoT（Zero-shot CoT）**En el último punto, el texto de la frase "Pensar por el paso" (en inglés: Let us think step by step) muestra que sólo esta frase puede mejorar la precisión de las tareas de cálculo, conocimiento y cálculo de símbolos.

**少样本 CoT（Few-shot CoT）**El modelo puede ver el formato de la racionalización exacto de sus expectativas.

**CoT 反而有害的场景**La velocidad es más importante que la precisión. La CoT aumenta la venta de 50-200 palabras de la formulación de una consulta. Para las tareas de alta densidad y baja complejidad, esto es un desperdicio de costes.

### 自一致性:多次采样,一次投票(Self-Consistencia: Muchas muestras, vota una vez)

Wang 等(2023) propuso la autoconsistencia (自一致性) ⋅核心洞见是:单条 CoT 路径可能包含推理错误, pero si la temperatura de uso > 0), volver a votar en mayoría contra la respuesta final, el error se va a mutuamente抵消──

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

En el experimento inicial de PaLM 540B, la autoconcordancia de N=40 hizo que la tasa de precisión de GSM8K aumentara del 56,5% (la única vez que se realizó un COT) al 74,4% (la primera vez que se realizó un COT de N=40), en el GPT-5 se elevó de un menor nivel (el 97% al 98%), ya que la tasa de precisión básica se acercaba a la base (la mejor adaptación a la base de la tecnología) y la tasa de precisión de COT era del 60-85% (la mayoría de las veces se cometen errores de un solo camino, pero no errores sistémicos).

代价是:N 个样本意味着N 倍 API 成本和延迟――en la práctica,N=5 就能获得大部分收益――N=3 es realizar el mínimo número de votos significativos――对大多数任务,N > 10 时收益递减――

### Pensamiento: Exploración ramificada)

Yao 等(2023) propuso un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, un árbol de pensamiento, etc.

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

Tiene tres componentes:

1. **思路生成（Thought generation）**: generar muchos candidatos siguiente paso
2. **状态评估（State evaluation）**Para cada candidato (¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡
3. **搜索算法（Search algorithm）**Para el árbol realizar búsqueda de mayor amplitud (BFS) o búsqueda de mayor profundidad (DFS), cortar a menor porcentaje

En el juego de 24, con un conjunto de 4 números obtenidos en 24, el GPT-4 puede resolver el 7,3% de los problemas.

Cada uno de los tramos requiere una vez de LLM 调用. Los tramos de 3 深度  3                                                                                                                                                                                                                                                 

### Reacción: pensar y actuar

Yao 等(2022)把推理轨迹(Rasoning traces) con行动相结合──模型交替进行思考(生成推理) y行动(调用工具、搜索、计算)。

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

En las tareas de tipo de conocimiento intenso, ReAct  es superior a la pura CoT, ya que permite que la racionalización se base en datos reales. En HotpotQA, GPT-4                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

ReAct es la base de la IA moderna 智能体 (agente) ⋅ cada marco de inteligencia (arquivos) ⋅ LongChain、CrewAI、 AutoGen) ⋅ todos han realizado algún tipo de pensamiento 行动 观察 (pensamiento-acción-observación) ⋅ ciclo.

### 结构化提示:XML 标签、分隔符与标题(Prompting estructurado: etiquetas XML, delimitadores, encabezados)

Cuando la estructura es compleja, se puede evitar que el modelo se mezcle en diferentes partes.

**XML 标签（XML tags）**(en Claude 上效果最佳, en otros modelos también fiable):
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

**Markdown 标题（Markdown headers）**(general):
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

**分隔符（Delimiters）**(simplemente pero válido):
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(Prompt Chaining: Sequencia de la descomposición)

Algunas tareas son demasiado complejas, un solo consejo es imposible de superar.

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

串联优于单一提示词 tiene tres razones:

1. **每一步更简单**El modelo sólo se ocupa de una tarea definida, no necesariamente de todo.
2. **中间输出可检查**: puede ser verificado y rectificado en los pasos
3. **不同步骤可用不同模型**: con un modelo barato, con un modelo caro

### performance comparation Comparación de rendimiento)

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

选择何种技术取决于三个因素: precision rate requirement, delay budget and cost-absorbing capacity,                                                                                                                                                                                                                                                  

```figure
few-shot-curve
```

## 动手实现(Construirlo)

Construiremos un sistema de búsqueda de soluciones de problemas matemáticos, crearemos un pequeño ejemplar de sugerencias, ideas y ideas de la línea de votación de la coincidencia, y volveremos a crear un sistema de reflexión.

完整实现位于 `code/advanced_prompting.py`△: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △: △:  △: △:        △:                                                                                                                                                                                                          

### 第 1 步:少样本示例库(Etap 1: Muchos tiros de ejemplo tienda)

Primero, el componente de gestión de ejemplos de pocos ejemplos, y el ejemplos más relacionados para determinar los problemas.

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

Cada ejemplo tiene tres partes: problema, cadena de sugerencias y respuesta final. La cadena de sugerencias hace que el ejemplo de muestra común sea un ejemplo de muestra menor.

### Paso 2: Creador de Promptos de Cadena de Pensamiento)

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

格式约束(La respuesta es [número],即答案是[数字]) muy importante── sin ella, la coherencia es imposible de extraer y comparar diferentes ejemplos de respuesta──

### Sector de la política de la Unión Europea (UE)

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

温度设为0.7 很重要――在温度0.0 时,全部N个样本都会相同,失去采样意义――你需要足够随机性来产生不同的推理路径,但又不能高到使模型胡言乱语――

### Paso 4: Árbol de pensamiento solvente)

Para el problema del fracaso de la racionalización lineal, explorar diferentes métodos, evaluar en qué dirección hay más esperanza.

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

### Paso 5: Pipeline completa)

流水线通过升级策略 (Estrategia de escalada) 组合所有技术──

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

升级逻辑如下:先尝试成本较低单条思维链(CoT)                                                                                                                                                                                                                                                    

## 实际应用(Use It)

### 模板驱动的少样本提示词(Promptos de pocos disparos impulsados por modelos)

LangChain IntroInputPromet WordModel y OutputResolve Support, puede simplificar menos muestras con el modelo de CoT:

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

La cadena de lang también ofrece`ExampleSelector`类, para usar en ejemplos de selección de la similaridad de palabras:

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(Compilados Prompts)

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

DSPy de `ChainOfThought`Automatía de la aplicación de la ley`dspy.majority`实现自一致性:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### Por lo tanto, el objetivo de la evaluación es mejorar la calidad de la información y el rendimiento de la información.

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(Envío)

本课产 出两份交付物品 (artífactos)

**1. 推理链提示词（Reasoning Chain Prompt）**(El artículo`outputs/prompt-reasoning-chain.md`): Muchos ejemplos de producción disponibles CoT 提示词模板, support自一致性──填写你的示例和问题领域即可──

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(El artículo`outputs/skill-cot-patterns.md`): En función del tipo de tarea, el marco de decisión de la técnica de evaluación se puede elegir según los requisitos de precisión y de costes.

## 练习(Ejercicios)

1. **测量差距**: Tome 10 formas GSM8K 题目,分别用零样本、少样本、零样本 CoT 和少样本 CoT 求解, registre su tasa de precisión.

2. **示例选择实验**Para el mismo 10 temas, comparar ejemplos de selección aleatoria con ejemplos de selección manual, ¿cuándo es más importante la calidad de ejemplos que la cantidad?

3. **自一致性成本曲线**En el tema GSM8K, en 20 formas, con N=1、3、5、7、10 运行自一致性──绘制准确率与成本──总词元数) de la relación de la curva de tu modelo. ¿Dónde está el punto de inflexión?

4. **构建 ReAct 循环**Para hacer esto, se debe utilizar Python para generar una expresión matemática.`eval()`En la caja de arena, se ejecuta el resultado de la medición en función de la hipótesis de si la medición es superior a la pura cotación.

5. **将 ToT 用于创意任务**¿Escribe una historia de 6 palabras que es tan interesante y triste? ¿Utiliza el LLM como un evaluador? ¿Se puede explorar si se produce una mejor producción de ideas que una sola generación?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读(Lea más)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903)En el artículo de la revista Google Brain se publica el artículo "C.O.T.
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171)La información que se necesita para el trabajo de la empresa es:
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601):Ya espera, 2023.
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): Yao 等,2022──现代 AI 智能体的基础──第 3 节解释思考行动观察循环──
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916)En el año 2022 se propuso un estudio que nos permitirá reflexionar progresivamente sobre el tema.
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714):Khattab 等,2023──将提示视为编译问题──希望超越手工提示词工程时可读──
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning)El modelo de la información de los proveedores es el modelo de información de los proveedores, y no el método de la información de los proveedores.
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050)El modelo de recompensas de procesos, PRM, se presenta después de los resultados de la recompensas.
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314)El sistema de investigación de la CTT 长度、自一致性采样和蒙特卡洛树搜索 (MCTS); cuando la precisión es más importante que la demora, es un desarrollo posterior del pensamiento paso a paso.
