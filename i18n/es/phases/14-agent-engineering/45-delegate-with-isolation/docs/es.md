# 通过隔离与合并契约委派智能体工作(Agencia delegada Trabajo con contratos de aislamiento y fusión)

> Sólo trabajan independientemente de uno al otro, y hacen inteligentes para ahorrar tiempo real.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 39、44 课
**Time:** 约 70 分钟

## 学习目标 (Objetivos de aprendizaje)

- ¿Es razonable el juicio del comité de la verdadera independencia?
- Para cada trabajador se distribuye el derecho de propiedad de los documentos de exclusiva y la prueba de la determinación.
- Según el cálculo ejecutado en la siguiente.
- 设计合并契约,安全组合智能体工作──

## 并行性检验 (La prueba de paralelismo)

No se debe utilizar más inteligencia para cumplir con al menos una de las siguientes tareas:

-  dos encuestas pueden responder independientemente a diferentes preguntas desconocidas;
-  dos proyectos de desarrollo de documentos y convenios no relacionados;
- 审查者可检查已完成产品而不修改它;
- 缓慢的外部检查可与本地工作同时运行──

Si el cuerpo inteligente necesita los mismos documentos, la misma decisión o el mismo entorno cambiante, mantenga la línea.

## 工作单元就是契约 (Una unidad de trabajo es un contrato)

Cada uno de los equipos necesita:

| 字段 | 含义 |
|---|---|
| 目标（Goal） | 一个可观察结果 |
| 负责人（Owner） | 一个承担责任的工作者 |
| 路径（Paths） | 独占写入所有权 |
| 依赖（Dependencies） | 开始前必须完成的单元 |
| 证明（Proof） | 返回给集成者的确切证据 |
| 交接（Handoff） | 变更文件、所作决定、剩余风险 |

 Tratamiento posterior  no es un trabajo  en `app/accounts.py`En el caso de la prueba de re-examen, no se utiliza un análisis de cuenta de enfoque para demostrar que es el único.

## 隔离的三个层次(La aislamiento tiene tres capas)

1. **文件系统隔离（Filesystem Isolation）：**独立工作树或沙箱防止意外共享编辑──
2. **所有权隔离（Ownership Isolation）：**契约 prevenir que dos trabajadores estén dispuestos a editar el mismo camino.
3. **状态隔离（State Isolation）：**独立日志与输出防止 un trabajador cubrir otro de los testimonios.

文件系统隔离不能解决所有权──两个干净工作树仍可能产出冲突设计──合并契约必须在工作开始前解决共享接口问题──

```mermaid
flowchart TD
  P[已批准计划] --> A[API 工作单元]
  P --> D[文档工作单元]
  A --> H1[证明与交接]
  D --> H2[证明与交接]
  H1 --> R[只读集成审查]
  H2 --> R
  R --> G[完整验证关卡]
```

## 集成者不重做工作 (El integrador no reconstruye el trabajo)

集成者应:

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
2. 阅读证明输出,而不仅仅是工作者摘要;
3. 按依序组合变更;
4. 运行完整的跨单元关卡;
5.  rechazar la expansión del ámbito de la ocultación;
6. Para tomar nuevas decisiones, pero no para editar en silencio.

Si la integración requiere la mayor parte de los resultados del trabajador, la separación original es la errore.

## 人工与智能体角色 (Role de hombre y agente)

La Comisión no eliminará el juicio artificial. La elección de cambiar el comportamiento público, el riesgo, el poder o el costo irreversible sigue siendo artificial.

Esto es la calificación de la autonomía: el certificado y el rotolo garantizan la plena libertad, los resultados son importantes cuando se establece el punto de control.

## 动手实现(Construirlo)

实验检查路径重叠、验证依赖、计算安全执行波次,并写入 `outputs/delegation-plan.json`¿Qué es eso?

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

将文档单元改为拥有 `app/`◊ el plan debe ser bloqueado, ya que el camino y la API se superponen.

## 练习(Ejercicios)

1. La realidad se dividirá en dos unidades de trabajo independientes y un integrador.
2.  encontrar una simple y aparentemente independiente, que explique su decisión compartida
3. Añadir un sólo lector de investigación, hacer un análisis de la realidad.
4. Añadir un código de código, se modificará el conjunto de archivos con todas las unidades de código de código de código.
5. Por lo que depende de la falta de trabajo, los trabajadores definen la regla de eliminación.

## 延伸阅读(Lea más)

- [Reid Smith：契约网协议（The Contract Net Protocol）](https://doi.org/10.1109/TC.1980.1675516), sobre la distribución y el resultado de las tareas distribuidas y los informes de formalización temprana.
- [Eric Horvitz：混合主动用户界面原则（Principles of Mixed-Initiative User Interfaces）](https://dl.acm.org/doi/10.1145/302979.303030), discutir la automatización ¿cuándo debería actuar, ¿cuándo debería entregarse el control a la gente?

## 保留产物 (Lo que guardas)

Mantener`outputs/delegation-plan.json` El registro de la seguridad de cada camino, de quién es responsable, y de qué pruebas debe recibir la integración.
