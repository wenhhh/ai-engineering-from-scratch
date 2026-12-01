# 时间序列基础 (Fundamentos da série do tempo)

> O passado pode prever os resultados futuros, desde que seja verificado o nível de estabilidade.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- Para fazer a sequência de tempo (série de tempo) se divide em tendências, estações e diferença de volume, e para verificar a estabilidade (série de tempo)
- 实现滞后特征 (Lág Features) 和滚动统计量 (Rolling Statistics),将时间序列转换为监督学习问题 (Lág Features)
- 构建前向验证(Walk-Forward Validation) framework, prevenção de futuras vazamentos de dados
- Explicar por que o treinamento / teste de divisão não é adequado para a sequência de tempo, e demonstrar a diferença de desempenho entre o treinamento / teste de divisão de tempo real

## 问题(O problema)

Você tem dados por ordem de tempo: volume de vendas diário, temperatura por hora, taxa de uso de CPU por minuto, preço de ações por semana, você quer prever o próximo valor, a próxima semana, a próxima trimestre.

Você tira fora ferramentas de aprendizado de máquina padrão: As vezes, você divide os treinos e testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, os testes, etc.

 Sequência de tempo quebrou a suposição de que a aprendizagem de máquina depende de padrões.  A amostra não é independente, a temperatura de hoje depende de ontem.  As oportunidades de divisão permitem que o futuro seja divulgado para o passado.  As características que parecem ser boas em reviews não funcionam na produção, pois dependem de um padrão que muda com o tempo.

O modelo de 95% de precisão de verificação de transferência é possível em tempo real apenas 55%. A diferença não é detalhe técnico, mas o modelo é apenas válido no papel, mas também realmente válido na produção.

Esta aula apresenta conhecimentos básicos: o que é diferente dos dados do tempo, como avaliar honestamente o modelo, e como transformar a sequência de tempo em características usáveis para o modelo de aprendizado de máquina padrão.

## 核心概念 (O conceito)

### 时间序列有何不同 (O que faz a série do tempo diferente)

标准机器学习假设独立同分布 (Independente e Distribuído Identicamente, i.i.d.): cada modelo é independente do outro, de uma mesma distribuição.

- **不独立。**O preço das ações de hoje depende de ontem, as vendas desta semana estão relacionadas com a semana passada.
- **不同分布。**Distribuição: variação de tempo, situação de vendas de 12 meses em relação a 3 meses.

Estes desvios não são pequenas coisas, mudarão as características da construção, a forma de avaliação do modelo, bem como quais algoritmos são eficazes.

```mermaid
flowchart LR
    subgraph IID["标准机器学习（独立同分布）"]
        direction TB
        S1[样本 1] ~~~ S2[样本 2]
        S2 ~~~ S3[样本 3]
    end
    subgraph TS["时间序列（非独立同分布）"]
        direction LR
        T1[t=1] --> T2[t=2]
        T2 --> T3[t=3]
        T3 --> T4[t=4]
    end

    style S1 fill:#dfd
    style S2 fill:#dfd
    style S3 fill:#dfd
    style T1 fill:#ffd
    style T2 fill:#ffd
    style T3 fill:#ffd
    style T4 fill:#ffd
```

Em aprendizado de máquina padrão, o modelo pode ser trocado, o arranjo não muda nada.

### 时间序列的组成(Componentes de uma série de tempo)

Cada linha de tempo é composta pelos seguintes componentes:

```mermaid
flowchart TD
    A[观测时间序列] --> B[趋势]
    A --> C[季节性]
    A --> D[残差 / 噪声]

    B --> E[长期方向：上升、下降、持平]
    C --> F[重复模式：每天、每周、每年]
    D --> G[去除趋势和季节性后的随机变化]
```

- **趋势（Trend）：**长期方向, por exemplo, o aumento anual das receitas de 10%, aumento da temperatura global.
- **季节性（Seasonality）：**De acordo com o modelo de re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-
- **残差（Residual）：**Se o que resta parece um ruído branco, a descrição é detallada e captura de sinal.

### 平稳性 (estacionalidade)

Se a natureza estatística da sequência de tempo, incluindo o valor médio, a diferença e a sua relação, não mudar com o tempo, é chamado de plano.

**为何重要：**O valor médio da sequência não-estabilizada vai deslocar-se. No modelo de treinamento em dados de 1 de janeiro, o valor médio aprendido é diferente do valor médio apresentado em 2 de janeiro, por isso, o resultado é sistemático.

**如何检查：**按窗口计算滚动平均值和滚动标准差──如果它们漂移,序列就不平稳──

**如何修复：**差分(Diferenciamento)。不建模原始值,而是建模相邻值的变化:

```math
\text{diff}[t] = \text{value}[t] - \text{value}[t-1]
```

Se uma diferença não conseguir fazer a sequência estabilizar, faz-a outra vez, ou seja, a segunda diferença.

**示例：**

Primeiro período: [100, 102, 106, 112, 120]
一阶差分: [2, 4, 6, 8]( ainda há tendência de aumento)
二阶差分:[2, 2, 2](恒定,即平稳)

O primeiro é que a primeira é que a segunda é que a primeira é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a segunda é que a primeira é que a primeira é que a primeira é que a primeira é que a primeira é que a primeira é que a primeira é que se faz.

**正式检验：**增广迪基富勒检验(Augmented Dickey-Fuller, ADF) é um método estatístico padrão de inspeção de planeamento. O método estatístico original para a sequência não é planeada. O valor p p é inferior a 0,05 时, pode ser rejeitado para a base.

### 自相关(Autocorrelação)

自相关衡量时间 $t$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t-k$, é o passado .$k$步的值,相关程度有多大──自相关函数(Fúnção de autocorrelação, ACF) desenhar cada atraso $k$Relatividade de resposta:

**ACF 告诉你：**
- 序列記憶有多长. Se o ACF em lag 5 后降至零,5 步之前的值就不再相关.
- Se o ACF dos dados mensalos aparecer em picos no período de 12 meses atrasados, indica a existência de estações anuais.
- 应创建多少滞后特征──使用直到ACF可以忽视止止滞后──

**偏自相关函数（Partial Autocorrelation Function，PACF）**Se hoje estiver relacionado com 3 天前, apenas porque ambos estiverem relacionados com ontem, então o PACF de 3 está atrasado para zero, enquanto o ACF não é para zero.

### 滞后特征:将时间序列转为监督学习(Lag Características: Transforming Time Series into Supervised Learning)

O aprendizado de máquina padrão requer características de matrizes X e objetivos y, enquanto a sequência de tempo fornece apenas uma série de valores numéricos.

以序列 [10, 12, 14, 13, 15] 创建滞后 1 和滞后 2 特征:

| lag_2 | lag_1 | target |
|-------|-------|--------|
| 10    | 12    | 14     |
| 12    | 14    | 13     |
| 14    | 13    | 15     |

Agora você tem um problema de regresso padrão. Qualquer modelo de aprendizagem de máquina, como regresso linear, como floresta ou aumento de gradiente, pode ser um objetivo de previsão de valor atrasado.

Também podem ser construídas as seguintes características:
- **滚动统计量：**Recent k 个值的平均值,标准差,最小值,最大值
- **日历特征（Calendar Features）：**O dia de férias é o fim de semana.
- **差分值：**Comparado com o passo anterior
- **扩展统计量（Expanding Statistics）：**累累计平均值、累计和
- **比率特征（Ratio Features）：**Valor actual / média de rolamento, medida do nível do médio período recente
- **交互特征（Interaction Features）：**lag_1 * dia_da_semana, indicando o impacto do mês sobre a variação da quantidade de

**用多少个滞后？**Se o ACF até 10 atrasos forem significativos, use pelo menos 10 atrasos. Se houver estação de semana, contém atrasos 7, também pode conter 14.

**目标对齐陷阱。**                                                                                                                                                                                                                                                              $t$时刻的值, todos os traços só podem ser usados $t-1$Ou dados mais antigos... se for um acidente.$t$时刻的值作为特征, você obtém um prédictor perfeito, bem como um modelo completamente inútil. É o erro mais comum no engenharia de caracteres de sequência de tempo.

