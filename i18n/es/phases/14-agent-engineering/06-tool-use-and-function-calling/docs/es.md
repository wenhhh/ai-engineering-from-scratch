# 工具使用与函数调用 (Uso de herramientas y llamadas de funciones)

> Toolformer(Schick 等人,2023) ha iniciado su propio control de herramientas (Self-supervised tool annotation) Berkeley Function Calling Leaderboard V4(Patil 等人,2025) ha establecido el estándar del año 2026: 40% 智能体式(Agentic)  30% 多轮(Multi-turn)  10% 真实请求(Live)  10% 合成请求(Non-live) 10% 幻觉(Hallucinación)  单轮调已经解决, pero memoria、动决策和长程工具尚未链解决──

**Type:** Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 13 · 01（深入函数调用，Function Calling Deep Dive）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释 Toolformer's self-supervision training signal: sólo después de ejecutar el instrumento reduce la siguiente palabra de pérdida, sólo conserva el instrumento de etiqueta.
- Explicar las cinco categorías de evaluación de BFCL V4, así como sus respectivas medidas.
- Con el estándar de implementación de la herramienta, el registro de la estructura se define, el esquema se realiza, el proceso de certificación, los parámetros se realizan y se ejecutan en la caja.
- 诊断 2026年三个未解决问题:长时程工具链、动态决策和记忆──

## 问题(El problema)

La primera pregunta que se plantea en el uso de herramientas es: ¿podría el modelo predecir correctamente la función de un dispositivo? ¿podría el modelo utilizar herramientas conectadas en 40 pasos? ¿podría utilizar memoria? ¿podría adaptarse a la parte de un dispositivo? ¿podría recuperar de un error de herramienta y no crear una herramienta que no exista?

Toolformer  ha establecido la base: el modelo puede aprender a usar los instrumentos mediante su propio control. BFCL V4 define el objetivo de evaluación de 2026 ⋅ la diferencia entre ambos, es el espacio en el que se encuentra la producción de cuerpos inteligentes.

## 概念(El concepto)

### Artista de herramientas (Schick et al., NeurIPS 2023)

Pensalo es: hacer que el modelo haga uso de la API de cada candidato en su propio material de entrenamiento previo, sólo cuando se reduce la pérdida de palabras después de haberse incorporado a los resultados de la herramienta, se puede conservar el etiquetado.

 Los instrumentos que cubren incluyen calculador, sistema de preguntas y respuestas, motores de búsqueda, traductores y calendarios.

El resultado en cuanto a la escala es: el uso de herramientas se expande y surge a medida que la escala. Los modelos más pequeños se verán afectados negativamente por la etiqueta de herramientas, mientras que los modelos más grandes se beneficiarán. Esto explica por qué el modelo de vanguardia de 2026 incorpora una capacidad de uso de herramientas sólida, mientras que la mayoría de los modelos 7B requieren de herramientas manifiestas que utilicen un talento de confianza.

### La función de Berkeley Llamando al Leaderboard V4 ((Patil 等人, ICML 2025)

El BFCL es el siguiente estándar de evaluación de hechos de 2026 años.

- **智能体式（Agentic，40%）**El sistema de inteligencia es un sistema de inteligencia que se basa en la inteligencia.
- **多轮（Multi-Turn，30%）**:包含工具链的交互式对话──
- **真实请求（Live，10%）**: usuario提交的真实提示词, distribución更难──
- **合成请求（Non-Live，10%）**: sintetízasexemplo
- **幻觉（Hallucination，10%）**:检测何时不应调用工具──: ¿Cómo es que no se debe utilizar el instrumento?

V3 introdujo evaluación basada en el estado: después de una serie de herramientas de consulta, se revisó el estado real de la API, por ejemplo, ¿ha creado un archivo?, en lugar de la combinación de herramientas de consulta.

El descubrimiento clave del año 2026 es: la función de rodaje de rodaje único ya se aproxima a la solución.

### 工具结构定义 (esquema de herramientas)

Cada proveedor tiene su propia estructura definida (esquema) ∙ Details diferentes, pero la estructura general es la misma:

```
name: string
description: string（它做什么，何时使用）
input_schema: JSON Schema (properties, required, types, enums)
```

Antropic 直接使用 `input_schema`,OpenAI Uso `function.parameters`△ ambos aceptan JSON 结构定义(JSON Schema)  Description ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒     ⇒ ⇒     ⇒ ⇒                                                                                                           

### 参数验证(validación del documento)

No hay ningún tipo de prueba de seguridad.

1. **类型强制转换（Type coercion）。**结构定义要求整数时,模型可能返回字符串5──无歧义时转换,有歧义时拒绝──
2. **枚举验证（Enum validation）。**Si la estructura define los requisitos `status in {"open", "closed"}`, y el modelo de exportación`"in_progress"`, debe devolver la explicación de la causa del error y rechazarla.
3. **必填字段（Required fields）。**缺少必填字段 -> 立即向模型反错误观察结果, y no el colapso.
4. **格式验证（Format validation）。**El uso de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

Cada prueba fallada debe regresar a los resultados de observación estructural, para que el modelo pueda volver a probar con la estructura correcta.

### 并行工具调用(Llamadas paralelas de herramientas)

现代提供商支持在一个助手轮次内并行调用工具── ciclo es el siguiente:

1. 模型输出 3 个工具调用, cada uno con diferentes características `tool_use_id`¿Qué es eso?
2. 运行时执行它们, si uno a otro independiente entonces并行执行──
3. Cada resultado como`tool_result`块返回,并通过 `tool_use_id`¿Qué pasa?

工程规则: debe tener en cuenta los elementos clave de la identificación de correlación.

### 沙箱隔离(Botones de arena)

工具执行就是沙箱边界──详见第13阶段 · 26 课──简而言之, cada instrumento debe declarar el alcance de la lectura、 acceso a la red、超时和内存上限──通用`run_shell(cmd)`Es un peligro.`git_status()`Más seguro.

```figure
tool-routing
```

## 动手实现(Construirlo)

`code/main.py` la realización de un registro de herramientas con un sistema de producción:

- 仅使用标准库、支持 JSON 结构定义(JSON Schema) 子集的验证器──
- Registrar herramientas cuando contener descripción 输入结构定义 Schema) 超时和执行器──
- 参数强制转换与枚举验证──
- 带关联标识的并行工具分派──
- 将错误观察结果表示为结构化字符串──

运行:

```
python3 code/main.py
```

轨迹 muestra un pequeño cuerpo inteligente en la misma ronda de rodaje de tres herramientas, una de las cuales utiliza un formato de error intencionado, por lo tanto, es rechazado, y recibe un modelo que puede describir el error de la acción.

## 实际应用(Use It)

Antropic、OpenAI、Gemini、Bedrock Cada uno tiene su propia estructura de herramientas definida (Schema) ⋅ necesita apoyar a varios proveedores, utilizando la capa de transformación, como OpenAI Agents SDK、Vercel AI SDK、LangChain 工具适配器──BFCL es referencia de la base de pruebas; si las herramientas utilizadas son el núcleo del producto, la entrega debe ser realizada para probar el cuerpo inteligente。

## 交付成果(Envío)

`outputs/skill-tool-registry.md`Para determinar el área de trabajo, el modelo de diseño de un conjunto de herramientas, incluye el registro y el registro de herramientas.

## 练习(Ejercicios)

1. 添加无操作(No-op) herramienta, hacer que el modelo pueda rechazar de forma evidente el uso de otros herramientas―en pruebas de hallazgos similares a BFCL,
2. ¿Cómo lograr la transformación forzosa de los parámetros de los números enteros y los puntos de la forma de la cadena? ¿De dónde comienza la transformación forzosa para ocultar el verdadero error?
3. 添加每工具超时和断器(Circuito ruptor): continuamente 3 veces fallido, 60 segundos después de rechazar el uso de la herramienta. ¿Cómo cambiará esto el modo de recuperación del modelo?
4. 阅读BFCL V4 说明──select a category, por ejemplo多轮,将将10 个示例提示词交给智能体运行,报告通过率──
5. ¿Qué problemas ha encontrado Pydantic/Zod en las versiones de juguetes que se han perdido?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 函数调用（Function calling） | “工具使用” | 以结构化输出发起工具调用，并验证其是否符合结构定义（Schema） |
| Toolformer | “自监督工具标注” | Schick 于 2023 年提出，保留结果能够降低下一词元损失的工具调用 |
| BFCL | “Berkeley Function Calling Leaderboard” | 2026 年基准：40% 智能体式、30% 多轮、10% 真实请求、10% 合成请求、10% 幻觉 |
| 工具结构定义（Tool schema） | “面向模型的函数签名” | name、description 和参数的 JSON 结构定义（JSON Schema） |
| tool_use_id | “关联标识（Correlation ID）” | 将工具调用与其结果绑定，对并行分派必不可少 |
| 幻觉检测（Hallucination detection） | “知道何时不调用” | V4 类别：没有适用工具时拒绝调用 |
| 参数强制转换（Argument coercion） | “字符串转整数修复” | 针对可预见的不符合结构定义（Schema）的输入进行有限修复，有歧义则拒绝 |
| 沙箱隔离（Sandboxing） | “工具执行边界” | 每工具的读写范围、网络、超时和内存上限 |

## 延伸阅读(Lea más)

- [Schick 等人，Toolformer（arXiv:2302.04761）](https://arxiv.org/abs/2302.04761):自监督工具标注。
- [Berkeley 函数调用排行榜（Berkeley Function Calling Leaderboard，V4）](https://gorilla.cs.berkeley.edu/leaderboard.html):2026 年間評価基准──
- [Anthropic，工具使用文档（Tool use documentation）](https://platform.claude.com/docs/en/agent-sdk/overview)El proyecto de desarrollo de la tecnología de la información (SDK)
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/)El sistema de protección de las personas es el sistema de protección de las personas.
