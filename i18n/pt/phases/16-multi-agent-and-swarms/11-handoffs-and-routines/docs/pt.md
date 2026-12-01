# 交接与例程:无状态编排(Handoffs and Routines  Orquestração sem Estado)

> OpenAI Swarm(2024 年 10 月) 将多智能体编排提炼为两种原语:**例程（Routine）**, é como sistema de instruções de instruções + 工具;**交接（Handoff）**, é retornar a outro agente de ferramentas. Não há estado máquina ou branche de áreas específicas de linguagem.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problema)

Cada framework multi-inteligente exige aprender seu DSL:LangGraph 节点和边、CrewAI 团队和任务、AutoGen GroupChat 和管理者──DSL é um verdadeiro abstracto, mas fazer as coisas parecerem mais pesadas do que as necessidades reais──

Swarm contraste com o seu caminho, usando o modelo já existente ferramentas de manipulação habilidade.

## 概念(Concept)

### 两种原语(Dois primitivos)

**例程（Routine）。** define o papel do corpo inteligente e o sistema de instruções de ferramentas disponíveis, visualizadas como um conjunto de instruções de alcance limitado:  você é o corpo inteligente distribuído; se o usuário perguntar o reembolso, entregue o reembolso do corpo inteligente

**交接（Handoff）。**智能体可调用、返回新代理对象的工具──Swarm 运行时检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测

É tudo abstracto.

```
def transfer_to_refunds():
    return refund_agent  # Swarm sees Agent return → switch active agent

triage_agent = Agent(
    name="triage",
    instructions="Route the user to the right specialist.",
    functions=[transfer_to_refunds, transfer_to_sales, transfer_to_support],
)
```

O sistema de instruções para o usuário é o sistema de instruções para o usuário.

### Por que é viral?

- **小型 API。**Só preciso de aprender dois conceitos.
- **复用模型已有能力。**A utilização de ferramentas de diferentes serviços já alcançou o nível de produção.
- **没有状态机负担。**Não é preciso descrever o quadro;

### 无状态权衡 (O comércio sem Estado)

Swarm 明确在运行间无状态──框架运行中保存消息历史,但不持久化任何内容──记忆、连续性、长任务都由调用者负责──

O desenvolvimento de um sistema de gestão de dados e de dados é um dos principais desafios do desenvolvimento de um sistema de gestão de dados e de dados.

### Swarm/交接何时适合 ((quando Swarm/handoffs se encaixam)

- **分流模式（Triage patterns）。**Uma linha inteligente dá o usuário o caminho para um profissional inteligente.
- **基于技能的交接。** tarefas necessitam de código em relação ao editor, necessitam de investigação em relação ao pesquisador.
- **短而有界的对话。**客服、常见问题到工单、简单工作流──

### Esparra de problemas (quando esparra de lutas)

- **有共享记忆的长会话。**交接将对话状态重设为新智能体提示词加历史── não há memória de gestão do usuário, não há estado permanente de trans-智能体──
- **并行执行。**交接每次只换一个活动智能体――并行需要调用者编排多次 Swarm 运行――
- **审计与重放。**无状态运行难以精确重放;LLM 交接选择不确定性──

### OpenAI Agents SDK(2025 年 3 月 / Março 2025)

O aumento do número de produtores:

- **会话状态（Session state）。**跨运行持久对话线程──
- **防护机制（Guardrails）。**输入输出验证子──
- **追踪（Tracing）。**记录每次工具调用和交接──
- **交接过滤器（Handoff filters）。**Controle o contacto com os outros.

O uso de linguagem original foi preservado, aumentando a capacidade de produção.

### Swarm vs. GroupChat)

两者都用 LLM 驱动路由, mas**谁选下一位**Não é igual:

- GrupoChat: externa seleccionador (FUNÇÃO ou LLM) seleccionar o seu primeiro falante (??).
- Swarm: 当前智能体通过交接工具选择继任者──

O grupo é o que decide o próximo passo, o grupo é o que decide o gerente.`GroupChatManager`- Não.

```figure
sw-handoff-routing
```

## 动手实现(Construir)

`code/main.py`Desde zero realizando Swarm:Agente dados tipos 交接机械 工具返回 Agent) 检测智能体切换的运行循环──

演示:分流智能体路由给退款、销售或支持专职智能体── cada um tem ferramentas, circulação ciclo de impressão em cada contacto──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-handoff-designer.md`Para determinar a tarefa de design de ligações: quais são os órgãos inteligentes, quais são os ligações que cada um pode utilizar, quais são os transferidos, quais são os seguintes:

## 交付成果(Enviá-lo)

检查清单:

- **交接日志。**Cada contacto contém informações sobre o seu destino, o seu destino, o seu destino, o seu destino, o seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, seu destino, etc.
- **上下文转移规则。**Decide transferir a história inteira, ou resumo.
- **交接防护机制。**Para diferentes ferramentas de competências de competência, o acesso a um sistema de informação deve ser confirmado, caso contrário, o acesso a um sistema de competências de competência deve ser forçado.
- **循环检测。**Os dois corpos inteligentes se conectam de forma habitual; com simples teste de teste de K.
- **兜底智能体。**目標不存在時, 回归安全默认智能体──

## 练习(Exercícios)

1. 运行 `code/main.py`, distribuir para o retorno do corpo inteligente, confirmar a segunda rodada de atividade do corpo inteligente é o retorno do corpo inteligente.
2. 增加循环检测规则:同两智能体连续交接 3 times就强制退出,设计底行为──
3. 阅读 OpenAI Agents SDK 交接过器文档──实现交接时摘要:移交方先把上下文压缩为要点摘要,再让接收方接管──
4. Comparar Swarm 交接与 GroupChatManager 选择器── quais são os modelos que fazem a entrada de sugestões mais grave, por quê?
5. 阅读 Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents），指出OpenAI Agents SDK  modificar ou reter um item definido Swarm  design decision──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 例程（Routine） | “智能体提示词” | 系统提示词 + 工具列表，定义角色和可用交接。 |
| 交接（Handoff） | “转给另一个智能体” | 活动智能体可调用、返回新 Agent 的工具，运行时切换活动智能体。 |
| 无状态（Stateless） | “运行间没有记忆” | Swarm 不持久化任何内容，记忆由调用者负责。 |
| 活动智能体（Active agent） | “现在谁在说” | 当前持有对话的智能体，交接改变它。 |
| 上下文转移（Context transfer） | “交接带走什么” | 接收智能体可见历史的策略：完整、最近 N 条或摘要。 |
| 交接循环（Handoff loop） | “智能体来回推” | 两个智能体不断交回彼此的故障模式。 |
| OpenAI Agents SDK | “生产级 Swarm” | 2025 年 3 月继任者，在交接原语之上增加会话、防护、追踪。 |
| 交接过滤器（Handoff filter） | “转移关卡” | SDK 在交接边界检查和修改上下文的功能。 |

## 延伸阅读(Ler mais)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): Referência Exposição
- [OpenAI Swarm 仓库（repo）](https://github.com/openai/swarm)O que é o "conhecimento"
- [OpenAI Agents SDK 文档（docs）](https://openai.github.io/openai-agents-python/): fornecer conversa e acompanhamento de reencarnados de produção
- [Anthropic Claude 交接说明（handoff-in-Claude notes）](https://docs.anthropic.com/en/docs/claude-code)Claude Code 子智能体 como passar `Task`Usar um modo similar de comunicação
