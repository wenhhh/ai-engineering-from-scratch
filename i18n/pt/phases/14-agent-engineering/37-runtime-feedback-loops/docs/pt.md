# 运行时反循环(Runtime Feedback Loops)

> Não há nenhuma conclusão sobre o que é o resultado da execução de um pedido de execução.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 35（初始化脚本）
**Time:** 约 50 分钟

## Objectivos de aprendizagem)

- 区分运行时反与可观测性遥测──
- Construir um shell de embalagem 命令并持久化结构化记录的反运行器──
- 确定性地截断大型输出, para que o ciclo permaneça dentro do orçamento do orçamento.
- 缺少反时拒绝推进循环──

## 问题(O problema)

智能体说现在运行测试,下一条消息说全部测试通过──实际却没有运行任何测试──它可能想象出口,也可能运行命令却没有读取结果,或读取后截断失败行──

O sistema de controle de dados (Return Control System) é um sistema de controle de dados que permite a verificação de dados e informações de dados.

## 概念(O conceito)

```mermaid
flowchart LR
  Agent[智能体循环] --> Runner[run_with_feedback.py]
  Runner --> Shell[subprocess]
  Shell --> Capture[stdout / stderr / exit / duration]
  Capture --> Record[feedback_record.jsonl]
  Record --> Agent
  Record --> Gate[验证关卡]
```

### 反记录包含什么 (o que entra em um registro de feedback)

| 字段 | 重要性 |
|-------|----------------|
| `command` | 确切的参数数组，避免 shell 展开带来的意外 |
| `stdout_tail` | 最后 N 行，确定性截断 |
| `stderr_tail` | 最后 N 行，与标准输出分开 |
| `exit_code` | 明确的成功信号 |
| `duration_ms` | 暴露缓慢探测与失控进程 |
| `started_at` | 用于回放的时间戳 |
| `agent_note` | 智能体记录预期结果的一行备注 |

### 截断是确定性的 (A truncation é determinista)

50 MB de dias de funcionamento deixam o ciclo não funcionar normalmente.`...truncated N lines...`标记省略部分, garantir que o mesmo output sempre produz o mesmo registro;. não usar a amostra; o corpo inteligente precisa de verificar que o último erro e resumo final estão localizados no final do output.

### 反与遥测(Feedback versus telemetria)

遥测(Telemetria,阶段 14 · 23,OTel GenAI 约定) face向跨时间审查运行情况的人工操作者──反面向本次运行下一轮──两者共享字段,但保存在不同文件中,采用不同保留策略──

### 缺少反时拒绝推进(Refusou avançar sem feedback)

Se o transportador estiver em estado de captura e saída, registar o seu transporte.`exit_code: null`和 `error: <reason>` Retiro de estado`null`时, o ciclo do corpo inteligente deve recusar a declaração de sucesso.

```figure
wb-feedback-loop
```

## 动手实现(Construir)

`code/main.py`实现:

- `run_with_feedback(command, agent_note)`,封装 `subprocess.run`, capture standard output/standard error/return output/consumo de tempo, determinação de interrupção, re-add to `feedback_record.jsonl`- Não.
- JSONL 流式加载为Python 列表的小型加载器.
- 运行三条命令(sucess、失败、缓慢)并印出各命令最后条记录的演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: para `feedback_record.jsonl`追加三条反记录,并直接印各命令的最后条记录――多次重跑时查看文件尾部,可观察循环记录的累积――

## 实际生产中模式 (patrões de produção em estado selvagem)

Três modos podem reforçar o operador, tornando-o capaz de ser entregue.

**写入时脱敏（Redaction），而非读取时。**Qualquer registro de saída ou erro de padrão pode ser divulgado.`^Bearer `- Não.`password=`- Não.`api[_-]?key=`- Não.`AKIA[0-9A-Z]{16}`(AWS)`xox[baprs]-`(Slack) │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

**使用轮转策略（Rotation Policy），不要只用单一文件。**- Não .`feedback_record.jsonl`限为每文件 1 MB;溢出后轮转为 `.1`- Não.`.2`, abandonado .`.5` O ciclo do corpo inteligente só lida os documentos existentes, portanto, o custo de execução é limitado.

**用父命令 ID 连接重试链（Retry Chains）。**Cada ano , tenho um registro .`command_id`; Re-tentar levar o que foi tentado .`parent_command_id` O processo de auditoria é um processo de avaliação de resultados e de avaliação de resultados.

## 实际应用(Use It)

Modelo de produção:

- **Claude Code Bash 工具。**O instrumento já capturou o padrão de saída, padrão de erro, saída de código e consumo de tempo.
- **LangGraph 节点（Nodes）。**Usar o operador para encher qualquer cone, deixe o registro permanecer fora do estado de imagem.
- **CI 日志。**O revisor não precisa re-exercer um pedido de entrega.

O operador é apenas um pequeno pacote, mas, como possui um formato de registro, pode continuar a ser usado após a mudança de cada quadro.

## 交付成果(Enviá-lo)

`outputs/skill-feedback-runner.md`Produção de projetos`run_with_feedback.py`, configurar um orçamento de corte adequado, o JSONL writer da rede de trabalho, bem como o carregador de leitura por rodada do corpo inteligente.

## 练习(Exercícios)

1. Para cada ano de registos adicionados`cwd`字段,区分在不同目录运行的同一命令──
2. 添加 `redaction`步骤,移除匹配 `^Bearer `Ou `password=`O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `.1`- Não.`.2`文件,将 `feedback_record.jsonl`总大小限制为 1 MB──说明轮转策略的依据──
4. 添加 `parent_command_id`, fazer re-test chain visible: qual ordem gerou a próxima ordem consumir entrada.
5. Para dar a JSONL 传入小型终端用户界面 (TUI), salientar os resultados de recente não-zero-out.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 反馈记录（Feedback Record） | “运行日志” | 包含命令、输出、退出码、耗时的结构化 JSONL 条目 |
| 尾部截断（Tail Truncation） | “裁剪日志” | 确定性地捕获头尾，让记录适配词元预算 |
| 空值即拒绝（Refuse-on-null） | “缺数据就阻止” | `exit_code` 为 null 时循环不得推进 |
| 智能体备注（Agent Note） | “预期标签” | 智能体读取结果前写下的一行预测 |
| 遥测分离（Telemetry Split） | “两个日志文件” | 反馈供下一轮使用，遥测供操作者使用 |

## 延伸阅读(Ler mais)

- [OpenTelemetry GenAI 语义约定（Semantic Conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Guardrails AI x MLflow：确定性安全、个人身份信息与质量验证器（Deterministic Safety, PII, Quality Validators）](https://guardrailsai.com/blog/guardrails-mlflow) 将脱敏模式作为归归测试
- [Aport.io：2026 年最佳 AI 智能体护栏，行动前授权比较（Best AI Agent Guardrails 2026: Pre-Action Authorization Compared）](https://aport.io/blog/best-ai-agent-guardrails-2026-pre-action-authorization-compared/) 工具调用前后捕获
- [Andrii Furmanets：2026 年 AI 智能体，工具、记忆、评估与护栏的实用架构（AI Agents in 2026: Practical Architecture for Tools, Memory, Evals, Guardrails）](https://andriifurmanets.com/blogs/ai-agents-2026-practical-architecture-tools-memory-evals-guardrails) Capacidade de assistência
- 阶段 14 · 23  遥测侧的 OTel GenAI 约定
- 阶段 14 · 24  智能体可观测性平台(Langfuse、Fenix、Opik)
- 阶段 14 · 33                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- 阶段 14 · 38  读取 JSONL 的验证关卡
