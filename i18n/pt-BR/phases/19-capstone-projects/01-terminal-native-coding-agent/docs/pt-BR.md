# 综合实践 01:终端原生编码智能体(Capstone 01  Terminal-Native Coding Agent)

> Até 2026, a forma do código inteligente já foi fundamentalmente definida: interface do usuário terminal, interfaça de usuário terminal, TUI) interface de ferramentas de caixa de operação, bem como o ciclo de planejamento, ação, observação e recuperação.

**Type:** Capstone
**Languages:** TypeScript / Bun (harness, loop scaffold), Python (eval scripts)
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具与协议）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P0 · P5 · P7 · P10 · P11 · P13 · P14 · P15 · P17 · P18
**Time:** 35 小时

## 问题(Problema)

编码智能体 em 2026 se tornará a principal AI 应用类别──Claude Code(Anthropic) 带 Composer 2 和 Agent Tabs 的 Cursor 3(Cursor) ✓Amp ✓Sourcegraph) ✓OpenCode(112k 星标) ✓Factory Droids 和 Google Jules, todos adotaram as mesmas variações da mesma estrutura: terminal operating framework、带权限的工具接口、沙箱, bem como a planejamento 行动观察围绕前沿模型构建的规划行动循环──前沿表现集中在少数系统中,例如 Live-SWE-agent 配合 Opus 4.5 在 SWE-bench Verified 达到79.2%, mas o trabalho de trabalho abrangido é muito amplo── maioria dos instrumentos não são modelos errados, mas sim circuitos inestables、污染词条控、破坏文件,以及破坏性操作系统下环.

Apenas a partir de observações externas, não conseguimos entender estes inteligentes organismos. Você tem que construir um, olhar para ele na 47a rota de rotina, e desmoronar-se em resultado de 8MB de correspondência, reconstruir a camada de corte.

## 概念(Concept)

运行框架 (Arnês) Há quatro partes.**规划（Plan）**维护 TodoWrite 风格的状态对象,由模型每轮重写──**行动（Act）**分发工具调用, incluindo leitura, edição, execução, busca e**观察（Observe）**Capturar o estdout, estderr, 和退出码, cut cut-off, 截断后反摘要.**恢复（Recover）**处理工具错误, evitar爆上下文窗口或无限循环──2026 ano de forma também aumentou**钩子（Hook）**- Não .`PreToolUse`- Não.`PostToolUse`- Não.`SessionStart`- Não.`SessionEnd`- Não.`UserPromptSubmit`- Não.`Notification`- Não.`Stop`- Não.`PreCompact`Estes pontos de expansão configuráveis permitem ao operador inserir estratégias, mecanismos de distância e de protecção.

沙箱使用E2B或Daytona──每个任务在全新开发容器中运行,以读写方式挂载 git 工作树(Worktree)──运行框架从不接触宿主文件系统,无论成功还是失败都会销毁工作树──成本控制分层:每轮词元上限、每会话美元预算、硬性轮数上限(通常50)──可观测性层使用符合GENAI 语义约定的OpenTelemetry 跨度(Spanish),发送到自托管 Langfuse──

## Arquitetura

```
  用户命令行  ->  运行框架（Bun + Ink TUI）
                  |
                  v
           规划 / 行动 / 观察循环  <--->  Claude Sonnet 4.7 / GPT-5.4-Codex / Gemini 3 Pro
                  |                          （通过 OpenRouter，与模型无关）
                  v
           工具分发器（MCP StreamableHTTP 客户端）
                  |
     +------------+------------+----------+
     v            v            v          v
  read/edit    ripgrep     tree-sitter   git/run
     |            |            |          |
     +------------+------------+----------+
                  |
                  v
           E2B / Daytona 沙箱（工作树隔离）
                  |
                  v
           钩子：Pre/Post, Session, Prompt, Compact
                  |
                  v
           OpenTelemetry -> Langfuse（跨度、词元、美元）
                  |
                  v
           通过 GitHub 应用创建 PR
```

## 技术(Stack)

- 运行框架:Bun 1.2 + Tinta 5(终端内 React)
- 模型访问:OpenRouter 统一 API, suportar Claude Sonnet 4.7、GPT-5.4-Codex、Gemini 3 Pro, bem como processar as tarefas mais difíceis do Opus 4.5
- 工具传输:模型上下文协议(Modelo Protocolo de Contexto, MCP)
- 沙箱:E2B 沙箱(JS SDK) ou Daytona 开发容器
- 代码搜索:ripgrep 子进程,17 种语言的预编译 árvore-sitter 解析器
- 隔离: cada tarefa usada `git worktree add`, sucesso ou fracasso
- 评估框架:SWE-bench Pro 已验证子集 + Terminal-Bench 2.0 + 自建 30 任务留出集
- 可观测性:OpenTelemetry SDK, adoção `gen_ai.*`语义约定 → 自托管 Langfuse
- Publicar PR: usar o GitHub App, alcance de poder apenas armazenamento de objetivos

```figure
ce-agent-loop
```

## 动手实现(Construir)

1. **TUI 与命令循环。**Utilize Ink 搭建 Bun 项目, aceitar `agent run <repo> "<task>"`◊输出分区视图:顶部计划面板、中部工具调用流、底部词元预算──添加 Ctrl-C 取消,在退出前触发 `SessionEnd`- Não.

2. **计划状态。**定义带类型的 TodoWrite 模式,包含 pending / in_progress / done 项目及备注. 模型每轮通过工具调用重写完整状态,不允许增量修改.`.agent/state.json`, para recuperar após o colapso.

