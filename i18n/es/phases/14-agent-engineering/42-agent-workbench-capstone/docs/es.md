# 综合项目:交付可复用智能体工作台包(Capstone: Envía un paquete de trabajo de agente reutilizable)

> Esta sección de aprendizaje en una pequeña ruta de aprendizaje en un paquete de cualquier almacén de almacenes.`cp -r`Es decir, se puede replicar, hacer que el cuerpo inteligente pueda trabajar de manera fiable en la mañana siguiente.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se puede utilizar para el uso de la información.
- 固定结构定义(Schema) 脚本与模板,让新仓库获得已知良好基线──
- Añadir un guión de montaje de un trabajo de esta manera.
- Decidir qué contenido incluye en el paquete, qué no, y indicar de forma individual en base a ello.
-  mostrar una vez que el almacén de los auxilios inteligentes cambia, y adjuntar pruebas de la capacidad de recuperación del examinador

## 问题(El problema)

Se encuentra en Google Docs, en el que sólo se recuerda la mitad del guión de la plataforma de trabajo, cada trimestre se reedifica.

Terminando esta clase, el disco estará en el disco.`outputs/agent-workbench-pack/`, y ponerlo en cualquier almacén de objetivos.`bin/install.sh`¿Qué es eso?

## 概念(El concepto)

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### 包布局(El diseño del paquete)

```
outputs/agent-workbench-pack/
├── AGENTS.md
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json
│   ├── task_board.schema.json
│   └── scope_contract.schema.json
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py
│   ├── verify_agent.py
│   └── generate_handoff.py
├── bin/
│   └── install.sh
└── README.md
```

### 纳入与排除(Qué queda dentro, qué queda fuera)

纳入:

- 支能力的结构定义 (Schema) ∼它们就是契约──
- Estas cuatro obras se han ejecutado en el mismo tiempo.
- Cuatro documentos: Estas son las normas y los criterios de evaluación.

 exclusión:

- 项目专属任务──任务属于目标仓库看板, no pertenece al trabajo台包──
- 厂商 SDK 调用──工作台包不依赖框架──
- Introducción: el paquete se coloca junto al material de entrada existente del equipo, y no se integra en él.

### 安装器 (el instalador)

Un breve `bin/install.sh`(o `bin/install.py`):

1. No hay .`--force`时拒绝覆盖已有工作台包──
2. Se va a copiar el paquete hasta el almacén objetivo.
3. Si existe`.github/workflows/`, en el CI.
4. 打印后续步骤: rellinen la pantalla 设置验收命令 运行初始化脚本──

### 版本管理(Versión)

包携带                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `VERSION`文件──需要迁移的结构定义升级与脚本变更提升主版本; 仅文档变更提升补丁版本──目标仓库的 `agent_state.json`记录初始化时使用的包版本──

```figure
wb-pack-install
```

## 动手实现(Construirlo)

`code/main.py`En el curso junto a la formación`outputs/agent-workbench-pack/`, en el texto de la primera línea de la estructura del curso, la definición de los guiones y los documentos redactados como contenido inicial.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各种支能力所需文件并固定其版本,写入 README,印包目录树,并以退出码 0 退出──重跑具有等性──

## 实际生产中的模式 (modelos de producción en el medio ambiente)

工作台包 sólo tiene valor por medio de la división, la actualización y la falta de amistad.

**`VERSION` 是契约，不是营销。**La versión principal de la actualización requiere el estado de la mudanza, la segunda versión de la actualización requiere el control de la velocidad, la versión adicional sólo cambia el archivo.`.workbench-version`; objetivo de la versión con el paquete `VERSION`No coincide,`lint_pack.py` rechazar la entrega.`npm`¿Qué es esto?`Cargo`Y `pyproject.toml`经受十年变化的方式; el cuerpo inteligente no ha cambiado estas reglas.

**跨工具分发采用单一来源（Single Source）。**No lo hagas.`nx ai-setup`Desde una sola configuración generada`AGENTS.md`¿Qué es esto?`CLAUDE.md`¿Qué es esto?`.cursor/rules/`¿Qué es esto?`.github/copilot-instructions.md`Y MCP  servidor。包也应如此; instalador generar símbolos enlace`ln -s AGENTS.md CLAUDE.md`), hacer que un solo hecho se dé a todos los programas inteligentes.

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。** descargar debe eliminar usuario `agent_state.json`¿Qué es esto?`task_board.json`O `outputs/` Descargador de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura`AGENTS.md`(可用 `--keep-agents-md`保存); si el archivo de estado tiene cualquier cambio no presentado, entonces se niega a continuar.

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。**工作台包以 SkillKit 技能发布:`skillkit install agent-workbench-pack`Desde una sola fuente de instalación hasta 32 tipos de inteligencia artificial.

