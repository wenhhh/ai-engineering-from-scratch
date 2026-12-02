# 综合项目第 25 课:验证关卡与观察预算(Capstone Lesson 25: Verificação Gates e o Orçamento de Observação)

> Não há estrutura de funcionamento do corpo inteligente de nível de verificação. A Agente Harness, apenas apresenta a vontade do engenheiro.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 20–24 课（路线 A1：智能体循环、工具注册表、消息存储、提示词构建器、模型路由器），第 14 阶段第 33 课（指令作为约束）、第 36 课（范围契约）、第 38 课（验证关卡）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- Construção`VerificationGate`协议, provide certa `evaluate(call)`- É o que é?
- O orçamento, o tempo e a eficiência, o número de páginas e as regras de expressão, o sistema de comunicação, o sistema de comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e comunicação, o sistema de comunicação e comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação e a comunicação, o sistema de comunicação e a comunicação, o sistema de comunicação e a comunicação e a comunicação.
- Utilizadas por ferramentas e rotas de índice `ObservationLedger`Seguindo-se a cada observação.
-  O orçamento acumulado para observação será ultrapassado quando for rejeitado o uso de ferramentas.
- 输出下游可观测性 Observabilidade `GateDecision`- Não.

## 问题(O problema)

Quando o framework de execução permite o modelo livre de utilização de ferramentas, surgem três tipos de problemas na primeira hora de utilização real:

Primeiro tipo é o observador sem limites. O custo do material é muito alto, a capacidade de processamento de um corpo inteligente é muito baixa.

Segundo tipo é o tempo efetividade (Stale Recency) ⋅ Long task cumulated fifty times tool调用, modelo reads the result of the third round for the first time read_file as real time state reads ⋅ Quarto quarto ciclo de modificações não surgiu, pois a ordem de prioridade do constructor de palavras foi a primeira observação ⋅

O terceiro tipo é a "preparar" de "preparar"`web_search`Começa, mas não é executado.`shell`O modelo de criação de ferramentas é um nome, e o framework é um padrão de lançamento.

验证关卡(Verification Gate) é um componente responsável pelo rejeição no framework. Não é um modelo, nem um juiz, mas sim sobre o`(call, history, ledger)`Definição de um modelo de determinação, de regresso ALLOW ou DENY 及原因──原因会写入日志并告知模型, em seguida, o ciclo continua ou se suspende──

## 概念(O conceito)

```mermaid
flowchart LR
  Call[tool_call] --> Chain[关卡链 Gate Chain]
  Chain -->|ALLOW| Dispatch[分派工具]
  Chain -->|DENY| Reason[原因]
  Reason --> Store[追加至消息存储]
  Reason --> Refusal[递增 refusal_count]
  Reason --> Loop[循环继续<br/>或达到阈值后中止]
```

 qualquer coisa que tenha `evaluate(call, ctx) -> GateDecision`Os componentes do método podem ser utilizados como um sistema de operações.

Este curso oferece quatro caras:

- `WhitelistGate` allowed tool name is manifestamente collection, collection outside a law rejeição é o custo mínimo de关卡, primeiro executado
- `RegexGate` Utilizando expressão regular (Expressão regular)`rm -rf`O shell 调用, ou o acesso interno do IP  HTTP 调用── depende apenas do cargo de调用, é pura função──
- `RecencyGate`◊ Modelo só vê observações de N 轮, observações mais antigas são bloqueadas.
- `BudgetGate`O número de palavras acumuladas em todo o discurso tem um limite.

 observar contabilidade responsável por contabilidade. Por cada vez que o sucesso das ferramentas é chamado para escrever uma linha: nome de ferramenta, rotas, números de palavras de saída, valor acumulado. O livro responde a duas questões: o modelo olhou em geral quanto conteúdo, bem como o conteúdo de ferramentas X.

```figure
cg-gate-chain
```

## Arquitetura

```mermaid
flowchart TD
  Harness[AgentHarness<br/>第 20–24 课] --> Chain[GateChain<br/>WhitelistGate / RegexGate<br/>RecencyGate / BudgetGate]
  Chain -->|ALLOW| Dispatch[tool_dispatch]
  Dispatch --> Result[工具结果]
  Result -->|写入| Ledger[ObservationLedger<br/>逐工具计数<br/>累计值]
  Ledger -->|记录| Store[MessageStore]
```

框架 quer quer关卡链,关卡链放行或拒绝;;放行后工具运行、账本计数、结果添加到消息存储; rejeitar, rejeitar informação como sistema de informação entregue ao modelo, re-procurar ou suspender por meio do ciclo.

## 构建内容(O que você vai construir)

实现包含一个 `main.py`及测试──

1. `Observation`Com`ToolCall`Número de dados (dataclasse) definido
2. `ObservationLedger` registos `(turn, tool, tokens)`- Não, não.`cumulative()`Com`per_tool(name)`- Pergunta.
3. `GateDecision`- Não .`(allow, reason, gate_name)`- Não.
4. `VerificationGate`É um acordo, cada um tem que ser realizado.`evaluate(call, ctx)`- Não.
5. `GateChain`封装有序列表,依次调用关卡并返回首次拒绝;全部通过才返回允许──
6. O ciclo de desenvolvimento de um pequeno corpo inteligente sintetizado de três ciclos.

词元计计器刻意采用简单的 `len(text) // 4`启发式估算──本课重点是关卡的连接机制,而不是分词器 (tōkenizer)──生产环境应替换为真实分词器──

## Por que a cadeia de ordem importa)

O custo de rejeição é inferior ao de deixar-se ir.`WhitelistGate` Execução $O(1)$哈希查询;`RegexGate`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $O(\text{pattern} \cdot \text{argv})$O artigo 2.o`RecencyGate`读取消息存储的一小段;`BudgetGate`读取整个账本──按成本增排,可以在执行高成本工作前让被拒绝的调用短路──

Além disso, a estrutura deve ser utilizada de forma legal, mas o quadro ainda precisa se concentrar no seu efeito; o orçamento, por definição, só é que os outros componentes são aprovados.

## Compartilha com o resto da pista A)

O primeiro curso oferece um ciclo, um registro de ferramentas, um armazém de mensagens, um argumento entre constructores e modelos. O segundo curso oferece um nível de dados sobre a aplicação de dados e dados. O segundo curso oferece um conjunto de dados e dados sobre a aplicação de dados e dados.

## 运行(Forrendo-o)

```bash
cd phases/19-capstone-projects/25-verification-gates-observation-budget
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

 apresentação de rotas de impressão de informações de rastreamento, contendo cada decisão de um canal, e em saída de código zero de conclusão.
