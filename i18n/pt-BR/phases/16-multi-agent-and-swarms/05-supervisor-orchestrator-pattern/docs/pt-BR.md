# 监督者 / 编排者-工作者模式(Supervisor / Orquestra-Trabalhador Padrão)

> Um grupo de liderança intelectual responsável pelo planejamento e comissão, especialistas em funções especiais executam o relatório. Este é o modelo que se segue para a pesquisa antropológica. Este é o modelo que se segue para cada um dos seus filhos. Este é um estudo interno que avalia o número de supervisores construídos em termos de construção e desenvolvimento em 2026.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problema)

A investigação é uma tarefa típica do fracasso do sistema de sistemas inteligentes únicos. Você pergunta: que mudança aconteceu entre 2023 e 2026?

监督者模式解决这个点:领队智能体规划搜索,把每个子问题委派给工作者,最后综合结果―― cada trabalhador obtiverá sua própria janela de 200k 词元 para um problema restrito――领队从不看原始论文,只看工作者摘要――

O relatório de pesquisa de nível de produção antropópica  sistemas, em avaliação interna de pesquisas, aumentou 90,2% em relação a um único Opus 4 .

## 概念(Concept)

### 模式(O padrão)

```
                 ┌──────────────┐
                 │   主智能体   │  规划、分解、
                 │  (Opus 4)    │  综合
                 └──┬────┬───┬──┘
                    │    │   │
            ┌───────┘    │   └───────┐
            ▼            ▼           ▼
      ┌─────────┐  ┌─────────┐  ┌─────────┐
      │ 工作者1 │  │ 工作者2 │  │ 工作者3 │
      │(Sonnet) │  │(Sonnet) │  │(Sonnet) │
      └─────────┘  └─────────┘  └─────────┘
         全新         全新         全新
         上下文       上下文       上下文
```

领队从不读原始材料──直到领队综合时,工作者也看不到彼此工作──每条箭头都是携带有限范围的交交付物品的交接(Handoff)──

### Por que é que ganha?

Três mecanismos:

1. **每个子智能体拥有全新上下文（Fresh context）。**A investigação FIPA-ACL 传承 工作者不携带领队规划时消耗的40k 词元,而是为一个问题获得200k 窗口──
2. **通过提示词专门化。**领队提示词是分解与综合,不是研究──每个工作者提示词范围狭窄:找出 X 的变化──聚焦提示词产生聚焦输出──
3. **并行性（Parallelism）。**工作者并发运行──墙钟时间(muralho tempo) 大致为 `max(worker_times) + plan + synthesis`, e não `sum(worker_times)`- Não.

### 工程经验(Classes de Engenharia,Antropic 2025)

Antropic 文章 listed several until 2026 years still applicable production experiences:

- **按查询复杂度调整投入（Scale effort）。**简单查询:一个智能体,3-10次工具调用──复杂查询:10 个以上智能体──必须由领队估计而不是调用者──
- **先广后窄。**Antes de se desintegrar em problemas generalizados, se a resposta precisar de se aprofundar, para cada problema criar mais trabalhadores.
- **彩虹部署（Rainbow deployments）。**智能体长时间运行且有状态, tradicional蓝绿部署不适用──Antropic 使用彩虹部署: Old version gradualmente completar o trabalho de armazenamento, ao mesmo tempo que gradualmente introduzir novas versões──
- **词元使用量占主导。**O número de unidades de energia é de 15 vezes maior do que o número de unidades de energia.

### 图原生的转向 (A virada gráfica-nativa)

LangGraph inicialmente fornecido `langgraph-supervisor`库及 funções auxiliares de alto nível `create_supervisor`∼2025 anos, LangChain 改为推直接通过工具调用实现监督者模式,因为工具调用能更好地控制*监督者看什么*,即上下文工程(Context engineering) ∼库仍然可用,但文档现在推工具调用形式──

### 故障模式 (Os modos de falha)

- **领队为计划产生幻觉。**Se os problemas gerados pela equipe não se resolvem, os trabalhadores fazem uma pesquisa precisa em relação a objetivos errados.
- **工作者过度探索。** não há limites definidos, os trabalhadores vão desviarem-se da distribuição, contaminação,
- **综合冲突（Synthesis conflicts）。**两个工作者回归矛盾事实──领队必须重新询问(增加一轮),或明确指出分歧──静默选择一方是最糟糕的失败:用户根本不知道曾有分歧──

