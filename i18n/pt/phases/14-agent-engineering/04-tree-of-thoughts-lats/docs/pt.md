# 思维树与 LATS:审慎搜索(Árvore dos Pensamentos e LATS: Busca deliberada)

> 单条思维链(Chain-of-thought,CoT)轨迹没有回溯空间──思维树(Tree of Thoughts,ToT,Yao 等人,2023) 把推理变成树,并对每个节点进行自我评估──LATS(Zhou 等人,2024) 通过蒙特卡洛树搜索(Monte Carlo Tree Search,MCTS)统一 ToT、React与 Reflection──24点游戏的准确率从Ct的4% 升升到ToT的74%,LATS在人类平衡达到92.7% 的通过@1──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- O que é que se pode fazer para que o valor seja representado?
- Usar o padrão de implementação de um padrão de avaliação de si mesmo
- 扩展为玩具 LATS MCTS 循环, contendo escolha, ampliação, simulação e contra-direcção de disseminação
- 判断何时值得承受搜索带来的词元倍增,如24点游戏、代码生成;何时单条轨迹就够用,如简单问答──

## 问题(O problema)

Se o primeiro passo errar, cada passo posterior será construído sobre um pressuposto errôneo. Em um jogo de 24 pontos, com quatro números e + − × ÷ calculado 24, a taxa de precisão do GPT-4 CoT é de apenas 4%.

Túlis necessários é apresentar vários candidatos, avaliar candidatos, escolher candidatos com esperança e ter a capacidade de retroceder ao encontro de um caminho morto.

## 概念(O conceito)

### 思维树(A árvore dos pensamentos,Yao 等人,NeurIPS 2023)

Cada ponto é um passo intermediário de uma série de pensamentos. Cada ponto pode ser expandido para um pensamento.

```
                     (根节点（root）: "find 24 from 4 6 4 1")
                    /               |            \
           ("6 - 4 = 2")    ("4 + 1 = 5")    ("4 * 6 = 24")  <- 评分（Score）: HIGH
              /   \              |                  |
          ...    ...          ...                finish
```

A auto-avaliação é um elemento fundamental.`sure / likely / impossible`- Não.`1..10`Numero de avaliações, bem como de votação entre os candidatos. Em 24 pontos, os três foram significativamente melhores do que o CoT, GPT-4 e a taxa de precisão aumentou de 4% para 74%.

### LATS(Zhou 等人, ICML 2024)

LATS em MCTS 框架下统一 ToT、ReAct 和 Reflexion──LLM 扮演三个角色:

- **策略（Policy）**• apresentar o próximo passo de candidatura, adoptar o ReAct 风格──
- **价值函数（Value function）**Para fazer parte do seu trabalho, o autor deve avaliar o seu comportamento.
- **自我反思器（Self-reflector）**Quando você não consegue escrever, você pode usar o seu estilo de reflexão para reproduzir o seu futuro.

环境反,即观察结果,将混入价值函数,使搜索根据真实工具结果,而不仅仅是模型意见. O resultado da publicação do artigo é: usar GPT-4 em HumanEval para atingir 92,7% de pass@1, para o melhor momento; usar GPT-3.5 em WebShop para obter uma média de pontuação de 75,9, quase uma pequena modificação baseada em gradiente.

### MCTS 最简说明(MCTS, mínimo)

Cada vez há quatro fases:

1. **选择（Select）**O uso de árvores é um dos principais aspectos da vida.
2. **扩展（Expand）**Por meio de estratégias geradas K 个子节点.
3. **模拟（Simulate）**A partir de um ponto de partida, utilizar estratégias para desenvolver um trajeto de simulação, com função de valor ou recompensa ambiental para o ponto de partida.
4. **反向传播（Backpropagate）**A Comissão Europeia (UE) adoptou um novo regulamento relativo à avaliação dos custos de exploração e de produção de produtos agrícolas.

UCT 公式:`Q(s, a) + c * sqrt(ln N(s) / N(s, a))` Primeiro é exploração, segundo é exploração.`c`- Não.

### 成本现实(A realidade do custo)

搜使词元使用量激增──24点游戏上 ToT 使用 CoT 的 1001000 倍词元,LATS 也类似──这并非没有价格,应将搜留给:

- Já provou que um único caminho não é suficiente para uma tarefa, como 24 点游戏、复杂代码──
- A precisão é uma tarefa mais importante do que o tempo de execução.
-  tarefas de funções de valor baratas e confiáveis, como o código de teste de unidades  objetivos definidos da matemática

