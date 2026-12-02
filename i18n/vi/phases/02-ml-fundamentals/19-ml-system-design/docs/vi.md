# 机器学习系统设计: từ vấn đề định nghĩa đến trên线部署(ML System Design  Từ vấn đề đến mô hình triển khai)

> Mô hình chỉ là một phần trong toàn bộ hệ thống. Thiết kế hệ thống quyết định mô hình dự đoán những gì, ai theo hành động này, chi phí vận hành là bao nhiêu, và những gì sẽ xảy ra khi sai.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để xác định vấn đề kinh doanh là nhiệm vụ máy học, xác định mục tiêu dự đoán, sử dụng các quyết định dự đoán, và tại sao chỉ dựa vào quy tắc là không đủ
- 区分离线指标"",线指标"",业务指标与护指标(Guardrail Metric), và sẽ so sánh từng mô hình với các đường thẳng bình thường và đường thẳng khởi động
- 根据流量数据估计批量推理(Batch Inference) 和在线推理(Online Inference) 的每日成本、延迟与数据时效率(Stayness)
- Để mỗi kiểu thất bại chọn phù hợp của phát hành chiến lược (Shadow Publishing, Kinsta Publishing, A/B Testing)
- 识别反闭环(Feedback Loop) 即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档,并使用固定检查清单为其评分

## 问题(Vấn đề)

Một công ty đăng ký đề xuất cần một mô hình dự đoán bị mất tích. Một nhà khoa học dữ liệu đã đào tạo một máy phân loại nâng cấp cấp, báo cáo AUC đạt 0,91 .

Lý do không liên quan đến thuật toán: không ai quyết định kích hoạt gì sau khi nhận được số điểm dự đoán; số điểm chỉ xuất hiện hàng tuần, nhưng nhóm lưu trữ vẫn liên lạc hàng ngày với khách hàng; thẻ lấy từ một bảng xếp hạng nguyên nhân trả lời đồng thời lưu lại, dẫn đến một trong những tính năng này trực tiếp chứa câu trả lời; và chưa bao giờ có ai đưa ra mô hình này so với các quy tắc đã được sử dụng của nhóm khách hàng để so sánh với bất kỳ khách hàng nào không hoạt động trong hai tuần liên tiếp tiếp.

Mỗi lỗi trên xảy ra trước khi bắt đầu đào tạo. Chúng thuộc về lỗi thiết kế hệ thống, và tài liệu thiết kế hệ thống trên một trang là để theo dõi từng câu hỏi trước khi động tác. Bài học này dạy bạn các quyết định cần làm trong tài liệu này: bạn sẽ xây dựng một bộ công cụ, để tính toán khối lượng và chi phí dịch vụ trực tuyến, so sánh mô hình và cơ sở, và dựa trên kiểm tra và chỉ định các tài liệu thiết kế.

## 概念(The Concept)

### Từ mục tiêu kinh doanh đến nhiệm vụ học máy

 Mục tiêu kinh doanh không giống như nhiệm vụ học máy. Bằng bốn câu hỏi sau, bạn có thể chuyển mục tiêu kinh doanh thành nhiệm vụ rõ ràng:

1. 模型究竟预测什么,针对哪类实体(用户、支付订单、门店、商品)?
2. Quyết định nào sẽ được sử dụng để dự đoán kết quả này, bởi ai hoặc hệ thống nào để thực hiện quyết định này?
3. Khi nào cần có kết quả dự đoán, và trong thời điểm đó có dữ liệu nào đã có sẵn?
4. Làm sao anh có thể chứng minh quyết định này đã thay đổi?

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

Thứ hai cần phải làm việc kỹ lưỡng.  Dự đoán sẽ mất đi thời gian, dự đoán sẽ mất đi thời gian, dự đoán sẽ mất đi thời gian, dự đoán sẽ mất đi thời gian, dự đoán sẽ mất đi thời gian, dự đoán sẽ mất đi thời gian, dự đoán sẽ mất đi thời gian trong 30 ngày tới.

### 何時不該使用机器学习

Quy tắc học máy (Rules of Machine Learning) của Google nói: Đừng sợ sản phẩm trên mạng trong trường hợp không có học máy.

