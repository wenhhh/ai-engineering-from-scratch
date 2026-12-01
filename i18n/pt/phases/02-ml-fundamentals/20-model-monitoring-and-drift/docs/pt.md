# 生产环境模型监控:数据漂移与概念漂移(Monitoring Modelos em Produção  Drift de Dados e Drift de Conceitos)

> Quando o modelo já implantado falha, geralmente não lança qualquer relatório de erro. Quando o mundo real se desvia gradualmente dos dados de treinamento, ele ainda retornará a percentagem, apenas com o controle perfeito para expor essa falha.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## Objectivos de aprendizagem)

- Em quatro níveis, selecionar sinais de monitoramento: sistema saúde, características de entrada, modelo de previsão e resultados de negócios
- De acordo com a distribuição conjunta, o diferencial de variação é de:
- Desde zero realizando indicadores de estabilidade de grupos ((PSI) ]], duplo exemplo Kolmogorov-Smirnov  Estatística e inspecção de caráter
- Em comparação com a janela de referência fixa e a janela atual de deslizamento, explique o tamanho da janela como ponderar o ruído e o atraso da resposta
- design um conjunto de combinação de quantidade de efeitos  múltiplas inspeções de correcção e de regulamentação de contínuo toque  estratégias de aviso, de inibir o erro de comunicação
- 判断哪类漂移需要重新训练哪类需要先收集新标签哪类无需立即操作

## 问题(O problema)

Um modelo de pagamento controlado pelo vento com 95% de precisão. Dois meses depois, uma campanha de marketing trouxe um preço mais alto para o cliente.

Durante esse período, o modelo de serviço respondeu a cada pedido HTTP 200, o pedido de atraso normal, o registro também não cometeu qualquer erro. O primeiro sinal de que a equipe descobriu que o problema era um relatório de rejeição de contas que veio algumas semanas depois.

 Software Monitoring only checks service has no response; Modelo Monitoring is check answers whether still accurate  Entradas de dados são como as de treinamento  Este curso irá concluir o segundo trabalho de construção a partir de zero.

## 概念(O conceito)

###  monitor que

O monitoramento deve abranger quatro níveis. Os três primeiros níveis podem fornecer antecedências iniciais; apenas o quarto nível pode medir diretamente se o modelo está ainda certo, mas geralmente chega mais tarde.

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

 O controle de entrada é o núcleo deste curso, pois ele pode funcionar antes da chegada do real etiqueta, mas também tem uma limitação: algumas mudanças não alteram a distribuição das características de entrada.

### 三种漂移 (Três tipos de deriva)

输入 `x`Com o marcador`y`A distribuição conjunta pode ser escrita em duas formas de divisão de preços:

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

Cada tipo de mudança varia por um fator:

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

Gama , etc.`P(y | x)`A mudança é chamada de "true concept drift" e "just change"`P(x)`Não mudou.`P(y | x)`As variações são chamadas de 虚拟漂移── suas descrições também são divididas em突发型、渐增型、缓变型以及周期重现型──

O movimento de variação não prejudica o desempenho do modelo.`P(y | x)`Em relação às novas entradas, ainda pode julgar corretamente; mas se o fluxo for fluído para regiões com pouca formação ou perto das fronteiras de decisão, a taxa de precisão pode ainda diminuir.

### 延迟标签

Os resultados reais são geralmente em previsão de saída muito tempo depois de serem recebidos, o atraso específico depende do cenário de negócios:

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

Durante este período em branco, você só tem entrada e previsão, não há resultados reais. Por favor, primeiro monitore a entrada e previsão, etc.

### referência de janela

Cada vez que o teste de deslocamento é feito, é feito em relação a duas amostras:

- **参考窗口（Reference window）。**Normalmente são dados de treinamento, ou por meio de uma experiência nuclear artificial, dados de período de produção estável.
- **当前窗口（Current window）。**Recentemente, por exemplo,`N`条 acontecimento ou recente `T`- Não, não.

