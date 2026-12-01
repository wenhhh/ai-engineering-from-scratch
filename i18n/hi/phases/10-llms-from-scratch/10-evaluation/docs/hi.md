# 评估:基准测试、专项评估与 LM Harness(मूल्यांकनः बेंचमार्क, Evals, LM Harness)

> 古德哈特定律 (古德哈特定律) गुडहार्ट का नियमः जब एक माप लक्ष्य बन जाता है, तो यह अच्छा माप नहीं होता है। प्रत्येक अग्रणी प्रयोगशाला में बड़े पैमाने पर बहु-कार्य भाषा समझ के लिए एक लक्ष्य है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 构建自定义评估框架(Evaluation Harness),对语言模型运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) क्यों प्रवृत्ति和, असमर्थ भेद पूर्वोत्तर मॉडल
- प्रयोग恰当的指标实现任务专用评估:精确匹配) 、F1、双语评估替补 (Bilingual Evaluation Understudy,BLEU)及大语言模型裁判 (LLM-as-Judge) 评分
-  अपने विशिष्ट उपयोग के लिए दृश्य डिजाइन स्व-परिभाषित मूल्यांकन सेट, न कि सिर्फ सार्वजनिक रैंकिंग पर निर्भर

## 问题(प्रश्न)

एमएमएलयू 2020 में प्रकाशित हुआ, जिसमें 57 个学科 के 15,908 题 शामिल थे। तीन वर्षों में, अग्रणी मॉडल इसे प्रवृत्ति में लाने में मदद करता है।

इस बीच, ये मॉडल 10 साल के बच्चे के लिए एक समाधान के लिए काम नहीं कर सकते हैं। एमएमएलयू ने क्लाउड 3.5 सोनट के 88.7% अंक प्राप्त किए। यह काम "स्ट्रॉबेरी" में अक्षरों को गिनने में असमर्थ था। इस कार्य को दुनिया के ज्ञान की आवश्यकता नहीं थी, न ही तर्क की आवश्यकता थी, केवल वर्ण-विशिष्ट के माध्यम से। मानव-आधारित 164 तरीके से परीक्षण कोड उत्पन्न करने के लिए उपयोग किया गया था।

基准 परीक्षण प्रदर्शन और वास्तविक विश्वसनीयता के बीच अंतर, बड़े भाषा मॉडल (Large Language Model,LLM) मूल्यांकन का मूल प्रश्न है। 基准 परीक्षण आपको बताता है कि उस परीक्षण पर मॉडल कैसा प्रदर्शन करेगा, लेकिन यह लगभग नहीं बता सकता कि यह आपके विशिष्ट कार्यों, डेटा और दोष मोड में कैसे प्रदर्शन करेगा। ◊ यदि आप एक ग्राहक मशीन का निर्माण करते हैं, तो एमएमएलयू कोई संबंध नहीं रखता है। ◊ यदि आप एक प्रोग्रामिंग सहायक, मानव युग का निर्माण करते हैं, तो केवल कार्यक्षमता के स्तर को कवर करता है, तो मॉडल को संशोधित करने, पुनः निर्माण या फ़ाइलों के माध्यम से कोड व्याख्या करने की क्षमता को समझाया नहीं जा सकता है।

आपको स्वयं की परिभाषा मूल्यांकन की आवश्यकता है। यह इसलिए नहीं है क्योंकि आधारभूत परीक्षण बेकार हैं, वे प्रारंभिक चयन मॉडल के लिए उपयुक्त हैं; बल्कि इसलिए है क्योंकि अंतिम मूल्यांकन को आपके तैनाती की शर्तों से सटीक रूप से मेल खाना चाहिए।

## 概念(कन्सेप्ट)

### 评估全景(ईवल परिदृश्य)

 मूल्यांकन तीन श्रेणियों में विभाजित है, जिनमें लागत और संकेत गुणवत्ता भिन्न होती है।

**基准测试（Benchmark）**यह एक मानक परीक्षण सेट है, जैसे कि MMLU, मानव स्तर, SWE-बेंच, मैथ, एआरसी और हेलास्वाग। यह एक आदर्श है जो एक ही परीक्षण सेट का उपयोग करता है, जो एक मॉडल की तुलना कर सकता है। यह एक आदर्श है।