- Một điều khoản ngắn gọn về việc đạt được mục tiêu và hiệu quả lâu dài.
- Bạn cũng không có nhãn, cũng không có cách thực sự thực hiện được để thu thập nhãn.
- Không ai có thể hành động theo dự đoán, vì vậy dự đoán tốt hơn sẽ không mang lại bất kỳ thay đổi nào.
- Trong dữ liệu có sẵn trong thời gian dự đoán không chứa các tín hiệu hiệu hiệu quả.
- 单次失误的代价不可接受,也无法安排人工复核输出──
- Chi phí xây dựng và vận hành hệ thống cao hơn lợi ích của các quyết định tốt hơn.

Khi các quy tắc trở nên dài và yếu, giới thiệu ML 才 bắt đầu lập kế hoạch.

### Hệ thống chỉ số 3 tầng

Bạn cần phải từ ba cấp độ thêm một nhóm giới hạn để đo lường một hệ thống học máy:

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

Các chỉ số này thường xuyên mâu thuẫn với nhau: chỉ số trực tuyến đánh giá là dữ liệu lịch sử, trong khi dữ liệu quá khứ không có mô hình mới của bạn đang can thiệp; chỉ số trực tuyến phụ thuộc vào phản ứng thực sự của người dùng đối với các quyết định hệ thống; chỉ số kinh doanh thay đổi chậm, còn hỗn loạn tiếng ồn từ các động tác khác của công ty.

Để chọn các chỉ số không gian phù hợp với quyết định thực tế. Nếu nhiệm vụ chỉ liên quan đến 5% người dùng có điểm cao nhất, nên đo lường tỷ lệ chính xác 5% trước; AUC đối với tất cả các giá trị lấy trung bình, bao gồm các khoảng giá trị mà bạn sẽ không sử dụng.

### 基线(Tầm đường)

Nếu một chỉ số đơn lẻ không có ý nghĩa. Nếu một thay thế tốt nhất chỉ là 0,30, F1 đạt 0,56 thì rất tốt.

- **平凡基线（Trivial baseline）。**永远预测多数类,或者永远预测训练集平均值── 我们在模型评估一课中已经做过这个检查──
- **启发式基线（Heuristic baseline）。**Các quy tắc kinh doanh từ kinh nghiệm trong lĩnh vực, hoặc các đặc điểm đơn lẻ được đưa ra trong tập hợp đào tạo.
- **现行系统（Current system）。**Bất kỳ quá trình nào đang được thực hiện trong quá trình đưa ra quyết định này, dù chỉ là biểu mẫu điện tử trong tay của nhân viên vận hành.

提升量(Lift) được định nghĩa là mô hình điểm giảm điểm của đường cơ bản mạnh nhất.

### Dữ liệu và yêu cầu nhãn

开始训练前先 trả lời các câu hỏi sau đây:

- **标签来源。**n số liệu nào hay sự kiện nào xác định nhãn, bởi ai chịu trách nhiệm bảo trì?
- **标签延迟。**Kết quả thực sự sẽ chỉ đến sau khi phát hành dự báo lâu? Sự từ chối lừa đảo có thể xuất hiện sau vài tuần thanh toán, trong khi 30 ngày mất nhãn hiệu phải được tiết lộ trong vòng 30 ngày.
- **标签质量。**标签 bởi ai đánh dấu, tỷ lệ lỗi có thể cao hơn?
- **预测时刻的可用性。**Mỗi đặc điểm trong thời điểm dự đoán có đã tồn tại không? Nếu một đặc điểm là sau khi được viết vào hệ thống, chúng sẽ đưa các nhãn vào tập trung đào tạo.
- **各类别样本量。**Có bao nhiêu mẫu thực? Nếu chỉ có 200 mẫu thực, bạn chỉ có thể sử dụng mô hình đơn giản.
- **按时间划分。**Hãy để lại một tập bài kiểm tra thời gian gần đây nhất. Chúng ta cũng có cùng một lý do trong một lớp học thời gian.

### 延迟、 lượng tiêu thụ và ngân sách chi phí

Có ba khung số xác định tất cả các thiết kế cấu trúc dịch vụ trực tuyến:

- **延迟预算（Latency budget）。**P99 延迟 là 99 lần trong 100 lần yêu cầu có thể được hoàn thành trong thời gian này.
- **峰值吞吐量（Peak throughput）。**Ước tính dung lượng hệ thống theo lưu lượng bận rộn nhất trong 1 phút, thay vì theo giá trị trung bình toàn ngày.
- **成本预算（Cost budget）。**Sử dụng USD/天或 USD/千次预测 để thể hiện, để có thể đi ngược lại với các thiết kế khác nhau.

