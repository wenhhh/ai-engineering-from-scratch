# 投票、自一致性与辩论拓(Voto, autoconsistência e topologia do debate)

> O mais barato é a colaboração de um modelo de um corpo inteligente independente e com a maioria dos votos.**异构（Heterogeneous）**成员扩展它,使用不同模型、提示词、温度、上下文摆脱单一模型生态──除多数投票外,辩论拓也重要:MultiAgentBench(arXiv:2503.01935,ACL 2025) avaliação estruturas/链/树/图协调,发现**图最适合研究**, cerca de 4 个智能体以上出现协调税 (Coordenação do Imposto) ──AgentVerse (ICLR 2024) 记录志愿行为和众行为两种涌现模式, de modo que tanto o número de pessoas como o número de pessoas que alcançaram o consenso, também alcançaram o consenso.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Problema)

辩论能提高准确率 (Dú等,arXiv:2305.14325), também可能降低──

1. 谁与谁交流, é a língua.
2. Do 2023: número de rotas e número de inteligentes são independentemente importantes)
3. É o caso de diferentes estruturas, diferentes modelos básicos quebrando um único modo de vida.
4. O que é que é o "Stalman" ou "Strawman"?

 Dar tarefas adicionais executar 5  Resoluções  de equipe  de um único corpo inteligente  de regresso  de sempre . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 

## 概念(Concept)

### 自一致性:单模型基线(Auto-consistência, a linha de base de modelo único)

Wang 等人 2022 自一致性改善思维链推理在温度 > 0 时对同模型采样 N 次,按推理路径答案多数投票。GSM8K 上 N=40 相比单次贪心解码有显著收益──自一致性是多智能体投票的单智能体前身──

Limitações: apenas com um modelo base, err err err err natural relacionado.

### 多智能体投票:异构扩展(Voto multi-agente, a extensão heterogênea)

以 N个*不同*智能体替代 N 次采样:不同基础模型(Claude、GPT、Llama) 提示词、工具访问──收益是错误不相关;代价是各智能体成本不同,协调增加开销──

O nome típico do debate de 2026 é:**A-HMAD**, anti-异构多智能体辩论 (Adversarial Heterogeneous Multi-Agent Debate) ∼ ainda não é generalizado, mas o artigo usa-o para indicar que diferentes modelos de debate, reduzir os erros relacionados ao colisão de um estado de vida ∼──

### 四种拓(As quatro topologias)

```
星形                链形                树形                图

    ┌─A─┐           A─B─C─D         ┌──A──┐              A───B
    │   │                           │     │              │ × │
    B   C                           B     C              D───C
    │   │                          / \   / \
    D   E                         D   E F   G           （全连接）
```

Estrella: um núcleo, restante apenas com um núcleo de comunicação, equivalente a um supervisor-trabalhador de comunicação sem saída.
链(Chain):线性, cada inteligente体看前一个输出,类似流水线──
树(Tree): nível, nível nível sistema inteligente
图(Grafo): qualquer interagem, incluindo todo o grupo de ligação e qualquer DAG。

### 协调税 (Taxa de coordenação,Multidimensional)

MultiAgentBench(MARBLE,ACL 2025,arXiv:2503.01935)

- **图**Em estudo das tarefas, informações, qualquer interação, inteligência,
- **星形**Em rápida realidade, a resposta é: "Vincem, venham".
- **链**Em fase de fluxo de água, em fase de sucesso.
- 图拓 超过4 智能体出现**协调税**, tempo e custo de palavras crescem mais rápido do que a qualidade.

4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

### 多智能体辩论策略(Multi-Agent Debate Strategies,Devemos estar indo LOCK?)

ArXiv:2311.17371 é um dos principais achados de 2023 MAD 策略综述──经他人复现的关键发现:* estrutura similar*自一致性(独立采样 + 聚合) de MAD 变体, em baixo do mesmo orçamento, não sempre como autohónico── verdadeira diferente e com antiestrutura (一个智能体反对)

### AgenteVerse 涌现模式(AgenteVerse padrões emergentes)

