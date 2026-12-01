# 评估:基准测试、专项评估与 LM Harness(التقييم: مقاييس، Evals، LM Harness)

> قاعدة غودارت: عندما تصبح القياس هدفًا ، فإنه لم يعد مقياسًا جيدًا. كل مختبرات على المحافظة على المحيط الأمامي تعمل على تحسين اختبار التركيز. فهم لغة المهام المتعددة على نطاق واسع.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 构建自定义评估框架(Evaluation Harness) ، على نموذج لغة运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) لماذا تتجه إلى和, لا يمكن التمييز بين النموذج
- استخدام恰当的指标实现任务专用评估:精确匹配 (بالنسبة المماثلة الدقيقة) 、F1、双语评估替补 (بالنسبة للمحاكم)
-  تصميم المواقع الخاصة بك لتقييمها الخاصة، وليس مجرد الاعتماد على الترتيبات العامة

## مشكلة (المشكلة)

تم إصدار MMLU في عام 2020 ، ويحتوي على تغطية 57 个学科的 15,908 道题──三年内,前沿模型就让它趋向和──GPT-4 得分 86.4%,Claude 3 Opus 得分 86.8%,Llama 3 405B 得分 88.6%── تم تضخيم المرتبة إلى 3 分区间, والفرق بينها هو الضوضاء الإحصائي, وليس الفجوة الحقيقية في القدرة──

في الوقت نفسه ، لم تتمكن هذه النماذج من إنجاز المهمة التي يمكن حلها. حصلت MMLU على 88.7% من كلود 3.5 سونيت في البداية لا يمكن حساب الحروف في "الجبالة": هذه المهمة لا تحتاج إلى معرفة العالم ، ولا تحتاج إلى التفكير ، فقط تحتاج إلى حرفية عبرها.

الفرق بين أداء الاختبار المكافئ والموثوقية الواقعية، هو السؤال الأساسي لتقييم النموذج اللغوي الكبير. يخبرك الاختبار المكافئ بأداء النموذج في هذا الاختبار، ولكنه لا يستطيع تقريباً أن يخبرك كيف سيأتي أداء النموذج في أسلوبك المحدد، والبيانات والإعاقة. إذا كنت في بناء أجهزة العملاء، فإن MMLU ليس مرتبطاً.

تحتاج إلى تقييم ذاتي. ليس لأن الاختبارات الأساسية لا فائدة لها، فهي تناسب النموذج الأول، ولكن لأن التقييم النهائي يجب أن يتناسب بشكل صحيح مع شروط التوزيع الخاصة بك.

## مفهوم (المفهوم)

### 评估全景 ((المشهد الإيفالي)

يتم تقسيم التقييم إلى ثلاث فئات، حيث تختلف تكلفة وجودة الإشارة.

**基准测试（Benchmark）**هو مجموعة اختبارات قياسية، مثل MMLU、HumanEval、SWE-bench、MATH、ARC 和 HellaSwag。 دع النموذج يعمل على اختبارات قياسية، فيمكن الحصول على عدد من النقاط.

**自定义评估（Custom Eval）**هو مجموعة اختبارية لبناء المشهد الخاص بك. يتم تعريفها بواسطة الدخول والخروج المتوقع والعملات التقييمية.

**人工评估（Human Eval）**استخدام علامات دفع، بناء على الاستخدامية والصوابية والجدوى والسلامة والمعايير النموذجية للقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بالقيام بال$0.10-$(تصفيق) وسرعة (عدة ساعات إلى عدة أيام)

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

### 基准测试为何失效 ((لماذا تتوقف المعايير))

ثلاث آليات ستجعلها لا تعكس القدرة الحقيقية.

**数据污染（Data Contamination）。**المواد التدريبية من الإنترنت المستخدمة، وموضوعات المستندات موجودة أيضاً على الإنترنت، لذلك فإن النموذج في التدريب قد شهد الإجابة‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**应试训练（Teaching to the Test）。**实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验室 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实验 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实 实      实 实 实                实 实      实                                                                        

