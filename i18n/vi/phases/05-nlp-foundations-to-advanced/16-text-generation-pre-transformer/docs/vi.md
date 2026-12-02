# Transformer 之前的文本生成:N 元语法语言模型(Tổ biến trước khi chuyển biến  N-gram Language Models)

> Một từ để làm cho mô hình bất ngờ,说明 mô hình không đủ tốt.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 2 · 14（朴素贝叶斯 Naive Bayes）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Trong khi đó, các mô hình ngôn ngữ thông qua thống kê một từ liên kết trong`n-1`个词后面的频率来预测 下一个词――统计发现,猫 → sat 出现 47 次,猫 → 跳 出现 12 次,猫 → 冰箱 出现 0 次――归结后便得到概率分布──

Đây là mô hình ngôn ngữ N 元语法 (N-gram Language Model) từ năm 1980 đến năm 2015, nó hỗ trợ tất cả các bộ nhận dạng tiếng nói, kiểm tra chữ và hệ thống dịch thuật máy dựa trên ngôn ngữ ngắn.

Vấn đề thú vị nằm ở cách xử lý các n nguyên ngữ không được thấy. Mô hình tính toán nguyên thủy phân phối số không có xác suất, điều này sẽ gây ra hậu quả thảm họa: câu dài, hầu như mỗi câu dài ít nhất có chứa một chuỗi chưa thấy.

## 概念(The Concept)

![N 元语法模型：计数、平滑、生成](../assets/ngram.svg)

### 预测游戏(The Prediction Game)

Trước khi các cơ chế này xuất hiện, một thí nghiệm đã xác định được mô hình ngôn ngữ là gì.

Ước tính số lần không phải là chi tiết vô quan trọng. Chúng là mã hóa lại không mất văn bản: trao chuỗi số lần cho một người đoán hoàn toàn giống nhau, người khác có thể xây dựng lại mỗi chữ cái, vì ở mỗi vị trí đều chắc chắn biết được thứ tự đoán. Có thể sử dụng ít hơn các mã mã hóa lại thông tin, mỗi mã mang lại ít hơn thông tin, do đó số lượng số lượng đoán đưa ra giới hạn trên tiếng Anh.

Shannon đã thực hiện thí nghiệm này vào năm 1951, có một giá trị số vẫn ảnh hưởng đến lĩnh vực này.`log2(27) ≈ 4.75`Có 100 chữ cái trên các chữ cái dưới đây, kết quả nằm giữa mỗi chữ cái 0.6 đến 1.3 chữ cái giữa các chữ cái dưới đây. Trong tiếng Anh có khoảng 3/4 lựa chọn được giới hạn trên các chữ cái dưới đây. Trước khi bất kỳ mô hình nào có khả năng học ngôn ngữ, cấu trúc này đã được đo lường.

Mỗi mô hình ngôn ngữ sau đó là người chơi máy của trò chơi, mỗi số đánh giá trong bài học này là điểm số của trò chơi:

- **交叉熵损失（Cross-Entropy Loss）**là mô hình mã hóa số lượng bit trung bình cần thiết cho mỗi ký hiệu.
- **困惑度（Perplexity）** `2^bits`(hoặc `e^nats`), cho thấy mô hình hoàn thành đoán vẫn đối mặt với các yếu tố phân chia. Trong 27 ký hiệu, sự bối rối trên 27 ký hiệu; mỗi ký tự cần 1 比特 của người chơi, sự bối rối là 2.
- **上下文长度就是玩家的记忆。**Trí元语法模型的记忆只有两个词,Transformer使用了100K个词的记忆玩同一个游戏――规则从未改变,只是玩家变强了――

chú ý thay đổi đơn vị: trò chơi này theo chữ cái`log2`N = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n = n =`e^H`Như là tính toán riêng.`2^H`, hai quan điểm là cùng một phép đo, chỉ đơn vị khác nhau.

```figure
prediction-game
```

**N 元语法概率（N-gram Probability）：**`P(w_i | w_{i-n+1}, ..., w_{i-1})`❖ Đặt `n`, thường là 3 , 4 , theo số lượng tính toán:

```math
P(w \mid \text{context}) = \frac{\mathop{\mathrm{count}}(\text{context}, w)}{\mathop{\mathrm{count}}(\text{context})}
```

**零计数问题（Zero-Count Problem）。**Một nghiên cứu năm 2007 trên Brown 语料库 phát hiện ra rằng, ngay cả khi sử dụng mô hình ngôn ngữ bốn元, vẫn còn 30% ngôn ngữ bốn元 không xuất hiện trong các bài tập. Không làm trơn, không thể đánh giá trên bất kỳ văn bản thực nào.

**按复杂程度递增的平滑方法（Smoothing）：**

1. **拉普拉斯平滑（Laplace，加一）。**Đưa cho mỗi con số thêm 1... đơn giản, nhưng hiệu quả đối với những sự kiện hiếm gặp rất kém...
2. **Good-Turing。**Theo tần suất của tần suất, phân bổ chất lượng xác suất từ các sự kiện cao tần suất sang các sự kiện chưa thấy.
3. **插值（Interpolation）。**用可调权重组合 N 元语法、(N-1) 元语法等估值──
4. **回退（Backoff）。**Nếu N 元语法计数为零,就退回 (N-1) 元语法──Katz 回退会对此进行归结──
5. **绝对折扣（Absolute Discounting）。**Từ tất cả các tính toán giảm giá cố định`D`, phân bổ lại chất lượng xác suất phát hành cho các sự kiện chưa thấy.
6. **Kneser-Ney。**绝对折扣,加上对低阶模型的巧妙选择:使用*续接概率(延续概率) *,即一个词出现多少种上下文中,而不是原始频率──

Kneser-Ney's洞见很深刻──San Francisco是常见的二元语法──单词 Francisco 主要出现了San 之后──朴素绝对折扣会给Francisco 很高的概率,因为其计数很高──Kneser-Ney lưu ý Francisco chỉ xuất hiện trong một kiểu trên, do đó làm giảm tỷ lệ tiếp nối──结果是:

**评估：困惑度（Perplexity）。**Trong tập bài kiểm tra đã bỏ ra, tính toán mỗi từ có trung bình âm tính đối với số giống như, lấy lại chỉ số, càng thấp càng tốt, gây bối rối là 100, có nghĩa là mức độ bối rối của mô hình tương đương với sự lựa chọn trung bình giữa 100 từ.

```math
\text{perplexity} = \exp\left(-\frac{1}{N} \sum_i \log P(w_i \mid \text{context}_i)\right)
```

```figure
ngram-backoff
```

## 动手实现(Construit It)

### 步骤 1: 三元语法计数(Trigram Count)

```python
from collections import Counter, defaultdict


def train_ngram(corpus_tokens, n=3):
    ngrams = Counter()
    contexts = Counter()
    for sentence in corpus_tokens:
        padded = ["<s>"] * (n - 1) + sentence + ["</s>"]
        for i in range(len(padded) - n + 1):
            ctx = tuple(padded[i:i + n - 1])
            word = padded[i + n - 1]
            ngrams[ctx + (word,)] += 1
            contexts[ctx] += 1
    return ngrams, contexts


def raw_probability(ngrams, contexts, context, word):
    ctx = tuple(context)
    if contexts.get(ctx, 0) == 0:
        return 0.0
    return ngrams.get(ctx + (word,), 0) / contexts[ctx]
```

输入是分词后的句子列表,输出是 N 元语法计数和上下文计数──`<s>`和 `</s>`Đó là giới hạn của nó.

### 步骤 2: 拉普拉斯平滑(Laplace Smoothing)

```python
def laplace_probability(ngrams, contexts, vocab_size, context, word):
    ctx = tuple(context)
    numerator = ngrams.get(ctx + (word,), 0) + 1
    denominator = contexts.get(ctx, 0) + vocab_size
    return numerator / denominator
```

 Giúp cho mỗi số cộng 1. Mặc dù đạt được sự bình thường, nhưng phân bổ cho xác suất của các sự kiện chưa thấy chất lượng quá cao, cũng sẽ làm tổn hại cho các sự kiện được biết nhưng hiếm.

### 步骤 3:Kneser-Ney(二元语法、插值形式)

```python
def kneser_ney_bigram_model(corpus_tokens, discount=0.75):
    unigrams = Counter()
    bigrams = Counter()
    unigram_contexts = defaultdict(set)

    for sentence in corpus_tokens:
        padded = ["<s>"] + sentence + ["</s>"]
        for i, w in enumerate(padded):
            unigrams[w] += 1
            if i > 0:
                prev = padded[i - 1]
                bigrams[(prev, w)] += 1
                unigram_contexts[w].add(prev)

    total_unique_bigrams = sum(len(ctx_set) for ctx_set in unigram_contexts.values())
    continuation_prob = {
        w: len(ctx_set) / total_unique_bigrams for w, ctx_set in unigram_contexts.items()
    }

    context_totals = Counter()
    for (prev, w), count in bigrams.items():
        context_totals[prev] += count

    unique_follow = defaultdict(set)
    for (prev, w) in bigrams:
        unique_follow[prev].add(w)

    def prob(prev, w):
        count = bigrams.get((prev, w), 0)
        denom = context_totals.get(prev, 0)
        if denom == 0:
            return continuation_prob.get(w, 1e-9)
        first_term = max(count - discount, 0) / denom
        lambda_prev = discount * len(unique_follow[prev]) / denom
        return first_term + lambda_prev * continuation_prob.get(w, 1e-9)

    return prob
```

Có ba phần.`continuation_prob`捕获这个词出现了多少种不同上下文中, đây là sáng tạo của Kneser-Ney.`lambda_prev`là chất lượng xác suất của việc giảm giá, được sử dụng để tăng quyền trở lại.

### 步骤 4: thông qua采样生成文本(Mặt mẫu)

```python
import random


def generate(prob_fn, vocab, prefix, max_len=30, seed=0):
    rng = random.Random(seed)
    tokens = list(prefix)
    for _ in range(max_len):
        candidates = [(w, prob_fn(tokens[-1], w)) for w in vocab]
        total = sum(p for _, p in candidates)
        r = rng.random() * total
        acc = 0.0
        for w, p in candidates:
            acc += p
            if r <= acc:
                tokens.append(w)
                break
        if tokens[-1] == "</s>":
            break
    return tokens
```

Theo tỷ lệ tỷ lệ, các giống khác nhau sẽ có được các kết quả khác nhau. Để có được các kết quả tương tự như các khối tìm kiếm, bạn có thể chọn argmax, và thêm vào một số nhỏ tùy thuộc điều chỉnh, tức là nhiệt độ.

### 步骤 5:困惑度(Khác bối rối)

```python
import math


def perplexity(prob_fn, sentences):
    total_log_prob = 0.0
    total_tokens = 0
    for sentence in sentences:
        padded = ["<s>"] + sentence + ["</s>"]
        for i in range(1, len(padded)):
            p = prob_fn(padded[i - 1], padded[i])
            total_log_prob += math.log(max(p, 1e-12))
            total_tokens += 1
    return math.exp(-total_log_prob / total_tokens)
```

Trong bộ 语料库 Brown,调优良好的四元 KN 模型困惑度约为140──Transformer 语言模型在同一测试集上可达到1530──差距约为10倍,这是领域转向新方法的原因──

## 实际应用( Sử dụng nó)

- **经典 NLP 教学。**Đó là cách hiểu rõ ràng nhất về sự bối rối.
- **KenLM。**生产级 N 元语法库,在重视低延迟的语音和机器翻译系统中充当重评分器(Rescorer) 』
- **端侧自动补全（On-Device Autocomplete）。**Mô hình ngôn ngữ trong 键盘, cho đến nay.
- **基线（Baselines）。**Trong tuyên bố mô hình ngôn ngữ thần kinh hoạt động tốt trước khi,总必须先计算N 元语法语言模型的困惑度──如果Transformer 没有显著优于KN,就说明出问题──

## 交付成果(Ship It)

保存为 `outputs/prompt-lm-baseline.md`- Có thể là:

```markdown
---
name: lm-baseline
description: 在训练神经语言模型之前，构建可复现的 N 元语法语言模型基线。
phase: 5
lesson: 16
---

给定语料库和目标用途（预测下一个词、重评分、困惑度基线），输出：

1. N 元语法阶数（N-gram Order）。普通英语使用三元语法，语料库很大时使用四元语法，语音重评分使用五元语法。
2. 平滑（Smoothing）。默认使用改进 Kneser-Ney；拉普拉斯平滑仅用于教学。
3. 库（Library）。生产环境使用 `kenlm`，教学使用 `nltk.lm`，只有为了学习才自己实现。
4. 评估（Evaluation）。报告留出集困惑度，训练集与测试集保持一致的分词方式。

拒绝报告所比较系统使用不同分词方式计算出的困惑度：只有在分词完全相同时，困惑度数值才可比较。标注测试集的词表外词（OOV）比例；除非训练时预留特殊的 <UNK> 词元，否则 KN 对 OOV 的处理效果很差。
```

## 练习(Các bài tập)

1. **简单。**Trong tập hợp 1000 câu của Shakespeare 语料库 trên tập luyện mô hình ngôn ngữ tiếng Pháp, tạo ra 20 câu.
2. **中等。**Trong phân loại dữ liệu Shakespeare, để KN mô hình thực hiện sự bối rối tính toán, và so sánh với Lapras.
3. **困难。**构建三元语法拼写纠错器:给定拼错的词及其上下文,生成修正候选,按语言模型中的上下文概率排序──在公开的Birkbeck 拼写语料库上评估──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| N 元语法（N-gram） | 词序列 | 连续 `n` 个词元组成的序列。 |
| 平滑（Smoothing） | 避免零概率 | 重新分配概率质量，使未见事件获得非零概率。 |
| 困惑度（Perplexity） | 语言模型质量指标 | 在留出数据上计算 `exp(-average log-prob)`，越低越好。 |
| 回退（Backoff） | 退回较短上下文 | 三元语法计数为零时，使用二元语法。Katz 回退将其形式化。 |
| Kneser-Ney | 最好的 N 元语法平滑方法 | 绝对折扣加上用于低阶模型的续接概率。 |
| 续接概率（Continuation Probability） | KN 特有 | `P(w)` 按 `w` 出现的上下文数量加权，而不是按原始计数加权。 |
| 文本熵（Entropy of Text） | 每个符号的信息量 | 给定上下文，编码下一个符号所需的平均比特数。Shannon 在 1951 年对印刷英语的估计，使用最多 100 个字母的上下文，得到每字母 0.6–1.3 比特；这一测量早于任何模型。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Shannon（1951）：印刷英语的预测与熵（Prediction and Entropy of Printed English）](https://www.princeton.edu/~wbialek/rome/refs/shannon_51.pdf): Guess game experiment, đã định nghĩa tất cả các mô hình ngôn ngữ cho đến nay vẫn đang được tối ưu hóa.
- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 3 章，2026 年草稿](https://web.stanford.edu/~jurafsky/slp3/3.pdf)N 元语法语言模型与平滑方法的经典讲解──
- [Chen 与 Goodman（1998）：语言建模平滑技术的实证研究（An Empirical Study of Smoothing Techniques for Language Modeling）](https://dash.harvard.edu/handle/1/25104739)Định nghĩa: 确立 Kneser-Ney 为最佳N 元语法平滑方法的论文──
- [Kneser 与 Ney（1995）：M 元语法语言建模的改进回退方法（Improved Backing-off for M-gram Language Modeling）](https://ieeexplore.ieee.org/document/479394):原始 KN 论文。
- [KenLM](https://kheafield.com/code/kenlm/):快速的生产级 N 元语法语言模型,2026 年 vẫn được sử dụng trong ứng dụng nhạy cảm chậm.
