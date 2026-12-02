# 范围契约与任务边界(Contractos de âmbito e limites de tarefas)

> O modelo não sabe onde o trabalho termina. O âmbito de acordo é um documento de cada tarefa, que explica de onde o trabalho começa, onde termina e como se retorna ao longo do tempo.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## Objectivos de aprendizagem)

- 编写为智能体在任务开始时读取、供证器在任务结束时读取的范围契约──
- 指定允许文件、禁止文件、验收标准、回滚计划与审批边界──
- 实现范围检查器,将差异与契约比较并标记违规──
- 让范围蔓延可见、可自动检查、可供审查──

## 问题(O problema)

O trabalho do corpo inteligente se espalha. A tarefa é a de reparar erros de registro, mas as diferenças envolvem o processo de registro, o programa de apoio de correio, a base de dados, a leitura e a publicação de um livro.

范围蔓延 é o modelo de falha mais insuficiente na monitorização do trabalho do corpo inteligente, pois o corpo inteligente explica bem a cada passo.

## 概念(O conceito)

```mermaid
flowchart LR
  Task[任务] --> Contract[scope_contract.json]
  Contract --> Agent[智能体循环]
  Agent --> Diff[最终差异]
  Diff --> Checker[scope_checker.py]
  Contract --> Checker
  Checker --> Verdict{范围内?}
  Verdict -- 是 --> Verify[验证关卡]
  Verdict -- 否 --> Block[阻止并提出待解问题]
```

### 范围契约包含什么 (o que entra em um contrato de âmbito)

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少 `forbidden_files`O acordo é incompleto.

### Utilize通配模式,而非原始路径 (Globos, não caminhos brutos)

实际仓库会移动文件──让契约绑定通配模式(`app/**/*.py`- Não.`tests/test_signup*.py`), assim a reestruturação entre os diálogos não vai fazer o acordo falhar.

### 回滚也是范围的一部分(Rollback é parte do escopo)

 escrever como voltar, forçará o autor do contrato a pensar em que problemas podem surgir.

### 范围检查就是差异检查(Cheque de escopo é um cheque de diferença)

智能体产出差异──检查器读取差异、允许通配模式、禁止通配模式, bem como lista de ordens de recepção já em funcionamento── cada infração é uma descoberta com o rótulo, o certificado de venda pode ser rejeitado.

### 范围的两个层级:功能清单与任务契约(Duas altitudes de alcance: a lista de características e o contrato de tarefas)

范围契约约束一个任务,不约束整个项目――智能体可以完全遵守登录修复契约,但在下一轮决定项目还需要设置页、深色模式开关和路由器重写――契约从未被要求回答项目范围内的工作,只回答项目范围内的文件――

O segundo nível precisa de seu próprio idioma original: inteligência em conversa`feature_list.json`◊ É um projeto que é lido por máquina, em ordem de documentos, que está à espera de ser resolvido.`status`Por`todo`Função, em geral`id` escrever um acordo de alcance actual, e deve começar uma segunda função na mesma sessão. fazer apenas uma função uma vez não é mais um sinal de que o corpo inteligente pode encontrar razões para contornar, mas se torna um teste forçado de valor e de ligação de leitura de disco.

```json
{
  "project": "knowledge-base",
  "active": "import-pdf",
  "features": [
    { "id": "import-pdf",   "status": "in_progress", "goal": "import a PDF into the library",        "done_when": "pytest tests/test_import.py && a sample PDF appears in the library view" },
    { "id": "full-text-search", "status": "todo",     "goal": "search document text and rank hits",   "done_when": "query returns ranked results with snippets" },
    { "id": "cite-answers", "status": "todo",         "goal": "answers carry source citations",        "done_when": "every answer renders at least one clickable citation" }
  ]
}
```

| 字段 | 用途 |
|-------|---------|
| `active` | 当前会话唯一可以处理的功能；为空时需选一个并设置 |
| `features[].id` | 范围契约的 `task_id` 指向的稳定短标识 |
| `features[].status` | `todo`、`in_progress`、`done`、`blocked`；同一时间只能有一个 `in_progress` |
| `features[].goal` | 审查者能够验证的一句话目标 |
| `features[].done_when` | 将 `in_progress` 转为 `done` 的验收条件 |

两条规则使清单承担实际约束,而非装饰―― Primeiro,最多一个 `in_progress` Esta invariabilidade em si mesma é o início de verificação                                                                                                                                                                                                                                                        `done`A próxima vez, vamos abrir o quadro de informação, sem precisar de re-reencaminhar o que resta.

