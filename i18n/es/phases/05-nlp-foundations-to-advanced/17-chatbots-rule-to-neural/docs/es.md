# 聊天机器人: de regla hasta la red de los nervios,再到 LLM 智能体(Chatbots  Reglas basadas en Neural a agentes de LLM)

> ELIZA Usados modelos de correspondencia. Respuesta. Diálogo.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(El problema)

El usuario dice:我想改变签航班──系统必须弄清用户想做什么、缺少哪些信息、如何获取信息,以及如何完成操作──接着用户说:等等等,如果我改成取消呢?系统必须记住上下文、切换任务,并保留状态──

Para el sistema de aprendizaje automático, el diálogo es difícil. La entrada es abierta, la salida debe mantenerse conectada en varias ramas, el sistema también puede necesitar tomar medidas en el mundo real, por ejemplo, cambiar de vuelo o pagar.

La estructura de los robots ha experimentado cuatro tipos de modelos, cada uno de los cuales se ha producido por el fracaso de los anteriores.

## 概念(El concepto)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪 (1950-2001)

El primer modelo de duración no es de cinco años, sino de cinco décadas. Comprender su trayectoria de desarrollo es importante, ya que cada uno de ellos es el mismo sistema: la entrada de entrada, la salida de respuesta previa, la actualización de la cantidad de estado.

**1950 年。**Turing, en su opinión, propone una alternativa operable: si el interrogador no puede distinguir entre el aparato y el hombre, el problema filosófico pierde sentido.

**1956 年。**El seminario de verano de Dartmouth propuso la Inteligencia Artificial, cuyas suposiciones de que cada característica de la inteligencia es inteligente pueden ser descritas con precisión en principio, para que el aparato se simule a ella.

**1966 年。**ELIZA ha implementado las técnicas de reflexión que construirás en el paso 1: desglosar las reglas de entrada y extracción de fragmentos, volver a organizar las reglas de fragmentos como respuesta a problemas. En total, hay unos 200 modelos, sin estado, sin comprensión, pero el usuario sigue inclinado hacia ellos.

**1972 年。**Stanford desarrolló PARRY para simular el prejuicio, que complementa la falta de parte de ELIZA: estado interno. El miedo, la ira y la incredulidad de variables numéricas cada ronda de actualización, y controlar el siguiente desencadenar el guión, por lo que la misma entrada se basa en el diálogo anterior para producir una respuesta diferente. En el registro de conversación ciego, el psiquiatra distingue el comportamiento de PARRY y el paciente real con la conjetura de las conjeturas.

**1995 年。**ALICE  A través de AIML  amplió la escala de la forma ELIZA ⋅ AIML es una lengua XML utilizada para el modelo y el modelo de parálisis ⋅ aproximadamente 40.000 个手写类别 ⋅ ha traído tres veces el Premio Loebner ⋅ ganador ⋅ demostró las reglas de expansión del sistema de reglas: más reglas pueden ampliar la cobertura, pero no pueden traer la universalidad ⋅ cada regla es el encargo de la necesidad de alguien para mantener ⋅

**2001 年。**SmarterChild llevará este conjunto de formularios a 3.000 millones de usuarios de comunicaciones instantáneas, y se unirá a las consultas de posterior término, y los resultados se incorporarán a los modelos.

五十年, el mismo mecanismo, el número de reglas en aumento continuo. Este modelo terminó, no porque alguien lo haya falsificado, sino porque el costo de mantenimiento del estado de escritura manual creció con el aumento de la superficie, la expectativa del usuario se incrementó con el aumento de los nuevos productos que se han visto.

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**El modelo de escritura manual se adapta a la entrada y generación de respuesta del usuario. Los ordenadores de distribución de diseño se dirigen a un proceso predefinido, los tramos llenan el estado y recopilan información necesaria.

**基于检索（Retrieval-Based）。**类似于FAQ的系统, para codificar cada grupo de palabras y respuestas. 运行时编码用户消息,检索最接近的现存响应. 检索的已存的响应. 检索的已存的响应. 检索的已存的响应. 检索的已存的响应. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检索的系统. 检查的系统. 检查的系统. 检查的系统. 检查的系统. 检查的系统. 检查的系统. 检查的系统. 检查的系统. 检查的系统.

**神经网络（Neural，seq2seq）。**En el diario de diálogo entrenamos en codificadores, de la generación de comentarios, de la traducción de textos, pero fácilmente se da que no sé qué es lo que se dice, y se aleja de la realidad, no se puede establecer en torno al tema.

**LLM 智能体（LLM Agents）。**El modelo de lenguaje está en el ciclo de planificación, de la utilización de herramientas y de la verificación de resultados. No se trata de un ciclo de conversaciones con los robots, sino de un ciclo de inteligencia: planificación, de la utilización de herramientas, de los resultados observados, de la decisión de la siguiente etapa.

Cuatro tipos de modelos no son una relación de sustitución por otro. En 2026, los robots de producción se reunirán entre cuatro tipos de procesos:

## 动手实现(Construirlo)

### Paso 1: Basado en la regla de modelo de coincidencia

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

20 行代码实现 ELIZA──反射技巧, por ejemplo 我感到难过 → 你为什么感到难过, es la demostración de Weizenbaum en 1966 del clásico terapeuta psicológico, que todavía tiene valor de enseñanza──

