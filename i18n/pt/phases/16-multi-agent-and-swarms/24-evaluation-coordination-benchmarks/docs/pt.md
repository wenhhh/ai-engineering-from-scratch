# 评估与协调基准(Métodos de referência de avaliação e coordenação)

> 五个 20252026年基准覆盖多智能体评估领域──**MultiAgentBench / MARBLE**(ACL 2025,arXiv:2503.01935) utilizando o rótulo KPI 评估星形 / 链形 / 树形 / 图拓;**图拓扑最适合研究**O desenvolvimento da tecnologia e da tecnologia aumentou em cerca de 3% a taxa de realização dos objetivos.**COMMA**评估多模态非对称信息协调; incluindo GPT-4o, os modelos mais avançados estão difíceis de vencer.**MedAgentBoard**(arXiv:2505.12371) abrangendo quatro tipos de missões médicas, muitas vezes descobrimos que muitos intelectuais não são melhores do que um único LLM.**AgentArch**(arXiv:2509.10769)**SWE-bench Pro**([arXiv:2509.16941](https://arxiv.org/abs/2509.16941)O modelo de vanguarda em Pro é de cerca de 23%, no Verified é de 70% ou mais, para fornecer análises reais de contaminação de dados.**64.3%**(尚無人類一手来源发布,应视为初步结果);Verdent(智能体支架) em Verificado 上 达到**76.1% pass@1**([Verdent 技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。**AAAI 2026 Bridge Program WMAC**(https://multiagents.org/2026/）是O estudo foi realizado em 2026 e foi concluído em 2026 com o objetivo de melhorar a qualidade da vida dos indivíduos.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）, Phase 16 · 23 失败模式（Failure Modes）
**Time:** ~75 分钟

## 问题(Problema)

O artigo afirma que o nosso sistema multi-inteligente é melhor quando, deve ser questionado: Quem é melhor, em quais tarefas, como medir?

 sem partilha de bases,  não pode significativamente comparar dois sistemas inteligentes.  pior,  sem deixar de bases, modelos de vanguarda podem ocorrer contaminação de dados.  até 2025, SWE-bench Verified  já entrou em parte em treinamento 

Este curso apresenta cinco principais estratégias de avaliação para 2026, com o objetivo de identificar os conteúdos de cada uma delas, e ensinar-te a ler com prudência as estratégias de avaliação.

## 概念(Concept)

### MultiAgentBench ((MARBLE):ACL 2025

ArXiv:2503.01935── na pesquisa, codificação e planejamento de tarefas para avaliar quatro tipos de coordenação de estratégias:

测量结果:

- **图（Graph）**拓最适合研究场景,支持任意节点间相互批评──
- **链形（Chain）**O melhor para a tarefa de codificação de cada passo.
- **星形（Star）**É um bom momento para a vida.
- Depois de mais de 4 corpos inteligentes, aparecerá**协调税（Coordination tax）**- Não.
- **认知规划（Cognitive planning）**Aumento de cerca de 3% das taxas de chegada em todos os sectores.

适用场景:希望在同等条件下比较协调拓──MARBLE 仓库https://github.com/ulab-uiuc/MARBLE）提供评估器。

### COMMA:多模态非对称信息 (informação asimétrica multimodal)

覆盖智能体具有不同观察模式、必须在无法完整共享信息条件下协调的任务――报告结果令人不安: incluindo o modelo de vanguarda dentro do GPT-4o, dificilmente é derrotado na cooperação entre os inteligentes do COMMA**随机基线（random baseline）** Isso indica falta de formação e avaliação de modelos de múltiplos inteligentes: a MLL para os modelos de cooperação única ainda é possível, mas os modelos de coordenação múltipla caem

适用场景:系统涉及多模态或非对称信息协调──COMMA 无显著效果结果提醒我们:先测量,再作出主张──

### MedAgentBoard: domínio压力测试 (teste de stress de domínio)

arXiv:2505.12371── quatro categorias de tarefas médicas: diagnóstico, planejamento de tratamento, geramento de relatórios, comunicação com pacientes, comparar vários sistemas de inteligência, um único Mestrado em Direito e um sistema de regras tradicionais.

发现:多智能体在多数类别上不优于单个LLM──其优势范围有限:子任务可以明确分离时,任务分解有助;协调开销超过专业化收益时,则有害;报告生成)──

适用场景: seu campo tem uma linha de base única de LLM.

### Arquivo: Arquitetura empresarial

arXiv:2509.10769──将工具使用、记忆、编排层叠组合的企业场景──基准隔离各层贡献:增加工具帮助多少?增加记忆?增加多智能体编排?

适用场景: Você está projetando tecnologia empresarial inteligente, precisa provar a necessidade de cada nível

### SWE-bench Pro:现实检验 (a verificação da realidade)

ArXiv:2509.16941──41 ∼ 1865 ∼ questões em armazém, abrangendo aplicações comerciais ∼ B2B  serviços e ferramentas de desenvolvedores── para mais tarde**未受污染（uncontaminated）**                                                                                                                                                                                                                                                              

2026 年 4 月分数:
- Claude Opus 4.7 está em Pro 上:**64.3%**(De acordo com o relatório, o resultado inicial deve ser visto)
- Verdent(智能体支架) está verificado 上:**76.1% pass@1**([技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。
- Não usando o sistema inteligente, o modelo da frente é de 2335% (cerca de 2335%).[SWE-bench Pro 论文](https://arxiv.org/abs/2509.16941))。

Revelação: nós ultrapassamos o banco SWE Verificado não mais prova de capacidade de formação──Pro é o teste de admissão atual──Smart Body Team Supporting on Pro                                                                                                                                                                                                                                          

### AAAI 2026 WMAC

AAAI 2026 Programa de ponte:多智能体协调研讨会(Workshop sobre Coordenação Multi-Agenta,https://multiagents.org/2026/）。这是O estudo da IA em vários anos de inteligência artificial em 2026 foi um dos principais temas de estudo da comunidade.

### 审慎阅读基准主张:2026年检查清单(Lês as alegações de referência de forma cética  a lista de verificação de 2026)

Alguém afirma ter conseguido resultados multi-inteligentes quando:

1. **哪个基准、哪个划分（Which benchmark, which split）？**O SWE-bench Verified e Pro 差别很大──若数字来自不对应的划分,便无价值──
2. **污染检查（Contamination check）。**基准是否在模型训练截止时间后发布?否则谨慎观察──
3. **基线比较（Baseline comparison）。**Comparar com um único LLM 随机 既有多智能体工作比较,而不是与同系统未调整版比较──
4. **统计显著性（Statistical significance）。**N 次试验、p 值、置信区间──前沿模型方差较高,单次运行会误导──
5. **任务多样性（Task diversity）。**Uma tarefa ou várias?
6. **成本披露（Cost disclosure）。**Cada tarefa representa um número de tempo de execução, e o 90% dos custos são realizados por 20 vezes, sendo uma decisão comercial, não uma questão de capacidade.

### Estes基准都未能充分测量的内容(O que nenhum dos índices de referência mede bem)

- **长程协调（Long-horizon coordination）。**实际持续几天的交互――目前所有基准运行时间都较短――
- **对抗韧性（Adversarial resilience）。**O que acontece quando um corpo inteligente é agido ou preso?
- **部署中的漂移（Drift under deployment）。**基准静态, produção distribuição irá mudar.
- **成本归一化性能（Cost-normalized performance）。**A taxa de precisão original do relatório, e não a taxa de precisão por USD, foi dada por:

A construção de um próprio fundamento interno, em torno da dimensão do verdadeiro interesse, é a prática correta.

```figure
a5-bench-gap
```

## 动手构建(Construir)

`code/main.py`É uma demonstração não interactiva:

- Em tarefas de brinquedo, simula 3 sistemas multi-inteligentes.
- O que é que é o "marmo" de um homem?
- Desde o treino, concentração, execução de inspeções de contaminação.
- Comparar com o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
- 打印基准主张评分卡──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

 expectativa de saída: sistema de avaliação, contendo a taxa de precisão original, o percorrido de realização, o custo de uma única missão, o diferencial de valor em relação à linha de base, bem como a indicação de inspecção de contaminação:

## 实际使用(Use It)

`outputs/skill-benchmark-reader.md`阅读任何多智能体基准主张,并应用审查清单──输出: avaliações e limitações──

## 交付上线(Navio Ele)

Produção de produtos:

- **构建内部基准（Build an internal benchmark）**O sistema de produção pública pode fornecer informações, mas não pode substituí-las.
- Cada vez que comparamos**加入随机基线（Include a random baseline）**◊ coordinar tarefas em que se não puder superar significativamente o tempo, tarefas podem ser definidas.
- **报告准确率时同时报告成本（Report cost alongside accuracy）。**O tempo de produção e o tempo de produção são necessários.
- **每季度重建基准（Rebuild the benchmark quarterly）。**A distribuição de produtos varia; o tempo de produção é errado.
- **避免对公开基准过拟合（Avoid published-benchmark overfitting）。**Se o grupo se especializa em optimizar o SWE-bench Pro, a produção de desempenho será reduzida.

## 练习(Exercícios)

1. 运行 `code/main.py` Encontrar o melhor sistema de três sistemas de simulação, cada um com um custo de referência.
2. 阅读 MultiAgentBench(arXiv:2503.01935)。 Para o seu domínio de tarefas, julgar MARBLE 会推四种拓中的哪种──用论文结果说明理由──
3. 阅读SWE-bench Pro 论文──具体是什么让它抗污染?
4. COMMA  Sobre a descoberta de coordenação de vários modelos.
5. A partir daí, o estudo foi publicado em uma revista de pesquisa sobre a tecnologia da informação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MARBLE | “MultiAgentBench” | ACL 2025；采用里程碑 KPI 的星形 / 链形 / 树形 / 图拓扑。 |
| COMMA | “多模态基准” | 多模态非对称信息协调；前沿模型难以超越随机。 |
| MedAgentBoard | “领域压力测试” | 四类医疗任务；常发现多智能体并不优于单 LLM。 |
| AgentArch | “企业基准” | 工具 + 记忆 + 编排层叠组合。 |
| SWE-bench Pro | “抗污染” | 1865 个问题、41 个仓库；约 23%，相较 Verified 的 70% 以上（污染信号）。 |
| 里程碑达成率（Milestone achievement） | “部分得分” | 奖励进展、而非仅奖励最终成功的基准。 |
| 污染（Contamination） | “基准泄漏进训练” | 发布后，基准逐渐进入训练语料，分数虚高。 |
| WMAC | “AAAI 2026 Bridge Program” | 多智能体协调研讨会；社区焦点。 |

## 延伸阅读(Ler mais)

- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935)A utilização de um KPI de maior nível
- [MARBLE 仓库（repository）](https://github.com/ulab-uiuc/MARBLE)A: para a realização.
- [MedAgentBoard](https://arxiv.org/abs/2505.12371)O número de pessoas que têm um sistema de pressão de trabalho em um determinado campo é muito maior do que o número de pessoas que têm um sistema de pressão de trabalho em um outro.
- [AgentArch](https://arxiv.org/abs/2509.10769)A construção de um sistema de gestão de dados
- [SWE-bench 排行榜（leaderboards）](https://www.swebench.com/): Prefeitura de São Paulo
- [AAAI 2026 WMAC](https://multiagents.org/2026/):2026 年社区焦点──