### 前向验证 ((Validação de caminhada para a frente)

É o conceito mais importante deste curso. O padrão de teste de transição irá distribuir as amostras para treinamento e teste, e a sequência de tempo irá divulgar informações futuras.

```mermaid
flowchart TD
    subgraph WRONG["随机划分（错误）"]
        direction LR
        W1[1 月] --> W2[3 月]
        W2 --> W3[2 月]
        W3 --> W4[5 月]
        W4 --> W5[4 月]
        style W1 fill:#fdd
        style W3 fill:#fdd
        style W5 fill:#fdd
        style W2 fill:#dfd
        style W4 fill:#dfd
    end

    subgraph RIGHT["前向验证（正确）"]
        direction LR
        R1["训练：1–3 月"] --> R2["测试：4 月"]
        R3["训练：1–4 月"] --> R4["测试：5 月"]
        R5["训练：1–5 月"] --> R6["测试：6 月"]
        style R1 fill:#dfd
        style R2 fill:#fdd
        style R3 fill:#dfd
        style R4 fill:#fdd
        style R5 fill:#dfd
        style R6 fill:#fdd
    end
```

O processo de verificação:
1. Utilize até o tempo $t$O treinamento de dados
2. 预测时间 $t+1$,多步预测                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $t+1$Até$t+k$
3. A janela vai para a frente
4. O que é isso?

Cada teste de folga contém apenas os dados de todos os treinamentos, sem vazamentos futuros, portanto, pode ser honesto o desempenho após a implantação do modelo de avaliação.

**扩展窗口（Expanding Window）**Utilize todos os treinamentos de dados históricos, janela crescendo continuamente;**滑动窗口（Sliding Window）**Usar janela de treinamento de duração fixa, janela para frente, mover-se para frente, pensar que os dados antigos ainda estão relacionados, usar janela de expansão, mundo mudou, usar janela de esfoliação, quando os dados antigos são prejudiciais.

### Arima de Intuição

ARIMA é um modelo clássico de sequências de tempo, contendo três partes:

- **自回归（Autoregressive，AR）：**根据过去值预测──AR(p) 使用最近 $p$个值──
- **单整（Integrated，I）：**通过差分实现平稳――I(d) 进行 $d$A diferença é que...
- **移动平均（Moving Average，MA）：**根据过去预测误差预测──MA(q) 使用最近 $q$个误差──

ARIMA(p, d, q) 组合三者──根据ACF/PACF 分析或自动搜索(auto-ARIMA)选择 $p$- Não.$d$- Não.$q$- Não.

Nós não conseguimos implementar ARIMA a partir de zero, porque ela precisa de otimizar os valores numéricos além do alcance da aula.

### Diferentes métodos de utilização

| 方法 | 最适合 | 处理季节性 | 处理外部特征 |
|----------|---------|-------------------|------------------------|
| 滞后特征 + 机器学习 | 外部特征很多的表格数据 | 配合日历特征 | 是 |
| ARIMA | 单条单变量序列、短期预测 | SARIMA 变体 | 否，ARIMAX 有限支持 |
| 指数平滑（Exponential Smoothing） | 简单趋势加季节性 | 是，Holt-Winters | 否 |
| Prophet | 业务预测、节假日 | 是，傅里叶项（Fourier Terms） | 有限 |
| 神经网络（LSTM、Transformer） | 长序列、多条序列 | 学习得到 | 是 |

Para a maioria dos problemas reais, o atraso é o ponto de partida mais forte.

### 预测跨度与策略(Previsião de Horizontes e Estratégias)

单步预测预测未来一步,多步预测未来多步. Há três estratégias:

**递归式（Recursive / Iterated）：**预测 Next step,再将预测作为下一步输入――简单,但错误会积累,因为 cada previsão é feita com a previsão anterior, errores são superpuxados por fases――

**直接式（Direct）：**Para cada previsão, através de um modelo de treinamento individual.$t+1$,Model-5 预测 $t+5$Não há erros acumulados, mas cada modelo tem menos amostras de treinamento, nem informações compartilhadas entre os modelos.

**多输出（Multi-Output）：** treinar um modelo de todos os transmissões ao mesmo tempo.  Compartilhar informações entre os transmissões, mas o modelo deve suportar mais de saída, ou precisa de função de perda auto-definida.

Para a maioria dos problemas reais, a transição é um período de transição (de 1 a 5 步) e a transição é um período de transição.

### 时间序列的常见错误(Erros comuns na série de tempo)

| 错误 | 原因 | 修复方法 |
|---------|---------------|-----------|
| 随机训练/测试划分 | 沿用标准机器学习习惯 | 使用前向验证或时间划分 |
| 使用未来特征 | 误将 $t$ 时刻的特征纳入 | 审查每个特征的时间对齐 |
| 对季节性过拟合 | 模型记住日历模式 | 在测试集中留出完整季节周期 |
| 忽略尺度变化 | 营收翻倍但模式不变 | 建模百分比变化而非绝对值 |
| 滞后特征过多 | “历史越多越好” | 使用 ACF 确定相关滞后 |
| 不做差分 | “模型会自己学会” | 树模型处理趋势，线性模型需要平稳性 |

```figure
f3-series-decompose
```

## 动手实现(Construir)

`code/time_series.py`O código do meio é implementado em componentes do núcleo do núcleo.

### 滞后特征生成器 (Generador de características de lag)

```python
def make_lag_features(series, n_lags):
    n = len(series)
    X = np.full((n, n_lags), np.nan)
    for lag in range(1, n_lags + 1):
        X[lag:, lag - 1] = series[:-lag]
    valid = ~np.isnan(X).any(axis=1)
    return X[valid], series[valid]
```

Vai transformar uma série em matrizes de caracteres, cada linha para a próxima.`n_lags`个值为特征, 当前值为目标──

### 前向交叉验证 (Validação cruzada de caminhada para a frente)

```python
def walk_forward_split(n_samples, n_splits=5, min_train=50):
    assert min_train < n_samples, "min_train must be less than n_samples"
    step = max(1, (n_samples - min_train) // n_splits)
    for i in range(n_splits):
        train_end = min_train + i * step
        test_end = min(train_end + step, n_samples)
        if train_end >= n_samples:
            break
        yield slice(0, train_end), slice(train_end, test_end)
```

Cada divisão assegura que os dados de treinamento sejam rigorosamente anteriores aos dados de teste, a janela de treinamento se expandirá gradualmente.

### 简单自归模型(Modelo autoregressivo simples)

O modelo de RA é o regresso linear ao atraso:

```python
class SimpleAR:
    def __init__(self, n_lags=5):
        self.n_lags = n_lags
        self.weights = None
        self.bias = None

    def fit(self, series):
        X, y = make_lag_features(series, self.n_lags)
        # Solve via normal equations
        X_b = np.column_stack([np.ones(len(X)), X])
        theta = np.linalg.lstsq(X_b, y, rcond=None)[0]
        self.bias = theta[0]
        self.weights = theta[1:]
        return self
```

O regresso linear do conceito é completamente o mesmo do que o do capítulo 2, mas é aplicado apenas à versão posterior do mesmo valor de tempo.

### 平稳性检查(Control de estacionalidade)

代码计算滚动统计, avaliar a planezação dos dois aspectos, visuais e numéricos:

```python
def check_stationarity(series, window=50):
    rolling_mean = np.array([
        series[max(0, i - window):i].mean()
        for i in range(1, len(series) + 1)
    ])
    rolling_std = np.array([
        series[max(0, i - window):i].std()
        for i in range(1, len(series) + 1)
    ])
    return rolling_mean, rolling_std
```

Se o valor médio de rolamento deslocar ou os padrões de rolamento variarem, o processo será desestabilizado.

O código também passa pela comparação da sequência, em primeiro e segundo estágios, para verificar a estabilidade. Se o valor médio da diferença for superior a metade da diferença padrão, ou a diferença de tamanho for superior a duas vezes, a sequência será marcada como não-estabilidade.

