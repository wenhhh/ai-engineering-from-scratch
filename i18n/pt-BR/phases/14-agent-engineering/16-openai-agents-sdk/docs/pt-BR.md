# OpenAI Agents SDK:交接、护与追踪(Handoffs, Guardrails, Tracing)

> O OpenAI Agents SDK é baseado em Resposta API de leve quantidade de multi-inteligentes framework. Ele contém cinco componentes básicos: inteligentes (Agent) 交接 (Handoff) 护 (Guardrail) 会话 (Session) 追踪 (Tracking) 交接 (Special) 交接) `transfer_to_<agent>`O sistema de controle de dados é um sistema de controle de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 06（工具使用）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 列出 OpenAI Agents SDK's五种基本构件──
- 解释交接:为何将它建模为工具、模型看的名称形式,以及上下文如何转移──
- 区分输入护、输出护和工具护; explicar `run_in_parallel`Com o modo de bloqueio.
- Utilize standard library implement contained 交接、护和跨度 (Spanish) 式追踪的运行时.

## 问题(O problema)

Os inteligentes que não conseguem definir claramente o trabalho, eventualmente colocam todo o conteúdo em um único argumento. Os inteligentes que não têm cuidado podem divulgar informações pessoais.

## 概念(O conceito)

### 五种基本构件 (Cinco primitivos)

1. **智能体（Agent）。**Ótima linguagem (Linguagem) + Instrumento + Instrumento + 交接──
2. **交接（Handoff）。**Enviar uma tarefa a outro corpo inteligente.`transfer_to_<agent_name>`De ferramentas.
3. **护栏（Guardrail）。**校验输入 (只能使用) 输出 (只能使用) 输出 (只能使用) 校验输入 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出) 输出 (只能使用) 输出 (只能使用) 输出) 输出 (只能使用) 输出) 输出 (只能使用) 输出)
4. **会话（Session）。**Automatórias de diálogo e de diálogo.
5. **追踪（Tracing）。**Para o LLM, gerar, utilizar, comunicar e cuidar de um processo de transmissão.

### 作为工具的交接 (Como ferramentas)

模型会在工具列表中看 `transfer_to_billing_agent`❖调用它会通知运行时执行以下操作:

1. 复制对话上下文 或通过在测试阶段的 `nest_handoff_history`A partir de agora, a sua estrutura é de um tamanho muito alto.
2. Utilize instruções para iniciar o objetivo do corpo inteligente.
3. Por objectivo inteligente continua a sua operação.

Esta é a implementação do modelo de supervisor (§ 13 课 /§ 28 课)

### 护(Gardrails)

Três tipos:

- **输入护栏（Input guardrails）。**作用于第一智能体的输入──在任何LLM调用之前拒绝不安全或超越范围的请求──
- **输出护栏（Output guardrails）。**作用在最后一个智能体的输出――捕获 PII 泄露、策略违规和格式错误的响应──
- **工具护栏（Tool guardrails）。**Para cada ferramenta de função, executar o processo de verificação de parametros e de controle de competências.

运行模式:

- **并行（Parallel）**(默认) 护 LLM 与主 LLM 同时运行,尾延迟更低.
- **阻塞（Blocking）**(`run_in_parallel=False`O primeiro é o "L.L.M".

触发拦截时会抛出 `InputGuardrailTripwireTriggered`- Não .`OutputGuardrailTripwireTriggered`- Não.

### 追踪(Tracking)

默认开启──每次 LLM 生成、工具调用、交接和护执行都发发出一个跨度──设置`OPENAI_AGENTS_DISABLE_TRACING=1`- Não.`add_trace_processor(processor)`Vai atravessar simultaneamente o seu próprio lado e o do OpenAI.

### 会话(Sessões)

`Session`O seu conteúdo é o de um livro de ficção.`Runner.run(agent, input, session=session)`会自动加载历史并添加新内容──

### 模式的失效点 ((onde este padrão vai mal)

- **交接漂移（Handoff drift）。**智能体 A 交给 B,B 又交回 A──应添加跳数计器──
- **护栏绕过（Guardrail bypass）。**工具护 仅对函数工具触发;内置工具(文件读取、网页获取) necessita de estratégias individuais。
- **过度追踪（Over-tracing）。**跨度可能包含敏感内容──应结合 OTel GenAI 内容采集规则 (第 23 课),将内容存存到外部,通过 ID 引用──

```figure
ae-agent-handoff
```

## 动手实现(Construir)

`code/main.py`O uso de padrões de biblioteca realizou a forma básica do SDK:

- `Agent`- Não.`FunctionTool`- Não.`Handoff`(具有转移语义的函数工具)
- incluindo os instrumentos de entrada, saída e manutenção, de ligação e de contabilidade de salto`Runner`- Não.
- Utilizado para mostrar um simples transmissor de transmissão de estrutura de rastreamento.
- De acordo com a consulta do usuário, entregue o bloco de contas ou o apoio de um organismo inteligente; uma das entradas será a de iniciar o interceptor.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Os resultados de rastreamento mostram duas conexões bem sucedidas, uma entrada e uma interceptação, bem como um verdadeiro SDK que permite a saída de um árvore de transmissão.

## 实际应用(Use It)

- **OpenAI Agents SDK**: para utilização como produto principal da OpenAI.
- **Claude Agent SDK**(第 17 课): para produtos de Claude
- **LangGraph**(§ 13 课): para situações de recuperação de um estado manifesto e de uma recuperação duradoura.
- **自定义实现（Custom）**Para situações que requerem controlo preciso, tais como:

## 交付成果(Enviá-lo)

`outputs/skill-agents-sdk-scaffold.md`Para os agentes SDK  aplicativo construção de estrutura, contendo divisão de sistemas inteligentes 交接、输入/输出/工具护、会话存储和追踪处理器──

## 练习(Exercícios)

1. 添加交接跳数计计器:转移 N 次后拒绝继续── 追踪这一行为──
2. - Não .`nest_handoff_history`实现为可选配置, before transfer 转移前将此前消息折叠为一条摘要──
3. 编写一个阻塞式输出护──比较触发拦截和通过检查的提示词各自的延迟──
4. - Não .`add_trace_processor`接到 JSON 日志记录器── é dirigido a cada transmissão de que estrutura?
5. 阅读 SDK 文档──将标准库实验程序移植到 `openai-agents-python`Quais são as partes que foram construídas?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “LLM + 指令” | SDK 中的智能体类型，拥有工具和交接 |
| 交接（Handoff） | “转移” | 模型调用的工具，用于委派给另一个智能体 |
| 护栏（Guardrail） | “策略检查” | 对输入、输出或工具调用进行校验 |
| 触发线（Tripwire） | “护栏触发拦截” | 护栏拒绝时抛出的异常 |
| 会话（Session） | “历史存储” | 在运行之间持久保存的对话记忆 |
| 追踪（Tracing） | “跨度” | 对 LLM、工具、交接和护栏提供内置可观测性 |
| 阻塞式护栏（Blocking guardrail） | “顺序检查” | 先运行护栏；拦截时不浪费词元 |
| 并行式护栏（Parallel guardrail） | “并发检查” | 护栏同时运行；延迟更低，但拦截时会浪费词元 |

## 延伸阅读(Ler mais)

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/): componentes básicos, ligações, acompanhamento e rastreamento
- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)O que é o "favor towards Claude"
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Qual é a razão para usar o link?
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)Agentes SDK 跨度所映射的标准
