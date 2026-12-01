# 评估与协调基准 (Mejores de referencia de evaluación y coordinación)

> 五个 20252026年基准覆盖多智能体评估领域──**MultiAgentBench / MARBLE**(ACL 2025,arXiv:2503.01935) utilizar el KPI 评估星形 / 链形 / 树形 / 图拓;**图拓扑最适合研究**, el programa de conocimiento aumentó aproximadamente el 3% de la tasa de logro de los objetivos.**COMMA**评估多模态非对称信息协调; incluyendo GPT-4o entre los modelos más avanzados son difíciles de vencer con su base en línea.**MedAgentBoard**(arXiv:2505.12371) abarca cuatro clases de tareas médicas, y se encuentra que muchos cuerpos inteligentes no son mejores que un solo LLM.**AgentArch**(arXiv:2509.10769) 评测结合工具使用、记忆和编排的企业智能体架构──**SWE-bench Pro**(El artículo[arXiv:2509.16941](https://arxiv.org/abs/2509.16941)) contiene 1865 problemas en 41 almacenes, abarcan aplicaciones comerciales, servicios y herramientas de desarrolladores B2B; el modelo de vanguardia en Pro arriba es de aproximadamente 23%, en Verified arriba es de más del 70%, para la contaminación de datos provee pruebas reales.**64.3%**(尚無人類一手来源发布,应视为初步结果);Verdent(智能体支架) en Verified 上 达到**76.1% pass@1**(El artículo[Verdent 技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。**AAAI 2026 Bridge Program WMAC**(El artículohttps://multiagents.org/2026/）是En el año 2026 el enfoque comunitario fue establecido en base a MARBLE Indications, un conjunto de indicadores y de conocimientos, y se verificó únicamente a través del SWE-bench.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）, Phase 16 · 23 失败模式（Failure Modes）
**Time:** ~75 分钟

## 问题(Problema)

El artículo afirma que nuestro sistema multiinteligente es mejor cuando se debe preguntar: ¿Quién es mejor en qué tareas? ¿Cómo medir?

 sin base compartida,  no puede compararse significativamente con dos sistemas inteligentes múltiples. peor aún, no hay base de referencia, el modelo de primera línea puede ocurrir contaminación de datos. En el medio de 2025, el banco de SWE Verificó  ya entró en el entrenamiento 

Este curso presenta cinco criterios típicos para el año 2026, señala su contenido de medición y te enseña a leer con prudencia los criterios de evaluación.

## 概念(Concepto)

### MultiAgentBench ((MARBLE): ACL 2025

ArXiv:2503.01935── evaluar en la tarea de investigación, codificación y planificación cuatro tipos de coordinación de la estrategia de la formación de la estrella, la cadena, la forma de árbol, la figura, en función de los PIC de seguimiento del desarrollo de la parte del hito, no sólo para ver el éxito final―

测量结果:

- **图（Graph）**拓最适合研究场景,支持任意节点间相互批评──
- **链形（Chain）**Lo mejor para la tarea de codificación de la especificación de paso a paso.
- **星形（Star）**Lo que es más importante es que no se pueda hacer nada.
- Después de más de 4 cuerpos inteligentes, aparecerá**协调税（Coordination tax）**¿Qué es eso?
- **认知规划（Cognitive planning）**En los diferentes sectores, el porcentaje de logros de los proyectos ha aumentado en un 3% aproximadamente.

适用场景:希望在同等条件下比较协调拓──MARBLE 仓库https://github.com/ulab-uiuc/MARBLE）提供评估器。

### COMMA:多模态非对称信息 (información asimétrica multimodal)

覆盖智能体具有不同观察模式、必须在无法完整共享信息条件下协调的任务――报告结果令人不安:包括GPT-4o在内的前沿模型,在COMMA的智能体间协作上难以击败**随机基线（random baseline）** esto indica que la formación y evaluación de los modelos de múltiples inteligencias son insuficientes: el LLM no puede trabajar con modelos de cooperación, pero los modelos de coordinación se desmoronan

适用场景:系统涉及多模态或非对称信息协调──COMMA 无显著效果结果提醒我们:先测量,再作出主张──

### MedAgentBoard: área de presión test (Domain Stress Test)

ArXiv:2505.12371── Cuatro clases de tareas médicas: diagnóstico, tratamiento, planificación, generación de informes, comunicación con los pacientes.

发现:多智能体在大多数类别上不优于单个LLM──其优势范围有限:子任务可以明确分离时,任务分解有助;协调开销超过专业化收益时,则有害;报告生成) ⋅

适用场景: tu campo tiene un solo LLM 基线. Si la experiencia de MedAgentBoard puede generalizarse, muchos de los sistemas multiinteligentes propuestos son demasiado diseñados.

### AgenArch: arquitectura empresarial

ArXiv:2509.10769──将工具使用、记忆、编排层叠组合的企业场景──基准隔离各层贡献:增加工具帮助多少?增加记忆?增加多智能体编排?

适用场景: Usted está diseñando tecnología inteligente empresarial, necesita demostrar la necesidad de cada nivel.

### SWE-bench Pro:现实检验 (la verificación de la realidad)

ArXiv:2509.16941─41  1865  problemas en el almacén, abarcando aplicaciones comerciales, B2B  servicios y herramientas de desarrolladores─ para más tardías de entrenamiento, diseñados para**未受污染（uncontaminated）**                                                                                                                                                                                                                                                              

2026 年 4 月分数:
- Claude Opus 4.7 en Pro 上:**64.3%**(Según el informe adoptado por el grupo de coordinación de la inteligencia;尚无人类 一手来源发布,应视为初步结果)
- Verdent(智能体支架) en Verificado 上:**76.1% pass@1**(El artículo[技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。
- No utiliza el sistema inteligente, el modelo de la primera línea en el Pro arriba de la porcentaje original es de aproximadamente 2335%[SWE-bench Pro 论文](https://arxiv.org/abs/2509.16941))。

Revelación:we have gone beyond SWE-bench Verified cease to build capacity evidence──Pro es el actual examen de adquisición──Smart Body Team Support on Pro lleva a un beneficio medible (aproximadamente 3040 puntos de diferencia), es uno de los más poderosos resultados de coordinación de múltiples cuerpos inteligentes en 2026.

### AAAI 2026 WMAC

AAAI 2026 Programa Puente:多智能体协调研讨会(Trabajo sobre la coordinación multi-agente,https://multiagents.org/2026/）。这是En el 2026 muchos estudios de inteligencia artificial se centraron en la comunidad. Los artículos de admisión y los ensayos de seminario son un escenario típico de la evaluación de nuevos métodos; en la toma de decisiones de producción, en comparación con los libros de archivo, se debe priorizar la referencia a la propuesta de admisión de WMAC.

### 审慎阅读基准主张:2026年检查清单(Lea las afirmaciones de referencia con escepticismo  la lista de verificación de 2026)

Alguien afirma haber logrado resultados de multi-inteligente cuando:

1. **哪个基准、哪个划分（Which benchmark, which split）？**El SWE-bench Verified y Pro 差别很大──若数字来自不对应的划分,便无价值──
2. **污染检查（Contamination check）。**¿Es el modelo de base publicado después del final del entrenamiento?
3. **基线比较（Baseline comparison）。**Con comparación con un solo LLM, ya hay varias formas de trabajo inteligentes, y no con la versión no mejorada del mismo sistema.
4. **统计显著性（Statistical significance）。**N 次试验、p 值、置信区间──前沿模型方差较高,单次运行会误导──
5. **任务多样性（Task diversity）。**¿Una tarea o varias? La generalización es importante para la producción.
6. **成本披露（Cost disclosure）。**Cada tarea es un símbolo de tiempo real.

### Estos datos no pueden medirlo correctamente.

- **长程协调（Long-horizon coordination）。**实际持续数天的交互――当前所有基准运行时间都较短――
- **对抗韧性（Adversarial resilience）。**¿Qué ocurre cuando un cuerpo inteligente actúa mal o es atacado?
- **部署中的漂移（Drift under deployment）。**基准静态, producción distribuida se modifica.
- **成本归一化性能（Cost-normalized performance）。**La mayoría de los informes de base son de precisión original, y no de precisión por USD.

En torno a la dimensión de la verdadera preocupación, construir su propio fundamento interno, suele ser la práctica correcta.

```figure
a5-bench-gap
```

## 动手构建(Construirlo)

`code/main.py`Es una demostración no interactiva:

- En la tarea de juguete, simula 3 sistemas inteligentes múltiples.
- Se trata de un proyecto de investigación que se desarrolla en el área de la investigación.
- Desde el entrenamiento, la concentración para dejar de hacer tareas, la realización de controles de contaminación.
- 显式与随机基线相比较──
- 打印基准主张评分卡──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

 expectativa de salida: tarjeta de evaluación del sistema, que incluye la precisión original, el nivel de logro de los objetivos, el coste de las tareas individuales, el valor diferencial de las líneas de base en relación con las condiciones, así como la información de control de contaminación

## 实际使用(Use It)

`outputs/skill-benchmark-reader.md`阅读任何多智能体基准主张,并应用审查清单──输出: evaluación y limitación说明──

## 交付上线(Envío)

Productos y servicios de la industria

- **构建内部基准（Build an internal benchmark）**, reflejan la distribución de la producción real, pero no pueden sustituirla.
- Cada vez que comparamos**加入随机基线（Include a random baseline）**◊ coordinar tareas en caso de no poder superar significativamente las necesidades, tareas pueden ser definidas no.
- **报告准确率时同时报告成本（Report cost alongside accuracy）。**Los dos tipos de trabajo son necesarios.
- **每季度重建基准（Rebuild the benchmark quarterly）。**La distribución de los productos cambia; la base de producción se equivoca.
- **避免对公开基准过拟合（Avoid published-benchmark overfitting）。**Si el equipo se especializa en optimizar el SWE-bench Pro, la producción se descompone.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Encontrar el sistema de mejor costo de cada uno de los tres sistemas de simulación. ¿Es también el sistema de mayor precisión original?
2. 阅读MultiAgentBench(arXiv:2503.01935)。 En cuanto a su área de tareas, juzgar MARBLE 会推四种拓中的哪一种──用论文结果说明理由──
3. ¿Qué es concreto para que sea antipolluyente? ¿Podrá utilizarse la misma técnica para otros criterios de interés?
4. 阅读 COMMA 关于多模态协调的发现――设计一个可以加入内部基准的简单多模态协调任务――什么是有用的信号?
5. ¿Qué calificación darías a la propuesta?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MARBLE | “MultiAgentBench” | ACL 2025；采用里程碑 KPI 的星形 / 链形 / 树形 / 图拓扑。 |
| COMMA | “多模态基准” | 多模态非对称信息协调；前沿模型难以超越随机。 |
| MedAgentBoard | “领域压力测试” | 四类医疗任务；常发现多智能体并不优于单 LLM。 |
| AgentArch | “企业基准” | 工具 + 记忆 + 编排层叠组合。 |
| SWE-bench Pro | “抗污染” | 1865 个问题、41 个仓库；约 23%，相较 Verified 的 70% 以上（污染信号）。 |
| 里程碑达成率（Milestone achievement） | “部分得分” | 奖励进展、而非仅奖励最终成功的基准。 |
| 污染（Contamination） | “基准泄漏进训练” | 发布后，基准逐渐进入训练语料，分数虚高。 |
| WMAC | “AAAI 2026 Bridge Program” | 多智能体协调研讨会；社区焦点。 |

## 延伸阅读(Lea más)

- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935)La adopción de los KPI de referencia
- [MARBLE 仓库（repository）](https://github.com/ulab-uiuc/MARBLE)Para su realización:
- [MedAgentBoard](https://arxiv.org/abs/2505.12371)El número de personas que tienen una inteligencia artificial en el mundo no es de ninguna manera superior a la de las personas que tienen una inteligencia artificial en el mundo.
- [AgentArch](https://arxiv.org/abs/2509.10769)El proyecto de la empresa de la industria de la tecnología de la información.
- [SWE-bench 排行榜（leaderboards）](https://www.swebench.com/): Previo modelo de Verificado y Pro 分数──
- [AAAI 2026 WMAC](https://multiagents.org/2026/):2026 年社区焦点──