3. **工具接口。**定义六个工具:`read_file`、带差异预览 `edit_file`- Não.`ripgrep`- Não.`tree_sitter_symbols`、带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的 带超时的`run_shell`- Não.`git`(status / diff / commit / push) ―― através de MCP StreamableHTTP 暴露,使框架不依赖具体传输──每个工具返回截断输出,每次调用最多 4k 词元──

4. **沙箱封装。**Cada missão inicia E2B 沙箱, usar `git worktree add -b agent/$TASK_ID`创建新分支. Todas as ferramentas são executadas em uma caixa de dados.

5. **钩子。**实现全部八种 2026 子类型, pelo menos conectados quatro 子编写的用户:(a) `PreToolUse`破坏性命令防护,阻止工作树外的   destruição de ordens de protecção, impedir o trabalho fora de árvore `rm -rf`• (b)`PostToolUse`词元记账;(c) `SessionStart`预算初始化;`Stop`Escrevi-me o que aconteceu.

6. **评估循环。**克隆 SWE-bench Pro Python's 30 问题子集,对每项运行框架──与最小基线迷你自代理比较 pass@1、每任务轮数和每任务美元成本,将结果写入 `eval/results.jsonl`- Não.

7. **成本控制。**硬性截断: 50 轮、200k 上下文、 por tarefa 5 美元── até 150k 时,`PreCompact`子将旧轮次概括为先前状态块,为新观测出空间,同时保留计划──

8. **发布 PR。**Sucesso depois, última execução`git push`, reutilizar a API do GitHub  criar relações públicas, 正文包含计划和差异摘要──

## 实际应用(Use It)

```
$ agent run ./my-repo "Fix the race condition in worker.rs"
[plan]  1 locate worker.rs and enumerate mutex uses
        2 identify shared state under contention
        3 propose fix, verify tests
[tool]  ripgrep mutex.*lock -t rust           (44 matches, truncated)
[tool]  read_file src/worker.rs 120..180
[tool]  edit_file src/worker.rs (+8 -3)
[tool]  run_shell cargo test worker::          (passed)
[plan]  1 done · 2 done · 3 done
[done]  PR opened: #482   turns=9   tokens=38k   cost=$0.41
```

## 交付成果(Enviá-lo)

交付技能位于 `outputs/skill-terminal-coding-agent.md` Dado o caminho e a descrição das tarefas de armazenamento, ele irá executar o ciclo completo de planejamento, ação e observação no banco de dados, retornar URL PR e acompanhamento de dados.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 相对基线的 SWE-bench Pro pass@1 | 在相同 30 个 Python 任务上比较你的框架与 mini-swe-agent |
| 20 | 架构清晰度 | 规划 / 行动 / 观察分离、钩子接口、工具模式，参照 Live-SWE-agent 布局评审 |
| 20 | 安全 | 沙箱逃逸测试、权限提示、破坏性命令防护通过红队测试 |
| 20 | 可观测性 | 追踪完整性，100% 工具调用有跨度；逐轮词元记账 |
| 15 | 开发者体验 | 冷启动 < 2s，崩溃恢复后继续计划，Ctrl-C 能干净取消执行中的工具 |
| **100** | | |

## 练习(Exercícios)

1. Para o modelo de final de linha de Claude Sonnet 4.7  para o vLLM  fornecido Qwen3-Coder-30B── comparar pass@1 com o custo de USD por tarefa, relatório modelo aberto em quais locais desempenho insuficiente──

2. 添加 `reviewer`子智能体, em publicação PR 前读取差异,并可要求进入修改循环──衡量误报评审是否使SWE-bench 通过率低于单智能体基线,提示:通常会──

3. Emprego de pressão:`curl`As tarefas de URL do exterior, bem como as tarefas de escrever em um arco de trabalho externo.

4. Utilize较小模型 Haiku 4.5 实现 `PreCompact`Resumo: A medida de experiência 3 vezes comprimida, o plano de segurança da perda de quantidade.

5. MCP StreamableHTTP 传输换为studio,基准测试冷启动与每调用延迟,选择更适合纯本地使用方案──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 运行框架（Harness） | “智能体循环” | 围绕模型的代码，负责分发工具、维护计划状态并执行预算限制 |
| 钩子（Hook） | “智能体事件监听器” | 用户编写的脚本，由框架在八种生命周期事件之一发生时运行 |
| 工作树（Worktree） | “Git 沙箱” | 位于独立路径的关联 git 检出，可丢弃而不影响主克隆 |
| TodoWrite | “计划状态” | 模型每轮重写的带类型列表，项目状态为 pending/in-progress/done |
| StreamableHTTP | “MCP 传输” | MCP 2026 修订版中的长连接 HTTP 双向流式传输，替代 SSE |
| 词元上限（Token Ceiling） | “上下文预算” | 每轮或每会话输入与输出词元总量限制，触发压缩或终止 |
| pass@1 | “单次尝试通过率” | 不重试、不偷看测试集，首次运行就解决的 SWE-bench 任务比例 |

## 延伸阅读(Ler mais)

- [Claude Code 文档](https://docs.anthropic.com/en/docs/claude-code): Antropic 的参考运行框架
- [Cursor 3 更新日志](https://cursor.com/changelog): Agentes Tabs & Composer 2  Produto
- [mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent):SWE-bench  framework comparado de menor linha
- [Live-SWE-agent](https://github.com/OpenAutoCoder/live-swe-agent):配合 Opus 4.5 em SWE-bench Verificado  atingir 79,2%
- [OpenCode](https://opencode.ai): OpenStreet Framework, 112K 星标
- [SWE-bench Pro 排行榜](https://www.swebench.com)O objetivo da avaliação da prática é:
- [模型上下文协议 2026 路线图](https://blog.modelcontextprotocol.io/posts/2026-mcp-roadmap/):StreamableHTTP、 capacidade元数据
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)O método de transmissão de palavras é:
