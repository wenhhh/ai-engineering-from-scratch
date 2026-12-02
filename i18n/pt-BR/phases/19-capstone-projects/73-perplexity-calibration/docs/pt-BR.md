# 困惑度与校准 (perplexidade e calibração)

> O modelo se afirma ter 90% de certeza em relação a mil respostas, mas apenas responde a 600, não tem boa calibração. A calibração é metade de avaliação de credibilidade, a outra metade é confusão, para explicar se o modelo acha que deixar o texto em si é razoável.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70、71 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- De acordo com o modelo adaptador fornecido, a probabilidade de quantidade de palavras em relação a números, calcula-se a confusão de classes de palavras em relação ao material.
-                                                                                                                                                                                                                                                               
- 計算 Brier 分数 (() = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =
- Construir dados de cartografia de confiança e precisão de curvas de taxa de precisão.
- O quadro de avaliação será integrado, permitindo que os operadores possam adicionar relatórios de modelo.`perplexity`- Não.`ece`和 `brier`Número de valores

```figure
cd-reliability-diagram
```

## O que a perplexidade lhe diz)

困惑度 (perplexity) é um índice de média negativa por palavra em relação ao número de semelhanças, cada vez menor. 困惑度为一, indica que o modelo é de 8 a 12 para cada palavra real distribuída. 困惑度等于表大小,表示模型均预测,什么也没学会. 困惑度 (concursão) é um índice de média negativa por palavra em relação ao número de semelhanças, cada vez menor.

框架 não calcula automaticamente a probabilidade numérica, que é fornecida pelo modelo adaptador.

```python
def perplexity(neg_log_probs, token_counts):
    total_nll = sum(neg_log_probs)
    total_tokens = sum(token_counts)
    return math.exp(total_nll / total_tokens)
```

实现处理零词元边界,并断言负对数概率非负――常见错误是忘记负号:适配器返回 `log p`Não é`-log p`, vai surgir uma confusão menor do que uma, é impossível.

## ECE 衡量什么(Que medidas do ECE)

期望校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期校准差 (ECE) 预期差 (ECE) 预期差 (ECE) 预期差) 预期差 (ECE) 预期差 (ECE) 预期差) 预期差 (ECE) 预期差 (ECE) 预期差) 预期差 (ECE) 预期差 (ECE) 预期差) 预期差 (ECE) 预期差 (ECE) 预期差) 差 (ECE) 预期差) 预期差 (ECE) 预期差 (ECE) 预期差) 预期差 (ECE) 预期差 (E) 预期差 (E) 预期差) 预期差 (E) 预期差 (E) 预期) 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预期 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预计 预

```mermaid
flowchart TD
    A[N 个预测，置信度 p，正确性 y] --> B[按 p 分入 M 个箱]
    B --> C[逐箱计算平均置信度与平均准确率]
    C --> D[gap = abs avg conf - avg acc]
    D --> E[按箱大小 / N 加权]
    E --> F[ECE = 加权差距之和]
```

标准形式在 `[0, 1]`上使用十等宽盒──实现支持任意正整数盒数,暴露 `bins`参数,让运行器可在发表惯例 () 10与比较惯例 (15) 15

O ECE recebe o número de caixas e a quantidade de amostras. Em 10 caixas, não pode ser distinguido entre 0,02 ECE e ruído de um momento para outro.

## Brier 分数比 ECE 多做什么(O que Brier pontuação faz que ECE não)

A ECE apenas se preocupa com a diferença média dentro de cada caixa. Ela toma uma diferença absoluta dentro da caixa, de modo que as diferências entre as diferentes caixas não se compensam mutuamente; mas dentro da mesma caixa pode compensar se, na mesma caixa, algumas previsões forem excessivamente confiantes e outras previsões sejam insuficientes, o valor médio da caixa pode coincidir, o que faz com que a caixa quase não contribua para a ECE, mas a classificação local de cada previsão dentro da caixa é realmente muito diferente.

O resultado do Brier é`mean((p_i - y_i)^2)`, pode ser decomposto em confiabilidade, resolução e incerteza, e pode ser decomposto em painéis de instrumentos,

```python
def brier(p, y):
    return float(np.mean((p - y) ** 2))
```

## Informações sobre o diagrama de confiabilidade

Diagrama de confiabilidade) desenhar cada caixa de previsão de confiança e de experiência de precisão, em que a linha de corrida representa a perfeita precisão.

```mermaid
flowchart LR
    A[预测、置信度] --> B[0 至 1 的箱边界]
    B --> C[逐箱平均置信度]
    B --> D[逐箱平均准确率]
    B --> E[逐箱数量]
    C --> R[可靠性数据三元组]
    D --> R
    E --> R
```

返回元组包含调用层绘图或计算自定义 ECE 变体(自适应 ECE、扫描 ECE等) 需内容──返回 numpy 数组,免去下游转换──

## 置信度来源 (Fontes de confiança)

框架不假设信度来自软max, aceitar cada previsão de arbitrária `[0, 1]`Número de valores.`softmax over option log-likelihoods`O teor de confiança natural do livre texto é a probabilidade de auto-revelação do modelo, ou a média de índices de similaridade numérica.

## 边界情况 (casos de ponta)

- Todas as previsões erradas:ECE é uma média de confiança,Brier é alta; a confusão ainda depende do modelo como vê o texto.
- Todas as previsões são verdadeiras e confiáveis:
- 完全不确定预测器 p=0.5: Todas as previsões estão no mesmo caixão, portanto, a ECE é `|0.5 - accuracy|`;Brier 精确 = 0,25, porque seja o que for `y`É 0 ou é 1,`(0.5 - y)^2 = 0.25`- Não.
- 空输入:ECE、Brier 和可靠性返回 `0.0`(或全零数组),零词元困惑度返回 `NaN` Estes caminhos são todos não emitidos aviso, operador de verificação e decisão de relatório ou saltado

O teste fixa estas situações. O modelo real não encontrará essas situações no real.

## - Não.

O nível de classificação não é um indicador de missão por F1, mas um relatório de modelo por modelo.`(confidence, correct)`Para, uma vez calculado ECE、Brier 和可靠性数据──困惑度在留出文本语料上计算,与任务评分分分离──

接口为:

```python
report = CalibrationReport.from_predictions(confidences, correct)
report.ece          # float
report.brier        # float
report.reliability  # tuple of three numpy arrays
report.populated_bins  # int
```

`PerplexityResult.from_token_nll(neg_log_probs, token_counts)`返回困惑度和每词元平均负对数似然──

## 本课不做什么(O que esta lição não faz)

Não é necessário utilizar modelos, não realizar softmax, não se basear em dados de extratos, não fazer temperatura em contração ou em contração; estas alterações pertencem a outro curso.

## 如何阅读代码(Como ler o código)

`main.py` definição `perplexity`- Não.`expected_calibration_error`- Não.`brier_score`- Não.`reliability_diagram`, bem como `CalibrationReport`- Não .`PerplexityResult`O modelo de confiança é o modelo de confiança.`code/tests/test_calibration.py`固定各边界及合成预测器参考值──

De cima para baixo`main.py`◊ A ordem das funções, de escala a massa a reformulação, de cada função tem uma descrição matemática e de um contrato.

## 进一步探索(Vamos mais longe)

A classificação é a dimensão mais ignorada que já foi avaliada. A maioria dos rankings apenas relata uma taxa de precisão no fim. Em comparação com a taxa de precisão, a taxa de precisão é menor de alguns pontos.
