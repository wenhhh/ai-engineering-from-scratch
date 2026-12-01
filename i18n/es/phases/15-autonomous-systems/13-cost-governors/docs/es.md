# 动作预算、代上限与成本控制器(Presupuestos de acción, límites de iteración y gobernadores de costes)

> Un grupo de empresas de la industria electrónica de tipo inteligente habilitando las habilidades de seguimiento de pedidos, de licenciatura en Ingeniería en Ciencias de la Información y de la Información.$1,200 跳至 $4,800── esto no es un error de precio, sino que el sistema inteligente encuentra un nuevo ciclo y sigue gastando dinero──Microsoft Agent Governance Toolkit (WEB`max_tokens`、 cada tarea palabra con el presupuesto de dólares、 diario/ mensual límite 代上限、分层模型路由、提示词缓存、上下文窗口化、昂贵动作上的 HITL 检查点、超预算紧急停止。Antropic Claude Code Agent SDK 以不同名称提供同类机制──金融速率限制,例如 10 分钟超过 >$50 即切断访问,比月度上更快捕获循环──

**Type:** Learn
**Languages:** Python（标准库，分层成本控制器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 12（持久执行，Durable execution）
**Time:** ~60 分钟

## 问题(El problema)

El mal resultado de los robots es una mala respuesta, el mal ciclo de los inteligentes es una mala cuenta. El sector de la industria ha denominado este modelo de fallo como 钱包拒绝服务 (Denial of Wallet) :

La solución no es establecer un valor numérico, sino establecer límites de múltiples niveles en diferentes escalas y dimensiones de tiempo: cada solicitud, cada tarea, cada hora, cada día, cada mes. Se diseña un buen sistema de control, que puede detectar en unos minutos un ciclo de desacondicionamiento, en unas horas detectar una cantidad persistente de sobresalvos, en un día descubrir los costos que trae la publicación de una nueva versión.

Es un curso de ingeniería: matemáticas simples, equipo fracaso en ejecutar el código.

## 概念(El concepto)

### 成本控制器(La pila de gobierno de costos)

1. **每请求 `max_tokens`。**简单直接, evitar que el uso único genere un tiempo ilimitado.
2. **每任务词元预算。**整次运行不超过 N 词元, hasta el límite de duro parada.
3. **每任务美元预算。**El presupuesto es el mismo, pero con la moneda.`max_budget_usd`¿Qué es eso?
4. **每工具调用上限。**Último N veces `WebFetch`¿Qué pasa?`shell_exec`Y así.
5. **迭代上限（`max_turns`）。**limitando el ciclo de la inteligencia, evitando el ciclo de la idea ilimitada.
6. **每分钟 / 每小时 / 每日 / 每月上限。**滚动窗口, en diferentes medidas de tiempo capturar las fugas
7. **财务速率限制。**Por ejemplo, 10 minutos de gasto superior a $50, corte de visita, en el mes límite de inicio de la captura de ciclo de quemar dinero.
8. **分层模型路由（Tiered model routing）。**默认小模型, sólo en los clasificadores se cree que las tareas necesitan un modelo mayor de nivel.
9. **提示词缓存（Prompt caching）。**系统提示词和稳定上下文存存于服务商缓存,重发词元成本接近零──
10. **上下文窗口化（Context windowing）。**通过压缩/摘要将活跃上下文保持在值下, directamente reducir el costo de la palabra.
11. **昂贵动作上的 HITL 检查点。**已知昂贵动作前,如长工具调用、大下载、高价模型升级, requiere humanos
12. **预算超限紧急停止。**任一上限触发,会话停止;记录上限,并要求独立重新启动路径──

### ¿Por qué necesita而非单一上限(¿Por qué la pila, no un gorro)

单一月度上限只能在钱包耗尽后捕获失控智能体;单请求上限不能捕获会话级问题──不同失效模式需要不同时间度:

- **失控循环**(困在 5 秒重试中): por la velocidad de captura limitada
- **缓慢泄漏**(para cada tarea de trabajo aproximadamente para la expectativa ~ 2x): por captura de la máxima cantidad de cada día.
- **有问题的发布**(nova versión utiliza 5x 词元): de cada semana / cada mes captura de la máxima limitación.
- **合理激增**(Real Needs and Not Errors): por el día / día

### 运行框架预算接口(Una superficie de presupuesto de aprovechamiento)

Claude Code Agent SDK Public Documentation ofrece:

- `max_turns`Por lo tanto, no hay ninguna diferencia.
- `max_budget_usd`: USD 上限,超限 Suspende la reunión.
- `allowed_tools`- ¿ Qué ?`disallowed_tools`El artículo 1 del Reglamento (UE) n.o 1095/2013 se aplica a las empresas de la Unión Europea.
- 工具使用前的子, para la auto-definición de los costes de cálculo.

Estos límites deben ser combinados con los niveles de derecho.`max_budget_usd`de la `autoMode`El sistema de control de los costes y de la evaluación de los costes son dos problemas independientes.

### 欧盟 AI 法案与 OWASP Agents Top 10

El proyecto de ley de la UE sobre inteligencia artificial (AI) se ha desarrollado en el marco de la aplicación de la ley de inteligencia artificial (AI) y de la ley de la UE sobre inteligencia artificial (AI).

### 已观察到的 $1,200 → $4.800 casos observados$1,200 → $4.800 casos)

El caso real en Microsoft documentos: después de aumentar el E-commerce Smart Body Tool, el costo mensual aumentó hasta el cuatro veces el original. El Tool permite que sea en cada sesión de sesiones de la ronda de pedidos estado.

```figure
cost-governor-stack
```

## 实际应用(Use It)

`code/main.py`模拟有无分层成本控制器的运行――智能体几轮后漂移到轮询循环;分层在速度窗口内捕获它,而单一级上限只需几天后触发――

## 交付成果(Envío)

`outputs/skill-agent-budget-audit.md`审计拟议部署的成本控制器, marcado por la falta de nivel

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar la limitación de velocidad en el trayecto de la ronda, la limitación de velocidad de la ronda, la limitación de la medida de la escala, la limitación de la cantidad de capturas y los gastos.

2. Por ejemplo, el uso de un dispositivo de diseño de la red de navegación de Internet es un problema que se debe a la aplicación de la red de navegación de Internet.

3. 阅读Microsoft Agent Governance Toolkit 文档, listar cada límite, mapear hasta el ciclo de descontrolaciones, lentas fugas, problemas de publicación, aumento de la cantidad de datos.

4. Para una tarea real, durante toda la noche, se realizará una evaluación del coste de la operación, por ejemplo, se realizará una clasificación y un tratamiento inicial de los 50 problemas en el almacén.`max_budget_usd`设为点估计的2x,并解释为什么采用2x──

5. El código de Claude `max_budget_usd`按会话累计成本触发. 设计外部补充速率限制: ¿Qué es el proceso de corte, cómo reactivarse?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 钱包拒绝服务（Denial of Wallet） | “失控账单” | 智能体循环产生花费，没有上限阻止 |
| max_tokens | “每请求上限” | 单次补全大小上限 |
| max_turns | “迭代上限” | 会话内智能体循环迭代上限 |
| max_budget_usd | “美元紧急停止开关” | 会话成本上限，超限中止 |
| 速率限制（Velocity limit） | “速率上限” | 短窗口花费限制，例如 $50 / 10 分钟 |
| 分层路由（Tiered routing） | “小模型优先” | 默认廉价模型，仅分类器认为需要时升级 |
| 提示词缓存（Prompt caching） | “缓存系统提示词” | 服务商缓存使重发词元成本接近零 |
| HITL 检查点（HITL checkpoint） | “人工批准门禁” | 昂贵动作前需人类点击 |

## 延伸阅读(Lea más)

- [Anthropic Claude Code Agent SDK：智能体循环与预算](https://code.claude.com/docs/en/agent-sdk/agent-loop)¿Qué es esto ?`max_turns`¿Qué es esto?`max_budget_usd`、 herramientas permiten la lista―
- [Microsoft Agent Framework：人在回路与治理](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)El costo de la producción de los productos de la industria de la producción
- [Anthropic：Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)El servicio comercial tiene un control de costes.
- [Anthropic：提示词缓存（Claude API 文档）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)El mecanismo de almacenamiento
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)El costo de la energía inteligente es el mismo que el costo de la energía.
