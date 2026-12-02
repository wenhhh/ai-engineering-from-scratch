# 代调度器(Iteration Scheduler)

> Não há um ciclo de pesquisa do regulador, é apenas uma fila de pesquisas que é muito esperada.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir de agora, o estudo será realizado em um conjunto de diferentes áreas de trabalho.
- Usando o assíncio e executando várias experiências, o regulador pode fazer todos os seus lugares funcionar continuamente.
- Us置信上界 (UCB) para cada hipóteses, faz o redutor poder cortar os baixos lucros, não abandonando a exploração.
- O resultado será concluído e expulsado, até a fase de redação do artigo e a fase de reinserção, para que os resultados sejam mais positivos.
- 输出逐代追踪记录,包含分支评分、槽位占用和剪枝决策──

```figure
ch-ucb-scheduler
```

## Por que precisa de um redutor e não de uma lista de trabalho?

Quando as tarefas são independentes umas das outras, não há problema em fazê-lo. Mas a tarefa de pesquisa não é independente: as descobertas da terceira experiência alteram a prioridade da quarta, quinta experiência.

关键设计选择是评分规则──贪心评分器总是选择当前领先者,从不探索;均评分器从不利用已有优势──UCB(置信上界) 取两者之间的路径:利用领先分支,同时尝试较少分支预留容量──

## 系统结构 (forma do sistema)

```mermaid
flowchart LR
    Queue[假设队列] --> Sched[调度器]
    Sched --> Slot1[槽位 1]
    Sched --> Slot2[槽位 2]
    Sched --> Slot3[槽位 3]
    Slot1 --> Bus[结果总线]
    Slot2 --> Bus
    Slot3 --> Bus
    Bus --> Score[UCB 评分器]
    Score --> Queue
    Bus --> Paper[论文撰写扇出]
```

队列保存假设──槽位空时,调度器选择 UCB最高假设──每个槽位异步运行一个实验──完成的实验将结果发送到总线──总线更新来源分支的 UCB 统计数据,并在分支收益越值时,将结果扇出到论文写作阶段──

## 假设数据结构(A forma da hipótese)

```mermaid
flowchart TB
    Hyp[Hypothesis 假设] --> Id[id 标识]
    Hyp --> Branch[branch 分支标识]
    Hyp --> Payload[payload 载荷字典]
    Hyp --> Stats[运行次数与奖励总和]
    Stats --> Runs[runs 运行次数整数]
    Stats --> Sum[reward sum 奖励总和浮点数]
```

`branch`É a chave do UCB 统计数据. Muitas hipóteses podem ser compartilhadas.`runs`É o número de experiências concluídas,`reward_sum`É um valor acumulado.

## UCB 评分(UCB pontuação)

本课使用经典的 UCB1 公式──

```math
\text{ucb}(\text{branch}) = \text{mean\_reward}(\text{branch}) + c \sqrt{ \frac{\ln(\text{total\_runs})}{\text{runs}(\text{branch})} }
```

`total_runs`É o total de todas as partes que já completaram a experiência.`c`É explorar o peso,本课默认使用`sqrt(2)`◊ Operar o número de vezes por 0`+inf`, para que as sub-brancas ainda não tentadas sejam sempre ajustadas. As sub-brancas com alta remuneração média manterão alta até que outras se encaixem.

剪枝(Pruning) Inspecção independente de seleção.`prune_after_runs`Próximo:`3`) 后, se a remuneração média for inferior ao limite absoluto`0.2`), o corte de ramos será transferido da posterior regulação.

## Use asyncio 的并行槽位(Párellas com asyncio)

调度器用 `asyncio.create_task`Cada tarefa é executada por um operador de experiências, e é devolvido.`Result`de `async def`O objeto pode ser utilizado através do ciclo principal.`asyncio.wait(..., return_when=asyncio.FIRST_COMPLETED)`Esperar o conjunto de tarefas em execução e, a cada vez que for concluído, enviar avaliações.

```mermaid
sequenceDiagram
    autonumber
    participant S as 调度器
    participant Q as 假设队列
    participant R as 实验运行器
    participant T as 运行中任务
    S->>Q: 弹出 UCB 最高的假设
    S->>R: create_task(run(hypothesis))
    R-->>T: Result（任务完成）
    S->>T: await wait(FIRST_COMPLETED)
    S->>S: 更新 UCB 统计
    S->>Q: 后续假设重新入队
```

Três espaços e lançamento de operações. O ciclo principal não se impede de uma única experiência.

## 扇出:论文触发器(Fan-out: desencadeadores de papel)

Quando a média de prêmios é superior`paper_threshold`(默认 `0.7`), e que não tenha sido criado um artigo, o regulador para a lista de saída`paper.trigger`事件──下游的第 54 课文 作者会收取它──本课将触发事件收集为列表,以便测试断言──

## 扇出:后续假设(Fan-out: hipóteses de acompanhamento)

Quando o resultado é elevado, o regulador pode utilizar o que o usuário oferece.`expander`, em um mesmo ramo gerar uma ou mais hipóteses posteriores.`Result`Até`list[Hypothesis]`O curso oferece um amplificador de determinação: quando a recompensa excede o resultado do trabalho, tudo gera duas hipóteses posteriores.

## 预算(Orçamentos)

两项预算保护调调度器, evitar o ciclo de perda de controlo

```text
max_experiments    : 所有分支运行的实验总数
max_seconds        : 实际耗时上限（asyncio 时间）
```

任一预算触发后调度器停止调度新任务, esperar o término da missão em execução, re-retorno do registro final de rastreamento.`stop_reason`- Não.

## 追踪记录与最终报告 (O rastreamento e o relatório final)

Cada decisão de regulamentação ([[seleção]], expedição, resultado, secção, fator]] é emitida em um evento.

## 如何阅读代码(Como ler o código)

`code/main.py`Definindo`Hypothesis`- Não.`Result`- Não.`BranchStats`- Não.`IterationScheduler`, bem como retorno de prêmios previsíveis de asyncio  experimentar operadores `make_deterministic_runner`工厂──运行器休眠固定的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `delay_ms`(默认 `5ms`), para observar e desenvolver comportamentos.

`code/tests/test_scheduler.py`覆盖:UCB 优先选择未尝试分支、并行槽位占用、越过值时论文触发、低收益试验后分支剪枝、扇出后期假设,以及预算退出(número de experimentações e o tempo de expansão real são duas espécies)

## 进一步探索(Vamos mais longe)

O real desenvolvimento vai precisar de três expansões. Primeiro, o real desenvolvimento de um sistema de controle de dados deve ser feito em uma base de dados de dados, segundo o qual o sistema de controle de dados deve ser feito em uma base de dados, segundo o qual o sistema de controle de dados deve ser feito em uma base de dados.

O módulo permite que o estudo não seja mais uma lista de trabalho. Uma vez que o UCB e o seu módulo de trabalho se juntem, outras melhorias podem ser combinadas.
