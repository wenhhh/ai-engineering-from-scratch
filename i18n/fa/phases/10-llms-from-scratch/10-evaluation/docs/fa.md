# 评估:基准测试、专项评估与 LM Harness( ارزیابی: معیار، Evals، LM Harness)

> 古德哈特定律 (古德哈特定律) قانون گودارت: وقتی یک اندازه گیری به هدف تبدیل می شود، آن را به یک اندازه گیری خوب نیست. هر آزمایشگاه پیش روانه در حال هدف برای基准测试优化 هستند.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- 构建自定义评估框架(Evaluation Harness),对语言模型运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) چرا به سمت和، نمی تواند الگوی پیش روانه مدل
- استفاده恰当的指标实现任务专用评估:精确匹配 (精确匹配) 、F1、双语评估替补 (Bilingual Evaluation Understudy,BLEU)及大语言模型裁判 (LLM-as-Judge) 评分
-  برای استفاده خاص شما طراحی صحنه خود تعریف ارزیابی مجموعه، نه فقط به حساب عمومی رتبه بندی

## 问题(مشکل)

MMLU در سال 2020 منتشر شد، شامل پوشش 57 رشته ها 15,908 راه سوال. در سه سال، مدل پیشرو آن را به سمت 和. GPT-4 امتیاز 86.4%، کلاود 3 Opus امتیاز 86.8%, Llama 3 405B امتیاز 88.6%. رتبه بندی به 3 分区间 فشرده شده است، تفاوت آن ها صدای آماری است، نه تفاوت واقعی توانایی.

در عین حال، این مدل ها نمی توانند به انجام 10 ساله کودکان بدون فکر در مورد می تواند حل کردن وظایف به دست آورند MMLU به دست آورد 88.7% کلاود 3.5 Sonnet در ابتدا نمی تواند حروف در "سٹرابی" را بشمار: این وظیفه نه نیاز به دانش جهان و نه نیاز به استدلال، فقط نیاز به حروف در سراسر.

تفاوت بین عملکرد آزمون基准 و قابلیت اطمینان واقعی، یک سوال اصلی در ارزیابی مدل زبان است. 基准 آزمون به شما می گوید که مدل در این آزمون چگونه کار می کند، اما تقریبا نمی تواند به شما بگوید که چگونه در عملکرد خاص شما، داده ها و اشکالات شما انجام می شود. اگر در ساخت ماشین آلات مشتری، MMLU مربوط نیست.

شما نیاز به ارزیابی شخصی دارید. نه به این دلیل که تست های پایه بی فایده هستند، بلکه به مدل انتخاب اولیه می سازند. بلکه به این دلیل که ارزیابی نهایی باید به طور دقیق با شرایط تعین شما مطابقت داشته باشد.

## مفهوم

### 评估全景(منظر طبيعي ايوال)

ارزیابی به سه دسته تقسیم شده است، هزینه و کیفیت سیگنال آنها متفاوت است.

**基准测试（Benchmark）**این مجموعه تست استاندارد شده است، به عنوان مثال MMLU、HumanEval、SWE-bench、MATH、ARC 和 HellaSwag。 اجازه دهید مدل اجرا شود تست پایه، به دست آوردن امتیازات.

**自定义评估（Custom Eval）**در حال حاضر، در حال بررسی این است که آیا یک ابزارک برای ارزیابی اطلاعات و اطلاعات در یک پایگاه داده است که در حال ساخت یک ابزارک برای ارزیابی اطلاعات و اطلاعات است.

**人工评估（Human Eval）**استفاده از برچسب های پرداخت، براساس کاربرد، درستگی، جریان و ایمنی، مدل های قضاوت صادر شده است. برای وظایف باز که با ارزیابی خودکار شکست می خورند، این استاندارد طلا است. Chatbot Arena برای بیش از 100 مدل بیش از 200 میلیون بار رای گیری ترجیحات انسانی را جمع آوری کرده است.$0.10-$۲.۰۰) و سرعت (چند ساعت تا چند روز)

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

### 基准测试为何失效 (چرا معیار ها شکسته می شوند)

سه مکانیسم می تواند باعث شود که میزان آزمون های پایه دیگر نشان دهنده توانایی واقعی نباشد.

**数据污染（Data Contamination）。** آموزش زبان از اینترنت گرفته شده است، موضوعات پایه نیز در اینترنت وجود دارد، بنابراین مدل در آموزش دیده است پاسخ.

**应试训练（Teaching to the Test）。**实验室 برای بهبود عملکرد پایه و بهینه سازی تناسب ترکیبی داده های آموزش. اگر 5٪ از داده های آموزش از MMLU  سبک انتخاب است، مدل به عنوان یک موضوع و پاسخ توزیع می شود.

**饱和（Saturation）。**وقتی تمام مدل های پیش رو در یک基准 به 85 تا 90 درصد برسد، این基准 توانایی تشخیص را از دست می دهد. 10 تا 15 درصد سوال های باقی مانده ممکن است تفاوت داشته باشند، اشتباهات را نشان دهند یا به دانش در زمینه ی سرد نیاز داشته باشند.

### 困惑度:快速健康检查(حیرانی: یک بررسی سریع سلامت)

困惑度(Perplexity,PPL) اندازه گیری مدل برای یک رشته کلمه و ارز (Token) 惊程度―― شکل به طور متوسط، برابر با شاخص منفی برای تعداد شبیه然 (Negative Log-probability) است:

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, یعنی متوسط عدم اطمینان در موقعیت هر کلمه، معادل میانگین انتخاب در میان 10 گزینه.

困惑度适合在同一测试集上比较模型,但也有盲点. 模型可能由于擅长预测常见模式而具有较低困惑度,但不擅长处理罕见但重要的模式. 困惑度也不能说明命令遵循、推理过程或事实准确性. 应把它作为合理性检查,而不是最终判断.

### 大语言模型裁判 (LLM- به عنوان قاضی)

استفاده از مدل قوی برای ارزیابی محصول مدل ضعیف. فکر بسیار ساده است: GPT-4o یا کلاود سونت در درستگی، کاربرد و ایمنی برای پاسخ دادن به 1-5 درصد استفاده می کنند.

评分提示词比模型本身更重要──含糊的提示词(为此回答评分)产生较大的分数──带评分量表(Rubric) 的结构化提示词(答案事实正确且引用来源于 5 分;正确但没有来源于 4 分;部分正确得到 3 分......)

◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

### از成对比较得到 ELO 评分(ELO امتیازات از جفت مقایسه)

این روش Chatbot Arena است. به دو پاسخ مشابه از دو مدل مختلف نشان می دهد. پاسخ بهتری توسط داوران انسان یا یک مدل زبان بزرگ انتخاب می شود. از هزاران مقایسه محاسبه شده در هر مدل، استفاده شده از همان سیستم در شطرنج است.

مزایای ELO: نسبت به رتبه بندی قابل اعتماد تر از درجه بندی مطلق، توان طبیعی پردازش平局، نسبت به هر یک از امتیازات مستقل، فقط نیاز به کمتر از مقایسه در توان دریافت است. تا اوایل سال 2026، Chatbot Arena  رتبه بندی نشان می دهد، GPT-4o٬Claude 3.5 Sonnet و Gemini 1.5 Pro در رتبه بندی با یکدیگر بیش از 20 ٪ ELO تقسیم بندی.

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

### 评估框架(برنامه های برابر)

**lm-evaluation-harness**(EleutherAI): استاندارد باز منبع ارزیابی چارچوب، حمایت از 200 多个基准测试――一条命令即可让任意 Hugging Face 模型运行 MMLU、HellaSwag、ARC等测试――Open LLM Leaderboard استفاده از آن برای ارزیابی――

**RAGAS**: تخصصی جهت افزایش تولید بررسی (Retrieval-Augmented Generation,RAG)

**promptfoo**:配置驱动的提示词工程评估. در YAML تعریف تست استفاده از مثال، برای چندین مدل اجرا، به منظور یا شکست گزارش.

### 构建自定义评估 (بنیاد Evals سفارشی)

این ارزیابی واقعی برای تولید است.

1. **定义任务。** پاسخ به سوال خیلی واضح به یک مشتری شکایت ارسال ایمیل، انتخاب نام محصول، نوع سوال و تمایل عاطفی تنها وظیفه قابل ارزیابی است

2. **创建测试用例。**نوع اولیه ارزیابی حداقل نیاز به 50 مورد استفاده دارد، تولید نیاز به 200 مورد یا بیشتر دارد. هر مورد استفاده یک مورد (داخل، انتظارات) برای ورود به مرز:

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用 BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用 F1──为多个标标加权组合──

4. **自动化。**هر ارزیابی از طریق یک دستور اجرا می شود، بدون شامل مراحل دستی.

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线―― آیا میزان نتایج نتایج تغییرات قبلی افزایش یافته است؟ آیا نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج از نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج از نتایج نتایج نتایج نتایج نتایج نتایج نتایج نتایج از نتایج نتایج نتایج نتایج نتایج

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(بنیادش کنید)

### 第 1 步: حداقل ارزیابی چارچوب (( مرحله 1: یک حداقل برابر چارچوب)

