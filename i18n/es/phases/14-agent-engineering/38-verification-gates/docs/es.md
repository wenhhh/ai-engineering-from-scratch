# 验证关卡(puertas de verificación)

> 智能体无权自行把工作标记为完成――验证关卡读取范围契约、反日志、规则报告与差异, sólo responder a una pregunta: ¿Realmente se ha completado esta tarea?

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 33（规则），阶段 14 · 36（范围），阶段 14 · 37（反馈）
**Time:** 约 55 分钟

## 学习目标 (Objetivos de aprendizaje)

- La función de determinación de los productos de trabajo se define como:
- La Comisión Europea ha aprobado el informe de la Comisión sobre la aplicación de las normas y la aplicación de las normas y de las normas de aplicación de las normas y de la legislación sobre la protección de las personas.
- 输出审查智能体与CI城市能读取的 `verification_report.json`¿Qué es eso?
- Cuando cualquier obstáculo se produce en el fracaso, no hay excepción.

## 问题(El problema)

智能体 es demasiado fácil declarar el éxito. Hay tres formas principales de fracaso:

- El modelo lee sus diferencias, decide si es cierto.
- 测试通过了──说得肯定,但没有测试确实运行的记录──
-  satisfacer los requisitos de aceptación.                                                                                                                                                                                                                                                          

工作台的解决方案是一个统一验证关卡:读取智能体已产生的材料,做出判断;;关卡是确定性的,纳入版本控制,纳入CI;;智能体无法收购它;;

## 概念(El concepto)

```mermaid
flowchart TD
  Diff[差异] --> Gate[verify_agent.py]
  Scope[scope_report.json] --> Gate
  Rules[rule_report.json] --> Gate
  Feedback[feedback_record.jsonl] --> Gate
  Gate --> Verdict[verification_report.json]
  Verdict --> Pass{通过?}
  Pass -- 是 --> Review[审查智能体]
  Pass -- 否 --> Refuse[拒绝完成并告知人工]
```

### 关卡检查什么(Qué verifica la puerta)

| 检查 | 来源产物 | 严重度 |
|-------|-----------------|----------|
| 所有验收命令均已运行 | `feedback_record.jsonl` | block |
| 所有验收命令退出码均为零 | `feedback_record.jsonl` | block |
| 范围检查没有禁止写入 | `scope_report.json` | block |
| 范围检查没有范围外写入 | `scope_report.json` | block 或 warn |
| 所有阻断级规则均通过 | `rule_report.json` | block |
| 反馈中没有 `null` 退出码 | `feedback_record.jsonl` | block |
| 变更文件匹配 `scope.allowed_files` | 两者 | warn |

`warn`发现为判定添注释;`block` detectar impedir que aparezca `passed: true`¿Qué es eso?

### 确定性,而非概率性 (determinista, no probabilista)

El mismo grupo de productos debe obtener el mismo juicio. No puede utilizar el LLM 裁判。 LLM 裁判 pertenece al reviso.

### Un informe, un camino)

Cada tarea termina,关卡输出一个`verification_report.json`, escribe`outputs/verification/<task_id>.json` CI 消费同一路径──多关卡会分开事实来源──

### 拒绝,不设例外 (Refusión sin excepción)

 El cuerpo inteligente no puede cubrir los niveles de detección de bloqueo`override_reason`Y `overridden_by`ID de usuario. La excepción es que el cambio de firma, no la decisión del cuerpo inteligente.

```figure
wb-gate-sequence
```

## 动手实现(Construirlo)

`code/main.py` realización:

- Cada cargador de productos de importación, todo usando datos locales, haga que este curso se incluya.
- `verify(task_id, artifacts) -> VerdictReport`纯函数──
- 显示逐项检查结果及最终通过/失败的打印机──
- 包含三个任务场景的演示:全部通过、范围蔓延、缺少验收──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: Tres informes de determinación, cada uno de ellos contiene un guión junto a otro.

## 实际生产中的模式 (modelos de producción en el medio ambiente)

五种模式把关卡从另一个静态检查任务升级为最终决策点──

**纵深防御（Defense-in-depth），而非单一关卡。**提交前子 → CI 状态检查 → 工具调用前授权子 → 合并前关卡── cada capa es definitiva, una capa pierde de fracaso por la captura de la siguiente capa──microservices.io de 2026  3月手明确指出:提交前子不可绕过,因为与模型侧技能不同,它不依赖智能体遵守指令──验证关卡位于CI/合并前层──

