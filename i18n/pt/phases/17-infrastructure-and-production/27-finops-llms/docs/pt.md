# FinOps de LLM: unidade económica e atribuição de vários inquilinos)

> 传统 FinOps 无法直接处理 LLM 支出――成本来自词元交易,而不是资源运行时间――标签也无法直接映射,因为 API 调用是交易,不是资产――提示词设计、上下文窗口、输出长度等工程决策同时也是财务决策――2026 实践要求从第一天就埋点三个归因维度:按用户`user_id`) para a fixação e a compra de lugares;`task_id`+ `route`) para custos e prioridades funcionais dos produtos;`tenant_id`O sistema de distribuição de produtos multi-arrendamento é composto por: por fluxo de arrendamento limitado, valor para 23 vezes o valor máximo esperado, retorno claro para 429 e retiro após; gastos diários limitados a 1,53 vezes o limite de contrato, limite de envio e recepção de informações; gastos z-score >4 output de emergência, interrupção automática de chamadas de pessoal.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带紧急停止开关的简化成本归因模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 14（缓存）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar tradicionais EQFs Tags e cargos por que não podem tratar diretamente os gastos de LLM, e salientar três novas dimensões:
- 列出提示词、工具、记忆、响应四个词元层,解释单一费用桶为何会掩盖成本──
- Por DooRente Productos Design Categoria:Reixo → Despesas Reixo → Emergência Stop
- 选择每次已解决查询或每件产品成本作为单位指标,而不是每百万词元美元数――

## 问题(O problema)

O meu livro mostra 40 mil dólares, mas não sabes:
- Que aluguer gastou esse dinheiro?
- 哪一产品功能驱动支出──
- Existe ou não utilização abusiva por utilizadores individuais?
- O seu principal fator é a expansão, a utilização de ferramentas ou a expansão da memória.

                                                                                                                                                                                                                                                              

## 概念(O conceito)

### 三个归因维度 (três dimensões de atribuição)

**按用户（per-user）**, usar `user_id`A Comissão Europeia (UE) do Turismo e da Saúde (UESA) defendeu que a utilização de esta tecnologia é uma das principais prioridades do mercado.

**按任务（per-task）**, usar `task_id`+ `route`O que é o produto funcional que gasta muito dinheiro?

**按租户（per-tenant）**, usar `tenant_id`O valor da taxa de juro é o valor da taxa de juro.

Desde o primeiro dia, estamos a falar de um ponto de encontro.

### Quatro camadas simbólicas)

| 层 | 示例 | 典型总量占比 |
|-------|---------|---------------------|
| 提示词（Prompt） | 系统与用户输入 | 40–60% |
| 工具（Tool） | 回传给模型的工具调用结果 | 20–40%，智能体工作负载 |
| 记忆（Memory） | 先前对话或检索文档 | 10–30% |
| 响应（Response） | 模型输出 | 10–30% |

Colocar as quatro camadas no mesmo barril de custos, permitirá que a optimização não tenha base.

### 分级约束(Escada de execução)

1. **按租户限流（rate limit）**O valor de pré-espectro é de 2 3 倍──返回带 `Retry-After`O aluguer vai ser limitado, mas não receberá contas inesperadas.

2. **按租户每日支出上限（daily spend cap）**O contrato é de 1,5 3 倍──触发后收紧限流,并通知客户成功团队──

3. **紧急停止开关（kill switch）**O que é o "comércio de serviços" de um país?

### 归因模式(patrões de atribuição)

- **打标签后聚合（tag-and-aggregate）**O que é que você quer dizer?
- **遥测关联器（telemetry joiner）**A taxa de precisão mais alta, os equipes maduras adotam este método.
- **抽样与外推（sampling + extrapolation）**O custo de gastos é baixo, mas vai perder o longo prazo.
- **基于模型的分摊（model-based allocation）**A partir de um estudo de dados históricos, o estudo foi concluído que a utilização de dados históricos não identificados é uma das principais causas do aumento da taxa de custos.
- **事件溯源（event-sourced）**O custo é o resultado de um processo de transformação.
- **实时流处理（real-time streaming）**O painel está em segundo grau.

### 单位指标是每项成果成本(Costo por X é a métrica unitaria)