定义核心抽象―― یک مثال استفاده از ارزیابی شامل ورود، پیش بینی از خروج و قابل انتخاب وآنتا داده های فرهنگ لغت―― ارزیابی کننده دریافت پیش بینی و پاسخ مرجع، بازگشت 0 تا 1 میان تقسیم بندی¬ها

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

### 第2 步:评分函数( مرحله 2: امتیاز دادن به عملکرد)

实现精确匹配、词元 F1(Token F1) و模拟大语言模型裁判评分器──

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

### 第 3 步:ELO 评分系统( مرحله 3: سیستم رتبه بندی ELO)

实现带 ELO 更新成对比较──这是Chatbot Arena استفاده شده برای ارائه سیستم رتبه بندی مدل──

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

### 第4 步:计算困惑度( مرحله 4: محاسبات گیج کننده)

استفاده از کلمات احتمال محاسبه困惑度。 در واقع استفاده، این احتمالات از مدل منطق ارزشها (logits) ٬ استفاده از توزیع احتمال برای انجام شبیه سازی٬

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

### 第 5 步:汇总结果( مرحله 5: نتایج جمع آوری شده)

计算 نرخ گذران در زیر ارزش و نتایج بر اساس شاخص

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

### 第6 步:运行完整流水线( مرحله 6: کامل خط لوله را اجرا کنید)

连接所有组件:定义任务、创建测试用例、模拟两个模型、运行评估、从成对比计算 ELO,并印排列榜──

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

好模型给出精确答案,差模型给出冗长改写,精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容,

### 第7 步: ایلو 锦标赛( مرحله 7: تورنمنت ایلو)

در چند دوره مقایسه با مدل انجام می شود.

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

### 第8 步:困惑度比较 ( مرحله 8: مقایسه گیج کننده)

در مقایسه با سطح مختلف کیفیت

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(استفاده کنید)

### استفاده از ابزار ارزیابی (EleutherAI)

در هر مدل اجرا می شود.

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

### فوریfoo

استفاده از کلمات کلیدی برای ارزیابی تعویض در YAML تعریف آزمون و برای چندین ارائه دهنده خدمات اجرا شده است.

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

### استفاده از RAGAS  ارزیابی RAG(RAGAS برای ارزیابی RAG)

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

RAGAS  اندازه گیری جنبه های تخلفات ارزیابی عمومی: آیا پاسخ مدل بر اساس آنچه که در بالا و پایین آمده است، نه فقط به معنای انتزاعی درست است.

## 交付成果(باده اش)

本课产 出 `outputs/prompt-eval-designer.md`, این یک کلمه ی تکرار پذیر است که می تواند برای هر وظیفه ای طراحی خود تعریف ارزیابی مجموعه ای است. بعد از ارائه توضیحات وظیفه، آن را تولید تست تست مثال های عملکرد ارزیابی و از طریق یا شکست  ارزش توصیه.

本课还产出 `outputs/skill-llm-evaluation.md`این یک چارچوب تصمیم گیری است که می تواند بر اساس نوع وظایف، بودجه و الزامات تاخیر، استراتژی ارزیابی مناسب را انتخاب کند.

## تمرینات

1. 添加一致性(一致性) 评分器,让模型对同一输入运行 5次,衡量输出一致的频率――确定性输入却得到不一致答案,可能暴露提示词脆弱或温度――温度) 设置过高问题――

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) و وزن آن.

3. برای وظایف خاص ساخت و ارزیابی:把邮件分为5类. ایجاد 100 نمونه استفاده متنوعی که شامل شرایط مرزی است.

4. 实现 بررسی آلودگی: به عنوان مجموعه ای از موضوعات ارزیابی و زبان های آموزش، به عنوان مقدار درصد از موضوعات ارزیابی یا به طور نزدیک در داده های آموزش نوشته شده است.

5. 构建模型差异(Model Diff) 工具──给定两个模型版本的评估结果,标识哪些具体用例改善了,哪些退化了,哪些没有变化──这是代码差异与评估中的对应物,是理解一次改变的有益或有害的必要工具──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)در این مقاله، در حالی که آزمون ها انجام شده اند، هنوز هم بیشترین زبان را در مورد آزمون های زبان مورد استفاده قرار می دهد.
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)OpenAI's HumanEval 论文، روش ارزیابی تولید کد را تاسیس کرد
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685): سیستم تجزیه و تحلیل با استفاده از مدل زبان بزرگ، روش ارزیابی مدل زبان بزرگ، شامل کشف تفاوت موقعیت و تفاوت طولانی
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)-- 拥有 بیش از 2 میلیون بار رای دادن از طریق یک سیستم عامل مقایسه زبان، همچنین معتبر ترین رتبه بندی مدل های واقعی است.
