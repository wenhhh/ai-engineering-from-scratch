# 长时间后台智能体:持久执行(Agentes de fundo de longa duração: Execução duradoura)

> O ambiente de produção é um ambiente de vida inteligente, não de um só.`while True`循环持续运行──每次 LLM 调用都被封装为支持检查点、重试和重放活动(Actividade)──Temporal of OpenAI Agents SDK 集集集成于 2026 年 3 月正式全面可用(Generalidade de disponibilidade,GA)──Claude Code Routines(Antropic)`thread_id`Por trás destas interfaces mais fáceis de usar, há um modelo maduro de arranjo de fluxo de trabalho; o novo é apenas o LLM que utiliza essa atividade de incerteza, o resultado deve ser re-imposto de forma determinada na recuperação.

**Type:** Learn
**Languages:** Python（标准库，最小持久执行状态机）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~60 分钟

## 问题(O problema)

设想智能体运行四小时,调用三个工具,两次询问用户,发出四十次 LLM 调用,运行到一半,主机重启,会怎么样?

- 朴素 `while True`循环:Todos perdidos, de volta ao início.
- 持久执行(Durable execution): desde o último checkpoint restore── já completado atividade não re-executada, e desde o 持久日志重放结果── usuário não re-re- aprovação, já completado LLM 调用不重复计费──

Este é o modelo que o mecanismo de trabalho tem entregue há décadas.

Este curso sempre envolve um problema: a tarefa dura mais tempo, a confiabilidade fica mais baixa. METR  observou 35 min de degradação  fenômeno, taxa de sucesso com o tempo da tarefa atravessar quase segundo relações decrescem  Perdurada execução faz com que o corpo inteligente possa funcionar mais tempo, até mesmo acima da sua confiabilidade.

## 概念(O conceito)

### 活动、工作流与重放 (Atividades, fluxos de trabalho e repetição)

- **工作流（Workflow）**O código de classificação de determinação, define a ordem de execução da atividade, as condições de execução e de espera.
- **活动（Activity）**• Não-confiança, possibilidades de fracasso de trabalho, como LLM 调用、工具调用、文件写入、HTTP 请求──记录每个活动输入及完成后的输出──
- **事件日志（Event log）**O processo de gestão de dados é o seguinte:
- **重放（Replay）**Resumindo: recuperação de tempo de trabalho; atividade concluída retornar diretamente ao resultado do日志, não executada; apenas atividade de execução não concluída.

Esta é a mesma forma que React faça face a DOM virtual re-renovação, ou Git do submetido re-construir um arco de trabalho.

### LLM 调用为何适配(Por que chamadas de LLM se encaixam no padrão)

LLM 调用 tem as seguintes características:
- 结果不确定(温度 > 0; até mesmo temperatura é 0, diferentes modelos versiones的结果也可能变化)。
- 成本高( já há gastos, também há atrasos)
- Talvez não seja o caso.
- Pode ter efeitos secundários (︎).

Esta é a característica do processo. Em cada Mestrado, o processo de reabastecimento é feito com a utilização de um processo de reabastecimento, de um índice de reabastecimento de provas, de um ponto de reabastecimento de provas e de um processo de reabastecimento de provas.

### É`thread_id`Porquê? Porquê? Porquê?

LangGraph、Microsoft Agent Framework、Cloudflare Durable Objects、Claude Code Routines são iguais ao mesmo formato de API:`thread_id`Ou igual preço identificando o que é, cada estado transferido para o final, em conformidade com PostgreSQL, desenvolvido com SQLite, cache com Redis), recuperado, read取最新检查点──

后端选择 é muito importante:

- **PostgreSQL**O programa de análise de dados é um dos principais programas de análise de dados da LangGraph.
- **SQLite**: só para desenvolvimento local, transferência para outros servidores, perda de dados na máquina original.
- **Redis**O AOF/快照时是临时的.
- **Cloudflare Durable Objects**: transparente distribuído, em exclusivo limite de definição, persistência de horas a semanas.

