# 生产环境模型监控:数据漂移与概念漂移(Monitoring Models in Production  Data Drift và Concept Drift)

> Khi mô hình đã được triển khai không hiệu quả, nó thường không đưa ra bất kỳ thông báo nào. Khi thế giới thực dần dần rời khỏi dữ liệu đào tạo, nó vẫn thường quay lại số điểm, chỉ cần giám sát hoàn hảo để phát hiện ra sự thất bại này.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong bốn cấp độ chọn các tín hiệu giám sát: hệ thống sức khỏe, nhập các đặc điểm, mô hình dự đoán và kết quả kinh doanh
- 根据联合分布中发生变化的因子,区分协变量漂移 (tương tự như: 变量漂移)
- Từ zero thực hiện chỉ số ổn định nhóm (PSI) 双样本 Kolmogorov-Smirnov 统计量以及卡方检查
- So với cửa sổ tham chiếu cố định và cửa sổ hiện tại trượt,并 giải thích kích thước cửa sổ làm thế nào để cân nhắc tiếng ồn và chậm phản ứng
-  thiết kế một bộ kết hợp hiệu ứng lượng, kiểm tra nhiều lần chính xác và tiếp tục tác động quy tắc báo cáo chiến lược, ngăn chặn báo cáo sai
- 判断 loại di chuyển cần được đào tạo lại  loại nào cần được thu thập nhãn mới  loại nào không cần được vận hành ngay lập tức

## 问题(Vấn đề)

Một mô hình thanh toán được kiểm soát bằng 95% chính xác trên mạng. Hai tháng sau, một chiến dịch tiếp thị mang lại giá khách hàng cao hơn App người dùng mới; bốn tháng sau, các phân tử gian lận thay đổi cách thức kinh doanh, giao dịch an toàn ban đầu bắt đầu trở thành từ chối (Chargeback)

Trong thời gian này, dịch vụ mô hình trả về HTTP 200 mỗi lần yêu cầu, yêu cầu chậm bình thường, trong lịch sử cũng không có bất kỳ lỗi nào.

Ứng dụng giám sát chỉ kiểm tra dịch vụ không có phản ứng; mô hình giám sát kiểm tra trả lời liệu dữ liệu nhập vẫn chính xác hay không như dữ liệu trong thời gian đào tạo. Bài học này sẽ được thực hiện từ 0 xây dựng để hoàn thành công việc thứ hai.

## 概念(The Concept)

###  giám sát gì

Việc giám sát nên bao gồm bốn cấp độ.

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

输入监控 là trung tâm của bài học này, vì nó có thể hoạt động trước khi các nhãn thực sự đến nhưng nó cũng có một giới hạn: một số thay đổi sẽ không thay đổi phân bố các đặc điểm nhập.

### 三种漂移 ((Thứ loại Drift)

输入 `x`Với nhãn`y`Sự phân bố chung có thể được viết thành hai dạng phân bố giá bình đẳng:

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

Mỗi biến động của các yếu tố khác nhau:

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

Gama 等人把 `P(y | x)`Sự thay đổi được gọi là  thực tế khái niệm漂移, và chỉ thay đổi `P(x)`Không thay đổi`P(y | x)`Sự thay đổi được gọi là 虚拟漂移── tổng quan của họ cũng theo thời gian hình dạng sẽ漂移 chia thành突发型、渐增型、缓变型以及周期重现型──

协变量漂移 không nhất thiết là sẽ làm tổn hại cho mô hình biểu hiện.`P(y | x)`, đối với các thông tin nhập mới nó vẫn có thể phán đoán đúng; nhưng nếu lưu lượng tràn vào khu vực đào tạo dữ liệu hiếm hoặc vùng biên giới quyết định gần, tỷ lệ chính xác vẫn có thể giảm.

### 延迟标签

Kết quả thực thường được đưa ra trong dự báo rất lâu sau khi được nhận lại, thời gian trễ cụ thể phụ thuộc vào tình huống kinh doanh:

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

Trong giai đoạn trống này trước khi thẻ đến, bạn chỉ có nhập và dự đoán, không có kết quả thực. Xin hãy kiểm tra đầu vào và dự đoán, ví dụ như dòng chảy của thẻ, liên kết lại, không chỉ trong các mô hình đã nhận được thẻ.

### 参考窗口与当前窗口

Mỗi lần kiểm tra di chuyển đều đối với hai mẫu:

- **参考窗口（Reference window）。**Thông thường là dữ liệu đào tạo, hoặc một giai đoạn sản xuất ổn định của thử nghiệm nhân tạo.
- **当前窗口（Current window）。**Một sự kiện gần đây, ví dụ gần đây`N`条 sự kiện hoặc gần đây `T`Thông tin của thời gian.