契约与清单按最小权限原则组合,与下文的合并方式相同:任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务契约的 任务的 任务的 任务的 任务的 任务的 任务的 任务的 任务的 任务的 任务的 任务的 任务的 任务的`allowed_files`O desempenho actual deve estar no âmbito do que lhe é aplicável, e não pode exceder-se.

```figure
wb-scope-bounce
```

## 动手实现(Construir)

`code/main.py`实现:

- `scope_contract.json`Definir estrutura (Schema), usando o JSON Schema de subset e um conjunto de modelos de distribuição.
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`- Não.
- `scope_check`, De acordo com o acordo de regresso .`(violations, in_scope, off_scope)`- Não.
- 两次演示运行:一次守住范围,一次发生传播──检查器以确确文件和原因标记越界──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、 cada vez que o operador é condenado, bem como preservado `scope_report.json`- Não.

## 实际生产中模式 (patrões de produção em estado selvagem)

Um praticante de  规格强化(specsmaxxing)  , em调用智能体前使用 YAML 编写范围契约, relatório称三周内无效深挖率从 52% 降至21%,没有更换智能体──发挥作用是契约,而不是模型──三种模式能让收益持续──

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`É o código Claude, Curso, Windsurf, Código através do MCP, para cada tarefa.`violationBudget`A redução do orçamento é um sinal de alarme, pois apenas o ultrapassamento do orçamento pode ser negado.`violationSeverity: "error" | "warning"`Utilização: um orçamento razoável determina se a equipe pode continuar a usar o serviço de entrega de um canal ou, eventualmente, o desativar por não suportá-lo.

**按路径类别设置不对称严重度（Severity Asymmetry）。**Para o`docs/**`O âmbito de aplicação é geralmente`warn`;对 `scripts/**`- Não.`migrations/**`- Não.`config/prod/**`O que é que é o que é?`block`◊ Este não-conhecimento deve ser escrito no contrato, e não no tempo de execução, pois varia de projeto para projeto, também com a mudança de tarefa.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束 实际经过时间;超时后,运行时未经重新批准就拒绝继续──针对主机名的 `network_egress`允许列表,防止智能体调用任务范围之外的外部API──这些也是范围维度;文件通配模式是必要条件,但不充分──

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**两份范围契约同时适用时 (por exemplo, contrato de nível de projeto e contrato de atribuição),合并规则是:对 `allowed_files`取**交集**(Os dois acordos devem permitir este caminho),`forbidden_files`取**并集**(qualquer que seja)`time_budget_minutes`取最严格值(最小值),`approvals_required`- Não.`network_egress`Por`None`Expressão de restrição,`[]`- Não.`[...]`Indicar o permitido`None` Adotar o conjunto de outras partes, duas listas de negociações, todas rejeitadas e mantendo todas rejeitadas, 将这些语义写入契约的结构定义, Schema), 让合并能够按照固定规则执行并接受审查

## 实际应用(Use It)

Modelo de produção:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文──子智能体行动前读取契约──
- **GitHub PR。**O protocolo será colocado como um JSON file em PR 正文, ou como um produto de entrada em versão controlada.
- **LangGraph 中断（Interrupts）。**范围违规触发中断; processador quer artificial, é ampliar o alcance do acordo, ou fazer o corpo inteligente voltar para dentro das fronteiras.

契约跟随任务流转――任务关闭时,契约归档至 `outputs/scope/closed/`- Não.

## 交付成果(Enviá-lo)

`outputs/skill-scope-contract.md`De acordo com a descrição de tarefa, a geração de um acordo de alcance, bem como o modo de identificação de uma distribuição, em cada um dos sistemas inteligentes, em um sistema de controle de variação de funcionamento.

## 练习(Exercícios)

1. 添加 `network_egress`字段,列出允许访问的外部主机――拒绝访问其他主机的运行――
2. 扩展检查器:对 `docs/**`采用软失败,对 `scripts/**`采用硬失败──解释这种不对称的依据──
3. 让契约通过静态规则集(no need LLM) de `goal`字段推导 `allowed_files`O que é que se passa na primeira fronteira?
4. 添加 `time_budget_minutes`Na verdade, o tempo passou e eu recusei-me a continuar.
5. Para o mesmo diferença de funcionamento dois acordos. Quando ambos são aplicados simultaneamente, o que é a verdadeira combinação?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(Ler mais)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的 `--strict`模式
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化实证: 52% → 21%
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) Incluir o âmbito do princípio do mínimo de direitos
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统: obrigatório/perguntar/interdire
- 阶段 14 · 27                                                                                                                                                                                                                                                            
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡
