# 经典指标(Classical Metrics)

> BLEU、ROUGE-L、F1、 hoàn toàn phù hợp、 tỷ lệ xác thực。 5 chỉ số này vẫn chiếm phần lớn các giá trị số được đánh giá trong LLM đã được xuất bản.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70 课
**Time:** ~90 分钟

## Học tập mục tiêu (Special learning objectives)

- Theo quy tắc phân từ rõ ràng, đạt được tỷ lệ phù hợp hoàn toàn.
- Từ đầu thực hiện BLEU-4: sửa đổi n 元语法精确率 n 为 1 đến 4 的几何平均值 简短惩罚。
- Thông qua chuỗi công cộng dài nhất thực hiện ROUGE-L, với tỷ lệ xác định và tỷ lệ triệu hồi F-beta 组合
- Theo số 70 của bài học, hãy để máy vận hành không phụ thuộc vào chỉ số cụ thể.
- Sử dụng các ví dụ hướng dẫn thay vì hành vi cố định khối lượng tham chiếu được tạo ra bởi các bộ phận thứ ba.

```figure
cd-bleu-overlap
```

## 为何重新实现 (Đây là vì sao tái thực hiện)

Bạn sẽ đọc một bài báo báo BLEU 28.3, một bài báo khác BLEU 0.283── bạn sẽ thấy hai thư viện ROUGE-L phân số khác nhau rất nhiều, chỉ vì một người viết trước và một người khác không có── dừng bối rối nhanh nhất là tự viết chỉ số, sau đó xác định rõ ràng các quyết định phân từ cụ, các ứng dụng bình滑── sau đó, giá trị so sánh của các bài viết là read index set, chứ không phải tranh luận thư viện──

标准库加 numpy 足够──BLEU là tính toán và cắt, ROUGE-L là động thái lập kế hoạch, F1 là từ tập hợp交集──nguất khó nhất là chọn分词器并坚持使用──

## 分词(Tokenisation)

分词器为 `re.findall(r"\w+", text.lower())`:转小写、提取连续单词字符(字母、数字与下划线)、 bỏ qua các ký tự còn lại。 本课每项标标都使用这个分词器,运行器无权选择。更换分词器,就是在运行不同的基准测试。

```python
TOKEN_RE = re.compile(r"\w+", re.UNICODE)
def tokenize(text):
    return TOKEN_RE.findall(text.lower())
```

Đó là ý định đơn giản hóa. Thiết lập sản xuất cần phải quan tâm đến văn bản Trung日韩文字 (中日韩文字) 缩约词和代码标识符.

## 完全匹配 (Tương đương chính xác)

```python
def exact_match(pred, targets):
    return float(any(pred.strip() == t.strip() for t in targets))
```

Mỗi nhiệm vụ trả về 1.0 hoặc 0.0, tập hợp dữ liệu là giá trị trung bình. Đây là chỉ số sức mạnh chính của toán học, chọn chủ đề và nhiệm vụ phân loại ngắn.

## 词元级 F1(Token level F1)

Để dự đoán và mục tiêu xây dựng từ từ nhiều tập hợp;. Tỷ lệ chính xác cho nhiều tập hợp giao dịch lớn nhỏ nhỏ nhỏ để dự đoán nhiều tập hợp lớn, tỷ lệ triệu tập cho cùng một tập hợp lớn nhỏ nhỏ nhỏ nhỏ để mục tiêu nhiều tập hợp lớn, F1 để điều chỉnh và trung bình giá trị;. Thực hiện xử lý空预测和空目标边界情况。

```mermaid
flowchart LR
    A[预测文本] -->|分词| P[预测词元]
    B[目标文本] -->|分词| T[目标词元]
    P --> X[多重集交集]
    T --> X
    X --> PR[精确率 = inter / pred]
    X --> RE[召回率 = inter / target]
    PR --> F[F1 = 2 P R / P + R]
    RE --> F
```

Nhiều nhiệm vụ có mục tiêu tốt nhất F1 trên danh sách mục tiêu, phù hợp với các báo cáo rộng rãi của SQuAD 风格行为.

## BLEU-4(BLEU-4)

BLEU là chỉ số dịch thuật máy học cổ điển, cũng vẫn được sử dụng trong nghiên cứu tóm tắt. Chúng tôi sử dụng từng dự đoán để tham khảo các câu trong đánh giá BLEU-4, sử dụng tiêu chuẩn简短惩罚, sửa đổi số lượng ngôn ngữ cũ thêm một bình滑, tránh thiếu sót đơn lẻ 4 元语法把分数压到零.

Đối với mỗi ứng cử viên tham khảo, tính toán n n n n 1、2、3、4 时的修正 n 元语法精确率──修正精确率 用任一参考中该 n 元语法最大计数截断选票计数, ngăn ngừa ứng cử viên thông qua重复短语抬分──四项精确率的几何平均值再乘短惩罚──

```mermaid
flowchart TD
    A[候选词元] --> B[统计 n 元语法 n=1..4]
    R[参考词元] --> C[各 n 元语法最大计数]
    B --> D[截断 n 元语法计数]
    C --> D
    D --> E[修正精确率 p_n]
    A --> F[候选长度 c]
    R --> G[参考长度 r]
    F --> BP[BP = 1 if c>=r else exp 1 - r/c]
    G --> BP
    E --> M[p_n 的几何均值]
    M --> S[BLEU = BP * geo mean]
    BP --> S
```

Quy tắc thanh toán là phương pháp được gọi là Lin và Och 1: lấy đối số trước, cho mỗi n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n`log 0`, và kết quả của cuộc bầu cử vẫn gần với giá trị không bình đẳng.

## ROUGE-L(ROUGE-L)

ROUGE-L so sánh ứng cử viên với chuỗi từ tham khảo  Longest common subsequence,LCS) ・LCS  nắm bắt từ序 nhưng không yêu cầu liên tục, do đó trở thành tiêu chuẩn                                                                                                                                                                                                                                       `lcs / reference length`、 Độ xác định `lcs / candidate length`,以 F-beta 组合;beta 为一时是对称 F1 形式──

```python
def lcs_length(a, b):
    n, m = len(a), len(b)
    dp = numpy.zeros((n + 1, m + 1), dtype=int)
    for i in range(n):
        for j in range(m):
            if a[i] == b[j]:
                dp[i+1, j+1] = dp[i, j] + 1
            else:
                dp[i+1, j+1] = max(dp[i+1, j], dp[i, j+1])
    return int(dp[n, m])
```

Numpy 表让实现易读,纯Python 列表也可行──选择 ROUGE-L 的任务需支付每任务 $O(n m)$开销―― điển hình 摘要长度下仍小于一毫秒――

## 准确率(Sự chính xác)

Trong các nhiệm vụ phân loại, tỷ lệ xác định được kết hợp hoàn toàn: chỉ cần dự đoán các mục tiêu kết hợp trong danh sách kết hợp được 1 分. Chúng ta sẽ cho thấy nó là hàm độc lập, để phân phối theo`metric_name`分派,而无需在运行器内比较字符串.

## 分派契约(Công ước chuyển giao)

唯一入口为 `score(metric_name, prediction, targets)`, quay lại`[0, 1]`Trong khi đó, các hệ thống điều hành không theo chỉ số phân đoạn, chỉ chuyển giao调用并写入结果.

```python
def score(metric_name, pred, targets):
    if metric_name == "exact_match":
        return exact_match(pred, targets)
    if metric_name == "f1":
        return max(f1_score(pred, t) for t in targets)
    if metric_name == "bleu_4":
        return max(bleu4(pred, t) for t in targets)
    if metric_name == "rouge_l":
        return max(rouge_l(pred, t) for t in targets)
    if metric_name == "accuracy":
        return accuracy(pred, targets)
    raise ValueError(f"unknown metric_name: {metric_name}")
```

`code_exec`Trong 72 课处理, và ở đó kết nối phân phối器.

## 本课不做什么(Điều bài học này không làm)

Không sử dụng mô hình, không thực hiện vượt quá 70  lớp  hậu xử lý quy tắc kết quả tạo được kết hợp, không tính đặt niềm tin trong, cũng không thực hiện BLEURT hoặc BERTScore (cần mô hình, thuộc về một lớp khác) ⋅重点是基础层:五项指标、一个分词器、一个张分派表――

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`Định nghĩa mỗi chỉ số là hàm độc lập, và cung cấp phân phối.`_reference_examples`块── trình bày cho tám ví dụ vận hành phân phối và in số chỉ số`code/tests/test_metrics.py`固定参考向量,检验各边界情况:空预测、空参考、无共享词元、完全匹配、重复短语截断──

Từ trên xuống đọc `main.py`, hàm theo độ phức tạp排列──exact_match 和 độ chính xác từng dòng,F1 六行──BLEU 和 ROUGE-L là phần phức tạp hơn, chứa các quy tắc thanh toán và các chi tiết ghi chú của LCS 递推──

## 进一步探索(Điều hơn nữa)

Các chỉ số cổ điển cần thiết nhưng không đầy đủ. Chúng thưởng trên bề mặt chồng lên, nhưng bỏ qua ý nghĩa. Giải pháp là tín nhiệm vào các chỉ số dựa trên mô hình.
