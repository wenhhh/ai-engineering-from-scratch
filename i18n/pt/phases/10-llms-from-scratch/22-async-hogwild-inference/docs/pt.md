# Assinc e Hogwild! Inferência)

> 推测解码,阶段 10 · 15) em single sequence 并行生成词元──多智能体框架(Multi-Agent Framework) 跨完整序列并行,但强制要求显式协调,例如投票和子任务拆分──Hogwild! Inferência(Rodionov 等人,arXiv:2504.06261) Adotar diferentes práticas:让同一个大语言模型:让同一个语言模型 (Large Language,LLM) 模型 N个例并行访问共享键缓存(共享键-value Cache)──共享每个工作进程 (Workers) 立即看到其他进程生成的元素.──推出了作为一个微型的现代模型,通过了DeepSeek-R1等现代模型无需微调整,仍然可以通过自定义协作──享受这个实践,但推出了这个标准的方法,推出了两个标准的方法和一个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了两个标准的方法, 已实现了了了的方法, 已实现了了的方法, 了了的方法, 了的方法, 了的方法, 了的方法, 了的方法, 了的方法, 了的方法, 了的方法, 了的方法, 了的的的的的的的方法, 了的的的方法, 了的的的的的方法, 了的的的的的的的的的的的的的的方法, 了.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 12（推理优化）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 描述三种常见并行 LLM 拓(Topologia): votação、子任务、Hogwild!, apontando a sua própria questão específica―
- 陈述 Hogwild! 核心配置:多个工作进程、一个共享 KV 缓存,以及通过自提示(Self-Prompting)涌现的协调──
- 根据工作进程数 `N`、 nível de tarefa e proporção de execução `p`E coordenação de vendas`c`Calcula o tempo de Hogwild!
- Em questão de brinquedos, implementar dois processos de trabalho em simulador, observar as tarefas que surgem.

## 问题(O problema)

现代 LLM 通过长推理链解决难题──5000 词元的逐步逻辑很常见,深度数学问题可能需要数万词元──70B 模型以每秒 35 词元解码时,50k 词元需要24分钟,谈不上交互体验──

推测解码(阶段 10 · 15) através de uma única sequência dentro de um processo de movimentação, trazendo 35 倍加速──, depois, a sequência de regressão do código depende de um limite de duração: cada novo termo depende de todos os primeiros termos──

A questão natural é: será que podem transcender as sequências? Deixar várias cópias do mesmo modelo tratar o mesmo problema, cooperar e compartilhar o trabalho?

Antes de tudo, os métodos incluem a votação em conjunto, a execução de N 个模型并选多数答案) 、思维树 (Tree of Thought,分支探索再合并推理路径) e multi-智能体框架 (cada tarefa de distribuição de um corpo inteligente, feita por um coordenador).

Hogwild! Inferência  Adotar diferentes métodos:N 个工作进程共享一个KV 缓存。 Cada processo imediatamente vê outros processos gerados palavras, tal como seu próprio acima abaixo.

Até abril de 2026, o efeito de aceleração ainda depende da carga de trabalho e está na fase de experimentação.

## 概念(O conceito)

### Configuração

Iniciar N 个工作进程,全部运行同一LLM── não para cada processo separadamente conservar KV 缓存, mas sim manter um processo de trabalho 缓存──`i`生成词元 `t_j`时,将其写入共享缓存的下一个位置──工作进程 `k`执行下一步时,读取当前缓存, em que contém todos os N 个 processos até o momento gerado de conteúdo.

Cada passo, o processo de trabalho competência escreva palavras em palavras. Não há índice de posição independente de cada processo.

### 协调为何涌现 (Por que surge a coordenação)

工作进程共享提示词(Prompt), normalmente similar:你是共同解决这个问题的 N 个实例之一──每个实例都读取共享内存,能看到其他实例写下的内容──避免重复工作──提示词加共享缓存就已足够──推理模型读取缓存,注意哪些部分已经尝试过,并经常转向未探索的部分,但并非总能如此──

Hogwild! 论文(Rodionov 等人,2025) relatou os seguintes observadores:

- 工作进程制定计划, através do caché transmiti-lo a outros processos.
- 工作进程发现并指出其他进程推理中的错误――
- 计划失败时,工作进程调整并提出替代方案──
- 提示其检查冗余时,工作进程能识别重复并转转到其他工作──

Estes não precisam de modificações, o comportamento surgido vem da capacidade de raciocínio existente do modelo.

### 命名来源(O nomeamento)

论文名称借用了Hogwild! 随机梯度下降(Stochastic Gradient Descent,SGD)(Recht 等人,2011),一种异步更新优化器──类比在于:SGD 的异步工作进程写入共享参数量,Hogwild!

### RoPE 让方案可行(RoPE torna isso tratável)

旋转位置嵌入(Rotary Position Embedding,RoPE,Su 等,2021) através de rotação Q、K 向量编码位置.`i_q`de inquérito e de`i_k`开始的块, consulta por distância relativa `i_q - i_k` rotar. Todos os processos de trabalho são executados de tal forma que os blocos de armazenamento compartilhados sejam lidos em sua ordem.

Em um modelo de posição de aprendizagem ou de posição absoluta, Hogwild!

### 实际耗时计算 (R$ 200 milhões)

设 `T_serial`Para o tempo de solução independente de um único processo de trabalho,`p`Por ordem de tarefa, proporção de execução,`c`Para cada passo coordenação de expansão, incluindo leitura de expansão de arquivo e decisão de escrita de conteúdo.

单工作进程时间:`T_serial`- Não.
Se eu for um homem, eu vou ser um homem.`T_serial * ((1 - p) + p / N)`, é o clássico de Amdal Law (Lei de Amdal).
计入协调开销:`T_serial * ((1 - p) + p / N) + c * steps_per_worker`- Não.

工作进程 for efficient,`c`必須相比每步解码时间较小──对生成5k以上词元的推理模型,即使付出数百个词元协调开销,仍然可获益──短聊天任务则由协调开销主导,Hogwild!比串行更差──

### 具体示例 (exemplo concreto)

推理问题需要10k 词元思维链(Chain of Thought,CoT)`p = 0.7`Por exemplo, diferentes estratégias de demonstração e categorias de discussão, cada processo coordenação e distribuição.`c = 200`词元──采用 `N = 4`个进程时:

- O tempo de viagem é de 1 mil.
- Hogwild! 时间:10000 * (0.3 + 0.7 / 4) + 200 * 4 = 10000 * 0.475 + 800 = 5550 个解码步。
- 加速比:10000 / 5550 = 1,8x。

Este benefício não é grande. Mas em problemas de raciocínio de 50 mil palavras mais longos, o custo de coordenação é reduzido, acelerando-se a cerca de 2,53 vezes.

### 何時選擇 Hogwild!

- Há um longo período de tempo em que a palavra "dependência" pode ser usada para definir o seu significado.
- Trainado para pensar de forma gradual, não-títulos não são bons em coordenação própria
- 单节点部署,显存(Video RAM,VRAM) suficiente para acomodar o cache compartilhado e N 个工作进程──缓存共享, mas cada processo tem memória activada independente (Activation Memory)──

### 何时不使用(Quando não)

- 短交互聊天, coordinar开销主导──
- tarefas não paralelas, por exemplo, um único linear ou um único composto, o máximo pode ser N = 1.
- Não é possível coordinar-se.
- O processo de implementação de vários pontos de trabalho em conjunto com os outros pontos de trabalho em conjunto é muito rápido.

### 实验状态 (o estado experimental)

截至2026年4月,Hogwild! é um método de investigação de origem aberta que não está ainda em produção e em uso.

1. Não há necessidade de um processo de gestão de KV 缓存需要复杂工程──
2. 涌现协调依赖任务,基准仍在建设――
3. Comparado com o teor de solução de código, a sua aceleração é limitada; os dois podem ser combinados, mas o processo de combinação aumenta uma nova camada de complexidade.

Vale a pena saber, vale a pena experimentar, mas não é adequado para que os produtos dependam disso.

```figure
continuous-batching
```

## 动手实现(Construir)

`code/main.py`实现玩具 Hogwild! 模拟器:

- 两个工作进程,各为确定性的LLM,按已知概率生成几类词元:工作词元(Work-Token)、观察词元(Observe-Token)、协调词元(Coordinate-Token)。
- Compartilhar o arquivo é um processo de escrita.
- 简单协调逻辑: Se um processo vê outro processo já gerando suficientes palavras de trabalho em uma categoria, então escolha diferentes categorias.

模拟器在固定步数预算下运行, relatório:

- O número de trabalhos
- 总实际耗时,即工作进程步数──
- Comparado com o processo único, a aceleração efectiva é:
- 哪个进程写入哪个词元的轨迹(Trace) 』

### 步骤 1: Compartilhar缓存(Passo 1: o cache compartilhado)

两个工作进程向同一列表增加内容──真实实现使用简单锁,例如 Python `threading.Lock`- Aqui é o meu computador.

### 步骤 2: o ciclo de trabalho

Cada passo do processo de trabalho:

- 读取当前共享缓存──
- De acordo com o que já há, decide-se qual é a sua categoria de palavras.
- - Não, não.

### 步骤 3: coordenação (coordenação)