Cada milhão de palavras em dólares é o número de fornecedores.

- Cada um dos custos do trabalho de cliente foi resolvido.
- Cada artigo gerado custo.
- O custo de cada tarefa inteligente bem sucedida.
- Cada usuário vai conversar por minuto.

O custo está ligado ao resultado do produto, caso contrário, a optimização não tem nenhum ponto.

### 成本归因链路结构(forma de rastreamento de atribuição de custos)

```
trace_id: abc123
  user_id: u_42
  tenant_id: t_7
  task_id: task_classify_doc
  route: model_haiku
  layers:
    prompt_tokens: 1800
    tool_tokens: 600
    memory_tokens: 400
    response_tokens: 150
  cost_usd: 0.0135
  cached_input: true
  batch: false
```

Cada vez que o usuário é enviado, este registro é depositado no data lake, de acordo com cada dimensão de aglomeração.

### 叠加节省的技术组合(A pilha de poupança composta)

组合为缓存 + 批处理 + 路由 + 网关──四者都使用时:
- L2 缓存 (阶段 17 · 14): custo de entrada
- 批处理 (阶段 17 · 15): 5折。
- 路由到低成本模型 (Restaurante 17 · 16): custo reduzido em 60%
- 网关效率(阶段 17 · 19):冗余与重试──

O melhor resultado de superposição pode ser alcançado em cerca de 510% do custo do simples base de cálculo.

### 应记住的数字 (números que você deve lembrar)

- 归因维度: usuário, tarefa, renda.
- Quatro palavras: "Propósito", "instrumental", "memória", "resposta".
- 紧急停止开关: gastos z-score >4
- Indicador unitário: por cada vez que o custo da consulta foi resolvido, não por cada milhão de palavras em dólares.
- 叠加优化:可能降至基准约510%──

```figure
i4-spend-ladder
```

## 动手使用(Use It)

`code/main.py`模拟带三级约束的多租户 LLM 服务, inject into an abuse rental, demonstrar stop urgent 开关触发──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-finops-plan.md` É baseado no produto e na dimensão, design e classificação.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Emergency Stop Opening                                                                                                                                                                                                                                                            
2. Design per rent­hour  Per task  Cost instrument­scheme                                                                                                                                                                                                                                                      
3. O maior número de aluguéis é negativo.
4. 計算客服产品每张已解决工单的成本: per工单 3M词元, por dia cerca de 800 张工单, todas as entradas são de acordo com GPT-5 缓存费率 $0.125/M(
5. 论证事后补标签 É possível que o documento seja válido, quando é que pode ser aceito?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 按用户归因（Per-user attribution） | “用户级成本” | 每次调用都标记 `user_id` |
| 按任务归因（Per-task attribution） | “功能成本” | `task_id` + `route` 标识产品功能 |
| 按租户归因（Per-tenant attribution） | “客户成本” | `tenant_id`，用于单位经济性 |
| 四个词元层（Four token layers） | “成本层” | 提示词 + 工具 + 记忆 + 响应 |
| 限流（Rate limit） | “429 防护” | 网关执行的租户级上限 |
| 每日支出上限（Daily spend cap） | “每日额度” | 带告警的租户预算 |
| 紧急停止开关（Kill switch） | “自动暂停” | 支出 z-score >4 触发自动停用 |
| 每次解决成本（Cost per resolved） | “产品单位指标” | 成本关联产品结果，而非词元 |
| 遥测关联器（Telemetry joiner） | “链路到账单” | 准确率最高的归因模式 |
| 叠加优化（Stacked optimization） | “缓存、批处理、路由、网关” | 叠加节省至基准的约 5–10% |

## 延伸阅读(Ler mais)

- [FinOps Foundation：AI 的 FinOps 概览](https://www.finops.org/wg/finops-for-ai-overview/)
- [FinOps School：2026 年单位成本指南](https://finopsschool.com/blog/cost-per-unit/)
- [Digital Applied：2026 年 LLM 智能体成本归因](https://www.digitalapplied.com/blog/llm-agent-cost-attribution-guide-production-2026)
- [PointFive：Azure OpenAI 中的托管 LLM](https://www.pointfive.co/blog/finops-for-ai-economics-of-managed-llms-in-azure-open-ai)
