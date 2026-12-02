# 多会话交接(Multi-Sessions Handoff)

> A conversa está prestes a terminar, o trabalho não vai acontecer. O trabalho inteligente de uma hora se transforma em uma reunião de um minuto.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 34（仓库记忆），阶段 14 · 38（验证），阶段 14 · 39（审查者）
**Time:** 约 50 分钟

## Objectivos de aprendizagem)

- Identificar os 7 segmentos necessários para cada um dos seus contatos.
- A partir de trabalhos, produtos gerados, materiais de comunicação, não manual.
- Cortar um grande refrão para se adequar ao resumo da comunicação.
- 让下一次会话的第一动作具有确定性──

## 问题(O problema)

O próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo encontro foi aberto, o próximo, o próximo será realizado, o próximo, o próximo será o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, o próximo, ou será, o próximo, o próximo, ou será, o próximo, o próximo, ou será, o próximo, o próximo, ou será, ou será, ou será, ou será, o próximo, ou será, ou será, ou será, ou será, ou será, ou será, ou será, ou será, ou será, ou será, ou

 péssimo custo de comunicação, será pago repetidamente em cada sessão durante a duração da tarefa. A solução é gerar automaticamente um pacote de comunicação no final da sessão: mudar o que, por que mudar, tentar o que, falhar, restar o que, fazer o que for o próximo.

## 概念(O conceito)

```mermaid
flowchart LR
  State[agent_state.json] --> Generator[generate_handoff.py]
  Verdict[verification_report.json] --> Generator
  Review[review_report.json] --> Generator
  Feedback[feedback_record.jsonl] --> Generator
  Generator --> Handoff[handoff.md + handoff.json]
  Handoff --> Next[下一次会话]
```

### Cada envio contém sete campos.

| 字段 | 回答的问题 |
|-------|---------------------|
| `summary` | 用一段话说明完成了什么 |
| `changed_files` | 一眼看清差异 |
| `commands_run` | 实际执行了什么 |
| `failed_attempts` | 尝试过什么，为什么没成功 |
| `open_risks` | 下次会话可能遇到什么问题，严重度如何 |
| `next_action` | 下一次会话的第一个具体步骤 |
| `verdict_pointer` | 验证与审查报告的路径 |

`next_action`Só há um elemento essencial.`next_action`O documento é um relatório de estado, não é um comunicado.

### 交接通过生成,而非手写(As entregas são geradas, não escritas)

Handwriting de ligação em agitação é facilmente ignorado. O gerador lê o produto da plataforma de trabalho e o produto é exportado. A função do corpo inteligente é manter a plataforma de trabalho no gerador em um estado que possa ser generalizado, e não escrever resumos.

### 两种形式:人类可读与机器可读 (Duas formas: leitível pelo homem e leitível pela máquina)

 人工读取 `handoff.md`, Next inteligente carregamento `handoff.json`◊ Ambas provêm do mesmo produto de origem ◊若不一致,以 JSON 为准

### 反日志裁剪(Feedback log trimming)

- Não .`feedback_record.jsonl`Talvez haja centenas de artigos de registro. O pacote de contato só se mantém no último K 条, bem como em todos os artigos que não se regressam a zero.

### 留下干净状态 (Leave a clean state)

交接描述工作,干净状态使工作恢复, the two are not the same. Se a próxima reunião tiver apenas metade das diferenças aplicadas, o corpo inteligente esquece de limpar os documentos provisórios, o resto dos testes não executados, o teste será mais perfeito.`handoff.md`Também não tem valor. Os primeiros 10 minutos do próximo corpo inteligente serão usados para substituir o outro para recolher o resto, e não para construir.

Assim, a reunião não termina quando a função está disponível, mas quando o gerador está em condições de generalizar, a próxima reunião termina quando o estado de confiança está em vigor.

