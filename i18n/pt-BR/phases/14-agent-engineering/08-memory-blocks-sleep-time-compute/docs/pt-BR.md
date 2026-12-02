# 记忆块与休眠时计算(Blocos de memória e Computação de Tempo de Sono)

> O modelo pode ser editado diretamente em blocos de memória; em um corpo inteligente em estado de estado de sono, em um corpo inteligente em estado de repouso.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Letta's Three Memory Levels: Core (Core) 、回忆 (Remember) 、归档 (Arquivo) 、以及各自作用──
- 解释记忆块模式: user块(Human block) 角色设定块(Persona block) e user self definition block são iguais em relação a tipos de objetos。
- 描述什么是休眠时计算 (Huy sleep-time computing) 、为什么它位于关键路径之外,以及为什么它可以使用比主智能体更强的模型──
- 实现脚本化双智能体循环, 主智能体响应应用户,休眠时智能体在轮次之间整合记忆块──

## 问题(O problema)

MemGPT ((第 07 课) resolveu o fluxo de controle de memória virtual, mas surgiu três problemas na produção:

1. **延迟（Latency）。**Cada operação de memória está em um caminho crucial. Se o usuário esperar, o corpo inteligente também precisa cortar, juntar ou coordinar conflitos, o atraso final (latencia da cauda) aumentará.
2. **记忆腐化（Memory rot）。**写入不断积累, foi refutado fatos ainda permanecem preservados,检索被过时内容淹没──
3. **结构丢失（Structure loss）。**O plano de arquivo não pode ser expresso em blocos de usuários; o papel é definido em blocos de usuários; o trabalho é executado em blocos de usuários.

Letta(letta.com) é o original MemGPT  projeto de 2024 nome de plataforma adotado, o modelo no artigo ainda é chamado MemGPT; Letta V1 de 2026 gravou é um passo posteriormente independente.

## 概念(O conceito)

### Três níveis

| 层级 | 范围 | 存放位置 | 写入者 |
|------|-------|----------------|------------|
| 核心（Core） | 始终可见 | 主提示词内部 | 智能体工具调用 + 休眠时重写 |
| 回忆（Recall） | 对话历史 | 可检索 | 自动记录轮次 |
| 归档（Archival） | 任意事实 | 向量 + KV + 图 | 智能体工具调用 + 休眠时摄入 |

O recorde é o diálogo缓冲区及被驱逐的尾部, o registo é o armazenamento externo. Essa divisão eliminou o problema do MemGPT de dois níveis de design de assumir várias responsabilidades.

### 记忆块(blocos de memória)

O bloco é um capítulo de tipo em nível central, que pode ser editado.

- **用户块（Human block）**: Sobre fatos do usuário, tais como:
- **角色设定块（Persona block）**O conceito de si próprio do corpo inteligente, como a identidade, o conhecimento, a capacidade de expressão, a capacidade de expressão e a capacidade de expressão.

Letta irá divulgar para qualquer usuário auto-definir blocos: salvar atual objetivo de `Task`块、保存代码库事实 `Project`- Não, não.`Safety`Todos os blocos têm`id`- Não.`label`- Não.`value`- Não.`limit`(字符上限)`description`(让模型知道何时编辑它)

块可通过工具接口编辑:

- `block_append(label, text)`
- `block_replace(label, old, new)`
- `block_read(label)`
- `block_summarize(label)`: pressão aproximada dos blocos de limite superior

### 休眠时计算 (computação do tempo de sono)

Letta aumentou esta capacidade em 2025: operar um segundo corpo inteligente fora do caminho-chave no backstage, durante o sono.`learned_context`写入共享块,并整合归档记录或使其失效──

A natureza resultante inclui:

- **没有延迟代价（No latency cost）。**Não é preciso esperar a memória.
- **允许使用更强模型（Stronger model allowed）。**O corpo inteligente pode usar um modelo mais caro e mais lento, porque não é limitado a atrasos.
- **自然的整合时机（Natural consolidation window）。**Quando o usuário não espera, realiza re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-

Esta forma de trabalho é semelhante à de um homem: primeiro fazer tarefas, dormir, longo prazo de memória em noite, gradualmente consolidado.

### Originalmente, o que é o "nativo"

Letta V1`letta_v1_agent`,2026) Desistindo`send_message`/ Heart jump e dentro `Thought:`词元,转向原生推理――Respostas API(OpenAI) 和带扩展思考的消息 API(Antropic) em um canal independente de saída e推理,并跨轮次透传; em um ambiente de produção, através dos fornecedores de informações, o ciclo de controle continua a ser um componente da estrutura de pensamento, e não um texto em forma de palavras de sugestão――

