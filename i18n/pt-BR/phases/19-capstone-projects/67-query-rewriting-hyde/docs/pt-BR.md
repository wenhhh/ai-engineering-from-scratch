# 查询改写:HyDE、多查询与分解(Query Reescreving: HyDE, Multi-Query, and Decomposition)

> A consulta de entrada do usuário não é a consulta que o pesquisador quer.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 04 课（嵌入）、06 课（RAG）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64、65 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- 实现假设文档嵌入(HyDE: gerar resposta e embutida, usando esse volume para substituir o volume de pesquisa.
- 实现多查询扩展:将一个查询改述为 N 个查询,分别检索,再用倒数排名融合合并其并集──
- 实现查询分解:将复杂问题拆为子问题,分别检索并合并──
- Em linguagem fixa, comparar diretamente três tipos de redação, explicar as estratégias.
-                                                                                                                                                                                                                                                               

## 问题(O problema)

O usuário da entrada  sobrefaça e orçamento esgotado, nossa equipe como fazer?── o arquivo do conteúdo escreve: AbortMultipartOnFail em S3 segmentos de uploads que foram interrompidos quando a entrada falhou, e reduzido o orçamento de reexame de cada caixa de armazenamento  Pesquisa com o arquivo não compartilha nome nome短语,BM25  Como resultado da falta de verificação  Bi-encoder classifica o arquivo em terceiro ou quarto lugar, pois o volume de consulta entra em desvio e desvia a tarefa de eliminação  não  Suspende a transmissão em um espaço embuçado                                                                                                                                                                            

 solução é a consulta contacto examinador pre-reescrever. 2023 ano Gao etc.

两种近亲技术可与HyDE 合作――多查询扩展(Microsoft GraphRAG 使用术语) geração de consultas N 个改述,分别检索后合并――分解( em 2024 Stanford DSPy 工作中以子查询分解推广)

Esta aula realiza todas as três estratégias, em função do mesmo linguagem fixa.

## 概念(O conceito)

```mermaid
flowchart LR
  Query[用户查询] --> HyDE[HyDE：生成虚构答案]
  Query --> MQ[多查询：N 个改述]
  Query --> DC[分解：子问题]
  HyDE --> Embed1[嵌入虚构答案]
  MQ --> Embed2[嵌入各改述]
  DC --> Embed3[嵌入各子问题]
  Embed1 --> Retrieve[混合检索器]
  Embed2 --> Retrieve
  Embed3 --> Retrieve
  Retrieve --> Merge[RRF 合并]
  Merge --> Out[前 K 项]
```

### HyDE 详解(HyDE em detalhes)

HyDE Utilizando LLM 撰写的假设文档向量替代用户查询向量──提示词很短:

```
你是一位领域专家。写一段回答以下问题的文字。
使用该领域文档会采用的词汇和表达方式。
不要拒绝，不要说自己不知道。

问题：{user_query}

段落：
```

Como resposta a facto, a resposta do LLM é errada, pois não entende o seu texto. Isto não tem relação. O pesquisador tem um problema com a distribuição de palavras, mas não com a verdade.

Produção em geral será um limite de dois ou três frases.

### 多查询扩展详解(Expansão de várias consultas em detalhes)

O que é o que você quer dizer com o seu nome?

```
用 {N} 种不同方式改写以下问题。每个改写必须保留原始意图。
按 1 至 {N} 编号。不要添加解释。
```

Para cada revisão, reutilizar RRF (RRF) (§ 65 课程相同算法) 合并 N 个排列表――成本低、可并行、结果确定──

Quando o usuário expressa apenas uma das várias formas de perguntas, e a revisão pode fazer perguntas melhores, muitas consultas são bem sucedidas.

### 分解详解(Decompositividade em detalhes)

Uma só procura não pode satisfazer vários aspectos do problema.

```
以下问题可能需要来自多个不同主题的信息。
将其分解为子问题列表。每个子问题必须能够独立回答。
如果问题已经不可再分，则原样返回。

问题：{user_query}
```

逐子问题检索,再合并──对于包含连词、多句比较或两个无关主题的问题,分解是合适工具──对原子问题则不适;此时分解器应回归单一问题,而不是编制虚假子问题──

### Por que existem todas as três estratégias ?

O sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção opera em três formas: o sistema de produção operação opera em três formas: o sistema de produção operação opera em três formas: o sistema de produção operação operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional operacional opera

## 模拟 LLM(O Falso LLM)

O Mestrado em Direito e Direito em Direito é um pequeno formulário de pesquisa de acordo com o índice de consulta do usuário, e para consulta invisível é fornecido o seguinte formulário de pesquisa:

- Cada consulta de teste fixo: um segmento de uma boa hipóteses já escrita, três modificações e uma explicação.
- Inquérito desconhecido: determinação de mudança, 提取查询实词,通过同义词映射扩展并返回结果──

 É importante que a estrutura do modelo de componentes, não o dados. 

```figure
cd-hyde-vector
```

## 动手实现(Construir)

`code/main.py`实现:

- `MockLLM`A definição acima é substituída.
- `HyDERewriter`O programa de formação em formação profissional é um dos principais programas de formação profissional.`RewriteResult`返回改写输出,包含假设文本和检索器应使用的查询──
- `MultiQueryRewriter`O processo de formação de professores de ensino superior é um processo de formação de professores de ensino superior.
- `DecomposeRewriter`O que é que é o problema?
- `retrieve_with_rewriter`O resultado é:
- 演示在固定语料上运行三种改写机,印哪种策略首先返回标准答案文档──

检索器复用第 65 课的结构(混合 BM25 + 密检索),融合仍为RRF──唯一新增结构是小型改写器接口──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出包含各策略排名和最终摘要──HyDE 在表达不匹配查询上胜出,多查询在改述差异查询上胜出,分解在多主题查询上胜出──回归方案(无改写器) pelo menos em uma das três categorias 落败──

## 演示会掩盖的失效模式(Modos de falha a demonstração vai esconder)

**HyDE 错误臆造语料特有标识符。**模型编制函数名──假设文本在正确文档上 BM25 分数骤降,因为编制名称成为没有索引中的高权重词元──限制假设文本长度,并融合中降低 BM25 权重──

**多查询改写全部趋同。**O modelo mais fraco produz três revisões quase iguais, N vezes o teste retorna ao mesmo anterior, RRF 合并并不是优于单次检索──在改写提示词中明确要求多样性,并通过 Jaccard 检测重复──

**分解过度切分。**O problema do átomo será transformado em uma lista, cada pesquisa retornará ao mesmo arquivo, mas a classificação diminuirá, e a concentração será menor do que a pesquisa original.

**延迟倍增。**HyDE 需要一次LLM 调用──多查询需要一次LLM 调用生成 N 个改写,再做 N 次检索──分解需要一次LLM 调用,再做 M 次检索──检索可并行,LLM 调用决定延迟下限──

## 实际应用(Use It)

Modelo de produção:

- 按查询长度逐查询选择策略:短原子查询多查询,复杂多句查询分解,术语密集查询 HyDE──
- 按查询哈希缓存改写器输出, numerosos inquéritos serão repetidos.
- Três estratégias são executadas, reutilizar RRF e reunir três resultados para um.

## 交付成果(Enviá-lo)

Seção 69                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 练习(Exercícios)

1. 实现 RAG-Fusion(2024年多查询变体),让改写器有意生成多样化改述,再由重排步骤(第 66 课) seleccionar lista final。
2. 增加第四种策略:后退提示(Step-back prompting),让LLM 提出更一般的问题,根据此检索,再缩小范围──在固定语料上比较──
3. 加入问题是否原子化判断头,训练分解器识别原子查询──测量前后的过度切分率──
4. Usar o modelo real para substituir o modelo LLM, técnica de medição  em cada estratégia 
5. Para cada revisão, adicione o número de credores, deixe-se abaixo do valor da revisão, medida o impacto sobre a taxa de convocação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 假设文档嵌入（HyDE） | “虚构文档检索” | LLM 写答案，嵌入该答案并据此检索，而不是嵌入查询 |
| 多查询（Multi-query） | “改述扩展” | 查询改写 N 次，检索 N 次，再以 RRF 合并 |
| 分解（Decomposition） | “子查询切分” | 多主题查询拆为子问题，分别检索 |
| 原子查询（Atomic query） | “单主题” | 不编造虚假子问题就无法继续分解 |
| 后退提示（Step-back） | “抽象查询” | 提出更一般的问题，检索，再缩小范围 |

## 延伸阅读(Ler mais)

- Gao、Ma、Lin、Callan:无相关性标签的精确零样本密检索(Precisos tiros zero-Densos Retrieval sem etiquetas de relevância) (HyDE),2023
- Microsoft Research:检索的多查询扩展(Multi-Query Expansion for Retrieval)
- Stanford DSPy:多跳问答的子查询分解(Subquery Decomposition for Multi-Hop QA)
- [LlamaIndex 查询变换（Query transformations）文档](https://docs.llamaindex.ai/en/stable/optimizing/advanced_retrieval/query_transformations/)
- 阶段 11 第 07 课: Modelo de RAG
- 阶段 19 第 65 课: Receber este modifica-secriador
- 阶段 19 第 68 课: medidas de avaliação dos benefícios dos
