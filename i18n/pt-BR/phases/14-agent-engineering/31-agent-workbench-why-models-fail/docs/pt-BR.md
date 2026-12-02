# 智能体工作台工程:有能力的模型为什么仍然失败(Agenta Engenharia de banco de trabalho: Por que os modelos capazes ainda falham)

>  apenas um modelo de capacidade forte ainda não é suficiente.: instruções, estado, alcance, contraste, verificação, revisão e comunicação.: Elimine-as, mesmo que os modelos de vanguarda também possam ser incapacidade de fornecer trabalho.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 26（失效模式）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- 区分模型能力与执行可靠性──
- 列出决定智能体能否交付的七项工作台支能力 (Parefas de banco de trabalho)
- Em pequenas tarefas de armazenamento, a comparação entre apenas o comando de operação e o comando de operação de trabalho é feita em uma base de dados.
- O relatório de modelo de produção de falhas, irá mapear cada capacidade de apoio de falta para os sintomas que a causam.

## 问题(O problema)

Você vai colocar um modelo de vanguarda em um armazém real, exigindo aumentar a entrada de testes. Ele abre quatro arquivos, escreve código que parece razoável, declara sucesso e para. Você corre testes, dois fracassos. Ele também moveu um arquivo sem relação com o testes. Não há registro que diga o que o corpo inteligente fez, o que tentou primeiro, o que ainda não fez.

O modelo não é incompreendente com Python, mas não compreende o trabalho. Não sabe o que é planejado para ser feito.

Não é uma falha do modelo, mas uma falha do trabalho. A falha do ambiente ao redor do corpo inteligente transformará a geração única em parte de um trabalho de engenharia confiável e recuperável.

## 概念(O conceito)

工作台是模型执行任务时处的操作环境,具有七支能力 (Pareças de banco de trabalho)

| 支撑能力 | 承载内容 | 缺失时的失败 |
|---------|-----------------|----------------------|
| 指令（Instructions） | 启动规则、禁止动作、完成定义 | 智能体猜测交付意味着什么 |
| 状态（State） | 当前任务、改动文件、阻塞、下一步动作 | 每个会话从零开始 |
| 范围（Scope） | 允许文件、禁止文件、验收标准 | 修改蔓延到无关代码 |
| 反馈（Feedback） | 将真实命令输出送回循环 | 智能体收到 400 仍宣告成功 |
| 验证（Verification） | 测试、代码检查、冒烟运行、范围检查 | “看起来不错”就进入 main |
| 审查（Review） | 不同角色的第二轮检查 | 构建者自己评判工作是否合格 |
| 交接（Handoff） | 改了什么、为什么、还剩什么 | 下个会话重新发现一切 |

工作台独立于模型── você pode mudar o modelo e manter essas capacidades, mas não pode mudar as capacidades de forma arbitrária e manter a sua confiabilidade──

```mermaid
flowchart LR
  Task[任务] --> Scope[范围契约]
  Scope --> State[仓库记忆]
  State --> Agent[智能体循环]
  Agent --> Feedback[运行时反馈]
  Feedback --> Verify[验证关卡]
  Verify --> Review[审查者]
  Review --> Handoff[交接]
  Handoff --> State
```

Todo o ciclo passa por um sistema de registros, sem depender do histórico.

### 工作台与提示词工程(banco de trabalho versus engenharia rápida)

提示词告诉模型本轮要什么,工作台告诉模型如何跨轮次、跨会话做工作── 提示词工程问题智能体失败,实际是工作台失败──

### 工作台与框架 (banco de trabalho versus quadro)

框架提供运行时,如 LangGraph、AutoGen、Agents SDK──工作台在运行时给智能体提供工作场所──两者都需要──本小专题讨论后者──

### Desde os componentes básicos, e não os fabricantes (Rasonamento de primitivos, não de taxonomias de fornecedores)

Quando estamos falando sobre o desenvolvimento de um framework de engenharia ([[Arnese Engineering]]), estamos discutindo sobre isso. Eles têm uma visão sobre as fronteiras do framework de execução, o alcance e as palavras-chave. Não temos necessariamente sete componentes que são capazes de usar.

暂时取消智能体标签──智能体运行是跨时间、进程和机器的计算── para torná-lo confiável, é necessário os componentes básicos necessários para qualquer sistema de produção──

