# 失败模式:MAST、群体思维、单一化与级联错误(Modos de falla  MAST, pensamiento grupal, monocultura, errores en cascada)

> El sistema de referencia de 2026 es:**MAST**(Cemri 等,NeurIPS 2025,arXiv:2503.13657)  Se deriva de las 7 条 执行轨迹,测得**41–86.7% 的失败率** Tres categorías fundamentales:**规范问题（Specification Problems）**(41,77%), incluido el papel discriminatorio, la tarea definida no está clara;**协调失败（Coordination Failures）**(36,94%), incluido el fallo de comunicación, el estado de ausencia;**验证缺口（Verification Gaps）**(21.30%), incluido el examen de calidad y la falta de pruebas.**群体思维（Groupthink）**Familias(arXiv:2508.05687) más adelante incluyen: unidad de desarrollo  colisión  el mismo modelo de base                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **STRATUS**(NeurIPS 2025) El informe, utilizando un sistema inteligente especializado de análisis / diagnóstico / verificación, puede aumentar la tasa de éxito de la mitigación hasta 1,5 veces.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 13 共享记忆（Shared Memory）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）, Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）
**Time:** ~75 分钟

## 问题(Problema)

El porcentaje de fracaso en tareas reales es de 4186.7% (Cemri 等) para 2025 para 7 MAS de código abierto 测得)  Esto no puede ser por falta de más de un número de sistemas inteligentes 调试解决── fracaso tiene causas estructurales──MAST 分类体系提供类别── 本课将各类映射到具体检查,诊断和缓解模式,让这些数字不再显得任意──

La práctica de producción de 2026 es considerar el modelo de fracaso como un modelo de diseño de entrada.

## 概念(Concepto)

### Categorías de MÁST 类别(MÁST)

**规范问题（Specification Problems，占失败的 41.77%）。**智能体任务定义不够严密―― por ejemplo:

- 角色歧义: dos cuerpos inteligentes se consideran censores.
- 任务规则不足: sólo decir 总结这个, mientras que el usuario quiere un ángulo específico
- Sucesso estándares implica: el cuerpo inteligente no puede juzgar si ha tenido éxito.

缓解措施:
- 编写显式角色契约──每个智能体的提示说明它做什么,*以及不做什么*──
- Para cada tarea que se realiza, el resultado debe ser el resultado de la presentación.
- 执行前规范检查:调度前, definido por la misión de revisión del cuerpo inteligente independiente.

**协调失败（Coordination Failures，36.94%）。**通信或状态故障──

Por ejemplo:
- Dos cuerpos inteligentes no han sido compatibles con el estado de actualización compartida.
- 智能体之间消息丢失(队列失败、超时)
- 状态漂移: inteligentes A 认为任务完成, inteligentes B 仍在执行──

缓解措施:
- 具有乐观并发控制的版本化共享状态──
- 关键消息采用显式确认 (confirmación) 继续重试,直到收到确认 (confirmación) 
- 定期进行状态同步检查点,提前检测漂移──

**验证缺口（Verification Gaps，21.30%）。**No hay controles independientes para la exportación.

Por ejemplo:
- Un cuerpo inteligente afirma haber tenido éxito, pero no tiene pruebas humanas.
- 智能体链中的每环都信任前一环的输出──
- 涌现的组合行为缺少测试覆盖──

缓解措施:
- 独立验证智能体 (第 13 课) ∼ sólo lectura、独立访问来源──
- 显式交接契约:B 开始前,A de la salida debe pasar por el inspector C。
- 记录结果, para que las cosas sean analizadas después.

### 群体思维家族(Grupo de pensamiento familia,arXiv:2508.05687)

Cuando los cuerpos inteligentes se igualitan o se imitan entre sí, surgen cinco tipos de fracasos relacionados:

**单一化坍塌（Monoculture collapse）。**Igual modelo de base o entrenamiento → 相关错误──三智能体共享一个LLM,也共享其幻觉──

**从众偏差（Conformity bias）。**El cuerpo inteligente se dirige a los compañeros más grandes o más seguros de su voz, incluso si el otro es equivocado.