滑窗 mỗi lần di chuyển về phía trước nhỏ hơn bước dài của cửa sổ, do đó cửa sổ lân cận sẽ có chồng lên; 滚窗 (rulling window) (trong cửa sổ) mỗi lần trực tiếp đi phía trước trong suốt cửa sổ dài.  cửa sổ lớn là một cân bằng: cửa sổ quá nhỏ phản ứng nhanh, nhưng dễ dàng để xem bất cứ tiếng ồn nào như là漂移.

周期性(季度性) sẽ đâm vào cửa sổ thực tế chia分── nhiều sản phẩm của dòng chảy周一与周六流量自然不同── vì vậy hãy để cửa sổ tham chiếu bao gồm toàn bộ chu kỳ, hoặc để đặt cửa sổ hiện tại với cùng một thời điểm của chu kỳ trên đối với──

### 群体稳定性指标 (PMI)

PSI  Source Confidence in rating field. Trước tiên phân chia mẫu tham khảo thành một số hộp.

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

Nếu một phân khúc chiếm 0, đối với số sẽ có xu hướng lớn vô tận, do đó cần cắt mỗi phần thành một giá trị chính cực nhỏ (ví dụ như 0.0001) ・PSI có đối xứng, nó đúng như là từ phân bố hiện tại đến phân bố tham khảo KL 散度 cộng với từ phân bố tham khảo đến phân bố hiện tại KL 散度。

Trong thực tế kỹ thuật thường theo khu vực kinh nghiệm cố định giải thích PSI: dưới 0,1  nhìn là ổn định, 0,1 đến 0,25  nhìn là chuyển hướng trung bình, cao hơn 0,25  nhìn là chuyển hướng đáng kể. Nhưng xin hãy xem những khu vực này như là kinh nghiệm nhất định, thay vì kiểm tra giả định nghiêm ngặt.

### Kolmogorov-Smirnov 统计量

双样本 KS 统计量 `D`là khoảng cách thẳng đứng lớn nhất giữa hai kinh nghiệm tích lũy phân phối hàm (ECDF):

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

Hai mẫu hoàn toàn giống nhau.`D`Vì 0, hoàn toàn không chồng chéo`D`Vì 1, nó không cần phải dự đoán trước.`n * m / (n + m)`Đối phó với Kolmogorov phân bố số liệu.

Khi lượng mẫu rất lớn, thậm chí là sự chuyển động nhỏ đến không có ý nghĩa kinh doanh, giá trị cũng sẽ giảm gần 0 Nếu mỗi cửa sổ có một triệu sự kiện, chỉ có 0.02 chuyển động tiêu chuẩn khác nhau sẽ được đánh giá là đáng kể.`D`本身当作效应量(Effect Size), chỉ khi D 和 p 值双双越值时才触发告警──

### 针对类特征的卡方检查

Đối với các đặc điểm của loại thanh toán này, xây dựng một张两行 (trường dẫn, cửa sổ hiện tại)  Mỗi loại chiếm một hàng danh sách liên kết.

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

 Đối với `k`个类别,该检验有 `k - 1`个自由度── Nếu một loại chỉ xuất hiện trong cửa sổ hiện tại, nó sẽ đóng góp rất nhiều tính cách, do đó cho phép kiểm tra nhạy cảm nắm bắt sự xuất hiện của một loại mới── Cramer's V là lượng tác dụng đối với: trên bảng kết nối chỉ hai dãy, nó bằng với`chi2 / grand_total`của căn vuông.

### 告警值与误报控制

Khi bất cứ điều gì thay đổi không xảy ra, mỗi kiểm tra thống kê vẫn tồn tại.`alpha`概率 của tỷ lệ báo cáo sai lầm. Hệ thống giám sát thường chạy cùng một lúc vài chục kiểm tra: nếu mỗi giờ`alpha = 0.05`检查 50 个特征,即便系统风平浪静, mỗi ngày cũng sẽ có khoảng 60 lần báo cáo sai lầm  không mất nhiều thời gian, nhân viên nhân viên sẽ hoàn toàn không bị báo cáo.

Dưới đây là 4 quy tắc có thể giúp cảnh sát có giá trị thực sự:

1. **做多重检验校正。**Bonferroni 校正把总显著性水平 `alpha`均分给每项检查.`alpha`Vì vậy, chỉ số kiểm tra  giá trị là 0.005──
2. **要求满足效应量门槛。**Chỉ là PSI`D`Hoặc là Cramér's V cũng như quá giá trị khi chỉ báo cảnh sát.
3. **要求持续性。**连续 `k`个窗口都出现漂移才发告警 演示采用 `k = 2`(■)
4. **把预警和告警分开。**轻微异常发给监控看板 (警告), thực sự cần can thiệp báo cảnh sát mới thông báo đến người)

 trình bày trình tự trực tiếp cho thấy tác dụng của quy tắc thứ 2: một trong những cửa sổ bình thường có p √ giá trị thấp hơn 0.0009 (( thấp hơn đơn vị √`alpha`), nhưng Cramér của nó V không đủ 0.1, vì chiến lược chỉ ghi lại một báo trước, không phát hành cảnh báo.

### 重训练触发条件

工程中常见的重训触发器 có ba loại:

- **定时触发（Schedule）。**Mỗi tuần hoặc mỗi tháng một lần nữa. Thực hiện đơn giản, nhưng sẽ chạy trong dữ liệu không thay đổi, và trong dữ liệu thay đổi, và như vậy.
- **漂移触发（Drift）。**Khi các tính năng quan trọng trên nhập漂移 kéo dài vượt quá giá trị
- **性能触发（Performance）。**Khi kết quả chỉ số giảm điểm giảm dung lượng khi bắt đầu tập luyện lại.

Động thái thực sự cần phải thực hiện, phụ thuộc vào sự di chuyển nào xảy ra:

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

Sau khi hoàn thành bài tập mới, vui lòng kiểm tra mô hình mới trên dữ liệu có nhãn gần đây, phát hành từng bước theo các giai đoạn của hệ thống thiết kế và các màn hình tham chiếu, sau đó đặt lại cửa sổ tham chiếu cho dữ liệu mới của bài tập.

```figure
mlprod-drift-psi
```

## 动手实现(Construit It)

`code/main.py`中的代码 chỉ sử dụng Python 标准库──

### 第 1 步:分位数分箱 và PSI

分箱边界 lấy tham khảo mẫu số 10 , dùng `bisect_right`Tìm kiếm mỗi số giá trị rơi vào hộp.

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

### 第2 步:KS 统计量与p 值

Đồng thời quét hai mẫu đã được sắp xếp: mỗi lần gặp một giá trị khác nhau, trước tiên vượt qua tất cả các trọng số trong hai mẫu, sau đó so sánh lại sự khác biệt giữa hai hàm phân phối tích.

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

P  giá trị sử dụng Kolmogorov phân bố số lượng cấp`2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`, trong số đó `lambda = sqrt(n * m / (n + m)) * D`

### 第3 步: Kế hoạch kiểm tra

`chi2_sf`Thông qua chính thức hóa trên không hoàn toàn马函数 tính toán卡方生存函数:小自变量用级数展开,大自变量用连分式展开──`chi_square_test`构建两行列联表、计算卡方统计量,并返回 p 值与Cramér's V──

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

### 第4 步: cửa sổ sơn và máy giám sát di chuyển

`SlidingWindow`用 `deque`维护 gần đây `size`条事件;`DriftMonitor`预算好参考分箱边界与类计数,其`check`Phương pháp để trả lại PSI cho mỗi tính năng số`D`Với KS p  值,并 cho mỗi loại đặc điểm trả lại kết quả kiểm tra trên bài kiểm tra.

### 第5 步: Chiến lược cảnh sát

Chiến lược báo cáo xác định từng tập hợp chỉ số thành cấp độ trạng thái, và nhắm vào số cửa sổ của mỗi liên tục thống kê tín hiệu đang ở trạng thái di chuyển:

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

`update`Trong cửa sổ liên tục số lượng biểu tượng quay lại`ALERT`, và quay lại cửa sổ bình thường lần đầu tiên sau khi báo cảnh sát kích hoạt .`resolved`

### Bước 6: Nhập vào dòng dữ liệu di chuyển

合成数据流包含9000 条支付事件, mỗi条记录带有 `amount``channel`Và lừa đảo.`label`,共分为四段:

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

Mô hình là phù hợp với các sự kiện trước 2000 条 `amount`值规则── cửa sổ dung lượng là 500 条事件、步长 là 250 条,标签延迟 500 条事件才到达──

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

按三段来解读 bài phát:

- **协变量漂移。**漂移从第3000条开始,`amount`告警在 3500 时触发; vì các quy tắc nhãn không thay đổi, tỷ lệ xác thực vẫn ổn định trong khoảng 0.89 đến 0.95 
- **恢复正常。**第 5000 条起输入分布恢复正常, hai báo cáo cảnh sát đều tự động解除在 5500 时.
- **概念漂移。**Điều 6500 条 bắt đầu xảy ra khái niệm漂移, vì tính năng nhập tự không thay đổi, tất cả các điều tra nhập đều giữ yên tĩnh; tỷ lệ chính xác giảm từ 0,946  giảm xuống 0,76 0.79。 tỷ lệ chính xác báo cảnh sát tại 7500 时触发, sự thay đổi xảy ra muộn hơn 1000 条 sự kiện, trong đó 500 条 chính xác là các dấu hiệu chậm trễ gây ra.

## 实际应用( Sử dụng nó)

**scipy。** `scipy.stats`实现了上述两项检查,且统计量与我们的手写代码一致――运行本课不需要安装的习题――

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

Chúng tôi sẽ làm theo cách nào đó.`ks_statistic`和 `chi_square_test`Với scipy 1.18.1 đã thực hiện kiểm tra từng phần: KS 统计量,卡方统计量和卡方 p 值均在浮点精度内完全合适; trên 200组随机样本, KS p 值与 scipy 差异最大占其值的18%,最大差异出现在极小的 p 值区域――

Sự khác biệt này xuất phát từ cách tính khác nhau: mã của chúng tôi sử dụng phân bố Kolmogorov gần; và khi hai mẫu không vượt quá 10.000 yếu tố,`ks_2samp`默认采用精确计算法, mô hình dần gần cũng sẽ sử dụng toàn bộ mẫu lượng hợp tác được thực hiện sau khi lấy được phân bố mẫu giới hạn.`chi2_contingency`默认会应用 Yates 连续性校正, do đó số lượng thống kê cũng sẽ có chút khác nhau.

**开源监控库。**Nhiều công cụ nguồn mở kết hợp các kiểm tra thống kê này với báo cáo và bảng xếp hạng:

- **Evidently**按列自动挑选漂移检测方法: Khi tập hợp tham khảo không vượt quá 1000 行, số lượng các chuỗi sử dụng KS 检测、类列 sử dụng bài kiểm tra; trên tập hợp dữ liệu lớn hơn thì mặc định sử dụng Wasserstein 距离与值 0.1 của Jensen-Shannon 散度, đồng thời cũng hỗ trợ sử dụng PSI ].
- **NannyML**能在标签到前预估模型表现――它的基于信任的性能估算(CBPE) phụ thuộc vào quá trình xác định tốt của dự đoán xác suất;NannyML 文档明确指出 CBPE 适用于协变量偏移,但无法应对概念漂移
- **TensorFlow Data Validation**Được sử dụng để so sánh các đoạn dữ liệu liên tục: loại đặc điểm sử dụng khoảng cách không tận, số lượng đặc điểm sử dụng gần như Jensen-Shannon 散度; nó cũng hỗ trợ so sánh dữ liệu đào tạo với dữ liệu dịch vụ trực tuyến, đây chính là chủ đề của bài tiếp theo.

Việc thực hiện từ không của bài học này cho thấy những công cụ này thực sự là gì, và các công cụ trưởng thành dựa trên đó đã bổ sung vào các phương pháp lưu trữ, điều chỉnh thời gian, hình ảnh hóa bảng và nhiều phương pháp kiểm tra hơn.

Đối với các ứng dụng mô hình ngôn ngữ, cơ sở hạ tầng giai đoạn[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md)讲解链路追踪和评估工具, nhưng bài học này về quan sát phân phối nhập khẩu và xuất khẩu cũng áp dụng như vậy.

## 交付物(Ship It)

本课交付物为 `outputs/skill-drift-monitoring.md` Kỹ năng này có thể được sử dụng cho hệ thống giám sát quy hoạch mô hình mới, cũng có thể được phân loại từng bước trong quá trình di chuyển để nhận biết:

## 练习(Các bài tập)

1. Các cửa sổ sẽ được thay đổi thành 200 và 2000 条事件重跑数据流, ghi lại số lần báo cáo sai trước 3000 条, cũng như báo cáo báo cáo sự chậm trễ.
2. 设置 `n_tests=1``patience=1`Với`min_cramers_v=0`Theo thống kê từ 5000 đến 6500 trong khoảng thời gian bình thường này đã có nhiều cảnh sát báo cáo.
3. Một mức trung bình tăng lên trên 100 sự kiện tăng lên 0,01 của các đặc điểm tăng trưởng, xem PSI và KS 哪个信号更早报警──
4. Trong cùng một hộp số 10 thực hiện khoảng cách Jensen-Shannon, và trên mỗi cửa sổ so với PSI.
5. Một thiết bị giám sát mới nhắm vào mô hình dự đoán chính xác, và giải thích tại sao nó vẫn giữ yên tĩnh trong quá trình concept drift.

## 核心术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation): thực漂移与虚拟漂移、漂移形态及适应方法综述
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953): Data集偏移检测的双样本检验实证研究
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785): khái niệm漂移的检测、理解与自适应方法综述
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/)PSI  Chất lượng thống kê của sự thay đổi theo số lượng mẫu và số lượng hộp
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html): 2 mẫu KS 检验的精确法与渐近 p 值计算说明
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift): quy tắc tự động chọn phương pháp kiểm tra cố định theo loại hàng và quy mô dữ liệu
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html):CBPE 算法原理 và các giả định thích hợp
