# 评估:基准测试、专项评估与 LM Harness(Học định: Điểm chuẩn, Evals, LM Harness)

> 古德哈特定律 (古德哈特定律) (Đạo luật của Goodhart): Khi một thước đo trở thành mục tiêu, nó không còn là thước đo tốt nữa. Mỗi phòng thí nghiệm tiền tuyến đều nhắm vào基准测试优化 (基准测试优化).

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建自定义评估框架(Evaluation Harness), đối với ngôn ngữ模型运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) Tại sao xu hướng 和, không thể phân biệt trước mặt mô hình
- Sử dụng恰当的指标实现任务专用评估:精确匹配 (精确匹配) 、F1、双语评估替补 (Bilingual Evaluation Understudy,BLEU)及大语言模型裁判 (LLM-as-Judge) 评分
-  Định nghĩa bản đánh giá thiết kế cho các trường hợp sử dụng cụ thể của bạn, không chỉ dựa vào danh sách công khai

## 问题(Vấn đề)

MMLU được phát hành vào năm 2020, bao gồm bao gồm 15,908 bài học trong 57 ngành. Trong 3 năm, mô hình tiền tuyến đã làm cho nó xu hướng 和──GPT-4 đạt 86,4% điểm số, Claude 3 Opus đạt 86,8% điểm số, Llama 3 405B đạt 88,6% điểm số.

Đồng thời, các mô hình này không thể hoàn thành nhiệm vụ mà 10 tuổi trẻ không nghĩ rằng có thể giải quyết được. MMLU đạt điểm 88.7% của Claude 3.5 Sonnet ban đầu không thể đếm các chữ cái trong "dâu tây": nhiệm vụ này không cần kiến thức thế giới, cũng không cần suy luận, chỉ cần đi qua từng chữ cái.

Sự khác biệt giữa hiệu suất thử nghiệm基准 và độ tin cậy thực tế, là vấn đề cốt lõi của việc đánh giá mô hình ngôn ngữ lớn. Kiểm tra基准 cho bạn biết mô hình trong thử nghiệm này sẽ hoạt động như thế nào trong các nhiệm vụ cụ thể của bạn, dữ liệu và các lỗi. Nếu bạn đang xây dựng máy khách, MMLU không liên quan. Nếu bạn đang xây dựng trợ lý lập trình,HumanEval chỉ bao gồm hàm hàm hàm, bạn không thể giải thích khả năng điều chỉnh, tái cấu trúc hoặc giải thích mã qua các tài liệu.

Bạn cần tự định nghĩa đánh giá không phải vì các bài kiểm tra cơ bản không có ích, chúng phù hợp với mô hình lựa chọn đầu tiên; mà vì đánh giá cuối cùng phải phù hợp chính xác với điều kiện triển khai của bạn.

## 概念(The Concept)

### 评估全景(Tình cảnh Eval)

评估 được chia thành ba loại, chi phí và chất lượng tín hiệu khác nhau.

**基准测试（Benchmark）**Các mô hình được sử dụng để kiểm tra cơ sở, có thể được phân tích số lượng. Ưu điểm là mọi người đều sử dụng cùng một bộ thử nghiệm, có thể so sánh mô hình. Ưu điểm là mô hình và dữ liệu đào tạo đối với các thử nghiệm cơ sở này ngày càng nghiêm trọng.

**自定义评估（Custom Eval）**Các thiết bị thử nghiệm được xây dựng cho các trường hợp cụ thể của bạn. Các thiết bị này được định nghĩa là: nhập, dự kiến xuất và đánh giá. Các thiết bị trích dẫn tài liệu pháp lý nên sử dụng để đánh giá tài liệu pháp lý.

