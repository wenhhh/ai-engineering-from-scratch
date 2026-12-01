# 评估驱动的智能体开发 (desarrollo de agentes equilibrados)

> Antropic 建议: desde simple提示词开始,通过全面评估优化, sólo en el momento de la necesidad de aumentar varios pasos sistema inteligente. evaluación no es el último paso, sino que impulsa el ciclo exterior de la cuarta etapa de todas las demás opciones.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段全部内容。
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出三个评估层:静态基准、自定义离线、在线生产,以及各自的用途──
- 解释评估器优化器的紧密循环──
- 描述 2026最佳实践:评估与代码放在一起,运行在CI中,为PR 把关──
- El 14° etapas de cada clase está vinculado a los casos de evaluación que genera.

## 问题(El problema)

智能体能通过演示,但会以演示无法预测的方式在生产中失败──基准回答是模型总体有能力吗,而不是智能体是否为我的产品交付正确补丁──答案是三层持续评估,并将每护和学到的规则映射到评估用例──

## 概念(El concepto)

### 三个评估层 (tres capas de evaluación)

1. **静态基准（Static benchmarks）**: código de uso de SWE-bench Verified(第 19 课), webpage/桌面 de uso de WebArena/OSWorld(第 20 课), capacidad general de uso de GAIA(第 19 课), herramienta de uso de BFCL V4(第 06 课)  para utilizarse en el modelo de comparación y regreso 门禁──污染确实存在:SWE-bench+ 发现 32.67% 解答泄漏──始终报告 SWE-bench Verified 或经泄漏审计的数据(集如SWE-bench+) 分数