Little's law) kết hợp hai chỉ số trước: số lượng yêu cầu trong xử lý并发等于吞吐量乘以延迟―― trong mỗi giây 400 lần yêu cầu、 mỗi lần mất 50 ms, bất cứ lúc nào có 20 yêu cầu đang được xử lý.

###  Phân tích hàng loạt và phân tích trực tuyến

Ngoài ra, cung cấp kết quả dự đoán có hai mô hình cơ bản:

- **批量推理（Batch inference）。**定時任务对所有实体统一评分,并将结果写入数据表或键值存储; ứng dụng trực tiếp đọc số lượng dự đoán trước khi yêu cầu đến.
- **在线推理（Online inference）。**应用在请求到达时将特征发送给模型服务,并等待现场回报分数.

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

Các công cụ của bài này được tập hợp với hai mô hình khác nhau cung cấp giá trị. Chi phí hàng loạt tăng theo số lượng vật thể và số lần chạy hàng ngày, cho phép thời gian hết hạn dữ liệu càng ngắn, mỗi ngày sẽ chạy nhiều lần hơn; chi phí trực tuyến tăng theo giá trị đỉnh lưu lượng, vì bạn cũng phải trả cho một khoá trống trong thời gian Bo Valley. Nếu một nhiệm vụ hàng loạt chỉ cần chạy một giờ, thì bất kể chi phí bao nhiêu, nó không thể đáp ứng được chỉ số thời gian hết hạn không quá một giờ.

Thực tế thường sử dụng các quy trình hỗn hợp: nhiệm vụ hàng loạt đêm cho số lượng người dùng cũ đã biết, đường trực tuyến là trách nhiệm cho người dùng mới và yêu cầu các đặc điểm thực tế.

### 部署 và phát hành

新模型会分阶段触达真实用户:

1. **影子发布（Shadow）。**Mô hình mới nhận được một hình ảnh của dòng chảy thời gian thực, hệ thống chỉ ghi lại kết quả dự đoán của nó mà không thực sự sử dụng.
2. **金丝雀发布（Canary）。**Mô hình mới bắt đầu thực hiện quyết định thực tế đối với một phần nhỏ lưu lượng (thường là 1% đến 5%) và sau đó dần mở rộng tỷ lệ, một khi kích hoạt  chỉ số ngay lập tức quay lại.
3. **A/B 测试（A/B test）。**Để phân chia người dùng theo thời gian thành hai nhóm sử dụng các mô hình khác nhau, sử dụng kiểm tra thống kê để đo lường biến đổi chỉ số kinh doanh, điều này cần lưu lượng đủ lớn và thời gian quan sát đủ dài để xác định sự khác biệt.

Mỗi giai đoạn phải có khả năng hoàn thành vòng quay trong vài phút: giữ phiên bản cũ của mô hình đang được triển khai, thông qua việc cấu hình chuyển lưu lượng.[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)和 [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)Trung Quốc cũng giải thích ba mô hình này.

### 反闭环(Feedback Loops)

Khi quyết định của mô hình thay đổi dữ liệu đào tạo được sử dụng trong phiên bản tiếp theo của mô hình, đã hình thành phản kết thúc. Sculley ỹng đưa các phản kết thúc trực tiếp và ẩn thành thành một trong những nguồn chính của nợ công của hệ thống học máy:

- **干预动作掩盖了真实标签。**流失模型发发发保存优惠,优惠留留下一部分用户; next个月再看,高风险用户显得像忠诚用户,重新训练的模型会错误认为这些特征并不代表流失――
- **被拦截的动作没有后续结果。**Mô hình lừa đảo chặn một khoản thanh toán, khoản thanh toán này do đó sẽ không bao giờ tạo ra nhãn từ chối thanh toán; mô hình đào tạo lại sẽ thấy ít hơn các mô hình lừa đảo trong khu vực bị chặn.
- **曝光限制了反馈来源。**Mô hình xếp hạng chỉ hiển thị hàng hóa xếp hạng ở phía trước nhất, do đó chỉ có những hàng hóa này có thể thu thập được vào click vào.

Các giải pháp đối phó đều xoay quanh cùng một ý tưởng cốt lõi: giữ một phần dữ liệu không bị ảnh hưởng bởi mô hình. Ví dụ: để lại một phần nhỏ từ một nhóm kiểm soát tự động không chịu sự can thiệp, hoặc sử dụng một phần nhỏ của dòng chảy để đưa ra quyết định tự động, và ghi lại số lượng mô hình trên mỗi mẫu và quyết định thực tế, để đào tạo tiếp theo có thể phân biệt dữ liệu bị can thiệp và dữ liệu sạch.

### 失败模式与安全底

Mỗi bộ phận trong hệ thống sẽ bị hỏng sớm hơn. Xin hãy quyết định trong giai đoạn thiết kế để xử lý mặc định của mỗi lỗi, thay vì xảy ra tai nạn trên đường dây một quyết định tạm thời:

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

Chỉ số một phần trong cơ sở khởi động, cũng là phần lớn các hệ thống an toàn của các cố định, vì vậy hãy xây dựng nó tốt trước.

### 系统设计文档

系统设计文档在训练开始前把上述所有决策汇总到同一处. 系统设计文档在训练开始前将上述所有决策汇总到同一处. 本课的检查器将针对该文档的 JSON 版本打分.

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

## 动手实现(Construit It)

`code/main.py`Trung 代码 chỉ sử dụng Python 标准库, bao gồm ba công cụ: dịch vụ chi phí mô hình, cơ sở đối thủ, và thiết kế kiểm tra tài liệu.

### 第1 步: mô tả:

工作负载保存流量规模和各类预算,成本模型保存单价参数―― ở đây đơn价采用方便练习计算的整数值,并非真实云厂商报价――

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

### Bước 2: Số lượng thanh toán và chi phí dịch vụ trực tuyến

 Nhiệm vụ hàng loạt phải được chạy trong thời gian hết hạn tối đa cho phép, khoảng cách giữa hai lần chạy là thời gian hiệu quả lên hạn giảm thời gian của nhiệm vụ.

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

Dịch vụ trực tuyến được chuẩn bị cho số lượng bản sao đủ theo giá trị cao nhất, đồng thời đảm bảo có thể sử dụng ít nhất hai bản sao:

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving`Sẽ giữ lại thỏa mãn các chương trình có thời gian trễ và hiệu quả dữ liệu tối đa, và trả lại chi phí thấp nhất; khi không có bất kỳ chương trình nào có thể trả lại.`None`, nhắc nhở anh cần phải điều chỉnh giới hạn ngân sách.

### 第3步: đối với mô hình và cơ sở

Đối với các thiết bị so sánh cùng một mô hình đánh giá chỉ số và tất cả các tuyến chủ, và nhắm vào các tuyến chủ mạnh nhất thay vì các tuyến chủ yếu yếu nhất để tính toán số lượng tăng lên.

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

启发式基线 là một quy tắc đặc điểm đơn giản.`fit_rule`Trong dữ liệu đào tạo, cố gắng lấy giá trị của mỗi tính năng này như giá trị, giữ cho F1 là cao nhất.

### 第4 步:为设计文档评分

Mỗi mục trong danh sách kiểm tra chứa tên khóa, trọng lượng, có hay không dấu hiệu, thông tin gợi ý và hàm kiểm tra.

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit` Sử dụng mô hình chi phí trước đây: nó đọc từ tài liệu các tham số tải trọng công việc,并 tính toán chi phí và ràng buộc của mô hình dịch vụ được chọn. Nếu mô hình được chọn vượt quá hiệu quả thời gian dữ liệu, chậm trễ hoặc ngân sách chi phí hàng ngày, kiểm tra sẽ thất bại. Ví dụ: tài liệu đã chọn "chất" nhưng yêu cầu tính mới trong ba phút, sẽ bị chặn. Vì mô hình chi phí chưa hỗ trợ mô hình hỗn hợp, chọn "lưỡng" sẽ thất bại, cho đến khi bạn bổ sung vào chương trình này trong thực hành 1.

`review_design_doc`Để tăng trọng lượng của các bài toán và phân chia thành tổng trọng lượng. Chỉ khi điểm đạt 0,85 và không có bất kỳ sự thất bại nào, kết luận đánh giá sẽ chỉ đưa ra "sẵn sàng để xem xét".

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

