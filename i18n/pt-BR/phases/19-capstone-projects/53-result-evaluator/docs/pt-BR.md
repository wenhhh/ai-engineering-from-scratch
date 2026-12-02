# 结果评估器 (Evaluador de resultados)

> 运行器产出数值――评估器 (Evaluator) é responsável por julgar estes valores representando melhorias、 retrospectivas ou ruídos──construir um processo de determinação, transformar um indicador em uma frase de conclusão──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 方向 A 第 20–29 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- Com base na direcção de otimização e no valor fixo do indicador, compare o candidato a executar o seu trabalho com a linha de base (base line) ⋅
- Desde zero para realizar o teste de t 检测 (t) em par com os indicadores de sementes em cada variedade), e p 值 (p 值) é interpretado.
- Para a classificação dos indicadores de dimensões, o relatório pode ser utilizado em conjunto com os indicadores de dimensões lineares.
- Para cada suposição de saída determinada, para o editor adicionar à linha de 50                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- 保持 cada passo são funções puras, garantir que a mesma entrada sempre produz a mesma determinação.

## Por que usar um teste em par)

运行器输出单数值不能说明变化是否真实──同一配置换一个随机种子,就会得到不同的困惑度 (perplexity)── essa variação pode ser apenas ruído──正确的比较应配对: usar a mesma semente e os mesmos dados,分别运行一次候选配置和基线配置── cada semente contribui com um diferencial──这些差值的平均值就是效应,其标准误差是噪音底限──

O que é o "exame de desempenho"?`scipy.stats`Toda a matemática é simples, uma tela pode ler-se.

```text
diffs    = [a_i - b_i for i in seeds]
mean     = sum(diffs) / n
variance = sum((d - mean) ** 2 for d in diffs) / (n - 1)
t_stat   = mean / sqrt(variance / n)
df       = n - 1
p_value  = two_sided_p(t_stat, df)
```

双侧 p 值使用正则化不完全贝塔函数(Regularized Incomplete Beta Function)计算──本课提供一个使用 Lentz 连分数(Continued Fraction) 的小型实现,全部只需要60 行标准库数学代码──

## 考虑优化方向的改进量(Melhoramento consciente da direção)

Alguns indicadores são mais altos e melhores, como a taxa de precisão e a capacidade de produção; outros são mais baixos e melhores, como a perda, a confusão e o consumo real.`direction`- Não.

```text
if direction == "higher_is_better":
    improvement = (candidate - baseline) / abs(baseline)
elif direction == "lower_is_better":
    improvement = (baseline - candidate) / abs(baseline)
```

改进量带有正负号―― para cada vez mais alta, a melhor indicação, a melhor modificação negativa significa uma melhor configuração dos candidatos― determinar o processo simultaneamente considerando o símbolo e a amplitude―.

Fixido valor`improvement_threshold=0.02`,即百分之二) decide se a variação é grande ou suficiente para dar conclusões.

```figure
cg-paired-verdict
```

## Arquitetura

```mermaid
flowchart TD
    A[ExperimentResult 候选结果] --> N[指标归一化]
    B[ExperimentResult 基线结果] --> N
    N --> I[考虑优化方向的改进量]
    N --> T[配对 t 检验]
    I --> V[判定流程]
    T --> V
    V --> O[Verdict 记录]
    O --> Q[附加到假设队列]
```

评估器 executar três cálculos independentes, e determinar o resultado total do processo.

## Para a quantidade de registo (Normalisation log)

 Confusão com a perda de variação do índice , perda de 0,1, con con con-

本课对 `scale`字段为 `"log"`Para os indicadores mais baixos e melhores, a confusão passa de 32 para 28 e varia.`log(32) = 3.466`Em relação a`log(28) = 3.332`, em relação ao melhoramento`(3.466 - 3.332) / 3.466 = 0.039`, superior a 2% do valor.

```text
if scale == "log":
    a = log(candidate)
    b = log(baseline)
else:
    a = candidate
    b = baseline
```

`scale="linear"`(默认值) de indicador saltou este passo de mudança.

## 按随机种子配对检验 (por semente em par)

§ 52 O operador da classe 52 produz dados de indicadores finais para cada operação.`ExperimentResult`记录列表交给评估器──

 avaliação de máquinas por espécies`result.metrics["seed"]`),并遍历指定标标.  Se as sementes das duas listas não se correspondem, o avaliador é lançado `PairingError`,编排器应重新运行实验──

## 判定记录结构 (a forma do veredicto)

```text
Verdict
  hypothesis_id          : int
  metric                 : str
  direction              : "higher_is_better" | "lower_is_better"
  scale                  : "linear" | "log"
  candidate_mean         : float
  baseline_mean          : float
  improvement            : float       （带符号的比例；参见方向规则）
  p_value                : float | None  （n < 2 时为 None）
  significance_threshold : float
  improvement_threshold  : float
  verdict                : "improved" | "regressed" | "noise" | "failed"
  rationale              : str
```

判定流程 é uma pequena tabela de decisão:

```text
1. 如果任一候选结果满足 terminal != "ok"：verdict = "failed"
2. 否则，如果 |improvement| < improvement_threshold：verdict = "noise"
3. 否则，如果 p_value 为 None 或 p_value > significance：verdict = "noise"
4. 否则，如果 improvement > 0：verdict = "improved"
5. 否则：verdict = "regressed"
```

判定理由 é uma frase humana leitível, editor pode tê-lo conectado com ID de hipóteses 写入日志。

## 如何阅读代码(Como ler o código)

`code/main.py`Definindo`MetricSpec`- Não.`Verdict`- Não.`Evaluator`、t 统计量和不完全贝塔函数辅助工具, bem como uma demonstração de determinação.

`code/tests/test_evaluator.py`覆盖改进路径、退步路径、噪音路径(改进量过小) 噪音路径(n 过小) 失败终态路径、对数归化路径、与已知参考值对照的 t 检查,以及对对错的配对──

## Em que lugar está esta fenda?

Seção 50                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```text
for hypothesis in queue:
    literature = retrieval.search(hypothesis.text)
    if literature_settles(hypothesis, literature):
        attach(hypothesis, verdict="settled")
        continue
    candidates = runner.run_all(specs_for(hypothesis))
    baselines  = runner.run_all(baseline_specs_for(hypothesis))
    metric_spec = MetricSpec("perplexity", direction=LOWER, scale=LOG)
    verdict = evaluator.evaluate(hypothesis.id, metric_spec, candidates, baselines)
    attach(hypothesis, verdict)
```

Esta classe não contém o redator; esta classe de dados definida (dataclasse) já é suficiente para as juntar, não precisa de outros códigos.
