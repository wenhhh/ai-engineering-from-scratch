# 多智能体辩论与协作(Debate e Colaboração de vários agentes)

> Du 等(ICML 2024,心智社会,Society of Minds) executar N 个模型实例, cada um apresentando independentemente respostas, reincidentemente em R 轮中相互批评并收──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 解释辩论协议:N 个提议者、R 轮,收到共同答案──
- Descrever o debate para melhorar a factualidade, as regras seguidas e as conclusões.
- 解释稀疏拓:并非每个辩论者都需要看到所有其他辩论者──
- Baseado em escritura LLM, usando a biblioteca de padrões para realizar a ligação completa com raridade dois tipos de debate, medida de custo e precisão de palavras.

## 问题(O problema)

Auto-refinamento (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refinement) (do grego: Self-refining) (do grego: Self-refining) (do grego: Self-refining) (do grego: Self-refining) (do grego: "refining) "refining) "), "), "refining) " (do gregoing) " (do grego: "), " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do gregoing) " (do) " (do gregoing) " (do) " (do) " (do) " (do) " (doing) " (

## 概念(O conceito)

### 心智社会(Sociedade das Mentes, Du etc, ICML 2024)

- N 个模型实例独立回答同一个问题――
- Em R 轮中, cada modelo lê e critica as propostas dos outros modelos.
- 模型根据批评更新答案──
- R 轮后回收 答案──

A experiência original foi baseada no custo de considerar o uso de N=3、R=2── em problemas difíceis, mais inteligentes e mais rotas para aumentar a precisão, incluindo MMLU、GSM8K、

跨模型组合优于单模型辩论:ChatGPT + Bard 共同使用 > 单独使用任一模型。

### 稀疏拓(Sparse topologia)

                                                                                                                                                                                                                                                              

Isso significa:

- N=5、R=3:5 × 3 = 15 vezes propostas, por leitura 4 个同伴的提议,共 60 批评操作――
- 星形 N=5、R=3 ((1 个中心 + 4 个辐射节点)

### 辩论何时有帮助 (quando o debate ajuda)

- **事实性（Factuality）。**N 个独立提议通过交叉核查减少幻觉――
- **规则遵循（Rule-following）。**Em um trabalho de legalidade, um modelo perde as regras, outros modelos podem ser encontrados.
- **开放式推理（Open-ended reasoning）。**Análise de questões de vários ângulos, aproximando-se de forma gradual da resposta correta.

### 辩论何时有害 (quando o debate dói)

- **延迟敏感的用户体验（Latency-sensitive UX）。**O atraso da rotação pode exceder o orçamento.
- **成本敏感的规模化场景（Cost-sensitive scale）。**Cada problema precisa de N × R de palavras consumidas.
- **简单事实查询（Simple factual lookups）。**Uma consulta é mais fácil do que cinco debates.

### 2026 年实际应用(2026 instâncias práticas)

- **Anthropic 编排器与工作者（Orchestrator-workers）**(第 12 课):带综合步骤的辩论变体──
- **LangGraph 监督者（Supervisor）**(第 13 课): Central路由器与专家智能体可将辩论实现为一个节点──
- **OpenAI Agents SDK**(第 16 课): O corpo inteligente passa por interações para fazer críticas.
- **多智能体评估（Multi-agent evals）**O debate será combinado com o avaliador, obtendo o sinal de avaliação.

### 模式的失效点 ((onde este padrão vai mal)

- **收敛塌缩（Convergence collapse）。**Todos os seres inteligentes foram recebidos com a primeira resposta errada.
- **中心故障（Hub failure）。**Em termos de estrela, o centro de erro afeta todos os pontos.
- **提示词同质化（Prompt homogenization）。**Todos os seres inteligentes usam o mesmo formulário, produzem a mesma resposta.

```figure
debate-converge
```

## 动手实现(Construir)

`code/main.py`Use standar库实现辩论:

- `Debater`类:脚本化 LLM, cada um dos debatedores tem sua própria opinião漂移──
- `FullMeshDebate`Com`SparseDebate`- O que é isso?
- Três questões: facto, regras, recomendações.
- Indicador: receita de respostas, receita de rotas necessárias, número total de operações de crítica,

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: taxa de precisão e custo de cada acordo; Raramente expandido para um nível de ligação total em questões de custos mais baixos em 2/3;

## 实际应用(Use It)

- **Anthropic 编排器与工作者（Orchestrator-workers）**O que é que é o trabalho de um profissional?
- **LangGraph**O que é o problema?
- **自定义实现（Custom）**A garantia de autenticidade é adequada ao estudo ou especial.

## 交付成果(Enviá-lo)

`outputs/skill-debate.md`Construir um esquema de debate multi-inteligente, disponível para expansão, N、R 和收规则──

## 练习(Exercícios)

1.                                                                                                                                                                                                                                                               
2. 添加置信度加权汇总:辩论者返回(答案、置信度),汇总器按置信度加权──有助吗?
3. O que é um sistema de ensino superior?
4. Em três questões, a medição da ligação total com o custo de palavras raramente expostas, o custo de desenho e a relação de precisão.
5. 阅读 Society of Minds 论文──将实验程序扩展到N=5、R=3──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 辩论（Debate） | “多智能体批评” | N 个提议者，R 轮交叉批评，最终收敛 |
| 全连接网状拓扑（Full mesh） | “人人阅读所有人” | 每轮每个辩论者阅读所有同伴 |
| 稀疏拓扑（Sparse topology） | “有限同伴视野” | 辩论者只阅读部分同伴 |
| 中心辐射式（Hub-and-spoke） | “星形拓扑” | 一个中心辩论者，N-1 个辐射节点只阅读中心 |
| 收敛（Convergence） | “达成一致” | 辩论者收敛到共同答案 |
| 心智社会（Society of Minds） | “Du 等的辩论论文” | ICML 2024 多智能体辩论方法 |

## 延伸阅读(Ler mais)

- [Du 等，通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325)O que é o "Divulgação do Clísico"?
- [稀疏通信拓扑（Sparse Communication Topology，arXiv:2406.11776）](https://arxiv.org/abs/2406.11776)Raridade de desenvolvimento
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Como organizador e trabalhador de variações de debate
- [Madaan 等，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)O programa de avaliação de desempenho