A janela de deslizamento (slip window) é uma medida de peso: a janela de tamanho muito pequeno é rápida, mas fácil de classificar o ruído como deslizante; a janela de tamanho muito grande é estável, mas vê mudanças reais muito tarde.

周期性(Seasonal) vai bater através da janela real 切分── muitos produtos de circulação de circulação são naturalmente diferentes de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação de circulação

### 群体稳定性指标 (Index de Estabilidade da População, PSI)

PSI  Source Confidence in rating field. Primeiro, dividir as amostras de referência em várias caixas.

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

Se uma divisão de caixa for 0, a divisão de números tende a ser infinitamente grande, portanto, é necessário cortar cada divisão para um valor justo muito pequeno, por exemplo, 0.0001.

Na prática de engenharia, a PSI é definida como uma área de experiência fixa, com menos de 0,1 pontos de vista estáveis, 0,1 a 0,25 pontos de vista de desvio médio, e mais de 0,25 pontos de vista de desvio significativo. Mas, por favor, considere estes pontos de experiência como um conjunto de testes, em vez de um teste rigoroso.

### Kolmogorov-Smirnov 统计量

双样本 KS 统计量 `D`É a maior distância vertical entre duas experiências acumuladas de função de distribuição (ECDF):

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

Dois modelos completamente iguais.`D`Por 0, completamente não sobrepondo`D`Por 1, não é necessário pre-preparar o volume de amostra.`n * m / (n + m)`A resposta de Kolmogorov foi:

Quando a quantidade de amostras é muito grande, mesmo que os desvios de pequeno a pequeno significados não sejam de negócio, o valor p também cai para cerca de 0 Se cada janela tiver um milhão de eventos, apenas 0,02 de movimentos de padrão diferencial serão julgados como significativos.`D`Os efeitos de um efeito são de grande dimensão, apenas quando D e p 值双双越值时才触发告警──

###  Teste de caráter de características

Para os recursos desta categoria de canais de pagamento, constroem uma linha de referência, cada categoria ocupa uma linha de lista de pagamentos.

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

Para o`k`个类别,该检验有 `k - 1`个自由度── Se uma classe só aparecer na janela atual, ela contribuirá com um grande caráter, permitindo que o teste de sensibilidade capte a aparição de novas classes── Cramer's V é a quantidade de efeitos de resposta: em apenas duas linhas de linha, é igual a `chi2 / grand_total`De raízes quadradas.

### 告警值与误报控制

Quando não houve nenhuma mudança, cada revisão estatística continua a existir.`alpha`概率的误报率── Monitoring system  监控系统  监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控系统 监控`alpha = 0.05`查看50 个特征,即便系统风平浪静,每天也会产生约60次误报不用长时间,值班人员就会彻底无视告警

As seguintes quatro regras podem fazer com que a polícia tenha um verdadeiro valor:

1. **做多重检验校正。**Bonferroni 校正把总显著性水平 `alpha`均分给每项检查.`alpha`Por isso, o valor de um único teste é de 0,005.
2. **要求满足效应量门槛。**Só em PSI,`D`Ou o V de Cramér, assim como o excesso de valor, só é que o aviso foi dado.
3. **要求持续性。**连续 `k`个窗口都出现漂移才发告警 演示采用 `k = 2`)。
4. **把预警和告警分开。**A polícia de segurança deve notificar o suspeito.

O programa de demonstração mostra o papel da regra da 2a secção: um dos quadrados de uma janela normal p                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `alpha`Mas o Cramér's V não é igual a 0,1, é um estratégico que só registra uma pré-aviso, sem nenhuma notificação.

### 重训练触发条件

O mecanismo de treinamento pesado comum no engenharia tem três tipos:

- **定时触发（Schedule）。**Re-realização semanal ou mensalmente. Realização simples, mas vai correr em branco quando os dados não mudam, e em mudança de dados, etc.
- **漂移触发（Drift）。**Quando a entrada de um elemento chave excede o valor, o movimento continua.
- **性能触发（Performance）。**Quando o resultado da queda do indicador de referência baseia na redução da tolerância, o retorno da formação.

O que é que se deve fazer, depende do tipo de movimento que ocorre:

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

Após a conclusão do novo treinamento, verifique o novo modelo em dados marcados mais recentes, em conformidade com o sistema de design, em um passo a passo, em fase de lançamento de imagens e imagens, e depois reinstaure a janela de referência para os novos dados do treinamento.

```figure
mlprod-drift-psi
```

## 动手实现(Construir)

`code/main.py`中的代码只使用Python 标准库──

### Primeiro passo:

Por exemplo, a taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de taxa de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de`bisect_right`Procure cada caixa de valores que caem.

```python
def quantile_edges(reference: list[float], bins: int = 10) -> list[float]:
    ordered = sorted(reference)
    n = len(ordered)
    edges = [ordered[min(n - 1, (n * i) // bins)] for i in range(1, bins)]
    return sorted(set(edges))


def psi_from_fractions(expected: list[float], actual: list[float], eps: float = 1e-4) -> float:
    total = 0.0
    for e, a in zip(expected, actual):
        e, a = max(e, eps), max(a, eps)
        total += (a - e) * math.log(a / e)
    return total
```

### 第 2 步:KS 统计量与p 值

Ao mesmo tempo, escancar duas amostras ordenadas: cada vez que se encontra um valor diferente, primeiro atravessa todos os repetições em duas amostras, depois compara a diferença entre as duas funções de distribuição acumulada.

```python
def ks_statistic(sample_a: list[float], sample_b: list[float]) -> float:
    a, b = sorted(sample_a), sorted(sample_b)
    n, m = len(a), len(b)
    i = j = 0
    d = 0.0
    while i < n and j < m:
        x = min(a[i], b[j])
        while i < n and a[i] <= x:
            i += 1
        while j < m and b[j] <= x:
            j += 1
        d = max(d, abs(i / n - j / m))
    return d
```

P                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`, entre os `lambda = sqrt(n * m / (n + m)) * D`- Não.

### 第3 步: Cará-

`chi2_sf`通过正则化上不完全马函数计算卡方生存函数: 小自变量用级数展开,大自变量用连分式展开.`chi_square_test`构建两行列联表、计算卡方统计量,并返回 p 值与Cramér's V──

```python
def chi_square_test(reference_counts: dict[str, int], current_counts: dict[str, int]) -> ChiSquareResult:
    categories = [c for c in sorted(set(reference_counts) | set(current_counts))
                  if reference_counts.get(c, 0) + current_counts.get(c, 0) > 0]
    rows = [[reference_counts.get(c, 0) for c in categories], [current_counts.get(c, 0) for c in categories]]
    row_totals = [sum(r) for r in rows]
    grand = sum(row_totals)
    if len(categories) < 2 or 0 in row_totals:
        return ChiSquareResult(0.0, 0, 1.0, 0.0)
    statistic = 0.0
    for col, _ in enumerate(categories):
        col_total = rows[0][col] + rows[1][col]
        for r in range(2):
            expected = row_totals[r] * col_total / grand
            statistic += (rows[r][col] - expected) ** 2 / expected
    dof = len(categories) - 1
    return ChiSquareResult(statistic, dof, chi2_sf(statistic, dof), math.sqrt(statistic / grand))
```

### § 4o Passo: Sistema de controlo de deslocamento e de deslocamento

`SlidingWindow`- Não .`deque`维护 Recent `size`条事件;`DriftMonitor`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `check`Método para cada característica de valor retornar PSI,`D`Com o valor de KS,并 para cada classe de características retornarem os resultados do teste.

### 第5 步: estratégia de informação

 estratégia de aviso determina cada conjunto de indicadores como nível de estado e para cada sinal estatístico contínuo em estado de deslocamento número de janelas:

```python
def level(self, metrics: dict[str, float]) -> str:
    if "psi" in metrics:
        if metrics["psi"] >= self.psi_drift or (metrics["ks"] >= self.ks_drift and metrics["ks_p"] < self.alpha):
            return "drift"
        return "warn" if metrics["psi"] >= self.psi_warn else "ok"
    if metrics["p"] < self.alpha and metrics["v"] >= self.min_cramers_v:
        return "drift"
    return "warn" if metrics["p"] < self.alpha else "ok"
