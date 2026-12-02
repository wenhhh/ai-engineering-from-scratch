# 前缓存服务(Prefix-Cache Servindo):RadixAttention 与 KV 复用

> Para usar o cache como um dos primeiros recursos reutilizáveis na árvore de radíces, o modo de modulação também mudou: o cache não adota o primeiro serviço vLLM, mas priorizou a solicitação de partilha de dados, na verdade, equivalente a uma profundidade de prioridade na árvore de dados, fazendo com que o HBM permaneça em sua posição.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化基数树缓存与缓存感知调度器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 14（智能体式 RAG，Agentic RAG）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 绘制 RadixAttention:前如何存入基数树,同一分支下序列如何共享 KV块──
- 解释缓存感知调度(Cache-aware agendamento), bem como por que FCFS não se adapta ao anterior 密集流量──
- De acordo com a taxa de pronúncia e a distribuição de longo prazo, a taxa de aceleração prevista da carga de trabalho calculada.
- Dizer que 6,4 vezes mais ganhos em relação ao que não está em aberto.

## 问题背景 (O problema)

经典服务将每个请求的提示词当作不透明内容──即使5000 RAG 请求都以同样的2000 词元系统提示词和检查前导内容开头,vLLM 仍将这2,000 词元前预填充5000次──GPU 反复做同样的工作──

关键观察是:智能体和RAG 工作负载的提示词几乎总是有长共享前──系统提示词、工具模式、少样本示例、检索头、对话历史都会跨请求重复──若将该前的 KV 缓存存存一次后复用,就无需再预填──

RadixAttention é assim. O termo baseia-se no índice de árvore baseada em números, cada nodo possui um bloco KV da sequência de palavras da rotação da raiz para o ponto.

难点在调度── Se dois pedidos compartilham 2.000 词元前, o terceiro apenas compartilha 200 词元, você deseja tratar os dois primeiros, deixe o longo  permanecer no HBM──FCFS 只是看谁先来,可能在下一个长前请求到来前就淘汰热门分支──

## 核心概念 (O conceito)

### 基数树作为 KV 索引(A árvore de radix como índice de KV)

基数树也称压缩字典树(Compact trie), armazenamento de palavras-algoes.

```
根节点
 |- "你是一位乐于助人的助手……"      （2,000 词元，124 个 KV 块）
      |- "上下文：<doc A>……"        （500 词元，31 块）
           |- "问题：Alice……"       （80 词元，5 块）
           |- "问题：Bob……"         （95 词元，6 块）
      |- "上下文：<doc B>……"        （520 词元，33 块）
```

Novo pedido contém sistema de sugestões de palavras 上下文:<doc A>和问题:Carol──调度器遍历树:系统前匹配,复用 124 块;doc-A 分支匹配,复用 31 块;只为问题:Carol新分配 4 块──预填充只需处理 4 块新词元,而没有树时需要 160 块,预填充开销约节省 40 倍──

### 缓存感知调度(Agendação consciente de cache)

Se o cache re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re

1. **深度优先派发（Depth-first dispatch）**A seleção de uma peça de linha: quando a seleção de uma peça de linha é feita, a seleção de prioridade é feita com a mesma peça de execução, para que a peça de linha permaneça em vigor.
2. **分支级 LRU，而非块级 LRU（LRU at branch level, not block level）**A eliminação de toda a secção, a partir da folha mais curta do tempo de utilização, em vez de um único bloco, faz com que a forma de armazém se adapte à forma do árvore-base.

FCFS 违反两者──共享2000 词元的请求排在仅共享50 词元的请求后,为接纳后者,2000 词元分支被淘汰──

### 应记住的基准数值 (números de referência que você deve memorizar)

- Llama 3.1 8B、H100、ShareGPT 1K 提示词:SGLang 约 16,200 tok/s,vLLM 约 12,500,领先约 29%──
- RAG: o mesmo sistema de informação e documentos 、 diferentes problemas, SGLang máximo atingir 6,4 倍──
- 语音克隆工作负载:前缓存命中中率 86.4%──
- SGLang 客户生产命中率 é de 50-99%, depende do seu formulário de produção.
- Em 2026 será implantado mais de 400.000 blocos de GPUs.

### O pedido foi feito.

6.4 倍依依一致的提示词模板顺序──如果客户端部分请求使用 `[system, tools, context, history, question]`, outras solicitações de uso `[system, context, tools, history, question]`, árvore é encontrada sem partilha de experiências.

O engenheiro pode controlar: o formulário de dados é o formulário de dados.

O caso real do estudo: uma vez que o conteúdo em movimento se move para uma mudança de cache, a taxa de cache de uma determinada unidade de serviço aumenta de 7% para 74%.

### O RadixAttention 优势与局限性 (Ao onde o RadixAttention ganha e perde)

Há cenários favoráveis:
- RAG: o mesmo checamento pré-direção, diferentes problemas.
- 智能体: identico modo de ferramenta, diferentes perguntas.
- 带长系统提示词的聊天──
- Preview: Reprodução de trabalhos de tradução e vídeo

Não há vantagem, não há nada.
- 提示词的独特单次生成,如代码补全、无系统提示词的开放聊天──
- Cada pedido está em um contexto de um movimento de sugestões.

### Por que é um problema de módulo, não apenas um problema de núcleo?

O KV 复用可实现为内核技巧──SGLang's洞见是: só o ajustador mantém a sua posição de reserva, o repetidor tem ganhos──simples 可用就复用策略会在混合负载下造成缓存动──基数树索引的调度器,才将内核技巧变成29% de produção优势──

### Com vLLM (interação com vLLM)

两者并非严格对立──2026年,vLLM 增加前缓存(`--enable-prefix-caching`O SGLang  em todo o sistema  em base num número de árvores  em primeiro lugar, o SLLM  é posterior  em carga de trabalho de uso dominante  em primeiro lugar, o SGLang  ainda é preferencial; em nenhum modo de uso geral, o SLLM  é igual ou melhor 

```figure
roofline
```

## 实际应用(Use It)

`code/main.py`实现简化基数树 KV 缓存与两种调度策略:FCFS 和缓存感知──它使用相同的工作负载运行两者,报告前缓存命中率及吞吐量差异,再运行顺序打乱的负载,展示6.4倍优势如何崩──

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?workload=shared&shared=4096)交互示例展示真实L4 运行中的基数缓存──四分组各自拥有4,096 词的系统提示词──每组的第一请求会计算其提示词;当该提示词仍然留在缓存中时,同组后续请求只需计算128 词的问题──关闭基数缓存后,中位首词的延迟会从479 ms 跃升到 14,706 ms──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-radix-scheduler-advisor.md` De acordo com a descrição do trabalho, incluindo a forma de apresentação de dados, o número de inquéritos, a classificação de dados e a adopção de SGLang.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Comparado com o FCFS e o cache, na mesma carga, a diferença é de pre-fill-up ou de code-down?
2. 修改负载,随机打乱提示词中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 `[system, tools, context]`Como é que a taxa de destino muda, porquê?
3. 计算 Llama 3.1 8B 将2000 词元系统提示词作为基数树一个分支持持续存在的HBM 成本,与不复用前的16 序列批次比较──
4. 阅读 SGLang RadixAttention 论文,用三句话解释前密集负载下,树状 LRU 淘汰为何优于块状 LRU。
5.  a taxa de vida útil dos clientes é de apenas 8%;

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| RadixAttention | “SGLang 那个机制” | 用基数树索引 KV 缓存，共享前缀复用块 |
| 基数树（Radix tree） | “压缩字典树” | 每节点拥有词元范围及其 KV 块的树 |
| 缓存感知调度器（Cache-aware scheduler） | “热门分支优先” | 优先处理共享驻留分支的请求 |
| 前缀缓存命中率（Prefix-cache hit rate） | “提示词有多少免费” | 由复用 KV 块提供的提示词词元比例 |
| 先来先服务（FCFS） | “先到先服务” | 会破坏前缀局部性的默认调度 |
| 分支级 LRU（Branch-level LRU） | “淘汰叶子” | 与基数树形状匹配的淘汰策略 |
| 提示词模板顺序（Prompt template ordering） | “缓存键” | 提示词组成部分的顺序决定树能共享什么 |
| 系统提示词固定驻留（System prompt pinning） | “驻留前缀” | 固定不变系统部分，避免反复淘汰抖动 |

## 延伸阅读(Ler mais)

- [SGLang GitHub 仓库](https://github.com/sgl-project/sglang): Source code e arquivo
- [SGLang 文档](https://sgl-project.github.io/)RadicAttenção e regulação
- [SGLang 论文：高效编程大语言模型（arXiv:2312.07104）](https://arxiv.org/abs/2312.07104)A proposta é de:
- [LMSYS 博客：带 RadixAttention 的 SGLang](https://www.lmsys.org/blog/2024-01-17-sglang/)Base: base de valores e de regulação
- [vLLM：前缀缓存](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/)A realização de um arvore de base, para comparação, é a seguinte:
