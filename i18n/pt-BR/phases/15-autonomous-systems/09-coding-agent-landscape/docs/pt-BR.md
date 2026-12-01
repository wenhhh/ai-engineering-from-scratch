# Auto-programming inteligente体版图(O Paisagem do Agente Autônomo de Codagem,2026)

> O SWE-bench Verified em menos de três anos passou de 4% para 80,9%. O mesmo Claude Sonnet 4.5 em SWE-agent v1 ganhou 43,2%, em Cline Autonomous Mode em 59.8%: o modelo em torno de um quadro de apoio é tão importante quanto o próprio modelo. OpenHands (em inglês OpenDevin) é a plataforma de licença mais ativa do MIT, com o código-ácito em seu ciclo direto na caixa de execução de Python, em vez de JSON.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(O problema)

 Qual é o melhor programação inteligente                                                                                                                                                                                                                                                           

2022 a 2026, a indústria reconhece que o quadro de apoio (scaffolding) é essencial, incluindo o ciclo de verificação de revisão, planejador, caixa de dados, edição, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformulação, reformula

Outro problema é que o resultado do nível de base está próximo de 2 e depois, pode ocultar a capacidade de regresso. O banco de SWE verificou que a distribuição de dificuldades está próxima de 3 e de uma tarefa muito simples.

## 概念(O conceito)

### 一段话理解 SWE-bench(SWE-bench, um parágrafo)

SWE-bench(Jimenez 等) adoção de um GitHub 问题, require智能体生成使测试套件通过补丁──SWE-bench Verified(OpenAI,2024) é um conjunto de 500 temas selecionados artificialmente, removeu uma tarefa confusa e problemática──SWE-bench Pro é mais difícil de seguir, requer 10 行以上 de modificações, atual frente do corpo inteligente tem uma pontuação de 2359%──

### 2022 → 2026 曲线实际展示了什么(O que a curva 2022 → 2026 realmente mostra)

- **2022**:研究模型在原始 SWE-bench 上约 ~4%──
- **2024**: GPT-4 + Devin 式框架 ~ ~ 14%; SWE-agente ~ ~ 12%。
- **2025**Aider 和 SWE-agent 中的Claude 3.5/3.7 Sonnet 推进到4055%──
- **2026**O que é o "Sexual" é um "Sexual" que é um "Sexual" que é um "Sexual" que é um "Sexual" que é um "Sexual" que é um "Sexual" ou um "Sexual" que é um "Sexual" ou um "Sexual" que é um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou um "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" (Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" ou "Sexual" (Sexual" ou "Sexual"

斜率 provém de três fontes mutuamente acumuladas: melhor base modelo, melhor framework, melhor base base base, melhor framework, melhor base base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor base, melhor, melhor base, melhor, melhor base, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, melhor, ou melhor, melhor, ou melhor, melhor, ou melhor, ou melhor, melhor, ou melhor, ou melhor, melhor, ou melhor, ou melhor, ou melhor, ou melhor, melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou melhor, ou

### CodeAct e JSON 工具调用(CodeAct vs JSON tool calls)

OpenHands(All-Hands-AI,arXiv:2407.16741,orig OpenDevin) adotar uma estrutura específica: modelo não sair de um JSON 工具调用, executado pelo host host 解码, e sair de um Python 代码, executado pelo Jupyter 风格内核在沙箱运行──智能体能在一动作中遍历文件、串联工具、捕获自身异常──

权衡如下:

- **JSON 工具调用（JSON tool calls）**A primeira fase é a de um processo de análise de dados.
- **CodeAct**O processo pode ser completo; pode ser combinado; precisa ser consolidado; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto; pode ser feito em conjunto.

两种架构都已投入生产――CodeAct 在开放平台(OpenHands、smolagents) 占主导;JSON 工具调用仍主导执行器受服务商控制的托管服务(Antropic Managed Agents、OpenAI Assistants)

### 2026 年版图中的框架(Ecafolds na paisagem de 2026)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### 支框架为何起主导作用 ((Por que o andaime domina)

编程运行是长时程轨迹 (第 1 课), fiabilidade através dos passos acumulação.

1. **检索（Retrieval）**O processo de criação de um novo sistema de informação e de informação é um processo de desenvolvimento de um sistema de informação e comunicação.
2. **验证器循环（Verifier loop）**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
3. **故障遏制（Failure containment）**O mesmo modelo tem um ciclo sem comprovação, parece ser de duas espécies de produtos.

### 基准和与真实分布 (saturadação do índice de referência e distribuição real)

OpenHands Autor e Epoch AI também apontaram,SWE-bench Verified 有简单任务尾部:500 题中 161 题只需要12 行修改──高分部分由此驱动──SWE-bench Pro 限定 10 行以上修改,即使前沿系统也只得到2359%──你的生产分布几乎肯定更接近Pro,而不是 Verified──

De acordo com esta seleção de um corpo inteligente, deve ser selecionado de sua lista de defeitos de espera para fazer testes de um conjunto de dificuldades semelhantes a um pro.

```figure
a5-scaffold-delta
```

## 实际应用(Use It)

`code/main.py`Em uma distribuição fixa de micro-tarefas, a comparação entre dois tipos de quadros de brinquedos:

1. Cada vez que executamos um movimento.**JSON 工具调用**框架。
2. Cada movimento pode produzir um pequeno fragmento de Python .**CodeAct**框架。

两者都使用模型(确定性规则),从而将框架差异与模型质量分离──输出展示,CodeAct 用更少轮次解决更多任务,代价是单动作影响范围(Blast radius) 更大──

## 交付成果(Enviá-lo)

`outputs/skill-scaffold-audit.md` ajudar a adoptar um quadro de pré-auditoria: qualidade da procura, existência de verificadores, isolamento de caixas de lixo, e a correspondência entre a distribuição e a base de dados.

## 练习(Exercícios)

1. 运行 `code/main.py`O mesmo conjunto de tarefas, de quantos rotas é utilizado por cada quadro?

2. 阅读OpenHands 论文(arXiv:2407.16741)。论文认为 CodeAct在复杂任务上优于JSON 工具调用──指出论文承认一种失效模式,用一句话说明它何时会主导生产故障──

3. A partir de falta de acumulação de seleção de um requisito de dois documentos para modificar 10 行以上的任务──估计前沿模型采用(a) JSON 工具调用、((b) Probabilidade de sucesso de um código-ácito 时端到端,解释差距──

4. O banco SWE verificou que há 161 documentos únicos, 1 2 行任务,

5. 阅读 OpenAI介绍 SWE-bench Verified,解释移除模糊任务的具体方法,并指出选会遗漏的一类任务──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读(Ler mais)

- [Jimenez 等：SWE-bench](https://www.swebench.com/):原始基准与方法──
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/)Como construir?
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741):CodeAct 架构与事件流设计──
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks)Não é o que se passa.
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)O programação é um dos principais aspectos da segurança social.
