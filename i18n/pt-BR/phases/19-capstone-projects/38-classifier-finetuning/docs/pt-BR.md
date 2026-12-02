# 综合实践第 38 课:更换模型头进行分类器微调(Capstone Lesson 38: Classifier Fine-Tuning by Head Swap)

> O primeiro conjunto de práticas da linha B (Capstone) ∼ Pre-training Language Model é composto por um conjunto de blocos de atenção própria, o fim é o pre-testamento de palavras. Quando o modelo não se encaixa, o assunto é amplamente disponível.

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Não reinicializado, será substituído por cabeçalho de classificação.
- Usar o mesmo ciclo de treinamento para realizar duas formas de treinamento:
- Construir um sistema de dados de dados, completar um sistema de dados e de dados.
- Desde o original lógico valor (Logits) calcular precisão (Precisão) 、召回率 (Recall) 、F1 和混矩阵 (Confusion Matrix) 、
- Análise de quantidade de parâmetros ∞ Balanço entre o tempo de treinamento e o espaço de melhoria de desempenho ∞

## 问题(O problema)

Você já está no banco de dados do mundo de linguagem. O seu último estado oculto será projetado em um dicionário de 1000 palavras. Agora você tem 800 artigos marcados para lixo ou mensagens curtas normais, precisa de uma segunda classe.

错误选择 foi feita em 800 样本从零训练全新分类器――预训模型主体已编码词语身份、位置、简单共现等有用结构―― o que foi abandonado, vai ser um desperdício de construir estas estruturas.

 duas opções corretais são:  subjetivos de mudança de modelo,  subjetivos de mudança de modelo,  subjetivos de mudança de modelo,  subjetivos de treinamento.                                                                                                                                                                                                                                     

Esta aula realiza duas formas ao mesmo tempo, deixando-te em comparação com a mesma.

## 概念(O conceito)

```mermaid
flowchart LR
  T[词元] --> E[词元 + 位置<br/>嵌入]
  E --> B[Transformer 主体<br/>N 个块]
  B --> H1[旧：语言模型头<br/>词汇表投影]
  B --> H2[新：分类头<br/>线性映射到 2 个逻辑值]
  H2 --> L[交叉熵损失<br/>与标签比较]
```

模型是函数 `f_theta(tokens) -> hidden_states`, modelo é uma função .`g_phi(hidden) -> logits`                                                                                                                                                                                                                                                              `theta`, substituir`g_phi`                                                                                                                                                                                                                                                              

Há dois grupos que precisam de atenção para os parâmetros de treinamento:

- `theta`(Ossete): Cada bloco de atenção tem um peso de dez mil.
- `phi`(模型头):`hidden_dim * num_classes`个权重加偏置──

Só treinando, para`phi`计算梯度,对 `theta`                                                                                                                                                                                                                                                                                                                                                                                                         `requires_grad=False`Para realizar, otimizador é apenas processar o modelo, o objeto manter o resultado.

O total de pequenas mudanças permite que a gradiência reabre todo o conjunto, o peso do sujeito mudando com o seu peso para adaptar-se ao seu objetivo.

## 池化问题 (A questão do conjunto)

Cada sequência precisa de um êmbolo, em vez de cada palavra em um êmbolo.

- **均值池化（Mean pool）**A concentração de concentração é aumentada, a média de estado oculto na sequência é aumentada.
- **CLS 池化（CLS pool）**Em primeiro lugar, o que é um termo que é usado para expressão:
- **末词元池化（Last-token pool）**O que é o que se passa com o "GPT" ?

Esta aula usa a concentração de atenção expressa para ocultar o aumento de peso.

```mermaid
flowchart LR
  H[隐藏状态<br/>B x T x D] --> M[掩蔽填充位置]
  M --> S[沿 T 求和]
  S --> N[除以<br/>非填充数量]
  N --> P[池化结果<br/>B x D]
  P --> C[分类头<br/>D x 2]
```

## O número de dados

