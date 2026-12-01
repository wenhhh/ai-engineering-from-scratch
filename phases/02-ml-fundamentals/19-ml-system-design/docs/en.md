# 机器学习系统设计：从问题定义到上线部署（ML System Design — From Problem to Deployed Model）

> 模型只是整个系统中的一环。系统设计决定了模型预测什么、谁来据此行动、运行成本是多少，以及出错时会发生什么。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## 学习目标（Learning Objectives）

- 将业务问题界定为机器学习（ML）任务，明确预测目标、使用预测的决策，以及为什么仅靠规则不够用
- 区分离线指标、在线指标、业务指标与护栏指标（Guardrail Metric），并将每个模型与平凡基线和启发式基线对比
- 根据流量数据估算批量推理（Batch Inference）与在线推理（Online Inference）的每日成本、延迟与数据时效（Staleness）
- 为每种失败模式选择合适的发布策略（影子发布、金丝雀发布、A/B 测试）与安全兜底（Safe Default）
- 识别反馈闭环（Feedback Loop）——即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档，并用固定检查清单为其评分

## 问题（The Problem）

一家订阅制公司提出需要“一个流失预测模型”。数据科学家训练了一个梯度提升分类器，汇报 AUC 达到了 0.91。三个月后，却没有任何人在用它。

原因与算法本身毫无关系：没有人决定拿到预测分数后要触发什么动作；分数每周才产出一批，但留存团队每天都在联系客户；标签取自一张同时保存了退订原因的退订表，导致其中一个特征直接包含了答案；而且从来没有人把这个模型与客服团队已经在用的规则做过对比——凡是连续两周未活跃的客户就主动回访。

上述每一项失误都发生在开始训练之前。它们属于系统设计失误，而一页纸的系统设计文档正是为了在动手前逐一追问这些问题。本课教你在这份文档中需要做出的各项决策：你将构建一套工具集，用于核算批量与在线服务成本、对比模型与基线，并依据检查清单为设计文档评分。

## 概念（The Concept）

### 从业务目标到机器学习任务

业务目标并不等于机器学习任务。通过以下四个问题，你可以把业务目标转化为明确的任务：

1. 模型究竟预测什么，针对哪类实体（用户、支付订单、门店、商品）？
2. 哪项决策会用到这个预测结果，由谁或哪个系统来执行这项决策？
3. 何时需要得到预测结果，而在那一刻有哪些数据已经可用？
4. 你如何验证这项决策确实变好了？

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

第二列最需要仔细打磨。“预测流失”把时间范围、预测实体和后续动作都留成了未知数；而“预测该用户是否会在未来 30 天内退订，以便今晚的定时任务挑选优惠券发放对象”则把三者全部定死了。

### 何时不该使用机器学习

Google《机器学习规则》（Rules of Machine Learning）的第一条就指出：不要害怕在没有机器学习的情况下上线产品。机器学习需要数据支撑，而一条简单启发式规则往往就能解决很大一部分问题。遇到下列情形时不要使用 ML：

- 一条简短规则就能达成目标并长期有效。规则的运行、测试和解释成本都更低。
- 你既没有标签，也没有切实可行的标签收集途径。
- 没有人依据预测采取行动，因此更好的预测不会带来任何改变。
- 在预测时刻可用的数据里并不包含有效信号。
- 单次失误的代价不可接受，且无法安排人工复核输出。
- 构建与运维整套系统的成本高于更优决策所能带来的收益。

当规则变得冗长而脆弱时，引入 ML 才开始划算。同一份指南的第三条建议用 ML 取代复杂的启发式规则，因为学出来的模型更容易更新和维护。

### 三层指标体系

你需要从三个层次外加一组约束边界来衡量一个机器学习系统：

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

这几层指标经常相互矛盾：离线指标评估的是历史数据，而过去的数据里并没有你的新模型在干预；在线指标取决于用户对系统决策的真实反应；业务指标变化缓慢，还混杂着公司其他动作带来的噪声。

