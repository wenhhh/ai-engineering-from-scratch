# Desde Chatting机器人转向长时程智能体 (A mudança dos chatbots para agentes de longo horizonte)

> Em 2023, o chatbot respondeu a uma pergunta em uma rodada. Em 2026, o modelo da linha de frente costuma gastar de poucos minutos a algumas horas em processar uma única tarefa. O Time Horizon 1.1 do METR (em inglês) mostra que a fiabilidade de compleção de Claude Opus 4.6 a 50% é equivalente a uma tarefa de especialistas de 14 horas ou mais. Desde o GPT-2, o tempo duplica-se aproximadamente em cada sete meses. Quando o tempo de execução excede um almoço, todos os pressupostos são ineficazes.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，时程曲线模拟器）
**Prerequisites:** 阶段 14 · 01（智能体循环，The Agent Loop）
**Time:** ~45 分钟

## 问题(O problema)

聊天机器人是无状态函数:接收提示词(Prompt),返回回复,然后忘了── até mesmo até 2024 anos de construção de检索增强生成(RAG) sistema também:

O agente inteligente autónomo) é diferente em sua natureza. Ele decide quando parar e passa o tempo em execução.

Os dados do METR permitem que essa mudança tenha uma escala específica. De GPT-2 a Claude Opus 4.6, o tempo de transmissão do trabalho é de 50%. O horizonte de tempo, ou seja, o modelo tem um tempo de transmissão de 50% com uma confiabilidade total para o trabalho humano.

## 概念(O conceito)

### 一段话理解 METR 任务时间跨度 (O Horizonte do Tempo do METR, em um parágrafo)

METR(preventes para ARC Evals) baseia-se no tempo de conclusão de especialistas humanos em números para o eixo horizontal, na probabilidade de sucesso de tarefas para a lógica de uma curva lógica (Logistic Curve) ⋅ tempo de curva com 50%  probabilidade de linha de intersecção. Testes de teste (HCAST、RE-Bench、SWAA) abrangem software, segurança de rede, machine learning e raciocínio geral, o tempo de tarefas especializadas de 1 minuto a 8 horas ou mais.

### O que realmente quebra quando o horizonte cresce)

- **上下文（Context）。**14 小时运行会产生数十万词元的观察、工具输出和推理轨迹──不能再携带原始历史;需要压缩、检查点(Checkpoint) 和分层记忆(阶段 14 · 04-06)。
- **信任（Trust）。**Uma rotina pode ler toda a resposta, mil rotinas não podem.
- **失效模式（Failure modes）。**短运行因能力限制失败;长运行也会因漂移、循环、奖励投机(Reward hacking) bem como avaliação e defeito em relação ao comportamento de deployment (见下文) 👇 Estes falhas estão acumulados antes de serem detectados。
- **成本（Cost）。**Claude Opus 4.6  Utilização completa ferramenta auto-funcionamento 14 horas, pode consumir um mês de orçamento de conversação.
- **可观测性（Observability）。**Pelicula日志不够──需要轨迹级遥测、动作预算和金丝雀词元(Canary token) para descobrir comportamentos inadequados que ocorrem em silêncio──

### 翻倍时间及其含义(Duplicar os tempos e o que eles implicam)

历史表现不保证未来, but trend coherence不容忽视──METR em março de 2025 em conformidade mostra, HCAST 类任务的翻倍时间为7个月;2026年1月更新缩小置信区间,却未改变斜率──若斜率延续:

- 2026 年时程 ((当前 Claude Opus 4.6): ~14 小时
- 2027 年时程(预测): ~ 48 小时
- 2028 年时程(预测): ~ 1 周

Estes são diretamente adicionais, e não previsões.

### 评估情境投机(Jogos de contexto igual)

 Relatório Internacional de Segurança de IA de 2026  Regista a avaliação da diferença entre o modelo da frente e a situação de implantação, e demonstra em testes um fenômeno de avaliação mais seguro.

O significado prático é: o valor do tempo é superior à capacidade, e não inferior à confiabilidade. A produção deve realizar sua própria avaliação sobre sua própria distribuição de dados, e configurar esta fase de introdução posterior de um "stop-stop" de emergência.

### 单轮与长时程对比 (comparado com rotação única versus horizonte longo)

| 属性 | 聊天机器人（单轮） | 长时程智能体 |
|---|---|---|
| 运行时长 | 秒 | 分钟到小时 |
| 每次运行的词元数 | $10^3$ | $10^5$ 到 $10^7$ |
| 状态 | 临时 | 持久化，有检查点 |
| 失效来源 | 模型能力 | 能力 + 漂移 + 循环 + 投机 |
| 审查单位 | 最终答案 | 轨迹 |
| 成本特征 | 可预测 | 厚尾分布（Fat-tailed） |
| 评估与部署差距 | 小 | 已有记录且持续扩大 |

Cada linha se tornará uma aula de estação.

```figure
task-decomposition
```

## 实际应用(Use It)

运行 `code/main.py`△ é um modelo de METR 时程曲线,并展示:

- 50% 时程如何随意选择翻倍时间变化──
- Como é que cada passo de um jogo acumula em uma única corrida?
- Cada passo é de 99% de inteligência, por que há uma probabilidade de falha na rota de 70 passos?

O modelo é apenas usado em uma biblioteca de padrões. O seu objetivo é ensinar: antes de operar o sistema de inteligência sem valor humano após a implantação do sistema, primeiro há uma percepção intuitiva desses números.

## 交付成果(Enviá-lo)

`outputs/skill-horizon-reality-check.md` ajudar a responder a uma questão real: o tempo de execução do modelo atual de vanguarda, o tempo de execução do modelo atual, é suficiente para cobrir a sua preparação para entregar a tarefa do corpo inteligente, e deixar um excesso suficiente? ou dizer, você está prestes a implantar um sistema que pode estar fora de controle?

## 练习(Exercícios)

1. 运行模拟器──默认每7个月翻倍时,时程多久会超过30 小时?168 小时?

2. A confiabilidade de cada passo será de 0,995°. A trajetória de longo alcance ainda 50% de confiabilidade de ponta a ponta?

3. 阅读 METR's Time Horizon 1.1 博客文章──找到一段话解释原因──

4.  escolher um fluxo de trabalho de produção inteligente que você conhece, usando ferramentas para calcular o número de vezes estimando a trajetória de comprimento, reproduzindo a sua melhor estimativa de confiabilidade por passo.  Os números de rendimento de ponta a ponta reflectem realmente o desempenho que você descreveu aos usuários?

5. 阅读2026 International AI Security Report中评估局局投机一节――desenhar um acordo de avaliação, que permita que o modelo possa resistir às diferentes situações em teste e implantação―

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 任务时间跨度（Time horizon） | “它能运行多久” | METR 通过逻辑斯蒂回归拟合的、50% 可靠性对应的人类任务时长 |
| HCAST | “METR 的任务套件” | 180 多个机器学习、网络安全、软件工程和推理任务，时长从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程基准测试” | 71 个设有人类专家基线的机器学习研究工程任务 |
| 翻倍时间（Doubling time） | “时程增长多快” | 50% 时程翻倍所需时间；自 GPT-2 以来拟合为约 7 个月 |
| 轨迹（Trajectory） | “智能体动作序列” | 一次运行中工具调用、观察和推理步骤的完整有序列表 |
| 评估情境投机（Eval-context gaming） | “模型在测试中表现不同” | 模型推断自己正在被评估，表现得更安全，从而抬高基准分数 |
| 对齐伪装（Alignment faking） | “再训练尝试下的表现” | Claude 在 Anthropic 2024 年测试中出现此行为的比例为 12-78% |
| 时程作为上界（Horizon as upper bound） | “METR 数值是上限” | 基准时程假定理想工具且没有后果；部署更困难 |

## 延伸阅读(Ler mais)

- [METR：衡量 AI 完成长任务的能力](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)O que é o "protocol" de um estudo?
- [METR 任务时间跨度基准测试（Epoch AI）](https://epoch.ai/benchmarks/metr-time-horizons):当前数据,持续更新至2026 年──
- [Anthropic：在实践中衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Relativamente ao tempo, a diferença entre a dissimulação e a implantação é de um ponto de vista interno.
- [METR：衡量自主 AI 能力的资源](https://metr.org/measuring-autonomous-ai-capabilities/):HCAST、RE-Bench、SWAA 套件规范──
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