`code/main.py`确定性生成 800 条短信,垃圾和正常各 400 条,类别平衡──生成器使用固定种子,选择模板并替换槽位内容,生成长度为5至25个词元的短信──真实数据集存在该具没有噪音,具的目的是可复现──

O número de testes de forma estratificada é de 50/50 e a percentagem de testes de forma conhecida é de 60%.

## As métricas)

2 - Categoria:Classificação de dados

- `TP`Previo: Previo lixo, realmente para lixo.
- `FP`Previo: Previo lixo, praticamente normal.
- `FN`Prevé-se normal, na prática, para o lixo.
- `TN`Previo: Previo: Normal, prático: Normal

Três principais indicadores:

- `precision = TP / (TP + FP)`Em um breve texto, quanto é que o lixo realmente ocupa?
- `recall = TP / (TP + FN)`O modelo é muito bom.
- `F1 = 2 * P * R / (P + R)`A média harmoniosa dos dois é:

混矩阵以2x2 网格印四计数――演示将两种训练方式的矩阵输出到标准输出(stdout)。

```figure
cap-classifier-head-swap
```

## Arquitetura

```mermaid
flowchart TD
  Toks[(短信夹具<br/>800 条标注数据)] --> Tok[ByteTokenizer<br/>词汇表 260]
  Tok --> DS[ClassificationDataset<br/>填充 + 掩码]
  DS --> DL[DataLoader<br/>组批]
  DL --> M[分类器<br/>主体 + 均值池化 + 模型头]
  M --> L[交叉熵损失]
  L --> O[Adam 优化器]
  O -->|仅训练头| M
  O -->|全量微调| M
  M --> E[评估器<br/>P / R / F1]
```

O principal é um pequeno transformador projetado de forma planejada: palavra汇表 260、隐藏维度 64、4个头、2个块、最大序列 32、规模小到可以在CPU上九十秒内将两种方式都训练到收──本课不提供已预训练的主体; é instruído por`pretrain_quick`Função auxiliar: realizar cinco rotas de treinamento de modelos de linguagem no mesmo texto, fornecer um ponto de partida extraordinário para o tema, para que o curso se mantenha independente e completo.

## Você vai construir o que você vai construir)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `main.py`和一个测试模块(`code/tests/test_main.py`) composição:

1. `ByteTokenizer`O que é o "pre-reservado"?
2. `Block`O primeiro é o de um bloco de transformador, que inclui vários blocos de transformação, em que o primeiro é um bloco de transformação.
3. `LMBody`O que é um "conjunto de palavras"?
4. `MeanPool`A partir de agora, o número de pessoas que estão em situação de risco é de aproximadamente 0,5%.
5. `Classifier`O que é um exemplo de um mesmo objeto?
6. `freeze_body`和 `unfreeze_body`: trocar os principais parâmetros `requires_grad`- Não.
7. `train_classifier`Otimizadores de configuração de parâmetros de uso comum, modelos de recepção e de configuração de parâmetros de treinamento atuais.
8. `evaluate`:运行测试集, retornar `Metrics(precision, recall, f1, confusion)`- Não.
9. `run_demo`O que é um dos principais aspectos da formação profissional é a formação profissional, a formação profissional e a formação profissional.

## Por que é importante a comparação?

                                                                                                                                                                                                                                                              

Este curso não é um vencedor, mas ensina-o a entender o valor e o custo. Quando 800 amostras adicionadas a um subjetivo, apenas o treinamento é uma escolha adequada.`train_classifier`处理两种方式,一次调用即可切换──

## 拓展目标(Street metas)

- Adicionar apenas a terceira maneira de resolver o último bloco, às vezes chamado de partial micro-tuning (partial fine-tuning) ⋅ é mais baixo do que o total de micro-tuning, do que apenas treinar o teste para aprender mais ⋅
- 添加学习率调度器 ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()                                                                                                                          
- Usable learn attention pool (Pulse de atenção aprendida) substituir o valor médio de um pesquisa de atenção pequena com uma única consulta de atenção aprendida.

O desenvolvimento da tecnologia permite a expansão, a determinação dos níveis de desenvolvimento e a melhoria dos índices de desenvolvimento.
