# 角色专门化: planificador, crítico, ejecutor, verificador

> El 2026 año más común de múltiples inteligentes: un planeamiento, un ejecutar, un análisis o un análisis. MetaGPT: arXiv:2308.00352) se formaliza en codificación en el estándar de operación en el rollo de los términos de los procedimientos operativos estándar: product manager, arquitecto, gerente de proyecto, ingeniero, ingeniero de garantía de calidad, seguido.`Code = SOP(Team)` ChatDev (ArXiv:2307.07924) a través de  ChatChain (Chain)                                                                                                                                                                                                                                                 

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 05 监督者（Supervisor）
**Time:** ~60 分钟

## 问题(Problema)

El resultado general fue que tres editores de los grupos de conversaciones escribieron tres versiones del mismo código.

 La solución no es más inteligentes, sino diferentes inteligentes.  Distribuir diferentes roles, a los críticos, a los planificadores, a los evaluadores, a los objetivos de los ensayos.  El sistema obtiene de este modo una corrección interna basada en la contradicción, no en la conjetura conjunta.

## 概念(Concepto)

### 四种标准角色(Los cuatro papeles canónicos)

**规划者（Planner）。**读取目标,产出步骤列表或规范──工具: conocimiento检索、文档──输出: estructur化计划──

**执行者（Executor）。**Cada paso en el plan de lectura, producción y entrega de objetos.

**批评者（Critic）。**Según el programa de la organización, el programa de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de las organizaciones de la organización de las organizaciones de las organizaciones de la organización de las organizaciones de la organización de las organizaciones de las organizaciones de la organización de las organizaciones de las organizaciones de las organizaciones de la organización de las organizaciones de las organizaciones de las organizaciones de los grupos de los grupos de organizaciones de organizaciones de los grupos de organizaciones de los grupos de los grupos de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de

**验证者（Verifier）。**读取交付物,运行确定性检查──工具:测试运行器、类型检查器、模式校验器──输出:通过/失败及证据──

objetividad de los críticos 、 ≠ posición, normalmente basada en el LLM; ≠ determinación de los verificadores ∞ objetividad, normalmente basada en el código ∞.

### MetaGPT's SOP 模式(El patrón de SOP de MetaGPT)

MetaGPT(arXiv:2308.00352)将软件工程 SOP 编码为角色提示词:

- **产品经理（Product Manager）**编写产品需求文档 (en inglés)
- **架构师（Architect）**产出系统设计──
- **项目经理（Project Manager）**¿Qué es eso?
- **工程师（Engineer）**实现──
- **质量保证工程师（QA Engineer）**¿Qué es eso?

Cada papel tiene un estricto modelo de entrada y salida.`Code = SOP(Team)`La expresión significa: la determinación de la SOP transformará el equipo de LLM en un flujo de agua predecible.

### ChatDev's comunicación de hallucinación)

ChatDev  añadir un movimiento clave: cuando el ejecutor necesita detalles específicos no dados en el plan, primero se debe preguntar al diseñador para continuar.

实现方式:角色提示词包含需要未提供具体信息时,先按角色名称询问相关角色,再产出结果──

### 验证者为何最重要 (por qué el verificador es más importante)

Cemri 等人 (MAST) ha rastreado 1642 veces que muchos inteligentes ejecutaron el fracaso. El 21,3% es la falta de verificación.

