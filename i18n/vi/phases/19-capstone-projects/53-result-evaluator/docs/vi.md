# 结果评估器(Tân trọng kết quả)

> 运行器产出数值. 评估器 (Evaluator) chịu trách nhiệm đánh giá những số giá trị này đại diện cho cải tiến, trở lại hoặc tiếng ồn.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 方向 A 第 20–29 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 根据指标的优化方向和固定值, so sánh ứng cử viên运行与基线 (基线) 
- Từ zero thực hiện đối với các chỉ số giống theo từng chuẩn t 检测(Testi t cặp),并解读得到的p 值──
- Để phân loại chỉ số số số, hãy cho phép báo cáo dưới đây được sử dụng cùng với chỉ số tuyến tính.
- Đối với mỗi giả định xuất phát định, cho trình lập trình gia nhập vào hàng hàng của 50  lớp.
- 保持每一步都是纯函数, đảm bảo cùng một输入始终产生相同的判定──

## Tại sao sử dụng配对检测 ( Tại sao một thử nghiệm cặp)

运行器输出的单数值不能说明变化是否真实──同一配置换一个随机种子,就会得到不同的困惑度 (惑)──这种变化可能只是噪音──正确的比较应配对:使用相同种子和相同数据,分别运行一次候选配置和基线配置──每个种子贡献一个差值──这些差值的平均值就是效应,其标准误 (Standard Error)就是噪音底限──

本课从零实现检测,不使用 `scipy.stats` Tất cả các toán học tính đủ ngắn gọn, một màn hình được đọc xong

```text
diffs    = [a_i - b_i for i in seeds]
mean     = sum(diffs) / n
variance = sum((d - mean) ** 2 for d in diffs) / (n - 1)
t_stat   = mean / sqrt(variance / n)
df       = n - 1
p_value  = two_sided_p(t_stat, df)
```

双侧 p 值使用正则化不完全贝塔函数(Regularised Incomplete Beta Function)计算──本课提供一个使用 Lentz 连分数(Continued Fraction) 的小型实现,全部只需要60 行标准库数学代码──

## 考虑优化方向的改进量(Tầm nhìn nhận thức được cải thiện)

Một số chỉ số cao hơn hơn, ví dụ như tỷ lệ chính xác và lượng thụ thụ; một số khác thấp hơn, ví dụ như mất mát, bối rối và thời gian thực tế.`direction`字段。

```text
if direction == "higher_is_better":
    improvement = (candidate - baseline) / abs(baseline)
elif direction == "lower_is_better":
    improvement = (baseline - candidate) / abs(baseline)
```

改进量带有正负号―― đối với các chỉ số tốt hơn, cải tiến tiêu cực có nghĩa là việc phân bổ ứng cử viên khác hơn―― xác định quy trình đồng thời xem xét các chỉ số và chiều rộng――

固定值`improvement_threshold=0.02`,即百分之二) quyết định sự thay đổi có lớn đến đủ để đưa ra kết luận không.

```figure
cg-paired-verdict
```

## 架构(Kiến trúc)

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

评估器执行三项独立计算, và判定流程中汇总结果── mỗi项计算都是不共享状态的纯函数──纯函数──

## Đối với số归一化 (định hành log)

 Sự bối rối theo biến đổi chỉ số                                                                                                                                                                                                                                                          

本课对 `scale`字段为 `"log"`Các chỉ số trước tiên lấy đối số tự nhiên, tái tính toán cải tiến số lượng.`log(32) = 3.466`Đối với`log(28) = 3.332`, tương đối cải tiến cho`(3.466 - 3.332) / 3.466 = 0.039`, vượt quá phần trăm 2 của giá trị.

```text
if scale == "log":
    a = log(candidate)
    b = log(baseline)
else:
    a = candidate
    b = baseline
```

`scale="linear"`(默认值) của chỉ số nhảy qua bước này thay đổi.

## 按随机种子配对检验 (Phần thử hạt giống)

Chương 52  Các nhà vận chuyển trong mỗi lần vận hành sẽ đưa ra một dữ liệu chỉ số cuối cùng.`ExperimentResult`记录列表交给评估器──

评估器按种子配对`result.metrics["seed"]`),并遍历指定标标. Nếu hai giống trong danh sách không phù hợp, máy đánh giá sẽ bị loại bỏ.`PairingError`,编排器应重新运行实验──

## 判定记录结构 (Tình hình của bản án)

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

判定流程 là một bảng quyết định nhỏ:

```text
1. 如果任一候选结果满足 terminal != "ok"：verdict = "failed"
2. 否则，如果 |improvement| < improvement_threshold：verdict = "noise"
3. 否则，如果 p_value 为 None 或 p_value > significance：verdict = "noise"
4. 否则，如果 improvement > 0：verdict = "improved"
5. 否则：verdict = "regressed"
```

判定理由 là một câu nói có thể đọc được của con người, trình lập trình có thể kết nối nó với giả định ID 写入日志。

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义了 `MetricSpec``Verdict``Evaluator`、t 统计量和不完全贝塔函数辅助工具,以及一个确定性演示──t 检查完全使用标准库数学功能实现;numpy chỉ dùng để đọc danh sách chỉ số并计算平均值和方差──

`code/tests/test_evaluator.py`覆盖改进路径、退步路径、噪音路径(改进量过小) 噪音路径(n 过小) 失败终态路径、对数归化路径、与已知参考值对照的 t 检查,以及对对错的配对──

## Trong quá trình này, vị trí của bạn là ở đâu.

Chương 50 课生成假设队列,第 51 课过掉文献已有定论的假设,第 52 课跨多种种分别运行候选配置和基线配置. 第 53 课读这些运行结果并写出判断.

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

Bài này không chứa bộ sắp xếp; 4 bài này xác định các loại dữ liệu (data class) đã đủ để tập hợp chúng, không cần các mã tiếp nối khác.
