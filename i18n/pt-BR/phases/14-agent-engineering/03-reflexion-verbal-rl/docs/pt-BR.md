# Refleção: linguaje强化学习 (Ler de reforço verbal)

> Baseado em gradientes de fortalecimento, a aprendizagem de RL requer milhares de experiências e GPUs para corrigir um padrão de falha. Refleção, Shinn et al., NeurIPS 2023) realiza com linguagem natural: após cada teste falhado, o corpo inteligente escreve reflexões, coloca memória em situações episódicas, e toma essa memória como condição para o próximo teste.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 02（ReWOO）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar três componentes da reflexão: o actor (actor) ≈ avaliador (avaliador) ≈ auto-reflector (auto-reflector), e o papel da memória em situações.
- Utilize o padrão de implementação de um avaliador de dois valores, um reflexo de um mecanismo de reflexão e um mecanismo de re- tentativa.
- Por isso, o que é um problema é que o trabalho é muito mais importante para o seu desempenho.
- Explica por que o linguagem reforçada é capaz de descobrir os RL baseados em gradientes que precisam de milhares de experimentos para corrigir os erros.

## 问题(O problema)

智能体执行任务失败了―― de acordo com o método RL padrão, você vai re-lançar milhares de experimentos、 calcular gradiente、 atualizar o peso―― isso é caro e lento, enquanto a maioria dos sistemas inteligentes não produz o orçamento para realizar treinamentos para cada falha―

Reflexão ((Shinn 等人, arXiv:2303.11366)) mudou uma pergunta: se o corpo inteligente só pensa em si mesmo por que falhou, re-colocar esse pensamento em palavras de sugestão e tentar novamente, será como? Não actualizar o peso, nem ter gradiente, apenas preservar a linguagem natural entre os experimentos.

O resultado é: no ALFWorld, superou ReAct e outras linhas de base não modificadas; no HotpotQA, superou ReAct; na geração de código HumanEval/MBPP, atingiu o melhor nível da época.

## 概念(O conceito)

### Os três componentes)

```
行动者（Actor）：生成轨迹（ReAct 风格循环）
评估者（Evaluator）：为轨迹评分，可采用二元判定、启发式或自我评估
自我反思者（Self-Reflector）：用自然语言撰写针对失败的反思
```

Reconsidere uma estrutura de dados:

```
情景记忆（Episodic Memory）：此前反思的列表，放在下一次试验的提示词开头
```

Uma vez o experimento opera operador, por avaliador avaliar. Se o seu número de resultados for baixo, o auto-reflector gerará um reflexo, por exemplo:

### 三类评估器(Três tipos de avaliadores)

1. **标量（Scalar）**O ALFWorld SUCCESS OR FAIL, HUMANEval 测试通过或失败──最简单,信号也最明确──
2. **启发式（Heuristic）**Pre-definido: falha característico. Por exemplo, o corpo inteligente continuará a produzir duas vezes a mesma ação, se marcado por caráter de vida; o caminho superior a 50 passos, se marcado por baixo efeito.
3. **自我评估（Self-evaluated）**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.

A prática padrão de 2026 é o uso misturado: com sinais de sinais de sinais de sinais de sinais, sem autoavaliação, reiniciando as regras como segurança de segurança.

### Por que é que isso se generaliza?

Em vez de dizer que a reflexão é um novo algoritmo, não se diz que é um modelo de nomeamento.

- Letta 的休眠时计算 (第 08 课): independente intelectual反思过去的对话,并写入记忆块 (em inglês)
- Claude Code `CLAUDE.md`/ 保存记忆模式:将反思记录为经验,前置到未来会话──
- Pro-flow de trabalho `/learn-rule`命令:将纠正意见记录为显式规则──
- O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.

Todos eles vêm do mesmo conhecimento: a capacidade de expressão da linguagem natural é suficiente para suportar o que eu aprendi do fracasso, e transmitir essas experiências para a execução posterior.

### 何时有效,何时无效 (quando funciona e quando não funciona)

Reflecção é válida nas seguintes condições:

- Há sinais de falha claros, como test fail, tool err err or answer err.
- 任务类别可复现, isto é, poder novamente apresentar questões do mesmo tipo.
- O orçamento de acção é suficiente.

Reflexão em circunstâncias seguintes não ajudaram:

- O que é que é o primeiro sucesso?
- 失败来自外部,如网络中断、工具损坏;反思网络断对未来运行没有帮助
- O reflexo se transforma em superstição, isto é, para uma vez ocasionalmente, um desemprego de um processo de criação e conservação de uma história.

2026 ano de armadilha é memória corrompida (Rot memória):反思不断积累, some of them过时或错误; com o aumento da situação缓冲区, re-运行也越来越慢──缓解方式包括定期压缩 (compação, 第 06 课) 、为反思设置生存期 (TTL),或使用独立休眠时清理智能体 (Letta)──

```figure
react-trace
```

## 动手实现(Construir)

`code/main.py`Refleção: gerar uma lista com 3 elementos, o total e igual ao valor-alvo.

组件如下:

- `Actor`O que é que se passa com o texto?
- `Evaluator.binary()`O resultado é:
- `SelfReflector`O que é que se passa?
- `EpisodicMemory`:带 TTL 语义的有界列表──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示三次试点――试点1 失败并保存反思;试点2 看到反思后有所改进,但仍失败;试点3 成功──与不使用反思的基线运行比较,后者始终停留在试点1的答案──

## 实际应用(Use It)

LangGraph vai refletir como um modelo de ponto de fornecimento.`/memory`命令和 pro-workflow `/learn-rule`O sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de dados de um sistema de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de`Session`Construí-la.

## 交付成果(Enviá-lo)

`outputs/skill-reflexion-buffer.md`创建并维护情景缓冲区,支持反思记录、TTL 和去重 (Deduplication) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                  

## 练习(Exercícios)

1. O valor de um valor de dois dólar é o valor de um valor de um valor de dois dólar, que pode ser calculado de forma mais rápida.
2. O TTL do reflexo será tentado 10 vezes. Depois disso, o antigo reflexo vai ajudar ou prejudicar?
3. 实现启发式评估器: Se a mesma ação reaparecer, vamos marcar o experimento como um caráter. Como interage com o autorreflexo?
4. Utilizando sem olhar para o reflexo, os operários contra a resistência operam a reflexão.
5. 阅读反思论文 第4节关于AlfWorld的内容──从概念上复现成功率提高了130%的结果: Comparado com o ReAct comum, qual é a diferença chave?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Reflexion | “自我纠错” | Shinn 等人于 2023 年提出，包含行动者、评估器、自我反思器与情景记忆 |
| 语言强化（Verbal reinforcement） | “无梯度学习” | 将自然语言反思前置到下一次试验的提示词 |
| 情景记忆（Episodic memory） | “按任务保存的反思” | 针对某一任务类别，保存先前反思的有界缓冲区 |
| 标量评估器（Scalar evaluator） | “二元成功信号” | 来自真实参照的通过、失败信号或数值分数 |
| 启发式评估器（Heuristic evaluator） | “基于模式的检测器” | 预定义故障特征，如循环卡住、步数过多 |
| 自我评估器（Self-evaluator） | “LLM 为自己的轨迹当裁判” | 没有真实参照时的弱信号后备方案，应结合以工具为依据的验证 |
| 记忆腐化（Memory rot） | “过时反思” | 情景缓冲区被过时条目填满，通过压缩或 TTL 修复 |
| 休眠时反思（Sleep-time reflection） | “异步自我反思” | 在关键执行路径之外运行自我反思器，使主智能体保持快速响应 |

## 延伸阅读(Ler mais)

- [Shinn 等人，Reflexion：采用语言强化学习的语言智能体（Language Agents with Verbal Reinforcement Learning，arXiv:2303.11366）](https://arxiv.org/abs/2303.11366)O que é que é isso?
- [Letta，休眠时计算（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)O processo de produção é o seguinte:
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)O caso de um caso de emergência é um dos principais problemas da situação.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)O que é que é isso?