**自定义评估（Custom Eval）**यह आपके विशिष्ट परिदृश्य के लिए निर्मित परीक्षण सेट है। इनपुट, अपेक्षित आउटपुट और रेटिंग फ़ंक्शन को आप परिभाषित करते हैं।

**人工评估（Human Eval）**उपयोग भुगतान मार्कर, उपयोगिता, सटीकता, प्रवाह और सुरक्षा आदि मानकों के आधार पर निर्णय मॉडल आउटपुट। स्वचालित मूल्यांकन विफलता के लिए, यह एक स्वर्ण मानक है। चैटबॉट एरेना ने 100 से अधिक मॉडल के लिए 200 मिलियन से अधिक मानव वरीयता वोटों को एकत्र किया है।$0.10-$2.00) और गति ((数小时到数天) 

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

### 基准测试为何失效 (क्यों बेंचमार्क टूटते हैं)

तीन तंत्र इस बात को रोकेंगे कि मूलभूत परीक्षण की संख्या वास्तविक क्षमता को प्रतिबिंबित नहीं करती है।

**数据污染（Data Contamination）。**प्रशिक्षण की सामग्री इंटरनेट से प्राप्त होती है, आधारभूत विषय भी इंटरनेट पर मौजूद हैं, इसलिए मॉडल प्रशिक्षण में देखा गया है। यह पारंपरिक अर्थ में धोखा नहीं है, प्रयोग कक्षों ने जानबूझकर आधारभूत डेटा में शामिल नहीं किया है; लेकिन नेटवर्क आकार के लिए इसे लगभग बाहर रखा जा सकता है।

**应试训练（Teaching to the Test）。**实验室以提高基准表现而优化训练数据混合比例── यदि प्रशिक्षण डेटा का 5% MMLU 风格的选择题,模型就会学会题型和答案分布──MMLU是四选一选择题──模型会学到答案在A/B/C/D上大致均分布,即使不知道答案,也可以提供帮助──

**饱和（Saturation）。**जब सभी अग्रिम मॉडल किसी एक आधार पर 85-90% तक पहुंचते हैं, तो उस आधार पर भेदभाव क्षमता खो जाती है। शेष 10-15% प्रश्नों में मतभेद हो सकते हैं, गलत अंकन की आवश्यकता हो सकती है, या ठंडे क्षेत्र के ज्ञान की आवश्यकता हो सकती है। एमएमएलयू 87% से बढ़कर 89% हो सकती है, जिसका अर्थ है कि मॉडल दो ठंडे प्रश्नों को याद रखता है, और अधिक बुद्धिमान नहीं होता है।

### 困惑度:快速健康检查(भ्रमितता: एक त्वरित स्वास्थ्य जांच)

困惑度, (PPL) एक स्ट्रिंग शब्द के लिए एक मॉडल का माप करने के लिए एक मॉडल है।

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, जिसका अर्थ है कि प्रत्येक शब्द की स्थिति पर मॉडल का औसत अनिश्चितता, 10 个选项中均选择──越低越好──GPT-2 在 WikiText-103 上的困惑度为 30,GPT-3 约20,Llama 3 8B 约为 7──

困惑度适合在同一测试集上比较模型,但也有盲点. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也不能说明命令遵循,推理过程或事实准确性. 困惑度也应将它视为合理性检查,而不是最终判断.

### 大语言模型裁判 (LLM-जैसे-न्यायाधीश)

मजबूत मॉडल के साथ कमजोर मॉडल के आउटपुट का आकलन करना बहुत सरल हैः GPT-4o या क्लाउड सोनेट को सटीकता, उपयोगिता और सुरक्षा पर 1-5 分 तक उत्तर देने दें। GPT-4o-मिनी का उपयोग करते समय, प्रति निर्णय लगभग $0.01 खर्च होता है, मानव निर्णय से संबंधितता अप्रत्याशित रूप से उच्च होती है, अधिकांश कार्यों में लगभग 80% की संगतता होती है।

评分提示词比模型本身更重要──含糊的提示词(为此回答评分) 产生较大的分数──带评分量表(Rubric) 的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得到3分......) 能产生一致、可复现的分数──

