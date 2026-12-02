# 排行榜聚合(Làm tổng hợp bảng điều khiển)

> Trong hàng loạt các bài báo dự đoán, tính toán quan trọng là một phần mà mọi người thường nhảy qua.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70、71、73 课
**Time:** ~90 分钟

## Học tập mục tiêu (Special learning objectives)

- Để phân tích nhiều mô hình, nhiều nhiệm vụ, tập hợp tổng hợp toàn bộ các hồ sơ từng mô hình.
- 归结异构分数,避免通过率和BLEU 数值过度影响聚合──
- Theo mô hình xếp hạng giá trị trung bình và tỷ lệ chiến thắng, giải thích từng mô hình như thế nào.
- Đối với mỗi mô hình trung bình phân chia và thành lập đối với sự khác biệt tính toán tự trợ
- sẽ xuất ra danh sách cho báo cáo JSON và biểu đồ Markdown, cho thứ 75 课运行器贴 vào CI 评论。

```figure
ci-leaderboard-ci
```

## 输入结构(Tình dạng đầu vào)

聚合器消费 `EvalRun`记录列表:

```python
@dataclass
class EvalRun:
    model_id: str
    task_id: str
    metric_name: str
    score: float          # in [0, 1]
    category: str
```

第 75 课运行器为每一个`(model, task)`Đối với các kết quả một ghi chép.`[0, 1]`Trong

## 输出(Làm ra)

输出三张表:

```mermaid
flowchart LR
    A[EvalRun 列表] --> B[逐任务透视表 模型 x 任务]
    B --> C[逐模型均值]
    B --> D[逐模型胜率]
    C --> E[均值的自助法置信区间]
    D --> F[成对差异置信区间]
    E --> G[排行榜记录行]
    F --> G
    G --> H[JSON + Markdown 表]
```

排行榜行包含 `model_id``mean_score``mean_ci_lo``mean_ci_hi``win_rate``tasks_completed`, cũng như các lựa chọn cho giá trị trung bình từng loại`categories`映射──

## 归一化(Tình thường hóa)

Một nhiệm vụ theo`[0, 1]`评分 另一个按 `[0, 100]`评分时,后者会导向平均值──聚合器验证每个输入分数位于 `[0, 1]`, nếu không từ chối vận hành.

## 均值与胜率 (tỷ lệ thắng và tỷ lệ thắng)

两种排名方案服务不同目标──

平均分 là giá trị trung bình của mô hình từng nhiệm vụ, là giá trị chính của báo cáo xếp hạng, nhạy cảm với giá trị phân nhóm và mất cân bằng nhiệm vụ.

胜率(win-rate) Tỷ lệ số liệu mô hình đánh bại tất cả các mô hình khác trên cùng nhiệm vụ. Tỷ lệ số lượng lớn nhất của mô hình giành chiến thắng trên mỗi nhiệm vụ. Nếu bình đẳng, thì tất cả các mô hình trên cùng nhóm đều ghi nhận một lần thắng hoàn toàn.

```python
def win_rate(model_id, runs_by_task, all_models):
    wins, total = 0, 0
    for task_id, runs in runs_by_task.items():
        scores = {r.model_id: r.score for r in runs if r.model_id in all_models}
        if model_id not in scores:
            continue
        total += 1
        best = max(scores.values())
        if scores[model_id] >= best:
            wins += 1
    return wins / total if total else 0.0
```

框架同时报告两者──第 75 课运行器默认按平均值排名,Markdown 中也直接提供胜率列,供偏好该指标的用户使用──

## 自助法置信区间(Bootstrap confidence intervals)

√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √`B`Thứ hai, tiếp tục đạt mức độ`alpha`n %% của các khu vực

```mermaid
flowchart TD
    A[模型 M 的逐任务分数] --> B[循环 B 次]
    B --> C[有放回采样 N 个任务]
    C --> D[样本分数均值]
    D --> E[记录自助法均值]
    E --> B
    E --> F[排序 B 个均值]
    F --> G[取 alpha/2 与 1 - alpha/2 分位点]
    G --> H[置信区间下界、上界]
```

成 đối với so sánh, đối với mỗi nhiệm vụ khác nhau`score_A - score_B`Làm cách tự trợ giúp,取百分位区间并报告──用户查看区间是否排除零; Nếu loại trừ,则差异在 Alpha 水平显著,否则排行榜将两模型视为并列──

底层辅助函数(`bootstrap_mean_ci``bootstrap_pairwise_diff`)默认 `B=1000`; công khai tập hợp`aggregate``pairwise_diffs`)默认 `b=500`, để làm cho bài thuyết trình và thử nghiệm giữ nhanh.

## 类别(Các loại)

若设置 `EvalRun.category`, cluster cũng báo cáo giá trị trung bình từng loại, tức là xếp hạng `math``reasoning``code``safety`Nó giúp các nhà điều hành tìm thấy mô hình mặc dù có thể có mã yếu, và tổng giá trị trung bình sẽ che giấu thông tin này.

## Markdown 染(Mục xuất Markdown)

排行榜 染为 Markdown 表:

```text
| 排名 | 模型 | 均值 | 95% 置信区间 | 胜率 | 任务 |
|------|-------|------|--------|----------|-------|
| 1    | gpt   | 0.78 | 0.74-0.82 | 0.62 | 50 |
| 2    | claude| 0.75 | 0.71-0.79 | 0.34 | 50 |
| 3    | random| 0.10 | 0.07-0.13 | 0.04 | 50 |
```

表按平均分排序,置信区间显示两位小数,长模型 ID 截断为二十字符──

## 本课不做什么(Điều bài học này không làm)

Không vận hành mô hình, không调用 chỉ tiêu tầng, không thực hiện tự thích ứng ECE hoặc các biến thể chuẩn khác ( thuộc lớp 73)), cũng không thực hiện nhiệm vụ gia hạn.`weight`字段保留扩展点, nhưng聚合器忽略它.

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义 `EvalRun``LeaderboardRow``aggregate``bootstrap_mean_ci``bootstrap_pairwise_diff`和 `render_markdown` trình bày xây dựng 3 mô hình  12 nhiệm vụ, tập hợp sau in xếp hạng và thành lập đối với khác biệt `code/tests/test_leaderboard.py`固定自助法、Markdown 染、胜率边界和空输入行为──

Từ trên xuống đọc `main.py`n đầu là cấu trúc dữ liệu EvalRunLeaderboardRow), rồi là聚合器自助法, cuối cùng là 染

## 进一步探索(Điều hơn nữa)

Trong khi các mô hình A, B đều chạy trên cùng một trăm nhiệm vụ, kiểm tra thích hợp là cách tự trợ giúp đối với sự khác biệt của từng nhiệm vụ,`bootstrap_pairwise_diff`已实现这一点. 再往后需要尊重任务家族的层级自助法: các vấn đề toán học không độc lập với nhau, một mô hình toán học sai lầm có thể ảnh hưởng đến 10 vấn đề.
