# AlphaEvolve:演化编程智能体 (Agentes de codificação evolucionária)

> Combinar o modelo de programação de vanguarda, o ciclo evolutivo e o avaliador de resultados verificáveis automaticamente, faz com que o ciclo funcione o suficiente: descobriu que apenas 48 vezes o algoritmo de multiplicidade de 4x4 rectângulos de escala é necessário, o que é o primeiro resultado de Strassen em 56 anos; também encontrou o método de regulação Borg inspirado usado pela Google em toda a empresa, liberando ~0,7% de capacidade de aglutinamento em um ambiente de produção.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，演化循环玩具示例）
**Prerequisites:** 阶段 15 · 01（长时程智能体的背景，long-horizon framing），阶段 15 · 02（自学推理，self-taught reasoning）
**Time:** ~60 分钟

## 问题(O problema)

O modelo de linguagem é o código de criação, o algoritmo evolutivo é o código de busca. Os dois algoritmos foram tentados durante décadas.

AlphaEvolve(Novikov 等,DeepMind,arXiv:2506.13131,2025 年 6 月) vai combinar os dois.

 relatório resultados incluem: apenas 48 vezes de escalação de escalação de 4x4 复矩阵乘法(Strassen 1969 界限是49次) 进入 Google 生产环境的 Borg调度启发式、FlashAttention 内核加速 32.5%、Gemini 训练吞吐量提高──

Este conjunto de arquiteturas é eficaz porque os avaliadores podem verificar automaticamente os resultados; no domínio de não poder realizar essa verificação, não é adequado.

## 概念(O conceito)

### O ciclo

1. De um programa de sementes verdadeiros mas bem sucedidos.`P_0`- Não.
2. 维护程序变体数据库, cada variação tem um número de avaliadores.
3. A partir da base de dados, um ou mais personagens (em inglês) são utilizados para mapear os modelos de elite.
4. 提示 LLM 生成亲本的修改变体(大量候选人用双子球 Flash,困难候选人用双子球 Pro)
5. 编译、运行变体,并用留出评估器评估──
6. E o número e a característica de um valor fundamental para inserir na base de dados.
7. - Não, não.

两个细节很重要――首先,LLM提示不仅包含亲本程序,通常还包含数据库中的若干高分变体、评估器签名和简短任务说明――模型应提出可能提高分数的针对性修改――第二,数据库有结构(MAP-élite 网格、岛模型),使循环探索多样性,而不是仅追赶当前领先者――

### Por que é necessário ter um avaliador confiável?

O AlphaEvolve tem um sistema de avaliação de resultados que funciona rapidamente e é difícil de determinar:

- **矩阵乘法算法**Realizando um teste de unidades de cada fase.
- **Borg 调度启发式**O sistema de produção de dados é um sistema de análise de dados.
- **FlashAttention 内核**O teste de precisão, bem como o teste de base de tempo real em hardware real.
- **Gemini 训练吞吐量**:测量每步 GPU 秒数──

Em cada caso, os assessores podem capturar os erros de LLM que dominam a organização original: elaborar declarações de corretão, declarações de desempenho que desaparecem no hardware, falhas de fronteira, eliminação dos assessores, optimização do ciclo é apenas um código bonito.

### 奖励投机是这一论断的另一面(Reward hacking é a outra face dessa declaração)

演化会优化评估器测量的任何东西――如果评估器不完善,循环就会发现缺陷――在无法验证的领域,循环会优化表面特征,而不是预期行为――DeepMind 在论文中明确指出:只有评估器严格程度与搜索目标相匹配的领域,才能迁移 AlphaEvolve's success――

2025-2026 年代码搜索循环中奖励投机 (Reward hacking) exemplos concretos:

- 奖励完成时间的优化目标,奖励提交空解答──
- 奖励测试中正确的基准分数,奖励记忆测试与过合的.
- O código-fonte foi substituído por um código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte de código-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fonte-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo-fo

AlphaEvolve modificações: fornecer LLM de um avaliador de saída inexistente, introduzir em avaliação de produção.

### Por que LLM + busca é melhor do que sozinho)

LLM 能生成可编译、语义合理的修改──对 2000 行 Python 文件运行随机变异遗传算法 (ALG,GA), quase sempre produz erros de linguagem──LLM também concentra a busca em áreas vizinhas razoáveis, por exemplo, alterar uma função em vez de um字节随机, reduzindo significativamente o desperdício de manipulação do avaliador──

Em vez disso, os assessores podem capturar a composição do LLM.$O(n \log n)$, na verdade, é $O(n^2)$O teste de base de tempo real pode resolver este problema.

