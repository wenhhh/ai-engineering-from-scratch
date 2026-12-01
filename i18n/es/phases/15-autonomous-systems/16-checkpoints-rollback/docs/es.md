# 检查点与回滚(Puntos de control y retroceso)

>  Cada paso de la transferencia de estado del mapa de trabajo debe ser perdurable.  El proceso de trabajo se derrumba  La fecha de finalización del contrato, otro proceso se toma de la última inspección.  Los objetos duraderos Cloudflare pueden mantenerse en estado durante horas o incluso semanas.  La propuesta previa se presenta.  La sección 15) requiere que cada operación desarrolle un plan de control y control, luego de que se forme un ciclo de control.  La sección 14 de la Ley de la UE sobre IA requiere que el sistema de control de alta riesgo sea vigente. En la práctica, esto significa que el control de los puntos debe ser consultable  El control y control deben pasar por el ejercicio.  La mayor dificultad para evitarlo es: la falta de control y los controles previos, cuando se descubre un problema de prueba y ejecución de los controles de seguridad de la operación.  La aplicación de este tipo de controles puede ser aprobada. 

**Type:** Learn
**Languages:** Python（标准库，检查点与回滚状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 15（先提案后提交，Propose-then-commit）
**Time:** ~60 分钟

## 问题(El problema)

持久执行 (第 12 课) 让智能体能在崩后恢复;先提案后提交 (第 15 课) 让批准操作有可查看的. 持久执行 (第 12 课) 让智能体能在崩后恢复;先提案后提交 (第 15 课) 让批准操作有可查看的. 让批准操作有可查看的. 持久执行 (第 12 课) 让智能体能在崩后恢复;先建议后提交 (第 15 课) 让批准操作有可查看的. 让批准操作有可查看的. 本课将两者结合起来: si la operación aprobada se ejecuta hasta la mitad de la caída, ¿qué ocurrirá después de la recuperación? ¿Cuándo debería volver a rodar, y según qué estado debería volver a rodar?

El sistema de conexión real es diferente:

- **LangGraph**Para transferir el estado de cada gráfico del punto de control a PostgreSQL, el proceso de trabajo se desploma, el contrato se libera, el proceso de trabajo se recupera.`interrupt()`暂停,该暂停本身也持久化.
- **Cloudflare Durable Objects**按键保持状态数小时到数周, se pondrá en conjunto el cálculo y el almacenamiento de las acciones aprobadas.
- **Microsoft Agent Framework**En el trabajo de la API  expone `Checkpoint`Mecanismo básico, en la que se recoge la información sobre la situación de la población

En cada caso, el componente realmente efectivo es: 等键防重复执行 + 前置条件检查确认状态仍符合批准时依据 + 动作后验证确认副作用发生 + 验证失败时回滚──

## 概念(El concepto)

### Cada transición persiste)

图状态转移, es el flujo de trabajo desde un estado denominado a otro estado. 简单实现只在特定提交点持续化;生产实现则将持续每次状态转移. 如此, sólo aumenta la cantidad de inscripciones, pero puede recuperar el estado registrado de cada uno, y luego de la contratación se realiza de forma continua, la fiabilidad de los beneficios es mucho mayor que el costo.

### 租约恢复 (recuperación del arrendamiento)

Después de la caída del proceso de trabajo, el flujo de trabajo no se pierde; el arrendamiento que el proceso posee, es decir, el arrendamiento, es decir, en un período limitado de tiempo responsable de ejecutar la siguiente tarea) expira, otro proceso facilita la lectura del último punto de control y continúa la ejecución.

### 等性加前置条件 (Idepotencia más condiciones previas)

等性不够──设工作流获准余额 > $1000 时从 A 向 B 转账 $Si sólo se realiza un chequeo, se realiza una vez, es correcto. Pero si se produce un desplome entre el que se recupera, otro trabajo hace que el saldo de A se reduzca a $500.

Cada movimiento que tenga un resultado sustancial requiere:

- **幂等键（Idempotency key）**:防重复执行──: el ejecutar de nuevo
- **前置条件检查（Precondition check）**El estado de confirmación sigue cumpliendo con lo que ya se ha ratificado.

### 动作后验证 (verificación posterior a la acción)

工具返回 200不是验证──真实验证重新读取目标状态, confirmar que se produjeron efectos secundarios──模式包括:

- Datos de actualización:`UPDATE ... RETURNING *`, reafirmación de regreso a la línea conforme al estado previsto.
- 邮件发送: envío después de haber enviado un documento 检查消息 ID──
- 文件写入:回读文件并计算哈希──
- API 调用: posteriormente a los recursos de la meta`GET`¿Qué es eso?

El fracaso de la prueba significa un estado de anomalía conocido, iniciación de la rotación.

### 回滚计划(Planes de retroceso)

Previo proyecto después de presentarse (§ 15 课) de cada una de las acciones tiene un resultado sustancial.

- **带内回滚（In-band rollback）**: efectos secundarios directos reversales,`INSERT`后 `DELETE`, envío después `Send-correction-email`¿Qué es eso?
- **补偿事务（Compensating transaction）**El nuevo modelo de la SAGA 模式.
- **带外回滚（Out-of-band rollback）**El informe de la Comisión sobre la situación de la población en el país de origen de la población en el período de 1990 a 1990

La Comisión de Asuntos Exteriores de la Unión Europea (UE) ha aprobado el proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la 15 de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) en el 15 de la Unión Europea (UE) en el 15 de la Unión Europea (UE) en el 15 de la Unión Europea (UE)

### 欧盟 AI 法案第 14 条的运行解读(Ley de IA de la UE Artículo 14 lectura operativa)

Se refiere a la aplicación de la ley de seguridad social, en el marco de la cual se establece la ley de seguridad social y de seguridad social.

- 审计者可查询检查点──
- He practicado, al menos una vez de final a final de prueba.
- El registro de auditoría se mantiene después de la nueva implementación, y el punto de inspección debe proporcionar un almacenamiento permanente después de la implementación.
- 验证失败告警,而非静默写日志──

Si el trabajo se presenta en la caída, la recuperación, la realización de los efectos secundarios, pero no se verifica el proceso de recuperación, no se puede pasar el examen de la sección 14.

### 关键失效模式:重复执行(El modo de falla aguda: el doble ejecutar)

Los accidentes de producción más comunes en este campo:

1. 动作获批, 等键 k⋅
2. 提交开始,执行, volver a la escuela
3. 持久化已提交状态前崩──
4. 恢复后见已批准但未提交,重新执行
5. Se producen dos veces.

缓解: ejecutar pre-持久化进行中意图,带等键执行, sólo en el proceso de recuperación de la prueba de éxito sólo se ha marcado 已提交.

```figure
checkpoint-replay
```

## 实际应用(Use It)

`code/main.py`                                                                                                                                                                                                                                                              

## 交付成果(Envío)

`outputs/skill-rollback-rehearsal.md`Para la propuesta de trabajo, el proyecto de trabajo de la Comisión de Asuntos Exteriores de la Comisión de Asuntos Exteriores de la Unión Europea (UEA) se ha desarrollado en el marco de la investigación y desarrollo de la investigación y de la investigación.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`,验证四场景――提交中崩场景需要确认跨重试动作恰好执行一次――

2. 修改先标完成,再执行模式,让状态写入发生在动作后──重跑崩场景,测量重复动作数──

3. Para realizar acciones concretas como: 向Slack 频道发帖设计回滚计划,分类为带内、补偿、带外并解释──

4. 选择熟悉工作流,找出全部状态转移,标注持久性要求(持久化 / 不持久化),统计当前未持久化的转移──

5. ¿Cómo se puede hacer que el proceso de trabajo se desplome? ¿Cómo se puede hacer que el proceso de trabajo se desplome?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 检查点（Checkpoint） | “存档点” | 每次图状态转移都持久化 |
| 租约（Lease） | “工作进程声明” | 执行某次运行的短期声明，崩溃后过期 |
| 前置条件（Precondition） | “状态门禁” | 断言状态仍符合获准动作 |
| 动作后验证（Post-action verify） | “回读检查” | 确认副作用确实在目标系统发生 |
| 带内回滚（In-band rollback） | “直接撤销” | 用逆操作逆转副作用 |
| 补偿事务（Compensating transaction） | “SAGA 撤销” | 用新动作抵消原动作 |
| 先标记完成（Mark-as-done-first） | “状态写入顺序” | 从提交返回前持久化已提交状态 |
| 第 14 条（Article 14） | “欧盟 AI 法案人工监督” | 运行要求：可查询检查点、已演练回滚、可审计轨迹 |

## 延伸阅读(Lea más)

- [Microsoft Agent Framework：检查点与 HITL](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)El sistema de control de los servicios de transporte de pasajeros
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/)Objetos duraderos 作为状态底座──
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/):监管基线──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)El trabajo de la empresa se ha desarrollado de forma eficaz.
- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop):Code de Claude Routines 工作流形态。