```

`update`Em linha de janelas número de pontos de volta `ALERT`, e voltar para a janela normal pela primeira vez após o alarme .`resolved`- Não.

### § 6o Passo: Inserir fluxos de dados

O fluxo de dados composto contém 9000 eventos de pagamento, cada ano com registos.`amount`- Não.`channel`E a fraude .`label`,共分为四段:

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

模型是拟合在前2000 条事件上 `amount`值规则── 窗口容量为500 条事件、步长为250 条,标签延迟500 条事件才到达──

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
  end    PSI   KS D   chi2 p    acc  levels (amount/channel/accuracy)  events
 3000  0.010  0.041  3.0e-01  0.932  ok/ok/ok
 3250  0.152  0.163  7.6e-06  0.924  drift/warn/ok
 3500  0.463  0.298  2.8e-26  0.936  drift/drift/ok                     ALERT amount
 3750  0.609  0.343  3.5e-35  0.942  drift/drift/ok                     ALERT channel
 ...
 5500  0.026  0.044  2.6e-01  0.898  ok/ok/ok                           resolved amount, resolved channel
 ...
 7250  0.040  0.048  7.1e-01  0.848  ok/ok/drift
 7500  0.022  0.039  6.1e-01  0.778  ok/ok/drift                        ALERT accuracy
```

按三段来解读:

- **协变量漂移。**漂移从第3000条开始,`amount`A polícia informou que a marca foi lançada em 3500 horas; como as regras de etiqueta não mudaram, a taxa de precisão permaneceu estável entre 0,89 e 0,95.
- **恢复正常。**No início da entrada, a distribuição voltou a ser normal, as duas instruções foram automaticamente desligadas em 5500.
- **概念漂移。**Seção 6500 条起发生概念漂移,由于输入特征本身没有变化,所有输入监控都保持静默;准确率从0.946 跌至0.760.79──准确率告警在7500 时触发, 变化发生迟到1000 条事件,其中500 条正是标签延迟造成的──

## 实际应用(Use It)

**scipy。** `scipy.stats` Realizar os dois testes acima, e a estatística coincide com o nosso código de escrita manual.

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

Nós vamos ser em um momento de prova.`ks_statistic`和 `chi_square_test`Com base em 1.18.1, foi feita uma análise individual: KS 统计量、卡方统计量和卡方 p 值均在浮点精度内完全合适; em 200 组随机样本对, KS p 值与 scipy 差异最大为其值的18%,最大差异出现在极小的 p 值区域――

Esta diferença é causada por métodos de cálculo diferentes: nosso código usou uma distribuição de Kolmogorov; e quando duas amostras não superam os 10.000 elementos,`ks_2samp`De forma padrão, a utilização de métodos de cálculo precisos, o seu modelo de aproximação também utiliza a utilização de um conjunto de amostras válidos com uma distribuição de amostras limitada.`chi2_contingency`默认会应用 Yates 连续性校正, portanto, a estatística também será um pouco diferente.

**开源监控库。**O método de análise de dados é o método de análise de dados.

- **Evidently**按列自动挑选漂移检测方法: quando o conjunto de referência não excede 1000 行时, 值列使用 KS检测、类别列使用卡方检测; 较大数据集上则默认使用 Wasserstein 距离与值为0.1 的Jensen-Shannon 散度,同时支持选用PSI──
- **NannyML**能在标签到前预估模型表现──它的基于信任的性能估计;;CBPE) depende de uma boa calibração da probabilidade de previsão;NannyML 文档明确指出 CBPE 适用于协变量偏移,但无法应对概念漂移
- **TensorFlow Data Validation**Utilizado para comparar pedaços de dados de fases continuadas: características de classe com L-distância infinita, características de valor numérico com uma dispersação Jensen-Shannon; também suporta a comparação de dados de treinamento com dados de serviço on-line, que é o tema da próxima aula.

