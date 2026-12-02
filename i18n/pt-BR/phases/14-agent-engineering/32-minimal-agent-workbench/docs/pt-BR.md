# 最小智能体工作台 ((O Minimal Agente de Trabalho)

> A última plataforma útil é composta por três documentos: routers de instruções, documentos de estado, painéis de tarefas, tudo o resto está sobre ela. Se o armazém não conseguir suportá-lo, nenhum modelo pode salvá-lo.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 31（有能力的模型为什么仍然失败）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- 定義構成最小可行工作台の三文件── definição de três documentos que constituem o mínimo possível de trabalho.
- Explicar o porquê de um routers ser melhor do que um único.`AGENTS.md`- Não.
- Construir um corpo inteligente por cada rodada de leitura, fim de tempo de escrita de documentos de estado.
- Construir não depende do chat 史、可跨会话保留工作的任务板──

## 问题(O problema)

Num grupo de mais de 3000 pessoas.`AGENTS.md`搭建工作台,并宣告完成──模型加载后忽略无法概括的部分,过去缺失工作台支能力(Workbench Surfaces) ainda não está preenchido, fracaso também assim ocorre──

Você precisa de reversão para fazer. Os pequenos documentos raiz só estão relacionados quando o corpo inteligente será encaminhado para o nível profundo dos documentos.

Três documentos, cada um com suas funções. Cada um é suficiente para ser lido, para depois ser desenvolvido em um sistema real.

## 概念(O conceito)

```mermaid
flowchart LR
  Agent[智能体循环] --> Router[AGENTS.md]
  Router --> State[agent_state.json]
  Router --> Board[task_board.json]
  State --> Agent
  Board --> Agent
```

### AGENTS.md é um roteador, não um manual)

- Muito bem .`AGENTS.md`很短,将智能体指向:

- O que é que se passa?
- O que há de mais?
- Regras do nível:`docs/agent-rules.md`- Não.
- 验证命令:如何知道工作有效──

O conteúdo de longa duração é colocado em arquivos de nível mais profundo, apenas quando necessário para ser carregado.

### agent_state.json é o sistema de registro)

status contém ID de tarefa ativa  modificação de arquivo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

O estado é colocado em um arquivo, pois o histórico do chat não é confiável.

### task_board.json é a fila)

任务板承载所有任务, estado为 `todo | in_progress | done | blocked`◊ estado em aberto, o corpo inteligente tira o trabalho desta fila; se você quer saber se o corpo inteligente avança conforme o plano, também consulte esta fila.

O "taskboard" tem identificação de "target" e "responsável".`builder`- Não.`reviewer`Ou `human`O quadro de tarefas está destinado a manter uma pequena escala: quando ultrapassa uma tela, é planejado o problema, não o quadro de tarefas.

### 三个文件是下限,不是上限(Três arquivos são o chão, não o teto)

O curso posterior aumenta o alcance de acordos, controladores, certificados, restrições, revisores, e entrevistas.

```figure
wb-three-files
```

## 动手实现(Construir)

`code/main.py`Para escrever o mínimo de trabalho em armazém, exibição de um único ciclo de execução:

1. 读取 `agent_state.json`- Não.
2. status为空时, de `task_board.json`- Não. - Não.
3. 修改范围内的一个文件──
4. - Não, não.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在自身旁边创建 `workdir/`, escrever três documentos, executar uma rodada e imprimir diferença.

## 实际应用(Use It)

Entre os produtos de produção inteligente, também surgem três documentos com nomes diferentes:

- **Claude Code：** `AGENTS.md`Ou `CLAUDE.md`Como um roteador,`.claude/state.json`式存储保存状态, 子承担任务板作用──
- **Codex / Cursor：**工作区规则作为路由器,会话记忆作为状态,聊天侧的排队任务作为任务板──
- **自定义 Python 智能体：**É o que acabaste de escrever.

名称会变, estrutura não muda。

## Modelo de produção em silêncio)

Em minimas trabalhas, são colocados três modelos, para se adaptar a um depósito de material único.

