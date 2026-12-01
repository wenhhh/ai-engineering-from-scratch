# En el cuerpo inteligente escribir código de trabajo (en inglés)

> 编程智能体能快速实现清晰任务,也能快速实现含糊任务──速度相同,成本不同──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 31、36 课
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- En la edición anterior se solicitará la transformación en un marco de tareas de bordes.
- 区分仓库事实、假设与待遇问题──
- definición de permisos de ruta  prohibir de ruta y de certificación de aceptación 
- ¿Cuándo hay suficiente información de investigación, podemos empezar a trabajar?

## 代价高昂的失败 (El fracaso caro)

¿Es que el sistema de protección de correos es el único que pertenece a la API? ¿es el único que pertenece a la base de datos? ¿Qué tipo de error ha sido revelado? ¿permite la transferencia de la base de datos? ¿Qué prueba demuestra que el comportamiento?

El sistema de inteligencia inteligente tiene capacidad para llenar el vacío con una opción razonable.

Por lo tanto, la primera unidad de programación de trabajo intelectual no es la edición, sino que tiene un marco de tareas de la base de datos de almacenamiento.

## 任务框架 (el marco de tareas)

El marco útil contiene seis capítulos:

| 字段 | 问题 |
|---|---|
| 目标（Goal） | 哪种可观察行为必须改变？ |
| 仓库事实（Repository Facts） | 你在代码、测试、配置或历史中验证了什么？ |
| 允许路径（Allowed Paths） | 变更可以落在哪里？ |
| 禁止路径（Forbidden Paths） | 哪些内容必须保持不动？ |
| 验收证据（Acceptance Evidence） | 哪些命令或观察能够证明目标？ |
| 未知项（Unknowns） | 哪些决定仍需证据或人工判断？ |

El hecho necesita un certificado. La API para el uso de la situación de repetición 409 sólo puede indicar a los testes o procesadores existentes.

```mermaid
flowchart LR
  R[请求] --> I[检查仓库]
  I --> F[有证据的事实]
  F --> B[有边界的任务框架]
  B --> D{未知项阻碍设计?}
  D -->|是| Q[询问或调查]
  D -->|否| P[规划变更]
```

## 侦察就是寻找约束 (El reconocimiento es una búsqueda de restricciones)

No es necesario leer toda la bodega, pero debe encontrar la sección relacionada con este cambio:

1. Cuando se ha hecho el acto y su uso.
2. El más cercano de los exámenes existentes.
3. Formación de acuerdo público o de ordenamiento.
4. 管理该路径的项目目标命令──
5. 构建与验证命令──
6. 揭示本地模式的相似已完成变更──

Cuando cada proyecto de decisión se toma con una evidencia de que ya ha sido autorizado o que ya está por resolver, se puede detener la investigación.

## 未知项不是失败 (Los desconocidos no son fracasos)

Los proyectos desconocidos son la carencia de información que ya se ha identificado y incluido en la gestión; en caso de que no se confirmen, se puede sustituir directamente por esta carencia en la respuesta.

Para cada uno de los grupos de los que no se sabe:

- **可发现（Discoverable）：**仓库或运行中的系统能够回答──
- **可决定（Decidable）：**任务契约授权 inteligente cuerpo seleccionar
- **需人工（Human）：**选择会改变产品行为、成本、风险或公开兼容性──
- **延期（Deferred）：**选择在当前切片外,应纳入非目标──

智能体应继续解决可发现和授权的未知项目―― para los proyectos desconocidos que requieren artefacto,应在选择被埋入代码前暂停――

## 实现前定义验收 (Aceptación antes de la implementación)

Pre-escribir el programa de pruebas, reescribir los suplementos.

- 聚焦的单元或集成测试命令;
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 网络请求与确切响应契约;
- La medida de la capacidad de la carga
- 确认未改动无关文件的范围检查──

测试通过不是证据计划──应指明权威测试及其支持的主张──

## 动手实现(Construirlo)

实验创建 `TaskFrame`,verifications its boundaries with evidence,并写入 `outputs/task-frame.md`¿Qué es eso?

En el curso de la escuela:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Usar cuatro formas para destruir ejemplos: eliminar objetivos, eliminar un documento de hecho, permitir y prohibir el camino de superposición, eliminar órdenes de recepción, los certificadores deben rechazar cada marco por diferentes razones.

## En verdadero depósito de almacenes

要求智能体编辑前:

1. Hacer que el objetivo sea un comportamiento, no un documento.
2. 记录两三项带确实证据的事实──
3. 指定最小允许路径集合──
4. Mién definido escrito prohibitos.
5. Escribir órdenes o observaciones de tareas.
6. 列出尚未充分依据作出的决定──

框架应能放进一屏. Si se deja, las tareas pueden contener varios cambios que pueden ser verificados independientemente.

## 练习(Ejercicios)

1. Para una verdadera errore de definición de tarea en su propio almacén, pero no propone una solución.
2. 找出框架中实际上是假设的一个主张, se sustituye por pruebas.
3. Añadir una respuesta artificial y la respuesta cambiará los inconformados del contrato público.
4. Se puede separar un camino en un conjunto de seguridad mínimo.
5. En el ámbito de la aceptación de los certificados de admisión, se incluye el título de admisión.

## 延伸阅读(Lea más)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir cómo lograr los objetivos concretos y el vínculo de evolución constante.
- [Yang 等：SWE-agent，智能体与计算机接口实现自动化软件工程（SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering）](https://arxiv.org/abs/2405.15793), proveer pruebas de que el programación de inteligencia alrededor de la interfaz cambiará su eficacia.

## 保留产物 (Lo que guardas)

Mantener`outputs/task-frame.md` Es la entrada de la siguiente clase, el marco se convertirá en un plan de ejecución con pruebas.