A realização do curso de zero revela o que estão realmente a ser calculados nessas ferramentas, e ferramentas maduras complementam a base de armazenamento, regulação do tempo, visualização e mais métodos de verificação.

对于大语言模型应用, infraestrutura fase[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md) Explicou ferramentas de rastreamento e avaliação de cadeias, mas esta aula sobre o controle de distribuição de entradas e saídas também é aplicável

## 交付物(Enviá-lo)

本课交付物为 `outputs/skill-drift-monitoring.md` Esta habilidade pode ser utilizada tanto para sistemas de controle de planejamento de modelos de nova linha como para a triagem de catálogos de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de detecção de dete

## 练习(Exercícios)

1. A divisão da janela será alterada em 200 e 2000 条事件重跑数据流, registando o número de erros de pré-aviso anteriores à 3 000 条, bem como o número de atrasos de detecção de catástrofe.
2.  configuração `n_tests=1`- Não.`patience=1`Com`min_cramers_v=0`Estimam-se que entre 5000 e 6500 houve vários ataques na área normal.
3. Novo aumento de um valor médio por 100 条 事件增长 0.01 的渐变特征, observe PSI 和 KS 哪个信号更早报警──
4. Na mesma caixa de 10 pontos, realiza a distância Jensen-Shannon e em cada janela, comparação com a PSI.
5. Novamente desenvolvido um monitor de taxa de previsão de tipo ideal para o modelo, explica por que permanece em silêncio durante a mudança de conceito.

## 核心术语(Condimentos-chave)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 数据漂移（Data drift） | “数据变了” | 相比参考窗口，输入、预测或标签的分布发生了变化 |
| 协变量漂移（Covariate drift） | “来了不同类型的新用户” | `P(x)` 发生变化而 `P(y \| x)` 保持不变 |
| 先验漂移（Prior drift） | “正样本比例比以前高了” | `P(y)` 发生变化而 `P(x \| y)` 保持不变，也称标签偏移（Label shift） |
| 概念漂移（Concept drift） | “游戏规则变了” | `P(y \| x)` 发生变化，导致相同的输入如今对应不同的正确答案 |
| 参考窗口（Reference window） | “基准数据” | 固定的对比样本（通常是训练数据），每个当前窗口都与之比较 |
| PSI | “稳定性分数” | 对称的分布差异指标：各分箱中（当前占比减参考占比）乘以两者比值的自然对数之和 |
| KS 统计量 | “KS 检验” | 两条经验累积分布函数之间的最大垂直距离 |
| Cramér's V | “类别特征效应量” | 缩放到 0 至 1 区间的卡方统计量 |
| 标签延迟（Label delay） | “真实结果晚点才到” | 做出预测与真实业务结果回流之间的时间间隔 |
| 告警疲劳（Alert fatigue） | “告警刷屏麻木了” | 因绝大多数告警都是误报，导致值班人员开始忽略告警 |

## 延伸阅读(Ler mais)

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation)A partir de agora, o processo de desenvolvimento de um sistema de gestão de dados e de dados é mais complexo.
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953): Data集偏移检测的双样本检验实证研究
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785)Concept漂移的检测、理解与自适应方法综述: conceito de mudança de comportamento
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/)• IPS: A natureza estatística das variações de quantidade de amostra e de quantidade de caixa
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html): Duas amostras KS 检验的精确法与渐近 p 值计算说明
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift): Regras de método de verificação padrão de seleção automática de tipo de lista e tamanho de dados
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html)O princípio do algoritmo e as suas premissas de aplicação
