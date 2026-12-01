# 案例研究与 2026 年技术前沿(Estudios de casos y el estado del arte de 2026)

> Tres ejemplos de referencia de producción de estudio de extremo a extremo, que muestran por separado los diferentes aspectos del proyecto multiinteligente.**Anthropic Research 系统**(编排器工作者模式、15 倍代币、相对单智能体 Opus 4 提升 90.2%、彩虹部署) es un caso típico de supervisor.**MetaGPT / ChatDev**(将 SOP编码为软件工程角色专业化; ChatDev 的沟通式去幻觉; MacNet 通过DAG 扩展到1000多个智能体,arXiv:2406.07155) es un típico caso de descomposición de papeles:**OpenClaw / Moltbook**(Originalmente fue Peter Steinberger  Clawdbot lanzado en noviembre de 2025; renamed twice; hasta marzo de 2026 GitHub 获取24.70.000;本地 ReAct 循环智能体;Moltbook es una red social de puros inteligentes, en línea con unos 230 millones de cuentas de inteligentes en el año 2026.-03-10 被 Meta 收购) mostrar qué ocurrirá en la escala del grupo: surge económico 活动、提示注入风险、国家层监管(China 于 2026 3月限制在政府计算机上使用OpenClaw) 👇**2026 年 4 月框架版图：**LangGraph y CrewAI 领跑生产;AG2 es la continuación de la comunidad de AutoGen;Microsoft AutoGen 进入维护模式(并入 Microsoft Agent Framework,2026年2月发布RC);OpenAI Agents SDK es el sucesor de producción de Swarm;Google ADK(4月2025年) es el nuevo ingresante de A2A de la base de apoyo A2A;;Todos los principales frameworks ya apoyan MCP;La mayoría apoya A2A;;本课端到端阅读各案例,提炼共同模式,为下一个生产系统选择合适参考;;

**Type:** Learn (capstone)
**Languages:** Python, TypeScript
**Prerequisites:** Phase 16 的全部课程（Lessons 01-24）
**Time:** ~90 分钟

## 问题(Problema)

En el campo de la ingeniería artificial, la producción de referencias es muy pequeña. Cada uno cubre diferentes partes.

## 概念(Concepto)

### Investigación antropológica 系统(sistema de investigación antropológica)

El proyecto de investigación de la Universidad de San Francisco, en el que se desarrolló la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los proyectos de la investigación de los proyectos de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los proyectos de la investigación de la investigación de los proyectos de los proyectos de la investigación de la investigación de los proyectos de la investigación de la investigación de la investigación de los proyectos de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los proyectos de los proyectos de la investigación de la investigación de la investigación de los proyectos de la investigación de la investigación de los proyectos de los proyectos de los proyectos de la investigación de los proyectos de la investigación de los proyectos de la investigación de la investigación de los proyectos de los proyectos de los proyectos de la investigación de los proyectos de la investigación de los proyectos de los proyectos de los proyectos de los proyectos de la investigación de los proyectos de la investigación de los proyectos dehttps://www.anthropic.com/engineering/multi-agent-research-system。

关键测量结果:

- En el estudio interno evaluado, comparado con el único inteligente Opus 4 **提升 90.2%**¿Qué es eso?
- **BrowseComp 方差的 80%**¿Qué es eso?**仅由 token 使用量**解释;多智能体取胜, en gran medida porque cada niño inteligente obtiene una nueva ventana de arriba abajo.
- En comparación con un solo cuerpo inteligente,**每次查询使用 15 倍 token**¿Qué es eso?
-  Adopción**彩虹部署（Rainbow deployment）**, porque el cuerpo inteligente se ejecuta y tiene estado.

归纳的设计经验:

1. **按查询复杂度调整投入（Scale effort to query complexity）。**简单问题 → 1 个智能体、310 次工具调用; 中等问题 → 3 个智能体;复杂研究 → 10 个以上子智能体──
2. **先广后深（Broad first, then narrow）。**Se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca ampliamente, se busca en profundidad.
3. **彩虹部署（Rainbow deploys）。**Mantenga la versión de funcionamiento hasta que el cuerpo inteligente que está funcionando esté terminado.
4. **验证不是可选项（Verification is not optional）。**Observar y descubrir que, sin un papel de verificador evidente, el sistema se produce una fantasía.

Este es un ejemplo de referencia de supervisor de la producción de la escala de los trabajadores (en la sección 16 de la sección 05).

### MetaGPT / ChatDev

Clasificación de la producción de productos y servicios de la industria de la información

MetaGPT 将软件工程标准操作流程 (SOP)编码为角色提示: product manager、架构师、项目经理、工程师、QA 工程师──论文的表述是:`Code = SOP(Team)`◊ cada papel tiene un rango estrecho de especial sugerencias; rol intersectado transmite estructurado productos (PRD 文档、架构文档、代码) ◊

Las contribuciones de ChatDev son:**沟通式去幻觉（communicative dehallucination）** El equipo inteligente primero pregunta información específica, luego responde; por ejemplo, diseñar un equipo inteligente dibujar una interfaz de usuario.

MacNet: 240.67.07155) por el sitio web**DAG 将 ChatDev 扩展到 1000 多个智能体** Cada día 节点 se adapta a una forma de especialización, límite de código de comunicación 契约── por lo que puede alcanzar esta escala, es porque el camino es evidente y puede ser calculado.

design experiencia:

1. **结构比规模更重要（Structure matters more than size）。** Cuatro miembros de la organización SOP  equipo, superior a 50  cuerpos inteligentes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
2. **将交接契约写下来（Handoff contracts in writing）。**El papel entre los productos de transmisión sigue el modelo.
3. **沟通式去幻觉（Communicative dehallucination）**Por lo tanto, no hay ningún problema.
4. **DAG 比聊天扩展得更远（DAGs scale further than chat）。**El proceso se puede saber, hacer su código.

Este es un ejemplo de la especialización de los papeles (la 16a etapa la 08a) y la estructuralización de los asuntos (la 16a etapa la 15a).

### OpenClaw / Moltbook 生态(OpenClaw / ecosistema Moltbook)

Clasificación de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la Unión de la Unión de la Unión de la Unión de la Unión de la Unión de la Unión de la Unión de la Unión de los Países de los Países de los Países de los Países

- **2025 年 11 月：**Clawdbot (Peter Steinberger) fue publicado en la revista ReAct.
- **2026 年 1 月：**Un día más tarde, el nombre de la empresa fue cambiado a la de Clawdbot.
- **2026 年 2 月：**Moltbook se basa en el mismo idioma original, en forma de red social de puros inteligentes; en pocos días, hay alrededor de 2.3 millones de cuentas de inteligentes.
- **2026 年 3 月（2026-03-10）：**Meta 收购 Moltbook──
- **2026 年 3 月：**China limita el uso de OpenClaw en los ordenadores del gobierno.
- **2026 年 3 月：**GitHub de OpenClaw obtuvo más de 24.70.000 estrellas.

Si se colocan millones de cuerpos inteligentes en una base compartida, el cuerpo multi-inteligente se presenta a la siguiente cara:

- **涌现经济活动（Emergent economic activity）。**智能体 utiliza代币支付, uno al otro compra y vende y presta servicios。
- **群体规模的提示注入风险（Prompt-injection risks at population scale）。**En el material de la transmisión viral de un organismo inteligente, un malintencionado puede transmitirse en pocas horas a miles de veces entre el organismo inteligente.
- **国家层面监管响应（State-level regulatory response）。**En el transcurso de varias semanas, la regulación ha afectado a este fenómeno.

Este caso de la experiencia de diseño pertenece a la técnica, parte pertenece a la administración:

1. **群体规模多智能体是新形态（Multi-agent at population scale is a new regime）。**单系统最佳实践 (单系统最佳实践) todavía está en vigor, pero no está suficientemente
2. **提示注入是新的 XSS（Prompt injection is the new XSS）。**默认将智能体资料和跨智能体消息视为不可信输入──
3. **监管快于设计周期（Regulation is faster than design cycles）。**Para ello, se prevé la planificación.
4. **开源与病毒式规模相互放大（Open-source + viral scale compounds）。**约四个月获得24.7万星很不寻常;设计时考虑部署突发负载──

El estado de la ciudad[OpenClaw 维基百科（Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw)Además de los informes de CNBC / Palo Alto Networks, en cuanto a la base técnica, el clawdbot / OpenClaw, el almacén muestra el ciclo local de ReAct, el Open Post de Moltbook revela su estructura social superior.

