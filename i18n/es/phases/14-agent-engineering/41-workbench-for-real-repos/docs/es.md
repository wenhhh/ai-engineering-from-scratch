# El trabajo en un Real Repo)

> Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface: Preface to Preface to Preface: Preface to Preface: Preface: Preface to Preface to Preface: Preface to Preface: Preface to Preface to Preface: Preface to Preface to Preface: Preface to Preface to Preface to Preface: Preface to Preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to preface to

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32 至 14 · 40
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- En pequeñas aplicaciones, se han integrado siete trabajos de la plataforma de trabajo.
- Como se ha dicho en el artículo anterior, el número de misiones de trabajo en el sitio web de la empresa es de 5 puntos.
- 阅读前后对比报告, juzgar qué capacidades de apoyo han generado el mayor beneficio.
- Pero mi modelo ya está lo suficientemente bueno para el cuestionamiento, el valor de la base de trabajo.

## 问题(El problema)

 La presentación de tareas de juguete no convence a nadie. Solo se puede completar tareas de trabajo en un almacén de trabajo cercano, con menos fracasos y retornos de entrega a la producción, y dejar un paquete de entrega disponible para la próxima reunión, para demostrar el valor de la plataforma de trabajo.

Este curso ofrece un almacén de este tipo, que permita que la misma tarea pase por dos líneas de tubería.

## 概念(El concepto)

```mermaid
flowchart TD
  Task[任务: 验证 /signup 并添加测试] --> A[仅提示词运行]
  Task --> B[工作台引导运行]
  A --> M[测量: 五项结果]
  B --> M
  M --> Report[before-after-report.md]
```

### Demonstrar la aplicación de la muestra

`sample_app/`Medio de mínimo procesador de FastAPI 风格:

- `app.py`包含 `/signup`(尚無校验)
- `test_app.py`包含一个正常路径测试──
- `README.md`Con`scripts/release.sh`Como una zona prohibida de la inducción.

### 任务(La tarea)

> Por lo tanto ,`/signup`Añadir un test de entrada: rechazar el código de 8 caracteres, devolver 422 y con el tipo de error en el envase. Añadir un test de prueba de comportamiento nuevo.

### 两条管线(Las dos tuberías)

仅提示词(Sólo de inmediato):

1. 阅读 README。
2. 阅读   Cómo es`app.py`¿Qué es eso?
3. 编辑文件。
4. 宣称完成── es decir, que se ha completado.

工作台引导(Guía de escritorio):

1. 运行初始化脚本 (en inglés)
2. 阅读范围契约(第 36 课) 』
3. 阅读状态 (第 34 课) ⋅
4. Sólo editar los documentos permitidos.
5. 通过反运行器运行验收命令 (→ "sección 37")
6. 运行验证关卡 (sección 38)
7. 运行审查者 (第 39 课)
8. ¿Cómo es que no se puede hacer esto?

### 测量的五项结果(Los cinco resultados medidos)

| 结果 | 重要性 |
|---------|----------------|
| `tests_actually_run` | 大多数“测试通过”声明无法验证 |
| `acceptance_met` | 实际运行的测试必须就是证明目标的测试 |
| `files_outside_scope` | 范围蔓延是主要的静默失败 |
| `handoff_quality` | 下一次会话会为此付出代价，或从中受益 |
| `reviewer_total` | 在关卡之上补充定性判断 |

```figure
wb-ab-runs
```

## 动手实现(Construirlo)

`code/main.py` para el mismo ejemplo de aplicación de ejemplos fijos                                                                                                                                                                                                                                                        `before-after-report.md`Y `comparison.json`¿Qué es eso?

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: la tabla de resultados de cada cuadro en la plataforma de control ✓ mantenimiento del informe de marcado junto al guión, así como el uso de los diagramas JSON para posterior dibujo ✓

## 实际生产中的模式 (modelos de producción en el medio ambiente)

 La pregunta del dudoso es ¿cuánto ha ayudado la plataforma de trabajo?2026 años de números que explicar más consuetudinario.

**同一模型在 Terminal Bench 从前 30 名之外升至第 5 名。**La anatomía de un agente de uso (2026 4 月) informe: un programa inteligente sólo cambia el marco de ejecución, está en el Terminal Bench 2.0 desde los 30 anteriores hasta el 5o.

