# 综合项目第 29 课:运行框架上端到端编码智能体(Capstone Lesson 29: End-to-End Coding Agent on the Harness)

> Este é o resultado da integração da linha A. Este é um projeto de Python que utiliza estratégias de determinação, políticas deterministas, e não grandes modelos de linguagem. Este tipo de substituição torna o programa operacional.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡）、第 26 课（沙箱）、第 27 课（评估框架）、第 28 课（可观测性），第 14 阶段第 38 课（验证关卡）、第 41 课（真实仓库工作台）、第 42 课（智能体工作台综合项目）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- A partir de agora, o sistema de gestão de dados será desenvolvido em um único e único sistema de gestão de dados.
- 实现确定性策略, através de read_file、run_tests 和 write_file 修复具缺陷──
- O orçamento de um país é um dos principais instrumentos de execução da política monetária.
- Por completo, o operador de dados da OTEL GenAI está a seguir o seu nome.
- 验证智能体用不到12步解决具任务, legal工具不触发任何关卡拒绝──

## 问题(O problema)

A maioria dos smartphones apresenta sua própria independência: caixa de dados individual, quadro de avaliação, transmissão de dados, parece que não há problemas, mas depois de se juntar, é possível encontrar problemas de ligação.

Chain de ligação retorna ALLOW, 沙箱却因关卡链未预料原因拒绝; 评估框架记录通过,OTel 跨度却显示智能体声称使用过的工具被关卡拒绝; Prometeus 计计器应增一次,却增两次;观察预算已经耗尽,智能体却继续运行,因为预算在关卡链中跟踪, 沙箱不知情.

Este curso é um teste integrado de todo o caminho. O teste de integração é realizado por um grupo de pessoas. É necessário que o corpo inteiro complete seis coisas: ler projeto, executar teste, identificar erros, escrever, refazer e refazer testes, e então parar.

## 概念(O conceito)

```mermaid
flowchart TD
  Repo[仓库夹具 Repo Fixture<br/>有缺陷的 src/fizz.py<br/>tests/test_fizz.py] --> Harness
  Policy[策略 Policy<br/>模型的确定性替代实现] -->|工具调用| Harness
  Harness[运行框架 Harness<br/>关卡链 / 沙箱<br/>跨度构建器 / 观察账本] -->|观察| Policy
  Harness --> Out[EvalReport + JSONL<br/>+ Prometheus 暴露文本]
```

智能体策略 一个状态机 (máquina do estado),共五个状态──

`SURVEY`:智能体读取项目文件列表,下一状态为 RUN_TESTS。

`RUN_TESTS`O sistema de controle de dados é um sistema de controle de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

`INSPECT`O que é o problema?

`FIX`O que é o problema?

`VERIFY`O sistema inteligente novamente executou o teste de ordem.

Cada estado responde a uma chamada de ferramenta, cada chamada passa por uma cadeia de ligação. Se a chamada for rejeitada, o corpo inteligente no rastreamento reza e para o relatório.

具缺陷是 `fizz.py`O método de determinação através do expressão correta de test fail messages identificação de falhas, e de saída de correções de documentos.

```figure
cg-harness-weave
```

## Arquitetura

```mermaid
flowchart TD
  Policy -->|步骤| Dispatcher[StepDispatcher]
  Dispatcher --> Gate[GateChain.evaluate]
  Gate -->|ALLOW| Sandbox
  Gate -->|DENY| Refuse[拒绝说明]
  Sandbox --> Obs[观察 Observation<br/>追加到账本]
  Obs --> Span
  Refuse --> SpanErr[Span ERROR]
  Span --> Back[返回策略 Policy]
  SpanErr --> Back
  Back --> Policy
```

Este curso contém o seu próprio funcionamento.`main.py`No meio, em menor escala re-implementar os componentes básicos das primeiras aulas, não é necessário importar a classe adjacente.

## 构建内容(O que você vai construir)

`main.py`提供:

1. Compartilhar as seguintes características:`GateChain`- Não.`Sandbox`- Não.`ObservationLedger`- Não.`SpanBuilder`- Não.`MetricsRegistry`- Não.
2. `CodingAgentPolicy`类:五状态状态机。
3. `Repo`辅助类: 用附带的缺陷具备临时工作目录──
4. `AgentRun`类: estratégias de condução, através de um quadro de`AgentRunReport`- Não.
5. 附带具`fixture_repo/`), contêm src/fizz.py、tests/test_fizz.py, bem como os frameworks de avaliação que são utilizados.
6. 演示:端到端运行策略, impressão passo a passo rastreamento, afirmação através并印标志──

附带具与第27课任务结构相同:一个缺陷文件和一个测试文件―― test failure消息包含足够的信息,确定性策略可根据此识别修复――真实LLM 会做同样的工作,速度更慢、知识检查范围更广,但框架对其要求不变――

## Por que a estratégia não é LLM?

O verdadeiro LLM  necessita de API 密钥、网络调用, também traz dificuldades de verificação de randomization. Este curso se concentra em um quadro de execução.

Esta estratégia é um conjunto rigoroso de comportamento do corpo inteligente: Read取仓库、观察失败测试、定位代码行、输出修复── LLM em um mesmo quadro, experiência do mesmo ciclo, modo de contabilidade totalmente coincidente──

## O que a demonstração afirma)

端到端演示在退出时断言五件事,测试套件以程序方式再次断言──

策略用不少于12步解决具任务──

Observar o orçamento nunca ultrapassar o orçamento.

合法工具未触发任何关卡拒绝──(智能体从未编制被拒绝的工具名──)

Cada passo em traços. Jsonl tem um impacto na transmissão.

Prometheus 暴露结果包含 `tools_called_total{tool="read_file"}`条目和 `tool_latency_ms`- Não.

## Compartilha com o resto da pista A)

O que é o que acontece com o sistema de informação? O que é que é o sistema de informação? O que é que é o sistema de informação? O que é que é o sistema de informação?

## 运行(Forrendo-o)

```bash
cd phases/19-capstone-projects/29-end-to-end-coding-task-demo
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示印印逐步追踪、最终评估报告和 Prometheus 暴露文本,退出码为零──测试覆盖策略状态转换、合成工具调用触发的关卡拒绝、附带设备端到端运行,以及步骤预算不变量(Invariante) 
