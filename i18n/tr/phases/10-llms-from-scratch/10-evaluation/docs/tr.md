# 评估:基准测试、专项评估与 LM Harness(Bildiş: Benchmarks, Evals, LM Harness)

> 古德哈特定律 (Goodhart's Law): Bir ölçüm hedef olduğunda, artık iyi ölçüm değildir. Her ön kenar laboratuvarı, temel ölçüm testleri için kullanılır. Büyük çaplı çok görevli dil anlayışı (MMLU) ̇ %s devam ediyor.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 构建自定义评估框架(Evaluation Harness),对语言模型运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) neden 和, ön kenar modelini ayırt edemiyoruz
- kullanışlı bir uygulama için kullanılan bir araçtır.
-  Özel kullanım sahne tasarımı kendi kendini değerlendirme kitleri, sadece açık sıralamalara bağlı değil

## 问题(Problem)

MMLU 2020 yılında yayınlandı, 57 个学科的 15,908 道题を覆盖しています. Üç yıl içinde, ön kenar modeli bunu 和にさせています. GPT-4 得分 86.4%,Claude 3 Opus 得分 86.8%,Llama 3 405B 得分 88.6% ⋅ sıralama sırasındaki farklar, gerçek kapasite farkları değil, istatistik gürültüdür.

Bu modeller aynı zamanda 10 yaşındaki çocukların çözebilecekleri görevleri tamamlayamadı. MMLU'nun %88,7 puanı Claude 3.5 Sonnet'in başlangıçta "strawberry" içindeki harfleri sayamadı: Bu görev ne dünya bilgisi gerektirir, ne de düşünülmelidir, sadece harfler boyunca geçmelidir. HumanEval 164 tane test kodu üretir.

基准 test performansı ile gerçek güvenilirlik arasındaki fark, büyük dil modelinin değerlendirilmesinin temel sorudur. 基准 test size testdeki modelin performansı hakkında bilgi verir, ancak size belirli görevleriniz, veriler ve hatalar modunda nasıl performans göstereceğini söyleyemez.

Kendinizi değerlendirmek gerekir. Bu, temel testlerin kullanışsız olduğu için değil, başlangıç seçim modeline uygun olduğu için, ama nihai değerlendirmenin sizin yerleşim koşullarını doğru şekilde karşılaması gerektiği için.

## 概念(Konsep)

### 评估全景(Eval Landscape)

评估 üç sınıfta ayrılmıştır, maliyetleri ve sinyal kalitesi farklıdır.

**基准测试（Benchmark）**Bu testler, MMLU, HumanEval, SWE-bench, MATH,ARC ve HellaSwag gibi standartlaştırılmış testler gibi bir kitle oluşturur. Bu testlerin tümü aynı testler, örneklerle karşılaştırılabilir.

**自定义评估（Custom Eval）**Bu, belirli bir durum için yapılan test süsüdürleri oluşturur. Giriş, beklenen çıkış ve değerlendirme fonksiyonları tarafından tanımlanır.

**人工评估（Human Eval）**Ödemek için kullanılır. Faydacılık, doğruluk, akış ve güvenlik gibi standartlar ile yapılan değerlendirme modellerini çıkarmak. Otomatik değerlendirme başarısızlığı açılmış bir görev için altın standarttır. Chatbot Arena, 100'den fazla model için 200 milyondan fazla insan tercih oylaması toplamıştır.$0.10-$2.00) ve hız (((数小时到数天)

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

### 基准测试为何失效 (Bendmark neden kırılır)

Üç mekanizma, temel test oranlarının gerçek kapasiteyi yansıtmasını engelleyecektir.

**数据污染（Data Contamination）。**Trening dili, internetten alınan, temel konular da internette mevcuttur, bu nedenle modeller eğitim sırasında cevaplanmıştır.

**应试训练（Teaching to the Test）。**实验室为提高基准表现而优化训练数据混合比例―― eğer eğitim verilerinden% 5'i MMLU 风格的选择题,模型就会学会题型和答案分布――MMLU ise dört seçimi bir seçimi题――模型会学到答案在A/B/C/D 上大致均分布,即使不知道答案,这也可以提供帮助――

**饱和（Saturation）。**Tüm ön kenar modelleri bir kılavuzda 85-90%'e ulaştığında, bu kılavuz ayırt etme yeteneğini kaybeder. Geri kalan 10-15% sorunun farkı olabilir, yanlış işaretler veya soğuk alan bilgisi gerekir. MMLU %87'den %89'a yükseldiğinde, modelin iki soğuk konuyu daha iyi hatırladığı anlamına gelebilir.

### 困惑度:快速健康检查(Konuşma: Hızlı bir sağlık kontrolü)

困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难,

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, yani modelin her kelime konumundaki ortalama belirsizlik, 10 个选项中均选择──越低越好──GPT-2 在 WikiText-103 上的困惑度为 30,GPT-3 约20,Llama 3 8B 约为 7──

困惑度适合在同一测试集上比较模型,但也有盲点. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也不能说明命令遵循、推理过程或事实准确性. 困惑度也应将它视为合理性检查,而不是最终判断.

### Büyük dil模型裁判 (Hakim olarak)

Güçlü modellerle zayıf modellerin çıkışını değerlendiriyor. Düşünce çok basit: GPT-4o veya Claude Sonnet'in doğru, kullanışlı ve güvenliğe yönelik 1-5 dakika cevap vermesi. GPT-4o-mini kullanırken, her yargılama yaklaşık 0.01 dolar harcar, insan yargısının insan yargısına ilişkisi beklenmedik derecede yüksek, çoğu görevde yaklaşık %80'lik bir uyum oranı vardır.

评分提示词比模型本身更重要──含糊的提示词(为此回答评分) 产生较大的分数──带评分量表(Rubric) 的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得到3分......) 能产生一致、可复现的分数──

◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

### ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

Chatbot Arena'nın yöntemidir. Aynı öneride bulunan iki cevap için farklı modeller gösterir. İnsan veya büyük dil modelinin yargıçları tarafından seçilen daha iyi cevaplar kullanılır.

ELO'nun avantajları: Rating karşılaştırıldığında, mutlak değerlere göre daha güvenilir, bireysel bağımsız değerlendirmeler çıkışlarına göre, sadece daha az bir karşılaştırma gerekir. 2026 yılına kadar, Chatbot Arena  sıralama gösterir, en iyi GPT-4o、Claude 3.5 Sonnet 和 Gemini 1.5 Pro birbirlerinin arasındaki fark 20 以上の ELO 分──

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

### 评估框架(Eval Frameworks)

**lm-evaluation-harness**(EleutherAI): Standards open source assessment framework, support 200 多个基准测试──一条命令即可让任意 Hugging Face 模型运行 MMLU、HellaSwag、ARC等测试──Open LLM Leaderboard

**RAGAS**Bu nedenle, bu konularda, özellikle de, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, bu konularda, sorularda, sorularda, sorularda, sorularda, sorularda, sorularda, sorularda, sorularda, sorularda, sorularda, sorular, sorularda, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sorular, sor

**promptfoo**YAML'de test kullanım örneklerini tanımlamak, birçok model için çalışmak, geçmek veya başarısızlık raporları oluşturmak için uygundur.

### 构建自定义评估(Kustom Evals inşa etmek)

Bu, üretim için gerçek anlamlı bir değerlendirme.

1. **定义任务。**                                                                                                                                                                                                                                                              

2. **创建测试用例。**İlk biçim değerlendirmesi en az 50 kullanım örneği, üretim 200'den fazla kullanım örneği gerektirir. Her bir kullanım örneği bir (gönüllü, beklenen_ürüntü) durumdur.

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用 BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用F1──为多个标标加权组合──

4. **自动化。**Her değerlendirme, bir emirle yürütülmüştür, elden bir adım içermez.

5. **持续跟踪。**孤立的评估分数无意义,你需要趋势线―― 上次修改提示词后分数是否提高?

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(Build It)

### 第 1 步:最小评估框架(Adım 1: Minimum Eval Framework)

定義核心抽象──一例评估包含输入、预期输出和可选的元数据字典──评分器收取预测与参考答案,返回 0 到 1 之间的分数──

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

### 第 2 步:评分函数(Adım 2: Notlama Fonksiyonları)

实现精确匹配、词元 F1(Token F1) 和模拟 大语言模型裁判评分器──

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

### 第 3 步:ELO 评分系统(Adım 3: ELO derecelendirme sistemi)

实现带 ELO 更新成对比较──这是Chatbot Arena,模型排名系统──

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

### 第 4 步:计算困惑度(Adım 4: Kafasızlık Hesaplaması)

Sözcüklerin olasılık oranı hesaplanır. Gerçek kullanımda, bu olasılıklar modelin mantıksal değerlerinden gelir.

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

### 第 5 步:汇总结果(Adım 5: Toplam Sonuçlar)

計算一次评估运行的汇总计:均值、中位数、给定值下通过率,以及指标细分的结果──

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

### 第 6 步:运行完整流水线(Adım 6: Tam boru hattını çalıştır)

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

好模型给出精确答案,差模型给出冗长改写――精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容―― bu da gösterge seçimi önemiyi açıklıyor: Aynı modelin renkli veya kötü görünüşü, nasıl değerlendirilmesine bağlıdır.

### 第 7 步: ELO 锦标赛(Adım 7: ELO Turnuvası)

Bir çok döngü içinde model karşılaştırma yapıldı.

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

### 第8 步:困惑度比较(Adım 8: Kafası karışıklık karşılaştırma)

Farklı kalite seviyelerinin  model                                                                                                                                                                                                                                                          

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(Use It)

### değerlendirme aletleri (EleutherAI)

Önemli bir model üzerinde çalışmak için temel test standart araçları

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

YAML'de tanımlanan test, birçok hizmet sağlayıcısına uygulanmaktadır.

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

### kullanın RAGAS 评估 RAG(RAGAS for RAG evaluation)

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

RAGAS  Genel değerlendirme kayıplarının ölçüm yönü: Model yanıtının sadece soyut anlamda doğru olup olmadığını değil, araştırmaya başlayan aşağıdaki konuyla mı bağlıdır?

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-eval-designer.md`Bu, herhangi bir görev için tasarlanabilir bir özdeğerleme kitlesi olan bir tekrarlanabilir önerme kelimesidir.

本课还产出 `outputs/skill-llm-evaluation.md`Bu, görev türüne, bütçe ve gecikme gereksinimlerine göre uygun değerlendirme stratejisini seçebilecek bir karar çerçevesidir.

## 练习(Eğitimler)

1. 添加一致性(Konsisten) 评分器,让模型对同一输入运行 5次,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度──设置过高问题──

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) ve onun ağırlığı¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

3. Özel görevler için değerlendirme süsü: Postaları 5 sınıfa ayırmak. Sınır koşullarını içeren 100 farklı kullanım örneğini oluşturmak.

4.                                                                                                                                                                                                                                                               

5. 构建模型差异(Model Diff) 工具── iki model sürümünün değerlendirilmesinin sonuçlarını belirleyerek, hangi özel kullanım örneklerinin iyileştirildiğini, hangilarının azaldığını, hangilarının değişmediğini belirlemiştir.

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

## 延伸阅读(Daha Fazla Okumak)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)MMLU: 论文, test 和 olmasına rağmen, hala en büyük dil modelinin temel testi olarak alıntılanıyor
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)OpenAI'nin HumanEval makalesi, kod oluşturma değerlendirme yöntemini belirledi
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685)Sistemli analiz: Büyük dil modelini değerlendirmek için sistemli analiz, büyük dil modelinin yerini ve uzunluğu farkını içerir.
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)-- 2 milyon kez oy veren bir çok sayıda model karşılaştırma platformu, en güvenilir gerçek sahne büyük dil model sıralamasıdır.
