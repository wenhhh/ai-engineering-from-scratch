# 综合实践 10:多智能体软件工程团队(Multi-Agent Software Engineering Team)

> A forma do grupo de engenharia multi-inteligente de 2026 está em constante consonância: os arquitetos elaboram planos, os programadores implementam em um trabalho em conjunto, os revisores colocam em conjunto, os testadores verificam. A estrutura de fábrica da SWE-AF (Factory Architecture) ̇ MetaGPT (Role提示词) ̇ AutoGen 0.4 (Typeed Actor Graph) ̇ A configuração de um grupo de operadores de tipo de Actor (Devin) ̇ A configuração de um grupo de operadores de tipo de Actor (Cognition) ̇ Os droides da fábrica de Devin ̇ Cognition ̇ Adoptam independentemente essa forma. ̇ A forma de execução real do trabalho em conjunto de um trabalho em conjunto de dados, de dados e de dados tornou-se um obstáculo. ̇ A prática global exige a construção de um grupo, a avaliação de resultados de um trabalho em conjunto com o SWE-bench Pro, e a avaliação de quaisquer resultados de um trabalho em conjunto (Handoff) ̇ bem como de uma frequência ̇ ̇

**Type:** Capstone
**Languages:** Python / TypeScript（智能体，task board scaffold）, Shell（工作树脚本）
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 15（自主系统）、阶段 16（多智能体）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P11 · P13 · P14 · P15 · P16 · P17
**Time:** 40 小时

## 问题(Problema)

单智能体编码运行框架(Harness) Em grandes tarefas encontram-se limites. A razão não é uma fraqueza de capacidade do corpo inteligente, mas sim uma falta de capacidade de 200.000 palavras de uso para o sistema de construção.

Por exemplo, o sistema de dados de um arquiteto é um sistema de dados de dados de um arquiteto que não pode ser executado, o sistema de dados de um arquiteto é um sistema de dados de dados de dados de um arquiteto que não pode ser executado, o sistema de dados de dados de um arquiteto é um sistema de dados de dados de dados de um arquiteto que não pode ser executado, o sistema de dados de dados de um arquiteto é um sistema de dados de dados de dados de dados de dados de um arquiteto que não pode ser executado, o sistema de dados de dados de um arquiteto é um sistema de dados de dados de dados de dados de dados de um arquiteto que não pode ser executado, o sistema de dados de dados de dados de um arquiteto é um sistema de dados de dados de dados de dados de dados de dados de dados de um arquiteto.

## 概念(Concept)

O papel é o tipo de corpo inteligente.**架构师（Architect）**(Claude Opus 4.7) Read取问题、编写计划,并拆成接口明确的子任务──**编码者（Coders）**(Claude Sonnet 4.7, N 个并行实例, cada usar um `git worktree`+ Daytona 沙箱) independente realizou子任务.**评审者（Reviewer）**(GPT-5.4) Read取合并差异, aprovação ou proposta de modificações específicas**测试者（Tester）**(Gemini 2.5 Pro) isolação de operações test sujets, relatório através/失败并附交付物物──

通信通過共享任务看板(Task Board) realizar, em documentos ou Redis 为后端.

词元放大(Token Amplification) é o custo de ocultidade. Cada papel limita-se a aumentar o seu número de rotas.

## Arquitetura

```
GitHub 问题 URL
      |
      v
架构师（Architect，Opus 4.7）
   读取问题，生成含子任务与接口的计划
      |
      v
任务看板（Task Board，文件 / Redis）
      |
   +-- 子任务 1 ---+-- 子任务 2 ---+-- 子任务 3 ---+-- 子任务 4 ---+
   v                v                v                v                v
编码者 A          编码者 B          编码者 C          编码者 D          （4 路并行）
 (Sonnet)         (Sonnet)         (Sonnet)         (Sonnet)
 工作树 A         工作树 B         工作树 C         工作树 D
 Daytona          Daytona          Daytona          Daytona
      |                |                |                |
      +--------+-------+-------+--------+
               v
           合并协调者（Merge Coordinator；三方合并 + 冲突解决）
               |
               v
           评审者（Reviewer，GPT-5.4）
               |
               v
           测试者（Tester，Gemini 2.5 Pro） -> 通过？ -> 创建 PR
                                           -> 失败？ -> 返回编码者
```

## 技术(Stack)

- 编排(Orquestração):LangGraph, condição + 每智能体子图
- 消息:A2A 协议(Google 2025), suportado tipo de inteligência
- 模型:Opus 4.7(架构师) 桑net 4.7(编码者) GPT-5.4(评审者) 双子座 2.5 Pro(测试者)
- 工作树隔离: cada editor executar `git worktree add`,并配 Daytona 沙箱
- 合并协调者:自定义三方合并(Tres vias de fusão) + LLM 协助解决冲突
- 评估:SWE-bench Pro(50 个问题) SWE-AF 场景,HumanEval++ 用于单元测试
- 可观测性(Observabilidade):Langfuse 跟踪区段(Spanish)带角色标签,逐智能体核算词元
- 部署:K8s 中各角色对应独立部署,HPA 根据积压量扩缩容量

```figure
ce-team-handoff
```

## 动手实现(Construir)

1. **任务看板（Task Board）。**文件支持的 JSONL, contém tipo de mensagens:`plan_request`- Não.`subtask`- Não.`diff_ready`- Não.`review_needed`- Não.`test_needed`- Não.`approved`- Não.`rejected`- Não.`replan_needed`△ Inteligência física

2. **架构师（Architect）。**读取 GitHub 问题, using requirements defining子任务接口的计划模板运行 Opus 4.7,接口包含改动文件、公共函数和测试影响──输出一条 `plan_request`, dentro contém tarefas têm para um plano incólume , Direção de gráfico acíclico, DAG)

3. **编码者（Coders）。**N 个并行工作者, cada um deles ganha uma sub-tarefa do quadro.`git worktree add`O que é que é o que é?`diff_ready`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

4. **合并协调者（Merge Coordinator）。**Após a conclusão do seu programa, o Mestrado em Direito e Direito-Livro irá reunir N 个分支 三方合并到暂存分支.

5. **评审者（Reviewer）。**GPT-5.4 读取合并后的差异, não pode aprovar a diferença escrita por si mesmo.`approved`(não fazer extra­operação), ou`review_feedback`,将具体修改请求路由回相关编码者──

6. **测试者（Tester）。**Gemini 2.5 Pro em suporte de teste de execução`test_passed`, ou com um monte de trilhas`test_failed`◊ defe defeat test return responsável por responder às tarefas de defeito

7. **交接核算（Handoff Accounting）。**Cada linha de roteiro está localizada no local de Langfuse, com o objetivo de criar um segmento de seguimento, registando o seu volume e uso.

8. **评估（Eval）。**Em 50 SWE-bench Pro  problemas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

9. **事后复盘（Post-Mortem）。**Para cada problema de fracasso, identificação de fracasso de ligação: planeamento de over模糊、合并冲突、评审错误批准、测试偶发失败──生成交往失败直方图(Histogram)。

## 实际应用(Use It)

```
$ team run --issue https://github.com/acme/widget/issues/842
[architect] plan: 4 subtasks (parser, cache, api, migration)
[board]     dispatched to 4 coders in parallel worktrees
[coder-A]   subtask parser  -> 42 lines, tests pass locally
[coder-B]   subtask cache   -> 88 lines, tests pass locally
[coder-C]   subtask api     -> 31 lines, tests pass locally
[coder-D]   subtask migration -> 19 lines, tests pass locally
[merge]     3-way merge: 0 conflicts
[reviewer]  comments on cache (thread pool sizing); routed to coder-B
[coder-B]   revision: 92 lines; submits
[reviewer]  approved
[tester]    all 412 tests pass
[pr]        opened #3382   4 coders, 1 revision, $4.90, 18m
```

## 交付成果(Enviá-lo)

`outputs/skill-multi-agent-team.md`É um dos principais problemas que se encontram na criação de um grupo de colaboradores.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | SWE-bench Pro pass@1 | 匹配的 50 问题子集，pass@1 |
| 20 | 并行加速比（Parallel Speedup） | 相比单智能体基线的实际运行时间 |
| 20 | 评审质量 | 注入缺陷探测中的错误批准率（False-Approval Rate） |
| 20 | 词元效率 | 每个已解决问题的总词元数，与单智能体比较 |
| 15 | 协调工程 | 合并冲突解决、交接失败直方图 |
| **100** | | |

## 练习(Exercícios)

1. 运行中向差异注入明显缺陷: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差异注入: 运行中向差入入, 运行中向差入, 运行中向差入, 运行中向差入, 运行中向差入, 运行中向差入, 运行中向差入, 运行中向差入, 运行中向差入, 运行中向, 运行中向差入, 运行中向, 运行中向, 运行中向, 运行中向, 运行中向, 运行中向, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中, 运行中`return None` Rate de aprovação errada do avaliador, até que a taxa de aprovação errada seja inferior a 5%

2. 减至两个编码者 (编辑员) 架构师 + 两个编码员 + 评审员 + 测试员, cada编码员顺序执行两个子任务) ⋅ Comparar o tempo de execução real com a taxa de aprovação。

3. Usando o Constraint de Escritor Único, o Constraint de Escritor Único (SINGLE-Writer Constraint) substitui o Co-并协调者, fazendo com que as tarefas do escritório sejam alteradas.

4. Jeneral Reviewers GPT-5.4 换为Claude Opus 4.7──测量错误批准率与词元成本变化──

5. 增加第五个角色:文档编辑器(Documenter,Haiku 4.5)。

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 并行工作树（Parallel Worktree） | “隔离分支” | `git worktree add` 为每个编码者生成全新工作树 |
| 任务看板（Task Board） | “共享消息总线” | 保存智能体所订阅类型化消息的文件或 Redis 存储 |
| 交接（Handoff） | “角色边界” | 从一个角色上下文跨入另一个角色上下文的任何消息 |
| 词元放大（Token Amplification） | “多智能体开销” | 各角色总词元数 / 相同任务单智能体词元数 |
| 智能体间协议（Agent-to-Agent，A2A） | “智能体到智能体” | Google 2025 年发布的类型化智能体间消息规范 |
| 合并协调者（Merge Coordinator） | “集成者” | 执行三方合并并调解冲突的组件 |
| 错误批准（False Approval） | “评审者幻觉” | 评审者批准包含已知缺陷的差异 |

## 延伸阅读(Ler mais)

- [SWE-AF 工厂架构](https://github.com/Agent-Field/SWE-AF):2026 多智能体工厂参考
- [MetaGPT](https://github.com/FoundationAgents/MetaGPT): Framework de múltiplos inteligentes baseados em papéis
- [AutoGen v0.4](https://github.com/microsoft/autogen)Microsoft: Framework de Execução de Classificação
- [Cognition AI（Devin）](https://cognition.ai): referência produtos
- [Factory Droids](https://www.factory.ai): outro referente
- [Google A2A 协议](https://a2a-protocol.org/latest/)O que é o "Cinema de Informações"
- [git worktree 文档](https://git-scm.com/docs/git-worktree)A separação
- [SWE-bench Pro](https://www.swebench.com)Objectivo: avaliar
