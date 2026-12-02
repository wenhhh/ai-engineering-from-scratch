# 文献检索(Receber literatura)

>  propõe uma suposição de baixo custo, para determinar se alguém já provou que é caro  construção de um nível de pesquisa,  em um carregador de arranque 

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 A 第 20–29 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- 建模小型论文记录,包含循环下游读取的字段──
- Construir BM25 索引 em resumo, apenas usando a estrutura de base de dados padrão.
- 遍历引用图(Citação gráfico),找出词法搜索遗漏的论文──
- 按稳定论文 ID,对词法与图遍历命中去重.
- Para fazer dois modelos de API externos em um mesmo cliente, conectar-se ao ponto de saída real.

## Por que duas recuperações passam)

Resumo: Artigo principal: Recurso de pesquisa retorno e consulta de palavras comuns, que abrange a maior parte das situações, mas perde dois tipos. Primeiro, o trabalho baseado em diferentes palavras, por exemplo, o trabalho de pesquisa, que perde o título de "Reflexão de blocos no processo de transformação".

O texto do livro "A Vida é uma Vida" é uma obra de uma autora que, em sua primeira leitura, escreveu sobre a vida de um homem que, em sua primeira leitura, foi criado para ser um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua última análise, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem que, em sua primeira leitura, se tornou um homem.

## 论文结构(A forma do papel)

```text
Paper
  id          : str           （稳定标识符，模拟语料使用 "p001"）
  title       : str
  abstract    : str
  year        : int
  authors     : list[str]
  references  : list[str]     （本论文引用的论文 ID）
  citations   : list[str]     （引用本论文的论文 ID）
  source      : str           （提供记录的模拟 API，"arxiv" 或 "s2"）
```

Referências e citações 字段组成有向引用图──两个模拟 API 返回字段重叠但不完全相同,语料加载器按 `id`合并──

```figure
cg-citation-hops
```

## Arquitetura

```mermaid
flowchart TD
    Q[查询字符串] --> A[arXiv 模拟客户端]
    Q --> S[Semantic Scholar 模拟客户端]
    A --> L[加载语料]
    S --> L
    L --> B[BM25 索引]
    L --> G[引用图]
    Q --> B
    B --> R1[词法命中]
    R1 --> H[扩展 1 至 2 跳]
    G --> H
    H --> R2[图命中]
    R1 --> M[合并并去重]
    R2 --> M
    M --> O[排序论文列表]
```

检索客户端负责两次检索及合并──调用者传入查询,得到排序列表,每条含解释排序的个文评分字段(`bm25_score`- Não.`graph_distance`- Não.`recency_score`- Não.`final_score`)。

## Desde zero realizar BM25(BM25 a partir do zero)

实现采用标准 Okapi BM25,默认参数 `k1=1.5`- Não.`b=0.75`索引是两字典:`term -> doc_frequency`Com`term -> list of (doc_id, term_count)` O arquivo tem a duração de resumos para o número de palavras, a duração média é calculada uma vez durante a construção de índices.`idf * tf_norm`之和,`tf_norm`É padrão BM25 长度归一化词频──

- Não .`lower`,再按非字母数字拆分,不做词干提取(Stemming) ――生产系统可换小型词干提取器,接口不变──

```math
\begin{aligned}
\text{idf}(t) &= \log\!\left(\frac{N - \text{df} + 0.5}{\text{df} + 0.5} + 1.0\right) \\
\text{tf\_norm}(t) &= \frac{f \cdot (k_1 + 1)}{f + k_1 \cdot \left(1 - b + b \cdot \text{dl} / \text{avgdl}\right)} \\
\text{score}(d, q) &= \sum_{t \in q} \text{idf}(t) \cdot \text{tf\_norm}(t)
\end{aligned}
```

## 引用图遍历(Citação gráfico de passagem)

图从语料构建一次──正向边由文文指向其参考文献,反向边由文指向其引用文献──以排名最高的BM25命中为种子执行广度优先搜索(Broadth-first search),最多两跳──

O salto é intencional. O salto é muito baixo, o corpo inteligente geralmente precisa de antepassados ou sucessores diretos. O salto é feito em diagramas de ligação para fazer o resultado explodir, e facilmente prejudicar.

## 去重与排序 (Deposição e classificação)

两次回重叠集合,按论文 ID 合并──每论文最终分数为加权组合──

```text
final_score = w_bm25 * bm25_score_norm
            + w_graph * graph_score
            + w_recency * recency_score
```

`bm25_score_norm`Para BM25 por cento dividido em concentração máxima BM25 por cento, portanto, entre zero a um.`graph_score`Para um "direto"`0.6`, 两跳为 `0.3`, outros para zero.`recency_score`De um dos primeiros anos do discurso, um dos primeiros anos do discurso.

默认权重为 `0.5`- Não.`0.3`- Não.`0.2`, pertence ao config; desenvolvimento lento tema pode ser reduzido tempo de eficiência,

## 模拟语料(Corpus de Foda)

`build_corpus()`O artigo tem um título e resumo, que pertencem a cinco temas: atenção raração, procura de reforço, baixa ordem de adaptação, conjunto de dados, avaliação de um quadro de execução.

两个模拟 API 客户端(`ArxivMockClient`- Não.`SemanticScholarMockClient`O estudo da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria da teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria do teoria

## 第 52、53 课读取什么(Que lições 52 e 53)

第 52 课运行器读取 `paper.id`- Não.`paper.title`O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`paper.year`和 `paper.references`, vai voltar ao artigo específico.

检索客户端返回                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `RetrievalResult`, ao mesmo tempo contendo lista de classificação e indicadores de consulta: número de resultados, média, máxima, total de tempo de consumo.

## 如何阅读代码(Como ler o código)

`code/main.py` definição `Paper`- Não.`ArxivMockClient`- Não.`SemanticScholarMockClient`- Não.`BM25Index`- Não.`CitationGraph`- Não.`RetrievalClient`E assim, a definição de um sistema de informação e de informação é feita através de uma análise de dados e de dados.

`code/tests/test_retrieval.py`覆盖词法路径、图路径、合并、去重与空查询──

## Em que lugar está esta fenda?

Seção 50                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
