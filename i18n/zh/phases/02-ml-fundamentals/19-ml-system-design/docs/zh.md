# 机器学习系统设计:从问题定义到上线部署(ML系统设计 从问题到部署模型)

> 模型只是整个系统中的一个环节. 系统设计决定模型预测什么,谁根据此操作,运行成本是多少,以及出错时会发生什么.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## 学习目标 (学习目标)

- 确定预测目标,使用预测的决策以及为什么仅靠规则不够
- 区分离线指标"",线指标"",业务指标与护指标" (Gardrail Metric),并将每个模型与平凡基线和启动基线进行比较
- 根据流量数据估计批量推理 (批推理) 和在线推理 (在线推理) 的每日成本、延迟与数据时效果(价格)
- 为每种失败模式选择合适的发布策略 (影子发布,金丝雀发布,A/B测试) 和安全底 (安全默认)
- 识别反闭环(反循环) 即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档,并使用固定检查清单为其评分

## 问题问题问题

一家订阅公司提出需要一个流失预测模型. 数据科学家训练了一个升级分类器,汇报AUC达到0.91――三个月后,没有人使用它.

原因与算法本身无关:没有人决定在预测分数后触发什么动作;分数每周才产生一批,但留存团队每天都在联系客户;标签从一张同时保存了退订原因的退订表,导致其中一个特征直接包含了答案;而且从来没有人对比这个模型与客户团队已经使用的规则进行过连续两周不活跃的客户就在主动回访.

上述每一个错误都发生在开始训练之前.它们属于系统设计错误,而一页的系统设计文档正是为了在动手前逐步追踪这些问题. 本课程教你在文档中需要做出的各种决策:你将构建一套工具集,用于计算批量和在线服务成本,对照模型和基线,并根据检查单单为设计文档评分.

## 概念:概念

### 从业务目标到机器学习任务

企业目标不等于机器学习任务.通过以下四个问题,你可以将业务目标转化为明确的任务:

1. 模型究竟预测什么,针对哪类实体?
2. 预测结果需要哪些决策,由谁或哪些系统执行这一决策?
3. 预测结果需要什么时间,而在那一刻,有什么数据已经可用?
4. 你如何验证这个决定确实变得好?

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

第二,最需要仔细的磨练. 预测流失了时间范围,预测实体和后续动作都已被遗忘; 预测该用户是否将在未来30天内退订,

### 何时不该使用机器学习

机器学习需要数据支,而一个简单启动规则往往就能解决很大一部分问题.

- 一条简短规则就能实现目标并长期有效.规则运行,测试和解释成本都更低.
- 你既没有标签,也没有切实可行的标签收集途径.
- 没有人根据预测采取行动,因此更好的预测不会带来任何改变.
- 在预测时可用的数据中没有有效信号.
- 单次失误的代价是不可接受的,也无法安排人工复核输出.
- 构建和运营整套系统的成本高于更好的决策所能带来的收益.

当规则变得冗长而脆弱时,引入ML才开始设计.

### 三层指标体系

你需要从三个层次外加一个束边界来衡量一个机器学习系统:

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

这些几层指标经常相互矛盾:离线指标评估是历史数据,而过去的数据没有你的新模型干预;在线指标取决于用户对系统决策的真实反应;业务指标变化缓慢,还混杂于公司其他行动带来的噪音.

选择与真实决策相匹配的离线指标. 如果任务只与最高分数的5%用户联系,应衡量前5%的精确率;AUC对所有值取平均,包含你根本不会使用的值区间. 同指南的第二条也强调:先设计和实现评估指标,再去决定ML系统具体要做什么.

### 基线(基本线)

孤立的一个指标数字是无意义的. 如果最佳替代方案只有0.30,F1 达到0.56就很好;但如果一个简单的规则就能达到0.60,那么0.56就太差了.

- **平凡基线（Trivial baseline）。**永远预测多数类,或者永远预测训练集平均值. 我们在模型评估一课中已经做过这个检查.
- **启发式基线（Heuristic baseline）。**经验的经营规则,或是训练集中的单一特征值.
- **现行系统（Current system）。**现在正在做出这个决定的任何过程,

提升量 (升) 定义为模型分数减去最强基线的分数. 请在查看实验结果之前就设定好最低提升门,并且门必须足以覆盖引入该系统的额外成本.

### 数据与标签要求

开始训练前先回答下面这些问题:

- **标签来源。**哪个数据表或事件定义标签,由谁负责维护?
- **标签延迟。**实际结果在预测发出后才会到达?欺诈拒绝可能在支付几周后才出现,而30天流失标签在30天周期内才会被揭露.
- **标签质量。**标签由谁标签,误差率大概是多么高?
- **预测时刻的可用性。**如果一个特征是后来的,就会把标签泄露到训练集中.
- **各类别样本量。**如果只有200个正确的样本,你只能使用简单的模型.
- **按时间划分。**我们在时间序列一课中也出于完全相同的原因,按时间分类数据.

### 延迟、吞吐量和成本预算

网络服务架构设计的三个数字框:

- **延迟预算（Latency budget）。**延迟是指100次请求中99次可以在此时间内完成.
- **峰值吞吐量（Peak throughput）。**根据最繁忙的分钟流量来估算系统容量,而不是根据全天平均值.
- **成本预算（Cost budget）。**用美元/天或美元/千次预测来表达,这样才能向不同的设计方案进行展现.

利特尔法则 (Little's law) 将前两个指标连接在一起:并发处理中的请求数等于吞吐量乘以延迟――每秒400次请求、每次耗时50ms时,任意时刻有20个请求正在处理――

### 批量推算与在线推算

预测结果的基本模式有两种:

- **批量推理（Batch inference）。**定时任务对所有实体统一评分,并将结果写入数据表或关键值存储中;应用在请求到来时直接读取预算的分数.
- **在线推理（Online inference）。**应用在请求到达时将特征发送给模型服务,并等待现场回报分数.

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

本课程的工具汇集对两个模式进行了分别的报价――随着实体数量和每天运行次数的增加,允许数据过期时间的增加,越短,每天就会运行更多次;在线成本随着峰值流量的增加,因为你在波谷时段也必须为空副本付费――如果单批量任务需要运行一小时,那么无论花费多少钱,它都不可能满足过期时间不超过一个小时的指标.

实践中常采用混合方案:夜间批量任务为已知老用户提前计算好分数,在线路径则负责新用户以及需要实时特征的请求.

### 部署与发布模式

新模型会分阶段触达真实用户:

1. **影子发布（Shadow）。**新模型接收了线上实时流量的镜像,系统只记录其预测结果而没有实际采用.
2. **金丝雀发布（Canary）。**新模型开始对一小部分流量 (通常为1%至5%) 做出真实决策,然后逐步扩大比例,一旦触发护指标立即回滚.
3. **A/B 测试（A/B test）。**随时将用户分为两个组,使用不同的模型,使用统计检查来衡量业务指标变化,这需要足够大的流量和足够长的观察期才能看到差异.

每个阶段都必须在几分钟内完成回滚的能力:保持旧版本模型处于部署状态,通过配置切换流量即可.[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)和 [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)现在我们还在讨论了这三个模式.

### 反闭环(反循环)

当模型的决策改变下一版模型所使用的训练数据时,就形成了反闭环.

- **干预动作掩盖了真实标签。**流失模型发出保留优惠,优惠留下一部分用户; 下个月再看,高风险用户显得像忠诚用户,重新训练的模型会错误地认为这些特征并不代表流失.
- **被拦截的动作没有后续结果。**欺诈模型拦截了支付,因此支付永远不会产生拒绝标签;重新训练的模型在被拦截区域看到的欺诈样本会越来越少.
- **曝光限制了反馈来源。**排序模型只显示排在最前面的商品,所以只有这些商品才能收集到点击反──

对应的解法都围绕着同一个核心思维:保留部分不受模型影响的数据.例如,留下一个小部分从未接受干预的随机对照组,或者对一个小部分流量采取随机决策,并记录每个样本上模型分数和实际决策,让后续训练能够区分被干预的数据和干净数据.

### 失败模式与安全底

系统中的每一个组件都会迟早出现故障. 请在设计阶段确定每个故障的默认处理动作,而不是等线上事故发生的临时决定:

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

标志一节的启动基线也是绝大多数故障时的安全底方案,所以请先把它建好.

### 系统设计文档

系统设计文档在训练开始之前将上述所有决策总结到同一处. 本课程的检查器将针对该文档的JSON版本打分.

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

## 动手实现(建立它)

`code/main.py`中的代码仅使用Python 标准库,包含三个工具:服务成本模型,基线对比器以及设计档案检查器.

### 第1步:工作负载与价格模型的描述

工作负载保存流量规模和各类预算,成本模型保存单价参数――这里单价采用方便练习计算的整数值,并非真实云厂商报价――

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

### 第二步:核算批量与在线服务成本

批量任务必须在最大允许的过期时间内运行,两次运行之间的间隔就是时间效果上限减去任务本身的耗时.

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

在线服务则根据峰值QPS 准备足够的副本数量,同时确保高可用至少保留两个副本:

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving`能满足延迟和数据效率上限方案,并返回最低成本的方案;`None`提醒你需要调整预算限制.

### 第3步:对比模型与基线

对于同一个指标评估模型和所有基线的比较器件,并针对最强的基线而不是最弱的基线来计算升值量.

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

启发式基线是一个单特征规则.`fit_rule`在训练数据中尝试将这个特征的每个取值作为值,保留F1最高的.

### 第四步:为设计文档评分

检查清单中的每条都包含键名,权重,是否阻塞标记,提示信息以及检查函数.

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit`复制前面的成本模型:它从文档中读取工作负载参数,并核算所选的服务模式的成本与约束. 如果选择的模式超出了数据时效,延迟或每天成本预算,检查就会失败.例如文档选择了"批量",但需要三分钟的新鲜度,就会被拦截.由于成本模型尚未支持混合模式,选择了"混合"将失败,直到你在练习1中补充这个方案.

`review_design_doc`通过项的权重相加并除为总权重.只有当得分达到0.85 并且没有任何阻碍项失败时,评审结论才会提供"准备进行审查".

### 第五步:运行程序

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

多数基线的F1分为0,因为它从未预测流失;真正有竞争力的对手是适合的规则――模型胜出0.064,这才证明它值得上线――如果使用更弱的信号特征,规则完全可能反超模型,到那时直接上线规则才更合理的系统设计――

设计文档评审部分将分别打印包含六个阻碍项的薄弱文档,以及一个分数为1.00的完整文档.

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用 (使用它)

工程团队在生产中使用的真实工具.

**基线（Baselines）。**简单学习以估计器 (estimator) 的形式提供平凡基线,因此可以直接嵌入正式模型中:

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent`应对`majority_baseline`现在,`stratified`应对`base_rate_baseline`◎小学学习不提供启动基础线,因为启动规则来自您的具体业务领域──

**批量服务（Batch serving）。**由Apache Airflow或Dagster 这类工作流调度器定期起评分任务,把分数写入数仓表或Redis、DynamoDB等关键值数据库.

**在线服务（Online serving）。**对于轻量模型,在普通网络服务中载载模型也能胜任.

**灰度发布（Rollouts）。**库伯内特生态中的Argo Rollouts等工具可为金丝雀发布分流量;GrowthBook、Statsig等实验平台负责A/B测试分配用户并计算统计检查.

**设计评审（Design review）。**布雷克等提出了ML测试评分ML测试分数),一套包含28个生产系统测试和监控要求的核对标准.

## 交付物品(运输它)

本课交付物为`outputs/skill-ml-design-review.md`△该技能会逐节审查一个机器学习设计文档,优先指出阻断性缺口,并借助本课程的批量与在线成本公式复核服务模式选择.

## 练习(练习)

1. 为`choose_serving`添加混合(混合)方案:已知用户走批量计算,新用户走在线推理,并比较其每日成本──
2. 调整流失数据的生成参数,直到模型不再打败规则,报告使提升量消失的最小系数变动.
3. 在检查清单中新增`budgets.max_dollars_per_1k_predictions`检查项目,并编写一个失败的测试.
4. 为支付反欺诈场景编写一个JSON设计文件,运行检查器并修复所有阻碍项.
5. 模拟流失挽留中的反闭环:移除收到挽留优惠用户标签后重新训练,测量F1的变化.

## 核心术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)模型周边的系统级成本
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)面向首个模型,标志设计与训练服务一致性的工程实践准则
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/)测量机器学习生产现成度的28项核对标准
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/)如何设计并运行 如何做出可信结论的A/B实验
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html)数据,模型和部署流水线的版本化交付实践
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)训练与服务自动化的三个成熟阶段
