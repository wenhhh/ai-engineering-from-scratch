# 综合实践第 41 课:完整评估管线(Capstone Lesson 41: Pipeline de Avaliação Pública)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Em micro tipo Transformer 上正确统计被掩蔽词元,计算留出集困惑度 (perplexidade)
- A avaliação é totalmente adequada.
- 规范化预测与参考字符串,计算词元级 F1(Token-level F1)。
- 构建本地模拟 大语言模型裁判 (LLM-as-judge), em 15 分评价模型输出──
- Assessoria de quatro questões em um relatório de participação agregada, e fornecimento de cada tarefa

## 问题(O problema)

单指标无法描述语言模型――困惑度反映模型对语言分布的适应程度,但不说明它能否答题――完全匹配检查是否输出标准字符串,但惩罚正确的改述――词元 F1 允许改述,但会被内容错误但词汇重叠的答案欺骗――大语言模型法官能捕捉定性维度,但成本高且具有随机性――

 As necessidades reais de um tubo de trabalho contêm todas as quatro categorias. Cada avaliação abrange a dimensão de outras falhas, executando-se em diferentes conjuntos de dados deixados para o design do indicador. O relatório final apresenta os valores e pontos totais de cada tarefa, permitindo que o revisor veja o peso do modelo.

Esta aula usa um arquivo para construir esta linha de tubulação.

## 概念(O conceito)

```mermaid
flowchart LR
  Model[已训练模型] --> PPL[困惑度评估<br/>留出语言建模数据]
  Model --> EM[完全匹配评估<br/>事实性短答案]
  Model --> F1[词元 F1 评估<br/>开放式答案]
  Model --> J[模拟裁判<br/>1–5 分]
  PPL --> R[报告]
  EM --> R
  F1 --> R
  J --> R
  R --> A[(汇总分数)]
```

Cada avaliação é uma`(model, dataset) -> EvalResult`Função: resultados: carregam valores indicadores, detalhes de cada tipo de verificação, bem como nomes utilizados no conjunto de dados.

## Não sei. Não sei.

困惑度是 `exp(mean negative log-likelihood per token)`❖ Realizar duas armadilhas:

- O valor médio deve ser calculado em função da posição da palavra, e não em função da longitude da série de grandes quantidades.
- 模型预测下一词元, portanto posição `i`O que é o seu nome?`i+1`O que é que é um erro de "out-by-one" é um silêncio: perdas ainda podem ser usadas para treinar, indicadores perdem significado.

 avaliar por lote os postos não preenchidos `-log p(token)`Não há nenhuma definição de quantidade de palavras em um grupo, mas é um valor que é mais seguro em relação à média de batidas.

## 带规范化的完全匹配 (em conformidade com a normalização)

评估运行框架 (Regulamento)                                                                                                                                                                                                                                                          

- Transcrever.
- Para lá, para lá.
- Vai continuar o espaço interno em um espaço.
- Se os dois lados só têm pontos diferentes, desapareçam os últimos.`.`- Não.`!`- Não.`?`)。

规范化让完全匹配具有实用价值──`"Paris"`É verdade,`"Paris."`Também é verdade,`"  paris  "`Assim mesmo. Os indicadores ainda exigem a regulamentação.

## 正确计算词元 F1(Token F1, a direita)

词元 F1 é baseado em 词元袋 (saco de tokens) calculada a taxa de precisão e a taxa de convocação de um número de mudanças e média, passos são os seguintes:

1. 规范化预测与参考,规则与完全匹配相同──
2. 将两者各自分成词元列表 (按空白分词)
3. 统计多重集交集(Multiset interseção)。
4. 精确率 = `intersection_count / len(pred_tokens)`◊ Capacidade de convocação = `intersection_count / len(ref_tokens)`F1 为调和平均数

预测和参考都为空时,F1为1(空匹配); apenas por um lado,F1为0;; este modelo é conforme com o SQuAD 评估参考, pode produzir um valor numérico estável entre diferentes modificações;;

## 本地模拟大语言模型裁判 (Local Mock LLM-as-Judge)

O verdadeiro juiz é o modelo da linha de frente da API. O juiz da aula deve operar offline, portanto, o juiz da aula é o avaliador de determinação: receção de instruções, previsão e referência, retorno.`{1, 2, 3, 4, 5}`No entanto, o número de pessoas que estão em situação de risco de morte não é suficiente para se manterem em condições de saúde.

- 规范化预测 é igual a规范化参考时为 5。
- 预测与参考词元 F1 pelo menos em 0,8 时为 4──
- 词元 F1 在 `[0.5, 0.8)`时为 3...
- 词元 F1 在 `[0.2, 0.5)`时为 2:
- 其他情况为 1──

Não é um verdadeiro juiz, mas a interface é verdadeira. Depois, apenas muda uma função para um modelo real.

```mermaid
flowchart LR
  Inst[指令] --> Judge[模拟裁判]
  Pred[预测] --> Judge
  Ref[参考] --> Judge
  Judge --> Score[1–5 分]
  Judge --> Why[理由]
```

## 汇总(Agregação)

总分是规范化评估分数的加权平均―― cada relatório de avaliação é o seu próprio `[0, 1]`范围分数:

- 困惑度:按 `1 / (1 + log(perplexity))`归一化──困惑度 1 映射为 1,无穷映射为 0──
- 完全匹配: já está`[0, 1]`- Não.
- 词元 F1: já está `[0, 1]`- Não.
- - Não, não.

O peso pode ser configurado, configuração em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato de formato em formato em formato em formato em formato de formato em formato em formato de formato em formato em formato em formato em formato em formato em formato de formato em formato em formato de formato em formato em formato de em formato em formato em formato de em formato de em formato de formato em formato em formato de formato de em formato em formato em formato de em formato em formato de em formato em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de em formato de.

```figure
cg-eval-quadrant
```

## Arquitetura

```mermaid
flowchart TD
  Data[(留出夹具<br/>LM / EM / F1 / Judge)] --> Suite[EvalSuite]
  Model[已训练模型] --> Suite
  Suite --> PE[perplexity_eval]
  Suite --> EE[exact_match_eval]
  Suite --> FE[token_f1_eval]
  Suite --> JE[judge_eval]
  PE --> Agg[汇总器]
  EE --> Agg
  FE --> Agg
  JE --> Agg
  Agg --> R[FinalReport<br/>逐任务 + 汇总]
  R --> JSON[(report.json)]
  R --> Pretty[标准输出表格]
```

`EvalSuite`É um fácil editor. Cada avaliação é uma função independente.`(model, tokenizer, dataset, config)`, voltem .`EvalResult`- Não.`Aggregator`收集结果并生成最终报告――演示印表格,再写入 JSON副本,供下游持续集成(CI)读取──

## Você vai construir o que você vai construir)

实现包含一个 `main.py`E testei.

1. `TinyGPT`§ 3840                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
2. `InstructionTokenizer`:带 INST / RESP / PAD 特殊词元的字节分词器──
3. Quatro 具: linguaje 建模语料、完全匹配集、F1 集和裁判集, cada vinte exemplos de determinação。
4. `perplexity_eval`Retorno contendo confusão e perda de palavras`EvalResult`- Não.
5. `exact_match_eval`Retorno: média total de correspondência e registro de amostras por pessoa.
6. `token_f1_eval`Retorno: retornar média de palavras F1 e notas de cada exemplo.
7. `mock_judge`Com`judge_eval`Por exemplo, a taxa de variação entre os valores de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de
8. `Aggregator.normalise`A avaliação de cada um dos seus componentes é feita por um grupo de especialistas.
9. `Aggregator.aggregate`O relatório sobre a construção de um sistema de gestão de dados
10. `run_demo`O programa de formação é um conjunto de técnicas de formação de formação de um grupo de pesquisadores.

## 阅读报告(Lendo o relatório)

报告分三层:顶部是总分,其下是四项评估数值,再下是诊断用个样本明细―― 运行失败的CI 运行通常需要总分,而追查回归问题的评审需要个样本明细,查看模型答错了哪些输入――

JSON 导出使用稳定键,使CI 看板可跨版本绘制趋势线──格式化表格则供训后查看终端的人阅读──

## 拓展目标(Street metas)

- 添加校准(Calibração) Evaluação: modelo softmax 概率与准确率是否匹配?
- 添加鲁棒性(Robustness) evalua: para cada amostra de perturbações (错字、改述、干扰项), report
- 将模拟裁判替换为通过HTTP调用真实模型,函数签名不变──
- 添加逐任务权重学习: não usar o peso fixo, mas sim adaptar o peso, fazendo com que o modelo seja em conformidade com o objetivo e a ordem de preferência.

 implementar fornecer quatro avaliações 汇总器和报告――true assessment管 line will superpode more dimensions, but the pattern does not change: cada avaliação uma função, um汇总器, um relatório―
