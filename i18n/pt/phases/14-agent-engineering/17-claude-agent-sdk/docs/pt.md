# 库形式的执行框架:子智能体与会话存储 (O Arnes como uma Biblioteca)

> Pode ser usado como um quadro de execução (arsenal), fornecendo ferramentas internas, utilizadas em crianças, filhos, filhos, filhos, etc.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 10（技能库）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 解释 Antropic Client SDK (primal API) e Claude Agent SDK (envio de um quadro de execução)
- 描述子智能体 (subgênito) 的并行化与上下文隔离作用,以及何时使用它们──
- 列出 Python SDK 的会话存储接口(`append`- Não.`load`- Não.`list_sessions`- Não.`delete`- Não.`list_subkeys`), explicação `--session-mirror`O que é que isso significa?
- Usar o padrão de biblioteca para implementar um quadro de execução, contendo ferramentas embutidas, com sub-inteligência de criação, ciclo de vida, e armazenamento de conversação,

## 问题(O problema)

O primeiro é que a tecnologia de aprendizagem é uma ferramenta de aprendizagem, que é uma ferramenta de aprendizagem, que é uma ferramenta de aprendizagem e aprendizagem.

## 概念(O conceito)

### 客户端 SDK vs.智能体 SDK(Cliente SDK vs. Agente SDK)

- **客户端 SDK（Client SDK，`anthropic`）。**O código de código é o código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de.
- **智能体 SDK（Agent SDK，`claude-agent-sdk`）。**Intro-tool Execução MCP Conexão 子子子智能体 criação e armazenamento de conversação.

### Input Tool (ou ferramentas incorporadas)

O SDK 开箱即用地 fornece 10 várias ferramentas, incluindo documentos read- write、Shell、grep、glob、网页获取等──自定义工具通过标准的工具结构定义(Schema)

### 子智能体(Subbagentes)

O Antropic 文档说明了两种用途:

1. **并行化（Parallelization）。**Não é possível fazer uma tarefa independente.
2. **上下文隔离（Context isolation）。**子智能体 utiliza suas respectivas janelas de texto acima e abaixo, apenas os resultados retornam ao editor, mantendo o orçamento do editor acima e abaixo.

Python SDK Recent期增加了 `list_subagents()`- Não.`get_subagent_messages()`, para leitura de conversas de seus corpos inteligentes.

### 会话存储 ( loja de sessões)

协议与TypeScript对齐:

- `append(session_id, message)`- Não, não.
- `load(session_id)`A recuperação do diálogo.
- `list_sessions()`É uma conversa.
- `delete(session_id)`O que é que você tem a ver com o seu corpo?
- `list_subkeys(session_id)`O que é que é o "Smart" ?

`--session-mirror`(CLI 标志) em diálogo registros fluidos de produção, quando o seu reflexo para documentos externos, para que调试.

### - Não, não.

Registro de ciclo de vida:

- `PreToolUse`- Não.`PostToolUse`O seu papel é o de um grupo de empresas.
- `SessionStart`- Não.`SessionEnd`: inicialização e limpeza
- `UserPromptSubmit`: em modelo ver o usuário antes de processar o seu ingresso.
- `PreCompact`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- `Stop`O corpo inteligente saiu de um lado para o outro.
- `Notification`Por via de viagem.

Pro-flow de trabalho (→ Referência em curso do curso do 14o ciclo) e sistemas similares através de

### W3C 追踪上下文(W3C contexto de rastreamento)

调用方当前活跃的OTel 跨度通过W3C 追踪上下文头传播到CLI 子进程── todo o processo de execução de vários processos aparece no final como o mesmo track──

### Claude Gerenciou Agentes

托管替代方案 测试版请求头 `managed-agents-2026-04-01`•■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

### 模式的失效点 ((onde este padrão vai mal)

- **子智能体过量创建（Subagent over-spawn）。**Para 100 micro-tarefas criar 100 unidades inteligentes, distribuir e distribuir, deve ser transformado em loteamento.
- **钩子膨胀（Hook creep）。**Cada equipa aumenta o tempo, o tempo de iniciação aumenta o tempo de revisao.
- **会话膨胀（Session bloat）。**O volume aumenta, o volume aumenta.`list_sessions`Com estratégias de transição.

```figure
ae-subagent-isolation
```

## 动手实现(Construir)

`code/main.py`O uso de padrões de biblioteca realizou a forma básica do SDK:

- `Tool`- Não.`ToolRegistry`,内置 `read_file`- Não.`write_file`- Não.`list_dir`- Não.
- `Subagent`O que é que é o resultado?
- `SessionStore`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- `Hooks`- Não .`pre_tool_use`- Não.`post_tool_use`- Não.`session_start`- Não.`session_end`- Não.
- 演示: 主智能体并行创建 3 个相互隔离的子智能体,汇总结果并持久化会话──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪展示子智能体的上下文隔离(编排器上下文大小保持有界) 子执行和会话持久化──

## 实际应用(Use It)

- **Claude Agent SDK**O código de Claude é um código de execução de um sistema de aplicação de um código de código de Claude.
- **Claude Managed Agents**O que é um trabalho de longa duração?
- **OpenAI Agents SDK**(§ 16 课): face­tiver a produtos do mesmo tipo como o de OpenAI.
- **LangGraph + 自定义工具**• adaptar-se melhor à situação de utilização de um modelo de estado de máquina.

## 交付成果(Enviá-lo)

`outputs/skill-claude-agent-scaffold.md`Para Claude Agent SDK  aplicação de construção de estrutura, incluindo os sistemas inteligentes 子、会话存储、MCP 服务器挂载和W3C 追踪传播──

## 练习(Exercícios)

1. Adicionar um criador de inteligência, vai 20 tarefas em lote, cada lote vai executar 5 tarefas criando um criador de inteligência em comparação com cada tarefa, em comparação com um criador de inteligência,
2.  realização `PreToolUse`- Não, não.`write_file`调用限速: cada reunião por minuto 5 times.
3. 接入 `list_subkeys`O que é um bloco de fundo?
4. Vai transpor o processo de experimentação para a realidade.`claude-agent-sdk`Python 包──工具注册 Há quais alterações?
5. Claude Agentes gerenciados 文档... em que circunstâncias vai mudar de auto-administrador para administrador?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体 SDK（Agent SDK） | “库形式的 Claude Code” | 执行框架（Harness）的组成：工具、MCP、钩子、子智能体和会话存储 |
| 子智能体（Subagent） | “子代理” | 独立上下文、独立预算；结果逐层返回 |
| 会话存储（Session store） | “对话数据库” | 持久化、加载、列出、删除对话轮次，并级联处理子智能体 |
| 钩子（Hook） | “生命周期回调” | 覆盖工具前后、会话、提示词提交、压缩及停止 |
| W3C 追踪上下文（W3C trace context） | “跨进程追踪” | 父跨度传播到 CLI 子进程 |
| Managed Agents | “托管执行框架（Harness）” | 由 Anthropic 托管的长时间异步工作 |
| `--session-mirror` | “对话记录镜像” | 将流式产生的会话轮次写入外部文件 |
| MCP 服务器（MCP server） | “工具接口” | 挂载到智能体的外部工具或资源来源 |

## 延伸阅读(Ler mais)

- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)O código de Claude é:
- [Anthropic《使用 Claude Agent SDK 构建智能体》（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk): modo de produção
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)O programa de gestão
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/): para o tratamento