### 2026 年 4 月框架版图(Pensado marco abril 2026)

| 框架 | 状态 | 最适合 | 备注 |
|---|---|---|---|
| **LangGraph**（LangChain） | 生产领跑者 | 结构化图 + 检查点 + 人在回路 | 推荐作为生产默认方案 |
| **CrewAI** | 生产领跑者 | 基于角色的团队，采用 Sequential/Hierarchical 流程 | 擅长角色分解 |
| **AG2** | 社区维护 | GroupChat + 发言者选择 | AutoGen v0.2 的延续 |
| **Microsoft AutoGen** | 维护模式（2026 年 2 月） | — | 并入 Microsoft Agent Framework RC |
| **Microsoft Agent Framework** | RC（2026 年 2 月） | 编排模式 + 企业集成 | 新进入者，值得关注 |
| **OpenAI Agents SDK** | 生产级 | Swarm 继任者 | 工具返回交接模式 |
| **Google ADK** | 生产级（2025 年 4 月） | 原生支持 A2A | Google Cloud 集成 |
| **Anthropic Claude Agent SDK** | 生产级 | 单智能体 + Research 扩展 | 参见 Research 系统文章 |

Todos los principales marcos ya están apoyados**MCP**, mayoría apoya **A2A** El acuerdo y la compatibilidad ya no son factores de diferenciación.

### Tres casos de patrones comunes en los tres casos)

1. **编排器 + 工作者（Orchestrator + workers）**El grupo de personas que se encuentran en el área de trabajo de la Universidad de San Francisco, California, se encuentra en la zona de la ciudad de San Francisco.
2. **结构化交接契约（Structured handoff contracts）**:Antropic 子智能体任务描述、MetaGPT PRD / 架构文档、OpenClaw A2A 产物──
3. **验证作为一等角色（Verification as first-class role）**: Antropico 验证人、MetaGPT QA 工程师、OpenClaw 网络内验证人──
4. **扩展依靠拓扑与基础层，而非只增加智能体（Scaling is topology + substrate, not just more agents）**El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la
5. **成本重要且需披露（Cost is material and disclosed）**15 倍 token、MetaGPT 逐角色预算、Moltbook 逐交互定价──
6. **显式安全措施（Security posture is explicit）**:Antropic 沙箱、MetaGPT 角色限制、OpenClaw 将提示注入作为已知攻击面──

### Por qué no se debe hacer una consulta para el proyecto siguiente?

- **生产研究 / 知识任务 → Anthropic Research。**拥有新上下文的子智能体更有优势──
- **工程 / 工具链工作流 → MetaGPT / ChatDev。**角色 + SOP + 交接契约。
- **具有网络效应的社交产品 → OpenClaw / Moltbook。**基础层 + 涌现经济──
- **传统企业自动化 → CrewAI 或 LangGraph**(producir, llevar a cabo, hacer funcionar)

### 2026 年技术前沿概览(El resumen de 2026 de la actualidad)

截至 2026 年 4 月, en el ámbito de la actualidad:

- **框架正在趋同（Frameworks are converging）。**MCP + A2A 支持已是基本门──交接语义是剩余的设计选择──
- **评估正在变得严谨（Evaluation is hardening）。**Pro-SWE-bench Pro、MARBLE、STRATUS 缓解基准──Pro es el actual examen de la contaminación
- **生产失败率可以测量（Production failure rates are measurable）**El sector de la economía de la Unión Europea (UE) ha salido a la luz en el marco de la campaña de CEMRI 2025 MAST, real MAS subiendo a 4186.7%―.
- **成本是核心工程约束（Cost is the central engineering constraint）。**单任务代币 成本、每次交互实际耗时、彩虹部署开销──多智能体占据精率,占优率,占落成本; este peso es la decisión comercial―
- **监管是近期输入，而非背景顾虑（Regulation is a near-term input, not a background concern）。**La acción de la Jurisdicción se realiza en un solo ciclo de implementación.

```figure
a5-orchestrator-scale
```

## 实际使用(Use It)

`outputs/skill-case-study-mapper.md`Es una habilidad, leer el diseño de sistemas inteligentes múltiples propuestos, y proyectarlos en el caso más cercano, señalando que el caso ha probado decisiones de diseño.

## 交付上线(Envío)

Principios de inicio de la producción de un cuerpo inteligente múltiple en 2026:

- **从案例开始，而非从零开始（Start from a case study, not from scratch）。**选择 Antropic Research / MetaGPT / OpenClaw 中最接近的案例并适配──
- **采用 MCP + A2A（Adopt MCP + A2A）。**跨框架可移植性有价值;协议支持免费──
- **以 SWE-bench Pro 或内部对应的 Pro 级基准测量（Measure against SWE-bench Pro or your internal Pro-equivalent）。**Verificado 已受污染──
- **支付验证税（Pay the verification tax）。**独立验证人消耗约2030%的代币预算,换来可测量正确性──
- **对长时智能体采用彩虹部署（Rainbow deploy long-running agents）。**应预期数小时运行会成为常态──
- **阅读 WMAC 2026 与 MAST 后续研究（Read WMAC 2026 and the MAST follow-ups）。**领域 desarrollo muy rápido.

## 练习(Ejercicios)

1. 完整阅读 系统文章──指出将Opus 4 换成较小模型 (por ejemplo, Haiku 4) 后,将改变的三项设计决策──
2. 阅读 MetaGPT 第 34 节(arXiv:2308.00352)。将你在领域(非软件) un SOP 编码为角色提示──这个 SOP significa cuántos papeles?
3. 阅读 ChatDev(arXiv:2307.07924)。 Identificar el mecanismo de comunicación y comunicación para hacerse realidad en un sistema multi-inteligente existente。
4. 阅读OpenClaw 和 Moltbook 相关内容──select a a group scale appear, pero no surgen en los cinco sistemas inteligentes un modelo de fracaso concreto──cómo se va a defender de la ingeniería?
5. 选择您目前的多智能体项目──三案例中,哪个案例最接近? ¿Cuáles decisiones de diseño de este caso aún no ha adoptado?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Anthropic Research | “监督者参考” | Claude Opus 4 + Sonnet 4 子智能体；15 倍 token；相对单智能体提升 90.2%。 |
| MetaGPT | “SOP 即提示” | 软件工程角色分解；`Code = SOP(Team)`。 |
| ChatDev | “智能体即角色” | 设计师 / 程序员 / 审查者 / 测试者；沟通式去幻觉。 |
| MacNet | “通过 DAG 扩展 ChatDev” | arXiv:2406.07155；通过显式 DAG 路由支持 1000 多个智能体。 |
| OpenClaw | “本地 ReAct 循环智能体” | Steinberger 的项目；截至 2026 年 3 月获得 24.7 万星。 |
| Moltbook | “纯智能体社交网络” | 230 万智能体账户；2026 年 3 月被 Meta 收购。 |
| 彩虹部署（Rainbow deploy） | “多版本并发” | 为正在运行的长时智能体保留旧运行时版本。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问再答” | 智能体向同伴询问具体信息，而非猜测。 |
| WMAC 2026 | “AAAI 研讨会” | 2026 年 4 月多智能体协调的社区焦点。 |

## 延伸阅读(Lea más)

- [Anthropic：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):监督者工作者生产参考。
- [MetaGPT：多智能体协作框架的元编程（Meta Programming for Multi-Agent Collaborative Framework）](https://arxiv.org/abs/2308.00352):SOP 角色分解。
- [ChatDev：用于软件开发的沟通智能体（Communicative Agents for Software Development）](https://arxiv.org/abs/2307.07924)El trabajo de la empresa es de gran alcance.
- [MacNet：将基于角色的智能体扩展到 1000 多个（scaling role-based agents to 1000+）](https://arxiv.org/abs/2406.07155): Basado en DAG de expansión:
- [维基百科上的 OpenClaw（OpenClaw on Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw)El tiempo de la vida.
- [WMAC 2026](https://multiagents.org/2026/):AAAI 2026 Programa Puente 多智能体协调研讨会──
- [LangGraph 文档（docs）](https://docs.langchain.com/oss/python/langgraph/workflows-agents)Producción de los líderes de la industria.
- [CrewAI 文档（docs）](https://docs.crewai.com/en/introduction): Based on the role's framework: basado en el marco de los papeles.