### 何时不适合监督者 ((quando o supervisor está errado)

- **串行任务。**Se o segundo passo realmente precisar do primeiro passo, não trazerá benefícios.
- **简单查询。**单智能体处理更快、更便宜──创建工作者前,让领队先检查投入规模──
- **严格确定性。**监督者采用 LLM 选择式委派派──审计/重放比适应性更重要时,静态图更合适──

```figure
supervisor-hierarchy
```

## 动手实现(Construir)

`code/main.py`Utilização `threading`实现管理三并行工作者的监督者──领队把查询拆成子问题,工作者分别并发处理,再由领队综合──不使用真实LLM,工作者以脚本模拟获取资料并生成摘要──

关键结构:

- `Lead.plan(query)`Vou dividir a consulta em três questões.
- `Worker.run(sub_q)`返回模拟摘要(生产中可替换为任意工具使用智能体) ⋅
- `Lead.run(query)`Em linha, iniciando um trabalho, aguardando o fim do processo, reintegrando o resultado.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果── você pode ver o resultado do tempo de trabalho: três horas de trabalho de 0,3 segundos, aproximadamente, completados em 0,35 segundos, em vez de 0,9 segundos──

## 实际应用(Use It)

`outputs/skill-supervisor-designer.md`接收用户查询,生成监督者模式设计:领队系统提示词、工作者角色、子问题分解规则、综合模板──construir um novo estudo tipo sistema inteligente antes de usá-lo──

## 交付成果(Enviá-lo)

部署监督者模式前的检查清单:

- **模型搭配（Model pairing）。**领队使用推理级模型(Opus 级、`o3`级), trabalhadores usam modelos mais rápidos, mais baratos,`o4-mini`)。
- **工作者超时。**超過運行時間中位數 2 倍工作者會被终止; 領隊縮小范围重建,或缺少它也繼續──
- **每个工作者的词元上限。**硬限制 (por exemplo, 10 vezes do que o cálculo do montante total)
- **可观测性（Observability）。** tracking team plan 、 cada trabalhador ferramenta de调用和综合过程, é a base do facto de depois de调试.
- **彩虹发布（Rainbow rollout）。**长时间运行的有状态智能体需要逐渐版本切换,而不是热替换──

## 练习(Exercícios)

1. 运行 `code/main.py`, reorganizar a equipe de liderança para criar 5 trabalhadores em vez de 3 trabalhadores, observar o tempo de observação.
2. 实现工作者超时:终止超过0.5秒工作者,让领队综合剩余结果――needs how kind of observability to know a particular worker is terminated?
3. Para aumentar a análise de conflitos em equipe: Se dois trabalhadores retornam à resposta de contradição, a equipe de liderança aponta para uma divisão, não para uma seleção.
4. 阅读人类研究 系统工程文章,列出这个简化演示要投入生产需要采用的三项实践──
5. Compare LangGraph com a versão anterior `create_supervisor`O que é que o supervisor vê? Por que o Antropic 明确 apenas se dirige a um passo integral, e não ao trabalho original?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者（Supervisor） | “领队智能体” | 负责规划、委派和综合的编排智能体，不亲自执行工作。 |
| 工作者（Worker） | “子智能体” | 由监督者调用、范围狭窄并拥有独立上下文窗口的聚焦智能体。 |
| 编排者-工作者（Orchestrator-worker） | “监督者模式” | 同一事物的不同名称，2026 年文献中两者都有使用。 |
| 全新上下文（Fresh context） | “干净窗口” | 工作者上下文从自身系统提示词和分配的问题开始，不含领队历史。 |
| 彩虹部署（Rainbow deployment） | “渐进发布” | 长时间运行的有状态智能体需要按版本排空存量再替换，而非蓝绿部署。 |
| 词元主导（Token dominance） | “上下文是变量” | 据 Anthropic，研究评估 80% 的方差来自总词元用量，而非模型选择。 |
| 调整投入（Scale effort） | “智能体数量匹配复杂度” | 领队估计查询难度，据此创建 1 个或 10 个以上工作者。 |
| 综合冲突（Synthesis conflict） | “工作者意见不一” | 两个工作者返回矛盾事实；领队必须呈现分歧，而非静默选一方。 |

## 延伸阅读(Ler mais)

- [Anthropic 工程：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): supervisor模式的生产参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents):现推工具调用式监督者
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor): antiga biblioteca de auxiliares, ainda em uso em produção em 2026
- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): baseado em contacto
