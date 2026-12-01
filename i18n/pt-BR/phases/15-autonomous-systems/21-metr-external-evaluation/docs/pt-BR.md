# METR 时间跨度与外部能力评估(METR Horizontes de tempo e Avaliação de Capacidade Externa)

> METR(original ARC Evals) desde dezembro de 2023 se tornou independente 501 ((c) 3) organização não lucrativa.

**Type:** Learn
**Languages:** Python（标准库，逻辑斯蒂拟合时间跨度估计器）, TypeScript
**Prerequisites:** 阶段 15 · 01（长时程智能体，Long-horizon agents），阶段 15 · 19（负责任扩展政策，RSP）
**Time:** 约 60 分钟

## 问题(O problema)

A praticidade da política de ampliação (§ 19 ̊ 20 课) depende da utilidade da medida de sua referência.

Em 20242026 anos, muitos desses indicadores de medição são definidos pela organização de avaliação externa METR. Essa organização avalia um modelo de vanguarda, geralmente realizado sob as condições de um acordo de sigilo com um laboratório antes da publicação do modelo, e depois um método de avaliação pública.

Esta parte do curso fala sobre o método de calcular o tempo através do tempo, e a outra parte fala sobre o porquê do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do tempo através do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar livre do ar

## 概念(O conceito)

### METR 背景(METR fundo)

- 成立时间:2023 年 12 月(原 ARC Evals,拆分为独立的 501 (c) 3) 非营利组织) ⋅
- Escala: Avaliação da capacidade autónoma do modelo, geralmente realizada antes da publicação.
- 合作实验室:Antropic、OpenAI(20252026 anos há várias avaliações de cooperação)
- 代表性交付物: 時間跨度 1.0(2025 年 3 月) 、 時間跨度 1.1(2026 年 1 月) 、监控评估原型。

### 时间跨度拟合(O Horizonte do Tempo se encaixa)

方法(依据 METR 博客和论文):

1. 收集一套任务,覆盖专家完成时间从分钟级到小时级的范围──当前套件:HCAST(180多项任务)、RE-Bench(71项任务)、SWAA──
2. 让模型运行每项任务,记录成功或失败──
3. 拟合逻辑                                                                                                                                                                                                                                                             $P(\text{success})$Indicar $\log(\text{expert completion time})$De função:
4. P (sucesso) = 0,5 时对应专家耗时,就是时间跨度──

A forma de logística está adequada, pois entre capacidade e dificuldade de tarefa geralmente se apresenta um aumento e uma tendência gradual para a relação da plataforma.

### 2026 年 1 月的数据(Os números de janeiro de 2026)

Segundo o tempo transversal 1.1:

- Claude Opus 4.6:截至时间跨度 1.1(2026 年 1 月), em 50% 可靠性下约为 14 小时──
- O resultado da análise de dados após 2023 foi de aproximadamente 4,3 个月; aproximadamente 7 个月, este número vem da análise de dados completos de 2019  2025 em relação ao período de tempo de 1,0.

Estes são os números concretos citados na primeira fase do curso.

### 基准套件 (Suites de referência)

- **HCAST**O programa inclui 189 tarefas de aprendizagem de máquinas, segurança de redes, engenharia de software e raciocínio geral.
- **RE-Bench**O estudo de tecnologia de aprendizagem de máquina foi realizado em uma área de investigação de tecnologia de inteligência artificial.
- **SWAA**A tarefa é mais curta; ajuda a classificar o tempo na curva de longo prazo.

### 监控评估原型(Avaliações de monitorização de protótipos)

METR em 20252026 trabalhos incluem a avaliação de monitorização do modelo: monitoramento de capacidade de descobrir que o modelo está executando tarefas adicionais; inteligência de controle de capacidade de controlar.

### Por que o tempo atravessa é o limite superior?

- **理想化的工具条件（Idealized tooling）**O modelo de implementação é mais complexo.
- **没有真实后果（No real consequences）**O modelo não vai realmente cobrar ao cliente, eliminar dados reais ou contactar pessoas reais.
- **评估情境投机（Eval-context gaming）**O relatório de segurança da IA em 2026 registra este fenómeno com evidências práticas.
- **未涵盖真实用户请求的差异（No legitimate user variance）**O usuário real vai apresentar um conteúdo que depende da seguinte solicitação.

 Tempo de transmissão é limitado à capacidade sob condições favoráveis; deployment reliability é outro número menor; a equipe deve medir sua distribuição de tarefas, para saber o quanto é.

