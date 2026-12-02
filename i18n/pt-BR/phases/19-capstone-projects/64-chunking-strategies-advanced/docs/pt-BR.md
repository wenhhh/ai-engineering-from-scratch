# 分块策略对比(Cumping Strategies, Comparado)

> O bloco decide o que o pesquisador pode apresentar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 04 课（嵌入）、06 课（RAG）、07 课（高级 RAG）；阶段 19 路线 B 基础（第 20–29 课）
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- Desde a implementação de zero cinco estratégias de blocos: janela fixa, frase, recorrência, segmentação, aglomeração e estruturação de marcas.
- Em notação de notação de texto, o texto foi publicado em uma página da revista de imprensa de língua inglesa.
- 阅读块长度分布,识别各策略带来的失效模式: isolação de sentenças, símbolos, intersecções, apenas contendo blocos de tópicos e palavras e palavras.
- 无需运行基准测试,通过检查文档类型、平均段落长度、格式是否带显式结构,为新语料选择默认策略──

## 问题(O problema)

Cada linha de RAG 流水线都先将源文档切成片段:小到能放入嵌入模型,大到每段承载一个自足的意思――切分位置的选择不仅仅是超参数,而是检查器能回归什么的上限――

 orçamento suspendervalor é o que é Este tipo de consulta, só pode retomar até o bloco de existência de suspendervalor tal tal tal ser bem sucedido. Se o divisor de janela fixa colocarvalor e abaixo do seu redor, o inserimento de fácil deslocamento em direção a outro,BM25 porcentagem reduz, o redutor vê ruído,LLM última geração de erros resposta.2024 artigoLongRAG: empréstimo no abaixo do LLM                                                                                                                                                                                                                                                                                                                                                                                                      

Esta aula é composta por cinco estratégias, que se executam em linguagem fixa, com o padrão de resposta entre os segmentos, para que você possa ler pessoalmente o valor da taxa de devolução.

## 概念(O conceito)

```mermaid
flowchart LR
  Doc[源文档] --> S1[固定窗口]
  Doc --> S2[按句]
  Doc --> S3[递归切分]
  Doc --> S4[语义聚类]
  Doc --> S5[结构化 Markdown]
  S1 --> Chunks1[块]
  S2 --> Chunks2[块]
  S3 --> Chunks3[块]
  S4 --> Chunks4[块]
  S5 --> Chunks5[块]
  Chunks1 --> Index[嵌入索引]
  Chunks2 --> Index
  Chunks3 --> Index
  Chunks4 --> Index
  Chunks5 --> Index
  Index --> Eval[相对于标准区间的 Recall@k]
```

### 固定窗口(Fixed-window)

暴力基线: cada N 个字符切一次── pode ser configurado sobreposto, para que em posição N a frase foi cortada completa apareça agora a partir de N - sobreposição 开始的块中──速度快、确定性强,但边界效差── use it as对照, não como estratégia padrão──

### 按句分块(Sentença)

Usando um expressão normal ou simples estado de máquina por frase, reencadear uma ou mais sentenças para dentro do orçamento do caracter objetivo. Não é mais um corte entre palavras, mas ainda é um corte entre segmentos e capítulos.

### 递归切分(Flância recursiva)

A estratégia de nível de divulgação de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos de blocos

### 语义聚类(Cluster semântico)

Para cada frase gerar emplacamentos, será compartilhada a semelhança de qualidade do tema em conjunto. Quando a semelhança com a qualidade atual é menor que o valor, a borda reflete o significado, em vez de número de caracteres.

### 结构化 Markdown 标题(Capitulações de marcação estrutural)

Para documentos com estrutura clara, o "Markdown"",RestructuredText"",RFC 风格编号章节"), cada bloco é constituído por um título e seu conteúdo inferior até o próximo título de nível ou superior.

### recall@k 如何衡量边界选择(Como recall@k mede a escolha de fronteira)

带标准标签的查询包含答案区间在源文档中精确字符偏移──分块后,查询检查器返回的前 k个块是否有任何与标准区间重叠──有则查询的 recall@k为 1,否为 0,再对查询集取平均值──对每种策略运行相同评估,数值差异就能显示哪种边界策略适合现有语料──

```figure
ci-chunk-boundaries
```

## 动手实现(Construir)

`code/main.py`实现:

- `fixed_window(text, size, overlap)`- Não.
- `sentence_chunks(text, target)`É um bom exemplo.
- `recursive_split(text, separators, target)`A redução de um nível de transição.
- `semantic_chunks(text, similarity_threshold)`A partir de um ponto de vista de qualidade, a definição de um sistema de análise é feita através de um sistema de análise de dados.
- `structural_markdown(text)`: identificando os títulos
- `mock_embed(text, dim)`Baseado em hash embutidos, tornam o ciclo operacional.
- `DenseIndex`Com a fase 19 da rota B, a classe de pesquisa misturada adota a mesma estrutura.
- `eval_recall(strategy, corpus, queries, k)`Por exemplo, a "corrente" é um tipo de "corrente".
- `main()`O que é o "recolher" é o "recolher"

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出为小表,每行一种策略,每列一个k.按句策略在结构化测试语料上落败;结构化Markdown在 Markdown语料上胜出;递归策略因能自适应,表现稳健在混合语料上;在缺乏有效结构线索的普通文文语料上,语义聚类胜出.

## 表格不会掩盖的失效模式(Modos de falha a tabela não se esconderá)

**孤立句子（Orphan sentences）。**句子打包产生缺失主题句的块,嵌入随其指向错误──

**符号中间截断（Mid-symbol cuts）。**O código ou a janela fixa do YAML será dividido em dois e as duas metades de inserção serão transformadas em ruído.

**仅含标题的块（Header-only chunks）。** Structured Markdown `## Title`de blocos.

**语义漂移（Semantic drift）。**语料主题一致时,语义聚类分分不足―― um bloco de 5000 caracteres irá colocar muitas respostas específicas em um模糊嵌入――应将语义策略与硬字上限结合――

**嵌入过期（Stale embeddings）。**语义聚类使用嵌入模型──更换模型也将改变块──将分块模型和检索模型分别固定版本,或一起重建索引──

## Não é possível usar o código de referência para executar o código de referência.

Três atributos determinam os blocos de texto em formato em formato de texto.

| 属性 | 取值 | 默认策略 |
|----------|-------|---------|
| 文档类型 | 无结构普通文本 | 递归切分，目标 800 |
| 文档类型 | Markdown / RFC / API 文档 | 结构化 Markdown |
| 文档类型 | 代码 | 感知抽象语法树（AST-aware，本课范围外；见阶段 19 第 02 课） |
| 段落长度 | 长、单一主题 | 按句，目标 500 |
| 段落长度 | 短、混合主题 | 语义策略，阈值 0.6 |

Não está pronto, escolha o regresso. É o mais forte da linha de base de estratégia.

## 实际应用(Use It)

Modelo de produção:

- 交付新流水线前运行评估; não se esqueça de estratégias padrão da blind信库.
- Emprego de modelos ou componentes de linguagem em mudança; melhor estratégia depende do material de linguagem.
- O nome da estratégia deve ser mantido em cada bloco de dados, para que posteriormente possa ser atribuído ao problema.

## 交付成果(Enviá-lo)

§ 69 课路线 F 的端到端 RAG 系统将在这里选定的分块器作为第一阶段――第 68 课的评估框架读取的回忆@k 结构,与本课 `eval_recall`De volta à estrutura de acordo.

## 练习(Exercícios)

1. 增加第六种策略: usar `tiktoken`Ao contrário do que acontece com a linguagem, a linguagem é muito mais simples.
2. Para o texto comum, o texto testoi um bloco de código de 30% no linguagem, reproduzindo o quadro.
3. A definição de um sistema de gestão de dados é uma forma de análise de dados e de dados.
4. Por cada bloco aumentou`summary`字段:一句话的质心描述──将摘要附在块正文后重新评估,测量召回率提升──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 前 k 项召回率（Recall@k） | “找到正确块了吗？” | 前 k 块中任意一块与标准答案区间重叠的查询比例 |
| 块重叠（Chunk overlap） | “滑动窗口” | 将上一块最后 N 个字符再次包含到下一块中 |
| 结构化切分器（Structural splitter） | “识别标题的块” | 在 H1/H2/H3 边界切分；标题文本属于块 |
| 语义分块器（Semantic chunker） | “识别主题的块” | 嵌入句子，按质心相似度聚类，在漂移时切分 |
| 质心漂移（Centroid drift） | “主题转变” | 当前均值向量与下一句的余弦相似度降至阈值以下 |

## 延伸阅读(Ler mais)

- [LongRAG：借助长上下文 LLM 增强检索增强生成（LongRAG: Enhancing Retrieval-Augmented Generation with Long-context LLMs，arXiv 2406.15319）](https://arxiv.org/abs/2406.15319)
- [Anthropic：上下文检索（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval)
- [LlamaIndex：生产 RAG 分块策略（Chunking strategies for production RAG）](https://docs.llamaindex.ai/en/stable/optimizing/production_rag/)
- 阶段 11 第 06 课:RAG 基础
- 阶段 11 第 07 课: RAG de alto nível
- 阶段 19 第 65 课: Requisitos mistos para a classificação de blocos gerados aqui
- 阶段 19 第 68 课: enquadramento de avaliação de estratégias de selecção no ambiente de produção