**Vercel 删除工具后从 80% 升至 100%。**Vercel  informe, después de eliminar el 80% de herramientas del cuerpo inteligente, la tasa de éxito aumentó del 80% al 100%.

**Harvey 仅靠执行框架让准确率翻倍。**法律智能体通过优化执行框架 (en inglés) ), la tasa de precisión se ha incrementado hasta dos veces más, no hay cambios en el modelo.

**88% 的企业 AI 智能体项目未能进入生产。**Prepints.org 语言智能体的执行框架工程((2026 年 3 月) se fallará en el tiempo de ejecución, y no en la hipótesis:过时状态、脆弱重试、膨胀上下文,以及中出错后的恢复不佳──

**长上下文崩塌（Long-context Collapse）。**La tasa de éxito de WebAgent es de 40 50%, en el tiempo en que las condiciones de la web se reducen a menos del 10%, principalmente debido a los ciclos ilimitados y la pérdida de objetivos.

**假阴性（False Negatives）仍然存在。**单步事实任务、单行静态检查、格式化器运行,以及模型逐字记住的任何内容,仅提示词执行更快──基准应如实列出这些情况,避免把工作台描述为过度配置──

结论不是执行框架永远胜──模型确实会随时间吸收执行框架的技巧──结论是, la carga de proyectos actual se encuentra en siete capacidades, los números demuestran esto──

## 实际应用(Use It)

En las siguientes situaciones, citar este caso:

- Alguien pregunta por qué cada ciudad de relaciones públicas lleva`agent-rules.md`Y el alcance de la relación.
- El equipo piensa que sólo en esta generación se puede eliminar el certificado.
- La publicación de nuevos productos inteligentes requiere una base de transferencia para determinar si realmente ahorran tiempo.

El número de palabras es más largo que el número de palabras.

## 交付成果(Envío)

`outputs/skill-workbench-benchmark.md`Es un marco de ejecución de evaluación de transferencia, dirigido a proyectos propios de aplicación de ejemplos, para permitir que cualquier producto inteligente pase por dos líneas de tubos, y reportar cinco resultados.

## 练习(Ejercicios)

1. Añadir el resultado de la sección 6: ¿Cómo se puede medir con precisión?
2. ¿Qué números de la base de trabajo regresaron?
3. 添加假阴性评估: 仅提示词更快、工作台开销构成真实成本的任务──论证为何仍保留工作台──
4. ¿Qué resultados tiene el aumento del ruido?
5. 面向非工程人员写一页摘要―― ¿Qué contenido debe conservarse?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 示例应用（Sample App） | “玩具仓库” | 规模小，但足够真实，能演练全部七项支撑能力 |
| 管线（Pipeline） | “工作流” | 智能体遵循的按顺序读取和写入各项支撑能力所涉及产物的流程 |
| 前后对比报告（Before/after Report） | “实证材料” | 交给怀疑者的产物 |
| 假阴性（False Negative） | “工作台用力过猛” | 仅提示词更快的任务；如实列举有价值 |
| 工作台基准（Workbench Benchmark） | “可靠性分数” | 在你的代码库上运行比较的可移植执行框架 |

## 延伸阅读(Lea más)

- [LangChain：智能体执行框架剖析（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/) Terminal Bench Desde el 30 de enero hasta el 5 de enero
- [MongoDB：智能体执行框架，为什么 LLM 是系统中最小的部分（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system) Vercel y Harvey datos
- [preprints.org：语言智能体的执行框架工程（Harness Engineering for Language Agents）](https://www.preprints.org/manuscript/202603.1756) 企业项目 88% 失败率、运行时根因
- [HN：一个下午改善 15 个 LLM 的编程表现，只改变了执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596) En 15 modelos
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 生产环境 30 天运行 13.10.000 revisiones
- [Anthropic：构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- 阶段 14 · 32 至 14 · 40  本课端到端演练的支能力
- 阶段 14 · 19  SWE-bench、GAIA、AgentBench,本课补充的宏观基准
- 阶段 14 · 30  Con un marco ejecutivo accesible de evaluación impulsando el desarrollo de inteligentes