要挑选与真实决策相匹配的离线指标。如果任务只联系分数最高的 5% 用户，就应该衡量前 5% 的精确率；AUC 对所有阈值取平均，包含了你根本不会用到的阈值区间。同份指南的第二条也强调：先设计和实现评估指标，再去决定 ML 系统具体要做什么。

### 基线（Baselines）

孤立的一个指标数字毫无意义。如果最佳替代方案只有 0.30，F1 达到 0.56 就很优秀；但如果一条简单规则就能拿到 0.60，那么 0.56 就太差了。每个模型都必须与三类基线做比较：

- **平凡基线（Trivial baseline）。** 永远预测多数类，或者永远预测训练集均值。我们在模型评估一课中已经做过这项检查。
- **启发式基线（Heuristic baseline）。** 来自领域经验的业务规则，或是在训练集上拟合出的单特征阈值。
- **现行系统（Current system）。** 当前正在做这项决策的任何流程，哪怕只是运营人员手里的电子表格。

提升量（Lift）定义为模型得分减去最强基线的得分。请在查看实验结果前就设定好最低提升门槛，且门槛必须足以覆盖额外引入这套系统的成本。平凡基线通常很弱，真正难打败的是启发式基线。

### 数据与标签要求

开始训练前先回答下面这些问题：

- **标签来源。** 哪张数据表或哪个事件定义了标签，由谁负责维护？
- **标签延迟。** 真实结果在预测发出多久之后才会到达？欺诈拒付可能在支付数周后才出现，而 30 天流失标签要等满 30 天周期才会揭晓。
- **标签质量。** 标签由谁标注，错误率大概有多高？
- **预测时刻的可用性。** 每个特征在做出预测的那一刻是否都已经存在？如果某个特征是事后才写入系统的，就会把标签泄露进训练集中。
- **各类别样本量。** 正样本究竟有多少条？如果只有两百条正样本，你只能使用简单的模型。
- **按时间划分。** 把最近一段时间留作测试集。我们在时间序列一课中也出于完全相同的原因按时间切分数据。

### 延迟、吞吐量与成本预算

有三个数字框定了所有的线上服务架构设计：

- **延迟预算（Latency budget）。** p99 延迟是指 100 次请求中有 99 次能在此时间内完成。支付风控可能需要 50 ms 以内，而夜间离线报表可以跑几个小时。
- **峰值吞吐量（Peak throughput）。** 按最繁忙那一分钟的流量来估算系统容量，而不是按全天平均值。峰值 QPS 往往是平均值的数倍。
- **成本预算（Cost budget）。** 用美元/天或美元/千次预测来表达，这样才能横向对比不同设计方案。

利特尔法则（Little's law）把前两个指标连在一起：并发处理中的请求数等于吞吐量乘以延迟。在每秒 400 次请求、每次耗时 50 ms 时，任意时刻都有 20 个请求正在处理中。

### 批量推理与在线推理

对外提供预测结果有两种基本模式：

- **批量推理（Batch inference）。** 定时任务对所有实体统一评分，并把结果写入数据表或键值存储；应用在请求到来时直接读取预先算好的分数。
- **在线推理（Online inference）。** 应用在请求到达时把特征发给模型服务，并等待其现场返回分数。

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

本课的工具集会对两种模式分别报价。批量成本随实体数量和每日运行次数上升，允许的数据过期时间（Staleness）越短，每天就得跑越多次；在线成本随峰值流量上升，因为你在波谷时段也得为空闲副本付费。如果单次批量任务就需要跑一小时，那么无论花多少钱，它都不可能满足“过期时间不超过一小时”的指标。

实践中常采用混合方案：夜间批量任务为已知老用户提前算好分数，在线路径则负责新用户以及需要实时特征的请求。

### 部署与发布模式

新模型会分阶段触达真实用户：

1. **影子发布（Shadow）。** 新模型接收一份线上实时流量的镜像，系统只记录其预测结果而不实际采用。借此对比新旧模型的延迟、错误率和预测分布。
2. **金丝雀发布（Canary）。** 新模型开始对一小部分流量（通常为 1% 至 5%）做真实决策，随后逐步扩大比例，一旦触发护栏指标立刻回滚。
3. **A/B 测试（A/B test）。** 将用户随机分成两组分别使用不同模型，用统计检验衡量业务指标变化，这需要足够大的流量和足够长的观察期才能看清差异。

每个阶段都必须具备几分钟内完成回滚的能力：保持旧版本模型处于部署状态，通过配置切换流量即可。大语言模型服务阶段在[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)和 [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)中也讲解了这三种模式。

### 反馈闭环（Feedback Loops）

当模型的决策改变下一版模型所用的训练数据时，就形成了反馈闭环。Sculley 等人把直接和隐藏的反馈闭环列为机器学习系统技术债的主要来源之一。三种常见情形如下：

- **干预动作掩盖了真实标签。** 流失模型发出了挽留优惠，优惠留住了一部分用户；下个月再看，高风险用户显得像忠诚用户，重新训练出的模型会误以为这些特征并不代表流失。
- **被拦截的动作没有后续结果。** 欺诈模型拦截了一笔支付，这笔支付因此永远不会产生拒付标签；重新训练的模型在被拦截区域见到的欺诈样本会越来越少。
- **曝光限制了反馈来源。** 排序模型只展示排在最前面的商品，于是只有这些商品能收集到点击反馈。

对应的解法都围绕同一个核心思路：保留一部分不受模型影响的数据。例如留出一小部分从不接受干预的随机对照组，或者对一小部分流量采用随机决策，并在每条样本上记录模型分数与实际决策，让后续训练能区分“被干预过的数据”和“干净数据”。

### 失败模式与安全兜底

系统中的每一个组件迟早都会出故障。请在设计阶段就定好每种故障的默认处理动作，而不是等线上事故发生了再临时决定：

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

指标一节里的启发式基线，同时也是绝大多数故障时的安全兜底方案，因此请先把它建好。

### 系统设计文档

系统设计文档在训练开始前把上述所有决策汇总到同一处。本课的检查器会针对该文档的 JSON 版本打分。以下六项一旦缺失就会阻断评审，因为每一项都直接决定系统是否安全、是否有用：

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

## 动手实现（Build It）

`code/main.py` 中的代码仅使用 Python 标准库，包含三个工具：服务成本模型、基线对比器，以及设计文档检查器。

### 第 1 步：描述工作负载与价格模型

工作负载保存流量规模和各类预算，成本模型保存单价参数。这里的单价采用方便练习计算的整数值，并非真实云厂商报价。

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

### 第 2 步：核算批量与在线服务成本

批量任务必须在最大允许过期时间之内跑完，两次运行之间的间隔就是时效上限减去任务本身耗时。每次运行都会对全部实体打分，不管是否有人会真正来查这个分数。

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

在线服务则按峰值 QPS 准备足够的副本数量，同时为保障高可用至少保留两个副本：

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving` 会保留满足延迟和数据时效上限的方案，并返回成本最低的那个；当没有任何方案可行时返回 `None`，提醒你需要调整预算限制。

### 第 3 步：对比模型与基线

对比器用同一个指标评估模型和所有基线，并针对最强的基线——而不是最弱的基线——来计算提升量。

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

启发式基线是一条单特征规则。`fit_rule` 在训练数据上尝试该特征的每一个取值作为阈值，保留 F1 最高的那个。演示程序在合成流失数据上训练了一个小型逻辑回归模型，并拿它与三条基线对比。

### 第 4 步：为设计文档评分

检查清单的每一条都包含键名、权重、是否阻断的标记、提示信息以及检查函数。阻断项的权重为 2。

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit` 复用了前面的成本模型：它从文档中读取工作负载参数，并核算所选服务模式的成本与约束。如果所选模式超出了数据时效、延迟或每日成本预算，检查就会失败——例如文档选了 "batch" 却要求三分钟新鲜度，就会在这里被拦下。由于成本模型尚未支持混合模式，选了 "hybrid" 也会失败，直到你在练习 1 中补上这个方案。