### Este modelo vai estar errado (onde este padrão vai mal)

- **块膨胀（Block bloat）。**无限调用 `block_append` Em breve chegaremos ao limite superior, que irá levar à entrada de transgressores.
- **静默偏移（Silent drift）。**O corpo intelectual principal nunca observou o seu peso durante o sono.
- **整合投毒（Poisoned consolidation）。**O sistema inteligente durante o sono irá escrever o conteúdo atrativo do atacante após o processamento.

```figure
memory-blocks
```

## 动手实现(Construir)

`code/main.py`实现:

- `Block`:id、etiqueta、valor、limit、descrição。
- `BlockStore`:增删改查(CRUD)`near_limit(label)`辅助方法──
- 两脚本化智能体:`PrimaryAgent`处理轮次,`SleepTimeAgent`Em rotas entre os integrantes.
- 轨迹展示三轮对话及块写入,再展示一次休眠时处理,对块进行总结并使一个过时事实失效──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

O registro mostra a divisão de responsabilidades: principal rotada de resposta rápida e produzindo escrita original, durante o sono processamento responsável pela compressão e limpeza.

## 实际应用(Use It)

- **Letta**(letta.com) fornecer referência para realizar,
- **Claude Agent SDK 技能（Skills）**Conhecimento visual: habilidades é nomear, há versões, bloqueio de instruções, inteligência por carga.
- **自定义构建（Custom builds）**适合希望掌控后端存储的团队――采用Letta API 契约,方便后迁――

## 交付成果(Enviá-lo)

`outputs/skill-memory-blocks.md`Para qualquer operação gerada por interrupção, Letta é um sistema de blocos, incluindo regras de segurança e ligações de referência.

## 练习(Exercícios)

1. 添加 `block_summarize`工具, em `near_limit` Quando retornar verdade , substituir o resumo gerado pelo modelo pelo valor do bloco
2. Para o arquivo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de um processo de execução de um processo de execução de um processo de execução de um processo de um processo de execução de um processo de execução de um processo de um processo de execução de um processo de execução de um processo de execução de um processo de execução de um processo de um processo de execução de um processo de execução de um processo de um processo de execução de um processo de execução de um processo de um processo de um processo de execução de um processo de um processo de execução de um processo de um processo de um processo de desenvolvimento de desenvolvimento de um processo de desenvolvimento de um processo de um processo de desenvolvimento de um processo de desenvolvimento de desenvolvimento de um processo de desenvolvimento de um processo de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de um processo de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento
3. Por bloco adicionado.`block_history(label)`, Deixe o pessoal fazer o teste de inteligência por que esquecer X──
4. Quando estiverem dormindo, os seres inteligentes são considerados como escritores incríveis.
5. 将示例迁移为使用Letta API(`letta_v1_agent`O que é que mudou? Como mudar a estrutura do caminho?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆块（Memory block） | “可编辑提示词章节” | 核心记忆中带类型、持久、可由 LLM 编辑的片段 |
| 用户块（Human block） | “用户记忆” | 关于用户的事实，固定在核心层 |
| 角色设定块（Persona block） | “智能体身份” | 自我概念、语气、约束，固定在核心层 |
| 休眠时计算（Sleep-time compute） | “异步记忆工作” | 第二个智能体在关键路径之外进行整合 |
| 核心 / 回忆 / 归档（Core / Recall / Archival） | “层级” | 三层记忆划分：始终可见 / 对话 / 外部 |
| 块上限（Block limit） | “容量上限” | 每块的字符限制，会强制触发总结 |
| 原生推理（Native reasoning） | “思考通道” | 提供商级推理输出，不是提示词级 `Thought:` |
| 已学习上下文（Learned context） | “休眠输出” | 休眠时智能体写入共享块的事实 |

## 延伸阅读(Ler mais)

- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)- Não, não.
- [Letta，休眠时计算博客（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)O que é que se passa?
- [Letta，重新设计智能体循环（Rearchitecting the Agent Loop）](https://www.letta.com/blog/letta-v1-agent)Não é o que eu quero.
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)- O que é isso?
