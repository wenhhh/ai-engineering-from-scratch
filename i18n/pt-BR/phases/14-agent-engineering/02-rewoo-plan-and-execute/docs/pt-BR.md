# ReWOO 与先规划后执行:解规划(ReWOO e Plano-e-Execute: Planejamento Desacoplado)

> ReAct em um mesmo fluxo de conversão para pensar e agir. ReWOO vai dividir os dois: primeiro desenvolver um plano completo, reexecutar. O uso de palavras diminuiu para 1/5, HotpotQA aumentou a taxa de precisão de 4 个百分点, também pode fazer o planejador vaporizar para 7B 模型中.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 解释为什么 ReWOO 的规划器(Planner) / 执行器(Worker) / 求解器(Solver)划分比 ReAct 的交替循环更省词元、更稳健──
-                                                                                                                                                                                                                                                               
- 借助 2026 年的五种工作流模式(Antropic) framework, o trabalho de julgamento deve ser adotado antes de planejar e depois executar, ou trocar-se de ReAct¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- Identificação de longas horas de trabalho em um plano de trabalho ou de trabalho em um plano de trabalho.

## 问题(O problema)

ReAct 交换进行思考、行动、观察的循环简单而灵活, mas cada ferramenta utilizada deve levar a completa antecedência, incluindo cada pensamento anterior. O uso de palavras aumenta de forma profunda e secundária.

ReWOO(Xu 等人,arXiv:2305.18323,2023 年 5 月) observou este ponto, e tentou outro caminho:

## 概念(O conceito)

### 三个角色 (Os três papéis)

```
规划者（Planner）：user_question -> [plan_dag]
工作者（Workers）：[plan_dag] -> [evidence]（工具调用，可并行）
求解者（Solver）：user_question, plan_dag, evidence -> final_answer
```

规划器生成 DAG── cada ponto especificar ferramenta nome 参数, bem como dependendo de quais são os primeiros pontos, usar `#E1`- Não.`#E2`之类的引用──执行器按拓顺序(Topological order) executar节点,求解器将所有结果拼合起来──

### Por que 5x menos tokens)

A longação do formulário de observação de ReAct é proporcional ao número de passos. Até o 10o, o formulário de observação inclui o pensamento 1 ̇ o pensamento 1 ̇ o observador 1, o pensamento 2 ̇ o observador 2, o tipo de observação ̇ cada passo intermediário inclui o formulário de observação original ̇

ReWOO só precisa de um maior programador de palavras ∞ N 个较小的执行器提示词((cada um apenas ferramenta调用, não há cadeia completa), bem como um formulário de palavras ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞    ∞                                                                              

### Por que é mais robusto)

Em ReAct, se o executor 3  falhar, o ciclo deve pensar no meio como se livrar do erro. Em ReWOO, o executor 3  retornar o erro; busca solução para o plano original.

### 规划器蒸(Destilação de planejador)

O segundo resultado do artigo é: Como o planejador não vê os resultados observados, você pode usar o planejador do modelo do professor 175B para emitir uma pequena modificação de um modelo 7B.

### Precision (precision)

LangChain 团队 em um artigo de agosto de 2023, vai promover ReWOO 推广以名为 Plan-and-Execute 的模式:前置规划器输出步骤列表,执行器执行各步骤,可选的重规划器 (重规划器) ]] Replanner) ]] Reorganizar o plano em observação após modificação.

### Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedente: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedent: Precedentary Preced

O Plan-and-Act ampliará o modelo para páginas de longa distância e dispositivos móveis inteligentes. A sua contribuição chave é a de dados de planejamento sintéticos: os trajetórios de geradores de tags produzem dados de treinamento que explicitamente contêm os planos. Estes dados são usados para modelos de micro-regulamentadores, para que eles possam continuar a funcionar em mais de 30 50 passos em tarefas semelhantes à WebArena, enquanto as trajetórias de ReAct nesta categoria de tarefas perderão a sua coerência.

### 何時選擇哪一种 (quando escolher qual)

| 模式（Pattern） | 适用情况 |
|---------|------|
| ReAct | 短任务、未知环境、需要即时响应的异常处理 |
| ReWOO | 工具已知的结构化任务、对词元用量敏感、证据获取可并行 |
| 先规划后执行（Plan-and-Execute） | 类似 ReWOO，但在部分执行后重新规划 |
| 先规划后行动（Plan-and-Act） | 长时程（>30 步）的网页、移动或计算机使用任务 |
| 思维树（Tree of Thoughts） | 值得为搜索付出成本时（第 04 课） |

A Anthropic em Dezembro de 2024 sugere: Comece com o programa mais simples. Se a missão for apenas uma ferramenta para usar um resumo, não construam o ReWOO.

```figure
rewoo-plan
```

## 动手实现(Construir)

`code/main.py`实现一个玩具 ReWOO:

- `Planner`O programa DAG, segundo o seu perfil, é o principal programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de desenvolvimento de um programa de desenvolvimento de um programa de desenvolvimento de desenvolvimento de um programa de desenvolvimento de desenvolvimento de um programa de desenvolvimento de desenvolvimento de um programa de desenvolvimento de desenvolvimento de um programa.
- `Worker`A partir de hoje, o sistema de registro de dados é de um modo geral mais amplo.
- `Solver`Por meio de um conjunto de escritos, a leitura de um documento e a produção de uma resposta final.
- Dependência de resolução:将 `#E1`之类的引用替换为较早执行器的输出──

演示回答法国首都的人口是多少,按百万取整?这个问题,采用两步计划:

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹先展示完整计划,再展示执行器的结果,最后展示求解器的组合过程──将词元数(程序印字是粗略字符数) 轨迹先展示完整计划,再展示执行器的结果,最后展示求解器的组合过程──将词元数 (将词元数) 轨迹先展示完整计划,再展示执行器的结果,最后展示执行器的组合过程──将词元数 (将词元数) 轨迹先展示完整计划,再展示执行器的结果,最后展示执行器的组合过程──将词元数 (将词元数) 轨迹先展示完整计划,再展示执行器的结果,最后展示执行器的组合过程──将词元数 (将词元数) 将词元数 (将词元数) 将程序印字数粗略字符数) 与 ReAct 式交换运行进行比较: ReAct 式交换运行中, ReWOO 结构化任务中, ReWOO 更有优势, ReWOO 更多优势, ReWOO 更多

## 实际应用(Use It)

LangGraph 提供 Plane-and-Execute 实现范例:ReAct 使用 `create_react_agent`,pre-planejar depois executar usando auto-definição.

## 交付成果(Enviá-lo)

`outputs/skill-rewoo-planner.md`De acordo com o catálogo de ferramentas e as solicitações de usuários geradas pela ReWOO  programa DAG。 antes de ser entregue ao executor, ele irá verificar o programa não envolvido、 cada referência é resolvable、 cada ferramenta existe。

## 练习(Exercícios)

1. E executar o trabalho de um ponto de planejamento independente. Em um dia com 6 pontos, 2 grupos de acompanhamento, quais são os benefícios que isso pode trazer?
2. Para que o ReWOO se torne plano e execução, qual é a menor alteração?
3. Utilize o modelo 7B 级别) substituir `Planner`,并让 `Solver`continue usando modelo de frente.
4. 阅读 ReWOO 论文第 4 节的规划器蒸内容──从概念上复现 175B -> 7B 结果:需要什么训练数据?如何给计划质量评分?
5. O que é que se pode fazer para transformar o jogo em um plano e um ato?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ReWOO | “无观察推理（Reasoning without observations）” | 先规划、再并行获取证据、最后求解；规划提示词中没有观察结果 |
| 先规划后执行（Plan-and-Execute） | “LangChain 的规划执行模式” | 在执行后增加可选重规划器节点的 ReWOO |
| 先规划后行动（Plan-and-Act） | “扩展版规划执行” | 显式划分规划器与执行器，并用合成计划训练数据支持长时程任务 |
| 证据引用（Evidence reference） | “#E1、#E2、……” | 计划节点的占位符，分派时替换为先前执行器输出 |
| 规划器蒸馏（Planner distillation） | “小规划器、大执行器” | 用大型教师模型的规划轨迹微调小模型 |
| 词元效率（Token efficiency） | “更少往返” | 论文中，在 HotpotQA 上的词元用量为 ReAct 的 1/5 |
| DAG 执行器（DAG executor） | “拓扑分派器” | 按依赖顺序运行计划节点，每一层可并行执行 |

## 延伸阅读(Ler mais)

- [Xu 等人，ReWOO：将推理与观察解耦（Decoupling Reasoning from Observations，arXiv:2305.18323）](https://arxiv.org/abs/2305.18323)O que é que é isso?
- [Erdogan 等人，先规划后行动（Plan-and-Act，arXiv:2503.09572）](https://arxiv.org/abs/2503.09572)• "Devolução dos sistemas de gestão e de gestão dos recursos humanos"
- [LangGraph 先规划后执行教程（Plan-and-Execute tutorial）](https://docs.langchain.com/oss/python/langgraph/overview)O quadro de implementação dos padrões
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents):selection the simplest of可行模式── escolher o mais simples dos modos disponíveis.
