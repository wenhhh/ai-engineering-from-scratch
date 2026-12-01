# 技能库与终身学习 (Bibliotecas de habilidades y aprendizaje permanente, viajero)

> Voyager (Wang et al., TMLR 2024) va a poder ejecutar código de habilidades (Skill) ⋅ habilidades denominadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅ recolectadas ⋅

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar los tres componentes de Voyager: cursos automáticos, currículo automático, biblioteca de habilidades, sugerencias iterativas, y su función.
- Explica por qué Voyager va a operar en espacio (Action Space) y no en orden original.
- Con la base de estándares se puede lograr el apoyo a la inscripción, la búsqueda, la combinación y el fracaso de la base de habilidades para mejorar la calidad de vida.
-  将 Voyager 模式映射到2026年Claude Agent SDK 技能和技能kit 生态──

## 问题(El problema)

Cada reunión se inicia con la capacidad de reconstruir todo el cuerpo inteligente, se cometen tres errores:

1. **浪费词元（Waste tokens）。**Cada tarea se reinicia con la misma idea.
2. **丢失进展（Lose progress）。**La corrección de la conversación A aprendido no puede ser transferida a la conversación B.
3. **无法完成长时程组合（Fail on long-horizon composition）。** Complicado tarea requiere nivel de capacidad, un solo consejo no puede ser expresado

La respuesta de Voyager es: evaluar cada uno de los recursos de uso reproducible como un fragmento de código denominado, almacenado en la biblioteca, según la comparabilidad de la búsqueda, con otros conjuntos de habilidades, y según la ejecución de la contraste de mejoras.

## 概念(El concepto)

### Tres componentes)

