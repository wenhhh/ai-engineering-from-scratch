# 将模型路由用作降本基础能力 (Rutado de modelos como un primitivo de reducción de costos)

> 动态代理会评估每一个请求任务类型、词元长度、嵌入式度和信任度,将简单查询发送给低成本模型,将复杂查询升级到前沿模型──这也称为模型级联 (模型级联) 模型级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级$20/M 降至约 $0.40/M (aproximadamente a 1/50)── la disminución proviene principalmente de servicios más eficientes (fase 17 · 0409), y no de hardware── la reducción del precio puede transformarse en un aumento de la tasa de interés, evitando al mismo tiempo la retroceso del producto── el típico modelo de fracaso es el modelo de bajo costo: el 40% de las solicitudes de un modelo de bajo coste se entregan a un modelo de bajo coste, la calidad de las tareas se reduce en un 35%, pero durante todo un trimestre no se percibe── debe utilizarse en línea en un indicador de calidad, no puede depender únicamente de los análisis de calidad fuera de línea.

**Type:** Learn
**Languages:** Python（标准库，简化的级联路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 19（AI 网关）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释模型级联: primero utilizar un modelo de bajo costo y revisar la confianza, en la confianza baja tiempo de la confianza.
- 列出四种路由信号:任务分类、提示词长度、与已知高难度集合的嵌入式相似性、首次生成的自信度──
-  En función de la proporción de los objetivos y la pérdida de calidad tolerable, calcular el cálculo de la expectativa de composición.
- ntroducir que el uso de modelos de bajo coste puede aumentar el alcance de los indicadores de control de desplazamiento, es decir, la puerta de calidad en línea (en línea).

## 问题(El problema)

Su servicio por mes en GPT-5 a gastos de $80k. Los resultados del análisis indican que el 70% de las consultas son simples, por ejemplo, ¿¿Paris ahora? o reescribir esta frase🏼. El modelo de nivel de haiku sólo necesita un 3% del costo para poder tratar bien estas solicitudes.

Si se hace un 70% de la ruta a un modelo de bajo costo, un 30% de la ruta a un modelo caro, se puede mantener la calidad del producto y reducir el facturamiento alrededor del 65%.

## 概念(El concepto)

### Cuatro señales de enrutamiento)

1. **任务分类（task classification）**Se puede utilizar un modelo de clase Haiku de $0.25/M), o una similitud con los modelos de clase embedded de las categorías marcadas.

2. **提示词长度（prompt length）**Las palabras de sugerencia de más de 4K 词元往往需要前沿模型来保持连贯性──500 词元以下的提示词通常不需要──

3. **与已知高难度集合的嵌入相似度（embedding similarity to known-hard set）**Si la consulta se acerca a los tipos de dificultad de la línea de cuerdas, se eleva directamente a la línea de cuerdas.

4. **首次生成的自置信度（self-confidence from first-pass）**Si el modelo muestra una baja probabilidad de conversión, o el modelo rechaza responder, o se produce una fraseción que no se deja, vuelva a probar el modelo de primera línea. Esto aumenta el retraso de P95 de aproximadamente el 10% del flujo, pero puede ahorrar el 50% de los costes del resto del 90%.

### 三种模式(Tres patrones)

**预路由（pre-route）**:先运行分类器, aumentar alrededor de 510ms 延迟; velocidad del cuerpo más rápida──

**级联（cascade）**Primero, el modelo de bajo costo, en el que se ha creado un nivel de crecimiento de la calidad, se ha creado un nivel de crecimiento de la calidad.

**集成路由（ensemble route）**Para la selección de muestras, se ejecuta un modelo de bajo costo y un modelo de vanguardia, seleccionado por un modelo de recompensa.

### 实现(Implementación)

AI 网关(阶段 17 · 19) proporcionar un modo de trabajar.`router`配置支持回退和成本路由──Portkey 支持防护与路由──Kong AI Gateway 支持插件的路由──OpenRouter's模型市场提供推 API──

开源选择包括 RouteLLM(LMSYS)、Prompt Mule; comerciales productos incluyen No Diamond。

### La curva de precios de 2026)

| 模型级别 | 2022 年末 | 2026 年 | 变化 |
|-------------|-----------|------|--------|
| GPT-4 级别质量 | ~$20/M | ~$0.40/M | 成本降至 1/50 |
| 前沿模型（GPT-5、Claude 4） | — | ~$3-10/M | 新增档位 |

