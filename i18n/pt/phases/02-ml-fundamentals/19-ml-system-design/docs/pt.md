# 机器学习系统设计: de problema definição a 上线部署(ML Sistema de Design  Do problema para o modelo implementado)

> O modelo é apenas um elemento do sistema inteiro. O design do sistema determina o que o modelo prevê, quem vem a partir dessa ação, quanto é o custo de operação e o que acontece quando o erro ocorre.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## Objectivos de aprendizagem)

- Definir problemas de negócios como tarefas de aprendizagem de máquina, definir objetivos de previsão, usar decisões de previsão e por que não basta apenas se basear em regras
- 区分离线指标、在线指标、业务指标与护指标(Guardrail Metric), e comparar cada modelo com a linha de base comum e a linha de base inicial
- 根据流量数据估计批量推理 (Bats inferência) 及在线推理 (Online inferência) 的每日成本、延迟与数据时效 (延迟与数据时效) 及价值
- Para cada tipo de modelo de sucesso escolher estratégia de publicação adequada (Shadow Publishing, A/B Test)
- 识别反闭环(Feedback Loop) 即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档,并使用固定检查清单为其评分

## 问题(O problema)

Uma empresa de subscrição propôs a necessidade de um modelo de previsão de perda. Cientistas de dados treinaram um módulo de classificação de gradiente, o AUC alcançou 0,91 e, três meses depois, ninguém o usou.

A causa não tem relação com o algoritmo em si: ninguém decidiu que ação a iniciar após obter o número de previsão; o número de unidades é produzido por semana, mas a equipe de retenção está em contato com o cliente todos os dias; o rótulo é feito a partir de uma lista de resenhas de causas de resenhas, que leva a um dos recursos a conter diretamente a resposta; e nunca ninguém fez o modelo em comparação com as regras já usadas pela equipe de clientes.

Cada erro acima ocorreu antes do início do treino. Eles pertencem a erros de design do sistema, e o documento de design do sistema de um papel é para fazer uma pesquisa por cada um dos problemas antes de se mover. Este curso ensina-lhe as decisões necessárias para fazer neste documento: você vai construir um conjunto de ferramentas, para calcular a quantidade de serviços e o custo de serviços on-line, comparar o modelo com a linha de base, e basear-se em revisão e avaliação de documentos de design.

## 概念(O conceito)

### Do objetivo do negócio para o trabalho de aprendizagem de máquina

 Objetivos de negócio não são iguais a tarefas de aprendizado de máquina.  através dos seguintes quatro problemas, você pode transformar os objetivos de negócio em tarefas definidas:

1. O modelo realmente prevê o que, para que tipo de entidades ((usuário 支付订单、门店、商品)?
2. Que decisão será utilizada para o resultado da previsão, por quem ou por qual sistema para executar essa decisão?
3. Quando é que é preciso obter resultados de previsão, e quais dados já estão disponíveis nesse momento?
4. Como é que provou que a decisão foi boa?

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

A segunda linha mais precisa de um esforço minucioso. O número de eventos e eventos de previsão permanece desconhecido.

### Qual é o tempo de aprendizagem

O primeiro artigo do Google                                                                                                                                                                                                                                                            

- Uma regra breve sobre o cumprimento de objetivos e a duração válida.
- Não há nenhuma marca, nem um caminho de recolha de marca.
-  Ninguém, de acordo com a previsão, agirá, portanto, uma melhor previsão não traz qualquer alteração.
- Os dados disponíveis no momento da previsão não contêm sinais válidos.
- Costo de simples erros não é aceitável, nem é possível organizar a produção artificial de replicação.
- Os custos de construção e manutenção de sistemas são superiores aos benefícios que podem ser obtidos por melhores decisões.

Quando as regras se tornam redundantes e fracas, a introdução de ML só começa a planejar. A terceira parte da mesma direção recomenda substituir as regras de iniciação complexas por ML, pois os modelos aprendidos são mais fáceis de atualizar e manter.

### Sistema de três níveis

Você precisa de três níveis para adicionar um conjunto de limites para medir um sistema de aprendizado de máquina:

| 层次 | 何时可以测量 | 流失预测示例 |
|---|---|---|
| 离线指标（Offline metric） | 上线前，在留出的历史数据上 | 优惠触发阈值处的 F1、排名前 5% 的精确率 |
| 在线指标（Online metric） | 上线期间，在真实流量上 | 优惠接受率、获得评分的用户占比、分数分布 |
| 业务指标（Business metric） | 上线数周后，通过对照实验 | 实验组与对照组各自的 30 天流失率 |
| 护栏指标（Guardrail metric） | 全程持续监控 | 每挽留一名用户的优惠成本、退订通知率、p99 延迟 |

```mermaid
flowchart LR
    A[离线指标<br/>留出历史数据] --> B[在线指标<br/>线上实时流量]
    B --> C[业务指标<br/>对照实验结果]
    G[护栏指标<br/>绝不能变差] -.-> B
    G -.-> C
```

Estes vários níveis de indicadores são frequentemente contradictórios: o indicador on-line avalia dados históricos, enquanto os dados passados não têm o seu novo modelo em intervenção; o indicador on-line depende da reação real do usuário às decisões do sistema; o indicador de negócios muda lentamente, também misturando ruído trazido por outras ações da empresa.

Para selecionar um indicador de linha que corresponda à decisão real. Se as tarefas forem relacionadas apenas com 5% dos usuários com o máximo de pontuação, deve-se medir a taxa de precisão de 5%; AUC para todos os valores de média, contendo os valores que você não vai usar.

### 基线(baseline)

Se o melhor alternativo for apenas 0,30, F1 alcançar 0,56 é muito bom; mas se uma simples regra for capaz de chegar a 0,60, então 0,56 é muito diferente.

- **平凡基线（Trivial baseline）。**永遠预测多数类, 或永遠预测训练集平均值── já fizemos esta verificação em uma aula de avaliação do modelo──
- **启发式基线（Heuristic baseline）。**Regras de negócios de experiência no domínio, ou características únicas de valor que se adaptam ao conjunto de treinamento.
- **现行系统（Current system）。**Qualquer processo que esteja a ser realizado neste momento, mesmo que seja apenas um formulário eletrônico na mão do operador.

提升量 (升量) é definido como o modelo de pontuação em subtração de pontuação da linha de base mais forte. Por favor, consulte os resultados do experimento e preencha o limite de pontuação mínimo, e deve ser suficiente para cobrir o custo adicional da introdução deste conjunto.

### Requisitos de dados e etiquetas

开始训练前先回答下面这些问题:

- **标签来源。**Qual é o quadro de dados ou o evento que define a etiqueta, e quem é responsável pela manutenção?
- **标签延迟。**O resultado real só chegará muito depois da emissão da previsão?
- **标签质量。**标签由谁标签, errores de taxa é muito alta?
- **预测时刻的可用性。**Cada característica já existe no momento em que se faz a previsão? Se uma característica for posteriormente inscrita no sistema, a etiqueta será divulgada para a formação.
- **各类别样本量。**Se existem apenas 200 exemplos, você só pode usar um modelo simples.
- **按时间划分。**Deixe o último período de tempo em um ensaio. Também nos encontramos na primeira aula da série de tempo por uma razão totalmente igual.

### 延迟、 produção e orçamento de custos

Há três quadros numéricos que definem todas as arquiteturas de serviços online:

- **延迟预算（Latency budget）。**O atraso é 99 vezes de 100 solicitações que podem ser concluídas neste tempo.
- **峰值吞吐量（Peak throughput）。**O fluxo de um minuto mais movimentado estimou a capacidade do sistema, em vez de calcular a média do dia inteiro.
- **成本预算（Cost budget）。**Usar dólares/tano ou dólares/mil vezes para expressar, para assim se deslocar em relação a diferentes projetos.

Little's Law) Junte os dois indicadores anteriores:并发处理中的请求数等吞吐量乘以延迟――: em cada segundo 400 vezes de pedido、 cada vez que 50 ms, qualquer momento há 20 solicitações sendo processadas――:

###  Contrato de vendas e contrato de vendas

Para fornecer resultados de previsão externamente, existem dois modelos básicos:

- **批量推理（Batch inference）。**定時任務對所有实体统一评分,并把结果写入数据表或键值存储; aplicativo na hora de chegar a pedido, lê diretamente o número de porções calculadas de antemão.
- **在线推理（Online inference）。** aplicativo em pedido até o momento em que o recurso é enviado para o modelo de serviço, e esperar por seu retorno de percentagem em campo real.

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

O conjunto de ferramentas deste curso oferece preços separados em dois modelos. O custo de lote aumenta com o número de unidades físicas e o número de operações diárias, o tempo de expiração de dados permitido (constantemente) aumenta, o tempo de expiração é menor; o custo online aumenta com o fluxo de valor máximo, porque você também tem que pagar por cópias em branco durante o período de tempo em Bo Valley. Se uma tarefa de lote única requer uma hora de expiração, então não importa o quanto gastar, não é possível satisfazer o tempo de expiração não excede uma hora.

 na prática, a utilização de um esquema misturado é habitual: tarefas de massa noturna para o número de usuários antigos conhecidos, routes online para o número de usuários novos e para as necessidades de características reais.

### 部署与发布模式

Novo modelo vai chegar ao usuário real:

1. **影子发布（Shadow）。**O novo modelo recebe uma imagem de fluxo de tempo real na linha, o sistema registra apenas os resultados de previsão e não os adota em prática.
2. **金丝雀发布（Canary）。**O novo modelo começa a tomar decisões reais sobre uma pequena parte do fluxo, geralmente de 1% a 5%, e depois aumenta a proporção gradualmente, uma vez que o indicador de influência é imediatamente reversível.
3. **A/B 测试（A/B test）。**Dividir os usuários em dois grupos de cada um usando diferentes modelos, usando estatísticas de teste para medir as mudanças de indicadores de negócios, requer um tráfego grande o suficiente e um período de observação longo o suficiente para ver a diferença.

Cada fase deve ter a capacidade de completar o rolamento em poucos minutos: manter o modelo de versão antiga em estado de implantação, através da configuração de fluxo de troca.[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)和 [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)Também explicou estes três modos.

### O que é o "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de "Castor" de " " "Castor" de " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "

Quando a decisão do modelo mudou os dados de treinamento utilizados na próxima versão do modelo, formou-se o contraste direto e oculto entre o contraste direto e o contraste oculto como uma das principais fontes de dívida da tecnologia do sistema de aprendizagem de máquinas.

- **干预动作掩盖了真实标签。**O modelo de perda é um modelo que retém uma parte do usuário; no próximo mês, o usuário de risco é um usuário fiel, o modelo de recuperação é um modelo que pensa que essas características não representam a perda.
- **被拦截的动作没有后续结果。**O modelo de fraude intercepta um pagamento, o pagamento, portanto, nunca produzirá uma marca de recusa; o modelo de reestruturação, que é visto na área interceptada, será cada vez menor.
- **曝光限制了反馈来源。**O modelo de classificação mostra apenas os produtos que estão na linha de frente, então apenas esses produtos podem ser coletados até o ponto de clicar contra o ponto.

As soluções de resposta são em torno de um mesmo pensamento central: manter uma parte dos dados não influenciados pelo modelo. Por exemplo, deixar uma pequena parte do grupo de controle random que não aceita intervenção, ou tomar uma pequena parte do fluxo de decisão random, e registrar o número de modelos e as decisões reais em cada amostra, permitindo que o treinamento posterior possa distinguir entre os dados interceptados e os dados líquidos.

### 失败模式与安全底

 Cada componente do sistema vai falhar tarde e cedo.  Por favor, no estágio de design, determine a operação de tratamento padrão de cada falha, em vez de ocorrer um acidente na linha, que ocorra novamente temporariamente:

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

A linha de base inicial do indicador é também a principal solução de segurança para a maioria dos falhas, por isso, por favor, construí-la primeiro.

### 系统设计文档

O sistema de design de documentos em formação começa a colocar todas as decisões acima ao mesmo ponto. O examinador de esta aula irá atacar a versão JSON do documento.

| 章节 | 要回答的问题 | 是否为阻断项 |
|---|---|---|
| 问题定义（Problem） | 预测什么、哪项决策使用它、为什么仅靠规则不够？ | 使用预测的决策 |
| 指标（Metrics） | 适用哪些离线、在线、业务与护栏指标？ | 业务指标 |
| 基线（Baselines） | 对比哪些平凡基线、启发式基线和现行系统？ | 启发式或现行系统基线 |
| 数据（Data） | 标签来自哪里、延迟多久、每个特征在预测时是否都已存在？ | 确认无数据泄露 |
| 预算与服务模式（Budgets and serving） | 延迟、峰值 QPS、成本和过期限制分别是多少，哪种服务模式匹配？ | 否 |
| 发布策略（Rollout） | 采用哪些影子、金丝雀和 A/B 阶段，如何回滚？ | 影子或金丝雀阶段，外加回滚方案 |
| 反馈闭环（Feedback loops） | 模型会如何改变自己的未来数据，靠什么保留干净数据？ | 否 |
| 失败模式（Failure modes） | 每种故障的默认兜底动作是什么？ | 为每项故障指定兜底动作 |
| 监控（Monitoring） | 上线之后要持续盯住哪些指标？ | 否 |

```figure
mlprod-serving-cost
```

## 动手实现(Construir)

`code/main.py`O código do meio usa apenas Python standards library, contém três ferramentas: serviço custo modelo 基线对比器, bem como design archives checker.

### Primeiro passo: descrição do trabalho e do preço

工作负载保存流量规模和各类预算,成本模型保存单价参数── aqui o preço único é fácil de usar para praticar o cálculo do valor total, não é o preço real dos fabricantes.

```python
@dataclass(frozen=True)
class Workload:
    name: str
    entities: int
    requests_per_day: int
    peak_qps: float
    max_staleness_hours: float
    latency_budget_ms: float


@dataclass(frozen=True)
class CostModel:
    batch_dollars_per_million: float = 0.40
    batch_job_hours: float = 1.0
    lookup_dollars_per_million: float = 0.25
    lookup_latency_ms: float = 4.0
    replica_dollars_per_hour: float = 0.50
    replica_qps: float = 200.0
    min_replicas: int = 2
    online_latency_ms: float = 35.0
```

### Segundo passo: volume de aprovisionamento e custo do serviço on-line

A tarefa em massa deve ser executada no máximo de tempo permitido, o intervalo entre as duas operações é o limite de tempo efetivo para reduzir o próprio tempo de execução.

```python
def batch_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    refresh_hours = workload.max_staleness_hours - costs.batch_job_hours
    if refresh_hours <= 0:
        return ServingPlan(
            "batch", False, math.inf, costs.lookup_latency_ms, math.inf, 0.0,
            "staleness limit is shorter than one batch job",
        )
    runs_per_day = 24.0 / refresh_hours
    predictions = workload.entities * runs_per_day
    dollars = (
        predictions / 1e6 * costs.batch_dollars_per_million
        + workload.requests_per_day / 1e6 * costs.lookup_dollars_per_million
    )
    ...
```

Serviços online                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving`Reservará o prazo de atraso e o prazo de execução de um programa, e retornará ao mínimo de custos; quando não houver qualquer programa disponível, retornará.`None`, lembrando que precisa de ajustar os limites do orçamento.

### III. Passo: em relação ao modelo e à linha de base

Para comparar os dispositivos com o mesmo indicador de avaliação do modelo e todas as linhas-chave, e para calcular a quantidade de aumento, é dirigido para as linhas-chave mais fortes e não para as linhas-chave mais fracas.

```python
def compare_to_baselines(
    y_true: list,
    model_pred: list,
    baselines: dict[str, list],
    metric,
    metric_name: str,
    higher_is_better: bool = True,
    min_lift: float = 0.02,
) -> BaselineReport:
    if not baselines:
        raise ValueError("a model needs at least one baseline")
    scores = {name: metric(y_true, pred) for name, pred in baselines.items()}
    pick = max if higher_is_better else min
    best_name = pick(scores, key=scores.get)
    model_score = metric(y_true, model_pred)
    lift = model_score - scores[best_name] if higher_is_better else scores[best_name] - model_score
    return BaselineReport(metric_name, {"model": model_score, **scores}, best_name, lift, min_lift)
```

启发式基线 é uma única característica de regras.`fit_rule`Em dados de treinamento, tente cada valor dessa característica como valor, mantendo o F1 superior. O programa de demonstração treinou um pequeno modelo de regresso lógico em dados de fluxo de síntese, e o pegou em comparação com três linhas básicas.

### 第 4 步:为设计文档评分

Cada uma das secções da lista de verificação contém o nome chave, o peso, o sinal de bloqueio, as informações de sugestão e a função de verificação.

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit`Reutilize o modelo de custo anterior: ele lida os parâmetros de carga de trabalho do arquivo, e calcula o custo e o limite do modelo de serviço selecionado. Se o modelo selecionado exceder o custo de dados, o atraso ou o orçamento diário, a verificação falhará

`review_design_doc`Quando o ponto de passagem for atingido em 0,85 e não houver qualquer bloqueio, a conclusão da avaliação só será "pronta para revisão".

### 第5 步:运行程序

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
nightly churn scores
  ok batch        $0.91/day      4 ms  1.0 runs per day over 2,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 40 peak QPS
  choose: batch

feed ranking, 2-hour freshness
  ok batch       $48.50/day      4 ms  24.0 runs per day over 5,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 120 peak QPS
  choose: online

=== Model versus baselines (churn, metric F1) ===
  model                    0.564
  days_idle > 12.8688      0.500
  random at base rate      0.232
  majority class           0.000
  model beats the strongest baseline (days_idle > 12.8688) by +0.064
```

A F1 da maioria das linhas-chave é dividida em 0, porque ela nunca prevê o seu deslocamento; os adversários verdadeiramente competitivos são as regras adequadas. O modelo venceu 0.064, o que prova que vale a pena ser lançado. Se o sinal for alterado com características mais fracas, a regra é totalmente possível contra o modelo super, até então as regras diretas serão mais razoáveis para o design do sistema.

设计文档评审部分会分别印出一个包含六阻断项的薄弱文档,以及一个成绩为1.00的完整文档――传入文件路径即可审查您自己的设计文档:

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用(Use It)

Cada peça desta caixa de ferramentas corresponde à ferramenta real usada pela equipe de engenharia na produção.

**基线（Baselines）。**A forma de um estimador (estimator) fornece uma linha de base comum, por isso pode ser diretamente inserida no modelo oficial e na mesma linha de fluxo:

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `majority_baseline`, e`stratified`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `base_rate_baseline`◊ aprender pouco não oferece uma base de dados, pois as regras de dados provêm de seu domínio de negócios específico.

**批量服务（Batch serving）。**Por Apache Airflow ou Dagster, este tipo de redutor de fluxo de trabalho regularmente leva a um trabalho de avaliação, coloca o número de notas em uma base de dados de valores de número ou Redis、DynamoDB e outros.

**在线服务（Online serving）。**KServe、BentoML、NVIDIA Triton 和 TorchServe 等模型服务框架把模型封装成 HTTP 或 gRPC 接口;对于轻量模型,在普通Web 服务中载模型也能胜任──

**灰度发布（Rollouts）。**As plataformas de experimentação de A/B  teste distribuição de usuários e cálculo de estatísticas 

**设计评审（Design review）。**Breck  et al. propôs o ML 测试评分(ML Test Score), um conjunto que contém 28 requisitos de teste e monitoramento de sistemas de produção.

## 交付物(Enviá-lo)

本课交付物为 `outputs/skill-ml-design-review.md` A Comissão de habilidades revisará um documento de design de aprendizagem de máquina, priorizando a identificação de deficiências de bloqueio, e aproveitando a quantidade e o custo online do curso para escolher o modelo de serviço.

## 练习(Exercícios)

1. Por`choose_serving`添加混合(Hybrid)方案: já conhecido usuário走批量计算, novo usuário走在线推理,并比较它的日日成本──
2. 调整流失数据的生成参数, até que o modelo não mais vença as regras, reporting makes the minimum number of incremental disappearance change.
3. Em chequear lista`budgets.max_dollars_per_1k_predictions`检查项,并编写一个在缺失项目的时失败的测试──
4. Para pagar a situação de fraude, escrever um arquivo de design JSON, executar um verificador e corrigir todas as interrupções.
5. 模拟流失挽留中的反闭环: Remover recebeu 挽留优惠用户标签 模拟流失挽留中的反闭环: Remover recebeu 挽留优惠用户标签 模拟流失挽留中的反闭环: Remover recebeu 挽留优惠用户标签 模拟流失挽留中的反闭环: Remover recebeu 挽留优惠用户标签 模拟流失挽留后再训练, 测量 F1 变化 

## 核心术语(Condimentos-chave)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 机器学习任务（ML task） | “做个流失模型” | 明确预测目标、实体、时间窗口以及消费该预测的业务决策 |
| 离线指标（Offline metric） | “模型跑分” | 上线前在留出的历史数据上计算得到的指标 |
| 在线指标（Online metric） | “线上实时数据” | 模型在真实流量上运行时实时观测到的指标 |
| 业务指标（Business metric） | “最终业务目标” | 决策真正要改善的公司级结果，通过对照实验测量 |
| 护栏指标（Guardrail metric） | “不能伤及无辜” | 新模型上线时绝不允许恶化的约束指标 |
| 基线（Baseline） | “傻瓜模型/对照模型” | 模型必须超越约定幅度的平凡预测器、启发式规则或现行系统 |
| 批量推理（Batch inference） | “离线提前算好” | 定时任务对所有实体评分并将结果存入存储供查询 |
| 在线推理（Online inference） | “实时模型” | 每次请求到达时由模型现场完成评分 |
| 影子部署（Shadow deployment） | “暗发布” | 新模型对实时流量打分，但系统并不采纳其输出 |
| 金丝雀发布（Canary release） | “小流量灰度” | 新模型接管一小部分且逐步扩大的流量决策，并随时准备回滚 |
| 反馈闭环（Feedback loop） | “模型自己训练自己” | 模型的历史决策改变了未来用于训练下一版模型的数据分布 |

## 延伸阅读(Ler mais)

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)O custo do sistema em torno do modelo
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): Fação versus primeiro modelo  Indicador de design e treinamento-serviço
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/): Measure Machine Learning Production Readyness de 28 normas nucleares
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/)Como conceber e executar resultados de A/B
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html)Data 模型与部署流水线的版本化交付实践: dados 模型与部署流水线的版本化交付实践: dados 模型与部署流水线 的版本化交付实践: dados 模型与部署流水线 的版本化交付实践
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)Três fases de maturidade da formação e da automação dos serviços
