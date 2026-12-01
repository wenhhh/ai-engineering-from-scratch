# Utilize HTN e evolução de pesquisa para planejar (planificação com HTN e Pesquisa Evolucionária)

> 符号规划(Symbolic planning)处理需要证明计划正确的场景――进化代码搜索(Evolutionary code search)处理适应度函数可由机器检查的场景――ChatHTN(2025) e AlphaEvolve(2025) mostraram que os dois são combinados para LLM 后各自能实现什么──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 02（ReWOO 与先规划后执行，ReWOO and Plan-and-Execute）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 解释分层任务网络(Hierárquico de tarefas redes,HTN): tarefas, métodos, algoritmos, condições, efeitos
- 描述 ChatHTN 的混合循环:符号搜索结合 LLM 后备分解──
- Explicar o ciclo de evolução do AlphaEvolve, bem como por que ele deve ter um avaliador processual para funcionar.
- Usar o padrão de implementação de brinquedos HTN 规划器和玩具进化搜索──

## 问题(O problema)

ReWOO (第 02 课) 、先规划后执行 (Plano-e-Execute) e ReAct 覆盖了大多数智能体规划──它们不擅长处理两种情况:

1. **可证明正确的计划（Plans with provable correctness）。**调度、飞行路径规划、合规工作流等等要求计划在构建时就保证可靠性──LLM 计划即使表现流,只要偶尔虚构一个步骤就不可接受──
2. **具有机器可检查适应度函数的优化（Optimizations with a machine-checkable fitness function）。**矩阵乘法、调度启发式、编译器优化阶段等, o objetivo não é o plano correcto, mas o melhor plano.

HTN 规划和 AlphaEvolve separadamente resolver estes dois diferentes problemas.

## 概念(O conceito)

### 分层任务网络(Redes de tarefas hierárquicas)

HTN incluem:

- **任务（Tasks）**A tarefa complexa está à espera de ser desintegrada, a tarefa original pode ser executada diretamente.
- **方法（Methods）**:将复合任务分解为子任务的方式,带前置条件――
- **算子（Operators）**• "Ação inicial das condições e efeitos da situação".
- **状态（State）**O que é que se passa?

规划就是: dado um objetivo, tarefa e estado inicial, encontrar a desintegração dos elementos constituídos pelos elementos primitivos, para que as condições de pré-posição sejam satisfeitas em ordem.

O HTN é um método de referência para o LLM, que ainda é provável.

### ChatHTN(Gopalakrishnan 等人,2025)

ChatHTN(arXiv:2505.11814)交替使用符号 HTN 与 LLM 查询:

1. 尝试用已有方法分解当前复合任务──
2. Se não houver métodos adequados, consulte o LLM:`s`Como é que vais desintegrar?`task`- Não .
3. "O Mestrado em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito e Direito em Direito".
4. Para controlar a estrutura do cálculo, a definição de esquema é feita, rejeitando a desintegração.
5. 递归处理──

O argumento central do artigo é: cada plano gerado é provável, pois as recomendações do LLM são apenas como candidato para entrar no sistema, absolutamente não são diretamente editadas.

Em linha, aprendizagem de métodos, OpenReview `gwYEDY9j2x`,2025 anos de estudos posteriores) aumentar o aprendizado, através da regressão à generalização do LLM, reduzir a frequência de consulta do LLM em 75%.

### AlphaEvolve(Novikov  et al., 2025)

AlphaEvolve(arXiv:2506.13131,DeepMind,2025 年 6 月) Adopta diferentes métodos: 由 Gemini 2.0 Flash/Pro 集成模型编排进化代码搜索──

循环如下:

1. Começou com o processo de avaliação de sementes e o processo de avaliação de porcentagem de adaptação de retorno.
2. LLM 集成 apresentar mudanças (Mutação)
3. 通过评估器运行变异版本──
4. O melhor que pode ser, mudar novamente.

Os resultados publicados incluem:

- 56 anos em que foi a primeira vez que o Strassen desenvolveu o quadrilateral quadratic, necessitando de 48 vezes de quadraticidade.
- 通过 Borg 调度启发式回收 Google 0,7% dos recursos de cálculo.
- Em um trabalho de carga de frente, FlashAttention aumentará 32%

硬约束是: a função de adaptação deve ser verificada por máquina.

### 何时使用哪一种 (quando usar qual)

| 问题类别 | 使用方案 | 原因 |
|---------------|-----|-----|
| 带硬约束的调度 | HTN + ChatHTN | 可证明可靠性（Provable soundness） |
| 编译器优化 | AlphaEvolve | 机器可检查的适应度 |
| 多步任务执行 | ReAct / ReWOO | LLM 在循环中，没有形式化保证 |
| 带测试的代码改进 | AlphaEvolve | 测试就是评估器 |
| 受策略约束的自动化 | HTN | 前置条件编码策略 |

### Este modelo vai estar errado (onde este padrão vai mal)

- **没有算子的 HTN（HTN without operators）。**没有前置条件和效果的结构定义(Schema),可靠性主张就不成立──ChatHTN  在让LLM 提议解散时,必须依据这些结构定义拒绝无效行动──
- **没有真实评估器的 AlphaEvolve（AlphaEvolve without a real evaluator）。**question LLM 代码是否更好不是适应度函数──评估器必须确定且快速──
- **过度工程（Over-engineering）。**A maioria das tarefas inteligentes não precisa de dois.

```figure
htn-tree-expand
```

## 动手实现(Construir)

`code/main.py`实现 dois exemplos de brinquedos:

- 标准库 HTN 规划器, contendo cálculos, métodos, condições de pré-imposição, efeitos, bem como intervenções em tarefas complexas sem métodos de correspondência`LLMFallback`O LLM é um desmantelador de script, portanto, o planejador pode ser operado.
- Para o processo de cálculo, fazer uma pesquisa de desenvolvimento de padrões:`|f(x) - target|`O mínimo de avaliação é de certeza.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 HTN 规划器分解复合任务, 中途使用 LLM 后备方案,以及进化循环收到目标表达式的过程──

## 实际应用(Use It)

- **HTN 规划器（HTN planners）**- Não .`pyhop`- Não.`SHOP3`, ou para executar estratégias especiais no domínio da construção própria.
- **ChatHTN**O modelo de desenvolvimento de um programa de ensino superior pode ser transferido diretamente para qualquer programa de ensino superior.
- **AlphaEvolve**O processo de desenvolvimento de um modelo de avaliação é um processo de desenvolvimento de uma nova tecnologia.
- **智能体框架（Agent frameworks）**A partir de hoje, o sistema de desenvolvimento de um sistema de desenvolvimento de tecnologia (HTN) pode ser desenvolvido em uma única unidade de trabalho.

## 交付成果(Enviá-lo)

`outputs/skill-hybrid-planner.md`O Mestrado em Direito e Direito (LLM) pode ser um dos principais profissionais da área de Direito e Direito.

## 练习(Exercícios)

1. Por HTN 规划器扩展回溯: quando as condições de adição do cálculo falham no funcionamento, volte a tentar o próximo método:
2. Por ChatHTN 添加 LLM 方法缓存:LLM 在状态模式 `P`- Não .`T`时保存结果──下次调用先重新检查方法库──
3. A evolução de 20 casos de teste de uso de função de classificação, relatório recebido                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
4. 阅读 AlphaEvolve's assessment apparatus design说明── 设计评估器,如SQL 查询优化、测试套件最小化、部署 YAML──
5. 组合两者: utilizar HTN para descomplicar tarefas em subtarefas, re-em relação a cada tarefa subtarefa com o cálculo original de cada tarefa.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分层任务网络（HTN） | “分层规划器” | 带算子、前置条件、效果的任务分解 |
| 方法（Method） | “分解规则” | 将复合任务拆为子任务的方式 |
| 算子（Operator） | “原始行动” | 带前置条件和效果的具体步骤 |
| ChatHTN | “LLM + HTN” | 没有匹配方法时，符号规划器询问 LLM |
| AlphaEvolve | “进化代码搜索” | LLM 集成对代码进行变异，确定性评估器进行选择 |
| 适应度函数（Fitness function） | “评估器” | 对输出进行确定、机器可检查的评分 |
| 在线方法学习（Online method learning） | “缓存 LLM 分解” | 保存并泛化 LLM 计划，以减少查询成本 |

## 延伸阅读(Ler mais)

- [Gopalakrishnan 等人，ChatHTN（arXiv:2505.11814）](https://arxiv.org/abs/2505.11814)O programa de formação é um dos principais programas de formação em matéria de formação profissional.
- [Novikov 等人，AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): usar LLM 变异的进化代码搜索──
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)O que é que é o "Select Planner"?