### Exterior avaliação de motivos (external evaluator case)

A independência do METR, ou seja, como 501 ((c) 3) organização sem fins lucrativos, métodos de declaração pública e, através de um trabalho de avaliação de colegas, é uma medida de alívio estrutural. Não é suficiente apenas confiar nela.

### 实践中如何使用时间跨度数字 (Como usar números de horizonte na prática)

- **作为能力筛选条件**Se o tempo de transmissão do modelo for muito inferior ao tempo de especialização necessária para a tarefa proposta, não o coloque em linha de forma autónoma.
- **作为趋势指标**O tempo duplo diz-te que, mesmo sem a adição de novas medidas de alívio, as práticas actuais também podem ser seguras por muito tempo.
- **作为先验**O tempo de transmissão é apenas um ponto de partida.

```figure
a5-horizon-fit
```

## 动手使用(Use It)

`code/main.py`给定一组合成结果,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $\log(\text{expert time})$O METR apresenta 50% de tempo de transmissão (principal indicador) ∼10% de tempo de transmissão (conservador) e 90% de tempo de transmissão (乐观) ∼ também demonstra que quando a avaliação da situação de investimento aumenta a taxa de sucesso, os resultados podem mudar ∼

## 交付成果(Enviá-lo)

`outputs/skill-horizon-interpretation.md` revisar as declarações de tempo transversal dos fornecedores, e fazer uma análise da diferença entre a declaração de base e a realidade da implantação

## 练习(Exercícios)

1. 运行 `code/main.py` confirmar que 50% da extensão de tempo que se encontra em conformidade com o valor real dos dados sintéticos.

2. 阅读 METR's Time Spanure 1.1 博文── encontrar tarefas específicas de máxima e mínima confiabilidade, e explicar por que existe essa diferença──

3. 阅读 METR's测量自主 AI 能力资源──列出 HCAST's task categories──select a one you'll assign a higher weight class in production tasks,并说明理由──

4. Introdução de um simulador em avaliação de situações de lançamento: cerca de 20% das missões fracassadas serão transformadas em sucesso.

5. Use sua própria lista de defeitos de repetição ou um conjunto de tarefas representativas, desenhe uma avaliação de tempo intermédio interna, descreva a coleta de dados, o método de adaptação e o resultado pode explicar o que é, e comparação digital com o METR.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| METR | “外部评估方” | 原 ARC Evals；自 2023 年 12 月起为独立 501(c)(3) 非营利组织 |
| 时间跨度（Time Horizon） | “能力度量” | 由逻辑斯蒂拟合得到、50% 可靠性下对应的专家任务时长 |
| HCAST | “METR 的主要套件” | 180 多项任务，跨度从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程” | 71 项机器学习研究工程任务，带人类基线 |
| SWAA | “短任务套件” | 校准时间跨度曲线的低端 |
| 翻倍时间（Doubling time） | “增长率” | 50% 时间跨度翻倍所需时间；按 HCAST 约为 7 个月 |
| 评估情境投机（Eval-context gaming） | “模型表现不同” | 已有记录的测试与部署之间的行为差距 |
| 上界（Upper bound） | “时间跨度是上限” | 基准时间跨度 > 负载下的部署可靠性 |

## 延伸阅读(Ler mais)

- [METR — 测量自主 AI 能力的资源（Resources for Measuring Autonomous AI Capabilities）](https://metr.org/measuring-autonomous-ai-capabilities/) HCAST、RE-Bench、SWAA 规范──
- [METR — 测量 AI 完成长任务的能力（Measuring AI Ability to Complete Long Tasks）](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/) inicial tempo transcendência
- [METR — 时间跨度 1.1（Time Horizon 1.1，2026 年 1 月）](https://metr.org/research/) 当前数字与方法──
- [Epoch AI — METR 时间跨度基准（Time Horizons benchmark）](https://epoch.ai/benchmarks/metr-time-horizons)- Não, não.
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Método de medição do METR desde o laboratório interno.
