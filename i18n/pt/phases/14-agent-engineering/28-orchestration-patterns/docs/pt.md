# 编排模式:监督者、群体与层级式(Patrões de orquestração: Supervisor, Swarm, Hierarquial)

> Em 2026 aparecem repetidamente quatro modelos de organização: supervisor e trabalhador, grupo / ponto a ponto, nível de trabalho e debate.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 25（多智能体辩论）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 列出四种反复出现的编排模式及其各自适用条件.
- 描述 2026 年 LangChain 的建议:基于工具调用监督,与监督者库的比较──
- 解释 Antropic's 构建合适系统原则, bem como como como ela se resume à escolha
- Baseado no mesmo manuscrito LLM, usando o padrão de biblioteca para realizar quatro modelos.

## 问题(O problema)

O grupo não tem necessidades específicas, mas primeiro adota vários modelos inteligentes.

## 概念(O conceito)

### 监督者与工作者 (supervisor-trabalhador)

- O Mestrado em Ciências Magistrais (MLL) vai atribuir tarefas a especialistas em inteligência.
- Decidir voltar ao seu próprio ciclo, entregar-se a um especialista ou terminar-se.
- 专家之间不直接交流,所有路由都经过监督者──

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `create_supervisor`、Antropic 编排器与工作者、CrewAI 层级流程 (Prosso hierárquico) ‖

**2026 年 LangChain 建议：**通过直接工具调用实现监督, em vez de usar `create_supervisor`O que fornece um controle mais preciso do engenho, é o que cada especialista decide ver.

### 群体 / 点对点(Carava / peer-to-peer)

- 智能体 通过共享工具 接口 直接交接──
- Não há nenhum dispositivo central.
- Mais tarde do que o supervisor, porque o número de saltos é menor.
- Mais difícil de analisar, pois não há um único ponto de controle.

Para o quadro de gestão:LangGraph 群体拓,OpenAI Agents SDK 交接(当所有智能体都可交给其他所有智能体时)

### 层级式 (hierárquico)

- 监督者管理子监督者,子监督者管理工作者。
- Em LangGraph implementado para um conjunto de gráficos, em CrewAI implementado para um conjunto de equipes.
- Pode ser expandido para um grande número de inteligentes, o custo é de transporte e complexidade.

需要它的条件:单个监督者的上下文预算不能容纳所有专家的描述──

### 辩论 (Debate)

- Não é um problema de saúde.
-  rigoramente dizer mais perto de verificação do que não de organização, mas o framework middle meetings irá classificar-se como um tópico de seleção

### O processo de determinação e de organização (autônomos equipes vs fluxos deterministas)

A tripulação irá dividir formalmente os dois tipos de implementação:

- **Flow**A definição de um evento determinante é a automação, sugerida como um ponto de produção.
- **Crew**: Basado em colaboração autônoma dos personagens

Este é um dos quatro modelos independentes, mas pode ser mapeado para um plano: Fluxo geralmente emprega um supervisor ou nível de nível; Equipamento geralmente emprega um supervisor de LLM 路由器.

### Antropic 的建议(Guia do Antropic)

O sucesso no domínio do LLM não se baseia na construção dos sistemas mais complexos, mas na construção de sistemas adequados às suas próprias necessidades.

决策顺序:

1. 单个智能体 + 工作流模式 (→ "título 12"), de aqui em diante.
2. 监督者与工作者:  24 位专家时──
3. 群体: 延迟比推理过程清晰度更重要时――
4. 层级式: apenas quando o orçamento não está disponível nos órgãos de supervisão.
5. 辩论: Precisação é mais importante que custo.

### 模式的失效点 ((onde este padrão vai mal)

- **拓扑优先思维（Topology-first thinking）。**Ainda não está claro o que os multi-inteligentes devem resolver, antes de dizermos que precisamos de mais inteligentes.
- **群体中的往返交接（Bouncing handoffs in swarm）。**A -> B -> A -> B。应使用跳数计计器。
- **虚假层级（Fake hierarchy）。**Só existem duas equipes reais, mas, por causa do nível empresarial, são estabelecidas três camadas.

```figure
orchestration-pattern
```

## 动手实现(Construir)

`code/main.py`Baseado em scripted LLM, usando o padrão de implementação de todos os quatro modos:

- `Supervisor`O que é que se passa?
- `Swarm`Por meio de um contacto direto, realização de pontos em pontos de cooperação.
- `Hierarchical`O que é que é o que é?
- `Debate`• • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •

Cada modelo de tratamento é o mesmo.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:逐模式追踪与操作数──监督者最清晰,群体最短,层级式最深,辩论最昂贵──

## 实际应用(Use It)

- **LangGraph**Para supervisores e nível de forma
- **OpenAI Agents SDK**O sistema de comunicação é um sistema de comunicação que permite a comunicação e comunicação.
- **CrewAI Flow**: para o processo de determinação na produção:
- **自定义实现（Custom）**Para debater ou precisar de controle preciso.

## 交付成果(Enviá-lo)

`outputs/skill-orchestration-picker.md`選擇一種拓并实现它── escolher uma forma de expandir e de a realizar.

## 练习(Exercícios)

1. 移除路由器,将监督者与工作者转换为群体──What will come out of the problem? What will be improved?
2. - Não, não. - Não, não.
3. Para 12 especialistas, a construção de sistemas de dois níveis não é implementada, o orçamento é falhado em que?
4. Em termos de produção, a análise das quatro modalidades de carga de trabalho. Qual dos indicadores de atraso, custo, taxa de precisão e regularização é a melhor?
5. 阅读人类构建有效智能体(Construir Agentes Eficazes)  Vai cada processo de produção ser mapeado em quatro modos  Existe um processo de mapeamento incrível?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者与工作者（Supervisor-worker） | “路由器 + 专家” | 中央 LLM 分派给专家；专家互不交流 |
| 群体（Swarm） | “点对点” | 通过共享工具直接交接，没有中央路由器 |
| 层级式（Hierarchical） | “监督者的监督者” | 为大量智能体构建嵌套子图 |
| 辩论（Debate） | “提议者 + 批评” | 并行提议者、交叉批评（第 25 课） |
| 基于工具调用的监督（Tool-call-based supervision） | “不用库的监督者” | 通过直接工具调用实现监督者，控制上下文 |
| Crew | “自主团队” | CrewAI 基于角色的协作模式 |
| Flow | “确定性工作流” | CrewAI 事件驱动的生产模式 |

## 延伸阅读(Ler mais)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): 5 modos, inteligência e fluxo de trabalho
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview):监督者、群体、层级式
- [CrewAI 文档](https://docs.crewai.com/en/introduction)- O fluxo
- [Du 等，心智社会（Society of Minds，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325):辩论模式