2. **自定义离线评估（Custom offline evals）**: para el producto:
   - LLM 作为法官 ((Langfuse、Phoenix、Opik,第 24 课) ⋅
   - 基于执行:运行补丁,检查测试──
   - 基于轨迹:将动作序列与黄金轨迹相比; OSWorld-Human 显示顶尖智能体步骤的数量为黄金轨迹的1.42.7倍

3. **在线评估（Online evals）**: Facialidad de producción:
   - Me gustaría que lo hicieras.
   - 护触发告警 (第 16、21 课) ⋅
   - 逐步成本与延迟跟踪 (sección 23 课 OTel 跨度)

### 评估器优化器(Evaluador-optimizador,Antropico)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

1. 提议者生成输出──
2.  evaluación de los resultados.
3. 改进, hasta que el evaluador determine por

Este es el impulso de la auto-refinancia, la 5a clase. Para cualquier proceso de inteligencia que necesite garantizar la fiabilidad, puede incorporarse a un ciclo de evaluación y optimización en el exterior.

### 2026 年最佳实践(2026 mejores prácticas)

- 评估与代码 se ponen juntos.
- Cada PR se lleva a cabo en el centro de la información.
- 按评估分数把关合并, por ejemplo 相对主要 不得回归 > 5%──
- Cada cuidado se proyecta en un caso de evaluación.
- Cada regla de aprendizaje, como Reflexión, regla de aprendizaje pro flujo de trabajo, se refleja en un caso de fracaso.

### 串联第 14 阶段(Layando la fase 14 juntos)

En la mayoría de los cursos de la fase 14 se generan casos de evaluación, en la siguiente lista se encuentran los contenidos más típicos:

| 课程 | 生成的评估用例 |
|--------|------------------------|
| 01 智能体循环（Agent Loop） | 预算耗尽、无限循环守卫 |
| 02 ReWOO | 工具失败时规划器正确重规划 |
| 03 Reflexion | 重试时应用学到的反思 |
| 05 Self-Refine/CRITIC | 裁判判定改进后的输出通过 |
| 06 工具使用（Tool Use） | 参数强制转换有效，未知工具被拒绝 |
| 07-10 记忆（Memory） | 检索引用匹配来源，过期事实失效 |
| 12 工作流模式（Workflow Patterns） | 每种模式产生正确输出 |
| 13 LangGraph | 恢复准确重现状态 |
| 14 AutoGen 参与者（Actors） | 死信队列捕获崩溃处理器 |
| 16 OpenAI Agents SDK | 护栏针对正确输入触发拦截 |
| 17 Claude Agent SDK | 子智能体结果返回编排器 |
| 19-20 基准（Benchmarks） | SWE-bench Verified 分数、WebArena 成功率、OSWorld 效率 |
| 21 计算机使用（Computer Use） | 逐步骤安全捕获注入 DOM |
| 23 OTel | 跨度发出必需属性 |
| 26 失效模式（Failure Modes） | 检测器标注已知失败 |
| 27 提示词注入（Prompt Injection） | PVE 拒绝被投毒的检索内容 |
| 28 编排（Orchestration） | 监督者路由到正确专家 |
| 29 运行时形态（Runtime Shapes） | 死信队列处理 N% 的失败 |

Si el conjunto de evaluación tiene casos de uso en cada línea, ya cubre la parte central de la etapa 14.

### 评估驱动开发的失效点 (en el caso de que el desarrollo basado en la evaluación no sea eficaz)

- **没有基线（No baseline）。** no hay una evaluación del estado normal final conocida difícil de entender, 
- **LLM 裁判缺乏事实依据（LLM-judge without grounding）。**裁判也会幻觉──采用CRITIC 模式 (第 05 课), utilizar instrumentos externos para juzgar en base──
- **对评估过拟合（Over-fitting to evals）。** evaluar la optimización de la producción en función de la utilidad práctica, en caso de cambio de uso.
- **不稳定评估（Flaky evals）。**En caso de uso no definido, se debe fijar el estado de conservación de la semilla.

```figure
ae-eval-three-layers
```

## 动手实现(Construirlo)

`code/main.py`Es el uso de un marco de evaluación ejecutiva (en inglés) para el desarrollo de un sistema de evaluación (en inglés) (en inglés)

- 带类别(marca de referencia、custom、online) de uso ejemplos
- 待测脚本化智能体──
- 评估器优化器循环:提议、判断、改进, hasta que se apruebe o se alcance el número máximo de rondas.
- CI 门禁: tasa de pasaje total, así como el retorno de la línea de base.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: cada caso de paso o fracaso 归归标志 CI 门禁裁决。

## 实际应用(Use It)

- Evaluación de los ejemplos escritos en el mismo almacén de código de inteligencia.
- Cada PR se realiza a través de CI.
- De vuelta a la historia, el proyecto ha sido un fracaso.
- continuo de seguimiento de la tasa de paso:
- Cada fallo de producción se conectará a un nuevo caso de uso.

## 交付成果(Envío)

`outputs/skill-eval-suite.md`Para la construcción de productos inteligentes, los tres niveles de evaluación incluyen el seguimiento de la entrada y el retorno de los clientes.

## 练习(Ejercicios)

1. ¿Puede pasar el ejemplo de una producción que no ha tenido éxito?
2. Para su propia área de construcción que incluye hechos, lenguaje, alcance de tres dimensiones de LLM  jueces de la normativa, para 50 sesiones de evaluación.
3. El conjunto de evaluación de los componentes de la CI, regreso >=5%  cuando el proyecto de construcción fracasa.
4. Indicador de eficiencia de trayectoria: ¿Cuántos pasos ha tomado el cuerpo inteligente en relación con el trayectorio de oro?
5. ¿Hay alguna falta? ¿Es necesario completar la falta?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 静态基准（Static benchmark） | “现成评估” | SWE-bench、GAIA、AgentBench、WebArena、OSWorld |
| 自定义离线评估（Custom offline eval） | “领域评估” | 针对产品形态使用 LLM 裁判、执行或轨迹评估 |
| 在线评估（Online eval） | “生产评估” | 会话回放、护栏告警、成本和延迟跟踪 |
| 评估器优化器（Evaluator-optimizer） | “提议—判断—改进” | 迭代直到裁判判定通过 |
| CI 门禁（CI gate） | “合并阻断器” | 评估回归时使构建失败 |
| 基线（Baseline） | “最后已知正常状态” | 用于检测回归的参考分数 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类专家最少步骤数 |

## 延伸阅读(Lea más)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Desde el principio, evaluar y optimizar
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 选基准
- [Berkeley 函数调用排行榜（Function Calling Leaderboard）](https://gorilla.cs.berkeley.edu/leaderboard.html): herramientas utilizando base
- [Langfuse 文档](https://langfuse.com/)El Consejo Europeo de Seguridad y Seguridad
