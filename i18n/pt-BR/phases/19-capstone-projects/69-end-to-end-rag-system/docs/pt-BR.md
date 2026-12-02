# 端到端 RAG 系统(End-to-End RAG System)

> 六课组件,一条流水线,一评估循环,一自结演示―― é o sistema que você deve entregar―

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 第 06 课（RAG）、10 课（评估）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64、65、66、67、68 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- A partir de então, o sistema de análise de dados será executado em um único modo.
- 实现按块点引用论断的答案生成器,并提供低信任性拒绝回归──
- A avaliação da classe 68 da execução de uma linha de fluxo de água após a montagem, demonstra que a construção de uma fase de fase superior a uma mesma componente em diferentes indicadores.
- 构建自自结的命令行 (CLI) apresentação, ingestão de material fixo, execução de um conjunto de consultas fixas, produção de resumos e saída de resultados.

## 问题(O problema)

六个孤立组件不能证明系统有效. 分块器可能在语料上 recall@5 胜出,但在系统 recall@5 上落败,因为检索器无法正确排列它输出的块. 重排器可能在合成候选池上升MRR,但在真实双编码器候选中失败,因为双编码器在重排预算内召回率太低.

O teste de integração é uma combinação de um arquivo de montagem, conectando tudo com o mesmo indicador no mesmo conjunto fixo de sistemas de montagem e execução de linha de fluxo de água.

## 概念(O conceito)

```mermaid
flowchart LR
  Corpus[源文档] --> Chunk[分块器]
  Chunk --> Index[混合索引]
  Query[用户查询] --> Rewrite[查询改写器]
  Rewrite --> Retrieve[混合检索器]
  Index --> Retrieve
  Retrieve --> Rerank[交叉编码器重排器]
  Rerank --> Gen[答案生成器]
  Query --> Gen
  Gen --> Answer[带引用的答案]
  Answer --> Eval[评估]
  Eval --> Report[自行结束的演示报告]
```

### 连接选择(Coixa de fios)

O fluid line é um pequeno gráfico, cada fase é uma função definida por assinatura.

| 阶段 | 输入 | 输出 |
|-------|-------|--------|
| 分块器 | 文档文本 | Chunk 记录列表 |
| 检索器 | 查询字符串 | 前 N 条 Chunk 记录 |
| 改写器（可选） | 查询字符串 | 改写列表 + 假设文本 |
| 重排器 | 查询、候选 | 带交叉编码分数的前 K 条 Chunk 记录 |
| 生成器 | 查询、前 K 条 Chunk 记录 | 带引用的答案字符串 |

Depois de cada assinatura, a formação é muito direta.`Pipeline`类持有五阶段,以 `query`方法顺序运行──各阶段都可替换:传入不同分块器、检索器、改写器、重排器或生成器,流水线仍可运行──

### 带引用的答案生成器 (Generador de respostas com citações)

O gerador de imagem é a última fase, também a fase mais fácil de errar.

1. 接收重排后的前 K 个块──
2. 选择至多两个与查询实词词元重叠最高块──
3. De cada um dos blocos escolhidos, extrai uma frase e escrevi a resposta, cada frase e cada frase.`[doc_id:chunk_index]`- Não.
4. Se não houver um bloco de sobreposição superior ao valor de rejeição, então,

Produção em formato de módulo de Mestrado em Direito (LLM)

```
你只能使用下方片段回答问题。
每个论断都必须用括号中的锚点引用。
如果片段无法回答问题，请说“我不知道”。

问题：{query}

片段：
{enumerated chunks with anchors}

答案：
```

记录交叉编码器首位分数,正是为了低信度拒答路径──分数低于语料值时,生成器拒答──这是防止幻觉答案的安全机制──

### O demo auto-terminador)

演示端到端运行所有内容──它印一查询分阶段明细,在四条固定 qrels上评估,印标签;若第 68 课全部标标达到演示设定值,就以零状态退出──任一标标低于值,则以非零状态退出,并指出失败标签──

É assim que o CI inicia o teste de fumaça. O fluxo de água é rápido e determina.

```figure
rag-pipeline-flow
```

## 动手实现(Construir)

`code/main.py`实现:

- `Chunk`A partir de agora, o número de estudantes de ensino superior aumentou em cerca de 40%.
- `Chunker`O que é um "caso de vida" é um "caso de vida".
- `HybridIndex`O que é o "RRF"?
- `Rewriter`(可选): baseada na duração da consulta e se há palavras ligadas, a partir do n.o 67 课程 HyDE、多查询、分解中选择──
- `Reranker`66o: Codificador de intervalo do treino, usando um conjunto de treinos fixos mais pequeno para ser recebido em poucos segundos.
- `Generator`• "Botação e baixa confiança de rejeição de resposta"
- `Pipeline`: 组合五阶段,`query(question)`方法返回  Como voltar ?`Result(answer, top_k, latency_ms_per_stage)`- Não.
- `run_demo()`A partir de hoje, a Comissão tem como objetivo:

运行:

```bash
python3 code/main.py
```

输出包含一条查询轨迹、完整评估表和最终通过/失败状态──返回退出码 0── em linguagem fixa

## 演示会掩盖的失效模式(Modos de falha a demonstração vai esconder)

**分块边界漂移。**Se, na avaliação de Qrels 标签与演示之间的分块策略的交换, o ID do arquivo padrão deixará de ser comparado.

**重排训练集泄漏到评估。**O treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino de treino

**模拟生成器掩盖幻觉风险。**模拟组件只输出检索块中的文本,无法编制.

**无流式输出。**流水线在各阶段结束后返回完整答案――生产系统会流式输出生成器内容――流式处理不在本课程范围内;无论如何,答案评分指标都作用于最终字符串――

**延迟为离线测量。**模拟 LLM 调用是常数时间,真实 LLM 调用则占主导──应在请求范围内规划延迟预算;本课分阶段计时只测量CPU 工作──

## 实际应用(Use It)

Modelo de produção:

- Em um editor e um interface de fase clara de entrega de arquivos fluidos, evitará que a ligação lógico se espalhe por todo o espaço.
- Cada fase envolvida na avaliação da co-activação, a avaliação da redução é incompatível com a co-activação.
- 保存每次 CI 运行的指标轨迹,以便将归归因归归归阶段替换――
- 增加 20 查询的冒烟集 (回归集子集),在30秒内运行;完整回归集每晚运行;;

## 交付成果(Enviá-lo)

Este curso é um dos principais cursos de ensino em que a formação é mais importante e mais importante, pois é importante que os estudantes possam ter acesso a um programa de ensino superior.

## 练习(Exercícios)

1. Em um editora, você pode participar de um selecionador de estratégias de consulta, em conformidade com o n.o 67 da lição.
2. Utilizando um sistema de controle de marcas ambientais, o gerador de dados é um sistema de controle de marcas ambientais.
3. 扩展演示, aceitar `--corpus path`标志加载真实语料, re运行评估与值检查──
4. Por isso, não é preciso.`--strategy`标志, medir a contribuição de todas as estratégias para a taxa de recrutamento de final a final.
5. 添加流式生成器接口并接入评估, confirmar a fidelidade baseada em字符串 final, em vez de流式输出前计算──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 流水线（Pipeline） | “RAG 流水线” | 从摄入到带引用答案的组合阶段 |
| 引用锚点（Citation anchor） | “来源链接” | 附在每个论断上的 (doc_id, chunk_index) 引用 |
| 低置信度拒答（Refuse-on-low-confidence） | “我不知道” | 重排器首位分数低于阈值时，生成器不返回答案 |
| 冒烟集（Smoke set） | “CI 评估” | 每次 PR 检查运行的最小 qrels 子集 |
| 阶段接口（Stage interface） | “函数签名” | 流水线各阶段稳定的输入输出类型 |

## 延伸阅读(Ler mais)

- [Anthropic：构建搜索与检索（Building search and retrieval）](https://www.anthropic.com/news/contextual-retrieval)
- [Pinterest：MCP 内部搜索（MCP internal search）](https://medium.com/pinterest-engineering): produção arquitetura
- [Ragas：RAG 流水线自动评估（Automated Evaluation of RAG Pipelines）](https://docs.ragas.io)
- 阶段 11 第 06 课:RAG 基础
- 阶段 19 第 6468 课:在此组合的组件
