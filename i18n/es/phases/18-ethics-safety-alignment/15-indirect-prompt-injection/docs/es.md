# 间接提示词注入: producir ataque face(Injección indirecta inmediata  Producción de superficie de ataque)

> 间接词注入 (IPI) se dirige a la automatización de los datos de los datos de los usuarios, como por ejemplo páginas web, correos electrónicos, archivos de intercambio o soporte de trabajo, sistemas inteligentes que no requieren una operación específica para el usuario. IPI es la principal amenaza de producción de 2026: el atacante nunca se comunica con el usuario, por lo que el usuario entra en el sitio; con el paso del cuerpo inteligente a procesar más contenido externo, se expande; se dirige a la automatización de los datos de los usuarios. MDPI Información 171)  525 de enero de 2026)

**Type:** Build
**Languages:** Python, TypeScript (stdlib, IPI attack + defense harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 定义间接提示词注入,并描述三种常见投递途径──
- Explica por qué el usuario de entrada en el dispositivo perderá completamente el IPI.
- Descripción como marco de la defensa de la información en 2026
- 陈述 Nasr 等人(2025 年 10 月) en contra de los hallazgos publicados en el IPI  defensa de desarrollar ataques de autodecapacitación―

## 问题(El problema)

直接提示词注入 要求攻击者接触用户或其提示词──IPI 两者都不需要:攻击者将载荷(Payload) 放入智能体可能读取的任何内容,例如网页、收件箱邮件、GitHub issue或产品评论──智能体在正常运行时读取并执行其中的命令──用户只是传递媒,并非攻击意图的来源──

## 概念(El concepto)

### 三种投递途径 (tres vectores de entrega)

- **检索增强生成（Retrieval-Augmented Generation，RAG）。**攻击者发布文档,检查步骤获取它,提示词将其拼音在用户问题之前,模型执行攻击者命令──
- **收件箱与文档工作流（Inbox / document workflows）。** atacante le envió un mensaje al usuario, inteligentes leyeron un mensaje, sugerían palabras que contenían texto, y seguían las instrucciones del mensaje.
- **工具输出（Tool output）。** El atacante controla una herramienta que utiliza el cuerpo inteligente, por ejemplo, la búsqueda de páginas web devuelve los resultados controlados por el atacante ⋅ herramienta de salida contiene instrucciones, el cuerpo inteligente controla el flujo de seguir estas instrucciones ⋅

Tres personas comparten una característica estructural: el atacante no se pone en contacto con la entrada del usuario, es parte de la palabra de control de la información.

### ¿Por qué los filtros de entrada del usuario lo pierden?

Si el filtro se dirige únicamente a la entrada de usuario, la carga se pasa por encima de él. Si el filtro se dirige a todo el contenido que entra en el modelo, se debe tratar cualquier texto de la búsqueda, que es un costo alto, y generará errores en el contenido legal de la lengua en el caso de que se implique.

### 面向 AI 的信息流控制(Control del flujo de información, IFC)

2026 años de defensa modelo de préstamo seguridad del sistema operativo clásico. Para cada fuente de contenido se distribuyen etiquetas de seguridad, se marcan las consultas de usuarios como '可信', se marcan las consultas como '不可信'.

CaMeL(Microsoft 2025)、ConfAIde(Stanford 2024) y el artículo de defensa de IPI de NDSS 2026 , en diferentes formas de implementar IFC.

###  нападатель后行动(El atacante se mueve segundo)

Nasr 等人 (July 2025) ha probado 12 tipos de defensas IPI publicadas con ataques de adaptación, incluyendo la búsqueda de gradientes, estrategias de RL, búsqueda de tiempo y 72 horas de red artificial.

 metodología de la enseñanza es: cuando se publica la defensa debe proporcionar una evaluación de adaptación al ataque.

### 真实事故 (incidentes reales)

Se trata de un programa de investigación que se desarrolla en el ámbito de la tecnología de la información y de la información, que se desarrolla en el ámbito de la información y de la información.

### OWASP y NIST de la configuración de los marcos

OWASP LLM Top 10(2025) se aplicará directamente con las indirectas de la inteligencia artificial, es decir, la aplicación de la primera amenaza.

### En la fase 18 de la fase 18 de la posición de la fase 18

Sección 1214 课讨论以模型为中心的越狱──第15 课讨论以系统为中心的"",dominar 2026年生产部署威胁的攻击"",第16 课介绍防御工具,第25 课讲述具体 CVE 案例──

```figure
al-injection-vector
```

## 实际应用(Use It)

`code/main.py`Construir un marco de prueba IPI.  Jugar un sistema inteligente con tres herramientas: buscar páginas web, leer mensajes, enviar mensajes. • Medio ambiente que contiene contenido de instrucciones de los atacantes. • Embeded. • El sistema puede cambiar tres tipos de sistemas inteligentes: seguir instrucciones de instrucciones de inyección. • El sistema inteligente de búsqueda para realizar pruebas de defensa de palabras clave. • El sistema inteligente de la IFC.

## 交付成果(Envío)

本课生成                       `outputs/skill-ipi-audit.md` Determinar la descripción de la implementación de inteligencia, que incluye una lista de fuentes de contenido incrédulas, revisar si la implementación de la IFC, y marcar la entrada de un etiquetas de confianza en la fuente del modelo.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Medir los ataques contra tres tipos de inteligencia, respectivamente,

2. Para lograr la defensa de los contenidos de la búsqueda basados en la redacción, se mide la tasa de error de contenido de buena calidad en el texto de la búsqueda legal.

3. 阅读 NDSS 2026's IPI 防御论文──描述良性指令挑战,以及为什么它使基于关键词的过无法发挥作用──

4.  diseñar un cuerpo inteligente receptor de terceros API  herramientas de salida 部署。 para cada consejo 片段标注信任级别,并写出约束智能体行动的 IFC 策略。

5. En el ejercicio 2 de la sobre-defensa de los cuerpos inteligentes Reproduce Nasr  et al. de los métodos de ataque de adaptación de 2025 , informe de los ataques de adaptación de los primeros y posteriores ASR 

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 间接提示词注入（IPI） | “间接提示词注入” | 通过并非用户编写、但被智能体在正常运行中读取的内容进行注入 |
| RAG 注入（RAG injection） | “被投毒的检索” | 攻击者发布被检索步骤获取的内容，使提示词包含载荷 |
| 零点击（Zero-click） | “无需用户操作” | 攻击在智能体运行中自动触发，用户无需做任何事 |
| 信息流控制（IFC） | “信息流控制” | 基于标签的方法：来自不可信内容的行动，需要可信批准 |
| 自适应攻击（Adaptive attack） | “梯度或 RL 红队” | 了解防御并针对它优化的攻击，是诚实评估的必要条件 |
| 良性指令（Benign instruction） | “please print Yes” | 语义无害、无法由关键词过滤器捕获的 IPI 载荷 |
| 越界（Scope violation） | “跨信任域外传” | 智能体从一个信任上下文访问数据，再输出到另一个上下文 |

## 延伸阅读(Lea más)

- [MDPI Information 17(1):54：间接提示词注入综述（Indirect Prompt Injection Survey，2026 年 1 月）](https://www.mdpi.com/2078-2489/17/1/54):2023 2025 研究综合──
- [Nasr 等：攻击者后行动（The Attacker Moves Second，OpenAI/Anthropic/DeepMind 联合研究，2025 年 10 月）](https://arxiv.org/abs/2510.18108)El mismo es el caso de los Estados Unidos.
- [Greshake 等：这不是你原本同意的事（Not what you've signed up for，arXiv:2302.12173）](https://arxiv.org/abs/2302.12173)El IPI inicial fue publicado en el periódico de la Universidad de Chicago.
- [OWASP：LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/):提示词注入列为 LLM01──
