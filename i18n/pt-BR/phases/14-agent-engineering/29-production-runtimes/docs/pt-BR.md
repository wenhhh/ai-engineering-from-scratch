# 生产运行时:队列、事件与定时任务(Production Runtimes: Queue, Event, Cron)

> O sistema de produção inteligente opera em seis formas: pedido resposta, fluxo, execução, sequência de eventos, movimento de eventos, tempo de execução, preconceito, reeleição, estrutura, cada forma é invisível.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 22（语音）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 列出六种生产运行时形态,并为每种匹配框架或产品模式.
- 解释持久执行 (Langgraph) 为什么长周期任务是重要的?
- 描述事件驱动运行时及 Claude Managed Agents 的适用场景──
- Explicação de por que a observação é a base indispensável do corpo inteligente em vários passos.

## 问题(O problema)

O processo de desenvolvimento de um sistema de comunicação inteligente é um processo de desenvolvimento de um sistema de comunicação inteligente.

## 概念(O conceito)

### Peliculação-resposta)

- Assim como HTTP, o usuário espera para ser concluído.
-  Aplica-se apenas para tarefas curtas,<30 segundos
- 技术:Agno(Python + FastAPI)、Mastra(TypeScript + Express/Hono/Fastify/Koa)。
- 可观测性: standar HTTP 访问日志与 OTel 跨度。

### 流式(Streaming)

-  através de SSE ou WebSocket 逐步输出──
- O LiveKit vai se expandir para a WebRTC de voz e vídeo.
- 技术: qualquer apoio ao fluxo de saída,加上能处理 SSE/WS 的前端──
- 可观测性:逐块计时、首词元延迟、尾延迟──

### 持久执行(Execução duradoura)

- Cada passo para o estado estabelece um ponto de verificação, recuperação automática após o fracasso.
- AutoGen v0.4  Participant Model will fail isolação para um único corpo inteligente (§14 课) ⋅
- Capacidade de diferenciação central de LangGraph (§ 13 课)
- 步骤数未知且恢复成本高时不可缺少──

### 队列式 / 后台(baseada em fila / fundo)

- 作业进入队列,工作者领取, via Webhook 或发布订阅回归结果──
- Para um longo ciclo, os inteligentes são indispensáveis; de acordo com o antropic  computador de uso de anúncios, cada tarefa pode ter dezenas a centenas de passos.
- 技术:Celery(Python)、BullMQ(Node)、SQS + Lambda(AWS)、自定义实现──
- 可观测性: linha de linha de profundidade, por ocupação, por demora, distribuição, por morte, por linha de linha de linha de linha, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza, por grandeza,

### 事件驱动(Driven Event)

- 智能体订阅触发条件: 新邮件、PR 创建、定时任务触发──
- Claude Administrado Agentes 开箱即用地覆盖此场景 ((第 17 课) ⋅
- A equipe de trabalho de fluxo (Artigo 15)
- 可观测性:触发来源、事件到启动的延迟、智能体延迟──

### 定时运行 (Agenda)

- Cron 式智能体――
- Com o prolongado executar, deixe o fracaso de operar durante a noite em seguida,
- 技术:Kubernetes CronJob + 持久框架;托管服务如Render cron、Vercel cron。

### Modelo de implementação de 2026

- **CrewAI Flows**Para efeitos de produção de eventos.
- **Agno**: 无状态 FastAPI 服务 Python 微服务。
- **Mastra**Por expressão, honrão, rapidez, cotação,
- **Pipecat Cloud / LiveKit Cloud**O que é que é o "conhecimento"?
- **Claude Managed Agents**O que é que é que é?

### 可观测性是必要基础 (Observabilidade é carregável)

没有OpenTelemetry GenAI 跨度(第 23 课) bem como Langfuse/Phoenix/Opik 后端(第 24 课),就无法调试在第40 步骤失败的多步骤智能体──在生产中这不是可选项──它决定你是快速调试,还是增加日志后从头重放──

### O ponto de inexistência da produção (onde os tempos de execução da produção falham)

- **形态选择错误（Wrong shape choice）。**Por 5 minutos, o usuário vai cortar a ligação, o trabalhador continua a acumular, e tentar aumentar ainda mais a carga.
- **没有死信队列（No DLQ）。**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- **不透明的后台工作（Opaque background work）。**O sistema inteligente não consegue rastrear até que o usuário saiba que falhou.
- **跳过持久状态（Skipping durable state）。**Qualquer operação que exceda 30 segundos e não seja suportável para reiniciar os custos, precisa ser executada de forma duradoura.

```figure
wb-runtime-shapes
```

## 动手实现(Construir)

`code/main.py`É um padrão de formação:

- Peço que respondam, usando uma função ordinária.
- Processador de processamento, utilizador de geradores.
- 带死信队列的队列式工作者──
- 事件触发器注册表──
- Cron 式调度器──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出:五条追踪展示不同形态处理相同任务的行为──同样智能体逻辑,不同外──第六种形态持久执行,特意放在第13课时 LangGraph 检查点讲解──

## 实际应用(Use It)

- **请求响应（Request-response）**: Chatting式用户体验──
- **流式（Streaming）**A resposta é:
- **持久执行（Durable）**O que é que é o que é?
- **队列（Queue）**A produção de produtos de qualidade é de grande importância.
- **事件（Event）**O que é o problema?
- **定时任务（Cron）**O relatório de custos foi publicado em 31 de janeiro de 2003.

## 交付成果(Enviá-lo)

`outputs/skill-runtime-shape.md`Para escolher o seu modo de funcionamento, e para se conectar com a sua observação.

## 练习(Exercícios)

1. Em sua própria técnica, será ReAct cycle transplantado para todas as seis formas.
2. Para a apresentação de filas aumentam a filas de filas de filas.
3. 编写定时触发的评估智能体,每晚评估当天最重要 20 条追踪──
4. 实现带背压(Backpressure) 流式输出:客户端缓慢时暂停智能体―― que impacto terá sobre o orçamento da rotada?
5. 阅读Claude Managed Agents 文档──何时会自托管长周期智能体转移到托管服务?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 请求响应（Request-response） | “同步” | 用户等待，仅用于短任务 |
| 流式（Streaming） | “SSE / WS” | 逐步输出，改善体验，可按块观测延迟 |
| 持久执行（Durable execution） | “失败后恢复” | 对状态建立检查点，从最后一步重启 |
| 队列式（Queue-based） | “后台作业” | 生产者 / 工作者池 / 死信队列 |
| 事件驱动（Event-driven） | “基于触发器” | 智能体响应外部事件 |
| DLQ | “死信队列（Dead-letter queue）” | 暂存失败作业的位置 |
| Claude Managed Agents | “托管执行框架（Harness）” | Anthropic 托管的长时间异步工作，带缓存与压缩 |

## 延伸阅读(Ler mais)

- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview)O que é que é isso?
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)Não é o que se passa ?
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use)Cada tarefa tem dezenas a centenas de passos.
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participante modelo故障隔离