| 基本构件 | 它是什么 | 为智能体承载什么 |
|-----------|------------|------------------------------|
| 函数（Function） | 带类型的处理程序，尽可能保持纯函数，拥有自身输入与输出 | 工具调用、规则检查、验证步骤、模型调用 |
| 工作者（Worker） | 拥有一个或多个函数及生命周期的长期进程 | 构建者、审查者、验证者、MCP 服务器 |
| 触发器（Trigger） | 调用函数的事件源 | 智能体循环节拍、HTTP 请求、队列消息、定时任务、文件变化、钩子 |
| 运行时（Runtime） | 决定什么在哪里运行，以及超时和资源限制的边界 | Claude Code 进程、LangGraph 运行时、工作者容器 |
| HTTP / RPC | 调用方与工作者之间的通信线路 | 工具调用协议、MCP 请求、模型 API |
| 队列（Queue） | 触发器与工作者之间的持久缓冲，提供背压、重试、幂等性 | 任务板、反馈日志、审查收件箱 |
| 会话持久化（Session persistence） | 在崩溃、重启、模型切换后保留的状态 | `agent_state.json`、检查点、键值存储、仓库本身 |
| 授权策略（Authorization policy） | 谁能在何种范围内调用什么函数 | 允许/禁止文件、审批边界、MCP 能力列表 |

Agora vai haver sete trabalhos (desenvolvidos em vários tipos de trabalho)

- **指令**A partir daí, o sistema de dados é o único sistema de dados disponível.`AGENTS.md`) é acompanhada de estratégias de iniciação durante a execução.
- **状态**O processo de desenvolvimento de um sistema de dados é um processo de desenvolvimento de um sistema de dados.
- **范围**A Comissão Europeia (UE) adoptou um regulamento que estabelece um regime de controlo de acesso de um grupo de empresas (CPC) que é responsável pela criação de um grupo de empresas (CPC).
- **反馈**O "Shell" é um registro permanente e reproduzível.
- **验证**A função é: uma função. Em relação à entrada, a função é determinada.
- **审查**O artigo 1.o, n.o 1, do Tratado de Maastricht, que estabelece o direito de acesso à informação e à informação, diz respeito ao direito de acesso à informação e à informação.
- **交接**: reunião terminar o sensor emitir registro permanente, Next reunião iniciar o sensor ler-o.

O ciclo do corpo inteligente em si é o trabalhador: consumo de usuários, resultados de ferramentas, cronograma de eventos, funções de manipulação de modelos e ferramentas selecionadas, estado de escrita e registro de contraste, emissão de verificação, revisão, comunicação de sinais.

### 将流行模式译回基本构件 (patrões em circulação, traduzidos para primitivos)

Cada modelo de execução é um conjunto de oito componentes básicos.

| 厂商或社区模式 | 实际是什么 |
|------------------------------|--------------------|
| Ralph Loop（Claude Code、Codex、agentic_harness 书籍）：智能体尝试提前停止时，将原始意图重新注入新上下文窗口 | 将任务以干净上下文重新入队的触发器；会话持久化将目标向前传递 |
| 计划 / 执行 / 验证（PEV） | 三个工作者各担任一个角色，通过状态与阶段间队列通信 |
| 执行框架与计算分离（OpenAI Agents SDK，2026 年 4 月）：分离控制平面与执行平面 | 重述控制平面 / 数据平面；该概念比智能体标签早几十年 |
| Open Agent Passport（OAP，2026 年 3 月）：执行前按声明式策略签名并审计每次工具调用 | 动作前工作者执行授权策略，并附带签名审计队列 |
| 指引与传感器（Guides and Sensors，Birgitta Böckeler / Thoughtworks）：前馈规则与反馈可观测性 | 授权策略、验证函数、可观测性追踪 |
| 五阶段渐进压缩（Claude Code 逆向工程，2026 年 4 月） | 像定时任务一样作用于会话持久化的状态管理工作者，使其保持在预算内 |
| 钩子 / 中间件（LangChain、Claude Code）：拦截模型和工具调用 | 包裹运行时调用路径的触发器与函数 |
| 渐进披露的 Markdown 技能（Anthropic、Flue） | 函数注册表，函数元数据按需及时加载到上下文 |
| 沙箱智能体（Codex、Sandcastle、Vercel Sandbox） | 计算平面：文件系统、网络、生命周期隔离的运行时 |
| MCP 服务器 | 通过稳定 RPC 暴露函数的工作者，以能力列表作为授权 |

Cada um deles é um componente básico do sistema distribuído já conhecido da comunidade inteligente, re-nomeado.

### 证据究竟说明什么 (o que os recibos realmente dizem)

 Execução de um quadro de trabalho sobre o modelo A tendência de hoje tem apoio digital. Vale a pena saber, pois este é também o único argumento de honestidade que os modelos mais inteligentes opõem à existência.