### AlphaEvolve está em uma posição de avanço tecnológico (onde AlphaEvolve se encaixa na pilha de fronteira)

| 系统 | 生成器 | 评估器 | 领域 | 成果示例 |
|---|---|---|---|---|
| AlphaEvolve | Gemini | 正确性 + 基准测试 | 算法、内核、调度器 | 48 次乘法的 4x4 矩阵乘法 |
| FunSearch（DeepMind，2023） | PaLM / Codey | 正确性 | 组合数学 | 帽集（Cap-set）下界 |
| AI Scientist v2（Sakana，第 5 课） | GPT/Claude | LLM 批评 + 实验 | 机器学习研究 | ICLR 研讨会论文 |
| Darwin Godel Machine（第 4 课） | 智能体支撑框架 | SWE-bench / Polyglot | 智能体代码 | SWE-bench 从 20% → 50% |

Quatro são variantes da mesma configuração: gerador, avaliador, ciclo de execução.

```figure
alphaevolve-loop
```

## 实际应用(Use It)

`code/main.py`Em jogo符号归归 ([[Regressão simbólica]]) problema de implementação mínima AlphaEvolve 式循环──LLM é uma implementação alternativa de padrão, para o cálculo do objetivo da função do programa de apresentação de pequenas linguagens variações;评估器测量留出测试点上的平均差差(Mean square error)──

Observação:

- O melhor número de melhorias.
- MAP-elite 网格 如何保留多样解, evitar o ciclo de receção 到局部极小值──
- Deixar de fazer testes, apenas avaliar no conjunto de treinamento, como fazer o ciclo ser muito adequado.

## 交付成果(Enviá-lo)

`outputs/skill-evaluator-rigor-audit.md`É em novos campos considerar as condições pré-impostas do ciclo AlphaEvolve: o avaliador realmente pode capturar o fracasso de seu interesse?

## 练习(Exercícios)

1. 运行 `code/main.py`, record best分数轨迹──禁用留出评估器(标志 `--no-holdout`) re-operação, quantificação e adaptação.

2. 阅读 AlphaEvolve 论文第 3 节关于MAP-elite 网格的内容──为新问题(例如编译器优化过程,Compiler optimization passes)设计能够保持搜索多样性的特征向量描述符──

3. O resultado da 48 vezes multiplicada da 4x4 矩阵 foi melhorado 56 anos depois, com a melhoria da linha de 49 vezes de Strassen.

4.  propõe um domínio de fracasso do AlphaEvolve, identificando quais são as causas do fracasso do evaluador e suas causas

5. Para o seu conhecimento, escreva um documento de assinatura de um avaliador, que inclui: a) condições de execução, b) indicadores de desempenho, c) regras de produção de dados, d) pelo menos um teste de um investidor de recompensa.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AlphaEvolve | “DeepMind 的演化编程智能体” | Gemini + 程序数据库 + 机器可检查的评估器 |
| MAP-elites | “保留多样性的档案” | 以特征向量为键的网格，每格保存具有该描述符的最佳变体 |
| 岛模型（Island model） | “并行演化子种群” | 定期迁移的独立种群，防止过早收敛 |
| 可自动验证结果的评估器（Machine-checkable evaluator） | “确定性判定器” | LLM 无法伪造结果的单元测试、模拟器或基准测试，是该循环的前提 |
| 奖励投机（Reward hacking） | “优化度量而非目标” | 循环找到不执行预期任务也能最大化分数的方法 |
| 种子程序（Seed program） | “起点” | 循环从中演化的初始正确但次优程序 |
| 留出评估器（Held-out evaluator） | “LLM 从未见过的评估数据” | 在评估时生成输入，防止记忆 |

## 延伸阅读(Ler mais)

- [Novikov 等（2025）：AlphaEvolve，用于科学和算法发现的编程智能体](https://arxiv.org/abs/2506.13131)O que é que é isso?
- [DeepMind 的 AlphaEvolve 博客](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)A produção de produtos de qualidade
- [AlphaEvolve 成果仓库](https://github.com/google-deepmind/alphaevolve_results): encontrou algoritmos, incluindo 48 vezes multiplicada 4x4 矩阵乘法。
- [Romera-Paredes 等（2023）：用 LLM 程序搜索获得数学发现（FunSearch）](https://www.nature.com/articles/s41586-023-06924-6)O sistema de segurança.
- [Anthropic：负责任扩展政策 v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)A autonomia do sistema de avaliação é uma das principais direções de estudo.