**人工评估（Human Eval）**Sử dụng thanh toán để đánh dấu, dựa trên tính hữu ích, chính xác, lưu lượng và an toàn như các tiêu chuẩn để đưa ra mô hình đánh giá. Đối với các nhiệm vụ mở tự động đánh giá thất bại, nó là tiêu chuẩn vàng. Chatbot Arena đã thu thập hơn 200 triệu lượt chọn lựa sở thích của con người trên 100 mô hình.$0.10-$2,00) và tốc độ (((vài giờ đến vài ngày)

```mermaid
graph TD
    subgraph Eval["评估全景（Evaluation Landscape）"]
        direction LR
        B["基准测试（Benchmarks）\n(MMLU, HumanEval)\n成本低、标准化\n可被针对性优化、会过时"]
        C["自定义评估（Custom Evals）\n你的任务、你的数据\n信号最强\n构建成本高"]
        H["人工评估（Human Evals）\n(Chatbot Arena)\n金标准\n慢且昂贵"]
    end

    B -->|"初步模型筛选"| C
    C -->|"有歧义的情况"| H

    style B fill:#1a1a2e,stroke:#ffa500,color:#fff
    style C fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 基准测试为何失效 (Tại sao các điểm chuẩn bị bị bị phá vỡ)

三种机制将使基准测试分数不再反映实际能力──

**数据污染（Data Contamination）。** Thuật ngữ đào tạo từ Internet bắt nguồn, các chủ đề cơ bản cũng tồn tại trên Internet, vì vậy mô hình đã được tìm thấy trong đào tạo.

**应试训练（Teaching to the Test）。**实验室 để cải thiện cơ sở hoạt động và tối ưu hóa tỷ lệ hỗn hợp dữ liệu đào tạo. Nếu 5% trong số dữ liệu đào tạo là các bài tập chọn MMLU, mô hình sẽ được phân phối các bài tập và các câu trả lời.

**饱和（Saturation）。**Khi tất cả các mô hình tiền tuyến trên một nền tảng đạt 85-90% thì nền tảng này đã mất khả năng phân biệt. Phần còn lại 10-15% các bài toán có thể có sự khác biệt, ghi nhận sai lầm, hoặc cần kiến thức về lĩnh vực lạnh.

### 困惑度:快速健康检查(Khác bối rối: Một kiểm tra sức khỏe nhanh chóng)

困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, nghĩa là mô hình không chắc chắn trung bình ở vị trí của mỗi từ, tương đương với  chọn trong 10 个选项中均选择──越低越好──GPT-2 在 WikiText-103 上的困惑度约为 30,GPT-3约为 20,Llama 3 8B约为 7──

困惑度适合在同一测试集上比较模型,但也有盲点. 困惑度也不能说明命令遵循"",推理过程或事实准确性"", nên coi nó như một kiểm tra hợp lý, chứ không phải là phán quyết cuối cùng.

### Đại语言模型裁判 (Đại án)

Với mô hình mạnh để đánh giá sản lượng mô hình yếu. Tư tưởng rất đơn giản: để GPT-4o hoặc Claude Sonnet trong sự chính xác, hữu ích và an toàn để trả lời được 1-5 分.

评分提示词比模型本身更重要──含糊的提示词(为这个回答评分) sẽ tạo ra 噪音较大的分数──带评分量表(Rubric) 的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得到3分......) có thể tạo ra 一致、可复现的分数──

◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

### Từ成对比较得到 ELO 评分(ELO Ratings from Pairwise Comparisons)

Đây là phương pháp của Chatbot Arena. Nó cho thấy hai câu trả lời của mô hình khác nhau cho cùng một lời khuyên, được chọn bởi một trọng tài mô hình nhân loại hoặc ngôn ngữ lớn.

Lợi thế của ELO: So với xếp hạng đáng tin cậy hơn so với xếp hạng tuyệt đối, có thể xử lý tự nhiên hơn, so với mỗi loại xếp hạng độc lập, chỉ cần ít hơn so với nhận được.

```mermaid
graph LR
    subgraph ELO["ELO 评分流水线（ELO Rating Pipeline）"]
        direction TB
        P["提示词（Prompt）"] --> MA["模型 A 输出"]
        P --> MB["模型 B 输出"]
        MA --> J["裁判（Judge）\n（人类或大语言模型）"]
        MB --> J
        J --> W["A 胜 / B 胜 / 平局"]
        W --> E["ELO 更新\nK=32"]
    end

    style P fill:#1a1a2e,stroke:#0f3460,color:#fff
    style J fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### 评估框架(Tình hình bình đẳng)

**lm-evaluation-harness**(EleutherAI): chuẩn mở nguồn đánh giá khung, hỗ trợ 200 多个基准测试――一条命令即可让任意 Hugging Face 模型运行MMLU、HellaSwag、ARC等测试――Open LLM Leaderboard Sử dụng nó để đánh giá――

**RAGAS**: đặc biệt hướng tới tìm kiếm tăng cường sản xuất(Retrieval-Augmented Generation,RAG) flowwaterline's assessment framework。 đo độ trung thành, trả lời có phù hợp với tìm kiếm trên 下文)、相关性(Relevance, tìm kiếm trên 下文 có liên quan đến vấn đề) và câu trả lời chính xác。

**promptfoo**:配置驱动的提示词工程评估── trong YAML định nghĩa các trường hợp thử nghiệm, cho nhiều mô hình chạy, được thông qua hoặc thất bại báo cáo── nó phù hợp với việc làm提示词归归测试, đảm bảo rằng các thay đổi提示词 sẽ không phá hủy các trường hợp thử nghiệm đã có──

### 构建自定义评估(Xây dựng custom Evals)

Đây là đánh giá thực sự có ý nghĩa cho sản xuất.

1. **定义任务。** Đáp lại câu hỏi  quá mờ mờ  Đưa ra một thư khách hàng, đề xuất tên sản phẩm, loại vấn đề và xu hướng cảm xúc  chỉ là nhiệm vụ có thể đánh giá 

2. **创建测试用例。**Các trường hợp sử dụng là một (input, expected_output) đối với các trường hợp bên trong:空输入, đối kháng输入,含糊输入, và các ngôn ngữ khác.

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用 BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用F1──为多个标标加权组合──

4. **自动化。**Mỗi lần đánh giá đều thông qua một lệnh chạy, không bao gồm các bước động.

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线―― 后分数是否提高? 换模型后是否退化? 评估应与提示词一起进行版本管理――

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(Construit It)

### 第 1 步: khung đánh giá tối thiểu (Minimum Eval Framework)

定义核心抽象―― một ví dụ sử dụng đánh giá chứa input、预期输出和可选的元数据字典――评分器接收预测和参考答案,返回 0 到 1 之间的分数――

```python
import json
from collections import Counter

class EvalCase:
    def __init__(self, input_text, expected, metadata=None):
        self.input_text = input_text
        self.expected = expected
        self.metadata = metadata or {}

class EvalSuite:
    def __init__(self, name, cases, scorers):
        self.name = name
        self.cases = cases
        self.scorers = scorers

    def run(self, model_fn):
        results = []
        for case in self.cases:
            prediction = model_fn(case.input_text)
            scores = {}
            for scorer_name, scorer_fn in self.scorers.items():
                scores[scorer_name] = scorer_fn(prediction, case.expected)
            results.append({
                "input": case.input_text,
                "expected": case.expected,
                "prediction": prediction,
                "scores": scores,
            })
        return results
```

### 第 2 步:评分函数(Step 2: Đánh điểm chức năng)

实现精确匹配、词元 F1(Token F1) và模拟大语言模型裁判评分器──

```python
def exact_match(prediction, expected):
    return 1.0 if prediction.strip().lower() == expected.strip().lower() else 0.0

def token_f1(prediction, expected):
    pred_tokens = set(prediction.lower().split())
    exp_tokens = set(expected.lower().split())
    if not pred_tokens or not exp_tokens:
        return 0.0
    common = pred_tokens & exp_tokens
    precision = len(common) / len(pred_tokens)
    recall = len(common) / len(exp_tokens)
    if precision + recall == 0:
        return 0.0
    return 2 * (precision * recall) / (precision + recall)

def llm_judge_simulated(prediction, expected):
    pred_words = set(prediction.lower().split())
    exp_words = set(expected.lower().split())
    if not exp_words:
        return 0.0
    overlap = len(pred_words & exp_words) / len(exp_words)
    length_penalty = min(1.0, len(prediction) / max(len(expected), 1))
    return round(overlap * 0.7 + length_penalty * 0.3, 3)
```

### 第 3 步:ELO 评分系统(Bước 3: Hệ thống xếp hạng ELO)

实现带 ELO 更新成对比较── đây chính là hệ thống Chatbot Arena được sử dụng để phân loại mô hình──

```python
class ELOTracker:
    def __init__(self, k=32, initial_rating=1500):
        self.ratings = {}
        self.k = k
        self.initial_rating = initial_rating
        self.history = []

    def _ensure_player(self, name):
        if name not in self.ratings:
            self.ratings[name] = self.initial_rating

    def expected_score(self, rating_a, rating_b):
        return 1 / (1 + 10 ** ((rating_b - rating_a) / 400))

    def record_match(self, player_a, player_b, outcome):
        self._ensure_player(player_a)
        self._ensure_player(player_b)

        ea = self.expected_score(self.ratings[player_a], self.ratings[player_b])
        eb = 1 - ea

        if outcome == "a":
            sa, sb = 1.0, 0.0
        elif outcome == "b":
            sa, sb = 0.0, 1.0
        else:
            sa, sb = 0.5, 0.5

        self.ratings[player_a] += self.k * (sa - ea)
        self.ratings[player_b] += self.k * (sb - eb)

        self.history.append({
            "a": player_a, "b": player_b,
            "outcome": outcome,
            "rating_a": round(self.ratings[player_a], 1),
            "rating_b": round(self.ratings[player_b], 1),
        })

    def leaderboard(self):
        return sorted(self.ratings.items(), key=lambda x: -x[1])
```

### 第 4 步:计算困惑度(Bước 4: tính toán phức tạp)

Sử dụng từ ngữ tỷ lệ tính toán困惑度── thực tế sử dụng, những tỷ lệ này được lấy từ các giá trị logic của mô hình.

```python
import numpy as np

def perplexity(log_probs):
    if not log_probs:
        return float("inf")
    avg_neg_log_prob = -np.mean(log_probs)
    return float(np.exp(avg_neg_log_prob))

def token_log_probs_simulated(text, model_quality=0.8):
    np.random.seed(hash(text) % 2**31)
    tokens = text.split()
    log_probs = []
    for i, token in enumerate(tokens):
        base_prob = model_quality
        if len(token) > 8:
            base_prob *= 0.6
        if i == 0:
            base_prob *= 0.7
        prob = np.clip(base_prob + np.random.normal(0, 0.1), 0.01, 0.99)
        log_probs.append(float(np.log(prob)))
    return log_probs
```

### 第 5 步:汇总结果(Bước 5: Kết quả tổng hợp)

计算一次评估运行的汇总计:平均值,中位数,通过率,以及指标细分的结果

```python
def summarize_results(results, threshold=0.8):
    all_scores = {}
    for r in results:
        for metric, score in r["scores"].items():
            all_scores.setdefault(metric, []).append(score)

    summary = {}
    for metric, scores in all_scores.items():
        arr = np.array(scores)
        summary[metric] = {
            "mean": round(float(np.mean(arr)), 3),
            "median": round(float(np.median(arr)), 3),
            "std": round(float(np.std(arr)), 3),
            "min": round(float(np.min(arr)), 3),
            "max": round(float(np.max(arr)), 3),
            "pass_rate": round(float(np.mean(arr >= threshold)), 3),
            "n": len(scores),
        }
    return summary

def print_summary(summary, suite_name="Eval"):
    print(f"\n{'=' * 60}")
    print(f"  {suite_name} Summary")
    print(f"{'=' * 60}")
    for metric, stats in summary.items():
        print(f"\n  {metric}:")
        print(f"    Mean:      {stats['mean']:.3f}")
        print(f"    Median:    {stats['median']:.3f}")
        print(f"    Std:       {stats['std']:.3f}")
        print(f"    Range:     [{stats['min']:.3f}, {stats['max']:.3f}]")
        print(f"    Pass rate: {stats['pass_rate']:.1%} (threshold >= 0.8)")
        print(f"    N:         {stats['n']}")
```

### 第 6 步:运行完整流水线(Bước 6: Đi đường ống dẫn đầy đủ)

连接所有组件:定义任务"",创建测试用例"",模拟两个模型"",运行评估"",从成对比计算 ELO,并印排行榜"",

```python
def demo_model_good(prompt):
    responses = {
        "What is the capital of France?": "Paris",
        "What is 2 + 2?": "4",
        "Who wrote Hamlet?": "William Shakespeare",
        "What language is PyTorch written in?": "Python and C++",
        "What is the boiling point of water?": "100 degrees Celsius",
    }
    return responses.get(prompt, "I don't know")

def demo_model_bad(prompt):
    responses = {
        "What is the capital of France?": "Paris is the capital city of France",
        "What is 2 + 2?": "The answer is four",
        "Who wrote Hamlet?": "Shakespeare",
        "What language is PyTorch written in?": "Python",
        "What is the boiling point of water?": "212 Fahrenheit",
    }
    return responses.get(prompt, "Unknown")

cases = [
    EvalCase("What is the capital of France?", "Paris"),
    EvalCase("What is 2 + 2?", "4"),
    EvalCase("Who wrote Hamlet?", "William Shakespeare"),
    EvalCase("What language is PyTorch written in?", "Python and C++"),
    EvalCase("What is the boiling point of water?", "100 degrees Celsius"),
]

suite = EvalSuite(
    name="General Knowledge",
    cases=cases,
    scorers={
        "exact_match": exact_match,
        "token_f1": token_f1,
        "llm_judge": llm_judge_simulated,
    },
)

results_good = suite.run(demo_model_good)
results_bad = suite.run(demo_model_bad)

print_summary(summarize_results(results_good), "Model A (concise)")
print_summary(summarize_results(results_bad), "Model B (verbose)")
```

好模型给出精确答案,差模型给出冗长改写――精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容―― Điều này giải thích tầm quan trọng của việc chọn chỉ số: mô hình giống nhau trông xuất sắc hay xấu, tùy thuộc vào cách bạn đánh giá――

### 第 7 步: ELO 锦标赛(Bước 7: ELO Tournament)

Trong nhiều vòng, mô hình được so sánh.

```python
elo = ELOTracker(k=32)

for case in cases:
    pred_a = demo_model_good(case.input_text)
    pred_b = demo_model_bad(case.input_text)

    score_a = token_f1(pred_a, case.expected)
    score_b = token_f1(pred_b, case.expected)

    if score_a > score_b:
        outcome = "a"
    elif score_b > score_a:
        outcome = "b"
    else:
        outcome = "tie"

    elo.record_match("model_a_concise", "model_b_verbose", outcome)

print("\nELO Leaderboard:")
for name, rating in elo.leaderboard():
    print(f"  {name}: {rating:.0f}")
```

### 第8 步:困惑度比较 (Phase 8: Sự bối rối so sánh)

Sự bối rối của mô hình so với mức độ chất lượng khác nhau.

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用( Sử dụng nó)

### Lâm đánh giá (EleutherAI)

Trong mô hình tùy chọn vận hành chuẩn bị kiểm tra.

```python
# pip install lm-eval
# Command line:
# lm_eval --model hf --model_args pretrained=meta-llama/Llama-3.1-8B --tasks mmlu --batch_size 8

# Python API:
# import lm_eval
# results = lm_eval.simple_evaluate(
#     model="hf",
#     model_args="pretrained=meta-llama/Llama-3.1-8B",
#     tasks=["mmlu", "hellaswag", "arc_easy"],
#     batch_size=8,
# )
# print(results["results"])
```

### promptfoo

Sử dụng để đánh giá cấu hình của từ kỹ thuật.

```yaml
# promptfoo.yaml
providers:
  - openai:gpt-4o-mini
  - anthropic:claude-3-haiku

prompts:
  - "Answer in one word: {{question}}"

tests:
  - vars:
      question: "What is the capital of France?"
    assert:
      - type: contains
        value: "Paris"
  - vars:
      question: "What is 2 + 2?"
    assert:
      - type: equals
        value: "4"
```

### 使用 RAGAS  đánh giá RAG(RAGAS để đánh giá RAG)

```python
# pip install ragas
# from ragas import evaluate
# from ragas.metrics import faithfulness, answer_relevancy, context_precision
#
# result = evaluate(
#     dataset,
#     metrics=[faithfulness, answer_relevancy, context_precision],
# )
# print(result)
```

RAGAS đo lường các khía cạnh của việc đánh giá chung: liệu câu trả lời mô hình có dựa trên những gì được kiểm tra, không chỉ là đúng trong một nghĩa trừu tượng 

## 交付成果(Ship It)

本课产 出 `outputs/prompt-eval-designer.md`, đây là một từ gợi ý có thể được sử dụng lặp lại, có thể được thiết kế để tự định nghĩa các bộ đánh giá cho bất kỳ nhiệm vụ nào. Sau khi cung cấp mô tả nhiệm vụ, nó sẽ tạo ra các trường hợp thử nghiệm, hàm đánh giá và các gợi ý giá trị thông qua hoặc thất bại.

本课还产出 `outputs/skill-llm-evaluation.md`, Đây là một khuôn khổ quyết định, có thể chọn các chiến lược đánh giá phù hợp dựa trên loại nhiệm vụ, ngân sách và yêu cầu trì hoãn.

## 练习(Các bài tập)

1. 添加一致性(Congh nhất) 评分器,让模型对同一输入运行 5次,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度──设置过高问题──

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) và trọng lượng của nó.

3. Để xây dựng các bộ đánh giá cụ thể: chia các thư thành 5 loại. Tạo 100 ví dụ sử dụng đa dạng, bao gồm các tình huống biên giới.

4. Thực hiện kiểm tra ô nhiễm: cho các bài kiểm tra được đánh giá tập hợp và ngôn ngữ đào tạo, kiểm tra có tỷ lệ bao nhiêu bài kiểm tra được đánh giá hoặc gần như được viết lại trong dữ liệu đào tạo.

5. 构建模型差异(Model Diff) 工具── được đưa ra kết quả đánh giá của hai phiên bản mô hình, xác định những trường hợp sử dụng cụ thể nào đã được cải thiện, những trường hợp sử dụng đã bị giảm, những trường hợp sử dụng không được thay đổi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 大规模多任务语言理解（Massive Multitask Language Understanding，MMLU） | “那个基准测试” | 覆盖 57 个学科的 15,908 道选择题，到 2025 年得分超过 88%，已趋于饱和 |
| HumanEval | “代码评估” | OpenAI 提供的 164 道 Python 函数补全题，仅测试孤立的函数生成 |
| SWE-bench | “真实编程评估” | 来自 12 个 Python 仓库的 2,294 个 GitHub 问题，衡量包含测试生成的端到端缺陷修复 |
| 困惑度（Perplexity） | “模型有多困惑” | $\exp(-\mathop{\mathrm{avg}}(\log P(\text{token}_i \text{ given context})))$，越低说明模型分配给实际词元的概率越高 |
| ELO 评分（ELO Rating） | “模型的国际象棋排名” | 根据成对胜负记录计算的相对能力评分，Chatbot Arena 用它为 100 多个模型排名 |
| 大语言模型裁判（LLM-as-judge） | “用 AI 给 AI 打分” | 强模型依据评分量表为弱模型的输出评分，与人类裁判的一致率约为 80%，成本约 $0.01/次 |
| 数据污染（Data Contamination） | “模型见过试题” | 训练数据包含基准题目，使分数虚高，却没有提高真实能力 |
| 评估套件（Eval Suite） | “一组测试” | 版本化的 (input, expected_output, scorer) 三元组集合，用来衡量具体能力 |
| 通过率（Pass Rate） | “做对了百分之多少” | 分数高于阈值的评估用例比例；由于衡量可靠性，比平均分更便于采取行动 |
| Chatbot Arena | “模型排名网站” | LMSYS 平台，拥有 200 多万人类偏好投票，通过 ELO 评分生成最受信任的大语言模型排行榜 |

## 延伸阅读(Vì tiếp tục đọc)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)MMLU 论文, mặc dù test đã được 和, nó vẫn được trích dẫn nhiều nhất mô hình ngôn ngữ cơ sở test
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)OpenAI của HumanEval 论文, đã thiết lập các phương pháp đánh giá tạo mã
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685)Hệ thống phân tích sử dụng mô hình ngôn ngữ lớn để đánh giá phương pháp mô hình ngôn ngữ lớn, bao gồm phát hiện về sự phân biệt vị trí và sự phân biệt dài
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)- 拥有超过200.000次投票的众包模型比较平台, cũng là danh sách 实况大语言模型排行榜 đáng tin cậy nhất.
