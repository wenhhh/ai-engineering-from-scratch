# 交叉编码器重排器(Cross-Encoder Reranker)

> O sistema de codificação de dupla é um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de dupla, que é usado como um sistema de codificação de codificação de dupla, que é usado como um sistema de codificação de codificação de dupla, que é usado como um sistema de codificação de codificação de dupla, que é usado para obter custos de recuprossibilidade.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 第 06 课（RAG）、07 课（高级 RAG）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 65 课（为本阶段提供输入的混合检索）
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- A partir da forma de entrada, o parâmetro e a cada consulta, a distribuição é dividida em dois codificadores, o verificador e o redirecionador de código intermediário.
- Desde o implementar um pequeno crossover codificador: usando o Transformer 块读取打包的(查询,文档)序列,输出单个相关性标量──
- 连接先检索后重排的两阶段流水线:低成本检索器取前 N 项,交叉编码器将 N 项重排为前 K 项,返回 K 项──
- Em pequenos materiais fixos, a medição de atraso e o peso da qualidade, para um orçamento de atraso determinado, escolher o N adequado.

## 问题(O problema)

O bi-encoder (ou bi-encoder) irá mapear as perguntas e documentos para o mesmo espaço de volume, em ordem de similaridade de cordas. As duas codificações são invisíveis. O modelo deve, em caso de consulta desconhecido, comprimir todos os documentos úteis para um volume.

代价是精确性── dos dois documentos do mesmo tópico, quase igual, mesmo que um deles responda à pergunta, o outro não.

交叉编码器(Cross-encoder) através de um conjunto de leitura de perguntas e documentos resolver este problema―― modelo recebe uma única série `[query] [SEP] [document]`, executar o conjunto completo de composição, emitir um índice de correlação.

O custo é a pronóstico. O duplo codificador uma vez embutida em consulta repetível, o codificador de transferência precisa de cada consulta, arquivo) para a execução uma vez.

A solução é dividida. Primeiro, o código duplo é recorrido para o N, depois, o código duplo é recorrido para o K. N é muito pequeno.

## 概念(O conceito)

```mermaid
flowchart LR
  Query[查询] --> Bi[双编码器检索器]
  Corpus[语料] --> Bi
  Bi --> TopN[前 N 个候选]
  TopN --> Cross[交叉编码器]
  Query --> Cross
  Cross --> TopK[重排后的前 K 项]
```

### 交叉编码器的输入形状(A forma de entrada do cross-encoder)

標準打包方式是 `[CLS] query_tokens [SEP] document_tokens [SEP]` Output de posição do CLS é enviado para um cabeçalho linear, output de características de quantidade.

22 milhões de parâmetros de código de divisão`ms-marco-MiniLM-L-6-v2`权重类别) é uma escolha de produção típica.`bge-reranker-v2-m3`) deixe-os em linha, ou K  muito pequeno de primeira página em linha.

### 本课为何训练微型模型 (Por que esta lição treina um pequeno)

O verdadeiro codificador de intervalo é um codificador de micro-modular Transformer.`nn.Module`, contém um Transformer bloco 、多头注意力(默认 4头) e um regresso头── através de inicialização de determinação de sementes, sem o peso do disco também pode ser repetido.

玩具模型从固定语料学到正确关系:相关查询文档对对的预测分数高于不相关对对──端到端流水线重排双编码器输出,重排后的前 k 项与标准标签相关──

### 延迟与质量 (Latezência vs qualidade)

两阶段流水线有一个可调度 N.  在留出查询集上从5到100 扫描 N,便得到曲线.

| N | 第二阶段 Recall@1 | 每查询交叉编码器前向传播次数 | 延迟 |
|---|--------------------|---------------------------------------|---------|
| 5 | 0.62 | 5 | 低 |
| 20 | 0.81 | 20 | 中 |
| 50 | 0.86 | 50 | 高 |
| 100 | 0.86 | 100 | 很高 |

Os números acima são usados para explicar a curva, não o valor de medida no material fixo.

De acordo com a curva de avaliação e a opção de orçamento de atraso, o N. não pode aumentar a taxa de atraso para o duplo N.

```figure
rerank-funnel
```

## 动手实现(Construir)

`code/main.py`实现:

- `CrossEncoder`: pequeno `torch.nn.Module`, contém palavras embutidas, um bloco transformador de uma rede com várias cabeças de atenção e de uma rede anterior, bem como o valor médio de um único sinal de saída.
- `tokenize_pair(query, document)`: colocar duas letras em um único ID sequência, em tipo ID marcando a fronteira, usando padrão e resultados determinados.
- `train_tiny(pairs)`O modelo é um modelo de observação que é capaz de produzir um número razoável de pontos em linguagem fixa.
- `rerank(query, candidates, top_k)`A produção de produtos
- `pipeline(query, retriever, top_n, top_k)`: Duas fases de processo:
- 演示 `main()`Segundo o n° 65 do curso, o relatório é publicado em duas listas, o relatório é publicado em duas fases.

运行:

```bash
python3 code/main.py
```

输出展示双编码器前 N 项、交叉编码器前 K 项及计时摘要──交叉编码器 调用速度慢,但不会遍历整个语料──两阶段总时间仍在请求预算内,同时选择双编码器原排在第二或第三的答案──

## 演示会掩盖的失效模式(Modos de falha a demonstração vai esconder)

**交叉编码器不对称。** `rerank(q, d)`Com`rerank(d, q)`Por isso, a taxa de recomposição é muito menor.

**N 太小，无法暴露问题。**N = K 时, o crossover editor pode reorganizar o K 个候选人, mas não pode colocar o novo candidato na frente K 名; top-K 召回率 won't change, the profit looks like for for zero.

**训练数据泄漏到评估。**O treinamento de etiquetas de trabalho é muito estranho, pois se o treinamento contém perguntas de avaliação, a re-requalificação é muito estranha.

**生产权重是稠密的。**2200 milhões de parâmetros de cross-code de float32  ocupam 88MB ⋅ em compromissos p95                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

**批处理很重要。**O real cross-over editor vai colocar N 个候选人在一批运行中.`_batch_encode`中实现: através `torch.tensor(...)`构建批量 ID 和类型 ID 张量,再执行一次前向传播──不做批处理,延迟会乘以 N──

## 实际应用(Use It)

Modelo de produção:

- Uma fixação de dois codificadores, um codificador de divisão e um N.
- 按(查询,文档 ID) 的哈希缓存重排器输出──同一查询在稳定语料上的重排序不变,缓存命中可直接降低延迟──
- 记录排名第一的交叉编码器分数――首位分数低于语料特定值的查询,是领域外命中;应向LLM 传达我不知道──

## 交付成果(Enviá-lo)

Seção 68                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 练习(Exercícios)

1. De 5 a 50 扫描 N,绘制重排输出回忆@1, encontrar este ponto de virada do语料 fixo.
2. A partir daí, a equipe de treinamento de um computador de código de divisão deve ser avaliada em uma rotina, mas não em uma rotina.
3. Utilizando CLS 词元头替换平均值池化, em comparação com a situação de recepção no linguagem fixa.
4. 加入第二交叉编码器头,预测二元标签文档有没有这个答案──推理时同时使用两头,一排序,一作值判断──
5. A definição de um modelo de código duplo será substituída pela versão de 65o curso, em duas fases, em relação à variação de K 项 antes de usar apenas um código duplo.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 双编码器（Bi-encoder） | “向量检索器” | 独立编码查询和文档，按余弦相似度排序 |
| 交叉编码器（Cross-encoder） | “重排器” | 联合编码（查询，文档），输出一个相关性标量 |
| 两阶段流水线（Two-stage pipeline） | “检索并重排” | 低成本检索器返回 N 项，高成本重排器保留 K 项 |
| N（候选预算，candidate budget） | “重排池” | 每个查询由交叉编码器评分的候选数 |
| 均值池化头（Mean-pooling head） | “最后隐藏层均值” | 将编码器最后一层输出平均成一个向量 |

## 延伸阅读(Ler mais)

- Nogueira、Cho: usar BERT 的段落重排(Passage Re-ranking com BERT),2019: classic交叉编码器排序论文
- Reimers、Gurevych:Sentence-BERT: usando生 BERT 网络的句子嵌入(Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks),2019:双编码器与交叉编码器对比
- [SentenceTransformers 交叉编码器（Cross-Encoders）文档](https://www.sbert.net/examples/applications/cross-encoder/README.html)
- [BGE Reranker v2 模型卡（Model card）](https://huggingface.co/BAAI/bge-reranker-v2-m3)
- 阶段 19 第 65 课: Fornecer o tipo de teste de entrada para esta fase de re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-
- 阶段 19 第 68 课: avaliação dos resultados
