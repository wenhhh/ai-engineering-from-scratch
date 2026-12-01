# 生产智能体运行时:快速实例化与类型化工作流(Tiempos de ejecución de los agentes de producción  Instanciación rápida y flujos de trabajo tipográficos)

> El problema de ignorar el marco de trabajo original en el funcionamiento de los sistemas inteligentes de producción es el costo de la implementación de un sistema de trabajo de tipo de trabajo y la capacidad de suministro de servicios. Las dos opciones de 2026 son: Agno(Python) buscar la implementación de sistemas inteligentes de nivel micro y sin estado en el sistema de implementación de sistemas inteligentes de tipo de trabajo de tipo de tipo de trabajo de tipo de tipo de trabajo.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 13（LangGraph）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 识别 Agno's performance objectives y sus escenarios de aplicación:
- 列出 Mastra's三种基本构件:智能体 (agentes) 工具 ( herramientas) 工作流 (flujos de trabajo) ),以及支持的服务器适配器──
- Explicación de por qué Agno  Recomendado en la producción adopción según la organización de la reunión sin estado FastAPI 后端──
- Según la técnica, Agno o Mastra: basado en Python o en TypeScript.

## 问题(El problema)

LangGraph、AutoGen、CrewAI depende de un marco más pesado. Esperamos que, en su propio funcionamiento, siempre que un equipo de un ciclo inteligente rápido elija Agno (Python) o Mastra (TypeScript) ⋅ Los dos abandonan parte del marco a cambio de la construcción de componentes, a cambio de velocidad de ejecución y una adaptación más estrecha a la tecnología de la zona.

## 概念(El concepto)

### Agno

- Python 运行时,前身为 Phi-data──
-  No hay gráficos, cadenas o modelos complejos, sólo Python puro
- documentos dados objetivos de rendimiento: Intelligente cuerpo en ejemplos de aproximadamente 2 micros segundos, cada cuerpo inteligente ocupa aproximadamente 3.75 KiB de memoria, soporte aproximadamente 23 modelos proveedores.
- Rutas de producción: según el estado de la reunión organizada FastAPI 后端── cada solicitud inicia un nuevo cuerpo inteligente; el estado de la reunión se guarda en la base de datos──
- El contenido de la información se encuentra en el archivo de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio" de la revista "Radio".

Cuando hay miles de cuerpos inteligentes de ciclo de vida corto por segundo, estos objetivos de velocidad son importantes, por ejemplo, la reunión de solicitudes de chat o la evaluación de flujos de agua. Si un cuerpo inteligente funciona 10 minutos, su importancia es mucho menor.

### Mastra (Mastra)

- TypeScript, basado en el SDK de Vercel AI.
- Tres componentes básicos:**智能体（Agents）**¿Qué es esto?**工具（Tools）**(por Zod 定义类型)**工作流（Workflows）**¿Qué es eso?
- 统一模型路由器(Unified Model Router): abarca a 94 家提供商的 3,300 多个模型(2026 年 3 月) 👇
- 组合存储(Sacopio compuesto): memoria、工作流和可观测性可用不同后端; escenario de gran escala可观测性ClickHouse。
- Utiliza Apache 2.0  permiso, pero `ee/`Actualmente se adoptan licencias de empresa de código fuente.
- 提供 Express、Hono、Fastify、Koa 服务器适配器;对 Next.js 和 Astro 提供一等集成支持──
- 提供用于调试的Mastra Studio (Mastra Studio)  localhost:4111) 
- 1.0  versión publicado en el momento de la publicación de la versión 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

### 定位(Posicionamiento)

两者都不打算成为 LangGraph――las competencias incluyen:

- **语言适配（Language fit）。**Agno se dirige a un equipo de Python; Maestro se dirige a un equipo de TypeScript.
- **运行时易用性（Runtime ergonomics）。**Agno 追求接近零开销;Mastra 融入 Vercel 生态。
- **可观测性（Observability）。**两者都集成 Langfuse/Phoenix/Opik (第 24 课), pero el estudio Mastra es oficial.

