# 经典指标(Métricas clássicas)

> BLEU、ROUGE-L、F1、 completa correspondência、 precisión rate── estes cinco indicadores ainda ocupam a maior parte dos valores numéricos publicados no Mestrado em Matemática  avaliação                                                                                                                                                                                                                                        

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 按明确分词规则实现词元级完全匹配、F1 和准确率──
- Desde o início da implementação do BLEU-4: modificação n 元语法精确率、n 为 1 至 4 的几何平均值、简短惩罚。
-  através da maior sequência pública                                                                                                                                                                                                                                                           
- 按第 70 课的 metric_name 字段分派,让运行器不依赖具体指标──
- Utilizando exemplos de referência e não o comportamento de fixação de veículos de referência gerado por terceiros.

```figure
cd-bleu-overlap
```

## Porquê reimplementar)

Você vai ler um artigo relatório BLEU 28.3, outro relatório BLEU 0.283── você vai encontrar duas bibliotecas de ROUGE-L divisão de diferença de muito, apenas por um primeiro transcrever e outro não.

標準庫加 numpy 足夠──BLEU é计数和截断,ROUGE-L é動态规划,F1 é um conjunto de palavras.

## 分词(Tokenisation)

- Não .`re.findall(r"\w+", text.lower())`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

```python
TOKEN_RE = re.compile(r"\w+", re.UNICODE)
def tokenize(text):
    return TOKEN_RE.findall(text.lower())
```

É um processo de simplificação. A produção precisa de um sistema de simplificação.

## 完全匹配 (correspondência exacta)

```python
def exact_match(pred, targets):
    return float(any(pred.strip() == t.strip() for t in targets))
```

Cada tarefa retorna a 1.0 ou 0.0, o valor de aglomeração do conjunto de dados é o valor médio.

## 词元级 F1(Token-level F1)

Para prever e estabelecer objetivos, definição de um valor médio.

```mermaid
flowchart LR
    A[预测文本] -->|分词| P[预测词元]
    B[目标文本] -->|分词| T[目标词元]
    P --> X[多重集交集]
    T --> X
    X --> PR[精确率 = inter / pred]
    X --> RE[召回率 = inter / target]
    PR --> F[F1 = 2 P R / P + R]
    RE --> F
```

Multi-Objective Tasks Get Best F1 on the Goal List, compatível com o relatório amplo da SQuAD.

## BLEU-4(BLEU-4)

BLEU é um indicador de tradução clássico, também usado em resumos.

Para cada candidato, calcular n para 1、2、3、4 时的修正 n 元语法精确率──修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 修正精确率── 精确率── 修正精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率── 精确率

```mermaid
flowchart TD
    A[候选词元] --> B[统计 n 元语法 n=1..4]
    R[参考词元] --> C[各 n 元语法最大计数]
    B --> D[截断 n 元语法计数]
    C --> D
    D --> E[修正精确率 p_n]
    A --> F[候选长度 c]
    R --> G[参考长度 r]
    F --> BP[BP = 1 if c>=r else exp 1 - r/c]
    G --> BP
    E --> M[p_n 的几何均值]
    M --> S[BLEU = BP * geo mean]
    BP --> S
```

A norma de planeamento é o chamado método Lin 和 Och 1: tomar em relação ao número, para cada n n elementos de linguagem, a taxa de precisão molecular de divisão de todas as partes.`log 0`, e os resultados da candidatura ainda estão perto de um valor não compensado.

## A Comissão não pode alterar a sua posição.

ROUGE-L comparar candidatos com a sequência de referências  LCS  LCS  Catch word order  LCS  LCS  Catch word order  LCS  LCS  Catch word order  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  LCS  L L L L L L L L L L L L L L L L L L L L L L`lcs / reference length`Precisação`lcs / candidate length`, em F-beta 组合; beta 为一时是对称 F1 形式──

```python
def lcs_length(a, b):
    n, m = len(a), len(b)
    dp = numpy.zeros((n + 1, m + 1), dtype=int)
    for i in range(n):
        for j in range(m):
            if a[i] == b[j]:
                dp[i+1, j+1] = dp[i, j] + 1
            else:
                dp[i+1, j+1] = max(dp[i+1, j], dp[i, j+1])
    return int(dp[n, m])
```

Numpy 表让实现易读,纯Python 列表也可行──选择 ROUGE-L 的任务需要支付每任务 $O(n m)$开销──tipo resumo de longa duração ainda menor que um milésimo de segundo──

## 准确率(Precisão)

Em tarefas de classe, a taxa de precisão é de correspondência total: apenas se a previsão de uma lista de correspondência é de 1 分.`metric_name`Por isso, não é necessário comparar os caracteres em um operador.

## 分派契约(Contrato de expedição)

Único ingresso`score(metric_name, prediction, targets)`, voltem .`[0, 1]`O operador não está em conformidade com o nome de identificação, apenas se transfere para a chamada e escrever o resultado.

```python
def score(metric_name, pred, targets):
    if metric_name == "exact_match":
        return exact_match(pred, targets)
    if metric_name == "f1":
        return max(f1_score(pred, t) for t in targets)
    if metric_name == "bleu_4":
        return max(bleu4(pred, t) for t in targets)
    if metric_name == "rouge_l":
        return max(rouge_l(pred, t) for t in targets)
    if metric_name == "accuracy":
        return accuracy(pred, targets)
    raise ValueError(f"unknown metric_name: {metric_name}")
```

`code_exec`Em 72o curso, e então, ele vai entrar em um sistema de distribuição.

## 本课不做什么(O que esta lição não faz)

Não se utiliza o modelo, não se realiza mais do que o artigo 70.o, não se calcula o valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor

## 如何阅读代码(Como ler o código)

`main.py`Definir cada indicador como função independente, e fornecer distribuidores.`_reference_examples`块── apresentação de oito exemplos de operando em um distribuidor e imprimindo cada indicador.`code/tests/test_metrics.py`固定参考向量,检验各边界情况:空预测、空参考、无共享词元、完全匹配、重复短语截断──

De cima para baixo`main.py`, função por complexidade排列──exact_match 和 accuracy de cada linha, F1 六行──BLEU 和 ROUGE-L é uma parte mais complexa, contendo regras de planeamento e detalhes de anotação de LCS 递推的注释──

## 进一步探索(Vamos mais longe)

Os indicadores clássicos são necessários, mas não suficientes. Eles são recompensados por superficies de sobreposição, mas deixam de ter significado. A solução é a de confiar em um nível básico clássico, re-imposição baseada em um modelo de indicadores.
