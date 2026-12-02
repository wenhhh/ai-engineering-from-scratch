# BM25 com 密嵌入的混合检索 (Híbrido Retrieval com BM25 e Embeddings Dense)

> O método de pesquisa de palavras e de sintaxe não funciona na distribuição de perguntas opostas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 04 课（嵌入）、06 课（RAG）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64 课（分块策略）
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- De acordo com a fórmula de Robertson e Sparck Jones, desde zero realizou BM25, contendo o字段加权、文档长度归结化, bem como k1 和 b 可调的.
- Baseada na determinação, a configuração de um detector secreto permite que o ciclo funcione.
- Segundo Cormack、Clarke 和 Buettcher em 2009 publicado forma precisamente implementar o倒数排名融合,并解释其为何优于分数加权插值──
- 调整 RRF's k 常数和各模态权重, observado em pequenos materiais fixes

## 问题(O problema)

Quando a pesquisa aparece como um símbolo de linguagem, o termo é "searching".`AbortMultipartOnFail`Quando, o BM25 pode retornar a função Go em microsecondas, a mesma consulta é inserida em três limites semelhantes, o pesquisador irá colocar o erro no primeiro lugar.

Quando a consulta é feita, o usuário pergunta como lidar com o apagão de um bloco de arquivo, sem entrada ou portagem.

∆os tipos de consulta são de um modo muito diferente, mas não são definidos, a variação é a distribuição de consulta.

## 概念(O conceito)

```mermaid
flowchart LR
  Query[查询] --> BM25[BM25 索引]
  Query --> Dense[稠密索引]
  BM25 --> RanksA[排序列表 A]
  Dense --> RanksB[排序列表 B]
  RanksA --> RRF[倒数排名融合]
  RanksB --> RRF
  RRF --> Top[前 k 个块]
```

### 一段话理解 BM25(BM25 em um parágrafo)

BM25 para cada palavra da consulta, o fator de freqüência do arquivo inverso será multiplicado por um fator de longitude de reformulação e fator de freqüência da consulta, reformulado, obtendo a consulta e a percentagem do arquivo.`k1`控制词频和,默认 1.5 是论文推值,没有基准测试支持不要修改──`b`控制文档长度影响;默认 0.75 表示惩罚较长文档,但不是线性惩罚──

IDF usando o mesmo Robertson e Sparck Jones definição, isto é,`log((N - df + 0.5) / (df + 0.5) + 1)`◊ Em relação ao número interno, se um termo aparece na metade ou mais do material, o IDF continua a ser válido.

字段加权 (字段加权) (Peso de campo) permite dizer BM25: o correspondência no nome do símbolo é mais importante do que o correspondência no texto.

### 一段话理解密检索 (Retrieval de densidade em um parágrafo)

通过嵌入模型将每块转换为固定维度向量――查询时嵌入查询,按余弦相似性对所有块排序,返回前 k项――模型是决定质量的变量――检索算法本身只有两行:点积和排序――

Esta aula adota hash embutidos de determinação, fazendo com que você não precise de rede de调用即可阅读融合数学──哈希将以词元为键的偏移累加至96维向量,再归结──跨次运行的余弦排名确定,这正是测试套件所需──

### 倒数排名融合的原始公式(Fusão de rango recíproco, a fórmula publicada)

                                                                                                                                                                                                                                                              `1 / (k + rank)`,默认 k 为 60――按总分排序,就是整个算法――

论文中的常数 k = 60 不是随意选取的;;k = 60 时,第 1 名贡献 1 / 61,第 10 名贡献 1 / 70;;贡献衰减缓,较深位置的候选人仍能投票;;较小 k 让顶部结果占主导,较大 k 让贡献曲线更平――

A nossa realização tem dois aspectos:`k` constante, bem como um modelo de peso. Quando há evidências de que de alguma forma mais adequado ao material, pode aumentar o peso do BM25 ou da pesquisa em profundidade.

### 融合为何优于分数加权插值 ((Por que a fusão supera a interpolação ponderada por pontuação)

BM25 分数无界且依语料,余弦相似度范围为 -1至1――线性组合 `alpha * bm25 + (1 - alpha) * cosine`需要按语料调整 alpha,每次重建索引都会失效──基于排名的融合不会如此──不同模式的排名可以比较──自2010年以来,公开TREC在各赛道中,论文的RRF基线均优于分数插值──

A Vespa e a Weaviate  documentação sobre RankFusion e RRF também tem o mesmo ponto de vista.

```figure
rrf-fusion
```

## 动手实现(Construir)

`code/main.py`实现:

- `tokenize(text)`O que é que é isso?
- `BM25Index`O que é que é o que é?`add`和 `search`, apoiar o ajuste k1 、b。
- `mock_embed`- Não.`DenseIndex`• Adopção do mesmo emblema de determinação no n.o 64 para fazer os blocos comparáveis.
- `rrf(rankings, k, weights)`A fórmula de integração original do peso
- `HybridRetriever`Componente BM25 e secretos de inspecção.
- 演示 `main()`• Carregar pequenos textos fixos, executar três consultas para cada um dos pesquisadores, imprimir uma lista de classificação e integração de cada modelo.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

Não há nenhuma forma de fazer isso, mas sim, não há qualquer forma de fazer isso.

## 调节参数(Atonar os botões)

| 参数 | 默认值 | 何时调高 | 何时调低 |
|------|---------|----------------|------------------|
| BM25 k1 | 1.5 | 文档中词语重复，希望词频影响更大 | 文档短，词语重复只是噪声 |
| BM25 b | 0.75 | 长文档确实每词信息更少 | 文档长度与主题无关 |
| RRF k | 60 | 较深候选应继续投票 | 第 1 名应占主导 |
| BM25 权重 | 1.0 | 语料包含字面标识符，查询与之匹配 | 查询是用户改述 |
| 稠密权重 | 1.0 | 查询经过改述 | 查询是字面匹配 |

O quadro de avaliação do curso 68 deve ser re-implementado no conjunto de perguntas para a sua redacção, em vez de ser aplicado de forma direta.

## 演示会掩盖的失效模式(Modos de falha a demonstração vai esconder)

**词表外词元（Out-of-vocabulary tokens）。**BM25 IDF 根据语料计算, portanto, apenas as contribuições de palavras que aparecem na consulta são zero. Embutidas em segredo para a mesma palavra gerar um hipotético.

**停用词元主导（Stop-token domination）。**Para the 一词运行 BM25, será produzido um ranking uniforme em todo o linguagem.

**跨模态相同内容（Identical content across modalities）。**Se o material for pequeno o BM25 dará o mesmo lugar que o pesquisador secreto, o RRF dará o mesmo lugar que o mesmo vizinho.

## 实际应用(Use It)

Modelo de produção:

- Em processo, estabelecer BM25 索引;瓶是词频字典, não向量──
- O índice de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade de densidade
- E segue a condução de duas categorias de consultas; a integração é a coesão de tempo constante de um conjunto.
- 保存每个检索命中模态,供下游重排器查看哪种模态为其投票──

## 交付成果(Enviá-lo)

Seção 66                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 练习(Exercícios)

1. Usage of servers business real model substituir`mock_embed` Re-transporte demonstração, relatório re-descobre como a classificação da procura em segredo mudou
2. 添加第三种模态:单独索引块摘要, como terceiro 排列表融合──测量收益──
3. 扫描 RRF k 值 10、30、60、100、200,绘制第68 课的回忆@k 曲线,报告在你的语料上曲线峰值对应的曲线对应的曲线 k―
4. O BM25F é um sistema de comparação de dados que permite a obtenção de dados de dados.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| BM25 | “词法搜索” | idf x 饱和 tf x 长度归一化的概率排序 |
| 倒数排名融合（RRF） | “排名融合” | 跨排序列表对 1 / (k + rank) 求和；默认 k = 60 |
| k1 | “词频饱和” | 控制重复词多久后不再增加多少分数 |
| b | “长度惩罚” | 0 表示忽略文档长度，1 表示完全归一化 |
| 字段加权（Field weighting） | “符号提升” | 索引时重复词元，提高该字段匹配的权重 |
| 排名融合与分数融合（Rank-based vs score-based fusion） | “为何 RRF 优于线性组合” | 排名跨模态可比，分数不可比 |

## 延伸阅读(Ler mais)

- Cormack、Clarke、Buettcher:倒数排名融合优于 Condorcet 和独立排名学习方法(Reciprocal Rank Fusion supera o Condorcet e os métodos de aprendizagem de rango individuais),SIGIR 2009
- Robertson、Walker、Beaulieu、Gatford、Payne:TREC-3 中的Okapi(Okapi no TREC-3)(原始 BM25 论文)
- [Vespa：BM25 与嵌入的混合检索（Hybrid Retrieval with BM25 and Embeddings）](https://docs.vespa.ai/en/tutorials/hybrid-search.html)
- [Weaviate：混合搜索（Hybrid Search）](https://weaviate.io/developers/weaviate/search/hybrid)
- 阶段 11 第 06 课:RAG 基础
- 阶段 19 第 64 课:本课索引输入的分块器
- 阶段 19 第 66 课:消费融合后前 k 项的交叉编码器重排器
