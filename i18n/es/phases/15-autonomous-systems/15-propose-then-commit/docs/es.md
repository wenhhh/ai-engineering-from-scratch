# 人在回路:先提案后提交 (Hombre en el círculo: Proponer y luego comprometer)

> El consenso de personas en el año 2026 es muy específico: no es una consulta inteligente, el usuario hace clic en la aprobación, sino una propuesta previa a la presentación de una propuesta, sino que se realiza después de la presentación de una propuesta.`interrupt()`配 PostgreSQL 检查点、Microsoft Agent Framework `RequestInfoEvent`、Cloudflare de `waitForApproval()`Los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la cuadro de la investigación de la investigación de la cuadro de la cuadro de la investigación de la investigación de la cuadro de la investigación de la cuadro de la investigación de la investigación de la investigación de la cuadro de la investigación de la cuadro de cuadro de la investigación de cuadro de cuadro de cuento de cuento de la investigación de cuento de la investigación de cuento de la investigación de la investigación de cuento de cuento de cuento

**Type:** Learn
**Languages:** Python（标准库，带幂等性的先提案后提交状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 14（告警触发机制，Tripwires）
**Time:** ~60 分钟

## 问题(El problema)

En el caso de una operación frente a un cuerpo inteligente, el usuario debe decidir si se aprueba. Si se toma una decisión al instante, es muy probable que no se realice una revisión; si se sigue a un examen de pasos definidos, aunque se ralentice, el resultado es más creíble.

El modelo HITL de 2023 es un paso a paso: ¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿

El modelo de presentación de la propuesta anterior de 2026 años, HITL solicitará que se guarde hasta el almacenamiento permanente, además de datos estructurados, y requiere que se confirme claramente que se ha presentado la ejecución.`interrupt()`、Microsoft Agent Framework `RequestInfoEvent`、Cloudflare `waitForApproval()` API 名称不同, el modelo de adopción es el mismo.

## 概念(El concepto)

### La máquina del estado de la propuesta-entonces-compromiso)

1. **提案（Propose）。**智能体生成拟议动作,持久化到存储(PostgreSQL、Redis、Durable Object), incluye:
   - ¿Por qué hacer ?
   - Número de datos: ¿Qué origen lleva a la propuesta?
   - 涉及权限: ¿qué es el alcance / 文件 / 端点
   - 影响范围(Radio de explosión): peor peor situación
   - 回滚计划: cómo se puede retirar después de la presentación
   - 等键(Clé de independencia): cada propuesta única, re-presentada de nuevo a la misma documentación
2. **呈现（Surface）。**El examinador es un hombre, no un cuerpo inteligente.
3. **提交（Commit）。**明确确认,然后执行动作──
4. **验证（Verify）。**执行后回读并确认副作用──验证失败即进入已知异常状态,启动告警──

### 等键(La llave de la impotencia)

没有等键,瞬时故障后的重试可能重复执行已批准动作──例如, usuario 批准从A转账到B转账$100,网络动、工作流重试; sólo se ratifica una vez, pero se转账两次──等键将批准绑定到单一唯一副作用,第二次执行为空操作──

Este es el mismo modelo que el uso de la API de Stripe, AWS, etc.

### 持久性: proceso de retiro después de lo que todavía puede conservarse registro de la aprobación

Esperar la aprobación es un estado, no es un proceso de conservación del propio organismo.`interrupt()`Con PostgreSQL checkpoint compatibilidad de uso, no sólo depende del estado de memoria: incluso dos días después de recibir la aprobación, el estado de trabajo flujo sigue siendo completo.

### 皮图章式批准与挑战应答(Aplicaciones de sello de goma y la mitigación de los retos y respuestas)

默认 HITL 界面(批准 / 拒绝按) producir rápida pero no experimentada revisión de la aprobación.

- ¿Sabes que esto se refiere a qué recursos?
- ¿Has experimentado que el alcance de la influencia es aceptable?
- ¿Tienes planes de volver a rodar cuando fracasas?

Esto no se hace con el fin de aumentar el proceso formal, sino para forzar a completar los controles necesarios. Si el examinador no puede seleccionar algo, debe exigir una clarificación, un tratamiento por personas más adecuadas, o rechazarlo según el valor de seguridad predeterminado.

### ¿Qué hay de esencial?

No es necesario que todos los movimientos sean presentados después de la presentación de la propuesta.

- **有实质后果的动作**(始终 HITL):不可逆写入、金融交易、对外通信、生产数据库变更、破坏性文件系统操作── también se puede decir que el sistema de datos de la información es un sistema de información de información de la información de la información.
- **可逆动作**(có veces HITL): local archivos edit 预发布环境修改 有明确回滚的可逆写入──
- **读取与检查**(从不HITL): Read文件、列资源、调用只读API。

### 动作后验证 (verificación posterior a la acción)

 La operación de envío ya se ha ejecutado  no equivale a  los cambios externos esperados ya se han producido                                                                                                                                                                                                                                               `RETURNING`En la base de datos de las operaciones, o en AWS `PutObject`后调用 `GetObject`¿Qué es eso?

### 欧盟 AI 法案第 14 条(Ley de IA de la UE Artículo 14)

Se trata de un proyecto de ley que se ha propuesto en el marco de la aplicación de la Ley de Derechos Humanos de la Unión Europea (Leiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiweiwei

```figure
mx-propose-then-commit
```

## 实际应用(Use It)

`code/main.py`Usar Python 标准库实现先提案后提交状态机──JSON 文件作为持久存储,等键为(thread_id、action_signature) 的哈希──驱动模拟三种情况:正常批准、瞬时故障后重试(不得重复执行)、默认皮图章与挑战应答流程对比──

## 交付成果(Envío)

`outputs/skill-hitl-design.md`审查拟议 HITL 工作流是否符合前提议后提交形态,标记元数据、等性、验证、挑战应答缺失──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirmación de la propuesta aprobada, reprobar con registros persistentes, no volver a ejecutarse, re-

2. 给 propuestas registros aumentados `rollback`字段,模拟验证失败的执行, mostrar automáticamente触发回滚──

3. 阅读 Microsoft Agent Framework de `RequestInfoEvent`文档, encontrar API y el motor de juguete falta de los datos de la base, agregar y explicar lo que se defiende.

4. Para realizar acciones concretas como:  hacia público Twitter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

5. 选择同步批准吗 提示已足够、无需持久存储情况,解释原因及接受风险类别──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 先提案后提交（Propose-then-commit） | “两阶段批准” | 持久提案 + 明确提交 + 验证 |
| 幂等键（Idempotency key） | “可安全重试的令牌” | 每提案唯一，第二次执行为空操作 |
| 数据血缘（Data lineage） | “来自哪里” | 导致提案的具体源内容 |
| 影响范围（Blast radius） | “最坏情况” | 动作出错后的影响范围 |
| 橡皮图章（Rubber-stamp） | “快速批准” | 未真实审查就点击批准 |
| 挑战应答（Challenge-and-response） | “强制清单” | 审查者必须明确确认具体问题 |
| RequestInfoEvent | “MS Agent Framework 基本机制” | 带结构化元数据的持久 HITL 请求 |
| `interrupt()` / `waitForApproval()` | “框架基本机制” | LangGraph / Cloudflare 中相同形态的等价实现 |

## 延伸阅读(Lea más)

- [Microsoft Agent Framework：人在回路](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)¿Qué es esto ?`RequestInfoEvent`、durante la aprobación.
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/)¿Qué es esto ?`waitForApproval()`Con objetos duraderos.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):HITL 缓解长时程风险。
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/)El sistema de control de las emisiones de gases de efecto invernadero
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)El gobierno de la República de Turquía ha adoptado una política de protección de las personas.