故障模式:裁判模型会表现出位置偏差 (स्थिति偏差,成对比较中偏爱第一个回答) 冗长偏差 (Verbosity bias,偏爱较长回答) 及自我偏好 (自我偏好) 自我偏好 (自我偏好) 自我偏好 (स्वयं-अभिधान, GPT-4 给自己的输出打分高于同质量的 क्लाउड 输出) ◊缓解方法:随机化顺序、按长度归结,并使用不同于被评估模型的裁判――

### ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

यह चैटबॉट एरेना का तरीका है। एक ही टिप्पणियों के दो उत्तरों के लिए दो अलग-अलग मॉडल का प्रदर्शन करें, मानव या बड़े भाषा मॉडल न्यायाधीश द्वारा बेहतर उत्तर चुना गया है।

ELO के फायदेः रेटिंग की तुलना में रेटिंग अधिक विश्वसनीय है, इसे व्यक्तिगत स्वतंत्र रेटिंग आउटपुट की तुलना में, केवल कम तुलना की आवश्यकता है।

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

### 评估框架(समान ढांचे)

**lm-evaluation-harness**(EleutherAI): मानक खुला स्रोत मूल्यांकन ढांचा, समर्थन 200 多个基准测试――一条命令即可让任意 Hugging Face 模型运行 MMLU、HellaSwag、ARC等测试――Open LLM Leaderboard इसका उपयोग मूल्यांकन हेतु करें――

**RAGAS**विशेष रूप से, यह एक महत्वपूर्ण विषय है, जो एक महत्वपूर्ण विषय है, और यह एक महत्वपूर्ण विषय है।

**promptfoo**:配置驱动的提示词工程评估── यॅमएल में परिभाषित परीक्षण उपयोग उदाहरण, कई मॉडल के संचालन पर, पारित या विफल रिपोर्ट── यह सुझाव शब्द वापसी परीक्षण के लिए उपयुक्त है, यह सुनिश्चित करने के लिए कि提示词修改不会破坏已有的测试用例──

### 构建自定义评估(निर्माण कस्टम ईवल)

यह उत्पादन के लिए वास्तविक अर्थपूर्ण मूल्यांकन के लिए हैः

1. **定义任务。**                                                                                                                                                                                                                                                              

2. **创建测试用例。**मूल प्रकार का मूल्यांकन कम से कम 50 उपयोगिताओं की आवश्यकता होती है, उत्पादन की आवश्यकता होती है 200 से अधिक। प्रत्येक उपयोगिता एक (इनपुट, अपेक्षित_आउटपुट) है।

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用 BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用 F1──为多个指标加权组合──

4. **自动化。**प्रत्येक मूल्यांकन एक आदेश के माध्यम से किया जाता है, जिसमें कोई भी कदम नहीं है।

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线――上次修改提示词后分数是否提高?切换模型后是否退化?评估应与提示词一起进行版本管理――

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(यह निर्माण)

### 第 1 步: न्यूनतम मूल्यांकन फ्रेमवर्क (स्टेप 1: न्यूनतम समकक्षता फ्रेमवर्क)

定义核心抽象── एक मूल्यांकन उपयोग उदाहरण जिसमें इनपुट, अपेक्षित आउटपुट और चयन योग्य युन डेटा लिबल्स शामिल हैं──评分机收取预测与参考答案,返回0到1 के बीच分数──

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

### 第 2 步:评分函数(चरण 2: स्कोरिंग फ़ंक्शन)

实现精确匹配、词元 F1(Token F1) तथा模拟大语言模型裁判评分器──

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

### 第 3 步:ELO 评分系统(चरण 3: ELO रेटिंग सिस्टम)

实现带 ELO 更新成对比较── यह चॅटबॉट एरेना मॉडल रैंकिंग प्रणाली है──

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

### 第 4 步:计算困惑度(चरण 4: भ्रम गणना)

प्रयोग शब्द की संभावना गणना उलझन में है। वास्तविक उपयोग में, ये संभावनाएं मॉडल के तर्कसंगत मूल्य से आती हैं।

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

