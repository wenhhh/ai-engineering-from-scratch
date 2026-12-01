# ¡Asínc y Hogwild! Inferencia)

> 推测解码,阶段 10 · 15) en una sola secuencia 并行生成词元──多智能体框架(Multi-Agent Framework) 跨完整序列并行,但强制要求显式协调,例如投票和子任务拆分──Hogwild! Inferencia(Rodionov 等人,arXiv:2504.06261) Adopta diferentes prácticas:让同样大语言模型:让同样大语言模型(Large Language,LLM) 模型的 N个例并行访问共享键缓存(共享键值缓存)──共享每个工作进程(Workers)立即看到其他进程生成的元素.──WWw、DeepSeek-R1等现代模型无需微调,就通过了自定义共识.──¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 12（推理优化）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 描述三种常见并行 LLM 拓(Topología): vota、子任务、Hogwild!, señalando sus respectivos problemas específicos―
- 陈述 Hogwild! 核心配置:多个工作进程、一个共享 KV 缓存,以及通过自提示(Self-Prompting)涌现的协调──
- 根据工作进程数 `N`、 tasas de tareas y porcentaje de ejecuciones `p`Y coordinar la venta`c`¡Cuenta Hogwild! ¡El tiempo de trabajo se acelera más rápido que el tiempo de trabajo!
- En el tema de los juguetes, implementar el doble proceso de trabajo, observar las tareas que surgen.

## 问题(El problema)

现代 LLM 通过长推理链解决难题──5000 词元的逐步逻辑很常见, problemas matemáticos profundos pueden requerir cientos de millones de palabras──70B 模型以每秒 35 词元解码时,50k 词元需要24分钟,谈不上交互体验──

推测解码(阶段 10 · 15) a través de la unidad de secuencias dentro de la misma, el proceso de aceleración se vuelve más rápido 35 veces.

¿Puede una serie de ejemplares del mismo modelo tratar el mismo problema, cooperar y compartir el trabajo?

Los métodos anteriores incluyen la votación en conjunto, la ejecución de N 个模型并选多数答案) 、思维树 (Tree of Thought,分支探索再合并推理路径) y el marco de múltiples cuerpos inteligentes (cada cuerpo inteligente distribuye tareas, por coordinador) ⋅ son válidos en un área de tareas específica, pero también introducen un mecanismo de coordinación evidente: reglas de votación 、分支剪枝逻辑、智能体间消息协议──

Hogwild! Inferencia  adoptar diferentes métodos:N 个工作进程共享一个KV 缓存。 cada proceso inmediatamente ve los otros procesos generados en palabras, tal como en su propio 上下文。 no necesita entrenamiento o micro调, ellos pueden decidir por sí mismos分工。Modern推理模型(QwQ、DeepSeek-R1、Claude 家族推理模式)可读取共享缓存并表达:

Hasta abril de 2026, el efecto acelerado sigue dependiendo de la carga de trabajo y está en fase de experimentación.

## 概念(El concepto)

### 配置(La configuración)

Primero, todos los procesos de trabajo se ejecutan en el mismo LLM.`i` 生成词元                `t_j`时,将其写入共享缓存的下一个位置──工作进程 `k`执行下一步时,读取当前缓存, en el que se contienen todos los N 个 procesos hasta este momento generado contenido.

Cada paso, el proceso de trabajo compite en la escritura de palabras.

### 协调为何涌现 (por qué surge la coordinación)

工作进程共享提示词(Prompt), normalmente similar:你是共同解决这个问题的 N 个实例之一──每个实例都读取共享内存,能看到其他实例写下的内容──避免重复工作──提示词加共享缓存就已足够──推理模型读取缓存,注意哪些部分已经尝试过,并经常转向未探索的部分,但并非总能如此──

Hogwild! 论文(Rodionov 等人,2025) reportó los siguientes observancias:

- 工作进程制定计划, mediante caché transmisión a otros procesos.
- 工作进程发现并指出其他进程推理中的错误――
- 计划失败时,工作进程调整并提出替代方案──
- 提示其检查冗余时,工作进程能识别重复并转转到其他工作──

Estos no necesitan cambios, el comportamiento actual proviene de la capacidad de cálculo existente del modelo.

### 命名来源 (la denominación)

论文名称借用了Hogwild! 随机梯度下降(Stochastic Gradient Descent,SGD) (Recht 等人,2011), un tipo de proceso de trabajo diferente de la SGD.

### RoPE 让方案可行(RoPE hace que esto sea tratable)

旋转位置嵌入(Rotary Position Embedding,RoPE,Su 等,2021) mediante la rotación Q、K 向量编码位置──Debido a la consulta posterior a la rotación Query) y la clave posterior a la rotación Key) el porcentaje de atención entre la pregunta posterior a la rotación Cey depende únicamente de la distancia relativa entre ambos, todo el bloque de caché se puede mover a una nueva posición de desplazamiento sin necesidad de recalculación: sólo se necesita la consulta de rotación, sin necesidad de volver a rotear cada clave de caché──Hogwild! Inferencia para cada bloque de caché realiza esta operación una vez: para la posición inferior en un proceso de trabajo en un punto de vista.`i_q`La consulta y la información`i_k`开始的块, consulta en relación a distancia `i_q - i_k` rotar. Cada proceso de trabajo se realiza de esta manera en su orden de lectura de bloques de almacenamiento compartido. Esta técnica se aplica a la plana total de bloques continuos; si se mueven palabras individuales a diferentes lugares, cambian su ángulo de rotar, todavía se necesita volver a calcular.

En el modelo de posición de aprendizaje o de posición absoluta, Hogwild! Cada vez que se escribe, se necesita que el caché se rompa.

### 实际耗时计算(Mátema de tiempo de la pared)

设 `T_serial`Para el tiempo de un proceso de trabajo independiente,`p`Por lo tanto, el nivel de tarea puede ser ejecutado en proporción,`c`Para cada paso de coordinación de la distribución, incluida la lectura de la expansión de la reserva y la decisión de la redacción de contenido.

单工作进程时间:`T_serial`¿Qué es eso?
¡Si coordinamos gratis, ¡N proceso Hogwild!`T_serial * ((1 - p) + p / N)`, es la ley clásica de Amdal.
计入协调开销:`T_serial * ((1 - p) + p / N) + c * steps_per_worker`¿Qué es eso?

工作进程 para ser eficaz,`c`必須相對每步解码時間較小──對生成5k以上字元的推理模型,即使付出数百字元协调开销,仍可獲益──短聊天任务则由协调开销主导,Hogwild!比串行更差──

### 具体示例 (ejemplo concreto)

推理问题需要10k 词元思维链(Chain of Thought,CoT)`p = 0.7`Por ejemplo, diferentes estrategias de demostración y clases de discusión, cada proceso se coordina y se distribuye en diferentes`c = 200`词元── adopción `N = 4`个进程时:

- 串行时间: 10000 个解码步.
- Hogwild! 时间:10000 * (0.3 + 0.7 / 4) + 200 * 4 = 10000 * 0.475 + 800 = 5550 个解码步。
- 加速比:10000 / 5550 = 1,8x。

Este beneficio no es grande. Pero en los problemas de la lógica de 50 mil palabras más largos, el coste de coordinación se desacelera, acelerándose a casi 2,53 veces.

### ¿Cuándo elegir Hogwild? ¡Cuándo llegar a Hogwild!

- El problema de la longitud de la palabra puede circular en torno a los objetivos independientes.
- Ha sido entrenado para pensar de forma gradual en modelos de la hipótesis, no los modelos de la hipótesis no son buenos en coordinarse por sí mismos
- 单节点部署,显存(Video RAM,VRAM) suficiente para admitir el almacenamiento compartido y N 个工作进程──缓存共享, pero cada proceso tiene un activado内存 independiente(Activation Memory)──