`review_design_doc` 把通过项的权重相加并除以总权重。只有当得分达到 0.85 且没有任何阻断项失败时，评审结论才会给出 "ready for review"。

### 第 5 步：运行程序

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

多数类基线的 F1 得分为 0，因为它从不预测流失；真正有竞争力的对手是拟合出来的规则。模型胜出 0.064，这才证明它值得上线。如果换用信号更弱的特征，规则完全可能反超模型，到那时直接上线规则才是更合理的系统设计。

设计文档评审部分会分别打印一份包含六个阻断项的薄弱文档，以及一份得分为 1.00 的完整文档。传入文件路径即可审查你自己的设计文档：

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用（Use It）

这个工具箱里的每个部件都对应着工程团队在生产中使用的真实工具。

**基线（Baselines）。** scikit-learn 以估计器（Estimator）的形式提供了平凡基线，因此可以直接嵌入和正式模型同一条流水线中：

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent` 对应 `majority_baseline`，而 `stratified` 对应 `base_rate_baseline`。scikit-learn 不提供启发式基线，因为启发式规则来自你的具体业务领域。

**批量服务（Batch serving）。** 由 Apache Airflow 或 Dagster 这类工作流调度器定期拉起评分任务，把分数写入数仓表或 Redis、DynamoDB 等键值数据库。

**在线服务（Online serving）。** KServe、BentoML、NVIDIA Triton 和 TorchServe 等模型服务框架把模型封装成 HTTP 或 gRPC 接口；对于轻量模型，在普通 Web 服务中加载模型也能胜任。

**灰度发布（Rollouts）。** Kubernetes 生态中的 Argo Rollouts 等工具可为金丝雀发布切分流量；GrowthBook、Statsig 等实验平台负责为 A/B 测试分配用户并计算统计检验。

**设计评审（Design review）。** Breck 等人提出了“ML 测试评分”（ML Test Score），一套包含 28 项生产系统测试与监控要求的核对标准。我们的检查器更轻量，它追问的是发生在这些测试之前的系统设计问题。

## 交付物（Ship It）

本课交付物为 `outputs/skill-ml-design-review.md`。该技能会逐节审查一份机器学习设计文档，优先指出阻断性缺口，并借助本课的批量与在线成本公式复核服务模式选择。

## 练习（Exercises）

1. 为 `choose_serving` 添加混合（Hybrid）方案：已知用户走批量计算，新用户走在线推理，并比较它的每日成本。
2. 调整流失数据的生成参数，直到模型不再打败规则，报告使提升量消失的最小系数改动。
3. 在检查清单中新增 `budgets.max_dollars_per_1k_predictions` 检查项，并编写一个在缺失该项时失败的测试。
4. 为支付反欺诈场景编写一份 JSON 设计文档，运行检查器并修掉全部阻断项。
5. 模拟流失挽留中的反馈闭环：移除收到挽留优惠用户的标签后重新训练，测量 F1 的变化。

## 核心术语（Key Terms）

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

## 延伸阅读（Further Reading）

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)：反馈闭环、特征纠缠以及模型周边的系统级成本
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)：面向首个模型、指标设计与训练-服务一致性的工程实践准则
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/)：衡量机器学习生产就绪度的 28 项核对标准
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/)：如何设计并运行得出可信结论的 A/B 实验
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html)：数据、模型与部署流水线的版本化交付实践
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)：训练与服务自动化的三个成熟度阶段
