# 验证关卡(Porta de verificação)

> 智能体无权自行把工作标记为完成――验证关卡读取范围契约、反日志、规则报告与差异, apenas responder a uma pergunta: esta tarefa realmente foi concluída?

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 33（规则），阶段 14 · 36（范围），阶段 14 · 37（反馈）
**Time:** 约 55 分钟

## Objectivos de aprendizagem)

- A função de determinação do produto de trabalho é definida como:
- O relatório de regras, o relatório de alcance, o relatório de contraste e a diferença foram combinados para uma determinação.
- 输出审查智能体与CI 都能读取的 `verification_report.json`- Não.
- Quando qualquer tipo de obstrução é frustrado, não há exceção.

## 问题(O problema)

O "inteligente" é muito fácil de declarar o sucesso.

- O modelo leu as suas diferenças, e decidiu que era verdade.
- 测试通过了──说得肯定,但没有测试确实运行的记录──
-  satisfação das exigências de aceitação                                                                                                                                                                                                                                                         

工作台的解决办法是一个统一验证关卡:读取智能体已产生的材料,做出判断;;关卡是确定性的,纳入版本控制,纳入CI;;智能体无法收购它;;

## 概念(O conceito)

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

### 关卡检查什么(O que o portal verifica)

| 检查 | 来源产物 | 严重度 |
|-------|-----------------|----------|
| 所有验收命令均已运行 | `feedback_record.jsonl` | block |
| 所有验收命令退出码均为零 | `feedback_record.jsonl` | block |
| 范围检查没有禁止写入 | `scope_report.json` | block |
| 范围检查没有范围外写入 | `scope_report.json` | block 或 warn |
| 所有阻断级规则均通过 | `rule_report.json` | block |
| 反馈中没有 `null` 退出码 | `feedback_record.jsonl` | block |
| 变更文件匹配 `scope.allowed_files` | 两者 | warn |

`warn`发现为判定添注释;`block` detectar impedir a surgência `passed: true`- Não.

### 确定性,而非概率性(determinista, não probabilista)

O mesmo grupo de produtos deve ser avaliado de forma igual. Não pode utilizar o LLM 裁判── LLM 裁判 pertence ao review (fase 14 · 39), o seu objetivo é a avaliação de determinação, e não o estado de determinação──

### Uma reportagem, um caminho)

Quando a missão termina, a lista de saída é uma.`verification_report.json`, escrever`outputs/verification/<task_id>.json` C.I. 消费同一路径──多关卡会分开事实来源──

### 拒绝,不设例外 (Refusado sem exceção)

O sistema inteligente não pode cobrir a interrupção de detecção.`override_reason`和 `overridden_by`O usuário ID.o.o. é uma alteração da assinatura, não uma decisão do corpo inteligente.

```figure
wb-gate-sequence
```

## 动手实现(Construir)

`code/main.py`实现:

- Cada carregador de produtos de entrada, todos usando dados locais, deixe este curso se incluir.
- `verify(task_id, artifacts) -> VerdictReport`純函数──
- 顯示逐项檢查結果及最終通過/失败的印印機──
- 包含三个任务场景的演示:全部通过、范围蔓延、缺少验收──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: três relatórios de determinação, cada um deles mantendo seu próprio guião

## 实际生产中模式 (patrões de produção em estado selvagem)

五种模式把关卡从另一个静态检查任务升级到最终决策点──

**纵深防御（Defense-in-depth），而非单一关卡。**提交前子 → CI 状态检查 → 工具调用前授权子 → 合并前关卡── cada camada é definitiva, uma camada de falta de sucesso é capturada pela camada seguinte──microservices.io 的 2026 年 3 月手明确指出:提交前子不可绕过,因为与模型侧技能不同,它不依赖智能体遵守指令──验证关卡位于 CI/合并前层──

**确定性检查负责防御，模型裁判只处理细微判断。**Antropic  评分标准 答案 代码是否易读、安全、符合风格? 关卡运行第一类,审查员 阶段 14 · 39)运行第二类──混会破坏信号──