- Terminal Bench 2.0:同一个模型,仅改变执行框架,就使编码智能体从前30名之外升至第5名(LangChain,智能体执行框架剖析,Anatomia de um Agente Harness)
- Vercel: remove inteligente corpo 80% 工具, taxa de sucesso de 80% 升至100%
- Harvey: apenas para melhorar o quadro de execução, o nível de inteligência corporal é duplicado.
- 88% das empresas AI 智能体项目未能进入生产──失败集中于运行时,而非推理(preprints.org,语言智能体执行框架工程,Harness Engineering for Language Agents,2026 年 3 月) ⋅
- O relatório de investigação baseado em três quadros de código aberto de hot-em 2025 tem uma taxa de conclusão de tarefas de cerca de 50%; em condições de longo prazo, o WebAgent caiu de 4050% para 10% abaixo, principalmente devido a um ciclo ilimitado e a perda de objetivos ([[2026]]).

O modelo realmente absorve o quadro de execução de cada vez. O modelo assume hoje um papel fundamental em torno do modelo, e não dentro dele.

### 厂商文章止步于何处(Onde as inscrições dos fornecedores param curto)

Esta parte não é necessária.

- LangChain Inteligência executiva estrutura anatomia (Anatomy of an Agent Harness)  lida com os componentes de execução central:提示词、工具、子、沙箱、编排、记忆、技能、子智能体, bem como o ciclo
- Addy Osmani智能体执行框架工程(Agent Harness Engineering) 给出 `Agent = Model + Harness`E o modelo de rotas, não explica o que o quadro executivo é constituído.
- A Antropic 和 OpenAI discutiu mais profundamente, mas ainda permaneceu em seu próprio funcionamento.
- agente_harness  书籍将执行框架视为配置对象(Jaymin West智能体工程,Agentic Engineering,第 6 章), uma das frases mais poderosas é que o quadro de execução é a principal fronteira de segurança do sistema de inteligência.
- Hacker News 討論不断回到同一点──2026 年 4 月智能体执行框架应该在沙箱外(O arsenal do agente pertence ao exterior da caixa de areia)

无需反对任何文章,也能看到缺点: eles estão escrevendo uma descrição da experiência do usuário do sistema já existente, nós estamos construindo sistemas. Quando o sistema é construído corretamente, sete capacidades são naturalmente formadas a partir de componentes básicos; quando o sistema é construído erróneamente, é reconstruído.`AGENTS.md`Também não há nenhuma lista de falta.

Assim, em outros lugares, se ouve falar de um projeto de estrutura executiva, deve-se traduzi-lo para componentes básicos. O argumento é que as palavras e regras são estratégias e funções, o projeto é executado, o projeto é autorizado e validado, o projeto é um catalisador, a memória é um encontro de permanência, o Ralph Loop é reintegrado, o projeto é um trabalho, o projeto é um plano de cálculo.

```figure
wb-seven-surfaces
```

## 动手实现(Construir)

`code/main.py`Para o mesmo micro-agências de armazenamento tarefas executadas duas vezes: primeiro apenas com o suporte, re-conectar sete capacidades.

仓库任务刻意保持小规模:为单文件快API 式处理器添加输入校验,并写一个通过测试──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:两次运行的并排日志、汇总仅提示词运行的 `failure_modes.json`, bem como os resultados de determinação do funcionamento do trabalho utilizando uma linha de texto.

O corpo inteligente é um micro-regimento, o foco está na capacidade de suportar e não no modelo.

## 实际应用(Use It)

Na realidade já existem três lugares de capacidade de trabalho, mesmo que ninguém o chame assim:

- **Claude Code、Codex、Cursor。** `AGENTS.md`和 `CLAUDE.md`É a capacidade de instrução; é a gama de instruções; é a prova de experiência.
- **LangGraph、OpenAI Agents SDK。**O controle de pontos e de reunião é o estado de capacidade de pagamento, o intercâmbio é o intercâmbio de capacidade de pagamento.
- **真实仓库的 CI。**测试、代码检查和类检查是验证;PR 模板是交接;CODEOWNERS是审查──

O trabalho é determinar a capacidade destes componentes, e fazê-los reutilizar, e não permitir que cada equipe os redescobre.

## 交付成果(Enviá-lo)

`outputs/skill-workbench-audit.md`É possível transferir habilidades, auditoria de sete trabalhos existentes em armazém, relatório de ausência, parte de equipamento ou estado de saúde, colocando qualquer disposição do corpo inteligente ao lado, ele pode dizer-lhe o que fazer.

## 练习(Exercícios)

1. 选择已运行智能体的仓库,为七支能力从0(缺失) 到2(健康)评分──
2. 扩展 `main.py`, deixe apenas o sucesso de um sucesso falso também ocorrer.
3. Para aumentar a capacidade de 8o ponto de seu próprio produto, explica por que não pode ser incluído em 7o ponto existente.
4. O que é que é que é o primeiro a ser capturado?
5. O modelo de desempenho comum dos cinco sectores do 14o estágio 26 é mapeado em sete capacidades.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台（Workbench） | “配置环境” | 模型周围经过工程设计、使工作可靠的支撑能力 |
| 支撑能力（Surface） | “文档”或“脚本” | 智能体每轮读写的、具名且机器可读的输入 |
| 权威记录系统（System of record） | “笔记” | 聊天历史消失后，智能体视为事实来源的文件 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观且智能体无法伪造的清单 |
| 工作台审计（Workbench audit） | “仓库就绪检查” | 工作开始前检查七项支撑能力，标记缺失部分 |

## 延伸阅读(Ler mais)

Para a adopção, cada conceito seria traduzido para os componentes básicos: função, trabalhador, desencadeador, tempo de execução, HTTP/RPC, linha de comandos, perpetuidade, estratégia.

厂商视角:

- [Addy Osmani《智能体执行框架工程》（Agent Harness Engineering）](https://addyosmani.com/blog/agent-harness-engineering/)- Não .`Agent = Model + Harness`Com relação ao modelo de rotina, a infraestrutura é mais pobre
- [LangChain《智能体执行框架剖析》（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)O que é um sistema de gestão de dados?
- [OpenAI《执行框架工程：在智能体优先世界中利用 Codex》（Harness engineering: leveraging Codex in an agent-first world）](https://openai.com/index/harness-engineering/)Código: O que os grupos de trabalho pensam sobre a capacidade de execução
- [OpenAI《展开 Codex 智能体循环》（Unrolling the Codex agent loop）](https://openai.com/index/unrolling-the-codex-agent-loop/):将智能体循环归结为围绕函数调用 `while`
- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)• Capacidade de execução de longo ciclo de operações específicas
- [Anthropic《长时间应用开发的执行框架设计》（Harness design for long-running application development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)Aplicação:
- [LangChain Deep Agents 执行框架能力](https://docs.langchain.com/oss/python/deepagents/harness):运行时配置接口

含可用细节的实践文章:

- [Martin Fowler / Birgitta Böckeler《编码智能体用户的执行框架工程》（Harness engineering for coding agent users）](https://martinfowler.com/articles/harness-engineering.html)A primeira é a seguinte:
- [HumanLayer《技能问题：编码智能体执行框架工程》（Skill Issue: Harness Engineering for Coding Agents）](https://www.humanlayer.dev/blog/skill-issue-harness-engineering-for-coding-agents)Não é um problema de modelo, mas de configuração.
- [MongoDB《智能体执行框架：为什么 LLM 是智能体系统中最小的部分》（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system)A prova inclui Vercel de 80% a 100%  Harvey  Precisação Rate duplicado  Terminal Bench de 30                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
- [Augment Code《AI 编码智能体的执行框架工程》（Harness Engineering for AI Coding Agents）](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents)O que é o problema?
- [Sequoia 播客，Harrison Chase 谈长周期智能体上下文工程（Context Engineering Long-Horizon Agents）](https://sequoiacap.com/podcast/context-engineering-our-way-to-long-horizon-agents-langchains-harrison-chase/):运行时问题重重于模型问题

书籍、论文和参考实现:

- [Jaymin West《智能体工程》第 6 章：执行框架（Agentic Engineering — Chapter 6: Harnesses）](https://www.jayminwest.com/agentic-engineering-book/6-harnesses)O Conselho Europeu de Segurança e Segurança (CEDEFOP)
- [preprints.org《语言智能体执行框架工程》（Harness Engineering for Language Agents，2026 年 3 月）](https://www.preprints.org/manuscript/202603.1756)O que é um "conjunto de trabalho"
- [walkinglabs/awesome-harness-engineering](https://github.com/walkinglabs/awesome-harness-engineering): abrangendo a lista de leitura seletiva
- [ai-boost/awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering)Outra lista de seleções, que inclui ferramentas, avaliação, memória, MCP, direitos
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness): interno quadro de execução aberto do corpo intelectual

Vale a pena ler 分歧而非共识的 Hacker News 讨论:

- [HN：长时间运行智能体的有效执行框架（Effective harnesses for long-running agents）](https://news.ycombinator.com/item?id=46081704)
- [HN：一下午改善 15 个 LLM 的编码表现，只改变执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)
- [HN：智能体执行框架应在沙箱之外（The agent harness belongs outside the sandbox）](https://news.ycombinator.com/item?id=47990675): 主张将授权作为独立平面

O curso interno交叉引用:

- 第 14 阶段 · 23:OpenTelemetry GenAI 约定,传感器文献指向的可观测性层
- 第14 阶段 · 26: 7支能力设计用于化解失效模式目录
- 第 14 阶段 · 27: Introdução à defesa
- 第 14 阶段 · 29: produção, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução e execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, execução, etc.
