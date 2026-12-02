# 心智社会与多智能体辩论 (Sociedade da Mente e Debate de Multi-Agenta)

> Minsky propôs em 1986: o intelecto é um membro especializado da sociedade. Este pressuposto é redescoberto em cada década. Em 2023, Du 等人 transformará o seu algoritmo em concreto: vários exemplos de LLM apresentam respostas, lêem respostas, criticam e atualizam.**多个智能体**和**多轮交互**Diferentes contribuições independentes. A sociedade venceu um único intelectual.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problema)

A autoconsistência (self-consistency), ou seja, a maioria das respostas para um modelo, é a melhor melhorada mais barata.

辩论(Debate)打破和── não obtém N 个独立样本从同一模型中, mas deixa N 个智能体阅读彼此推理并修改答案──相应性降低(它们不再独立同分布,i.i.d.);独立同分布投票自信地答错时,收点却常常正确──

## 概念(Concept)

### Du 等人 2023 年算法 (O algoritmo Du et al. 2023)

De arXiv:2305.14325 ((ICML 2024):

1. N 个智能体各自给出了问题的初始答案――
2. Em r = 2..R 轮中: para cada corpo inteligente mostrar o resto do corpo inteligente, r-1 轮答案, requerer considerar estas respostas, dar respostas posteriores ──
3. R 轮后, a maioria dos votos para a resposta final.

O debate continua sobre o pensamento e o auto-reflexo.

### 两个独立调节维度 (dois botões independentes)

Como você sabe, o que é que eu quero dizer?

- **只增加智能体数量**(1 ronde, a maioria das votações para N 个答案) venceu um único corpo inteligente na maioria das tarefas, mas entrará no período de plataforma.
- **只增加轮数**(1 个智能体查看自己的先前推理) quase inútil, é uma fraqueza conhecida do reflexo.
- **两者结合**才产生显著提升――多轮交流 entre vários organismos inteligentes

### Porquê é que funciona?

 dois mecanismos:

1. **接触分歧。**Quando o intelectual vê outro artigo e chega a conclusões diferentes, deve explicar a sua própria resposta ou atualizá-la.
2. **降低相关错误（Correlated error）。**Desde a concordância todas as amostras provêm do mesmo modelo, portanto, errores relacionados, em média, ainda obtêm respostas erradas de confiança. Diferentes modelos ou sementes de coincidência reduzem a correlação; diferentes * perspectivas de debate * reduzem ainda mais a correlação.

### 异构辩论 (Debate heterogêneo)

A-HMAD 及相关后续工作为不同智能体使用*不同基础模型*──Llama + Claude + GPT 辩论可减少单一模型生态塌(Monocultura colapso,第 26 课),因为 certos erros relacionados com um modelo não serão compartilhados por outros modelos。

缺点: participar do debate de um modelo fraco pode trazer o consenso para o seu erro de resposta.

### NLSOM:129 智能体扩展 (a extensão de 129-agente)

Zhuge 等人(                                                                                                                                                                                                                                                            

### 故障模式 (modo de falha)

- **迎合级联（Sycophancy cascade）。**Todos os seres inteligentes são obedientes, ou seja, os mais confiantes.
- **话题漂移（Topic drift）。**Dour round debate de origem do problema.
- **计算量激增。**N 个智能体 × R 轮 = N·R 次 LLM 调用,每次上下文也会增长──5 智能体、5 轮辩论就是上下文不断增长的25 次调用──每题成本可能超过单次 CoT 调用的10倍──

```figure
multi-agent-debate
```

## 动手实现(Construir)

`code/main.py` Para um problema matemático, 3 智能体 × 3 轮辩论, cada inteligente corpo começa com respostas diferentes 、可能错误的答案────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

-                                                                                                                                                                                                                                                               
-  após a segunda rodada, o montante de receitas extra-routadas é reduzido 

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-debate-configurator.md`Para o novo trabalho, o trabalho deve ser feito em uma área de trabalho, onde o trabalho é feito em uma área de trabalho.

## 交付成果(Enviá-lo)

交付辩论系统时:

- **轮数上限设为 3。**Du 等人 demonstraram que os três ciclos obtiveram a maior parte dos benefícios.
- **智能体上限设为 5。**                                                                                                                                                                                                                                                              
- **默认异构。**池中至少有两种不同的基础模型──
- **对抗席位。**通过提示词要求一个智能体无论如何都持异议,以打破迎合──
- **记录每轮。**O sistema de debate oculto no meio da fase não pode ser controlado nem auditado.

## 练习(Exercícios)

1. 运行 `code/main.py`O número de rotas será de 5, para observar a redução dos lucros.
2.  aumentar o quarto corpo inteligente contra o papel, sempre contra a maioria atual.
3. 绘制(打印) Per round concordância, ou seja, a adopção da maioria das respostas da proporção de inteligência.
4. 阅读 Du 等人 第 4 节消融实验, using this代码复现 仅智能体数 仅轮数 两者结合 的结果──
5. 阅读 Should we adopt MAD ?(arXiv:2311.17371), list out two kinds of debate variants, such as arbitrar, conduzir, debater,

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 心智社会（Society of Mind） | “Minsky 的思想” | 智能来自交互的专职成员；1986 年框架如今通过 LLM 辩论实现。 |
| 多智能体辩论（Multi-agent debate） | “智能体争论” | N 个智能体提案、互相批评、经 R 轮修改，最后多数投票。 |
| 共识（Consensus） | “它们同意了” | 不是认识论上的真，只是采用多数答案的比例，可能自信地错误。 |
| 轮次（Rounds） | “交流步骤” | 一轮即每个智能体阅读其他答案并更新一次。 |
| 异构辩论（Heterogeneous debate） | “混合模型族” | 使用不同基础模型降低错误相关性。 |
| 迎合级联（Sycophancy cascade） | “都同意声音最大的” | 智能体不顾正确性，顺从最自信智能体的辩论故障。 |
| 自然语言心智社会（Natural-language society of mind，NLSOM） | “129 智能体社会” | Zhuge 等人的规模化版本。 |
| 相关错误（Correlated error） | “同模型，同缺陷” | 自一致性饱和的原因；跨视角辩论可降低相关性。 |

## 延伸阅读(Ler mais)

- [Du 等：通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate）](https://arxiv.org/abs/2305.14325)Referência: ICML 2024
- [Zhuge 等：自然语言心智社会中的思维风暴（Mindstorms in Natural Language-Based Societies of Mind）](https://arxiv.org/abs/2305.17066):129 智能体 NLSOM
- [我们应该采用 MAD 吗？LLM 多智能体辩论策略考察（Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs）](https://arxiv.org/abs/2311.17371):辩论变体基准测试
- [辩论项目页面（Debate project page）](https://composable-models.github.io/llm_debate/)O que é que é que é que é?
