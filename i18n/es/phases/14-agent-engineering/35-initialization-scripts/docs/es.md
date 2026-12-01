# 智能体初始化脚本(Scripts de inicialización para agentes)

> Cada sesión de inicio en frío debe pagar el costo de preparación: el cuerpo inteligente lee el mismo documento, vuelve a probar la misma búsqueda, vuelve a encontrar el mismo camino, sólo paga una vez, y la respuesta se escribe en estado.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台），第 14 阶段 · 34（仓库记忆）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 识别智能体 每会话都不应重复做的工作──
-  Construcción de la determinación de la inicialización de guión, exploración de la operación                                                                                                                                                                                                                                                     
- 持久化探测结果,让智能体读取,而非重跑检查──
- Cuando el inicio es un fracaso, rápidamente, claramente, y proporciona una única posición.

## 问题(El problema)

打开会话,智能体猜 Python 版本、猜测命令、列五次仓库根目录寻找入口、尝试导入未安装包、问用户配置文件在哪里──等到真正修改,已经花了十万字元做本应由单脚本完成的准备工作──

 solución es un guión de inicialización: en el cuerpo inteligente hacer cualquier otra cosa antes de que se ejecute, escribir en el inicio de lectura `init_report.json`¿Qué es eso?

## 概念(El concepto)

```mermaid
flowchart TD
  Start[会话开始] --> Init[init_agent.py]
  Init --> Probes[探测运行时与依赖与路径与环境与测试]
  Probes --> Report[init_report.json]
  Report --> Decision{健康?}
  Decision -- 是 --> Agent[智能体循环]
  Decision -- 否 --> Halt[明确报错并中止并告知人工]
```

### Ini始化脚本探测什么 (¿Qué es lo que el script init investiga)

| 探测项 | 为什么重要 |
|-------|----------------|
| 运行时版本 | 错误 Python 或 Node 版本会产生静默版本缺陷 |
| 依赖可用性 | 稍后才发现缺包，成本是现在捕获的十倍 |
| 测试命令 | 智能体必须知道如何验证；命令缺失说明工作台损坏 |
| 仓库路径 | 硬编码路径会漂移，应一次解析并固定 |
| 环境变量 | 缺少 `OPENAI_API_KEY` 是明确失效点，不是运行时谜团 |
| 状态与任务板新鲜度 | 崩溃会话留下的陈旧状态易造成误操作 |
| 最后已知正常提交 | 会话结束时交接差异的锚点 |

### 明确、快速、集中地失败 ((Falla en voz alta, falla rápido, falla en un solo lugar)

探测失败就停止并向人报告, no acepta 智能体会想办法── inicialización tiene como objetivo el rechazo al inicio de la tarea.

### 等性(Idempotente)

连续运行两次,第二次除更新时间,应不发生变化──等性让脚本能连接CI、子或任务前斜命令──

### Iniciación y iniciación (Initial versus startup rules)

规则(第14 阶段 · 33) establece que las condiciones de la acción antes deben cumplirse, inicializaciones guiones para asegurar que estas reglas puedan ser revisadas.

```figure
wb-init-probes
```

## 动手实现(Construirlo)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `init_agent.py`¿Qué es esto ?

- 五项探测:Python 版本、通过 `importlib.util.find_spec`检查列出的依赖、测试命令能否解析、必需环境变量、状态文件新鲜度──
- Cada uno regresa`(name, status, detail)`¿Qué es eso?
- 写入包含全部探测结果的  `init_report.json`Cuando cualquier prueba de grado de bloqueo falla, el código de salida es de valor no-zero.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本打印探测表, escribir en el libro `init_report.json`• el camino normal es de cero salida, de lo contrario la lista de errores de búsqueda no es de cero salida.

## 真实生产模式 (modelos de producción en la naturaleza)

Las siguientes tres prácticas permiten que el guión inicial tenga un efecto práctico, evitando que se convierta en un ritual habitual:

**锚定最后已知正常提交。**Se presentará el presente junto con el éxito final`LKG`文件对照──如果差异超过预算,默认50文件,拒绝启动并要求人工认可新基线──这是Code Review de Cloudflare AI para revisar el alcance limitado de los inteligentes: cada revisión de la sesión 定定同一最后已知正常点,不让跨会话漂移累积──