### 步骤 2: Basado en la información

Esta demostración es necesaria.`pip install sentence-transformers`, que introducirá la antorcha.`code/main.py`改用标准库实现的Jaccard相似度, por lo tanto el curso puede no depender de la ejecución externa de la biblioteca.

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

 Valor de la respuesta negativa es un elemento clave de la elección. `None`,交由系统升级处理──

### Paso 3: Neural generación

Usar pequeños ordenadores  descifrador  FLAN-T5), o través de pequeños modelos de diálogo. En 2026, se utilizan por sí solos para no satisfacer las necesidades de producción, surgirán contradicciones, problemas de carrera y errores de hecho, pero todavía como un componente natural del lenguaje en el sistema mixtos.

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(El bucle del agente)

Formación en el entorno de producción de 2026:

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

实际生产也将加入:检索优先依关联, 在每次LLM调用前注入相关文档;防护规则,无确认则拒绝破坏性操作;可观测性,记录每一步;以及评估,自动检查智能体行为是否符合规范──

### 步骤 5: 混合路由 (Híbrido enrutamiento)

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

## 实际应用(Use It)

Tecnología de 2026:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

El ambiente de producción siempre adopta un camino mixto. No hay una sola estructura que pueda tratar todas las solicitudes.

## 生产中仍然存在的失败模式 (Modos de fracaso que todavía envían)

- **自信地编造（Confident Fabrication）。**LLM 智能体声称完成实际未完成的操作──缓解方法:验证结果、记录工具调用, no permite que los instrumentos exitosos regresen.
- **提示注入（Prompt Injection）。**Usuario inserte en el sistema de información de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de estudios de la OWASP 2025  aplicado en el programa de la OWASP 2025  aplicado en el programa de la OWASP   aplicado en el programa de la OWASP  OWASP  aplicado en el programa de la OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWASP  OWAS

   Rate de éxito de ataque con cambios de escenario  En el uso de herramientas generales y el guión de programación, la tasa de éxito de prueba del modelo de vanguardia es de aproximadamente 0.58.5%  Configuración de alto riesgo específica, por ejemplo, contra AI   programación de ataques de adaptación de inteligencia o la forma de planificación de la existencia de la falla, la tasa de éxito alcanzó aproximadamente 84%  CVE medio de producción incluyendo EchoLeak  CVE-2025-32711, CVSS 9.3): Microsoft 365 Copilot en el que el atacante controla los mensajes de correo desencadenados de cero clics de datos fuera de la fuga 

  缓解方法: durante todo el ciclo, el usuario será ingresado como incrédulo; el instrumento será utilizado para ser limpiado; el instrumento será emitido con el principal argumento; el instrumento será separado con el principal argumento; el método de ejecución será implementado mediante el método de planificación, el método de planificación inteligente, el método de planificación inteligente, el método de planificación, el método de verificación y ejecución de cada operación, el método de control y ejecución de cada operación, el método de bloqueo de nuevos resultados de la operación fuera del programa; el método de operación destructivo será confirmado; el método de verificación de los derechos de usuario seguirá el principio de mínimo de derechos de usuario.

  El proyecto no puede eliminar completamente este riesgo. Debe estar equipado con una capa de defensa externa para la operación, por ejemplo, el LLM Guard.
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法: 收窄工具契约,保持系统提示词聚焦,并添加跑题率评估──
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重, así como por el LLM 裁判判断是否取得进展──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文──缓解方法: resumen de las antiguas轮次、 según la similitud de la búsqueda de las historias relacionadas, o utilizar el modelo de la historia de la historia de la historia, o

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-chatbot-architect.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**实现 las normas anteriores, responder, escribir 10 modelos para los cafés de puntos de máquinas únicas 测试重复下单、修改、取消、意图不清等边界情况
2. **中等。**Construir FAQ + LLM 回退的混合系统──为SaaS 产品准备 50 条预设 FAQ,LLM 回退时检索文档站点── en 100 个真实客服问题测量拒答率和准确率──
3. **困难。** Realizar el ciclo de inteligencia mencionado anteriormente, proporcionar búsqueda, lectura de datos de usuarios, envío de correo electrónico, tres herramientas.  Evaluación en 50 escenarios de prueba de pruebas que incluyen sugerencias de ingreso, informes de tasas de éxito de tareas y cualquier caso de ingreso de éxito.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读(Lea más)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238)El diálogo se establecerá como un trabajo basado en el ámbito.
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf):原始规则聊天机器人论文── en el artículo de la revista de la revista de la ciencia de la ciencia.
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):PARRY's Emotional Variation Architecture, el primero tiene estado en el mundo.
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239)Google publicó un artículo sobre el sistema de inteligencia de Google en el último período.
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): For智能体循环模式命名的论文──
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024 de la directriz de producción,2026 de la misma sigue en vigor.
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173):提示注入论文──
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/):将提示注入列为首要安全问题排名──
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/)La aplicación de la política de seguridad social en el mercado de la información es una forma de hacer que los usuarios puedan acceder a la información.
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection): indirect tips injected lead to zero-click data outlet, explicando por qué un cuerpo inteligente con derechos de escritura necesita funcionar cuando se defiende.
