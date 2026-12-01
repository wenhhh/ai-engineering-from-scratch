# 案例研究与 2026 年技术前沿(Études de cas et l'état de l'art de 2026)

> Trois exemples de référence de production de niveau de recherche à terme, qui montrent séparément les différents aspects du projet multi-intelligents:**Anthropic Research 系统**(编排器工作者模式、15 倍代币、相对单智能体 Opus 4 提升 90.2%、彩虹部署) est un cas typique de surveillant.**MetaGPT / ChatDev**(将 SOP编码为软件工程角色专业化; ChatDev's 沟通式去幻觉; MacNet 通过DAG 扩展到1000多个智能体,arXiv:2406.07155) est un cas typique de décomposition de rôles:**OpenClaw / Moltbook**(Initiellement, Peter Steinberger a lancé Clawdbot en novembre 2025; renommé deux fois; jusqu'en mars 2026, GitHub a gagné 247 000 étoiles; en Chine, ReAct est un réseau social purement intelligent, il y a environ 230 000 comptes intelligents en ligne en ligne en 2026.**2026 年 4 月框架版图：**LangGraph et CrewAI 领跑生产;AG2 est la continuation communautaire d'AutoGen;Microsoft AutoGen 进入维护模式(并入Microsoft Agent Framework,2026年2月发布RC);OpenAI Agents SDK est le successeur de la production de Swarm;Google ADK(4月2025年) est le nouvel entrant de A2A. Tous les principaux cadres supportent déjà MCP.La majorité soutient A2A.

**Type:** Learn (capstone)
**Languages:** Python, TypeScript
**Prerequisites:** Phase 16 的全部课程（Lessons 01-24）
**Time:** ~90 分钟

## 问题(Problem)

Il existe encore de nombreux domaines dans lesquels l'ingénierie intelligente est un domaine jeune. Il existe de nombreux cas de référence de production, chacun couvrant différentes parties.

## 概念(Concept)

### Résultats de la recherche en anthropologie 系统(système de recherche en anthropologie)

Il est également responsable de la planification et de l'intégration de la formation professionnelle.https://www.anthropic.com/engineering/multi-agent-research-system。

关键测量结果:

- Dans l'évaluation interne, par rapport à un seul intelligent Opus 4 **提升 90.2%**Il y a une autre.
- **BrowseComp 方差的 80%**- Je suis désolé.**仅由 token 使用量**解释;多智能体取胜, en grande partie parce que chaque enfant intelligent est devenu un nouveau sur le dessus de la fenêtre.
- Par rapport à un seul corps intelligent,**每次查询使用 15 倍 token**Il y a une autre.
-  Adoption**彩虹部署（Rainbow deployment）**, parce que le corps intelligent est en train de fonctionner et de fonctionner.

归纳的设计经验:

1. **按查询复杂度调整投入（Scale effort to query complexity）。**简单问题 → 1 个智能体、310 次工具调用; 中等问题 → 3 个智能体;复杂研究 → 10 个以上子智能体──
2. **先广后深（Broad first, then narrow）。**子智能体广泛搜索, principaux intelligents, réaction par suite
3. **彩虹部署（Rainbow deploys）。**Conservez l'ancienne version jusqu'à ce que le système intelligent en cours de fonctionnement soit terminé.
4. **验证不是可选项（Verification is not optional）。**observer, sans le rôle de l'évident, le système se produit

C'est un exemple de référence de la production de la taille des travailleurs de la surveillance de la production.

### MetaGPT / ChatDev

Le programme de développement de l'entreprise est basé sur la technologie de l'entreprise.

MetaGPT 将软件工程标准操作流程 (SOP)编码为角色提示: product manager、架构师、项目经理、工程师、QA 工程师──论文的表述是:`Code = SOP(Team)` chaque rôle a une gamme étroite de spécialités; rôle interconnexion transmissibles structurées (documentation, code)

Les contributions de ChatDev sont:**沟通式去幻觉（communicative dehallucination）** Le programmeur doit d'abord poser des questions spécifiques, puis répondre; par exemple, concevoir un tableau de l'interface utilisateur intelligent.

Le réseau social est en train de se développer.**DAG 将 ChatDev 扩展到 1000 多个智能体** Chaque jour, les points de contact sont adaptés à une certaine spécialisation du rôle, et le code de bord est capable de l'atteindre, car il est possible de calculer le chemin de la ligne.

design expérience:

1. **结构比规模更重要（Structure matters more than size）。**Œuvre de cinq personnages de l'organisation SOP  équipe, supérieure à 50 Œuvres de l'intelligence sans structure ⋅
2. **将交接契约写下来（Handoff contracts in writing）。**Les produits de la transmission suivent le mode.
3. **沟通式去幻觉（Communicative dehallucination）**Il y a aussi des effets secondaires.
4. **DAG 比聊天扩展得更远（DAGs scale further than chat）。**Le processus est connu, le code est codé.

C'est un exemple de référence de la spécialisation des rôles (xvii) et de la structuration (xvi)

### OpenClaw / Moltbook 生态(OpenClaw / écosystème Moltbook)

Les taux de production de la population sont les suivants:

- **2025 年 11 月：**Clawdbot (Peter Steinberger) a publié le réacteur de la série React.
- **2026 年 1 月：**Un week-end en plus de deux fois.
- **2026 年 2 月：**Moltbook est basé sur le même langage original, sous forme de réseau social purement intelligent; en quelques jours, il y a environ 230 millions de comptes intelligents.
- **2026 年 3 月（2026-03-10）：**Meta 收购 Moltbook。
- **2026 年 3 月：**Chine limite l'utilisation d'OpenClaw sur les ordinateurs du gouvernement.
- **2026 年 3 月：**GitHub d'OpenClaw a gagné plus de 24,7 millions de stars.

En mettant des millions de smart bodies sur une base commune, le multi-smart body se présentera comme suit:

- **涌现经济活动（Emergent economic activity）。**智能体使用代币支付, se acheter et se vendre et fournir des services.
- **群体规模的提示注入风险（Prompt-injection risks at population scale）。**Dans le matériel de propagation virale, un mauvais conseil peut se propager en quelques heures à des milliers d'interactions entre les êtres intelligents.
- **国家层面监管响应（State-level regulatory response）。**Dans les semaines qui suivent, la surveillance s'est étendue à l'état de l'environnement.

Cette expérience de conception de l'expérience de l'expérience de conception appartient à la technique, la partie appartient à la gestion:

1. **群体规模多智能体是新形态（Multi-agent at population scale is a new regime）。**单系统最佳实践 (验证、角色清晰) est toujours applicable, mais n'est pas suffisamment présente.
2. **提示注入是新的 XSS（Prompt injection is the new XSS）。**默认将智能体资料和跨智能体消息视为不可信输入──
3. **监管快于设计周期（Regulation is faster than design cycles）。**Pour cette pré-planification:
4. **开源与病毒式规模相互放大（Open-source + viral scale compounds）。**Environ 4 mois, 247 000 étoiles sont obtenues.

 生态详见 [OpenClaw 维基百科（Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw)Les informations publiées par CNBC / Palo Alto Networks, Clawdbot / OpenClaw, le stockage de réactions locales, le public de Moltbook, révèlent les structures sociales de haut niveau.

### 2026 年 4 月框架版图(Paysage cadre avril 2026)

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

Tous les cadres principaux sont déjà pris en charge **MCP**, la majorité soutient **A2A** L'accord et la compatibilité ne sont plus des facteurs de différenciation.

### Les schémas communs dans les trois cas)

1. **编排器 + 工作者（Orchestrator + workers）**Le premier est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier, qui est le premier.
2. **结构化交接契约（Structured handoff contracts）**:Anthropic 子智能体任务描述、MetaGPT PRD / 架构文档、OpenClaw A2A 产物。
3. **验证作为一等角色（Verification as first-class role）**: Anthropic 验证者、MetaGPT QA 工程师、OpenClaw 网络内验证者──
4. **扩展依靠拓扑与基础层，而非只增加智能体（Scaling is topology + substrate, not just more agents）**Le programme de formation de la Commission européenne sur les ressources humaines
5. **成本重要且需披露（Cost is material and disclosed）**15 fois le token, la méta-gpt, le budget, le livre à lire, le prix à payer.
6. **显式安全措施（Security posture is explicit）**:Anthropic 沙箱、MetaGPT 角色限制、OpenClaw 将提示注入作为已知攻击面──

### Pour un prochain projet, choisir une référence

- **生产研究 / 知识任务 → Anthropic Research。**拥有新上下文的子智能体更有优势──
- **工程 / 工具链工作流 → MetaGPT / ChatDev。**角色 + SOP + 交接契约。
- **具有网络效应的社交产品 → OpenClaw / Moltbook。**基础层 + 涌现经济──
- **传统企业自动化 → CrewAI 或 LangGraph**(production de l'équipage, exploitation et exploitation)

### 2026 年技术前沿概览(Le résumé de l'état de l'art de 2026)

截至 2026 年 4 月, en matière de situation actuelle:

- **框架正在趋同（Frameworks are converging）。**MCP + A2A 支持已是基本门──交接语义是剩余的设计选择──
- **评估正在变得严谨（Evaluation is hardening）。**Le projet de loi sur les substances chimiques et les substances chimiques (CPC) est un projet de loi sur les substances chimiques et les substances chimiques.
- **生产失败率可以测量（Production failure rates are measurable）**Le marché de l'emploi est en train de devenir un marché de l'emploi.
- **成本是核心工程约束（Cost is the central engineering constraint）。**单任务代币 成本、每次交互实际耗时、彩虹部署开销──多智能体占据精度率、成本落后; ce poids est une décision commerciale──
- **监管是近期输入，而非背景顾虑（Regulation is a near-term input, not a background concern）。**L'action de la juridiction de compétence est en cours de déploiement en un seul cycle.

```figure
a5-orchestrator-scale
```

## 实际使用(Use It)

`outputs/skill-case-study-mapper.md`C'est une compétence, lire la conception de systèmes intelligents multiples proposés, en les cartographiant dans le cas le plus proche, en soulignant que le cas a déjà testé des décisions de conception.

## 交付上线(Viaillez le faire)

Principe de départ de la production de plusieurs organes intelligents en 2026:

- **从案例开始，而非从零开始（Start from a case study, not from scratch）。**选择 Anthropic Research / MetaGPT / OpenClaw 中最接近的案例并适配──
- **采用 MCP + A2A（Adopt MCP + A2A）。**跨框架可移植性有价值;协议支持免费──
- **以 SWE-bench Pro 或内部对应的 Pro 级基准测量（Measure against SWE-bench Pro or your internal Pro-equivalent）。**Verifié 已受污染──
- **支付验证税（Pay the verification tax）。**Les épreuves indépendantes consomment environ 20 à 30% du budget des jetons, en échange de la validité de la mesure.
- **对长时智能体采用彩虹部署（Rainbow deploy long-running agents）。**应预期数小时运行会成为常态──
- **阅读 WMAC 2026 与 MAST 后续研究（Read WMAC 2026 and the MAST follow-ups）。**领域发展很快――

## 练习(Les exercices)

1. 完整阅读 Anthropic Research 系统文章──指出将Opus 4 换成较小模型 (Temple Haiku 4) 后,会改变的三项设计决策──)
2. 阅读 MetaGPT 第34 节(arXiv:2308.00352)──将你在领域(非软件) un SOP 编码为角色提示──这个 SOP signifie combien de rôles?
3. 阅读 ChatDev(arXiv:2307.07924)。identifier le mécanisme de communication et de réalisation dans un système existant de nombreux êtres intelligents。
4. 阅读OpenClaw 和 Moltbook 相关内容── sélectionner un modèle de défaillance spécifique qui apparaîtra sous la dimension de groupe, mais qui ne apparaîtra pas dans les cinq systèmes intelligents── comment allez-vous vous défendre de l'ingénierie ?
5. 选择您目前的多智能体项目──三案例中, lequel est le plus proche?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Anthropic：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):监督者工作者生产参考。
- [MetaGPT：多智能体协作框架的元编程（Meta Programming for Multi-Agent Collaborative Framework）](https://arxiv.org/abs/2308.00352):SOP 角色分解。
- [ChatDev：用于软件开发的沟通智能体（Communicative Agents for Software Development）](https://arxiv.org/abs/2307.07924)Il y a aussi des échanges entre les deux pays.
- [MacNet：将基于角色的智能体扩展到 1000 多个（scaling role-based agents to 1000+）](https://arxiv.org/abs/2406.07155): basé sur l'expansion de DAG
- [维基百科上的 OpenClaw（OpenClaw on Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw):: 生态概览
- [WMAC 2026](https://multiagents.org/2026/):AAAI 2026 Programme de pont 多智能体协调研讨会。
- [LangGraph 文档（docs）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): produire des leaders de l'équipe
- [CrewAI 文档（docs）](https://docs.crewai.com/en/introduction): Basé sur le cadre du rôle.