**带生存时间（TTL）的锁文件。**首次探测全部成功后写入 `prereqs.lock`◊ después de operar en N 小时内信任锁,默认 24 小时,跳过昂贵探测──初始化先读锁,新鲜且依赖清单哈希匹配就直接返回──与Docker层缓存同模式:等探测 + 内容哈希 = 跳过──

**热路径无网络、无 LLM、无意外。**La investigación inicial es la base de la determinación. La investigación no es una investigación, sino un proceso de trabajo. La investigación en el proceso de prueba se realiza en más de tres segundos, debe ser considerada como un mensaje de diseño de trabajo, y debe ser transferido desde la inicialización o el resultado de la caché.

## 实际应用(Use It)

Productos:

- **Claude Code 钩子。** `pre-task`子调用初始化脚本, fracaso en rechazar el inicio de un proyecto inteligente.
- **GitHub Actions。** `setup-agent`作业运行初始化脚本, inteligentes
- **Docker 入口点。**智能体容器先运行初始化,再执行 智能体运行时;失败时展示日志。

El primer guión no utiliza un marco específico, por lo que puede ser transferido.

## 交付成果(Envío)

`outputs/skill-init-script.md`调研项目,将准备工作归类为探测,输出项目特定 `init_agent.py`Con CI 工作流, en cualquier paso inteligente de cuerpo anterior de funcionamiento.

## 练习(Ejercicios)

1. 添加探测, en comparación con la presentación actual y la última presentación normal conocida, más de 50 cambios en los archivos han sido rechazados.
2. 让脚本写   hacer un guión`prereqs.lock`, bloqueo más de siete días en el que rechazó el inicio.
3. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `--fix`标志, auto instalación falta desarrollo depende, pero no aprobado absolutamente no modificado
4. Se ha cambiado la función de codificación de la prueba de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de codificación de la máquina de la máquina de codificación de la máquina de codificación de la máquina de la máquina de codificación de la máquina de la máquina de codificación de la máquina de la máquina de codificación de la máquina de la máquina de codificación de la máquina de la máquina de codificación de la máquina de la máquina de codificación de la máquina de la máquina de la máquina de la máquina de codificación de la máquina de la máquina de la máquina de la máquina de la máquina de codificación de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de codificación de la máquina de la máquina de la máquina de la máquina de la máquina.
5. Para cada proyecto de búsqueda, más de tres segundos es el tiempo de trabajo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 探测（Probe） | “检查” | 返回 `(name, status, detail)` 的确定性函数 |
| 初始化报告（Init report） | “准备输出” | 写在状态旁、包含探测结果的 JSON |
| 幂等（Idempotent） | “可安全重跑” | 连续两次报告除时间戳外完全相同 |
| 明确失败（Fail loud） | “不要吞错” | 停止并向人报告，不静默回退 |
| 准备成本（Setup tax） | “引导成本” | 智能体每个会话重新发现显而易见内容消耗的词元 |

## 延伸阅读(Lea más)

- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [GitHub Actions：用于准备工作的复合动作（Composite actions for setup）](https://docs.github.com/en/actions/sharing-automations/creating-actions/creating-a-composite-action)
- [microservices.io，GenAI 开发平台：护栏（Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html): presentar previo con el control de la información como inicialización
- [Augment Code《如何构建 AGENTS.md》（How to Build Your AGENTS.md，2026）](https://www.augmentcode.com/guides/how-to-build-agents-md): iniciación anticipado
- [Codex Blog《Codex CLI 上下文压缩》（Codex CLI Context Compaction）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/)El inicio de la sesión se inicia como una iniciación de la compresión del conocimiento.
- 第 14 阶段 · 33: Reglas de inicio del libro
- 第 14 阶段 · 34: El estado del inicio del libro
- Sección 14 · 38: Iniciación de la oferta de guiones de verificación
- Sección 14: Relaciones de los últimos puntos normales conocidos en el informe de consumo inicial
