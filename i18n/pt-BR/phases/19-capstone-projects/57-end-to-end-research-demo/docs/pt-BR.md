# 端到端研究演示 (Demo de pesquisa de fim em fim)

> A apresentação exige que cada um dos acordos que você escreveu antes possa ser reunido. Se algum deles expõe uma lacuna, a apresentação desta aula deve descobrir-a.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 端到端接通 自动研究循环:初始假设、实验运行器、调度器、评审循环和论文撰写器──
- 通过普通 Python 导入, em vez de framework,组合方向 D 前四课中的基础组件──
- 让循环运行到自行终止,并输出一个列出每个阶段输出演示报告――
- 保持演示的确定性,使测试套件能够断言最终结构──
- Quando o contrato de um estágio é destruído, apresenta um modelo de falha claro, evitando que o segundo estágio continue funcionando.

```figure
ch-research-pipeline
```

## Aqui está o que compõe.

```mermaid
flowchart LR
    Seed[初始假设] --> Sched[迭代调度器]
    Sched --> Exp[实验运行器]
    Exp --> Bus[结果总线]
    Bus --> Sched
    Bus --> Trig[论文触发器]
    Trig --> Pick[最佳结果选择器]
    Pick --> Critic[评审循环]
    Critic --> Writer[论文撰写器]
    Writer --> Report[演示报告]
```

Com seis fases, o introdutor inicial é uma lista de três hipóteses. O redutor usa três conjuntos de hipóteses, executando seis experimentos. O redutor realiza seis experimentos. O redutor seleciona um ou mais artigos e apresenta um ou mais resultados. O redutor da revisão produz um texto final, baseado no resultado.

## Por que importar e não copiar?

Cada aula anterior fornece um tipo de dados e funções abertos.`main.py` Apresentação através de ajustes`sys.path`O sistema de introdução de dados é um sistema de introdução de dados que permite a introdução de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

```mermaid
flowchart TB
    Demo[57: 端到端演示] --> A[54: PaperWriter]
    Demo --> B[55: CriticLoop]
    Demo --> C[56: IterationScheduler]
    Demo --> Inline[内联桩: 初始假设与运行器]
```

Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdu

## 确定性保证 (Garantias de determinação)

演示从构建上保证确定性──实验运运行器的使用设置种子的 numpy──评审循环的修订器按固定顺序遍历固定维度──论文作者使用第 54 课的模拟正文生成器──调度器的 UCB 选择器按代顺序处理平局,而不是随机选择──

给定相同种子,演示会输出相同报告――测试通过运行演示两次并比较清单,断言这一性质――

## 演示报告结构 (forma do relatório demo)

```mermaid
flowchart TB
    Rep[DemoReport 演示报告] --> Sch[scheduler_report 调度报告]
    Rep --> Pick[best_branch 与 best_reward]
    Rep --> Cri[critic_result 评审结果]
    Rep --> Pap[paper_manifest 论文清单]
    Rep --> Term[stop_reason 停止原因]
```

Cada episódio é originário do começo da apresentação. A apresentação não muda de qualquer saída, mas as agrupa.

## 失败模式处理 (manipulação de modo de falha)

Cada fase deve ser bem sucedida, ou pode ser lançada um tipo de erro.

```text
调度器 ........ 返回 SchedulerReport，其中 stop_reason
                属于 {queue_empty, max_experiments, deadline}
最佳结果选择 .. 若未触发任何论文事件，则抛出 NoTriggerError
评审循环 ...... 返回 LoopResult，状态为 converged 或 stopped
论文撰写器 .... 契约被破坏时抛出 PaperValidationError
```

O sucesso de cada fase é definido por um tipo de demonstração de curta duração.`test_no_triggers_raises_typed_error`和 `test_best_picker_raises_when_no_triggers`断言,在没有分支触发事件时,选择器抛出 `NoTriggerError`- Não .`BestResultError`, e sempre não vai usar o redator.

## O melhor resultado escolhido

调度器按分支输出论文触发事件──选择器在所有触发事件中挑选平均奖励最高的分支──平局按分支 ID的字母顺序处理,使演示保持确定性──选择器是一个小纯函数(Pure Function);测试用固定的调度报告锁定其行为──

## 接入评审循环 ((Correção do ciclo crítico)

§ 55 课的评审循环操作 `MiniPaper` apresentação Baseada na seleção`MiniPaper`A partir do momento em que o seu trabalho foi concluído, o seu trabalho foi concluído.`originality_tag`(`>= 0.8`时为高,`>= 0.6`时为中,否则为低)

后修订器代草稿直到收,输出交给论文撰写器──

## 接入论文撰写器 (Correção do escritor de papel)

§ 54                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `Paper`Estruturação`mini_to_full_paper`升级已收的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `MiniPaper`Para a seleção de diferentes componentes, adicione um quadro, e, de acordo com as recomendações do revisor, construa um pequeno conjunto de referências sintetizadas.

## 如何阅读代码(Como ler o código)

`code/main.py`Definindo`BestResultError`- Não.`NoTriggerError`- Não.`DemoReport`- Não.`pick_best_branch`- Não.`build_mini_paper`- Não.`mini_to_full_paper`和 `run_demo`△ Top部导入一次性调整 `sys.path`,并从对应课程引入 `PaperWriter`- Não.`CriticLoop`和 `IterationScheduler`- Não.

`code/tests/test_e2e.py`覆盖: demonstração de final a final de execução e saída de cinco segmentos 均已填满报告"", Determinância entre duas operações"",Não há divisão entre o número de erros de trigger no tempo do excesso de valor"",O documento de validação do contrato de autor foi destruído no tempo do erro"",O documento lista contém um gráfico das divisões selecionadas, bem como as razões para o interrompimento do regulador pertencem a um dos valores previstos".""

## 进一步探索(Vamos mais longe)

 Após o teste de demonstração, vale a pena entrar em três expansões.....................................................................................................................................................................................................................................................

A tarefa da demonstração é provar que o conjunto é uma estrutura.