### 人工输入作为一等状态 (Input humano como um estado de primeira classe)

Pre-proposição após submissão (§ 15 课) necessidades de duração  espera para o estado humano.

### 35 分钟退化 (A degradação de 35 minutos)

METR observou que cada classe de inteligência que recebe a medição em funcionamento contínuo excede ~35 minutos, a confiabilidade diminuiu. O tempo de execução duplicou-se, a taxa de falhas varia aproximadamente para quatro vezes. O problema de execução duradoura não pode ser resolvido, apenas para que o corpo inteligente possa funcionar até a sua confiabilidade insuficiente para suportar o tempo. A prática mais segura é: definir um ponto de verificação com base na execução duradoura, exigir a confirmação artificial quando a execução é recuperada.

### 何时持久执行不是正确答案 ((quando a execução duradoura é a resposta errada)

- 短短几分钟无人工输入运行,开销 > 收益──
- 严格只读的信息检索──
- Requisitos de precisão para a execução de tarefas dentro da janela de texto abaixo, por exemplo, algumas tarefas de cálculo  geração única

```figure
memory-consolidation
```

## 实际应用(Use It)

`code/main.py`Us Python 标准库实现最小持久执行引擎, suportar:

- `@activity`装饰器,将输入输出记录到 JSON 事件日志──
- 串联活动工作流函数──
- `run_or_replay(workflow, event_log)`Função, re-instalação e re-exercício

驱动程序模拟三活动工作流,中途崩,展示(a) simplesmente tentar reexecutar toda a atividade,

## 交付成果(Enviá-lo)

`outputs/skill-durable-execution-review.md`审查拟议长时间 Inteligência física e física (智能体部署)                                                                                                                                                                                                                                                      

## 练习(Exercícios)

1. 运行 `code/main.py`◊ observar o número de vezes que o exercício de re-instalação e re-instalação variações.

2. O motor de brinquedo será alterado para uso definitivo.`thread_id`❖ 模拟共享引擎的两个发发会话,确认事件日志不冲突──

3. 选引擎中的一个活动,引入不确定性,例如在工作流决策中读取实际时钟时间──展示重放分歧,解释真实引擎如何处理(`Workflow.now()`API) 

4. 阅读 LangChain 文章, listing each state of operation and its coverage of failure mode, lista de cada estado de perpetuidade do funcionamento e de seus padrões de falha.

5. Para 6 horas de programação autônoma de tarefas de design de ponto de inspecção estratégia: onde é que se encontra o ponto de inspecção?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 工作流（Workflow） | “智能体脚本” | 确定性编排代码，可从事件日志重放 |
| 活动（Activity） | “一个步骤” | 非确定单元（LLM/工具调用），前后记录日志 |
| 事件日志（Event log） | “后端存储” | 每次状态转移的持久记录 |
| 重放（Replay） | “恢复” | 重跑工作流，已完成活动返回日志结果而不重执行 |
| 检查点（Checkpoint） | “存档点” | 以 thread_id 为键的持久状态，恢复取最新 |
| thread_id | “会话键” | 界定持久状态范围的标识符 |
| 35 分钟退化（35-minute degradation） | “可靠性衰减” | METR：成功率随时程近似二次下降 |
| 非确定性（Non-determinism） | “重放漂移” | 实际时钟、随机数、LLM 输出，必须注册为副作用 |

## 延伸阅读(Ler mais)

- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop)O orçamento, a rotina, a recuperação do significado.
- [Microsoft：Agent Framework 人在回路与检查点](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)Requerimento de informaçãoEvent 形态。
- [LangChain：生产深度智能体背后的运行时](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents)Requisitos específicos:
- [OpenAI Agents SDK + Temporal 集成（Trigger.dev 公告）](https://trigger.dev):LLM 调用活动形态──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Não é o que eu quero.
