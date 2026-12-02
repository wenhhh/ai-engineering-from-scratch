# 困惑度与校准(Khung ồn và chuẩn)

> Mô hình nếu cho hàng ngàn câu trả lời đều tuyên bố có 90% 把握, nhưng chỉ trả lời cho sáu trăm, thì không có chuẩn bị tốt.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70、71 课
**Time:** ~90 分钟

## Học tập mục tiêu (Special learning objectives)

- 根据模型适配器提供的词元负对数概率,计算留出语料的词元级困惑度──
- 根据分箱预测概率,计算分类器或选择题评估的期望校准误差(ECE) 👇
- 计算 Brier 分数 ((quả tỷ lệ trung bình của giá trị chỉ dẫn chính xác), giải thích nó có thể khắc phục được sự thiếu hụt của ECE.
-  xây dựng hình ảnh đáng tin cậy dữ liệu cần thiết để hình ảnh độ tin tưởng và độ chính xác
- Các nhà điều hành sẽ được kết nối với khung đánh giá, cho phép các nhà điều hành có thể thêm vào các báo cáo mô hình.`perplexity``ece`和 `brier`Số giá trị

```figure
cd-reliability-diagram
```

## 困惑度说明什么 (Điều gì sự bối rối nói với bạn)

困惑度 (困惑度) là chỉ số trung bình âm đối với số lượng giống nhau,越低越好──困惑度为一, cho thấy mô hình cho mỗi từ thực sự phân phối xác suất ──困惑度等于表表大小, cho thấy mô hình均预测,什么也没学会── thực tế giá trị giữa hai:较强的2026年基础模型在WikiText-103 上约为八至十二,较差模型在同一文本上为五十以上──

框架不自行计算对数概率, được cung cấp bởi mô hình适配器. 框架只聚合:接收逐词对数概率列表和逐序词对数概率列表,返回语料困惑度.

```python
def perplexity(neg_log_probs, token_counts):
    total_nll = sum(neg_log_probs)
    total_tokens = sum(token_counts)
    return math.exp(total_nll / total_tokens)
```

实现处理零词元边界,并断言负对数概率非负.`log p`Không`-log p`, sẽ tạo ra sự bối rối nhỏ hơn, đó là không thể.

## ECE 衡量什么(Những biện pháp ECE nào)

期望校准差 (ECE) 预期校准错误 (ECE) 预测将预测放入固定数量盒,再测量各盒的信任与准确率的平均差,按盒大小加权;;

```mermaid
flowchart TD
    A[N 个预测，置信度 p，正确性 y] --> B[按 p 分入 M 个箱]
    B --> C[逐箱计算平均置信度与平均准确率]
    C --> D[gap = abs avg conf - avg acc]
    D --> E[按箱大小 / N 加权]
    E --> F[ECE = 加权差距之和]
```

标准形式在 `[0, 1]`上使用十等宽盒──实现支持任意正整数盒数,暴露 `bins`参数,让运行器可在发表惯例 () với so sánh惯例 ()

ECE nhận được số hộp và lượng mẫu ảnh hưởng. 10 hộp, 100 báo trước, không thể phân biệt 0.02 ECE với tiếng ồn随机.

## Brier 分数比 ECE 多做什么(Brier điểm gì mà ECE không làm)

ECE chỉ quan tâm đến khoảng cách trung bình bên trong mỗi hộp. Nó theo hộp lấy khoảng cách tuyệt đối, do đó sự phân biệt giữa các hộp khác nhau sẽ không chống đối nhau; nhưng bên trong cùng một hộp có thể chống lại nếu trong cùng một hộp có một số dự đoán quá tự tin và một số dự đoán khác thiếu tự tin, giá trị trung bình của hộp có thể phù hợp, khiến hộp này gần như không đóng góp cho ECE, nhưng xác định địa phương của mỗi dự đoán trong hộp thực sự rất khác nhau.

Kết quả của Brier là 2`mean((p_i - y_i)^2)`, có thể phân chia thành độ tin cậy, độ phân giải và không chắc chắn.

```python
def brier(p, y):
    return float(np.mean((p - y) ** 2))
```

## 可靠性图数据 (kỹ thuật dữ liệu biểu đồ độ tin cậy)

Kỹ thuật có tính độ tin cậy (可靠性图) (Trustedness diagram) vẽ các hộp dự đoán độ tin cậy và tỷ lệ xác thực kinh nghiệm, đối với góc đường biểu hiện hoàn hảo校准.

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

## 置信度来源 (tầm nhìn)

框架不假设信度来自软max, chấp nhận mỗi dự đoán của tùy ý `[0, 1]`Số giá trị.`softmax over option log-likelihoods` tự nhiên của tự nhiên văn bản là mô hình tự báo cáo tỷ lệ, hoặc trung bình đối với số giống như chỉ số.

## 边界情况 (thực tế)

- Tất cả dự đoán sai lầm:ECE 为平均置信度,Brier高;困惑度 vẫn phụ thuộc vào mô hình xem xét văn bản như thế nào.
- Tất cả dự đoán chính xác và cao độ tin tưởng: ECE  gần zero,Brier  gần zero.
- 完全不确定预测器 p=0.5: tất cả các dự đoán đều rơi vào cùng một hộp, do đó ECE là `|0.5 - accuracy|`;Brier 精确 bằng 0,25, vì bất cứ điều gì `y`là 0 và là 1,`(0.5 - y)^2 = 0.25`
- 空输入:ECE、Brier 和可靠性返回 `0.0`(或全零数组),零词元困惑度返回 `NaN`❖ Những đường này đều không phát báo, vận hành viên kiểm tra giá trị và quyết định báo cáo hay nhảy.

测试 cố định những tình huống này. mô hình thực sự trên thực tế không gặp chúng, nhưng có vấn đề về các bộ điều chỉnh hoặc các mẫu nhỏ, các nhà vận hành không nên sụp đổ.

## 分派(Dịch vụ)

校准 không phải là chỉ số nhiệm vụ theo F1, mà là báo cáo theo mô hình.`(confidence, correct)`Đối với, một lần tính toán ECE、Brier 和可靠性数据──困惑度在留出文本语料上计算,与任务评分分离──

接口为:

```python
report = CalibrationReport.from_predictions(confidences, correct)
report.ece          # float
report.brier        # float
report.reliability  # tuple of three numpy arrays
report.populated_bins  # int
```

`PerplexityResult.from_token_nll(neg_log_probs, token_counts)`Trả lại sự bối rối và mỗi từ trung bình đối với số giống như vậy.

## 本课不做什么(Điều bài học này không làm)

Không sử dụng mô hình, không thực hiện softmax, không từ输出词元估算置信度 (nói là 适配器负责), cũng không làm nhiệt độ缩缩或 Platt 缩放; những điều này sau sửa đổi thuộc về một lớp khác.

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义 `perplexity``expected_calibration_error``brier_score``reliability_diagram`, và`CalibrationReport`- `PerplexityResult`Các mô hình có thể được sử dụng để tạo ra một mô hình có thể được sử dụng để tạo ra một mô hình có thể được sử dụng để tạo ra một mô hình có thể được sử dụng để tạo ra mô hình có thể được sử dụng để tạo ra mô hình có thể được sử dụng cho các mô hình có thể được sử dụng để tạo ra mô hình có thể được sử dụng cho các mô hình có thể được sử dụng để tạo ra mô hình có thể được sử dụng cho các mô hình có thể được sử dụng để tạo ra mô hình có thể được sử dụng cho các mô hình có thể được sử dụng để tạo ra mô hình có thể được sử dụng cho các mô hình có thể được sử dụng.`code/tests/test_calibration.py`固定各边界及合成预测器参考值──

Từ trên xuống đọc `main.py`◊ Dòng hàm từ mô hình đến khối lượng đến báo cáo, mỗi hàm có mô tả về toán học và hiệp ước ◊

## 进一步探索(Điều hơn nữa)

校准 là một mô hình được đánh giá được đánh giá được bỏ qua nhất. Hầu hết các bảng xếp hạng chỉ báo một tỷ lệ độ chính xác kết thúc.