PwC  informe (((2025 años CrewAI 部署), aumento del ciclo de verificación estructural, la tasa de precisión aumentó del 10%  升级 al 70% ⋅ un rol trae 7 veces los beneficios ⋅

### 批评者与验证者 (Crítico contra verificador)

- Los críticos son los que evalúan la entrega de materialidad de LLM.
- El verificador es el procedimiento de determinación que se ejecuta sobre el objeto de entrega.

Los críticos encuentran que los verificadores no pueden expresar los problemas de sabor; los verificadores encuentran que sólo aparecen en el funcionamiento.

### 反模式(El antipatrón)

系统 Cada rol es LLM, cada rol de salida es 我看没问题── es un típico modelo MAST故障── al menos aumentar un código y no LLM decide a través/fracasar de los verificadores──

### 框架映射(Mapaje de marco)

- **CrewAI**¿Qué es esto ?`Agent(role, goal, backstory)`Es un curso de educación especial.
- **LangGraph**Por ejemplo, el sistema de control de la energía eléctrica puede ser utilizado para el control de la energía eléctrica.
- **AutoGen**:GroupChat 中使用单词名称、面向特定角色的可交谈的代理──
- **OpenAI Agents SDK**: rol especializado en la comunicación entre agentes

```figure
swarm-roles
```

## 动手实现(Construirlo)

`code/main.py`实现构建简单 Python 函数的 4 角色流水线:

- **规划者（Planner）**产出规范── también
- **执行者（Executor）**¿Qué es eso?
- **批评者（Critic）**模拟LLM, señalando los problemas evidentes:
- **验证者（Verifier）**En la caja`exec`) en el ejecutivo de generar código, con prueba de uso de ejemplos de prueba.

演示运行两次: una vez el ejecutor genera código correcto, el crítico y el verificador son aprobados; otra vez genera código desviado de la norma, el crítico en el código parece razonable y pierde la falla, el verificador en el test falla y descubre.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-role-designer.md`接收任务,产出角色名单(3-5 个角色) 、 cada rol de entrada, salida y modo de verificación.

## 交付成果(Envío)

检查清单:

- **至少一个确定性验证者。**绝不全部使用 LLM。
- **每个角色明确输入输出模式。**规划者回归规范而非散文; ejecutador读取该模式──
- **沟通式去幻觉。**信息缺失时执行者必须询问规划者,绝不编造――
- **批评者/验证者顺序。**Antes de que se realice la evaluación, se debe hacer un análisis de la situación de la empresa.
- **循环预算。** Crítico y ejecutor más modificaciones 2 radas, re-apreciación 交由人类──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, observadores cómo detectan las deficiencias de los críticos.`return`El análisis de estatización de la cantidad de veces como verificador adicional. ¿Qué problemas puede detectar el test de la falta de funcionamiento?
2. 增加第五个角色需求分析员, ¿cómo convertir las necesidades del usuario en normas de entrega del planificador? ¿Qué problemas de comunicación y desilusión deben presentarse a él?
3. 阅读 MetaGPT 第 3 节智能体 (Agencias) ,列出其 5 角色的输入输出模式──
4. 阅读 ChatDev 聊天链图(arXiv:2307.07924 图 3), señalando el comunicación de los fantasmas en el que se rompe el ciclo original ilimitado.
5. El beneficio de la tasa de precisión de 7 veces de PwC proviene del ciclo de verificación.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 角色专门化（Role specialization） | “不同智能体，不同工作” | 为规划者/执行者/批评者/验证者调校不同系统提示词。 |
| SOP 模式（SOP pattern） | “编码的标准操作规程” | MetaGPT 思路：每个角色严格的输入输出模式把团队变成流水线。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问，别编” | ChatDev 模式：缺细节时执行者问规划者，而非编造。 |
| 批评者（Critic） | “LLM 评审员” | 主观、有立场的评审者，发现品味问题，但可能被合理文字蒙蔽。 |
| 验证者（Verifier） | “确定性检查” | 基于代码判定通过/失败，如测试运行器、类型检查器、模式校验器，不会被蒙蔽。 |
| 验证缺口（Verification gap） | “没人检查” | 占 MAST 失败的 21.3%。交付答案时未运行本能发现缺陷的检查。 |
| 修改循环（Revision loop） | “批评者退回” | 批评者拒绝后，执行者根据反馈重跑，需要预算。 |
| 全 LLM 反模式（All-LLM anti-pattern） | “我看没问题” | 每个角色都是 LLM，没有确定性检查，是典型 MAST 故障。 |

## 延伸阅读(Lea más)

- [Hong 等：MetaGPT，多智能体协作元编程（MetaGPT: Meta Programming for Multi-Agent Collaboration）](https://arxiv.org/abs/2308.00352):SOP 作为角色提示词的参考论文
- [Qian 等：软件开发沟通智能体（Communicative Agents for Software Development，ChatDev）](https://arxiv.org/abs/2307.07924): Chatting链 + 沟通式去幻觉
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)El número de personas que han perdido el certificado de certificación es del 21,3%
- [CrewAI 文档：智能体角色（Agent roles）](https://docs.crewai.com/en/introduction)Producción de papeles definidos
