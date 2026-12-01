# 可扩展监督与弱到强泛化 (Supervisão Escalavel e Generalização Fraca a Forte)

> Burns 等人(OpenAI Superalignment,弱到强泛化,Weak-to-Strong Generalization,2023) propôs uma configuração de estudo de agência do problema superalignment: usar etiquetas de microalignmentes geradas por modelos fracos. Se o modelo forte puder se generalizar corretamente entre supervisiones fracos imperfeitos, o método de superalignamento da escala atual da capacidade humana poderá se estender para sistemas superhumanos.

**Type:** Learn
**Languages:** Python (stdlib, W2SG gap simulator), TypeScript
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 18 · 10（AI 控制（AI Control））、阶段 09（强化学习基础（RL foundations））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Definir o controle e a vulnerabilidade a fortalecimento, e explicar como os dois se complementam.
- 描述 Burns 等人 ⇒ Experiment Setup, em 2023, utilizando o GPT-2 ⇒ GPT-4──
- 解释 desempenho diferença recuperação taxa de desempenho recuperado,PGR) indicador e seu conteúdo de medição.
- Exercer três mecanismos de supervisão principais, ou seja, debates, recorrentes de incentivos e de desintegração de tarefas, e, por sua vez, explicar um ponto positivo.

## 问题(O problema)

Até agora, cada tipo de equipamento técnico da fase 18 supõe que os supervisores possam avaliar o comportamento do modelo. Quando o modelo supera as capacidades humanas, os supervisores se tornam um fraco componente.

Burns  et al. transformaram-na em uma configuração prática operacional: com modelos fracos, monitorar modelos fortes, medir modelos fortes, manterem muito capacidade sob supervisão fraca. Não é uma solução super-aliada, mas nos permite medir indicadores de agência de progresso.

## 概念(O conceito)

### W2SG:Burns etc. pessoal configuração

- 弱模型:GPT-2 级别──
- 强模型:GPT-4 级别──
- 目標:强模型 GPT-4 在任务上的能力上限──

步骤:
1. 获取弱模型在任务上的零样本(Zero-shot)预测──
2. Em weak model marking data on micro-modelo forte modelo
3. 测微调后强模型的准确率──

基线包括 weak model's own accuracy rate, bem como o modelo forte sob a supervisão do padrão de marcas do ouro.

差距指标为性能差距恢复率 (PGR) = (finamente ajustado - fraco) / (ceiling - weak) ・PGR 为 1.0 weak监督完全弥补了差距;PGR 为 0 表示弱监督没有帮助──

### Burns etc. Os resultados empíricos

Em seu trabalho de criação de um modelo de desenvolvimento de pesquisa, o PGR é sempre um modelo de desenvolvimento de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de

Combustíveis  et al.
- O fraco-forte diferencial aqui é o diferencial de capacidade, não o de igualdade. O modelo fraco já é igual; o modelo super-humano real pode ser comparado por humanos, mas a diferença de competências de ambos os lados é muito maior.
- A generalização do modelo forte pode ser mais do que da experiência da missão, em vez de recuperar a realidade.
- O potencial de conhecimento do modelo de indução é apenas uma questão real, a medição de RPG é uma experiência concreta realizada.

### 可扩展监督的三种机制(Supervisão em escala: três mecanismos)

- **辩论（Debate，Irving 等，2018）。**两个 U 实例为相反立场辩论,弱评判者作出决定――假设是: encontrar respostas verdadeiras convincentes, é mais fácil do que encontrar respostas erradas convincentes――20242025年近期研究 ((Khan等、Michael等) mostra que o debate às vezes ajuda, às vezes não, se é eficaz depende da estrutura da missão――
- **递归奖励建模（Recursive Reward Modeling，Leike 等，2018）。**U  ajudar humanos treinamento U + 1 奖励模型── supervisor capacidade real crescer junto com a capacidade modelo──
- **任务分解（Task Decomposition，Christiano、Shlegeris、Amodei，2018）。**递归地将困难任务分解成可由人类检查的子任务―― This假设任务可分解――

Cada mecanismo tem uma pressuposição sobre a estrutura de tarefas ou os componentes intermediários.

### Por que a supervisão escalável e a supervisão W2SG são complementares)

可扩展监督提高监督者实际提供的信号质量──
O W2SG é capaz de compensar qualquer diferença de sinais imperfeitos que o supervisor possa fornecer.

O debate ajuda a generalização fraca a forte,arXiv:2501.13124) vai combinar os dois: o protocolo de debate fornecerá melhores marcadores fracos, reutilizará esses marcadores para treinar um modelo forte.