**心智理论不足（Deficient ToM）。**智能体不能为彼此信仰建模,协调瓦解 (¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

**混合动机动态（Mixed-motive dynamics）。**La parte de la motivación se encuentra en el centro de los resultados, pero no puede satisfacer a ninguna parte.

**级联可靠性失败（Cascading reliability failures）。**Un componente de error de modo de desencadenar dependiente de un componente de error de modo de modo de...

### 级联案例:重试风暴(Exemplo de cascada  la tormenta de retraso)

典型2026年事故模式:

```
支付服务有 10% 的请求失败
   ↓
订单智能体重试支付（采用指数退避，但做法简单）
   ↓
每次重试都进行新的订单库存检查
   ↓
库存服务承受正常值 2 倍的负载
   ↓
库存服务开始超时
   ↓
每个订单都重试库存检查
   ↓
库存服务承受正常值 10 倍的负载
   ↓
集群宕机
```

修复方式很经典:**熔断器（circuit breakers）** Cuando la tasa de error excede el valor, se retorna a la memoria o a la memoria, por ejemplo, a la cantidad de datos que se hayan almacenado en el archivo.

El interruptor es una de las pocas medidas de alivio de los fracasos de los múltiples inteligentes que pueden ser usados directamente de sistemas distribuidos, sin necesidad de modificaciones.

### Recuperar el proceso de intoxicación de memoria, revisado)

Recuerdo la 13a 课: Una ilusión de un cuerpo inteligente se convierte en un hecho en memoria compartida, 下游智能体基于受污染事实推理――Use MAST 术语说, this is a validation gap of the shared memory layer――

Los síntomas son la tasa de precisión que disminuye gradualmente. No se derrumbará, sino que se presentará dificultad para localizar la causa de la lenta desviación.

缓解措施: 仅添日志、来源追踪、不可被写入的验证者──第 13 课已介绍──

### STRATUS: para el fracaso de pruebas de inteligencia especializada (Agencias especializadas para la detección de fallas)

STRATUS(NeurIPS 2025) informe, la siguiente función puede hacer que la tasa de éxito de la mitigación se eleve a 1,5 veces:

- **检测智能体（Detection agent）。**观察症状模式(高分歧、重试突增、准确率漂移)
- **诊断智能体（Diagnosis agent）。**Según los síntomas, el MAST puede tener una raíz en el diagnóstico.
- **验证智能体（Validation agent）。** Implementar medidas de alivio, si los síntomas del control se han eliminado o no.

Este es el SRE 风格的应应应应应应用于智能体系统──三个 papeles pueden ser LLM 智能体──

### 失败模式审计 (la auditoría en modo de fracaso)

Una de las mejores prácticas del año 2026 es llevar a cabo una auditoría de modelos de fracaso cada trimestre, así como cada edición importante:

1. **轨迹样本（Trace sample）。**收集约1000 条真实执行轨迹──
2. **分类（Categorize）。**Los fracasos en cada trayectoria se proyectan en el MAST + 群体思维类别.
3. **计算分类失败率（Compute failure-by-category rate）。**¿Qué clases dominan tu sistema?
4. **排序缓解措施（Rank mitigations）。**¿Cuál es la mejor solución para eliminar los mayores fracasos?
5. **选择 2–3 项缓解措施（Pick 2-3 mitigations）。**实施, y en la próxima temporada volver a revisar.

 Continuar ejecutando esta norma, es más importante que la elección concreta  no hay auditoría, el fracaso se confunde con el ruido, siempre no se debe procesar sistemáticamente

### 系统静默失败时(Cuando los sistemas fallan en silencio)

El sistema de errores más peligroso es el de la falta de seguridad en el tiempo. El sistema de errores en el tiempo puede ser controlado. Se produce un sistema que parece razonable pero que produce errores, no puede pasar por el registro de errores. Por lo tanto, aunque la falta de verificación en el número es del 21,30%, el costo de un solo fracaso es el más alto.

应投入:
- 基于抽样的人工审查──
- 黄金数据集回归测试──
- Para realizar un control de intercambio entre las importaciones importantes.

### 失败与缓慢失败 (Fallo vs lento fracaso)

Algunos fracasos ocurren de inmediato, otros suceden de forma lenta.

Práctica de ingeniería de 2026: para el punto de enterro de los indicadores de agentes que fracasan lentamente, en la derivación se vuelve visible error previo a capturarlo; la coherencia, la reprobatoriedad, la distribución de salida de longitud, la distancia de edición entre las versiones de los cuerpos inteligentes vecinos, son indicadores de agentes útiles.

```figure
a5-retry-cascade
```

## 动手构建(Construirlo)

`code/main.py`实现:

- `FailureTaxonomy`:将模拟事故归归 MAST + 群体思维类别──
- `CircuitBreaker`El error de la tasa de error supera el valor del tiempo de apertura.
- `RetryStormSimulator`: mostrar el nivel de fracaso;
- `DetectionAgent`El método de evaluación de los síntomas de la enfermedad

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 无断器的重试风暴: inventario error暴增(模拟)
- Hay un interruptor: en el valor de la tapa, proporcionar un modo de respuesta de baja.
- 检测智能体标记该模式,并指出 MAST 类别──

## 实际使用(Use It)

`outputs/skill-mast-auditor.md`Para implementar el MAST 风格失败模式审计──轨迹 → 分类 → 缓解措施排序──

## 交付上线(Envío)

Reglas de los modelos de fracaso del medio ambiente de producción:

- **每季度进行 MAST 审计（MAST audit per quarter）。**No sólo hacer auditoría anual. Cuando el sistema crece, la distribución de clases cambia.
- **处处部署熔断器（Circuit breakers everywhere）。**Cada emisora de servicio dependiente debe tener un número de veces de error.
- **黄金数据集（Golden datasets）。**La investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de los resultados de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de
- **STRATUS 三角色（STRATUS trio）。**检测 + 诊断 + 验证智能体监控生产── desde que comenzó el examen de los cuerpos inteligentes; los síntomas son más ruidosos cuando se incrementa el diagnóstico──
- **失败预算（Failure budget）。**Por lo que se refiere a la tasa de fracaso, el Consejo de Ministros de la Unión Europea (CMI) ha decidido establecer el SLO.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`── confirma断器限制了重试风暴──改变失败值并观察权衡──
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              **缓慢失败代理指标（slow-failure proxy）**Tres paralelos: la coherencia de los cuerpos inteligentes, la descenso de la coherencia, la disminución de la coherencia, la mejora gradual de la coherencia de los cuerpos inteligentes y la producción, la simulación de la unificación de los cuerpos.
3. 阅读 Cemri 等(arXiv:2503.13657) ―― seleccionó uno de sus 7 sistemas MAS,映射前三大失败类别── ¿Cómo se compara esto con la predicción de MAST?
4. 阅读群体思维论文(arXiv:2508.05687) 指出五种模式中,哪种最难在生产环境检测提出一个代理标标
5. ¿Qué síntomas se deben controlar? ¿Qué medidas de alivio se deben tomar? ¿Cómo se puede confirmar que son efectivas?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MAST | “2026 年分类体系” | Cemri 2025；3 个根本类别 + 14 种失败子类型。 |
| 规范问题（Specification Problem） | “角色歧义” | 任务或角色定义不足，智能体不知道该做什么。 |
| 协调失败（Coordination Failure） | “状态漂移” | 智能体之间通信或同步故障。 |
| 验证缺口（Verification Gap） | “无人检查” | 未经独立验证就接受输出。 |
| 群体思维家族（Groupthink family） | “同质化失败” | 单一化、从众、ToM 不足、混合动机、级联。 |
| 单一化坍塌（Monoculture collapse） | “相同模型，相同幻觉” | 共享基础模型或训练数据导致的相关错误。 |
| 重试风暴（Retry storm） | “级联错误放大” | 一次失败触发重试，放大下游负载。 |
| 熔断器（Circuit breaker） | “按错误率快速失败” | 错误率超过阈值时断开，以默认结果短路返回。 |
| STRATUS | “事故响应三角色” | 检测 + 诊断 + 验证智能体。缓解成功率提高到 1.5 倍。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 共享记忆事实被污染，下游智能体据此推理。 |

## 延伸阅读(Lea más)

- [Cemri 等：多智能体 LLM 系统为何失败？（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)El sistema de trabajo de la empresa es el más importante de todos los sistemas de trabajo.
- [多智能体 LLM 中的群体思维失败（Groupthink failures in multi-agent LLMs）](https://arxiv.org/abs/2508.05687)Unidad de la población y los cinco tipos de sistemas.
- [STRATUS：用于 MAS 事故响应的专门智能体（specialized agents for MAS incident response）](https://neurips.cc/):NeurIPS 2025 论文集条目(检测 + 诊断 + 验证)
- [Release It!：稳定性模式（stability patterns，Nygard）](https://pragprog.com/titles/mnee2/release-it-second-edition/)El artículo se basa en el artículo de la Comisión.
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Producción de los resultados de la investigación
