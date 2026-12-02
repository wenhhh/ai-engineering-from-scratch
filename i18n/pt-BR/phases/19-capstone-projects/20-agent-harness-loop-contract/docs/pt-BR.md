# 智能体运行框架循环契约(Agent Harness Loop Contract)

> 运行框架(Harness) é o corpo inteligente, o modelo é o processador ((Coprocessor) ⋅ 本课固定循环契约,让你能连接任何模型──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 13 第 01–07 课，阶段 14 第 01 课
**Time:** 约 90 分钟

## Objectivos de aprendizagem)
- O ciclo do quadro do corpo inteligente determina o estado de determinação com transformação evidente.
- 实现十个生命周期子 (子)  Lifecycle Hook) tema, para que os operadores entrem em estratégia、遥测和防护机制──
- 定義两个拉取点 (Pull Point), ciclo em que o controle será transferido para o usuário, e assim com o novo entrada e recuperação.
- 强制执行每会话预算(轮次、工具调用、实际运行时间),超限时不泄露部分状态──
- 输出包含十一种事件类型类型化流,让下游界面和追踪器无需直接检查循环即可订阅

```figure
cf-loop-contract
```

## 框架视角 (O quadro)

O sistema de codificação inteligente de quatro décadas não é um ciclo de conversação, mas um estado-máquina: o operador pode interceptar seus nodos, auditá-los e revisá-los.

Este curso constrói este acordo, nomeando seis estados, dez temas, dois pontos de atraso, dez tipos de eventos e limites orçamentais.

## 状态(Os Estados)

Circulo tem seis estados: cinco estados de atividade, um estado de terminação.

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> PLANNING: run(goal)
    PLANNING --> EXECUTING: 计划已提交
    EXECUTING --> AWAITING_TOOL: 需要 tool_call
    AWAITING_TOOL --> REFLECTING: 结果
    EXECUTING --> REFLECTING: no_tool 步骤完成
    REFLECTING --> EXECUTING: 下一步
    REFLECTING --> PLANNING: 重新规划
    REFLECTING --> DONE: goal_met
    PLANNING --> DONE: no_plan
    DONE --> [*]
```

`IDLE`É a única entrada legal,`DONE`É a única exportação legal,`AWAITING_TOOL`É o único estado em que se encontra o outro ponto de retirada.`on_pause`Não está em estado: quando o orçamento é esgotado ou o pedido de avaliação é feito, ele é iniciado a partir de um estado de atividade arbitrária.

状态机具有确定性──给定相同事件日志,框架将重新进入相同状态──这让你重新放话调试,而不必再调试模型──

## 子主题(Os tópicos do gancho)

子是操作人员介入循环的接口──框架触发十个主题, cada sujeto aceita qualquer número de assinantes,并按注册顺序调用──订阅者可以修改载荷、抛出异常停止本轮,或返回哨兵值(Sentinel)跳过下一步──

```text
before_plan         after_plan
before_tool_call    after_tool_call
before_step         after_step
on_error
on_pause
on_budget_exceeded
on_complete
```

Esta estrutura é adaptada ao Claude Code、Cursor 和 OpenCode 截至2025年中共同采用形态──名称按功能命名,不带品牌──阻止 `rm -rf`O que é que eu faço?`before_tool_call`, enviar OpenTelemetry , acompanhar o segmento de segmentos colocados`after_step`, restabelecer o período de conversa suspendido colocado .`on_pause`- Não.

## Os pontos de puxão)

O ciclo tem dois pontos de transferência de controlo:`AWAITING_TOOL`Não há resultados , não há resultados , não há avanços .`on_pause`, orçamento esgotado ou exigiu claramente a avaliação artificial.

拉取点不是异常,而是回归──调用者检查框架状态,获取框架请求的内容,再调用 `resume(payload)`, framework de stop处继续── é a mesma forma que Python 生成器 (Generador) ∞跨拉取点的传输由你选择:终端用户界面 (TUI) 中是按键,MCP 上是 ∞`tools/call`, na fila de rotina de trabalho.

## 事件流 (O fluxo de eventos)

循环在契约规定的位置向类型化流追加事件──流仅追加──Append-Only), o subscriber pode re-postar de qualquer desvio de quantidade──十一种已实现的事件类型是:

- `session.start`:调用 `run(goal)`时输出一次
- `plan.draft`:规划器回归计划草稿时输出
- `plan.commit`: rascunho apresentado para o plano de atividade
- `step.start`: cada passo de execução começar quando sair
- `step.end`: cada etapa de execução terminação
- `tool.call`: necessidades ferramentas passos para o usuário entregue o controle quando saída
- `tool.result`: porta ferramenta resultados recuperar
- `tool.error`: transportar erro de recuperação, ou 子 suspender调用时输出
- `budget.warn`: atingir o orçamento limitado
- `session.pause`O ciclo de produção é o seguinte:
- `session.complete`O ciclo de`DONE`时输出一次

事件不重复子载荷──子是命令式 (命令式) 的,负责修改或停止;事件是观察式 (事件是观察式) 的,负责记录或发送──应将两者视为正交职责──

## 预算边界(O Envelope Orçamental)

O número de rotas é de três limites: número de rotas, número de ferramentas, número de segundos de execução.`on_budget_exceeded`, exportação`budget.warn`E depois, no próximo, o que se passa?`IDLE`, com orçamento ultralimitado.

O orçamento não é de emergência para parar de abrir e de encerrar a conversa, mas para fazer sair o rendimento.

## 本课不做什么(O que esta lição não faz)

Este curso não utiliza modelos, não registra ferramentas reais, não realiza transmissões, são os conteúdos das últimas quatro aulas.

`main.py`O Planeador de Determinação Central é substituído, retorno a programação de três etapas, dos quais dois etapas necessitam de ferramentas para o resultado.

## 如何阅读代码(Como ler o Código)

`HarnessLoop`É o principal, estado de conservação, 触发子,输出事件.`Budget` restrição de rastreamento,`Event`É um tipo de embalagem de fluxo,`HookRegistry`É uma publicação.`_transition`É a única função do estado de mudança, então o estado não muda.

Desde o início até o fim`main.py`, re-read `code/tests/test_loop.py`测试 fixa cada transformação com cada sequência de iniciação

## 进一步探索(Ir mais longe)

O quadro de produção mais difícil não é o estado, mas fazer o contrato ser executado. Ele deve suportar o planejador.`before_tool_call`抛出异常──本课试演练这些失败模式──运行、破坏这些测试,并增加案例──

Next Next post: O processo de transferência de dados e dados de dados é o processo de transferência de dados e dados de dados.