Voyager ((arXiv:2305.16291) alrededor de los siguientes componentes organización inteligente:

1. **自动课程（Automatic curriculum）。**En función del conjunto de habilidades y estado ambiental del cuerpo inteligente, elija la siguiente tarea: explorar desde abajo hacia arriba.
2. **技能库（Skill library）。**Cada habilidad es un código ejecutable. Cuando se logra una tarea, se añade nuevas habilidades, según la comparación entre la consulta y la descripción.
3. **迭代提示机制（Iterative prompting mechanism）。**失败时,智能体接收执行错误、环境反和自我验证输出,再改进技能──

Minecraft 评估(Wang 等人,2024) muestra,相比基线, el número de objetos únicos es de 3.3 veces, obtener herramientas de piedra de 8,5 veces, herramientas de hierro de 6,4 veces, geografía explorar la distancia de 2,3 veces.

### 行动空间 = 代码(espacio de acción = código)

La mayoría de los dispositivos inteligentes producen órdenes originales, Voyage 输出 JavaScript 函数── una habilidad es la siguiente:

```
async function craftIronPickaxe(bot) {
  await mineIron(bot, 3);
  await mineStick(bot, 2);
  await placeCraftingTable(bot);
  await craft(bot, 'iron_pickaxe');
}
```

Se compone de habilidades, según la descripción y el índice de almacenamiento, y la búsqueda se obtiene por el procedimiento, no por el mensaje.

Esto es lo que ha hecho Claude Agent SDK en 2026:

### 技能检索(Recuperar habilidades)

Enfrente a nuevas tareas, hacer una piedra, inteligentes:

1. Para la descripción de tareas generar emplazamientos.
2. 查询技能库中最相似的顶级技能──
3. 检索                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `craftIronPickaxe`¿Qué es esto?`mineDiamond`¿Qué es esto?`placeCraftingTable`Y así.
4. Utiliza las habilidades básicas de la investigación para agregar nuevas habilidades de lógica.

Éste es el modelo de implementación de los recursos de MCP (fase 13) y de las habilidades de SDK: en el ámbito del conocimiento y del código, y se limita a las tareas actuales.

### 代改进 (refinamiento iteracional)

El ciclo de la Voyager:

1. 智能体编写技能──
2. 技能在环境中运行── también se puede utilizar para la realización de actividades de trabajo.
3. 返回三种信号之一:`success`¿Qué es esto?`error`(带堆轨迹)`self-verification failure`¿Qué es eso?
4. 智能体以信号为上下文重写技能──
5. 循环 hasta el éxito o alcanzar el número máximo de rotas.

Esto es para auto-refinar (第 05 课) aplicar a la generación de código,并以环境为依据进行验证.

### 课程与探索 (Curriculum y exploración)

Modulos de curso de Voyager basados en la capacidad de los cuerpos inteligentes y el trabajo no terminado, proponiendo tareas como la construcción de refugios en la costa del lago. Proponer un listado de condiciones ambientales y habilidades para los dispositivos, seleccionar algo superior a la capacidad actual de las tareas, esto es la dificultad adecuada para explorar.

Para la producción de inteligentes, esto se debe a lo que falta en las operaciones: dado el banco de habilidades actual y un campo, ¿qué habilidades aún no se han cubierto?

### Este modelo va a salir de error (donde este patrón va mal)

- **技能库腐化（Skill library rot）。**La misma habilidad tiene una descripción diferente añade 10 veces.
- **组合技能偏移（Composed-skill drift）。**Las habilidades de los hijos que dependen de las habilidades paternas se han mejorado.
- **检索质量（Retrieval quality）。**技能库 después de más de cientos de artículos, basándose en la descripción de la investigación de velocidad se degrada.`category=tooling`La habilidad de la persona.

```figure
voyager-skills
```

## 动手实现(Construirlo)

`code/main.py`实现标准库技能库:

- `Skill`:nombre, descripción, código, versión, etiquetas y dependencias.
- `SkillLibrary`:注册、搜索(词元重叠)、组合(依赖拓排序) 和改进(更新时递增版本)。
- 脚本化智能体注册三个基础技能、组合出第四、遇到失败并改进──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示技能库写入、检索、组合、一次执行失败,以及 v2 改进,端到端呈现波亚杰 循环──

## 实际应用(Use It)

- **Claude Agent SDK 技能（Skills）**(Antropico):2026 Referencia de realización, cada habilidad tiene descripción, código y instrucción, en el discurso de la inteligencia corporativa
- **skillkit**(npm: skillkit): Façã hacia 32+ 个 AI 编码智能体的跨智能体技能管理──
- **自定义技能库（Custom skill libraries）**Para el uso en áreas específicas, como SQL  habilidades de datos inteligentes, infraestructura inteligente  habilidades de terraforma, modo de viaje, también se aplica a la realización a pequeña escala.
- **OpenAI Agents SDK `tools`**En la forma más simple, cada herramienta es una habilidad ligera.

## 交付成果(Envío)

`outputs/skill-skill-library.md`Para cualquier objetivo de la operación, generar la base de habilidades de Voyager, obtener registro, revisión, gestión y mejora de la versión.

## 练习(Ejercicios)

1. Por lo tanto ,`compose()`¿Apendiendo de la capacidad de A depende de B, y B también depende de A? ¿Cómo se debe informar o advertir?
2. 实现每技能版本固定──父技能组合子技能 `crafting@1`时,改进为 `crafting@2`No tienes que mejorar las habilidades de tu padre.
3. Usar transformadores de oraciones 嵌入或标准库 BM25 实现替换词元重叠检索──在含50技能的玩具库上测量 retrieval@5──
4. 添加课程智能体:给定当前技能库和领域描述,提出 5 项缺失技能──每周调用一次──
5. 阅读Antropic's Claude Agent SDK 技能文档――调整示例技能库,使它符合SDK's技能结构定义(Schema) ――¿Qué cambios observables hay en la capacidad de desarrollo de las habilidades?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 技能（Skill） | “可复用能力” | 命名代码片段 + 描述，可按相似度检索 |
| 技能库（Skill library） | “智能体的操作经验记忆” | 技能的持久存储，可搜索、可组合 |
| 课程（Curriculum） | “任务提议器” | 由当前能力差距驱动、自底向上的目标生成器 |
| 组合（Composition） | “技能 DAG” | 技能调用技能，执行时按拓扑排序 |
| 迭代改进（Iterative refinement） | “自我纠错循环” | 环境反馈、错误、自我验证被纳入下一版本 |
| 代码即行动空间（Action-space-as-code） | “程序化行动” | 输出函数而不是原始命令，以支持跨时间延展的行为 |
| 写入去重（Dedup on write） | “技能合并” | 将近似重复描述合并为一个规范技能 |

## 延伸阅读(Lea más)

- [Wang 等人，Voyager（arXiv:2305.16291）](https://arxiv.org/abs/2305.16291)El trabajo de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview): habilidades en 2026 años de producción.
- [Anthropic，用 Claude Agent SDK 构建智能体（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk): habilidades y la práctica del niño inteligente.
- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)El viaje es un ciclo de transformación de la base.