| 检查 | 干净意味着 | 不干净会阻止交接的原因 |
|-------|-------------|----------------------|
| 工作树 | 每项变更都已提交，或明确储藏并附备注 | 半应用的差异在下一个智能体看来像有意保留的工作 |
| 临时产物 | 没有遗留 `*.tmp`、草稿目录、调试打印或注释掉的代码块 | 多余文件污染差异和下一个智能体的理解 |
| 测试 | 全绿，或已在 `open_risks` 中点明失败的红色测试 | 未说明的失败会成为下一次会话踩中的陷阱 |
| 功能看板 | `feature_list.json` 状态反映现实（阶段 14 · 36） | 过时看板会引导下一次会话去做已完成工作 |
| 分支 | 位于预期分支，没有分离 HEAD，没有孤立分支 | 错误分支会让下一次会话的首个提交落错位置 |

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `clean_state.json`O processo de produção de produtos é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produtos, que é um processo de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção de produção, que é um processo de produção de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção de produção, é um processo de produção de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção de produção, que é um processo de produção de produção, que é um processo de produção de produção de produção, que é um processo de produção de produção de produção, é um processo de produção de produção, que é um processo de produção, que é um processo de produção de produção de produção, que é um processo de produção de produção, que é um processo de produção, e de produção de produção, e de produção de produção de produção de produção de produção de produção, e de produção de produção de produção, e de produção de produção de produção de produção de produção de produção, e de produção de produção de produção de produção, e de produção de produção de produção de produção de produção de produção, de produção de produção de produção, de produção de produção de produção de produção, de produção de produção de produção, de produção de produção de produção, de produção de produção de produção de produção de produção de produção, de produção de produção de produção de produção

```figure
wb-handoff-packet
```

## 动手实现(Construir)

`code/main.py`实现:

- Carreador,将状态,判定,审查,反汇总到一个`WorkbenchSnapshot`- Não.
- `generate_handoff(snapshot) -> (markdown, payload)`Função:
- 选器,选取最后 K 条反以及所有非零退出条目──
- 演示运行,在脚本旁写入 `handoff.md`和 `handoff.json`- Não.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:印的交接正文, bem como dois documentos no disco.

## 实际生产中模式 (patrões de produção em estado selvagem)

O Codex CLI、Claude Code 和 OpenCode são diferentes em termos de compressão; estruturação de um conjunto de relações é baseada em três elementos.

**压缩策略各异，交接包的结构定义（Schema）不变。**O código CLI POST /v1/responses/compact 返回服务端不透明 AES 数据块(OpenAI 模型的快速路径); o programa de regresso é ser local 交接摘要作为`_summary`O código aberto  em função do tempo oculto  em função do tempo gerou cinco títulos de resumo  em função do título  em função do tempo em função do tempo em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função do número de páginas  em função  em função do número de páginas  em função  em função  em função do número de página  em função  em função  em função  em função  em função  em função  em função  em função do número 

**新会话交接不是压缩（Compaction）。**压缩延长会话;交接妥善关闭当前会话并开下一个── Hermes Issue #20372(2026 年 4 月) afirmação é correta: quando a compressão inicial começa a diminuir a qualidade, o corpo inteligente deve escrever um esboço de simplificação de交接、 terminar a conversa, voltar a se recuperar no texto seguinte.

**每个分支和主题只保留一份当前交接。**O multi-inteligente coordenação por causa da situação de colapso e de ligação, em comparação com um modelo ruim, produz mais.`branch`- Não.`last_known_good_commit`E valor para`active | superseded | archived`de `status`过时交接归档; apenas o actual交接驱动下一次会话──

**在上下文预算达到 50–75% 前收尾，而非耗尽时。**O relatório, em cima do orçamento da empresa, 5075%  quando termina a conversa, é melhor do que 95%  quando o efeito é melhor.

## 实际应用(Use It)

Modelo de produção:

- **会话结束钩子（Session-end Hook）。**Usador fechar chat, operar, fazer o que for feito.`outputs/handoff/<session_id>/`- Não.
- **PR 模板。**O marcador do gerador também pode ser usado como um PR oficial.
- **跨智能体交接（Cross-agent Handoff）。**Usar um produto (Claude Code) Construir, reusar outro (Codex) Continuar.

交接包体积小、结构规整、生产成本低──节省成本随每次会议积累──

## 交付成果(Enviá-lo)

`outputs/skill-handoff-generator.md`产出适应项目产品路径的生成器、运行它的会话结束子,以及下一个智能体在启动时读取 `handoff.json`结构定义 (Schema)

## 练习(Exercícios)

1. 添加 `assumptions_to_validate`字段,列出构建者记录过但审查者评分未高于1 的每项假设──
2. Para a derrota e o sucesso, é preciso utilizar diferentes métodos de corte de resumo.
3. 加入给人工问题列表问题进入交接包而不是聊天消息的门是什么?
4. 让生成器等:运行两次生成相同交接包── quais conteúdos devem ser estabilizados para ser estabelecidos?
5. 添加 下一次会话前置条件部分,逐一列出行动前必须加载的产品──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 交接包（Handoff Packet） | “会话摘要” | 包含七个字段、同时具备 Markdown 与 JSON 形式的生成产物 |
| 下一步动作（Next Action） | “先做什么” | 启动下一次会话的一个具体步骤 |
| 反馈裁剪（Feedback Trim） | “日志摘要” | 最后 K 条记录，以及所有非零退出记录 |
| 状态报告（Status Report） | “我们做了什么” | 缺少 `next_action` 的文档；有用，但不是交接 |
| 判定指针（Verdict Pointer） | “凭据” | 指向验证与审查报告的路径，用于追溯 |

## 延伸阅读(Ler mais)

- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Codex Blog：Codex CLI 上下文压缩：架构、配置与长会话管理（Codex CLI Context Compaction: Architecture, Configuration, Managing Long Sessions）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/) POST /v1/resposta/compact
- [Justin3go：卸下沉重记忆，Codex、Claude Code、OpenCode 中的上下文压缩（Shedding Heavy Memories: Context Compaction in Codex, Claude Code, OpenCode）](https://justin3go.com/en/posts/2026/04/09-context-compaction-in-codex-claude-code-and-opencode) 三家产品压缩方式
- [JD Hodges：Claude 交接提示词，如何跨会话保留上下文（Claude Handoff Prompt: How to Keep Context Across Sessions，2026）](https://www.jdhodges.com/blog/ai-session-handoffs-keep-context-across-conversations/) CLAUDE.md + HANDOVER.md,5075% 上下文预算
- [Mervin Praison：管理多智能体编程会话交接，在新上下文中保持连续性（Managing Handoffs in Multi-Agent Coding Sessions: Fresh Context Without Losing Continuity）](https://mer.vin/2026/04/managing-handoffs-in-multi-agent-coding-sessions-fresh-context-without-losing-continuity/) Distribuição de sistemas
- [Hermes Issue #20372：压缩变得危险时自动交接到新会话（Automatic Fresh-session Handoff）](https://github.com/NousResearch/hermes-agent/issues/20372)
- [Hermes Issue #499：上下文压缩质量改进（Context Compaction Quality Overhaul）](https://github.com/NousResearch/hermes-agent/issues/499) Codex CLI 中面向交接的提示词
- [Microsoft Agent Framework：压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction)
- [OpenCode：上下文管理与压缩（Context Management and Compaction）](https://deepwiki.com/sst/opencode/2.4-context-management-and-compaction)
- [LangChain：智能体上下文工程（Context Engineering for Agents）](https://www.langchain.com/blog/context-engineering-for-agents)
- 阶段 14 · 34  生成器读取的状态文件
- 阶段 14 · 38  交接包指向的验证判定
- 阶段 14 · 39  纳入交接包的审查报告
