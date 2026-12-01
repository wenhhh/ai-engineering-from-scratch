# 审查智能体:分离构建者与评分者(Recendiente Agente: Constructor separado de Marker)

> Los cuerpos inteligentes que escriben código no pueden evaluar su propio código. El revisor es un segundo ciclo, utiliza diferentes sistemas de proposición, diferentes objetivos, y sólo puede acceder a todo el contenido producido por el constructor. La mayor parte de su fiabilidad proviene de la separación entre el constructor y el revisor.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 38（验证关卡）
**Time:** 约 55 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué un mismo organismo inteligente no puede revisar con fiabilidad su propio trabajo.
- Construir consumo constructor productos y exportaciones  Recenso del informe de revisión estructural  Recenso del ciclo inteligente ⋅
-  redactar para dimensiones concretas, y no para criterios de evaluación de la evaluación de la percepción 
- El revisor entrará en la plataforma de trabajo, y el revisor artificial comenzará con el producto real.

## 问题(El problema)

Usted deja que el sistema inteligente repare una falta. Edita cuatro documentos, realiza pruebas, luego informa y completa.`passed: true`Dos días después, descubres que sólo ha reparado parte de la falla, y no es realmente la parte que necesita ser reparada.

¿Existe una ampliación de alcance que no se marque? ¿Hay una hipótesis de que la respuesta de la pregunta debe ser sólo registrada? ¿Puede el estado de trabajo dejarse en el siguiente encuentro?

## 概念(El concepto)

```mermaid
flowchart LR
  Builder[构建智能体] --> Artifacts[差异与状态与反馈与判定]
  Artifacts --> Reviewer[审查智能体]
  Reviewer --> Rubric[reviewer_checklist.md]
  Reviewer --> Report[review_report.json]
  Report --> Human[人工批准]
```

### 审查评分标准(Rubrica del revisor)

5 dimensiones, cada dimensiones 0 a 2 por ciento.

| 维度 | 问题 |
|-----------|----------|
| 问题匹配度（Problem Fit） | 变更是否解决了明确提出的任务，而非相近任务？ |
| 范围纪律（Scope Discipline） | 编辑是否限定在契约内，或者契约是否经过有意扩展？ |
| 假设（Assumptions） | 所有隐藏假设是否都记录在可审查的位置？ |
| 验证质量（Verification Quality） | 验收命令是否真的证明目标达成，还是只证明了较弱版本？ |
| 交接就绪度（Handoff Readiness） | 下一次会话能否从当前状态顺利接手？ |

总分 10 分──低于 7 分为软失败;低于 5 分,或任一维度为 0 分,均为硬失败──

### 审查者是独立角色,而非独立模型 (el revisor es un papel separado, no un modelo separado)

El revisor puede utilizar el mismo modelo que el constructor.

### 审查者不能编辑差异 (El revisor no puede editar la diferencia)

审查者读取差异、状态、反与判定,写出报告,不修补差异──如果报告说修复这里,由下一轮构建者修复,审查者继续审查──混合角色将破坏这种分离──

### 审查标准与验证关卡(Rubrica de revisor frente a puerta de verificación)

关卡(阶段 14 · 38) Check determin性 facts:验收是否运行、规则是否通过、范围是否守住──审查者作定性判断:工作是否正确、是否有文档、交接是否可用──两者都需要──

```figure
wb-builder-marker
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `ReviewerInputs`Número de productos que se han adquirido en el mercado
- Cada dimensión de una función es evaluadora. En este curso cada función es evaluada por determinación.
- `review_report.json`写入器,包含五项分数、总分和判定`pass`¿Qué es esto?`soft_fail`¿Qué es esto?`hard_fail`)。
- ∆ dos ejemplos: 干净的变化,以及测试正确、问题错误的变化──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: dos informes de revisión de los discos escritos, así como la tabla de calificación de la plataforma de control.

## 实际生产中的模式 (modelos de producción en el medio ambiente)

实证: Cloudflare's 2026 Year April AI Code Review 系统, en 30 días, en contra de 5,169 仓库, 48,095 合并请求运行了 131,246次审查;;审查耗时中位数为3分39秒; 审查时间最多七专业审查员: 安全,性能,代码质量,文档,发布管理,合规,工程编辑) 审查协调员: 审查协调员: 审查协调员: 审查协调员: 审查协调员: 审核重度; 审查时间最多七专业审查员: 审查时间最多为 3分39秒; 审查时间最多七专业审查员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核员工: 审核: 审核: 审核员工: 审核: 审核: 审核员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 员工: 

Cuatro modalidades permiten que este método pueda escalarse:

**专业审查池（Specialist Pool），而非一个庞大审查者。**Una vez que la biblioteca de código tiene un código clave de seguridad, un código clave de rendimiento y un archivo de la región, se debe deshacerse de un nuevo papel profesional.

**把偏差缓解（Bias Mitigation）作为设计要求，而非优化项。**LLM 裁判呈现四种稳定偏差(Adnan Masood,2026年4月): posición偏差(GPT-4对 (A,B) 与 (B,A) 序列判断约有40%不一致) 冗长偏差(较长输出分分约高估 15%、自我偏差(裁判偏爱与模型家族的输出) 权力偏差 ((对引用知名作者的内容高估评分) 缓解方法:两种顺序都评估,只明确一致的胜;使用确实奖励简洁的14 分量表;跨模型家族轮换法官;评分前删除作者姓名;;

**使用校准集（Calibration Set），而非凭感觉。** Preparar 1020                                                                                                                                                                                                                                                            

**与关卡配合的混合规范（Hybrid Norm）。**验证关卡(阶段 14 · 38)处理确定性检查(验收是否运行、测试是否通过、范围是否守住) ・・・审查者处理语义检查(工作是否正确、假设是否记录、交接是否可用) ・・・Antropic's 2026 Year Guide明确要求这种分工:不要让审查员重做关卡已经证明的事情──

## 实际应用(Use It)

Modelo de producción:

- **Claude Code 子智能体（Subagents）。**Constructor shutdown después de la ejecución de la revisión de su cuerpo inteligente,并将维度分数作为评论发布到PR──
- **OpenAI Agents SDK 交接（Handoffs）。**Cuando se cumple la tarea, el constructor se entrega al revisor.
- **双模型配对（Two-model Pairing）。**Constructor运行更快、更便宜的模型──审查者使用更强模型和更小上下文,专注判断──

Cuando la IA no puede examinar de forma individual, el examinador es el segundo ojo de la red de trabajo.

## 交付成果(Envío)

`outputs/skill-reviewer-agent.md`Los proyectos de desarrollo se encuentran en el marco de un estudio de los estándares de evaluación, de los productos de los constructores, de la evaluación de los productos, así como de la integración de los certificados de verificación, y de la evaluación artificial desde el informe escrito, no desde la página en blanco.

## 练习(Ejercicios)

1. Añadir la sexta dimensión relacionada con el ámbito de su producto. Explicar por qué no se pueden cubrir las cinco dimensiones existentes.
2. ¿Qué tipo de informe más puede ser leído artificialmente?
3. Para cada dimensión añadida`confidence`字段── mínimos分维度的信任度低于0.6 时,拒绝交付报告──
4. 构建校准集:10 个已知正确判定的历史任务终结记录――让审查员评估,找出与历史记录不一致的处处处――
5. 添请求更多证据的交互: ¿cómo evitar que el examinador se quede en el círculo?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 审查评分标准（Reviewer Rubric） | “检查清单” | 五维 0–2 分评分，每个维度有书面问题 |
| 软失败（Soft Fail） | “需要修改” | 总分低于 7；构建者收到待处理发现 |
| 硬失败（Hard Fail） | “拒绝” | 总分低于 5 或任一维度为 0；中止并告知人工 |
| 角色分离（Role Separation） | “换提示词” | 同一模型可担任两个角色；关键在输入与立场 |
| 置信度下限（Confidence Floor） | “不交付低信号报告” | 标准判断不确定时拒绝输出判定 |

## 延伸阅读(Lea más)

- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 七专业角色加协调员架构, 30 天运行 13.1万次
- [智能体作为裁判：用智能体评估智能体（Agent-as-a-Judge: Evaluating Agents with Agents，OpenReview / ICLR）](https://openreview.net/forum?id=DeVm3YUnpj) DevAI 基准,366 项分层解决方案要求
- [Adnan Masood：基于评分标准的评估与 LLM 裁判：方法、偏差与实证验证（Rubric-Based Evaluations and LLM-as-a-Judge: Methodologies, Biases, Empirical Validation）](https://medium.com/@adnanmasood/rubric-based-evals-llm-as-a-judge-methodologies-and-empirical-validation-in-domain-context-71936b989e80) Cuatro métodos de desviación y de reducción
- [MLflow：LLM 裁判评估（LLM-as-a-Judge Evaluation）](https://mlflow.org/llm-as-a-judge) Ferramentas de producción de constructores/evaluacionistas
- [LangChain：用人工修正校准 LLM 裁判（How to Calibrate LLM-as-a-Judge with Human Corrections）](https://www.langchain.com/articles/llm-as-a-judge) 校准集工作流
- [Evidently AI：LLM 裁判完整指南（LLM-as-a-judge: A Complete Guide）](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
- [Arize：LLM 裁判入门与预置评估器（LLM as a Judge — Primer and Pre-Built Evaluators）](https://arize.com/llm-as-a-judge/)
- 阶段 14 · 05  自我改进 (Auto-refinado) con CRITIC (Critico)
- 阶段 14 · 30  评估驱动的智能体开发 (la evaluación de los motores de desarrollo de los cuerpos inteligentes)
- 阶段 14 · 38  审查者读取的验证关卡 审核员的读取的验证关卡
- 阶段 14 · 40  审查报告进入的交接包