### 第 5 步:汇总结果(चरण 5: समग्र परिणाम)

计算一次评估运行的汇总计:平均值,中位数,给定值下通过率,以及指标细分的结果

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

### 第 6 步:运行完整流水线(चरण 6: पूर्ण पाइपलाइन चलाएं)

连接所有组件:定义任务、创建测试用例、模拟两个模型、运行评估、从成对比计算 ELO,并印排行榜──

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

好模型给出精确答案,差模型给出冗长改写――精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容―― यह संकेतकों के चयन के महत्व को स्पष्ट करता हैः एक ही मॉडल अच्छा या बुरा दिखता है, यह आपके मूल्यांकन पर निर्भर करता है।

### 第 7 步:ईएलओ 锦标赛(चरण 7:ईएलओ टूर्नामेंट)

कई दौरों में मॉडल की तुलना की जाती है।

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

### 第8 步:困惑度比较(चरण 8: भ्रम तुलना)

विभिन्न गुणवत्ता स्तरों के मॉडल की तुलना में उलझन

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(इसे उपयोग करें)

### i-मूल्यांकन-हार्नेस (EleutherAI)

किसी भी मॉडल पर चलाने के लिए मानक उपकरण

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

### शीघ्रfoo

प्रयोग में सुझाव शब्द इंजीनियरिंग के विन्यास ड्राइवर मूल्यांकन।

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

### 使用 RAGAS 评估 RAG(RAGAS RAG मूल्यांकन के लिए)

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

RAGAS  आम मूल्यांकन में चूक के पहलुओं को मापने के लिएः मॉडल उत्तर क्या केवल अमूर्त अर्थ में सही है या नहीं, बल्कि ऊपर से नीचे के संदर्भ में आधारित है।

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-eval-designer.md`, यह एक दोहराया जा सकता है सुझाव शब्द, जो किसी भी कार्य के लिए डिज़ाइन किया जा सकता है स्व-परिभाषित मूल्यांकन सेट।

本课还产出 `outputs/skill-llm-evaluation.md`, यह एक निर्णय ढांचा है, जो कार्य प्रकार, बजट और देरी की आवश्यकताओं के आधार पर उचित मूल्यांकन रणनीति चुन सकता है।

## 练习(अनुশীলन)

1. 添加一致性(一致性) 评分器,让模型对同一输入运行 5次,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度) सेट अति उच्च प्रश्न──

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) और उसके वजन── F1 权重时排行榜 में बदलाव के साथ सटीक匹配权重 में भारी वृद्धि की तुलना में

3. ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

4.  प्रदूषण जांच को प्राप्त करना: निर्धारित मूल्यांकन विषयों के सेट और प्रशिक्षण सामग्री, जांच के अनुपात के मूल्यांकन विषय या प्रशिक्षण डेटा में लगभग संशोधित किया गया है।

5. 构建模型差异(Model Diff) 工具── दो मॉडल संस्करणों के मूल्यांकन के परिणामों को निर्धारित करते हुए, यह पहचानते हुए कि कौन से विशिष्ट उपयोग के मामले सुधारित हैं, कौन से विघटित हैं, कौन से नहीं बदलते हैं। यह कोड अंतर है, मूल्यांकन में प्रतिबिंबित वस्तुओं के साथ तुलना करने के लिए, एक बार परिवर्तन को समझने के लिए उपयोगी या हानिकारक आवश्यक उपकरण है।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)MMLU 论文, यद्यपि परीक्षण किया गया है, यह अभी भी सबसे बड़ा भाषा मॉडल के आधार पर परीक्षण का उल्लेख है
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)OpenAI का HumanEval 论文, कोड उत्पन्न मूल्यांकन विधि स्थापित की
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685): बड़े भाषा मॉडल का मूल्यांकन करने के लिए प्रणालीगत विश्लेषण, जिसमें स्थान विसंगति और दीर्घ विसंगति का पता चलता है
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)-- ढ़ेर से अधिक 200 मिलियन मतदाताओं के साथ एक बहुभाषी मॉडल तुलना मंच है, जो सबसे विश्वसनीय वास्तविक परिदृश्यों की सूची है।