**嵌套 `AGENTS.md`，最近者优先。**O OpenAI principal armazém distribuído em 88  `AGENTS.md`文件,每个子组件一份;;Codex、Cursor、Claude Code、Copilot 都从工作文件到仓库根目录遍历,拼接沿途找到的每一段 `AGENTS.md`△子目录文件扩展根文件──Codex 增加 `AGENTS.override.md`O mecanismo de cobertura é limitado ao Codex, através do qual os trabalhos de trabalho devem ser evitados.`AGENTS.md`带来相当于从海库 升级到Opus 的质量升级;最差的则比完全没有文件更糟.

**看似覆盖全面也必须拒绝的反模式。** Konflikt instruções vai fazer que o inteligente transforme silenciosamente do modo de interagem para o modo de gênero  ICLR 2026 AMBIG-SWE: resolução de 48,8%  para 28%); deve ser numerado definir prioridade, e não planejado em cima de cima.  Não executar instruções de não-verificação estilo regras, como seguir Google Python 风格指南, vai fazer que o inteligente elabore conclusões de conformidade; cada条风格规则都应配准确的检查命令.

**跨工具符号链接。**单个根文件加符号链接(`ln -s AGENTS.md CLAUDE.md`- Não.`ln -s AGENTS.md .github/copilot-instructions.md`- Não.`ln -s AGENTS.md .cursorrules`), deixe cada código inteligente usar o mesmo facto fonte.`nx ai-setup`De uma configuração automática para Claude Code、Cursor、Copilot、Gemini、Codex、OpenCode  completar esta configuração。

## 交付成果(Enviá-lo)

`outputs/skill-minimal-workbench.md`Para qualquer novo armazém gerar três documentos`AGENTS.md`- Não, não.`agent_state.json`, bem como a inicialização dos projectos em curso.`task_board.json`- Não.

## 练习(Exercícios)

1. Por`agent_state.json`添加 `last_run`时间── Se o documento for superior a 24 horas, a menos que o transportador confirme, então recuse a execução──
2. Por missão`priority`字段, modificação do recebedor, sempre escolher a mais alta prioridade `todo`- Não.
3. - Não .`task_board.json`迁移到JSON Lines, cada tarefa一行, fazer o controle de versão diferença clara。
4. 编写 `lint_workbench.py`- Não .`AGENTS.md`80  行或引用不存在文件时失败.
5. 判断失失三文件中最大伤害是哪个,并论证──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 路由器（Router） | `AGENTS.md` | 将智能体指向深层文档和文件的简短根文件 |
| 状态文件（State file） | “笔记” | 机器可读的当前位置记录，每轮写入 |
| 任务板（Task board） | “待办清单” | 带状态、负责人、验收标准的 JSON 工作队列 |
| 权威记录系统（System of record） | “事实来源” | 聊天消失后，工作台视为权威的文件 |

## 延伸阅读(Ler mais)

- [agents.md：开放规范（The open spec）](https://agents.md/): foi Cursor、Codex、Claude Code、Copilot、Gemini、OpenCode  Adopção
- [Augment Code《好的 AGENTS.md 相当于模型升级，坏的比没有文档还糟》（A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files):质量提升测量
- [Blake Crosley《AGENTS.md 模式：什么真正改变智能体行为》（AGENTS.md Patterns: What Actually Changes Agent Behavior）](https://blakecrosley.com/blog/agents-md-patterns)O que é eficaz, o que é inefficiente
- [Datadog Frontend《用 AGENTS.md 引导单体仓库中的 AI 智能体》（Steering AI Agents in Monorepos with AGENTS.md）](https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0):嵌套 prática de prioridade
- [Nx 博客《教 AI 智能体如何在单体仓库中工作》（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills)A partir de uma única fonte para seis tipos de ferramentas de geração de configuração
- [The Prompt Shelf《AGENTS.md 最佳实践：结构、范围和真实示例》（AGENTS.md Best Practices: Structure, Scope, and Real Examples）](https://thepromptshelf.dev/blog/agents-md-best-practices/)O que é que é o que é?
- [Anthropic，Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- No capítulo 14 , o seguinte:
- 第 14 阶段 · 34: 本课预先介绍的持久状态结构定义(Schema)
