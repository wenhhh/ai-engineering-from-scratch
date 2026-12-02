# Antropic 的工作流模式:简单优于复杂(Antropic's Workflow Patterns: Simple Over Complex)

> Schluntz 和 Zhang (Antropic,2024 年 12 月) distinguiu o fluxo de trabalho (Workflow,预定义路径) com o corpo inteligente (Agent,动态工具使用) 五种工作流模式覆盖大多数情况──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Não é possível que o sistema seja um sistema de trabalho de um grupo de pessoas.
- Explicar a diferença entre os corpos inteligentes e os fluxos de trabalho, bem como os respectivos custos de construção.
- Identificação de como é que o trabalho deve ser selecionado e não inteligente, bem como o contrário.
- Utilize o LLM scripturized, em base a padrões para realizar todos os cinco modos.

## 问题(O problema)

Algumas questões só precisam de uma única função de admissão, a equipe escolheu um quadro multi-inteligente.

## 概念(O conceito)

### 工作流与智能体(Flows de trabalho vs agentes)

- **工作流（Workflow）。**通過预定义代码路径编排 LLM 与工具──工程师掌握图──
- **智能体（Agent）。**LLM 动态指挥自己的工具,自自决定步骤――模型掌握图――

 Cada um tem uma situação de uso¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 增强型 LLM (Mestrado em Direito Magistrado)

五种模式的基础是:一个LLM 接入三项能力,搜索(检索)、工具(行动)、记忆(持久化)。 qualquer API 调用 pode usá-los。

### Os cinco padrões)

1. **提示词链（Prompt chaining）。**调用 1 的输出是调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入.

2. **路由（Routing）。**O programa de ensino superior é um dos principais instrumentos de ensino superior.

3. **并行化（Parallelization）。**Não é possível fazer o mesmo em um processo de seleção de resultados.

4. **编排器-执行器（Orchestrator-workers）。**编排器 LLM 动态决定运行哪些执行器,执行器也是 LLM,再综合其输出―― semelhante a um ciclo de inteligência, mas o编排器 não será um ciclo ilimitado―

5. **评估器-优化器（Evaluator-optimizer）。**Um LLM  propõe resposta, outro LLM  avaliá-lo.

### 工作流何时优于智能体 ((onde os fluxos de trabalho vencem os agentes)

- **可预测任务（Predictable tasks）。**Se puder listar os passos, deve ser listado.
- **成本受限任务（Cost-bound tasks）。**工作流的步数有界,智能体可能失控增长──
- **合规受限任务（Compliance-bound tasks）。**O auditor quer ler diretamente o quadro, em vez de o deduzir do seu trajeto.

### 智能体何时优于工作流(Onde os agentes vencem os fluxos de trabalho)

- **开放式研究（Open-ended research）。**O próximo passo depende do que o passo anterior retorna.
- **长度可变任务（Variable-length tasks）。**O trabalho pode durar de minutos a horas, número de passos desconhecido.
- **新领域（Novel domains）。**Ainda não está claro o que é o processo de trabalho.

### 配套的上下文工程(O companheiro de engenharia de contexto)

Façando AI 智能体的有效上下文工程(Effective context engineering for AI agents,Anthropic,2025)将相邻学科形式化:200k 窗口是预算,不是容器──需要决定放进什么、何时压缩、何时允许上下文增长──阶段 14 的上下文压缩课详细讨论此事,即本课程重新编号前阶段 14 的第 06 课程──

```figure
workflow-chain
```

## 动手实现(Construir)

`code/main.py`Utilização `ScriptedLLM`实现全部五种工作流模式:

- `prompt_chain(input, steps)`A ordem de execução.
- `route(input, classifier, handlers)`:分类 + 分派。
- `parallel_vote(prompt, n, aggregator)`:运行 N 次并聚聚¬¬¬¬¬¬¬¬¬¬¬
- `orchestrator_workers(task, workers)`:编排器选择执行器。
- `evaluator_optimizer(task, proposer, evaluator, max_iter)`O ciclo até o passar.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Cada modelo imprime sua própria trajetória. Cada modelo tem cerca de 10 a 15 páginas de código, enquanto o custo do quadro é de milhares de páginas.

## 实际应用(Use It)

- A maioria das tarefas usa diretamente a API 调用。
- 只有模式确实需要持久状态(LangGraph) 、参与者模型并发(AutoGen v0.4)
- Espero repetir usar o quadro executivo do código Claude (Harness) e não reconstruir automaticamente, escolher o SDK do agente Claude (Claude).

## 交付成果(Enviá-lo)

`outputs/skill-workflow-picker.md`De acordo com a descrição de tarefas, escolha de um modelo adequado, incluindo base de decisão, bem como caminho para a reconstrução de um corpo inteligente quando o fluxo de trabalho é insuficiente.

## 练习(Exercícios)

1. 实现带信度值的路由──低于值 -> 升级给人工──一线支持场景中的值应设在哪里?
2. Por`parallel_vote`Como é que se reúne quando uma chamada é feita?
3. - Não .`evaluator_optimizer`改为多臂老虎机(Bandit):跨代保留前 2 输出, evitar que os bons resultados do último período sejam cobertos pelos maus resultados do último período.
4. 组合提示词链与路由:路由器从三条链中选择一条──与单个大提示词方案比较词元成本──
5.  escolher uma função de produção, desenhar um plano de trabalho e fazer um cálculo.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作流（Workflow） | “预定义流程” | 工程师掌控的 LLM 与工具调用图 |
| 智能体（Agent） | “自主 AI” | 模型掌控图，动态指挥工具 |
| 增强型 LLM（Augmented LLM） | “带工具的 LLM” | LLM + 搜索 + 工具 + 记忆，是基本单元 |
| 提示词链（Prompt chaining） | “顺序调用” | 调用 N 的输出是调用 N+1 的输入 |
| 路由（Routing） | “分类器分派” | 选择由哪条链或哪个模型处理输入 |
| 并行化（Parallelization） | “扇出” | N 次并发调用，通过分块或投票聚合 |
| 编排器-执行器（Orchestrator-workers） | “分派智能体” | 编排器 LLM 动态选择专门 LLM |
| 评估器-优化器（Evaluator-optimizer） | “提议者 + 裁判” | 迭代直到评估器通过，是 Self-Refine 的推广 |

## 延伸阅读(Ler mais)

- [Anthropic，构建有效智能体（Building Effective Agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): 5 tipos de trabalho
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)O que é que é isso?
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)O que é que se deve fazer?
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)Modelo de organização de produtos:
