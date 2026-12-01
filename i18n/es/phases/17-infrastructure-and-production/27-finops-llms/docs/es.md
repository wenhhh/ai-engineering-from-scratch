# FinOps de LLM:单位经济性与多租户归因(FinOps para LLM  Economía unitaria y atribución de múltiples inquilinos)

> 传统 FinOps 无法直接处理 LLM 支出――成本来自词元交易,而不是资源运行时间――标签也无法直接映射,因为 API 调用是交易,不是资产――提示词设计、上下文窗口、输出长度等工程决策同时也是财务决策――2026年实践要求从第一天就埋点三个归因维度:按用户`user_id`) para la determinación y la adquisición de asientos; según las tareas`task_id`¿ Qué es eso ?`route`1) para el coste y la prioridad de las funciones de los productos;`tenant_id`Los productos de más de un alquiler se clasifican en cuatro niveles: según el flujo de alquiler limitado, el valor para 23 veces el máximo esperado, el retorno de 429 y el retiro después; el gasto diario limitado a 1.53 veces el límite de contrato, el límite de emisión y recepción y la denuncia; el gasto z-score >4 触发紧急停关, el automático suspender y llamar al personal del equipo. El modelo de origen de la identificación de datos incluye la mayor cantidad de datos de datos de identificación y identificación de datos, la tasa de precisión más alta)  extracción de muestras  no se basa en el modelo de distribución de eventos, origen y tiempo de procesamiento  Unidad de procesamiento de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带紧急停止开关的简化成本归因模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 14（缓存）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar tradicionales etiquetas y rangos de FinOps por qué no pueden tratar directamente los gastos de LLM, y señalar tres nuevas dimensiones de la actividad:
- 列出提示词、工具、记忆、响应四个词元层, explicar por qué un único cubo de gastos cubrirá el costo―
- Por lo tanto, el proyecto de construcción de un nuevo edificio de construcción de la ciudad de Nueva York, en el que se encuentra el edificio, se encuentra en el centro de la ciudad de Nueva York.
- 选择每次已解决查询或每件产品成本作为单位指标,而不是每百万词元美元数――

## 问题(El problema)

Cuenta con $40,000, pero no sabes:
- ¿Qué alquiler gastó ese dinero?
- ¿Qué productos funcionan para impulsar el gasto?
- ¿Hay un solo usuario abuso?
- El principal factor es la expansión de la memoria.

                                                                                                                                                                                                                                                              

## 概念(El concepto)

### Tres dimensiones de atribución)

**按用户（per-user）**, usar `user_id`: quien gastó mucho dinero. para el precio de los asientos, la compra de comunicaciones y el reconocimiento de la importancia de los usuarios.

**按任务（per-task）**, usar `task_id`¿ Qué es eso ?`route`: ¿Cuánto dinero ha gastado el producto para la función?

**按租户（per-tenant）**, usar `tenant_id`El precio de la empresa es el precio de la empresa.

Desde el primer día está en la rutina de los tres.

### Cuatro capas de símbolos)

| 层 | 示例 | 典型总量占比 |
|-------|---------|---------------------|
| 提示词（Prompt） | 系统与用户输入 | 40–60% |
| 工具（Tool） | 回传给模型的工具调用结果 | 20–40%，智能体工作负载 |
| 记忆（Memory） | 先前对话或检索文档 | 10–30% |
| 响应（Response） | 模型输出 | 10–30% |

Si se colocan las cuatro capas en el mismo barril de gastos, se hace que la optimización carezca de base.

### 分级约束(Escalera de ejecución)

1. **按租户限流（rate limit）**El precio de la producción de la producción de la industria de la Unión Europea es de 2,0%.`Retry-After`El arrendatario se encontrará con restricciones, pero no recibirá cuentas inesperadas.

2. **按租户每日支出上限（daily spend cap）**El contrato se ha terminado en el año siguiente.

3. **紧急停止开关（kill switch）**En el caso de los trabajadores, el gasto en el servicio de servicios de transporte se reduce a un nivel de 5%.

### 归因模式( patrones de atribución)

- **打标签后聚合（tag-and-aggregate）**Escribir datos de la información en el archivo de datos:
- **遥测关联器（telemetry joiner）**Por ejemplo, el número de personas que han logrado llegar a la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina de la oficina
- **抽样与外推（sampling + extrapolation）**El costo de los gastos es bajo, pero se pierde el largo final.
- **基于模型的分摊（model-based allocation）**Por el contrario, el costo de la inversión de los servicios de transporte de pasajeros es el mismo que el costo de los servicios de transporte de pasajeros.
- **事件溯源（event-sourced）**:把成本作为流中的事件, como Kafka / Kinesis,实时处理──
- **实时流处理（real-time streaming）**El equipo está en segundo grado.

### 单位指标是每项成果成本(Costo por X es la métrica unitaria)

Cada millón de palabras en dólares es el número de proveedores.

- Cada uno de los costes del trabajo de los clientes se ha resuelto.
- Cada artículo generado por el costo.
- El costo de cada tarea exitosa del cuerpo inteligente.
- Cada usuario tendrá un minuto de tiempo.

Para el resultado del producto, el coste se relaciona con el resultado, de lo contrario, la optimización no tiene ningún punto.

### 成本归因链路结构(forma de rastro de la atribución de costos)

```
trace_id: abc123
  user_id: u_42
  tenant_id: t_7
  task_id: task_classify_doc
  route: model_haiku
  layers:
    prompt_tokens: 1800
    tool_tokens: 600
    memory_tokens: 400
    response_tokens: 150
  cost_usd: 0.0135
  cached_input: true
  batch: false
```

Cada vez que se utiliza, se emite este registro, archivado en el lago de datos, según cada dimensión de la concentración.

### 叠加节省的技术组合(La pila de ahorros compuestos)

组合为缓存 + 批处理 + 路由 + 网关──四者都使用时:
- L2 缓存 (阶段 17 · 14): el coste de entrada se reduce a 1/10
- 批处理 (阶段 17 · 15): 5折。
- 路由到低成本模型 (Leyda 17 · 16): el coste se reduce un 60%
- 网关效率 (阶段 17 · 19): redundancia y re-probos

El mejor resultado de superposición puede alcanzar aproximadamente el 510% del costo del simple base de cálculo. La mayoría de los equipos utilizan 23 medios, muy pocos superpongan todos los cuatro.

### 应记住的数字(Números que debes recordar)

- 归因维度: usuario, tareas, renta,
- Cuatro palabras: sugerencias, herramientas, recuerdos, respuestas.
- 紧急停止开关: gasto z-score >4
- Indicador de unidades: por cada vez que se ha resuelto el costo de la consulta, no por cada millón de palabras en dólares.
- 叠加优化:可能降至基准的约510%──

```figure
i4-spend-ladder
```

## 动手使用(Use It)

`code/main.py`模拟带三级约束的多租户 LLM 服务, inyectado en un abuso de alquiler, mostrar Stop urgent 关触发

## 交付成果(Envío)

本课产 出  `outputs/skill-finops-plan.md` Depende del producto y la escala, el diseño de la naturaleza y la clasificación de los modelos

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cómo se puede elegir el valor?
2. ¿Cuál es el primer cuadro de construcción?
3. El mayor número de arrendatarios en unidad económica es negativo.
4. 计算客服产品每张已解决工单的成本: por工单 3M词元, por día aproximadamente 800 张工单, todas las importaciones se realizan según GPT-5 缓存费率 $0.125/M(
5. ¿Es posible que el documento sea válido, cuándo se puede aceptar?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 按用户归因（Per-user attribution） | “用户级成本” | 每次调用都标记 `user_id` |
| 按任务归因（Per-task attribution） | “功能成本” | `task_id` + `route` 标识产品功能 |
| 按租户归因（Per-tenant attribution） | “客户成本” | `tenant_id`，用于单位经济性 |
| 四个词元层（Four token layers） | “成本层” | 提示词 + 工具 + 记忆 + 响应 |
| 限流（Rate limit） | “429 防护” | 网关执行的租户级上限 |
| 每日支出上限（Daily spend cap） | “每日额度” | 带告警的租户预算 |
| 紧急停止开关（Kill switch） | “自动暂停” | 支出 z-score >4 触发自动停用 |
| 每次解决成本（Cost per resolved） | “产品单位指标” | 成本关联产品结果，而非词元 |
| 遥测关联器（Telemetry joiner） | “链路到账单” | 准确率最高的归因模式 |
| 叠加优化（Stacked optimization） | “缓存、批处理、路由、网关” | 叠加节省至基准的约 5–10% |

## 延伸阅读(Lea más)

- [FinOps Foundation：AI 的 FinOps 概览](https://www.finops.org/wg/finops-for-ai-overview/)
- [FinOps School：2026 年单位成本指南](https://finopsschool.com/blog/cost-per-unit/)
- [Digital Applied：2026 年 LLM 智能体成本归因](https://www.digitalapplied.com/blog/llm-agent-cost-attribution-guide-production-2026)
- [PointFive：Azure OpenAI 中的托管 LLM](https://www.pointfive.co/blog/finops-for-ai-economics-of-managed-llms-in-azure-open-ai)