### 自相关(Autocorrelação)

```python
def autocorrelation(series, max_lag=20):
    n = len(series)
    mean = series.mean()
    var = series.var()
    acf = np.zeros(max_lag + 1)
    for k in range(max_lag + 1):
        cov = np.mean((series[:n-k] - mean) * (series[k:] - mean))
        acf[k] = cov / var if var > 0 else 0
    return acf
```

## 实际应用(Use It)

Utilizando o sistema de recuperação, pode ser transmitido diretamente ao regressoador:

```python
from sklearn.linear_model import Ridge
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_lag_features(series, n_lags=10)

for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
```

ARIMA Utilize Estatísticasmodelos:

```python
from statsmodels.tsa.arima.model import ARIMA

model = ARIMA(train_series, order=(5, 1, 2))
fitted = model.fit()
forecast = fitted.forecast(steps=30)
```

`time_series.py`O código do meio mostra duas formas, e passa por uma comparação de testes.

### sklearn 时间序列划分(sklearn TimeSeriesSplit)

O processo de aprendizagem de dados é um processo de aprendizagem de dados.`TimeSeriesSplit`- Não .

```python
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)
for train_index, test_index in tscv.split(X):
    X_train, X_test = X[train_index], X[test_index]
    y_train, y_test = y[train_index], y[test_index]
    model.fit(X_train, y_train)
    score = model.score(X_test, y_test)
```

É o mesmo que o que conseguimos de zero.`walk_forward_split`, mas integrado no quadro de verificação de intercâmbio, pode ser`cross_val_score`配合:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
print(f"Mean score: {scores.mean():.4f} +/- {scores.std():.4f}")
```

### 评估指标(Métricas de avaliação)

时间序列预测 Usar indicador de regresso, mas deve ser combinado com o contexto do tempo:

- **平均绝对误差（Mean Absolute Error，MAE）：**$\lvert y_{\text{true}} - y_{\text{pred}} \rvert$O valor médio é fácil de explicar, por exemplo, a diferença média de imagem de 3,2 graus.
- **均方根误差（Root Mean Squared Error，RMSE）：**均方差差的平方根,比MAE 更重地惩罚大差.
- **平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）：** erro / valor verdadeiro  * 100 ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈
- **朴素基线比较（Naive Baseline Comparison）：**始终与简单基线比较──季节性朴素基线预测一周期前的值,例如昨天或上周──如果模型不能胜过它,就有问题──

### 滚动特征(Figurações rodantes)

O código demonstrações adicionam estatísticas de rolagem além das características de atraso: 7 dias e 14 dias, valores médios, diferença de padrão, valor mínimo, valor máximo. Eles fornecem informações de tendências e variações de curto prazo, que só por causa das características de atraso não podem capturar essas informações.

Por exemplo, a rotatividade média aumenta a tendência de aumento; a rotatividade padrão varia a grande tendência de aumento de movimento.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-time-series-advisor.md`: para definir o tempo de ordem de questões
- `code/time_series.py`: atrasos, características, avanços, verificações, modelos de AR e inspeção de estabilidade

### 必须超越的基线(Baselines Você deve bater)

构建任何模型之前, primeiro construir基线:

1. **最后值，持续性预测（Last Value / Persistence）。**预测 amanhã é igual a hoje. Para muitas sequências, é inesperadamente difícil de superar.
2. **季节性朴素预测（Seasonal Naive）。**预测 Hoje é o mesmo dia que na semana passada ou no ano passado. Se o modelo não conseguir superá-lo, não há nenhum modelo útil além da estação.
3. **移动平均（Moving Average）。**预测 Recent k 个值的平均值──能平滑噪音,但无法捕捉突变──

Se seu modelo de aprendizagem de máquina complexo for transmitido para uma linha de base simples, há erros.

### 实践建议 (consejos práticos)

1. **从画图开始。**建模前先绘制原始序列,寻找趋势、季节性、离群点和结构突变( comportamento subitamente mudar) ・30 segundos Informações fornecidas pelo exame visual geralmente são mais de uma hora de análise automática。

2. **先差分，再建模。**Se a sequência tiver tendências evidentes, o modelo de árvore pode lidar com as tendências, mas sem tendências evidentes, o modelo linear não pode. Uma vez que a sequência atinge uma diferença estável, a diferença de parada: cada uma das rotas de diferença aumenta o ruído e perde informações de posição horizontal.

3. **至少留出一个完整季节周期。**Se houver uma semana de estação, o test set cobre pelo menos uma semana completa; se houver uma semana de estação de um mês, pelo menos um mês completo.

4. **在生产环境中监控。**Com a mudança do mundo, o modelo de sequência de tempo irá gradualmente se degradar.

5. **警惕状态变化（Regime Changes）。**Os modelos treinados em dados pré-epidêmicos não podem prever o comportamento pós-epidêmico.

6. **对偏斜序列进行对数变换。**营收、价格和计数通常右偏──取对数能稳定方差,将乘法模式转为线性模型可处理的加法模式──在对数空间预测中,再取指数还原原始单位──

## 练习(Exercícios)

1. **平稳性实验。**O que é o que se passa com a evolução das tendências lineares, com o uso de análises estatísticas de rolagem, com a realização de uma análise de uma fase de diferença e depois de uma revisão de uma segunda?

2. **滞后选择。**Para a sequência sazonal ((período = 7) calcular ACF. Quais são os atrasos mais relevantes?

3. **前向验证与随机划分。**Em especial, a Ridge Regression, que é uma das principais características do Ridge Regression, é a sua capacidade de fazer uma avaliação de 80/20 e de teste de antecedência.

4. **特征工程。**Além do atraso, a taxa de preconceito de inscrição em relação ao período de inscrição é de 0,00%.

5. **多步预测。**Modificar o modelo AR, fazendo com que o seu futuro seja previsto em 5 etapas e não em 1 etapas.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 平稳性（Stationarity） | “统计量不随时间变化” | 序列的均值、方差和自相关结构随时间保持恒定 |
| 差分（Differencing） | “相邻值相减” | 计算 $y[t] - y[t-1]$，去除趋势并实现平稳 |
| 自相关（Autocorrelation，ACF） | “序列与自身的相关性” | 时间序列与其滞后副本的相关性，是滞后的函数 |
| 偏自相关（Partial Autocorrelation，PACF） | “只看直接相关” | 去掉所有更短滞后影响后，滞后 $k$ 处的自相关 |
| 滞后特征（Lag Features） | “过去值作为输入” | 使用 $y[t-1], y[t-2], \ldots, y[t-k]$ 作为特征预测 $y[t]$ |
| 前向验证（Walk-Forward Validation） | “尊重时间的交叉验证” | 训练数据在时间上始终先于测试数据的评估 |
| ARIMA | “经典时间序列模型” | 自回归单整移动平均（AutoRegressive Integrated Moving Average）：结合过去值 AR、差分 I 和过去误差 MA |
| 季节性（Seasonality） | “重复的日历模式” | 与每日、每周、每年等日历周期关联的规则、可预测循环 |
| 趋势（Trend） | “长期方向” | 序列水平随时间持续增加或降低 |
| 扩展窗口（Expanding Window） | “使用全部历史” | 训练集随每折增长的前向验证 |
| 滑动窗口（Sliding Window） | “固定长度历史” | 训练集是向前滑动的固定长度窗口的前向验证 |

## 延伸阅读(Ler mais)

- [Hyndman 与 Athanasopoulos：预测：原理与实践（Forecasting: Principles and Practice，第 3 版）](https://otexts.com/fpp3/): melhor programação de pré-exame
- [scikit-learn 时间序列划分（Time Series Split）](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html):sklearn 的前向划分器
- [statsmodels ARIMA 文档](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html):带诊断的ARIMA 实现
- [Makridakis 等：M5 竞赛（The M5 Competition，2022）](https://www.sciencedirect.com/science/article/pii/S0169207021001874)Comparar aprendizado de máquina com métodos estatísticos
