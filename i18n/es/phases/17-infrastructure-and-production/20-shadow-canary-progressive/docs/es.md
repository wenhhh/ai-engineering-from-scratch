# El programa de formación de los estudiantes de la Universidad de Canaria (LLM) se desarrolla en el ámbito de la formación de los estudiantes de la Universidad de Canaria (LLM) y se desarrolla en el ámbito de la formación de los estudiantes de la Universidad de Canaria (LLM).

> LLM ha publicado un conjunto de las partes más complicadas de la implementación de software: no hay unidad de prueba, no hay modo de deseffectos disperso, el proceso es: 1) modo de sombra, copiar la solicitud de producción al modelo candidato, registrar y comparar resultados, sin afectar al usuario; puede detectar problemas de distribución evidentes, pero no garantiza la calidad. 2) Lanzamiento de cánar, en el 10% → 25% → 50% → 75% → 100% flujo de cambio gradual, cada paso está prohibido, el seguimiento de retraso de la distribución de datos, el costo de cada solicitud, el error y la tasa de rechazo, la distribución de la salida y la tasa de usuario. 3) Se necesita una estabilidad, para realizar pruebas de valor A/B de los programas de reserva de diferencia evidente, pero no se puede eliminar completamente la incertidumbre: GPU no puede satisfacer la regla de la ejecución de los mismos modelos, la capacidad de la misma, la capacidad de recarga, la velocidad de ejecución, la capacidad de los modelos, incluso si se puede determinar un cambio de velocidad de rodaje, el porcentaje de cambios es de un 15%; pero también se puede confirmar que los cambios de velocidad de rodaje son muy pequeños, incluso en el tamaño de los modelos, se pueden realizar en un rollo de un rollo de un rollo de un rollo de un rollo de un rollo de un rollo de un rollo de un rollo de un rollo de un rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo de rollo

**Type:** Learn
**Languages:** Python（标准库，简化的金丝雀推进模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 21（A/B 测试）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分影子模式 (en inglés)                                                                                                                                                                                                                                                          
- 列出五项 LLM                                                                                                                                                                                                                                                            
-  Explicar por qué la incertidumbre de LLM (más del 15%) ha cambiado el significado de la publicación  estabilidad.
- Diseñar un camino de vuelta completado en pocos segundos, es decir, una estrategia de cambio, en lugar de pasar unas horas en volver a implementarlo.

## 问题(El problema)

Usted publicó un nuevo modelo. Los comentarios de la red mostraron que la tasa de precisión aumentó un 3%, por lo que se ha activado directamente en la producción.

Estas situaciones se pueden evitar. El modelo de sombra puede aumentar el 40% de los costos antes de que cualquier usuario vea un nuevo modelo.

## 概念(El concepto)

### 影子模式(modo de sombra)

候选模型 recibe la misma solicitud que el modelo de producción;输出只记录, no regresa al usuario, por lo tanto no afecta al usuario.

- 输出内容, con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción en comparación con la producción.
- 词元数量, para calcular la diferencia de costes.
- 延迟── en el momento.
- 拒答与错误──

Puede detectar costos altos, degradaciones de longitud, cambios de rechazo y errores de funcionamiento claros, pero no puede detectar la diferencia de calidad que el usuario puede percibir.

### El lanzamiento de Canarias

En el marco del bloqueo de restricciones de tráfico, el proceso típico es de 1% → 10% → 25% → 50% → 75% → 100%.

1. **延迟分位数（latency percentiles）**P50、P95、P99。 incumplimiento de las condiciones:
2. **每请求成本（cost per request）**El costo de la inversión en el mercado de la Unión Europea es de un 20% superior a la base de la inversión en el mercado de la Unión Europea.
3. **错误与拒答率（error / refusal rate）**5xx 加显然拒答──违规条件: alcanzar el nivel de base 2 veces──
4. **输出长度分布（output length distribution）**La distribución ocurre con la variación.
5. **用户反馈率（user-feedback rate）**• Posibilidad de trabajo: alcanzar el nivel de base de 1,5 veces.

### La no determinación es la nueva variación)

Las mismas entradas producen diferentes salidas.

- GPU 浮点运算不满足结合律, diferentes lotes de浮点归约顺序不同.
- 批大小变化, la misma propuesta puede estar en 128 请求或 16 请求的批次中.
- 采样, temperatura >0

Los resultados de la medición muestran que en el mismo conjunto de evaluaciones, la tasa de precisión de variación entre diferentes operaciones alcanza el 15%. La estabilidad de la emisión significa que el indicador está en el rango de variación esperado, en lugar de ser completamente el mismo que el de la base.

### 成本是变量 (el costo es una variable)

El modelo de efecto es bueno 20%, pero el uso por vez puede costar 3 veces.

### El rol es un instrumento clave.

- 策略开关(功能开关系统): el porcentaje de cambios en la configuración, pocos segundos en el momento de completarse.
- 模型固定(注册表摘要): el modelo fijado no se actualizará automáticamente.
- 回滚 = 恢复开关 + 将固定摘要设回上一版本──应花几秒,而不是几小时──

Si tu servicio tiene que ser reimplementado para volver a funcionar, debe ser mejorado y luego publicado.

### 工具( herramientas)

**Argo Rollouts**- ¿ Qué ?**Flagger**• Cuernos de control de entrega progresiva, que pueden ser integrados por el sistema de control de Istio/Linkerd.

**Istio 加权路由（Istio weighted routing）**: en la red de servicios

**KServe / Seldon Core**:内置金丝雀能力的模型服务──

**功能开关（feature flags）**Lanzamiento:Darkly、Flagsmith、Unleash──切换策略,无需重新部署──

### Indicador de frecuencia de inspección

De acuerdo con el tamaño del tráfico, cada 515 minutos revisar una vez a la vez 

### A/B 步骤可选(El paso A/B es opcional)

Si el nuevo modelo es claramente diferente, por ejemplo, el comportamiento, la curva de costos o el cambio de voz, debe realizarse un A/B de 50% de tráfico después de que el usuario haya aprobado. Si es una versión mejorada del mismo comportamiento, entonces el proceso de aprobación de un nuevo modelo puede progresar directamente al 100%.

### 应记住的数字(Números que debes recordar)

- La industria de la pesca en el mar Mediterráneo
- Límites de incertidumbre: la misma entrada en diferentes operaciones tiene un máximo de 15% de variación.
- 五项金丝雀指标:延迟、成本、错误与拒答、输出长度、用户反──
- 成本门禁:比基准高20%以上即违规──
- De vuelta: unos segundos, no unos minutos.

```figure
i4-canary-ramp
```

## 动手使用(Use It)

`code/main.py`模拟注入退退后金丝雀发布,报告发布在哪个阶段停止,以及触发哪个门禁.

## 交付成果(Envío)

本课产 出  `outputs/skill-rollout-runbook.md` Se basa en el modelo de candidato, el modelo de base y la tolerancia al riesgo, el diseño de las imágenes →

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿En qué etapa cesará?
2. La tasa de precisión de nuevos modelos se ha incrementado en un 3%, pero el costo por solicitud ha aumentado en un 18%. ¿Debería ser publicado?
3. Design de extremo a extremo en menos de 60 segundos, lista de infraestructura necesaria 
4. Su evaluación muestra un índice de incertidumbre de ±7%... ¿Cómo establecer un índice de incertidumbre para evitar el error? ¿Qué tipo de frecuencia se utiliza?
5. El modelo de sombra entra en el mercado de la moda y se encuentra en un 40% de crecimiento de la producción.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 影子模式（Shadow mode） | “复制给新版本” | 将请求发给候选版本用于记录，不影响用户 |
| 金丝雀（Canary） | “渐进流量” | 在门禁约束下逐步向用户发布 |
| 门禁（Gates） | “发布检查” | 阻止继续推进的指标阈值 |
| 非确定性（Non-determinism） | “LLM 波动” | 无法彻底消除的跨运行差异 |
| 策略开关（Policy flag） | “切开关回滚” | 配置层回滚，耗时几秒而非几小时 |
| 模型固定（Model pin） | “注册表摘要” | 对模型版本的不可变引用 |
| Argo Rollouts | “K8s 渐进发布” | Kubernetes 原生金丝雀与回滚控制器 |
| KServe | “推理 K8s” | 提供金丝雀基础能力的模型服务 |
| Istio 加权路由（Istio weighted） | “网格分流” | 服务网格流量拆分器 |

## 延伸阅读(Lea más)

- [TianPan：在不破坏生产环境的前提下发布 AI 功能](https://tianpan.co/blog/2026-04-09-llm-gradual-rollout-shadow-canary-ab-testing)
- [MarkTechPost：安全部署机器学习模型](https://www.marktechpost.com/2026/03/21/safely-deploying-ml-models-to-production-four-controlled-strategies-a-b-canary-interleaved-shadow-testing/)
- [APXML：高级 LLM 部署模式](https://apxml.com/courses/mlops-for-large-models-llmops/chapter-4-llm-deployment-serving-optimization/advanced-llm-deployment-patterns)
- [Argo Rollouts 文档](https://argo-rollouts.readthedocs.io/)
- [Flagger 文档](https://docs.flagger.app/)
