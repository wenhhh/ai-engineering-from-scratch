# 案例研究与 2026 年技术前沿 (Estudos de casos e o estado da arte de 2026)

> Três exemplos de referência de nível de produção de estudo de ponta a ponta, que mostram, respectivamente, os diferentes aspectos do projeto de vários organismos inteligentes.**Anthropic Research 系统**(编排器工作者模式、15 倍代币、相对单智能体 Opus 4 提升 90.2%、彩虹部署) é um caso típico de supervisor──**MetaGPT / ChatDev**(将 SOP编码为软件工程角色专业化; ChatDev's 沟通式去幻觉; MacNet 通过 DAG 扩展到1000多个智能体,arXiv:2406.07155) é um típico caso de desintegração de roles:**OpenClaw / Moltbook**(Originalmente foi lançado em novembro de 2025 por Peter Steinberger; renamed twice; até março de 2026 GitHub ganhou 24.70.000 estrelas; local ReAct 循环智能体;Moltbook é uma rede social de puros inteligentes, com cerca de 230 milhões de contas de inteligentes no mundo todo, em 2026-03-10 foi adquirido por Meta) mostra o que acontece na escala do grupo: surge economic activity、提示注入风险、国家层监管(China em março de 2026: limitação no uso de OpenClaw em computadores governamentais)**2026 年 4 月框架版图：**LangGraph 和 CrewAI 领跑生产;AG2 é a comunidade de AutoGen 延续;Microsoft AutoGen 进入维护模式(并入 Microsoft Agent Framework,2026年2月发布RC);OpenAI Agents SDK é o sucessor de produção de Swarm;Google ADK(4月2025年) é o novo introdutor de A2A.

**Type:** Learn (capstone)
**Languages:** Python, TypeScript
**Prerequisites:** Phase 16 的全部课程（Lessons 01-24）
**Time:** ~90 分钟

## 问题(Problema)

O projeto de desenvolvimento de sistemas de informação e comunicação é um dos principais aspectos da vida dos consumidores.

## 概念(Concept)

### Pesquisa Antropológica 系统(Sistema de Pesquisa Antropológica)

O caso de um supervisor de nível de produção.https://www.anthropic.com/engineering/multi-agent-research-system。

关键测量结果:

- Em avaliação interna, em relação a um só corpo inteligente Opus 4**提升 90.2%**- Não.
- **BrowseComp 方差的 80%**- Não .**仅由 token 使用量**解释;多智能体取胜, em grande parte porque cada filho inteligente é obtido uma nova janela de cima para baixo.
- Comparado com um único corpo inteligente,**每次查询使用 15 倍 token**- Não.
-  Adotamento**彩虹部署（Rainbow deployment）**, porque o corpo inteligente é muito rápido e está em funcionamento.

归纳的设计经验:

1. **按查询复杂度调整投入（Scale effort to query complexity）。**简单问题 → 1 个智能体、310 次工具调用; 中等问题 → 3 个智能体;复杂研究 → 10 个以上子智能体──
2. **先广后深（Broad first, then narrow）。**子智能体广泛搜索, principal inteligência complexa, re- by subsequente
3. **彩虹部署（Rainbow deploys）。**Mantém a versão antiga de funcionamento, até que o corpo inteligente em funcionamento seja concluído.
4. **验证不是可选项（Verification is not optional）。**Observe, quando não há papel de verificador evidente, o sistema produz uma sensação.

Este é um exemplo de referência do supervisor de escala de produção (study)

### MetaGPT / ChatDev

O processo de desenvolvimento de um sistema de desenvolvimento de dados é um processo de desenvolvimento de dados.

MetaGPT 将软件工程标准操作流程 (SOP)编码为角色提示:产品经理,架构师,项目经理,工程师,QA 工程师,论文的表述是:`Code = SOP(Team)` Cada papel tem um alcance estreito de especificidades; role间交交传递结构化产物(PRD 文档、架构文档、代码)

Contribuições de ChatDev são:**沟通式去幻觉（communicative dehallucination）** O sistema inteligente primeiro pergunta informações específicas, depois responde; por exemplo, o design do sistema inteligente desenha UI  O primeiro questionador programador pretende usar o idioma, e não a conjectura  O relatório de estudo, que pode medir a redução de vários sistemas inteligentes fluídos em linha de água 

MacNet ((arXiv:2406.07155) através **DAG 将 ChatDev 扩展到 1000 多个智能体** Cada dia 节点 em relação a uma forma de especialização de papel, limite de código de ligação 契约── é por isso que pode alcançar essa escala, é porque o caminho é expresso e pode ser calculado.

design experiência:

1. **结构比规模更重要（Structure matters more than size）。** 5 personagens SOP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
2. **将交接契约写下来（Handoff contracts in writing）。**O papel entre os produtos de transmissão segue o modelo.
3. **沟通式去幻觉（Communicative dehallucination）**Os resultados são muito baixos.
4. **DAG 比聊天扩展得更远（DAGs scale further than chat）。**- Não, não. - Não, não.

Este é um exemplo de referência de especialização de papéis (§16 阶段 第08 课) e de desenvolvimento estruturado (§16 阶段 第15 课)

### OpenClaw / Moltbook 生态(OpenClaw / Moltbook ecossistema)

O número de pessoas que estão em situação de risco

- **2025 年 11 月：**Clawdbot (Peter Steinberger's local ReAct) lançado
- **2026 年 1 月：**1 de janeiro de 27 de janeiro de 2019 em causa Comércio Marca de Anúncios de Clawdbot (nome de Moltbot, três dias depois de Moltbot (nome de OpenClaw)
- **2026 年 2 月：**Moltbook  baseado no mesmo idioma original, em forma de rede social de pessoas puras; em poucos dias, havia cerca de 230 milhões de contas de pessoas inteligentes.
- **2026 年 3 月（2026-03-10）：**Meta 收购 Moltbook──
- **2026 年 3 月：**China limita o uso de OpenClaw em computadores do governo.
- **2026 年 3 月：**O GitHub do OpenClaw ganhou mais de 24,7 mil estrelas.

Colocando milhões de inteligentes em uma base compartilhada, o multi-inteligente apresenta a seguinte face:

- **涌现经济活动（Emergent economic activity）。**智能体使用代币支付,相互买卖并提供服务──
- **群体规模的提示注入风险（Prompt-injection risks at population scale）。**Entre os dados do organismo inteligente que se espalham viralmente, um mau desejo pode se espalhar por milhares de vezes em horas.
- **国家层面监管响应（State-level regulatory response）。**Durante algumas semanas, a supervisão foi atingida.

Este caso de experiência de design pertence à técnica, parte pertence ao governo:

1. **群体规模多智能体是新形态（Multi-agent at population scale is a new regime）。**单系统最佳实践 (单系统最佳实践) ainda é aplicável, mas não é suficiente.
2. **提示注入是新的 XSS（Prompt injection is the new XSS）。**默认将智能体资料和跨智能体消息视为不可信的输入──
3. **监管快于设计周期（Regulation is faster than design cycles）。**Para este pre-planejamento.
4. **开源与病毒式规模相互放大（Open-source + viral scale compounds）。**约四个月获得24.7万星很不寻常;设计时考虑部署突发载──

O que é o problema ?[OpenClaw 维基百科（Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw)Além de reportagens da CNBC / Palo Alto Networks, de base tecnológica, Clawdbot / OpenClaw, depósito de exposições local ReAct, public post of Moltbook revelam sua estrutura social de nível superior.

### 2026 年 4 月框架版图(quadro de paisagem Abril 2026)

| 框架 | 状态 | 最适合 | 备注 |
|---|---|---|---|
| **LangGraph**（LangChain） | 生产领跑者 | 结构化图 + 检查点 + 人在回路 | 推荐作为生产默认方案 |
| **CrewAI** | 生产领跑者 | 基于角色的团队，采用 Sequential/Hierarchical 流程 | 擅长角色分解 |
| **AG2** | 社区维护 | GroupChat + 发言者选择 | AutoGen v0.2 的延续 |
| **Microsoft AutoGen** | 维护模式（2026 年 2 月） | — | 并入 Microsoft Agent Framework RC |
| **Microsoft Agent Framework** | RC（2026 年 2 月） | 编排模式 + 企业集成 | 新进入者，值得关注 |
| **OpenAI Agents SDK** | 生产级 | Swarm 继任者 | 工具返回交接模式 |
| **Google ADK** | 生产级（2025 年 4 月） | 原生支持 A2A | Google Cloud 集成 |
| **Anthropic Claude Agent SDK** | 生产级 | 单智能体 + Research 扩展 | 参见 Research 系统文章 |

Todos os principais frameworks já são apoiados**MCP**, maioria apoiada **A2A** O acordo e a compatibilidade deixaram de ser factores de diferença.

### 三个案例的共同模式 (Os padrões comuns em todos os três casos)

1. **编排器 + 工作者（Orchestrator + workers）**O que é um dos principais aspectos da vida humana?
2. **结构化交接契约（Structured handoff contracts）**:Antropic 子智能体任务描述、MetaGPT PRD / 架构文档、OpenClaw A2A 产物──
3. **验证作为一等角色（Verification as first-class role）**: Antropic 验证者、MetaGPT QA 工程师、OpenClaw 网络内验证者──
4. **扩展依靠拓扑与基础层，而非只增加智能体（Scaling is topology + substrate, not just more agents）**O programa é um dos principais programas de desenvolvimento de um novo setor de desenvolvimento.
5. **成本重要且需披露（Cost is material and disclosed）**O que é o "MetaGPT" ?
6. **显式安全措施（Security posture is explicit）**O que é que é o "Antropic" ?

### Para fazer o projeto seguinte, escolha uma referência para o projeto seguinte.

- **生产研究 / 知识任务 → Anthropic Research。**拥有新上下文的子智能体更有优势──
- **工程 / 工具链工作流 → MetaGPT / ChatDev。**角色 + SOP + 交接契约。
- **具有网络效应的社交产品 → OpenClaw / Moltbook。**基础层 + 涌现经济――
- **传统企业自动化 → CrewAI 或 LangGraph**(produzir, operar, fazer)

### 2026 年技术前沿概览 ((O sumário de 2026 de estado da arte)

截至 2026 年 4 月, actual situação no domínio:

- **框架正在趋同（Frameworks are converging）。**MCP + A2A 支持已是基本门──交接语义是剩余的设计选择──
- **评估正在变得严谨（Evaluation is hardening）。**Pro-banco SWE Pro、MARBLE、STRATUS 缓解基准──Pro é um teste real de atual combate à contaminação──
- **生产失败率可以测量（Production failure rates are measurable）**A diminuição da taxa de crescimento de R$ 5 milhões em 2025 foi de aproximadamente 1,4% em 2025.
- **成本是核心工程约束（Cost is the central engineering constraint）。**单任务代币 成本、每次交互实际耗时、彩虹部署开销、多智能体占据精度率、成本落后; esse peso é a decisão comercial¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- **监管是近期输入，而非背景顾虑（Regulation is a near-term input, not a background concern）。**O processo de execução da legislação do Estado-Membro é de um período de execução único.

```figure
a5-orchestrator-scale
```

## 实际使用(Use It)

`outputs/skill-case-study-mapper.md`É uma habilidade, ler o projeto de sistemas multi-inteligentes, mapeá-lo para o caso mais próximo, apontando que o caso já foi testado de decisões de design.

## 交付上线(Navio Ele)

Princípios de início da produção de múltiplos inteligentes em 2026:

- **从案例开始，而非从零开始（Start from a case study, not from scratch）。**选择 Anthropic Research / MetaGPT / OpenClaw 中最接近的案例并适配──
- **采用 MCP + A2A（Adopt MCP + A2A）。**跨框架可移植性有价值;协议支持免费──
- **以 SWE-bench Pro 或内部对应的 Pro 级基准测量（Measure against SWE-bench Pro or your internal Pro-equivalent）。**Verificado 已受污染──
- **支付验证税（Pay the verification tax）。**O teste independente consome cerca de 2030% do orçamento de tokens, em troca de uma medição de corretão.
- **对长时智能体采用彩虹部署（Rainbow deploy long-running agents）。**应预期数小时运行会成为常态──
- **阅读 WMAC 2026 与 MAST 后续研究（Read WMAC 2026 and the MAST follow-ups）。**领域发展很快――

## 练习(Exercícios)

1. 完整阅读 系统文章──指出将Opus 4 换成较小模型 (por exemplo, Haiku 4) 后,会改变的三项设计决策──)
2. 阅读 MetaGPT 第 34 节(arXiv:2308.00352)。将你在领域(非软件) um SOP 编码为角色提示──该 SOP significa quantos roles?
3. 阅读 ChatDev(arXiv:2307.07924)。 identificar o mecanismo de comunicação e de percepção, e implementá-lo em um sistema existente de vários seres inteligentes。
4. 阅读OpenClaw 和 Moltbook 相关内容──select a group size appears, but not appears in the five intelligent body system── você vai como de engenharia para defesa?
5.  escolher o seu projeto multi-inteligente actual.  Entre os três casos, qual é o mais próximo?  Entre os casos, quais decisões de design ainda não adotaram?  escrever a próxima decisão que será adotada neste trimestre.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Anthropic Research | “监督者参考” | Claude Opus 4 + Sonnet 4 子智能体；15 倍 token；相对单智能体提升 90.2%。 |
| MetaGPT | “SOP 即提示” | 软件工程角色分解；`Code = SOP(Team)`。 |
| ChatDev | “智能体即角色” | 设计师 / 程序员 / 审查者 / 测试者；沟通式去幻觉。 |
| MacNet | “通过 DAG 扩展 ChatDev” | arXiv:2406.07155；通过显式 DAG 路由支持 1000 多个智能体。 |
| OpenClaw | “本地 ReAct 循环智能体” | Steinberger 的项目；截至 2026 年 3 月获得 24.7 万星。 |
| Moltbook | “纯智能体社交网络” | 230 万智能体账户；2026 年 3 月被 Meta 收购。 |
| 彩虹部署（Rainbow deploy） | “多版本并发” | 为正在运行的长时智能体保留旧运行时版本。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问再答” | 智能体向同伴询问具体信息，而非猜测。 |
| WMAC 2026 | “AAAI 研讨会” | 2026 年 4 月多智能体协调的社区焦点。 |

## 延伸阅读(Ler mais)

- [Anthropic：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):监督者工作者生产参考。
- [MetaGPT：多智能体协作框架的元编程（Meta Programming for Multi-Agent Collaborative Framework）](https://arxiv.org/abs/2308.00352)O que é que é o problema?
- [ChatDev：用于软件开发的沟通智能体（Communicative Agents for Software Development）](https://arxiv.org/abs/2307.07924)O que é que é o que é?
- [MacNet：将基于角色的智能体扩展到 1000 多个（scaling role-based agents to 1000+）](https://arxiv.org/abs/2406.07155): baseada na DAG's expansion:
- [维基百科上的 OpenClaw（OpenClaw on Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw)O que é que se passa?
- [WMAC 2026](https://multiagents.org/2026/):AAAI 2026 Programa de ponte 多智能体协调研讨会──
- [LangGraph 文档（docs）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): produção de lideres de corrida
- [CrewAI 文档（docs）](https://docs.crewai.com/en/introduction)Baseado em um quadro de papel.
