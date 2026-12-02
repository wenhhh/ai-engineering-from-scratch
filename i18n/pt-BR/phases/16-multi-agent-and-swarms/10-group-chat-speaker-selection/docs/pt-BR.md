# 群聊与发言者选择(Catalha de grupo e Seleção de oradores)

> O grupo AG2 foi o primeiro grupo de grupos a ser criado em uma plataforma de intercâmbio de redes sociais, com o objetivo de criar um novo modelo de comportamento de eventos. A Microsoft transformou o modelo de manutenção do sistema em um modelo de gestão de eventos em 2026 e tornou-se o seu principal componente no sistema de redes sociais.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problema)

工作流已知时,静态图 (图) 长图) muito adequado. Mas o diálogo real não é estático. O editor às vezes pergunta a um revisor, às vezes pergunta a um pesquisador, às vezes pergunta ao autor.

É o que o AutoGen GroupChat faz.

## 概念(Concept)

### 结构(A forma)

```
              ┌─── 共享消息池 ─────┐
              │   m1  m2  m3  ...  │
              └─────────┬──────────┘
                        │（所有人读取全部消息）
      ┌─────────┬───────┼─────────┬─────────┐
      ▼         ▼       ▼         ▼         ▼
   智能体 A  智能体 B 智能体 C  智能体 D  选择器
                                             │
                                             ▼
                                     “下一发言者 = C”
```

Cada corpo inteligente vê todas as notícias.

### 三种选择器 ((Os três sabores selectores)

**轮询（Round-robin）。**固定循环、确定性──随 N 线性扩展, mas ignorar sobre a seguinte: mesmo discutir o revisão legal, também será rotada para o editor──

**LLM 选择（LLM-selected）。**调用 LLM 读取近期消息池,返回最适合的下一位发言人──感知上下文但慢,每轮多次 LLM 调用──这是AutoGen's默认方式──

**自定义（Custom）。**按需编写Python 函数──常见做法是LLM 选择加底规则,如编码者后总让验证者发言──

### A API do Agente Conversable (A API do Agente Conversable)

```
agent = ConversableAgent(
    name="coder",
    system_message="You write Python.",
    llm_config={...},
)
chat = GroupChat(agents=[coder, reviewer, tester], messages=[])
manager = GroupChatManager(groupchat=chat, llm_config={...})
```

`GroupChatManager`持有选择机──智能体完成一轮后,管理器调用选择机返回下一个智能体,循环直至终止条件成立──

### 终止(Terminação)

Três tipos de comportamento:

- **最大轮数。**总轮数硬上限──
- **“TERMINATE”词元。**O sistema inteligente pode enviar mensagens, o gerente pode ver e parar.
- **目标达成检查。**Cada rodada de operação de teste de peso, termina depois de terminar o chat.

### 谱系:分支与合并(Línea: garfos e fusões)