**签署的例外放行日志（Signed Override Log），而非 Slack 讨论串。**Cada vez que eu vou`outputs/verification/overrides.jsonl`写入一行,包含时间、发现代码、原因、签署用户、当前 HEAD 提交──运行时拒绝缺少签名的放行; audit轨迹由 git 跟踪──

**把覆盖率下限（Coverage Floor）作为一等检查。** `coverage_report.json`Por`coverage_floor`O teste fornece entrada, limite de entrada é de 80%, mas o teste de cobertura é inferior ao limite de entrada, ou quando o limite de entrada da combinação da última vez é inferior a 1 ponto de centena, o sistema não funciona.

**`--strict` 模式把警告升级为阻止。**Para a publicação de informações públicas ou de informações de emergência sobre a obstrução da entrega,`--strict`O sistema de gestão de dados é um sistema de gestão de dados que permite a implementação de um sistema de gestão de dados.

## 实际应用(Use It)

Modelo de produção:

- **CI 步骤。** `verify_agent`任务对智能体的最终产品运行关卡. Não há`passed: true`Não me deixe ir.
- **交接前钩子（Pre-handoff Hook）。**O sistema de comunicação é um sistema de comunicação que é um sistema de comunicação.
- **人工排查（Manual Triage）。**Quando o corpo inteligente afirma o sucesso e o artificial tem dúvidas, o operador lê o relatório.

关卡是工作台流程的最终决策点──其余工作台支能力── 关卡是工作台流程的最终决策点── 其余工作台支能力── 关卡是工作台流程的最终决策点── 其余工作台支能力── 关卡是工作台流程的最终决策点── 其余工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支能力── 其他工作台支 其他工作台上游──

## 交付成果(Enviá-lo)

`outputs/skill-verification-gate.md`O sistema de acesso a dados é um sistema de acesso a dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

## 练习(Exercícios)

1. 添加 `coverage_floor`检查: test order deve produzir pelo menos 80% de cobertura de relatório.
2. 支持 `--strict`- Como é que é?`warn`升为 `block` registar quaisquer circunstâncias que devem ser reconhecidas como um regime rigoroso.
3. 让关卡除 JSON 外还输出 Markdown 摘要――说明哪些字段应进入摘要及其依据――
4. 添加 `time_since_last_human_touch`检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检查: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检: 检:
5. Quanto é o problema real, quanto é o ruído?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 验证关卡（Verification Gate） | “阻止事情继续的检查” | 针对工作台产物的确定性函数，输出通过／失败判定 |
| 阻断级严重度（Block Severity） | “硬失败” | 阻止 `passed: true`，且需签署例外放行的发现 |
| 例外放行日志（Override Log） | “为什么让它通过” | 含原因与用户 ID 的签署条目，由审查进行审计 |
| 验收命令（Acceptance Command） | “证据” | 零退出状态定义 `done` 的 shell 命令 |
| 单一报告路径（One Report Path） | “事实来源” | `outputs/verification/<task_id>.json`，CI 与人工共同消费 |

## 延伸阅读(Ler mais)

- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [microservices.io：GenAI 开发平台护栏（GenAI Dev Platform: Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [ICMD：2026 年智能体 AI 运维手册（The 2026 Playbook for Agentic AI Ops）](https://icmd.app/article/the-2026-playbook-for-agentic-ai-ops-guardrails-costs-and-reliability-at-scale-1776661990431) 审批关卡阶梯:草稿 → 审批 → 值内自动执行
- [类型检查合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483) Lean 4  como limite superior da determinação
- [logi-cmd/agent-guardrails：合并关卡规格（Merge Gate Spec）](https://github.com/logi-cmd/agent-guardrails) 范围与变异测试关卡
- [Guardrails AI x MLflow](https://guardrailsai.com/blog/guardrails-mlflow) 确定性验证器 como CI 评分器
- 阶段 14 · 27  提示注入防御(关卡的对抗防御搭档)
- 阶段 14 · 36  O âmbito de aplicação do contrato
- 阶段 14 · 37  The关卡评分的反日志
- 阶段 14 · 39  关卡交接给的审查智能体