Se a missão tiver apenas uma resposta correta e o ruído da máquina de avaliação for grande, a pesquisa sempre piora a situação: ela encontrará uma resposta errada com uma nota muito alta.

### 2026 年間の定位 (2026 posicionamento)

A maioria produz os sistemas inteligentes não operam em LATS, mas operam em conjunto com ferramentas baseadas em ReAct, ou seja, CRITIC (第 05 课) ⋅

- Testar como um código inteligente de funções de valor, semelhante ao HumanEval.
- Explorar os caminhos de pesquisa de profundidade do estudo do corpo inteligente.
- LangGraph 子图中高度依赖规划工作流──

AlphaEvolve (第 11 课) é um exemplo extremamente importante de 2025: busca evolutiva de código, utilização de máquinas de controle de adaptação, avanço de avanço, incluindo a primeira melhoria em 4x4 em 56 anos.

```figure
tree-of-thoughts
```

## 动手实现(Construir)

`code/main.py`实现:

- Em simplificação, a seleção de algoritmos operacionais é executada em uma pequena tarefa de ToT BFS.
- Em um mesmo trabalho, a LATS MCTS  ciclo, contém seleção, expansão, simulação, contra-disseminação, e utiliza UCT 选择。
- A função de valor que surge da combinação de notação de símbolo e notação de auto-avaliação.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 ToT 如何使用BFS为每个节扩展三个候选人,并与LATS 通过MCTS 收到最佳模拟轨迹的过程对比──两者都会印字元数──

## 实际应用(Use It)

LangGraph 以子图模式提供 ToT 式探索;LangChain 团队 2024 年 5 月关于 LATS 的博客是参考教程──LlamaIndex 提供 `TreeOfThoughts`智能体── para a maioria dos 2026 anos produzir smart体, este modelo está localizado `if task_complexity > threshold: use_search()`门禁后;参见第 05 课的评估器-优化器 (Evaluator-optimizer)

## 交付成果(Enviá-lo)

`outputs/skill-search-policy.md`De acordo com a forma de tarefa, orçamento e segurança do avaliador, é possível escolher entre ReAct, ToT, LATS e pesquisa de desenvolvimento.

## 练习(Exercícios)

1. Diferentemente com UCT c=0.1 e c=2.0 运行玩具 LATS── que mudanças na trajetória?
2. 换成噪音更大的价值评分器,即加入随机扰动.
3. 实现束搜索 ToT, per layer 保留前 k 个节点,并与BFS比较──词元预算紧张时哪一种更好?
4. 阅读 LATS 第 5.1 节──复现 HumanEval's trajectory number: reaching paper report's pass@1 需要多少次模拟?
5. 阅读LATS 论文关于LATS 何时帮助较小的讨论──写一段决策规则,将任务形态映射到搜索策略──

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 思维树（Tree of Thoughts） | “分支式 CoT” | Yao 等人提出，由带自我评估的思考节点构成的树 |
| LATS | “面向 LLM 的 MCTS” | Zhou 等人提出，在 MCTS 下统一 ToT + ReAct + Reflexion |
| 树置信上界（UCT） | “置信上界” | 平衡利用（Q）与探索（ln N / n）的选择公式 |
| 价值函数（Value function） | “这个状态有多好” | 提示词诱导的 LLM 评分或环境奖励，用于反向传播 |
| 策略（Policy） | “行动提议器” | ReAct 式生成器，输出下一步候选思考或行动 |
| 模拟轨迹（Rollout） | “模拟的轨迹” | 使用策略从节点走到叶节点，再用价值函数评分 |
| 反向传播（Backpropagate） | “更新祖先节点” | 将叶节点奖励沿路径向上传递，更新访问次数与 Q |
| 搜索成本（Search cost） | “词元激增” | 24 点游戏中为 CoT 的 100-1000 倍，采用之前先做预算 |

## 延伸阅读(Ler mais)

- [Yao 等人，思维树（Tree of Thoughts，arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)O que é que é isso?
- [Zhou 等人，LATS（arXiv:2310.04406）](https://arxiv.org/abs/2310.04406)O MCTS é um sistema de reflexão.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): para uso de pesquisa de gráficos
- [AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): uso de evaluador de procedimentos de pesquisa de evolução