### 何时不使用 (cuando no)

- 短交互聊天, coordinar 开销主导──
- tareas que no se realicen, por ejemplo, una prueba de línea única o una edición única, la mayoría de las cuales sólo pueden ser N = 1.
- No se puede coordinar.
- Por ejemplo, el tiempo de trabajo de los centros de trabajo de la empresa es de aproximadamente un millón de años.

### 实验状态 (Estado experimental)

截至2026年4月,Hogwild! es un método de investigación de PyTorch de acceso abierto, que aún no ha entrado en producción y adopción.

1. Y发进程间管理共享 KV 缓存需要复杂工程──
2. 涌现协调依赖任务,基准仍在建设――
3. En comparación con la teoría de la composición, ya ha tenido beneficios, su aceleración limitada; ambos pueden combinarse, pero el proyecto de composición aumenta una capa de complejidad.

Vale la pena saber, vale la pena experimentar, pero no es adecuado para que los productos dependen de ella.

```figure
continuous-batching
```

## 动手实现(Construirlo)

`code/main.py`¡Hogwild! ¡Mejor de juego!

- 两个工作进程,各为确定性的LLM,按已知概率生成几类词元:工作词元(Work-Token)、观察词元(Observe-Token)、协调词元(Coordinate-Token)。
- 共享缓存就是词元列表, dos procesos son legibles para escribir.
- 简单协调逻辑: Si un proceso ve otro proceso ya ha generado suficientes palabras de trabajo en una categoría, entonces selecciona diferentes categorías.

模拟器在固定步数预算下运行, informe:

- El número de trabajadores en el país
- 总实际耗时,即工作进程步数──
- En comparación con el proceso único, la aceleración efectiva es:
- ¿Qué proceso escribe en qué palabras se encuentra en el rastro?

### 步骤 1: compartido缓存(Pase 1: el caché compartido)

两个 procesos de trabajo hacia la misma lista adicional contenido── real realizar usando simples bloqueos, por ejemplo Python `threading.Lock`Aquí se utiliza un cuaderno de cálculo.

### 步骤 2: el ciclo de trabajo

Cada paso del proceso de trabajo:

- 读取当前共享缓存──
- 根据已有内容决定写入哪类词元──
- 写入一个词元──

### 步骤 3: coordinar iniciación

Si en el archivo de clases X ya hay K 个词元, mientras que el proceso originalmente planeado para escribir X, es para cambiar a Y. Es un modelo de hipótesis que se encuentra ya cubierto, se modifica y se sustituye por la simplificación de los comportamientos.

### 步骤 4:实测加速(Pase 4: velocidad medida)

En el mismo presupuesto de la totalidad de los pasos, entre N=1 y N=2 运行模拟器,统计工作词元――由于协调驱动的任务分工, N=2 应产生约1.51.8 倍工作词元――

### 步骤 5:检验协调极限(Pase 5: enfatizar la coordinación)

降低协调启动式的敏感度,再运行──观察缺少良好协调时,N=2 重复生成相同词元,加速比降至以下1──

## Usar el método

截至 2026 年 4 月, la producción de Hogwild! está todavía en el ámbito de investigación.

务实的采用路径:

1. 分析推理任务负载,测量探索性词元(多策略、分类讨论、搜索) con la proporción de las palabras lineal
2. Si explorar la ocupación dominante, llevar a cabo un doble proceso de trabajo Hogwild!
3. Si la mejora es inferior a 1,3 veces, indicará que coordinan los procesos de venta y de retorno.
4. Si la mejora supera las 1,5 veces, aumenta hasta que N=4 vuelve a medir, normalmente N=48  o más adelante, se produce una disminución de los beneficios.

Compuesto: Cada Hogwild! 工作进程都可独立使用推测解码──两种加速近似相乘,3倍推测解码与1.8倍 Hogwild! 组合,相比简单单进程解码有效加速约5.4倍──

## 交付成果(Envío)

本课产 出  `outputs/skill-parallel-inference-router.md`◊ dado el cálculo de la carga de la información (en inglés: "representative"); ◊ dado el cálculo de la carga de la información (en inglés: "representative"); ◊ dado el cálculo de la carga de la información (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊ dado el cálculo de la carga (en inglés: "representative"); ◊

## 练习(Ejercicios)

1. Uso de configuración de operaciones `code/main.py`¡Confirmar que en el mismo tiempo real, N=2 Hogwild!

2. 降低协调启发式强度, configuración `coordination_weight=0.1`, re-operación, muestra acelerar el efecto colapsar.

3. Para 50 mil palabras para hacer las tareas,`p=0.8, c=500`、N=4, calcular el esperado de aceleración比── re-para 1k 词元聊天任务,`p=0.3, c=200`¿N=4, hacer lo mismo cálculo... ¿Por qué una ganancia... otra pérdida?

4. 阅读Hogwild! 论文 第4节初步评估, encontrar dos tipos de fallas del informe del autor.

5. En el complemento de la versión de juguete Hogwild! y el código de cálculo, cada proceso utiliza 2 palabras en el interior de la versión de cálculo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Hogwild! | “并行进程，共享缓存” | 同一 LLM 的 N 个实例并发使用一个共享 KV 缓存，通过自提示涌现协调 |
| 共享 KV 缓存（Shared KV Cache） | “协调媒介” | 所有进程读写的单个增长型 KV 缓冲区，使词元立即跨进程可见 |
| 涌现协调（Emergent Coordination） | “无需训练” | 具备推理能力的 LLM 无需微调或显式协议，就能读共享缓存并分工 |
| 协调开销 c（Coordination Overhead） | “用于了解情况的词元” | 每进程读取扩展缓存并决定行动的成本，必须远小于总解码时间 |
| 可并行比例 p（Parallelizable Fraction） | “哪些可并行” | 任务级并行性，即总工作中并非天然顺序执行的比例 |
| RoPE 支持 Hogwild!（RoPE Enables Hogwild!） | “旋转位置具平移不变性” | 位置通过旋转表示，写共享缓存无需重新计算先前词元 |
| 投票集成（Voting Ensemble） | “运行 N 个，选多数” | 最简单的并行推理拓扑，适合分类，较不适合长篇推理 |
| 思维树（Tree of Thought） | “分支与剪枝” | 探索多个分支并剪枝的推理策略，需要显式协调逻辑 |
| 多智能体框架（Multi-Agent Framework） | “分配子任务” | 每个智能体承担角色，由协调者编排，协议开销较大 |

## 延伸阅读(Lea más)

- [Rodionov 等人：Hogwild! 推理，通过并发注意力并行生成 LLM 输出（arXiv:2504.06261）](https://arxiv.org/abs/2504.06261)¡Hogwild! 论文及 QwQ、DeepSeek-R1 初步评估。
- [Recht、Re、Wright、Niu：Hogwild!，并行随机梯度下降的无锁方法（arXiv:1106.5730，NeurIPS 2011）](https://arxiv.org/abs/1106.5730)El nombre de la familia de Hogwild es:
- [Su 等人：RoFormer，通过旋转位置嵌入增强 Transformer（arXiv:2104.09864）](https://arxiv.org/abs/2104.09864)El proyecto de ley de la Comisión sobre la protección de los derechos humanos y de las personas con discapacidad
- [Yao 等人：思维树，用大语言模型审慎解决问题（arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)¡Con Hogwild! ¡Está en contacto con el plan de la vida!
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192)¡Puede hacerse con Hogwild!
- [Hogwild! 的 PyTorch 参考实现](https://github.com/eqimp/hogwild_llm)El único autor de la experiencia es la fuente de la realización.