Agente Verse ((ICLR 2024,https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf）记录了即使未显式设计也会涌现的两种行为：

- **志愿（Volunteer）。**O corpo inteligente ativo ajuda: 我可以接下一步──它分配子任务给最有能力的智能体,因此有益──
- **从众（Conformity）。**Mesmo que os críticos erram, o intelectual também ajusta a posição para o debate.

Desde o público explicou por que o debate até a concórdia incentiva os poderosos.

### 异构性: verdadeiramente influenciar a precisão da taxa de precisão

20242026 Practica literatura presente: transformar N 个智能体之一为不同基础模型,比把 N 增加 1 更能提升准确率──直觉在单一生态:一个新的独立错误来源比额外相关样本更值钱──

Em última análise, a diferença entre a construção e a conquista é maior.

### 陪审团方法 (Métodos de júri)

Sibyl  framework(Minsky-LLM 文献引用) Forma化陪审团(Jury):少量专职智能体每阶段投票细化答案──不同于普通多数投票,陪审团有角色:一个交叉质询,一个提供上下文,一个评估可信性──它介于普通投票(便宜,单单一生态) 与完整 MAD(昂贵,易从众) 之间──

### 辩论投票何时占优 (quando o voto com o debate domina)

- 问题有真实基准 ((facts、mathematics、代码行为), votação recebe 有意义──
- 智能体可访问不同来源或工具,能够构建──
- 轮数有界, normalmente 2-3, e há um juiz ou verificador independente.
- 预算支持 3-5 智能体,图拓超过 5-7 时协调税占主导.

### 辩论投票何时有害 (quando a votação com o debate dói)

- 问题偏观点,收到最自信而非最正确答案──
- Assim como o modelo básico, o modo de vida único torna o consenso sem sentido.
- 轮数无界,从众总会胜出──
- 任务简单,单智能体 N=5 自一致性更便宜且同样准确──

```figure
sw-debate-topology
```

## 动手实现(Construir)

`code/main.py`实现:

- `run_star(agents, hub, question)`O que é o problema?
- `run_chain(agents, question)`A ordem é a seguinte:
- `run_tree(root, children, question)`A profundidade 2 é a concentração de estruturas de nível.
- `run_graph(agents, question, rounds)`A primeira é a de "Ação de Conversa".
- 脚本化异构性调节: cada um de nós é inteligente`error_bias`Expressão de erros sistêmicos.
- 测量框架在 N=3、5、7 运行各拓,报告 (accuridade, total_tokens, wallclock_simulated)

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:拓 × N →(准确率、词元、延迟)表──研究型任务 N=3-5 时图胜出,快速事实任务星形胜出;N=7 的图体现协调税,延迟比准确率增长更快──

## 实际应用(Use It)

`outputs/skill-topology-picker.md`读取任务描述,推拓(星形/链/树/图)、N(智能体数)、异构性配置(使用哪些基础模型) 与轮数上限──

## 交付成果(Enviá-lo)

任何集成都应:

- Desde o modelo de base forte.**N=5 自一致性**Começa, como uma linha de negócios.
- 准确率                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          **N=3 异构投票**, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
-  apenas tarefas com estrutura  estudo 多步) e rotas de número controlada, 才升级**辩论拓扑**- Não.
- 始终记录少数──少数持续正确多样性信号──
- O tempo de teste, a duração e a precisão de dados são 10 vezes mais elevados do que os custos de avaliação.

## 练习(Exercícios)

1. 运行 `code/main.py`, desenho de mapa de coordenação da taxa de curvatura: taxa de precisão para N 词元 para N 拐点在哪个 N?
2.  Realizar A-HMAD, três inteligentes cuerpos intentos de ter diferentes diferências.
3. O aumento da não votação no quadro, apenas o papel do juiz de consenso final, mudará a surgência do público?
4. 阅读 AgentVerse (ICLR 2024), salientando que o comportamento mais evidente no mundo é o que pode mudar o comportamento?
5. 阅读 MultiAgentBench(arXiv:2503.01935) 第 4 节拓实验, usando seu próprio test framework em文中一项任务复现图最适合研究──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 自一致性（Self-consistency） | “采样 N 次，投票” | Wang 2022，单模型温度>0 采样 N 次，按推理路径多数投票。 |
| 异构性（Heterogeneity） | “不同模型” | 不同基础模型或提示词族的集成，打破单一生态。 |
| 多智能体辩论（Multi-agent debate，MAD） | “多智能体辩论” | 多轮互评的总称，见 Du 2023。 |
| 对抗异构 MAD（A-HMAD） | “对抗异构多智能体辩论” | 强调不同模型与对抗结构的 MAD 变体。 |
| 拓扑（Topology） | “谁与谁交流” | 星形、链、树、图，决定信息流。 |
| 协调税（Coordination tax） | “收益递减” | 图上约 4 个以上智能体，成本比质量增长更快。 |
| 志愿行为（Volunteer behavior） | “主动帮助” | AgentVerse 涌现模式，智能体主动接一步。 |
| 从众行为（Conformity behavior） | “压力下同意” | AgentVerse 涌现模式，智能体迎合批评者。 |
| 陪审团（Jury） | “小型专职小组” | Sibyl 式角色集成：质询者、上下文提供者、评分者。 |

## 延伸阅读(Ler mais)

- [Wang 等：自一致性改善思维链推理（Self-Consistency Improves Chain of Thought Reasoning）](https://arxiv.org/abs/2203.11171):单模型基线
- [Du 等：多智能体辩论改善事实性与推理（Improving Factuality and Reasoning via Multiagent Debate）](https://arxiv.org/abs/2305.14325)O número de corpos inteligentes e o número de rotas são independentemente importantes.
- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935)A linha de transmissão é a linha de transmissão mais adequada para o estudo.
- [我们应该采用 MAD 吗（Should we be going MAD?）](https://arxiv.org/abs/2311.17371)• estratégias, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento, orçamento,
- [AgentVerse（ICLR 2024）](https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf)Modelo de voluntariado e de crescimento da população
- [MARBLE 仓库（repo）](https://github.com/ulab-uiuc/MARBLE): base de referência para a realização