F1 của đa số các loại đường cơ sở được phân chia thành 0, bởi vì nó không dự đoán được biến mất; đối thủ cạnh tranh thực sự là các quy tắc phù hợp. mô hình thắng 0.064, chỉ chứng minh nó đáng để được lên đường. Nếu thay đổi các đặc điểm yếu hơn của tín hiệu, quy tắc hoàn toàn có thể chống siêu mô hình, đến lúc đó các quy tắc trực tiếp lên đường mới là thiết kế hệ thống hợp lý hơn.

设计文档评审部分会分别打印一个包含六个阻断项的薄弱文档,以及一个分 1.00的完整文档――传入文件路径即可审查您自己的设计文档:

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用( Sử dụng nó)

Mỗi phần trong hộp công cụ này đều phù hợp với các công cụ thực sự được sử dụng trong sản xuất của nhóm kỹ thuật.

**基线（Baselines）。**Sikit-learn 以估计器 (Stimator) cung cấp hình thức cơ sở bình thường, do đó có thể trực tiếp được nhúng vào mô hình chính thức trong cùng một dòng dòng chảy:

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent`Đối với`majority_baseline`, và `stratified`Đối với`base_rate_baseline`✿nếu học ít không cung cấp cơ sở khởi động, vì các quy tắc khởi động đến từ lĩnh vực kinh doanh cụ thể của bạn✿

**批量服务（Batch serving）。**Do Apache Airflow hoặc Dagster, bộ điều chỉnh lưu lượng dữ liệu thường xuyên đưa các nhiệm vụ đánh giá, ghi số vào các thư mục lưu trữ hoặc Redis、DynamoDB và các cơ sở dữ liệu giá trị chính.

**在线服务（Online serving）。**KServe、BentoML、NVIDIA Triton 和 TorchServe 等模型服务框架把模型封装成 HTTP 或gRPC 接口; đối với mô hình nhẹ, trong普通 Web 服务中载模型也能胜任。

**灰度发布（Rollouts）。**Các công cụ như Argo Rollouts trong Kubernetes 生态 có thể được phát hành cho các trang web như GrowthBook,Statsig, etc.

**设计评审（Design review）。**Breck 等人 đề xuất ML 测试评分(ML Test Score), một bộ bao gồm 28 tiêu chuẩn hạt nhân về các yêu cầu kiểm tra và kiểm tra hệ thống sản xuất.

## 交付物(Ship It)

本课交付物为 `outputs/skill-ml-design-review.md` Hội đồng kỹ năng này từng giai đoạn xem xét một tài liệu thiết kế máy học, ưu tiên xác định các lỗ hổng ngăn chặn, và lấy lấy lấy số lượng và chi phí trực tuyến của khóa học này.

## 练习(Các bài tập)

1. Vì vậy`choose_serving`添加混合(Hybrid)方案: đã biết người dùng chạy lượng lượng tính, người dùng mới chạy trên mạng,并 so sánh chi phí hàng ngày của nó。
2. 调整流失数据的生成参数, cho đến khi mô hình không còn đánh bại quy tắc, báo cáo làm cho số lượng tối thiểu biến mất của tăng lên thay đổi.
3. Trong kiểm tra danh sách`budgets.max_dollars_per_1k_predictions`检查项,并编写 một bài kiểm tra thất bại trong thiếu dự án.
4. Để trả tiền cho các trường hợp chống gian lận, viết một tài liệu thiết kế JSON, chạy bộ kiểm tra và sửa chữa tất cả các chặn.
5. 模拟流失挽留中的反闭环:移除收到挽留优惠用户标签 sau khi tái tập luyện, đo lường biến đổi của F1

## 核心术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): phản kết thúc vòng, đặc tính纠 và hệ thống cấp chi phí xung quanh mô hình
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): Façãu đầu tiên mô hình  chỉ số thiết kế và đào tạo- dịch vụ phù hợp
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/): đo lường máy học sản xuất sẵn sàng 28 tiêu chuẩn hạt nhân
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/): làm thế nào để thiết kế và vận hành được kết luận đáng tin cậy của A / B  thí nghiệm
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html): dữ liệu, mô hình và triển khai dòng nước phiên bản giao hàng thực hành
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning): ba giai đoạn trưởng thành của việc đào tạo và tự động hóa dịch vụ
