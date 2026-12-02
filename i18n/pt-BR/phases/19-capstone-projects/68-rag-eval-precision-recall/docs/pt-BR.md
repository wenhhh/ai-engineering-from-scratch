# RAG  avaliação: precisão, recall, MRR, nDCG, fidelidade, relevância da resposta)

> Se não puder dar simultaneamente a avaliação de pesquisa e resposta, não poderá entregar sistema.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 06 课（RAG）、10 课（评估）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64、65、66、67 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- 根据标准相关性标注(Qrels)计算四项检索指标:precision@k、recall@k、MRR(平均倒数排名) 和 nDCG@k。
- 計算二項答案评分指标: fidelidade (de acordo com o seu teorema)
- Construir um documento de avaliação de ponta a ponta, contendo um documento de consulta, um documento de identificação e um texto de resposta.
- 阅读标标值,诊断流水线失效环节:检索、排序、生成或依据关联──

## 问题(O problema)

O sistema RAG tem pelo menos quatro componentes: bloco de bloco, pesquisa, pesquisa e gerador. Qualquer um deles pode levar a uma resposta errada.

Usuário relatório resposta erro. É um bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de bloco de blo

- 检索指标,评分检索器返回的内容──
- 排序指标,评分正确块在序列中的位置──
- 忠诚度, 评分生成器是否局限于检索上下文──
- 答案相关性,评分答案究竟是否回应问题──

Esta aula é baseada em Qrels fixes 文件构建全部六项指标──评估离线且确定;生产中将模拟的LLM 评判者换成真实模型──

## 概念(O conceito)

```mermaid
flowchart LR
  Qrels[Qrels：查询 + 标准文档 + 标准答案] --> Retriever[检索器]
  Retriever --> Top[前 K 篇文档]
  Top --> Retrieval[精确率/召回率/MRR/nDCG]
  Qrels --> Gen[答案生成器]
  Top --> Gen
  Gen --> Answer[生成答案]
  Answer --> Faithful[忠实度]
  Top --> Faithful
  Answer --> Relevant[答案相关性]
  Qrels --> Relevant
```

### Precision@k)

检索器返回的前 k 篇文档中,有多少比例属于标准集合?若标准集合有三篇,返回的前三篇包含其中两篇和一篇错误文档,precision@3 就是 2/3──无关块成本高时使用精确率,例如生成器在其上浪费词元,或该块污染答案──

### Precursão de recrutamento

Se o conjunto padrão tem três, os cinco primeiros incluem todos eles, recall@5 é 1.0。

O gerador de dados geralmente é um indicador principal de recall@k.

### 平均倒数排名(MRR,Rango recíproco médio)

Para cada consulta, encontrar a primeira posição do arquivo relacionado na lista de classificação, o número de dados é classificado como 1 / posição, re-para a consulta, o valor médio de coleta de dados.

MRR atribui muito poder a primeira posição.

### Pre 项归一化折损累计增益 (pre 项归一化折损累累计增益)

归一化折损累计增益 (NORMALIZADO GRAFTO CUMULATIVO) é uma fórmula completa de:

NDCG 支持分级相关性:标准标注可以指定文档 A 为 3,B 为 2,C 为 1。MRR 和 recall@k 会把所有相关性压力成二元值──每一个查询有多篇部分相关文档时,应使用nDCG──

### 忠实度(Fidelidade)

Para cada conclusão da resposta gerada, o teste de pesquisa sobre se a pesquisa é apoiada.

忠实度捕捉生成器编制内容的失效模式──即使检索器返回正确块,会产生幻觉的生成器仍有问题──忠实度也称依据性 (基性) 、支持度 (支持度) 、归因 (attribution) ‖

Esta aula utiliza a determinação para a realização da fidelidade, verificando se a sobreposição entre o valor de cada argumento e o valor de cada argumento é verificada.

### 答案相关性(Respostas relevantes)

答案是否真正回应问题? 忠诚度问答案是否有上下文依据,答案相关性问答案是否围绕问题──答案是否忠诚但离题的答案,忠诚度高而相关性低;简短、切题但忽视上下文答案,相关性高而忠诚度低──

标准实现同样采用 LLM 评判者,输入(问题,答案),询问答案是否回应问题──本课实现词元重叠评判者的替代──

## 固定相关性标注(O dispositivo está pronto)

```python
{
  "qid": "q1",
  "query": "what is the abort threshold for multipart uploads",
  "gold_doc_ids": ["d1", "d3"],
  "gold_answer_substring": "three failed parts",
  "graded_relevance": {"d1": 3, "d3": 2},
}
```

Cada consulta leva consigo:
- 查询字符串;
- 标准文档 ID 集合(usados para a precisão de taxas 召回率  MRR);
- 分级相关性字典 (nDCG) para uso em língua inglesa;
- 標準答案子串 (), como referência de dados de cada Qrel; 本课忠度通过对照检索上下文评判提取的结论计算,而不是对照该子串)

O curso fornece dados fixos sobre a construção manual, para que a avaliação seja feita.

```figure
ci-rag-metric-ladder
```

## 动手实现(Construir)

`code/main.py`实现:

- `precision_at_k(retrieved, gold, k)`: conforme definido implementar:
- `recall_at_k(retrieved, gold, k)`: conforme definido implementar:
- `mean_reciprocal_rank(retrieved_list_of_lists, gold_list)`O valor de referência é:
- `ndcg_at_k(retrieved, graded_relevance, k)`O valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de
- `extract_claims(answer)`A resposta será dividida em conclusões em forma de frase.
- `faithfulness(claims, context_texts, judge)`A taxa de conclusões apoiada foi determinada.
- `answer_relevance(question, answer, judge)`O que é que se passa?
- `MockJudge`O que é um "prefeito" de uma empresa de ensino superior?
- `evaluate_pipeline(pipeline_fn, qrels, ks)`• "Controle de dados"
- 演示在 qrels 上运行三种流水线变体(分块器基线、混合检索、混合检索 + 重排),印印标签表──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出在一张表中显示各变体的精度@k、recall@k、MRR、nDCG@k、忠诚度和答案相关性── 混合检索的召回率优于分块器基线,重排的MRR优于混合检索──

## 通过指标诊断故障(Lendo as métricas para diagnosticar falhas)

| 症状 | 可能原因 | 修复对象 |
|---------|-------------|-------------|
| recall@k 低，precision@k 低 | 分块器切断答案，或检索器找不到它 | 分块边界（第 64 课）或检索模态（第 65 课） |
| recall@k 尚可，MRR 低 | 正确块位于前 k 项但不在首位 | 重排器（第 66 课） |
| MRR 高，忠实度低 | 上下文正确，生成器仍编造内容 | 生成提示词；强制引用或拒答 |
| 忠实度高，相关性低 | 答案有依据但离题 | 查询改写器（第 67 课）或生成提示词 |
| 四者都高，用户仍抱怨 | 评估集缺乏代表性 | 用真实用户查询扩充 qrels |

## 演示会掩盖的失效模式(Modos de falha a demonstração vai esconder)

**LLM 评判者偏差。**模型对自身输出忠诚度评价偏高. 评审员应采用与生成器不同的模型系列,或对样本的人工评价.

**Qrels 过期。**语料变化时标准答案会漂移──2024 年 1 月还是 q1 标准答案的文档,到 2024 年 10 月可能因团队重命名函数而不再正确──安排每季复核 qrels──

**忠实度微观检查遗漏宏观论断。**逐句忠实度可能通过,但答案整体结构仍误导──除自动指标外,加入样本级定性复核──

**Recall@k 掩盖逐查询失效。**O número de pessoas que se encontram em situação de risco de morte ou de morte é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 90% e a taxa de recuperação é de aproximadamente 5% e a taxa de recuperação é de aproximadamente 5% e a taxa de recuperação é de aproximadamente 5% e a taxa de recuperação é de aproximadamente de 5% e de 5% respectivamente.

## 实际应用(Use It)

Modelo de produção:

- Cada revisão do teste ou gerador é avaliada, será recall@k retornar para o teste falhado.
- 保存每个查询的标标志轨迹──用户投诉时,查找匹配的类别条目,检查是否应抓获这个问题──
- Qrels 层:20 查询的冒烟集在CI 运行,200 查询的归归集每晚运行,2000 查询的深入集每周运行──

## 交付成果(Enviá-lo)

Seção 69                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 练习(Exercícios)

1. 加入第五项检索指标:hit-rate@k,与 recall@k 比较,解释何时不同──
2. 实现分级忠实度:0(不支持) 、1(部分支持) 、2(完全支持),相应更新指标──
3. Usar o modelo real para usar o método de avaliação, medir os dois em divisões no material de linguagem fixo.
4. 加入查询类别切片(字面句多主题),报告每个切片的标标──
5. 加入答案长度指标, análise da sua correlação com a fidelidade并绘图

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 前 k 项精确率（Precision@k） | “相对于检索结果的命中率” | 前 k 项中属于标准集合的比例 |
| 前 k 项召回率（Recall@k） | “相对于标准集合的命中率” | 标准集合中位于前 k 项的比例 |
| 平均倒数排名（MRR） | “首次命中位置” | 第一篇相关文档的 1 / rank 的均值 |
| 前 k 项归一化折损累计增益（nDCG@k） | “分级排序质量” | 前 k 项 DCG 除以理想 DCG |
| 忠实度（Faithfulness） | “依据性” | 答案论断获检索上下文支持的比例 |
| 答案相关性（Answer relevance） | “是否回应问题？” | 答案是否符合问题意图 |
| 相关性标注（Qrels） | “标准标签” | 标注后的查询及其标准文档和答案集合 |

## 延伸阅读(Ler mais)

- Buckley、Voorhees: avaliação de indicadores de estabilidade
- Jarvelin、Kekalainen: baseada em acumulação de aumentos de informação检索技术评估(Cumulado Valoração baseada em ganhos de IR técnicas):nDCG 论文
- [Ragas：RAG 流水线自动评估（Automated Evaluation of RAG Pipelines）](https://docs.ragas.io)
- [Anthropic：上下文检索介绍（Introducing Contextual Retrieval）](https://www.anthropic.com/engineering/contextual-retrieval)- Utilize 1 减去 recall@20 为检索评分──
- 阶段 11 第 10 课: avaliação framework基础
- 阶段 19 第 6467 课:本课评估的组件
- 阶段 19 第 69 课:本评估评分的端到端流水线
