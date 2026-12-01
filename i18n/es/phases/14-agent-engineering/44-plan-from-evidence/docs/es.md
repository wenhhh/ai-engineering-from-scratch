# 构建有证据支的执行计划 (Construir un plan de ejecución basado en la evidencia)

> El plan no es una lista de espera más bonita, sino una gráfica de dependencia: cada cambio tiene una razón, cada punto final tiene pruebas de finalización.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 43 课
**Time:** 约 65 分钟

## 学习目标 (Objetivos de aprendizaje)

- La tarea de la organización de la organización de proyectos de trabajo se debe a que el proyecto de trabajo esté preparado y esté a punto de ser completado.
- Usar la dependencia y no la narración de los sucesos.
- 编辑前检测 falta de hechos、 desconocida dependencia y círculo
- 区分可同时运行与必须等待的步骤──

## 智能体计划为何失败 (por qué los planes de los agentes fracasan)

薄弱计划只是 para el futuro en el tiempo de repetir la solicitud:

1.  Actualizar la API 
2. 添加测试──
3. 更新文档── y ahora mismo.

Esta lista no explica qué investigaciones han descubierto, por qué deben modificarse estos documentos, qué acuerdos deben cambiar primero, ni qué trabajos pueden desarrollarse.

Un plan fiable requiere de cinco cosas para cada proyecto:

| 承诺 | 用途 |
|---|---|
| 标识符（Identifier） | 依赖与交接中的稳定引用 |
| 变更（Change） | 最小行为或契约变更 |
| 依据（Evidence） | 支持变更的仓库事实 |
| 依赖（Dependencies） | 必须先成立的工作 |
| 证明（Proof） | 关闭工作项的确切检查 |

## 先规划契约,再规划实现 (Planar el contrato antes de su ejecución)

Cuando muchas partes dependen del mismo comportamiento, se debe definir el mismo. Así, el ensayo, la realización, el archivo y la integración pueden compartir un pacto, evitando que cada uno de ellos forme una versión conflictiva.

```mermaid
flowchart LR
  C[契约] --> I[实现]
  C --> D[文档]
  I --> G[集成关卡]
  D --> G
```

图 muestra seguridad并发: acuerdo fijado después, realización con el archivo puede ser promovido simultáneamente, integración espera ambas partes.

## 证据改变计划(Evidencia cambia el plan)

仓库证据不是装饰,应能改变工作:

-  no se necesitan más nuevos extractos en el plan de funciones auxiliares existentes
- 兼容性测试迫使计划增加迁移步骤──
- 部署约束使数据模式 (Schema) 变更 (Schema) 变更) debe ser transferido a otra tarea.
- Public Response Type Change Implementation y el orden de los archivos

Si la evidencia no puede cambiar el plan, es muy probable que no sea la base de la decisión.

## 为中断设计(Diseño para la interrupción)

编程智能体会话会意外结束――可恢复计划的工作项足够小,让另一次会话能判断:

- 哪项已完成;
- 哪项证明已运行;
- ¿Qué productos han cambiado?
- 哪些 dependencias ya han sido desactivadas;
- Siguiente trabajo de seguridad es ¿qué...?

No sólo en el chat en el cuadro de selección en el estado de codificación.

## 计划验证(Validación del plan)

En la actualidad, el plan de rechazo en ejecución se ha ejecutado en el siguiente caso:

- 标识符重复;
- 工作项没有依据;
- 工作项没有完成证明;
- Depende de los trabajos desconocidos;
- 图中存在环路;
- En relación con la incertidumbre resuelta, ya se ejecutó el primer movimiento irreversible.

El último punto es el examen de la máquina.

## 动手实现(Construirlo)

`code/main.py`Para el trabajo, la construcción, la verificación, el uso de la extensión de la orden de cálculo de la ejecución de las ondas de ejecución,并写入 `outputs/evidence-plan.json`¿Qué es eso?

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Muchas de las acciones de la organización se han desarrollado en el marco de la organización de la organización.

## Con el programa inteligente con el uso de un agente de codificación)

让智能体在修改文件前产出计划──审查三件事:

1. Cada camino y comportamiento tiene un credencial de almacenaje.
2. Cada trabajo tiene una prueba de finalización clara.
3. El trabajo se prolongará costoso o irreversible hasta que se resuelva la incertidumbre de su dependencia.

批准 es el plan, y no la promesa de 会小心的含糊.

## 练习(Ejercicios)

1. Añadir un proyecto de migración que requiere aprobación artificial.
2. 创建环路,并解释其背后隐藏的产品分歧──
3. Se separa un trabajo que contiene dos órdenes de prueba.
4. Añadir una que pueda funcionar en la segunda ola y no se trate de dos proyectos de trabajo existentes.
5. Se planea hacer un rendimiento para Markdown, mientras que se mantiene JSON para la fuente de hecho.

## 延伸阅读(Lea más)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir las relaciones entre objetivos, normas, consenso y desarrollo.
- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discutir sobre la descomposición del riesgo y no el desarrollo de un ordenamiento de orden lineal fijo.

## 保留产物 (Lo que guardas)

Mantener`outputs/evidence-plan.json`¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡
