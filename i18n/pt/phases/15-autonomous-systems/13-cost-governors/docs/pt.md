# 动作预算、代上限与成本控制器(Bujets de acção, limites de iteração e governadores de custos)

> O sistema de gestão de dados é um sistema de gestão de dados e de dados.$1,200 跳至 $4.800── isto não é um erro de fixação, mas sim um sistema inteligente que encontra um novo ciclo e continua gastando dinheiro── Microsoft Agent Governance Toolkit (WEB`max_tokens`、 cada tarefa palavra元与美元预算、每日/每月上限、代上限、分层模型路由、提示词缓存、上下文窗口化、昂贵动作上的 HITL 检查点、超预算紧急停止。Antropic Claude Code Agent SDK 以不同名称提供同类机制──金融速率限制,金融速度限制,例如 10 分钟超过 >$50 即切断访问,比月度上更快捕获循环──

**Type:** Learn
**Languages:** Python（标准库，分层成本控制器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 12（持久执行，Durable execution）
**Time:** ~60 分钟

## 问题(O problema)

O mau resultado do sistema inteligente é um mau retorno, o mau ciclo do sistema inteligente é um mau contato. O sistema de negócios é chamado de "penseiro de dinheiro" (Denial of Wallet).

A solução não é definir um valor numérico, mas definir limites de várias camadas em diferentes escalas e graus de tempo: cada pedido, cada tarefa, cada hora, todos os dias, todos os meses.

É um curso de engenharia: matemática simples, equipe fracassada em execução.

## 概念(O conceito)

### 成本控制器(A pilha de governador de custos)

1. **每请求 `max_tokens`。**简单直接, evitar que a utilização única produzir um aumento infinito.
2. **每任务词元预算。**整次运行不超过 N 词元,到上限硬停止──
3. **每任务美元预算。**Com o mesmo orçamento, mas com a moeda.`max_budget_usd`- Não.
4. **每工具调用上限。**Último N vezes `WebFetch`Não é o caso.`shell_exec`E assim...
5. **迭代上限（`max_turns`）。**限制智能体循环总代数, prevenir o ciclo de pensamento ilimitado.
6. **每分钟 / 每小时 / 每日 / 每月上限。**滚动窗口, em diferentes medidas de tempo capturar e escapar.
7. **财务速率限制。**Por exemplo, 10 minutos de gasto superior a $50, interrupção de visita, limite de satélite de um mês antes de capturar o ciclo de queimação de dinheiro.
8. **分层模型路由（Tiered model routing）。**默认小模型, apenas em classificadores que percebem que as tarefas necessitam de um grande modelo de upgrade.
9. **提示词缓存（Prompt caching）。**系统提示词和稳定上下文存存于服务商缓存,重发词元成本接近零──
10. **上下文窗口化（Context windowing）。**通过压缩/摘要将活跃上下文保持在值下, directamente reduzir o custo do termo:
11. **昂贵动作上的 HITL 检查点。**已知昂贵动作前,如长工具调用、大下载、高价模型升级, requiring人类点击确认──
12. **预算超限紧急停止。**任一上限触发,会话停止;记录上限,并要求独立重新启动路径──

### Por que precisa de um limite?

单一月度上限只能在钱包耗尽后捕获失控智能体;单请求上限不能捕获会话级问题―― diferentes modelos de falta de eficiência exigem diferentes medidas de tempo:

- **失控循环**(困在 5 秒重试中): Por taxa de limitação de captura
- **缓慢泄漏**(per-task工作量约为预期 ~2x): de capture per-day 
- **有问题的发布**(nova versão utiliza 5x 词元): 由每周 / 每月上限捕获──
- **合理激增**(Real necessidades e não erros):

### 运行框架预算接口(Uma superfície de orçamento de aproveitamento)

Claude Code Agent SDK Public Open Documentation fornece:

- `max_turns`- Não.
- `max_budget_usd`O que é isso?
- `allowed_tools`- Não .`disallowed_tools`O artigo 1.o do Tratado de Roma é publicado em
- 工具使用前的子, para a auto-definição de custos de cálculo.

Estes limites devem ser definidos em termos de utilização.`max_budget_usd`de `autoMode`O sistema de gestão de custos é um sistema de gestão de custos que é gerado por um sistema de gestão de custos.

### 欧盟 AI 法案与 OWASP Agente Top 10

O programa de gestão de agentes da Microsoft  abrangendo o OWASP Agentic Top 10 和 EU AI 法案第 14 条

### 已观察到的  já observado$1,200 → $4.800 casos observados$1,200 → $4.800 casos)

O caso real no arquivo da Microsoft: após o aumento de ferramentas de e-commerce, o custo mensal aumentou quatro vezes o original. O instrumento permite que ele esteja em um estado de pedido de pedido por sessão.

```figure
cost-governor-stack
```

## 实际应用(Use It)

`code/main.py`模拟有无分层成本控制器的运行――智能体几轮后漂移到轮询循环;分层在速度窗口内捕获它,而单一级上限只需要几天后触发――

## 交付成果(Enviá-lo)

`outputs/skill-agent-budget-audit.md`审计拟议部署的成本控制器, marcado por falta de nível

## 练习(Exercícios)

1. 运行 `code/main.py` Confirmar a velocidade de rotação no caminho de restrição de velocidade antes de a geração de limites de incêndio, de restrição de velocidade de reaparecimento, de medida de quantidade de custos de captura antes de a geração de limites de custos 

2. Por exemplo, a tecnologia de comunicação é uma ferramenta de comunicação que é usada para criar um sistema de comunicação.

3. 阅读Microsoft Agent Governance Toolkit 文档, list out each type of upper limit, mapping to uncontrolled loop、 slow leakage、有问题发布、激增之一──

4. Para uma tarefa real, durante a noite, não há valor para a execução de uma estimativa de custos, por exemplo, a classificação e o tratamento inicial de 50 problemas no armazém.`max_budget_usd`设为点估计的2x,并解释为什么采用2x──

5. Claude Code `max_budget_usd`按会话累计成本触发──design Exterior Recharge Rate Limit: What's the charge? Como reiniciar?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 钱包拒绝服务（Denial of Wallet） | “失控账单” | 智能体循环产生花费，没有上限阻止 |
| max_tokens | “每请求上限” | 单次补全大小上限 |
| max_turns | “迭代上限” | 会话内智能体循环迭代上限 |
| max_budget_usd | “美元紧急停止开关” | 会话成本上限，超限中止 |
| 速率限制（Velocity limit） | “速率上限” | 短窗口花费限制，例如 $50 / 10 分钟 |
| 分层路由（Tiered routing） | “小模型优先” | 默认廉价模型，仅分类器认为需要时升级 |
| 提示词缓存（Prompt caching） | “缓存系统提示词” | 服务商缓存使重发词元成本接近零 |
| HITL 检查点（HITL checkpoint） | “人工批准门禁” | 昂贵动作前需人类点击 |

## 延伸阅读(Ler mais)

- [Anthropic Claude Code Agent SDK：智能体循环与预算](https://code.claude.com/docs/en/agent-sdk/agent-loop)- Não .`max_turns`- Não.`max_budget_usd`、 ferramentas permitindo a lista
- [Microsoft Agent Framework：人在回路与治理](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)O custo de controlo de máquinas de controlo
- [Anthropic：Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)O serviço comercial é controlado pelos custos.
- [Anthropic：提示词缓存（Claude API 文档）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)O mecanismo de armazenamento
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)A partir de agora, o sistema de gestão de dados é mais fácil de usar.
