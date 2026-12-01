# 群聊与发言者选择(Cate de grupo y selección de oradores)

> El grupo de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problema)

工作流已知时,静态图 (图片) 长图) es muy adecuado. Pero el verdadero diálogo no es estático: el editor a veces pregunta a los revisores, a veces pregunta a los investigadores, a veces pregunta a los autores.

Este es el efecto de AutoGen GroupChat.

## 概念(Concepto)

### 结构(La forma)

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

Cada cuerpo inteligente ve todas las noticias. Cada turno de la función de elección, decide el siguiente.

### 三种选择器(Los tres sabores selectores)

**轮询（Round-robin）。**Fixed loop、definity── con N 线性扩展, pero ignorar la siguiente: incluso discutir la evaluación legal, también se volverá al editor―

**LLM 选择（LLM-selected）。**调用 LLM 读取近期消息池,返回最适合的下一位发言人──感知上下文但慢,每轮多次 LLM 调用──这是AutoGen's默认方式──

**自定义（Custom）。**按需编写Python 函数──常见做法是LLM 选择加底规则,如编码者后总让验证者发言──

### La API de Agente Conversable

```
agent = ConversableAgent(
    name="coder",
    system_message="You write Python.",
    llm_config={...},
)
chat = GroupChat(agents=[coder, reviewer, tester], messages=[])
manager = GroupChatManager(groupchat=chat, llm_config={...})
```

`GroupChatManager`持有选择器──智能体完成一轮后,管理器调用选择器返回下一个智能体,循环直至终止条件成立──

### 终止(Terminación)

Tres tipos de modalidad:

- **最大轮数。**总轮数硬上限──
- **“TERMINATE”词元。**El equipo de inteligencia puede enviar mensajes de policía, el administrador puede ver después de detener.
- **目标达成检查。**Cada ronda de la operación se termina después de la conversación.

### 谱系:分支与合并(Lineado: bifurcaciones y fusiones)

A principios de 2025, Microsoft comenzó a reescribir de forma significativa el modelo de los actores impulsores de eventos AutoGen(v0.4)。 comunidad va a GroupChat de AutoGen v0.2 语义分支为 AG2, reteniendo los primeros usuarios que ya han integrado API。

En febrero de 2026, Microsoft anunció que AutoGen se transfiere a un modelo de mantenimiento, un modelo de comportamiento impulsado por eventos.**Microsoft Agent Framework**(Rc, actualmente con Kernel Semántico 合并) ――GroupChat 概念在两条路线都保留,但实现细节不同──兼容 v0.2 的代码应优先选 AG2 为上游──

### GrupoChat 何时适合(Cuando el grupoChat se ajusta)

- **涌现式对话。**No quiero conectar con todos los demás.
- **角色混合任务。**编码者问研究员,研究员问档案员,档案员再问编码者,流程不是有向无环图(DAG) 
- **探索式解题。**Se parece a una reunión de la cabeza, pero no a una línea de montaje.

### 何时失败 (cuando no funciona)

- **严格确定性。**LLM 选择器可能不一致,相同提示词在不同运行中选出不同发言人──
- **迎合级联（Sycophancy cascade）。**智能体服服最自信的发言人,需要用提示词明确对抗──
- **上下文膨胀（Context bloat）。**Cada uno de ellos tiene un gran número de imágenes.
- **热点发言者（Hot speakers）。**选择器偏爱某智能体专长,导致其主导对话──在选择器中引发发言平衡──

### 群聊与监督者 (en grupo)

Igual original, diferentes configuraciones:

- 监督者:一个智能体规划,其他执行――选择器就是一个智能体规划者应做什么──
- 群聊: Todos los cuerpos inteligentes, por ejemplo, seleccionadores son funciones de la cuenca compartida.

两者都使用第04 课的四原语──群聊默认 LLM 选择式编排和完整消息池共享状态──

```figure
swarm-speaker
```

## 动手实现(Construirlo)

`code/main.py`Con base en el estándar de la base de datos, el grupo Chat puede ser implementado en tres grupos:`TERMINATE`¿Qué es eso?

演示印两种变体的对话记录和选择器决策轨迹──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-groupchat-selector.md`Para determinar las tareas de configuración de grupoChat 选择器:轮询、LLM 选择或自定义,以及使用哪些输入(近期消息、智能体专长、发言轮数)

## 交付成果(Envío)

检查清单:

- **最大轮数上限。**始终设置, típicamente tareas de 10-20 rones.
- **发言均衡指标。** Seguir el número de rotas de cada cuerpo inteligente, desequilibrio excede valor 
- **终止词元。** `TERMINATE`O experimento especial de inteligencia.
- **投影或限域记忆。**Después de aproximadamente 10 条消息, considerar sólo dar a cada cuerpo inteligente un límite de dominio de visión, para evitar la inflación de la siguiente.
- **选择器日志。**LLM 选择式变体同时记录输入与选择,否则无法调试──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Qué inteligencia dominante tiene cada uno de ellos?
2. En el selector, incluye las reglas de la mayor cantidad de palabras que cada uno de los inteligentes ha dicho, observe el impacto de los registros de conversación.
3.  Lograr el objetivo de alcanzar la finalización: ¿El revisor regresa a la aprobación cuando se detiene?
4. 阅读 AutoGen 稳定版 Grupo de chat 文档(https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html），指出 `GroupChatManager`默认选择器── y también
5. 阅读 AG2 仓库(https://github.com/ag2ai/ag2），比较¿Qué tipo de características específicas ha aumentado la capacidad de producción?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [AutoGen 群聊文档（group chat docs）](https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html): en referencia a la realización
- [AG2 仓库（AG2 repo）](https://github.com/ag2ai/ag2)El desarrollo de la tecnología de la tecnología de la información
- [Microsoft Agent Framework 文档（docs）](https://learn.microsoft.com/en-us/agent-framework/): 合并后的继任者,2026 年 2 月 RC
- [AutoGen v0.4 发布说明（release notes）](https://microsoft.github.io/autogen/stable/)El caso de los actores