**饱和（Saturation）。**عندما يصل جميع النماذج المقبلة على أساس معين إلى 85-90% ، فقدت هذه الأساسية القدرة على التمييز. يمكن أن يكون هناك اختلافات بين 10-15٪ من الأسئلة المتبقية ، أو خطأ في وضع علامات ، أو تحتاج إلى معرفة في مجال البرودة.

### 困惑度:快速健康检查(الارتباك: فحص سريع للصحة)

في الصيغة ، فإنه يساوي متوسط السلب على عدد مثلين (مناسبة احتمالات السجل السلبي)

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, يعني أن النموذج في كل كلمة مكان متوسط عدم اليقين، يعادل متوسط الاختيارات في 10 个选项──越低越好──GPT-2 在 WikiText-103 上的困惑度为 30,GPT-3 约20,Llama 3 8B 约为 7──

المشكلة المناسبة على النموذج المقارن على نفس مجموعة الاختبارات، ولكن هناك نقطة عمياء. النموذج قد يكون أقل مشوشة لأن يكون جيدا في التنبؤ النموذج العادي، ولكن لا يكون جيدا في التعامل مع النموذج النادر ولكن المهم.

### 大语言模型裁判 (LLM)

استخدام نموذج قوي لتقييم النتائج من نموذج ضعيف. فكر بسيط جدا: جعل GPT-4o أو كلود سونيت على الصدقية والفائدة والسلامة على الرد على 1-5 分.

评分提示词比模型本身更重要──含糊的提示词(为这个回答评分) سوف تنتج ضجة أكبر分数──带评分量表(Rubric) 的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得3分......)

نموذج 故障模式: نموذج المحكم سوف يظهر في حالة تحيز الموقع ((موقف التحيز، في تصميم المقاربة تحيز المقارنة))

### 从成对比较得到 ELO 评分(ELO تصنيفات من مقارنات زوجية)

هذه هي طريقة أراضي الشاتبوت. تظهر النماذج المختلفة على اثنين من الإجابات على نفس النصيحة، يتم اختيارها من قبل محكم النماذج البشرية أو اللغة الكبرى.

ميزات ELO: مقارنة التصنيف أكثر موثوقية من التصنيف الحتمي، قادرة على معالجة الطبيعة على مستوى الموازنة، مقارنة مع تصنيف الإنتاج المستقل، تحتاج فقط إلى أقل مقارنة على القدرة على الاستخدام.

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

### 评估框架(إطاريات متساوية)

**lm-evaluation-harness**(EleutherAI): معيار مفتوح المصدر إطار تقييم، دعم 200 多个基准测试――一条命令即可让任意 Hugging Face 模型运行MMLU、HellaSwag、ARC等测试――Open LLM Leaderboard استخدمها لقيام بتقييم――

**RAGAS**: خاصة في إطار تحديد النتائج المطلوبة (Retrieval-Augmented Generation,RAG)

**promptfoo**:配置驱动的提示词工程评估── تحدد في YAML حالة استخدام الاختبار، وتعمل على العديد من النماذج، يتم الحصول على أو فشل التقارير── تتوافق مع فعل提示词归归测试، ضمان أن تغييرات提示词不会破坏已有的测试用例──

### 构建自定义评估(بناء أوراق ذاتية حسب الأساس)

هذا هو التقييم الحقيقي للإنتاج:

1. **定义任务。**ما الذي يجب أن يفعله النموذج؟ يجب أن يكون محدداً. يجب أن يكون الإجابة على الأسئلة واضحة جداً.

2. **创建测试用例。**تُطلب التقييم الأصلي 50 حالة استخدام على الأقل، وتتطلب الإنتاج 200 حالة استخدام أو أكثر. كل حالة استخدام هي واحدة (إدخال، توقعات_خروج) لـ:

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用 BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用 F1──为多个标志加权组合──

4. **自动化。**كل تقييم تمر عبر أمر، لا يتضمن خطوات يدوية، لكي يتم تحفظ النتائج في النموذج المقارن.

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线―― هل ارتفع عدد النقاط بعد النقاط؟ هل تم إعادة التأهيل بعد النموذج؟

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(بنيها)

### 第 1 步: أقل إطار تقييم

تعريف الاختصار الأساسي. مثال استخدام للتقييم يحتوي على إدخال وتوقعات إخراج والمعطيات القابلة للاختيار.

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

### 第2 步:评分函数(خطوة 2: تسجيل الوظائف)

实现精确匹配、词元 F1(Token F1) وم模拟大语言模型裁判评分器──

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

### 第 3 步:ELO 评分系统(الخطوة 3: نظام التصنيف ELO)

实现带 ELO 更新成对比较──这是 Chatbot Arena المستخدمة لإعطاء النموذج الترتيب نظام──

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

### 第 4 步:计算困惑度(خطوة 4: الحسابات المرتبطة بالتحيرات)

استخدام كلمة تعدد المرجعات حساب مشوشة. في الواقع، هذه العوامل تأتي من النموذج من القيمة المنطقية.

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

### 第 5 步:汇总结果(خطوة 5: النتائج المجمعة)

计算一次评估运行的汇总计:平均值,中位数, 给定值下通过率,以及按指标细分的结果.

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

### 第6 步:运行完整流水线(خطوة 6: تشغيل خط الأنابيب الكامل)

连接所有组件:定义任务、创建测试用例、模拟两个模型、运行评估、从成对比计算 ELO,并印出排行榜──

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

好模型给出精确答案,差模型给出冗长改写;;精确匹配会严重惩罚冗长模型,词元F1 和大语言模型裁判则更宽容;;

### 第7 步: إيلو 锦标赛(الخطوة 7: بطولة إيلو)

تم إجراء مقارنة بين النماذج في عدة دورات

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

### 第8 步:困惑度比较(خطوة 8: الارتباك المقارنة)

تحيرات النموذج مقارنة مع مستوى الجودة المختلفة

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(استعمل ذلك)

### الـ"م-تقييم" (EleutherAI)

في أي نموذج على أداء أدوات قياسية لتحقيق الاختبار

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

يستخدم في تقييم تعريفات التجربة في YAML، ويعمل على العديد من مقدمي الخدمات.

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

### استخدام راغاس  تقييم راغ(RAGAS لتقييم راغ)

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

راغاس: قياس الجوانب العامة لتقييم الخسائر: هل تستند الإجابة على النموذج على ما ورد في المقالة السابقة، وليس فقط في المعنى المجرد

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-eval-designer.md`، هي كلمة نصيحة قابلة للاستعادة، يمكن تصميمها لأي مهمة لتقييم نفسها. بعد تقديم وصف مهمة، فإنها تولد حالة تجربة، وظيفة تقييم وتوصيات قيمة من خلال أو الفشل.

本课还产出 `outputs/skill-llm-evaluation.md`، وهو إطار قرار يمكن اختيار استراتيجية تقييم مناسبة بناء على نوع المهام والمدفوعات والتأخير المتطلبات.

## 练习(تمارين)

1. 添加一致性(一致性) 评分器,让模型对同一输入运行 5 مرات,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度) 设置过高问题──

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) و وزنها.

3. لغرض مهمة محددة بناء مجموعة تقييم:把邮件分成5类.

4. 实现污染检查: إعطاء مجموعة مقالات التقييم ومواد التدريب، ومعرفة كمية نسبة مقالات التقييم التي يتم فيها التقييم أو إعادة كتابة مقالات تقريرية في بيانات التدريب.

5. 构建模型差异(Model Diff) 工具── أعطى نتائج تقييم إصدارين من النموذج، لتعرف على أي حالات استخدام محددة تحسنت، والتي تدهورت، والتي لم تتغير.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300):ملف 论文، على الرغم من أن الاختبار قد تم، فإنه لا يزال يحتوي على أكبر عدد من المشاركات لغوية
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)OpenAI's HumanEval 论文، وضع طريقة لتقييم إنتاج الكود
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685): نظام التحليل باستخدام نموذج لغة كبيرة لتقييم نموذج لغة كبيرة، والتي تتضمن اكتشاف التفاوتات الموضعية والمتفاوتات المزدوجة
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)-- تمتلك أكثر من 200 مليون مرة من التصويت منصة مقارنة النماذج، وهي أيضا أكثر المشهد الحقيقية ثقة في قائمة النماذج اللغوية الكبرى.