No início de 2025, a Microsoft começou a reescrever drasticamente o modelo de comportadores de eventos AutoGen ((v0.4) ⋅ comunidade vai GroupChat do AutoGen v0.2 语义分支为 AG2, retendo os primeiros usuários já integrados API⋅

Em 2026 a 2 de Fevereiro, a Microsoft anunciou o AutoGen 转入维护模式, event drivers behaviorator模型并入 **Microsoft Agent Framework**(Rc, atual com Kernel Semantic 合并) ――GroupChat 概念在两条路线都保留,但实现细节不同──兼容 v0.2 的代码应优先选 AG2 为上游──

### GrupoChat 何時适合(Quando o GrupoChat se encaixa)

- **涌现式对话。**Não quero conectar-me antes de tudo.
- **角色混合任务。**编码者问研究员,研究员问档案员,档案员再问编码者,流程不是有向无环图 (documentation) 
- **探索式解题。**Como se fosse uma reunião de tempestade, mas não uma reunião de montagem.

### 何时失败 (quando falha)

- **严格确定性。**LLM 选择器可能不一致,相同提示词在不同运行中选出不同发言人──
- **迎合级联（Sycophancy cascade）。**O corpo inteligente é o mais confiante dos falantes, precisa de um suporte.
- **上下文膨胀（Context bloat）。**Cada corpo inteligente lê todas as notícias, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 10 voltas, 1 voltas, 1 voltas, 1 voltas, 1 voltas, 1 voltas, 1 voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas, voltas
- **热点发言者（Hot speakers）。**选择器偏爱某智能体专长,导致其主导对话── introduzir um balanço de palavras 

### 群聊与监督者 (grupos de conversação contra supervisor)

O mesmo original, configuração diferente:

- 监督者: 一智能体规划,其他执行──选择器就是问规划者该做什么──
- 群聊: todos os inteligentes, etc, selecionador é o papel da função de compartilhamento de poço.

两者都使用第04 课的四原语──群聊默认 LLM 选择式编排和完整消息池共享状态──

```figure
swarm-speaker
```

## 动手实现(Construir)

`code/main.py`Usar o padrão de base para implementar o Grupo Chat.`TERMINATE`O que é que eu faço?

演示印两种变体的对话记录和选择器决策轨迹──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-groupchat-selector.md`Para determinar a configuração de tarefas GroupChat 选择器:轮询、LLM 选择或自定义,以及使用哪些输入(近期消息、智能体专长、发言轮数) ⋅

## 交付成果(Enviá-lo)

检查清单:

- **最大轮数上限。**始终设置, típico tarefa é de 10-20 轮──
- **发言均衡指标。** rastrear o número de rotas de cada corpo inteligente, desequilíbrio superior ao valor 
- **终止词元。** `TERMINATE`Ou especial experiência inteligente.
- **投影或限域记忆。**Depois de cerca de 10 条消息, considerar apenas dar a cada corpo inteligente um limite de domínio de visão, para evitar a inflamação de cima e baixo.
- **选择器日志。**LLM 选择式变体同时记录输入与选择,否则无法调试──

## 练习(Exercícios)

1. 运行 `code/main.py`, comparar as consultas com o diálogo de seleção de LLM.
2. Na seleção de dispositivos, insira-se o número máximo de palavras em cada um dos seus dispositivos inteligentes, observe o impacto do registro de conversação.
3.  Realizar o objetivo de atingir o fim: o revisor retornará aprovado quando parar.
4. 阅读 AutoGen 稳定版 GroupChat 文档(https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html），指出 `GroupChatManager`默认选择器──
5. 阅读 AG2 仓库(https://github.com/ag2ai/ag2），比较V0.2 GroupChat 和 v0.4 事件驱动版──v0.4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群聊（GroupChat） | “智能体同处聊天室” | 共享消息池 + 选择函数，AutoGen / AG2 原语。 |
| 发言者选择（Speaker selection） | “谁接着说” | 选择下个智能体的函数，轮询、LLM 选择或自定义。 |
| GroupChatManager | “会议主持人” | 持有选择器并循环轮次的 AutoGen 组件。 |
| ConversableAgent | “基础智能体” | AutoGen 基类，可发送和接收消息的智能体。 |
| 终止词元（Termination token） | “‘停止’词” | 结束聊天的哨兵字符串，通常为 `TERMINATE`。 |
| 热点发言者（Hot speaker） | “一个智能体主导” | 选择器反复选择同一智能体的故障模式。 |
| 上下文膨胀（Context bloat） | “池无限增长” | 每个智能体读取所有历史消息，上下文随轮次增长。 |
| 投影（Projection） | “限域视图” | 共享池面向特定角色的视图，防止上下文膨胀。 |

## 延伸阅读(Ler mais)

- [AutoGen 群聊文档（group chat docs）](https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html): referência realização
- [AG2 仓库（AG2 repo）](https://github.com/ag2ai/ag2): comunidade continuação de AutoGen v0.2
- [Microsoft Agent Framework 文档（docs）](https://learn.microsoft.com/en-us/agent-framework/)Reitor do Reitor:
- [AutoGen v0.4 发布说明（release notes）](https://microsoft.github.io/autogen/stable/)O caso:
