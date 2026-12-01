# Il y a aussi le "Multi-Sessions Handover".

> La réunion est terminée, le travail ne se fera pas. La réunion suivante, la première minute, sera terminée.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 34（仓库记忆），阶段 14 · 38（验证），阶段 14 · 39（审查者）
**Time:** 约 50 分钟

## Objectifs d'apprentissage)

- Identifier les sept éléments nécessaires à chaque communication.
- Les produits de travail sont générés en matière de communication, non écrits à la main.
- Il faut faire une grande coupe de journal pour correspondre à la synthèse.
- La première étape de la prochaine réunion est déterminante.

## 问题(Le problème)

La prochaine réunion ouvre, la prochaine réunion ouvre, la prochaine question est la suivante: où est-ce que tu as fait la dernière fois ? La réponse de la première personne est disparue. La prochaine personne explore la même chose, elle répète la même commande, elle répète la même question, elle se rétablit pendant 30 minutes.

 mauvais coût de communication, sera payé à nouveau dans chaque session pendant la durée de la tâche.  La solution est de générer automatiquement un paquet de communication à la fin de la session: modifié quoi, pourquoi modifié quoi, essayé quoi, échoué quoi, reste quoi, faire quoi la prochaine fois.

## 概念(Le concept)

```mermaid
flowchart LR
  State[agent_state.json] --> Generator[generate_handoff.py]
  Verdict[verification_report.json] --> Generator
  Review[review_report.json] --> Generator
  Feedback[feedback_record.jsonl] --> Generator
  Generator --> Handoff[handoff.md + handoff.json]
  Handoff --> Next[下一次会话]
```

### Chaque échange contient sept caractères.

| 字段 | 回答的问题 |
|-------|---------------------|
| `summary` | 用一段话说明完成了什么 |
| `changed_files` | 一眼看清差异 |
| `commands_run` | 实际执行了什么 |
| `failed_attempts` | 尝试过什么，为什么没成功 |
| `open_risks` | 下次会话可能遇到什么问题，严重度如何 |
| `next_action` | 下一次会话的第一个具体步骤 |
| `verdict_pointer` | 验证与审查报告的路径 |

`next_action`Il y a encore des choses qui manquent.`next_action`Le dossier, est le rapport d'état, pas le lien.

### 交接通过生成,而非手写(Les remises sont générées, pas écrites)

Le générateur lit les produits du générateur et les sorties du générateur. Le responsable de l'intelligence est de laisser le générateur dans un état généraliste, et non de rédiger un résumé.

### 两种形式:人类可读与机器可读 (Deux formes: lisible par l'homme et lisible par la machine)

  人工读取 `handoff.md`, un autre intelligent`handoff.json`◊ Les deux proviennent d'un même produit de source ◊ Si non consonne, en JSON 为准

### Réponse: Réponse:

- Je suis en train de le faire .`feedback_record.jsonl`Il peut y avoir des centaines d'articles de dossier. Les articles de livraison ne sont conservés que dans les derniers articles, ainsi que dans tous les articles de livraison.

### 留下干净 état (laissez un état propre)

Si la prochaine réunion est la même, il n'y a que la moitié des différences appliquées, les documents temporaires oubliés, les frais de réparation, les frais de réparation et les tests non encore effectués, il sera réépudié.`handoff.md`Il n'y a pas de valeur. Les dix premières minutes du prochain corps intelligent seront utilisées pour remplacer le dernier, et non pour construire; ce coût s'accumule dans chaque session pendant la durée de la tâche.

Ainsi, la réunion ne se termine pas à la fonction disponible, mais au travail du générateur capable de généraliser, la prochaine réunion peut être terminée à l'état de confiance.

| 检查 | 干净意味着 | 不干净会阻止交接的原因 |
|-------|-------------|----------------------|
| 工作树 | 每项变更都已提交，或明确储藏并附备注 | 半应用的差异在下一个智能体看来像有意保留的工作 |
| 临时产物 | 没有遗留 `*.tmp`、草稿目录、调试打印或注释掉的代码块 | 多余文件污染差异和下一个智能体的理解 |
| 测试 | 全绿，或已在 `open_risks` 中点明失败的红色测试 | 未说明的失败会成为下一次会话踩中的陷阱 |
| 功能看板 | `feature_list.json` 状态反映现实（阶段 14 · 36） | 过时看板会引导下一次会话去做已完成工作 |
| 分支 | 位于预期分支，没有分离 HEAD，没有孤立分支 | 错误分支会让下一次会话的首个提交落错位置 |

Élimination des émissions et des émissions`clean_state.json`Le processus de production est basé sur la simple transformation de l'arbre de travail. Il existe deux types de produits:

```figure
wb-handoff-packet
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- L'équipe de recherche et de recherche a été créée pour la première fois en décembre 2007.`WorkbenchSnapshot`Il y a une autre.
- `generate_handoff(snapshot) -> (markdown, payload)`函数。
- 选器, choisir le dernier K 条反 ainsi que tous les articles non-零退出.
- 演示运行, dans le scénario`handoff.md`et `handoff.json`Il y a une autre.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: imprimé du lien, ainsi que les deux documents sur le disque.

## 实际生产中的模式(Prouches de production dans la nature)

Le codex CLI、Claude Code 和 OpenCode sont différents en utilisant différents modes de compression;

**压缩策略各异，交接包的结构定义（Schema）不变。**Le codex CLI POST /v1/responses/compact 返回服务端不透明 AES 数据块(OpenAI 模型的快速路径); le programme de retour est en cours de développement 交接摘要作为`_summary`Le code de claude atteint 95% en appliquant les cinq étapes de compression progressive. Le code d'ouverture contient cinq titres de résumé de l'application.

**新会话交接不是压缩（Compaction）。**压缩延长会话;交接妥善关闭当前会话并开下一个──Hermes Issue #20372(2026 年 4 月) la déclaration est correcte: lorsque la compression de la terre commence à baisser en qualité, le corps intelligent devrait écrire un éclairage de la communication、 terminer la discussion, reprendre dans le nouveau texte.

**每个分支和主题只保留一份当前交接。**Les systèmes de coordination multi-intelligents sont en train de s'effondrer en raison de la mauvaise qualité du modèle.`branch`- Je suis là.`last_known_good_commit`et de la valeur`active | superseded | archived``status`过时交接归档; seulement le courant de communication est conduit à la prochaine réunion.

**在上下文预算达到 50–75% 前收尾，而非耗尽时。**Le rapport, dans le budget de la production de 5075%  lorsque la session est terminée, est meilleur que 95%  lorsque l'effet est meilleur.

## 实际应用(Utilisez-le)

Mode de production:

- **会话结束钩子（Session-end Hook）。**Utilisateur: Conférence sur le sujet`outputs/handoff/<session_id>/`Il y a une autre.
- **PR 模板。**Le marquage de l'équipement peut également être utilisé comme un article de presse.
- **跨智能体交接（Cross-agent Handoff）。**Avec un produit (Claude Code) Construire, refaire avec un autre (Codex) Continuer.

交接包体积小、结构规整、生产成本低──节省成本随每次会议积累──

## 交付成果(Envoyez-le)

`outputs/skill-handoff-generator.md`产出适应项目产品路径的生成器、运行它的会话结束子,以及下一个智能体在启动时读取的 `handoff.json`结构 defini (Schéma)

## 练习(Les exercices)

1. 添加 `assumptions_to_validate`字段,列出构建者记录过但审查者评分不高于1的每项假设──
2. Pour les échecs et les opérations passées, on utilise différents modes de coupe de résumé.
3. 加入给人工问题列表问题进入交接包而不是聊天消息的门是什么?
4. 让生成器等:运行两次生成相同交接包── Quels sont les contenus qui doivent être stabilisés pour être établis ?
5. 添加 下一次会话前置条件部分,逐一列出行动前必须加载的产品──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 交接包（Handoff Packet） | “会话摘要” | 包含七个字段、同时具备 Markdown 与 JSON 形式的生成产物 |
| 下一步动作（Next Action） | “先做什么” | 启动下一次会话的一个具体步骤 |
| 反馈裁剪（Feedback Trim） | “日志摘要” | 最后 K 条记录，以及所有非零退出记录 |
| 状态报告（Status Report） | “我们做了什么” | 缺少 `next_action` 的文档；有用，但不是交接 |
| 判定指针（Verdict Pointer） | “凭据” | 指向验证与审查报告的路径，用于追溯 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Codex Blog：Codex CLI 上下文压缩：架构、配置与长会话管理（Codex CLI Context Compaction: Architecture, Configuration, Managing Long Sessions）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/) POST /v1/ réponses/compact avec indiens
- [Justin3go：卸下沉重记忆，Codex、Claude Code、OpenCode 中的上下文压缩（Shedding Heavy Memories: Context Compaction in Codex, Claude Code, OpenCode）](https://justin3go.com/en/posts/2026/04/09-context-compaction-in-codex-claude-code-and-opencode) 三家产品压缩方式
- [JD Hodges：Claude 交接提示词，如何跨会话保留上下文（Claude Handoff Prompt: How to Keep Context Across Sessions，2026）](https://www.jdhodges.com/blog/ai-session-handoffs-keep-context-across-conversations/) CLAUDE.md + HANDOVER.md,5075% 上下文预算
- [Mervin Praison：管理多智能体编程会话交接，在新上下文中保持连续性（Managing Handoffs in Multi-Agent Coding Sessions: Fresh Context Without Losing Continuity）](https://mer.vin/2026/04/managing-handoffs-in-multi-agent-coding-sessions-fresh-context-without-losing-continuity/) Répartition du système
- [Hermes Issue #20372：压缩变得危险时自动交接到新会话（Automatic Fresh-session Handoff）](https://github.com/NousResearch/hermes-agent/issues/20372)
- [Hermes Issue #499：上下文压缩质量改进（Context Compaction Quality Overhaul）](https://github.com/NousResearch/hermes-agent/issues/499) Code CLI 中面向交接的提示词
- [Microsoft Agent Framework：压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction)
- [OpenCode：上下文管理与压缩（Context Management and Compaction）](https://deepwiki.com/sst/opencode/2.4-context-management-and-compaction)
- [LangChain：智能体上下文工程（Context Engineering for Agents）](https://www.langchain.com/blog/context-engineering-for-agents)
- 阶段 14 · 34  生成器读取的状态文件
- 阶段 14 · 38  交接包指向的验证判定
- 阶段 14 · 39  纳入交接包的审查报告