La mayor parte de la mejora proviene de la eficiencia del servicio: la etapa 17 · 0409 del contenido central se ha convertido en un coste reducido para el proveedor.

### 漂移才是真正风险 (la deriva es el verdadero riesgo)

路由将 40% de las solicitudes enviadas a un modelo de bajo costo. Seis meses después, la distribución de tareas cambia: el usuario utiliza más profundamente, los problemas planteados también son más largos.

Used en línea en línea

- Cada uno de los usuarios de la red de Internet
- Cada uno de los dos grupos de estudiantes de la universidad de la Universidad de San Francisco (UIC) tiene un número de estudiantes de la universidad de la Universidad de San Francisco (UIC) y un número de estudiantes de la universidad de la Universidad de San Francisco (UIC).
- 升级率(escalation rate): si más del 30% de las solicitudes de la clase unida necesitan ser mejoradas, indique que el modelo de bajo costo ha asumido demasiadas solicitudes。
- Cada una de las rutas de rechazo.

### 应记住的数字(Números que debes recordar)

- En el año 2026 la cifra de casos estudiados fue del 2060% (en el caso de la investigación de casos de investigación de 2060%).
- Asimismo, el nivel de competencia de la LLM se redujo en un año de aproximadamente un 10% de los LLM anteriores.
- Precios de GPT-4 级别, en comparación con el año 2022:~$20/M → ~$0,40/M:
- 级联对延迟的影响:中位数约1.2倍,升级请求约2倍 (~10% de la circulación) 

```figure
model-cascade-router
```

## 动手使用(Use It)

`code/main.py`En la carga de trabajo mixta, se simula el pre-router, la clase y la ruta de integración, y se informa de la mezcla de trabajo, la pérdida de calidad y la tasa de mejora de la clasificación.

## 交付成果(Envío)

本课产 出  `outputs/skill-router-plan.md` Se basa en la carga de trabajo y el presupuesto de calidad, seleccionar el modo de ruta y la señal.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿En qué tipo de precisión se encuentra el nivel superior al de la ruta previa?
2. El 30% de sus usuarios son usuarios empresariales, el 70% son usuarios gratuitos, el 70% son usuarios de diseño, el 30% de los usuarios son usuarios empresariales, el 70% son usuarios gratuitos, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% son usuarios de diseño, el 70% de diseño, el 70% de los usuarios de diseño, el 70% son usuarios de diseño, el 70% de los usuarios de diseño, el 70% de los cuales son usuarios de diseño.
3. ¿Debería la respuesta depender del producto, por favor, diferenciar entre el apoyo y la oposición de los motivos?
4. Utiliza OpenAI / API antropico logprobs 实现置信度检查── ¿De dónde empezarás?
5. En seis meses, la tasa de elevación pasó del 8% al 22%.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 模型路由（Model routing） | “成本代理” | 为每个请求动态选择模型 |
| 模型级联（Model cascade） | “先用便宜的，再升级” | 先运行低成本模型，置信度低时转交前沿模型 |
| 预路由（Pre-route） | “先分类” | 先运行分类器，不重复执行请求 |
| 集成路由（Ensemble route） | “并行择优” | 运行多个模型，由奖励模型选出最佳结果 |
| 升级率（Escalation rate） | “向上路由的百分比” | 级联请求中发生升级的比例 |
| RouteLLM | “LMSYS 路由器” | 开源路由库 |
| Not Diamond | “商业路由器” | SaaS 模型路由产品 |
| 漂移（Drift） | “低成本模型使用范围悄然扩大” | 分布发生变化，路由器却没有察觉 |
| 在线质量门禁（Online quality gate） | “实时检查” | 使用自动 LLM 评判抽查线上流量 |

## 延伸阅读(Lea más)

- [AbhyashSuchi：2026 年 LLM 模型路由最佳实践](https://web.archive.org/web/20260413143335/https://abhyashsuchi.in/model-routing-llm-2026-best-practices/)
- [Lukas Brunner：2026 年推理优化的兴起](https://dev.to/lukas_brunner/the-rise-of-inference-optimization-the-real-llm-infra-trend-shaping-2026-4e4o)
- [RouteLLM 论文与代码](https://github.com/lm-sys/RouteLLM)
- [Not Diamond：模型路由](https://www.notdiamond.ai/)
- [OpenRouter](https://openrouter.ai/)• proporcionar una capacidad de base de ruta.
