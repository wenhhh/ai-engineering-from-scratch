# El paisaje de agente de codificación autónoma, 2026)

> SWE-bench Verified en no menos de tres años de 4% hasta 80,9%. El mismo Claude Sonnet 4.5 en SWE-agent v1 alcanzó el 43,2%, en el modo autónomo Cline alcanzó el 59.8%: el modelo alrededor de la estructura de la estructura es tan importante como el modelo en sí mismo. OpenHands (OpenHands) es la plataforma de licencia MIT más activa, su código-acto loop directamente en la caja de ejecución de Python 动作, en lugar de JSON 工具调调用.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(El problema)

¿Cuál es el mejor programación inteligente? ¿Cuál es la fiabilidad de la estructura de trabajo que voy a utilizar en la distribución de tareas que se ajustan al contenido de mi trabajo?

Desde 2022 hasta 2026, la industria reconoce que el marco de trabajo es esencial, incluido el proceso de planificación, el programación, la caja de trabajo, el ciclo de verificación de edición, el formato de la versión. Claude Sonnet 4.5 配 SWE-agent v1, en el banco de SWE Verified obtiene un 43,2%; el mismo modelo se introduce en el marco autónomo de la línea, obtiene un 59,8%.

Otro problema es que el rendimiento de base se acerca a la base de la base de la base de datos, puede ocultar la capacidad de retroceso de la base de datos.

## 概念(El concepto)

### Una frase para entender el SWE-bench

SWE-bench(Jimenez etc) adopta con带真实修复补丁的 GitHub 问题,要求智能体生成使测试套件通过补丁──SWE-bench Verified(OpenAI,2024) es un conjunto de 500 temas seleccionados artificialmente, eliminando las tareas模糊和有问题──SWE-bench Pro es más difícil de realizar, requiere 10 行以上 de modificaciones, actual frente del lado inteligente cuerpo tiene un puntaje de 2359%──

### 2022 → 2026 曲线实际展示了什么(Lo que la curva 2022 → 2026 realmente muestra)

- **2022**:研究模型在原始 SWE-bench 上约 ~4%──
- **2024**:GPT-4 + Devin 式框架 alrededor de ~14%;SWE-agente alrededor de ~12%。
- **2025**El agente de SWE y el agente de SWE, Claude 3.5/3.7 Sonnet, se ha incrementado hasta el 40/55%.
- **2026**:Claude Sonnet 4.5 及前沿竞争者在SWE-bench Verificado 达到 7080%+──Epoch AI 排行榜实时跟踪──

斜率 proviene de tres fuentes mutuamente acumuladas: mejor base modelo, mejor marco, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor marco, mejor marco, mejor marco, mejor marco, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor base de datos, mejor información, mejor información, mejor información, mejor información y mejor información.

### CodeAct y JSON 工具调用(CodeAct vs JSON llamadas de herramientas)

OpenHands(All-Hands-AI,arXiv:2407.16741,original OpenDevin) adopta una estructura específica: modelo no sale de un ejecutor de código JSON 工具调用, y de Python 代码, de Jupyter 风格内核在沙箱运行──智能体能在一动作中遍历文件、串联工具、捕获自身异常──

权衡如下:

- **JSON 工具调用（JSON tool calls）**Cada movimiento de una ronda; fácil de auditar; capacidad de composición limitada; seguridad por escrito, ya que cada llamada se ha realizado a través de un verificador de forma clara.
- **CodeAct**Un movimiento puede ser un proceso completo; puede ser combinado; necesita un fijo de caja; tiene que estar separado.

两种架构都已投入生产;;CodeAct 在开放平台(OpenHands、smolagents) 占主导;JSON 工具调用仍主导执行器受服务商控制的托管服务;;Antropic Managed Agents、OpenAI Assistants)

### 2026 年版图中的框架(Ecaflados en el paisaje de 2026)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### 支框架为何起主导作用 (por qué el andamio domina)

编程运行是长时程轨迹 (第 1 课), fiabilidad a través de los pasos acumulados.

1. **检索（Retrieval）**En el caso de los Estados Unidos, el número de documentos que se encuentran en el archivo de los agentes de la empresa es de aproximadamente un millón de dólares.
2. **验证器循环（Verifier loop）**Se puede obtener una diferencia de 10 puntos por encima de 100 puntos.
3. **故障遏制（Failure containment）**El mismo modelo tiene un ciclo de verificación, parece como dos productos.

### 基准和与真实分布 (saturamiento de los puntos de referencia y la distribución real)

OpenHands Autors y Epoch AI han señalado,SWE-bench Verified tiene un simple tarea final: 500 题 161 题 sólo necesita 12 行修改──高分部分由此驱动──SWE-bench Pro 限定 10 行以上修改, incluso el sistema de la primera línea también obtiene sólo 2359%──Tu distribución de producción casi definitivamente más cerca de Pro, no Verified──

En este caso, el equipo de inteligencia debe seleccionar una serie de dificultades para realizar pruebas de su propia lista de defectos de espera.

```figure
a5-scaffold-delta
```

## 实际应用(Use It)

`code/main.py`En la distribución de tareas de tipo pequeño fijo, se compara dos tipos de marcos de juguetes:

1. Cada turno de ejecutar un movimiento.**JSON 工具调用**框架。
2. Cada movimiento puede producir un pequeño fragmento de Python.**CodeAct**框架。

两者都使用模型(确定性规则),从而将框架差异与模型质量分离──输出展示,CodeAct 用更少轮次解决更多任务,代价是单动作影响范围(Blast radius) 更大──

## 交付成果(Envío)

`outputs/skill-scaffold-audit.md` ayudar a adoptar un marco preauditorio: calidad de la solicitud  existen pruebas  aislamiento de la caja  equilibrio entre la distribución y la distribución 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cuántas ramas de cada marco de trabajo se utilizan en el mismo conjunto de tareas?

2. 阅读OpenHands 论文(arXiv:2407.16741)。论文认为 CodeAct在复杂任务上优于JSON 工具调用──指出论文承认一种失效模式,用一句话说明它何时会主导生产故障──

3. Desde la falta de masaje seleccionar una necesidad de transcender dos archivos de modificación de 10 行以上的任务──估计前沿模型采用(a) JSON 工具调用、((b) Probabilidad de éxito de extremo a extremo de CodeAct 时, explicación差距──

4. SWE-bench Verified hay 161 papeles únicos 12 行任务──construir excluir su porcentaje, ¿cómo se vuelve a clasificar?

5. 阅读 OpenAI介绍 SWE-bench Verified,解释移除模糊任务的具体方法,并指出选会遗漏的一类任务──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读(Lea más)

- [Jimenez 等：SWE-bench](https://www.swebench.com/)El método de la investigación
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 选子集如何构建──
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741):CodeAct 架构与事件流设计──
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks)En realidad, no hay nada que hacer.
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)El programa de trabajo de la empresa de la industria de la información.