### 组织变动(O drama organizacional)

Jan Leike  deixou a OpenAI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

### Em fase 18 de posição, onde isso se encaixa na fase 18

Seção 610 - Descrever a ameaça e a defesa sob a suposição de U inconfiável. Seção 11 - Improvar a prática do uso de ferramentas de avaliação.

```figure
scalable-oversight
```

## 实际应用(Use It)

`code/main.py`Em tarefas de síntese, simulação W2SG 微调── taxa de precisão do marcador fraco é de 70%, com erros estruturais; modelo forte é limitado a capacidade de 95% em marcadores padrão de ouro── você vai comparar modelos de pesquisa, pesquisa e pesquisa com modelos de pesquisa padrão de ouro, monitoramento de pesquisa padrão de pesquisa, pesquisa e pesquisa.

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-w2sg-pgr.md` A definição de supervisão define que o sistema reconhece os supervisores fracos, os modelos fortes e a qualidade de supervisão, e calcula ou exige que o PGR seja fornecido.

## 练习(Exercícios)

1. 运行 `code/main.py` Relatório de fraca precisão = 0,60、0,70、0,80 时 PGR, explicação da forma da curva PGR ⋅

2. Modificar marcador fraco, tornando-o com erros estruturais, por exemplo, em uma determinada categoria de entrada, o PGR aumentará, diminuirá ou permanecerá inalterado?

3. 阅读 Burns 等人 2023 论文 第 4.3 节的NLP 任务──复现置信度辅助损失的直觉: quando um modelo forte tem mais certeza do que um sinal fraco, quem ocupa o vento?

4. Para o projeto de tarefas de engenharia de software, o debate e o protocolo de supervisão de desintegração de tarefas podem ser ampliados.

5. Explicar o que é a evidência de que a falsificação de uma forma mais forte é uma via de viabilidade para um super-partilho perfeito.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩展监督（Scalable oversight） | “让监督者更强” | 提高监督者评估更强模型能力的机制 |
| 弱到强泛化（W2SG） | “弱者监督强者” | 在弱标签上微调强模型，并测量恢复的能力 |
| 性能差距恢复率（PGR） | “恢复的性能差距” | (fine-tuned - weak) / (ceiling - weak)；1.0 表示完全弥补，0 表示无帮助 |
| 辩论（Debate） | “两个 U 实例争辩” | 弱评判者在两个 U 辩护者之间作出选择的可扩展监督机制 |
| 递归奖励建模（RRM） | “递归奖励建模” | U 帮助训练 U+1 的奖励模型，监督者能力跟随 U |
| 任务分解（Task decomposition） | “由人类检查的子任务” | 递归地将困难任务拆成可由人类验证的子任务 |
| 超级对齐（Superalignment） | “对齐超人 AI” | 研究如何对齐人类无法直接评估的模型 |

## 延伸阅读(Ler mais)

- [Burns 等：弱到强泛化（Weak-to-Strong Generalization，OpenAI 2023）](https://openai.com/index/weak-to-strong-generalization/)O que é que é o problema?
- [Irving、Christiano、Amodei：通过辩论实现 AI 安全（AI safety via debate，arXiv:1805.00899）](https://arxiv.org/abs/1805.00899)O mecanismo de debate:
- [Leike 等：通过奖励建模实现可扩展智能体对齐（Scalable agent alignment via reward modeling，arXiv:1811.07871）](https://arxiv.org/abs/1811.07871)O que é o resultado?
- [Khan 等：与更有说服力的大语言模型辩论会带来更真实的答案（Debating with More Persuasive LLMs Leads to More Truthful Answers，arXiv:2402.06782）](https://arxiv.org/abs/2402.06782):2024 sobre os melhores debatedores
- [Lang 等：辩论有助于弱到强泛化（Debate Helps Weak-to-Strong Generalization，arXiv:2501.13124）](https://arxiv.org/abs/2501.13124):2025 将辩论与W2SG 结合的研究──