**确定性检查负责防御，模型裁判只处理细微判断。**La norma híbrida de 2026 de la Antropic (Antropic) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (HYBRID) (H) (H) (HYBRID) (H) (H) (H) (HYBRID) (H) (H) (H) (H) (HYBRID) (H) (H) (H) (H) (H) (H) (HYBRID) (H) (H) (H) (H) (H) (H) (H) (HYBRID) (H) (H) (H) (H) (H) (H) (H) (H) (HYBRID) (H) (H) (H) (H) (HYBRID) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H) (H)

**签署的例外放行日志（Signed Override Log），而非 Slack 讨论串。**Cada vez que me voy hacia`outputs/verification/overrides.jsonl`写入一行,包含时间、发现代码、原因、签署用户、当前 HEAD 提交──运行时拒绝缺少签名的放行;审计轨迹由 git 跟踪── estos registros hacen que las excepciones de la política de liberación puedan ser aceptadas por la auditoría, no sólo por las disposiciones formales──

**把覆盖率下限（Coverage Floor）作为一等检查。** `coverage_report.json`Por lo tanto ,`coverage_floor`检查提供输入,默认下限为80%──实测覆盖率低于下限,或比上次合并的下限下降超过1百分点时,关卡失败──没有这个检查,智能体会删失测,而验证报告仍然全绿──

**`--strict` 模式把警告升级为阻止。**En caso de que se haya emitido una información pública o un informe posterior a un accidente,`--strict`La aplicación de la ley de la ley de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de los Estados Unidos de América de la América de los Estados Unidos de América de América de los Estados Unidos de América de América de la América de la América de la América de la América de la América de la América de la América de América de la América de la América de la América de América de la América de la América de América de la América de América de América de la América de América de América de América de la América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América de América

## 实际应用(Use It)

Modelo de producción:

- **CI 步骤。** `verify_agent`任务对智能体的最终产品运行关卡. 没有`passed: true`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
- **交接前钩子（Pre-handoff Hook）。**智能体运行时在生成交接文档前调用关卡──没有通过判定,就没有交接──
- **人工排查（Manual Triage）。**Cuando el cuerpo inteligente afirma que el éxito y el artefacto tienen dudas, el operador lee el informe.

关卡是工作台流程的最终决策点──其余工作台支能力 (Pareces de la mesa de trabajo) están ubicadas en su cima──

## 交付成果(Envío)

`outputs/skill-verification-gate.md`Los datos de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los usuarios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de acceso a los servicios de los servicios de acceso a los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de los servicios de

## 练习(Ejercicios)

1. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `coverage_floor`检查: el orden de prueba debe producir al menos un 80% de cobertura de la información.
2. 支持 `--strict`模式, será cada `warn`升为 `block` Recordar en qué casos se debe utilizar un modelo estricto.
3. 让关卡除 JSON 外还输出 Markdown 摘要──说明哪些字段应进入摘要及其依据──
4. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `time_since_last_human_touch`检查: cualquier documento editado en 60 segundos después de pulsar artificial, excluye el alcance de la etiqueta.
5. ¿Cuántos hallazgos son problemas reales, cuánto es ruido? ¿Dónde se necesita ampliar el sistema?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 验证关卡（Verification Gate） | “阻止事情继续的检查” | 针对工作台产物的确定性函数，输出通过／失败判定 |
| 阻断级严重度（Block Severity） | “硬失败” | 阻止 `passed: true`，且需签署例外放行的发现 |
| 例外放行日志（Override Log） | “为什么让它通过” | 含原因与用户 ID 的签署条目，由审查进行审计 |
| 验收命令（Acceptance Command） | “证据” | 零退出状态定义 `done` 的 shell 命令 |
| 单一报告路径（One Report Path） | “事实来源” | `outputs/verification/<task_id>.json`，CI 与人工共同消费 |

## 延伸阅读(Lea más)

- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [microservices.io：GenAI 开发平台护栏（GenAI Dev Platform: Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [ICMD：2026 年智能体 AI 运维手册（The 2026 Playbook for Agentic AI Ops）](https://icmd.app/article/the-2026-playbook-for-agentic-ai-ops-guardrails-costs-and-reliability-at-scale-1776661990431) 审批关卡阶梯:草稿 → 审批 → 值内自动执行
- [类型检查合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483) Lean 4  como límite superior de la determinación
- [logi-cmd/agent-guardrails：合并关卡规格（Merge Gate Spec）](https://github.com/logi-cmd/agent-guardrails) 范围与变异测试关卡  范围与变异测试关卡
- [Guardrails AI x MLflow](https://guardrailsai.com/blog/guardrails-mlflow) 确定性验证器 como CI 评分器
- 阶段 14 · 27  提示注入防御(关卡的对抗防御搭档)
- 阶段 14 · 36  El alcance de la ejecución del contrato
- 阶段 14 · 37  El precio de la evaluación de la revista
- 阶段 14 · 39  关卡交接给的审查智能体