Se o processo original planeja escrever X, então o processo deve mudar para Y. Este é um modelo de sugestão que descobre que já existe uma cobertura, que altera o comportamento e simplifica o comportamento.

### 步骤 4:实测加速(Passo 4: velocidade medida)

Em um mesmo orçamento, dividido em N=1 e N=2 运行模拟器,统计工作词元――由于协调驱动的任务分工, N=2 应产生约1.51.8 倍工作词元――

### 步骤 5:检验协调极限(Passo 5: enfatizar a coordenação)

降低协调启发式的敏感度,再运行――观察缺少良好协调时,N=2 重复生成相同词元,加速比降至以下1――

## Use It)

截至 2026 年 4 月, a produção integrada do Hogwild! ainda está sob a fase de estudo.

务实的采用路径:

1. 分析推理任务负载,测量探索性词元(多策略、分类讨论、搜索) com a proporção de palavras lineares.
2. Se explorar a ocupação dominante, realizar dois processos de trabalho Hogwild!
3. Se a melhoria for inferior a 1,3 vezes, indicar coordenação de vendas, regressão ao processo único.
4. Se a melhoria for superior a 1,5 vezes, aumenta até N=4 re-medidação.

Comparado com Hogwild! 工作进程都可独立使用推测解码──两种加速近似相乘,3倍推测解码与1.8倍 Hogwild! 组合,相比简单单进程解码有效加速约5.4倍──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-parallel-inference-router.md`◊ dado o teor de sobrecarga de informações ([[WordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWordWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorWorW

## 练习(Exercícios)

1. Utilize默认配置运行 `code/main.py`, confirmam que, no mesmo tempo real, N=2 Hogwild!

2. 降低协调启发式强度, configuração `coordination_weight=0.1`, re-operação, demonstração de aceleração do efeito colapsos.

3. Para 50 mil palavras para realizar tarefas,`p=0.8, c=500`、N=4, calcular o esperado de aceleração比── re-para 1k 词元聊天任务,`p=0.3, c=200`N=4, fazer a mesma calculação... por que um ganho... outro prejuízo?

4. 阅读Hogwild! 论文第4节初步评估, encontrar dois modelos de fracasso do autor do relatório.

5. Em jogo versão de Hogwild! e de cálculo de código, cada processo interno usa 2 palavras de cálculo de código. Relatório de aceleração de cada fase.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Hogwild! | “并行进程，共享缓存” | 同一 LLM 的 N 个实例并发使用一个共享 KV 缓存，通过自提示涌现协调 |
| 共享 KV 缓存（Shared KV Cache） | “协调媒介” | 所有进程读写的单个增长型 KV 缓冲区，使词元立即跨进程可见 |
| 涌现协调（Emergent Coordination） | “无需训练” | 具备推理能力的 LLM 无需微调或显式协议，就能读共享缓存并分工 |
| 协调开销 c（Coordination Overhead） | “用于了解情况的词元” | 每进程读取扩展缓存并决定行动的成本，必须远小于总解码时间 |
| 可并行比例 p（Parallelizable Fraction） | “哪些可并行” | 任务级并行性，即总工作中并非天然顺序执行的比例 |
| RoPE 支持 Hogwild!（RoPE Enables Hogwild!） | “旋转位置具平移不变性” | 位置通过旋转表示，写共享缓存无需重新计算先前词元 |
| 投票集成（Voting Ensemble） | “运行 N 个，选多数” | 最简单的并行推理拓扑，适合分类，较不适合长篇推理 |
| 思维树（Tree of Thought） | “分支与剪枝” | 探索多个分支并剪枝的推理策略，需要显式协调逻辑 |
| 多智能体框架（Multi-Agent Framework） | “分配子任务” | 每个智能体承担角色，由协调者编排，协议开销较大 |

## 延伸阅读(Ler mais)

- [Rodionov 等人：Hogwild! 推理，通过并发注意力并行生成 LLM 输出（arXiv:2504.06261）](https://arxiv.org/abs/2504.06261)O que é que é o "processo de desenvolvimento" do projeto?
- [Recht、Re、Wright、Niu：Hogwild!，并行随机梯度下降的无锁方法（arXiv:1106.5730，NeurIPS 2011）](https://arxiv.org/abs/1106.5730)O que é que é o "Hogwild"?
- [Su 等人：RoFormer，通过旋转位置嵌入增强 Transformer（arXiv:2104.09864）](https://arxiv.org/abs/2104.09864)• RoPE 及使共享缓存推理可行的性质──
- [Yao 等人：思维树，用大语言模型审慎解决问题（arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)"Com Hogwild! "
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192)A primeira é a seguinte:
- [Hogwild! 的 PyTorch 参考实现](https://github.com/eqimp/hogwild_llm)O único poder de realização da experiência é o de:
