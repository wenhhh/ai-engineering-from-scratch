# 综合项目第 27 课:基于任务具的评估框架(Capstone Lesson 27: Eval Harness with Fixture Tasks)

> 编码智能体的质量, depende de você usar para medir seu conjunto de tarefas. 编码智能体的质量, depende de você usar para medir seu conjunto de tarefas. 编码智能体的质量, depende de você usar para medir seu conjunto de tarefas. 编码智能体的质量, depende de você usar para medir seu conjunto de tarefas.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡）、第 26 课（沙箱运行器），第 14 阶段第 30 课（评估驱动的智能体开发）、第 19 课（SWE-bench 与 GAIA 基准）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- A tarefa deve ser definida como objetivo, preparando os passos e verificando o conjunto de três componentes.
- Para cada tarefa, calcula-se o pass@1 和 pass@k。
- O atraso e o custo serão considerados como indicadores de valor médio e 95%.
- O documento de identificação será publicado em 31 de janeiro de 2015.
- 输出回归 追踪脚本可读的结构化 JSON 报告──

## 问题(O problema)

 sem um quadro de avaliação, os testes de base de inteligência são afetados por três tipos de falhas.

Primeiro é o processo de não experiência. O corpo inteligente afirma ter corrigido um erro, o corpo humano analisa uma olhada na diferença e coloca o conjunto em branco, três semanas depois o teste de regresso descobre o mesmo erro. O corpo inteligente dá uma raciocínio aparentemente razoável, na prática nada também não foi corrigido.

Segundo, a redução de um número de tarefas não verificadas, o que permite que o corpo inteligente se eleve em 4% em tarefas de interesse, mas retroceda em 14% em tarefas de interesse.

O terceiro tipo é o conjunto de missões. O primeiro avalia que foram executadas cem missões, o segundo apenas executou noventa e cinco delas, porque alguém renomeou cinco.

O quadro irá transformar estes problemas em fatos verificáveis: cada vez em ordem verificável, cada peça será executada, e o teste de determinação será efectuado para devolver o verificador verdadeiro ou falso.

## 概念(O conceito)

```mermaid
flowchart LR
  F1[fixtures/task_001/<br/>task.json + expected/] --> Harness
  F2[fixtures/task_002/<br/>...] --> Harness
  Harness[评估框架 Harness<br/>对每个任务：<br/>准备环境 / 运行智能体采样 k 次 /<br/>验证每次采样 /<br/>记录延迟与成本]
  Harness --> Report[EvalReport<br/>pass@1 / pass@k<br/>平均毫秒数 / p95 毫秒数<br/>平均成本]
```

`FixtureTask`Por um pequeno JSON arquivo e selecionável`expected/`É um dos principais meios de comunicação.`id`- Não.`goal`(São-lhe-ei o que é que eu faço)`setup`块(放入临时工作目录文件) e `verifier`块──验证器块指定框架验证器注册表中的函数名称,并提供参数──

Três tipos de estrutura de testes podem cobrir a maioria das tarefas de valor:

A primeira é:`file_equals`O sistema inteligente, após o seu funcionamento, irá comparar o documento especificado com o conteúdo esperado, adequado para corrigir este erro de forma precisa.

Segundo é:`regex_match`Para que o conteúdo do arquivo seja definido e adequado à expressão de código, a função deve existir e retornar a X, permitindo muitas soluções.

Terceira é:`shell_exit_zero`O quadro passa por um comando de shell, apenas o regresso é para zero e determinação de passagem, adequado para o teste deve passar por uma missão.

框架将每个任务运行 `k`Próximo: Pass@k 为`1 - (1 - p)^k`O quadro também relata a taxa de aprovação da experiência, facilitando a descoberta de diferenças.`1 - C(n - c, k) / C(n, k)`(para o`n`Em primeiro lugar:`c`O sistema de avaliação é muito baixo, mas é assim que é adotado.`n = k`Em um segundo caso, sempre que houver uma única probabilidade de aprovação, o estimador sem preconceito é igual a 1, o total não passa é 0, portanto, ele só pode refletir se é aprovado pelo menos uma vez.`n > k`O tempo de execução é o tempo de execução real de cada uma das operações; o custo é o de uma empresa inteligente, pode ser o número de palavras, dólares ou dois.

```figure
pass-at-k
```

## Arquitetura

```mermaid
flowchart TD
  Harness[EvalHarness] -->|加载| Task[FixtureTask<br/>goal / setup / verifier]
  Harness --> Loop[对每个任务：<br/>根据 setup 准备临时工作目录<br/>对 range k 中每次采样：<br/>运行 candidate task, scratch_dir -> SampleResult<br/>验证 sample, task -> bool<br/>记录逐任务汇总]
  Loop --> TaskReport[TaskReport<br/>task_id / k / passes / pass_rate<br/>mean_latency / mean_cost]
  TaskReport -->|汇总| EvalReport[EvalReport<br/>任务总数 / pass@1 / pass@k / p95 延迟]
```

候选实现是可调用对象:`Callable[[FixtureTask, str], SampleResult]` Marco de passagem`tempfile.mkdtemp()`创建临时工作目录,将其路径作为普通字符串传入──框架不关心候选实现工作方式:它可以是确定性的补丁应用器 (),适合框架自测 (),真实的大语言模型 (),Large Language Model (LLM),智能体 (),或模糊测试器 (),Fuzzer (),──双方契约是样本结果──

## 构建内容(O que você vai construir)

`main.py`提供:

1. `FixtureTask`Número de dados
2. `SampleResult`Número de dados: sucesso_auto-relatado, latência_ms, custos_unidades, edições
3. - Não .`to_dict()`de `TaskReport`- Não.`EvalReport`Dados.
4. `VerifierRegistry`,将验证器名称映射到函数──内置验证器为file_equals、regex_match、shell_exit_zero──
5. `EvalHarness`类,将任务目录交给候选人实现运行并返回 EvalReport。
6. `tasks/`- Não, não.
   - `fizzbuzz`中的边界偏一错误 (erro de um a outro)
   - `factorial`中缺失返回语句
   - 错误消息中拼写错误
   - 空函数体
   - 链表遍历中边界偏一错误
7. 确定性的参考候选实现 (conhecimento de uma situação específica)`apply_known_fixes`), para demonstrar pass@1  alcançar 1.0 ′ de resultados completos.
8. Imprimir EvalReport JSON e não em saída de código zero de conclusão

任务具由 `tasks/`中的 JSON 文件以及 `tasks/<id>/buggy/`- Não.`tasks/<id>/expected/`O quadro de trabalho será reproduzido em um catálogo de trabalho provisório, entregue a um candidato para realizar, re-conhecido, esperado, verificado.

## Por que precisa passar@k, não apenas passar@1(Por que passar@k e não apenas passar@1)

O verdadeiro LLM  intelectuais  intelectuais                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

報告pass@k 时也要報告pass@1,因为pass@k 会掩盖真失败:模型二十次才答对一次, não significa que o corpo inteligente seja útil.

## Compartilha com o resto da pista A)

Seção 25 Construção de cadeia de transporte, Seção 26 Construção de caixa.`shell_exit_zero`验证器──第 28 课用 OpenTelemetry 追踪(OpenTelemetry Trace,OTel Trace) embalagem por framework运行──第 29 课针对附带具之一运行端到端演示,并断言参考候选实现满足 pass@1 = 1.0──

## 运行(Forrendo-o)

```bash
cd phases/19-capstone-projects/27-eval-harness-fixture-tasks
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

O relatório Eval é impresso em JSON, contém pass@1、pass@5、 média demora e cada tarefa explicitamente, regresso de código para zero。 teste abrangendo a função verificador、pass@k 数学计算、具载, bem como o framework e os conexões de referência para a implementação de end-to-end de funcionamento。