## 实际应用(Use It)

包的三种交付形式:

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`¿Qué es eso?
- **公开模板仓库。**Por el tiempo, por el tiempo.`VERSION`Control de la movilidad.
- **SkillKit 技能。**接入智能体产品, con una orden de instalación.

包是配方, cada montaje es una parte de la preparación hecha según la preparación.

## 交付成果(Envío)

`outputs/skill-workbench-pack.md`Producción de proyectos de diseño: según las reglas de la historia del equipo, haga que el alcance general del modelo de distribución se ajuste al almacén, y para el nivel de evaluación aumente la dimensión de un área especializada.

## 练习(Ejercicios)

1. Decidir cuál de las partes elegibles del quinto archivo vale la pena incluir en el paquete de normas, y explicar su base.
2. Usando Python, vuelvo a escribir el montaje y añadirlo.`--dry-run`❖ Comparar con la experiencia de uso de bash。
3. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `bin/uninstall.sh`¿Qué es lo que es imposible de hacer?
4. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `lint_pack.py`,包与 `VERSION`Inconsistencias en el fracaso.
5. 编写从手工工作台迁移到该包的操作手册──¿Qué orden de operación puede minimizar el tiempo de parada?

## 职业实践:证明一次仓库变更(Práctica de carrera: Prove One Repository Change)

打包演示只证明组装脚本能够运行并生成文件,不证明你的智能体能能完成新任务,不证明你的智能体能能能完成新任务,不证明你的智能体能能完成新任务,不证明已部署的系统能正常工作.

En el almacén que usted posee o tiene derecho a modificar, elige una pequeña tarea real, utilizando un sistema inteligente programado con el que ya tiene acceso para completar una tarea. Una función de reparación de deficiencias o una función de mejora de un sistema puede ser implementada; al mismo tiempo, instalar varios sistemas inteligentes no es parte de la práctica.

En el caso de los modelos de pruebas de trabajo, los modelos de pruebas de los siguientes enlaces se copiarán a su propio`learning-artifacts/`En el presente registro, conservar los modelos y herramientas firmados en el almacén como material de referencia.

### 1. 界定任务并选择自主度 ((1. Enmarcar la tarea y elegir la autonomía)

Utilice el marco de tareas de la clase 43 y el plan de pruebas de la clase 44.

 seleccionar un modelo de trabajo: guiar a pasos abiertos, llevar a cabo un punto de inspección, o tener un funcionamiento autónomo de los límites.

 Establecer un presupuesto de tiempo; si el sistema inteligente apoya la exposición de datos de consumo, volver a establecer Token o costos máximos                                                                                                                                                                                                                                               

### 2. 准备最小有效环境(2. Preparar el ambiente más pequeño y útil)

检索相关实现代码、调用方、测试以及本地指令──记录为何每项来源应进入上下文,以及哪些现有证据能够推翻过时笔记──不要默认加载整个仓库──

Se ha tomado una decisión clara para cada proyecto relacionado con la ampliación: habilidad, habilidad, capacidad de reproducción, MCP, herramientas, capacidad de acceso, conexión, control de determinación, plugins, capacidades de repetición de la tarea.

registrar un proyecto de ampliación que usted haya rechazado o que haya rechazado, sobre el costo de mantenimiento o de la continuación. Reexaminar un recuerdo o orden de la actualidad; cuando el documento respalda, retirarlo o sustituirlo en su propio mantenimiento, luego volver a ejecutar el control de la aplicación afectada, para confirmar que no se pierden las restricciones necesarias.

### 3. 捕获基线并实施(3. Capturar la línea de base y implementar)

En la revisión antes de la ejecución de la más cercana de los controles existentes, y mostrar el estado actual del comportamiento solicitado, la retención de órdenes, versiones, resultados y la posición de la prueba. Función no implementada también existe la línea de base: registro de la respuesta observada o el error de operación no apoyada.

让智能体在契约边界内实现──维护一个干预日志,记录每次人工纠正、权限变更或计划调整的原因──委派(Delegación)为可选项; si es realmente útil, primero aplicar el artículo 45 del derecho de propiedad y integración del contrato, en la introducción de otro trabajador.

### 4. 质疑并检验证据(4. Desafiar la evidencia)

选择能够直接观察变更表面的证明方式―― para la UI, reconstruir y revisar el camino completo del usuario bajo la amplitud de la puerta de vista relacionada; para la API, las solicitudes de inspección y la respuesta posterior a la secuenciación; para el CLI, ejecutar los comandos después de la construcción并核对退出码和输出―― en función de las tareas necesarias seleccionar los controles y explicar sus limitaciones――

Independientemente de la realización de un cuerpo inteligente, según el contrato de tareas, se escribe un resultado esperado. En una copia de una vez, el hombre introduce un resultado de error específico, por ejemplo, dejar de lado un valor ilegal o perder un segmento de respuesta obligatorio, y luego realiza el mismo examen de recepción: el examen debe por lo tanto fracasar.

Si el control sigue aprobado, primero reforzar la afirmación o el medio de observación volver a adoptarla; luego recuperar la verdad realzar y volver a ejecutar hasta que se pase, conservar estos dos títulos de ejecución.

Para la evaluación de los objetivos originales y la autorización de la modificación de los caminos de revisión final difiere (incluyendo los test posteriores a la modificación)  Pida a un colega o examinador individual que se presente en la reunión de la realización inmutable cuestionando la evidencia más débil  El juicio final sigue siendo su responsabilidad; la aceptación oral de otro organismo inteligente no constituye la prueba ejecutiva 

### 5. 演练运行与恢复 (Exercimientos de recuperación y operación de ensayo)

En una ocasión local o pre-publicación (en fase) de un ambiente de operación de un producto cambiado posteriormente.`local`¿Qué es esto?`staging`O `live`,并附上精确版本号或产品标识;; El ejercicio local sólo puede apoyar las conclusiones locales; este ejercicio no requiere el empleo de la producción ambiental;;

Seleccionar una señal de fallo relacionada con la tarea, desencadenar valores, observar ventanas y responsables, y explicar el proceso de respuesta posterior a los valores.

演练回滚到已知良好的产品,并验证此前行为是否恢复──若涉及持久化数据,需一并纳入考量只取代二进制文件未必能逆转数据变──记录任何未能验证的恢复步骤──

### 6. 改进下次运行并交接(6. Mejorar la próxima carrera y entregarlo)

El resultado final se compara con la línea de base, incluyendo el tiempo consumido, la cantidad de datos disponibles y el número de intervenciones artificiales. Una sola tarea sólo puede explicar la situación real de la tarea, no puede demostrar que el cuerpo inteligente en general es más rápido o más confiable.

借鉴第46课程方法,将一次观察的纠正沉为测试"",更小权限边界"",自动化流程或更清晰的示例"",并重新运行受影响检查――清除临时变更,留下最终分支、改文件、遗留风险以及下一步行动――, y luego de la próxima reunión, dejará la rama final, los documentos de modificación, los riesgos de la herencia y la siguiente acción――

### 人工审查评分标准(Rubrica de revisión manual)

Por favor, revise el documento de prueba, y al menos repite el examen de recepción de la que es más débil.`demonstrated`¿Qué es esto?`needs revision`O `unverified`, junto con la indicación de la evidencia y la explicación de las causas. Sólo mediante el llenado de formularios o el guión de trabajo no se pueden sustituir estas observaciones reales.

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

En la afirmación de que la tarea se ha completado, primero resolver todo el marcador.`needs revision`Las pruebas no podrán ser obtenidas.`unverified`,并相应收窄结论范围── Este conjunto de trabajos muestra su capacidad de juicio sobre tareas de ingeniería en las fronteras, y no la garantía de empleo o de la implementación en línea──

## 交付产物(Artefacto enviado)

Mantenga el paquete de trabajo de uso y el que haya completado.[career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md)副本── Este modelo va a incluir el marco de tareas, el plan de ejecución, el certificado de ejecución, el registro de revisión, la recuperación de los ejercicios y el enlace en un estudio de casos que se pueda examinar──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读(Lea más)

- 阶段 14 · 31 hasta 14 · 41  包中包含的每项支能力
- [SkillKit](https://github.com/rohitg00/skillkit) En 32 tipos de IA  inteligentes instalar esta habilidad
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) 面向六种工具的单一来源生成器  面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/) 包的路由入口必须实现的要求
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness)  等效工作台包的参考实现
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30  消费包中验证关卡的评估驱动智能体开发
- 阶段 14 · 41  El paquete de mejoras de la anterior a la posterior comparación con el