### Cada uno de ellos tiene su propio uso.

- **Agno**:Python 后端、大量短生命周期智能体、严格性能要求、采用FastAPI's team──
- **Mastra**:TypeScript 后端、Next.js / Vercel 部署、统一的多供应商模型路由、Zod 类型化工具──
- **LangGraph**(§ 13 课): El estado de permanencia y la imagen de forma clara son más importantes que la velocidad simple.
- **OpenAI / Claude Agent SDK**El objetivo de la investigación es mejorar la calidad de los productos y de la calidad de los productos.

### 模式的失效点 ((donde este patrón va mal)

- **为性能而性能（Perf-for-perf's-sake）。**Cada solicitud sólo se realiza una vez con un movimiento lento, pero por eso parece que no hay nada malo en el momento.
- **生态锁定（Ecosystem lock-in）。**Mastra  orientación hacia Vercel                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- **企业许可证混淆（Enterprise license confusion）。**El maestro de la`ee/`El archivo es sólo código fuente visible, no es Apache 2.0.

```figure
wb-runtime-spawn
```

## 动手实现(Construirlo)

En este curso, el producto de código individual no puede ser completamente representado en dos marcos.`code/main.py`En el medio de la combinación de los procesos, el mismo conjunto de procesos mínimos se realiza dos veces, una vez con la estructura Agno, otra vez con la estructura Mastra.

运行:

```
python3 code/main.py
```

 get two structures different but function equality tracking 

## 实际应用(Use It)

- **Agno**Necesitamos velocidad y FastAPI estructura de Python 后端──
- **Mastra**: necesita de varios proveedores y de los componentes básicos del flujo de trabajo de TypeScript 后端──
- 两者都提供官方可观测性子, también都集成 Langfuse。

## 交付成果(Envío)

`outputs/skill-runtime-picker.md` Basándose en la técnica、延迟预算和运维形态, se debe elegir entre Agno、Mastra、LangGraph o el SDK del proveedor.

## 练习(Ejercicios)

1. 阅读 Agno 文档――将标准库 ReAct 循环(第01 课) Trasladado a Agno── ¿Qué partes han desaparecido? ¿qué partes se han conservado?
2. 阅读Mastra 文档――将同一个循环移植到Mastra──工具类型定义有什么变化: ¿Qué diferencia hay entre usar Zod y no definir tipos?
3. 基准测试: ¿Es importante para tu carga de trabajo los 2 segundos de agno?
4. Design迁移: Si actualmente se ejecuta en Python CrewAI, ¿se migra a Agno 会破坏什么?
5. 阅读 Mastra de `ee/`¿Qué restricciones afectarán a la versión de la versión de la licencia?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Agno | “快速 Python 智能体” | 按会话组织的无状态智能体运行时 |
| Mastra | “Vercel AI SDK 上的 TypeScript 智能体” | 智能体 + 工具 + 工作流 + 模型路由器 |
| 统一模型路由器（Unified Model Router） | “多提供商访问” | 通过单个客户端访问 94 家提供商的 3,300 多个模型 |
| 组合存储（Composite storage） | “多个后端” | 记忆、工作流、可观测性分别写入不同存储 |
| Mastra Studio | “本地调试器” | 在 localhost:4111 提供用于检查智能体内部状态的界面 |
| 源码可见（Source-available） | “不是开源软件” | 许可证允许阅读源码，但限制商业使用 |

## 延伸阅读(Lea más)

- [Agno Agent Framework 文档](https://www.agno.com/agent-framework): rendimiento objetivo FastAPI 集成
- [Mastra 文档](https://mastra.ai/docs): componentes básicos, servidores, adaptadores, modelos de ruta
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview): hay un sistema alternativo
- [Comet Opik](https://www.comet.com/site/products/opik/):Mastra 集成所引用的可观测性比较
