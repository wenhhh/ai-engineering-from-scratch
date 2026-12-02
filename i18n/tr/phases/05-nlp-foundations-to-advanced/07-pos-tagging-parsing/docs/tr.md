# 词性标注与句法解析(POS Etiketleme ve Sintiksel Parsing)

> 语法 bir zamanlar önemsizdi, sonra her LLM 流水线都需要验证结构化提取, it again came back.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(Problem)

Bölüm 1: Sözcükler:`running`Evet, bu bir şey.`run`Bilmiyorum .`better`Evet, bu da bir şey.`good`- Evet.

Bu cümle arkasında bir bütünü vardır. Sözcük etiketi. Konuşmanın bir parçası olan etiketleme. Sözcüklerin ayrımı. Sözcüklerin ayrımı. Sözcüklerin ayrımı. Sözcüklerin ayrımı.

应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树)──LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

Bu değerler, tanınmak için kullanılması gereken bir alanın nasıl, nasıl ve ne zaman gerçekleşmesi gerektiğini anlatıyor.

## 概念(Konsep)

**词性标注（POS tagging）**"Her kelime için işaretler".**Penn Treebank（PTB）**Etiketler koleksiyonu İngilizce olarak kabul edilir. 36 tane etikette bulunur.`NN`Sadece birkaç kelime,`NNS`"Sadece bir tane"`NNP`Sadece birkaç isim için,`VBD`Geçmiş kelimeler için,`VBZ`Üçüncü kişi isimleri:**通用依存（Universal Dependencies，UD）**Etiketler toplamı daha kaba, toplamda 17 etiket, ve dil ile ilişkisi yoktur, artık跨语言工作的默认选择了──

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**Bir ağaçtan oluşur, iki türden oluşur:

- **成分句法解析（Constituency parsing）。**Nöbet: Nöbet: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama, Çeviri: Kısıtlama
- **依存句法解析（Dependency parsing）。**Her kelime bir buna bağlı merkez kelimesi vardır (Üst kelime),并以语法关系标记──输出一棵树,每条边是(中心词,依赖词,关系) 三元组──

依存解析 2010'larda yenildi, çünkü farklı dillere, özellikle de özgürlük kelimesi için doğal olarak yayılabilir.

```
running 是 ROOT
cats 是 running 的 nsubj
were 是 running 的 aux
at 是 running 的 prep
3pm 是 at 的 pobj
```

```figure
pos-tagger
```

```figure
dependency-arcs
```

## 动手实现(Build It)

### 步骤 1: en fazla sıklık 标签基线(En sıklıklı etiket tabanı)

En basit kullanılabilir kelime etiketleme cihazı:

```python
from collections import Counter, defaultdict


def train_mft(train_examples):
    word_tag_counts = defaultdict(Counter)
    all_tags = Counter()
    for tokens, tags in train_examples:
        for token, tag in zip(tokens, tags):
            word_tag_counts[token.lower()][tag] += 1
            all_tags[tag] += 1
    word_best = {w: c.most_common(1)[0][0] for w, c in word_tag_counts.items()}
    default_tag = all_tags.most_common(1)[0][0]
    return word_best, default_tag


def predict_mft(tokens, word_best, default_tag):
    return [word_best.get(t.lower(), default_tag) for t in tokens]
```

Brown'da bu temel doğruluk oranı %85 civarında.

### 步骤 2:二元 HMM 标注器(Bigram HMM etiketlemeci)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

İki tablo kullanın: transfer probability, yani bir etiket üzerinde mevcut bir etiket üzerinde olasılık; gönderme olasılığı, yani bir etiket üzerinde kullanılan 解码 kullanın.

```python
import math


def train_hmm(train_examples, alpha=0.01):
    transitions = defaultdict(Counter)
    emissions = defaultdict(Counter)
    tags = set()
    vocab = set()

    for tokens, ts in train_examples:
        prev = "<BOS>"
        for token, tag in zip(tokens, ts):
            transitions[prev][tag] += 1
            emissions[tag][token.lower()] += 1
            tags.add(tag)
            vocab.add(token.lower())
            prev = tag
        transitions[prev]["<EOS>"] += 1

    return transitions, emissions, tags, vocab


def log_prob(table, given, key, smooth_denom, alpha):
    return math.log((table[given].get(key, 0) + alpha) / smooth_denom)


def viterbi(tokens, transitions, emissions, tags, vocab, alpha=0.01):
    tags_list = list(tags)
    n = len(tokens)
    V = [[0.0] * len(tags_list) for _ in range(n)]
    back = [[0] * len(tags_list) for _ in range(n)]

    for j, tag in enumerate(tags_list):
        em_denom = sum(emissions[tag].values()) + alpha * (len(vocab) + 1)
        tr_denom = sum(transitions["<BOS>"].values()) + alpha * (len(tags_list) + 1)
        tr = log_prob(transitions, "<BOS>", tag, tr_denom, alpha)
        em = log_prob(emissions, tag, tokens[0].lower(), em_denom, alpha)
        V[0][j] = tr + em
        back[0][j] = 0

    for i in range(1, n):
        for j, tag in enumerate(tags_list):
            em_denom = sum(emissions[tag].values()) + alpha * (len(vocab) + 1)
            em = log_prob(emissions, tag, tokens[i].lower(), em_denom, alpha)
            best_prev = 0
            best_score = -1e30
            for k, prev_tag in enumerate(tags_list):
                tr_denom = sum(transitions[prev_tag].values()) + alpha * (len(tags_list) + 1)
                tr = log_prob(transitions, prev_tag, tag, tr_denom, alpha)
                score = V[i - 1][k] + tr + em
                if score > best_score:
                    best_score = score
                    best_prev = k
            V[i][j] = best_score
            back[i][j] = best_prev

    last_best = max(range(len(tags_list)), key=lambda j: V[n - 1][j])
    path = [last_best]
    for i in range(n - 1, 0, -1):
        path.append(back[i][path[-1]])
    return [tags_list[j] for j in reversed(path)]
```

HMM'nin %93% doğruluk oranına ulaştığı için %85'ten %93%'e kadar yükseldi.`DET NOUN`常见,而 `NOUN DET`Görüyorum.

### 步骤 3:现代标注器为何更好(Neden modern etiketçiler bunu yendi)

Değişiklik ve yayılma olasılığı yerleşik ve algılanamıyor.`saw`Bir bakış satın aldım. Bir tane tane tane aldım. Bir tane tane gördüm. Bir tane tane gördüm. Bir tane gördüm. Bir tane gördüm.

Bu görev için üst sınır, Penn Treebank'ta yapay işçi belirleyiciler tarafından belirlenmiştir.

### 步骤 4: dependency analysis概述 (Bayanlık analiz çizelgesi)

Yurafsky ve Martin'in iki tür geleneksel yöntemleri öğrenmesi gerekir:

- **基于转移（Transition-based）**Çözücü:读取词元,移进,再通过创建弧的归约动作处理──贪心解码速度快──经典实现是马尔特帕尔塞,现代神经版本是陈与曼宁的转移式解析器──
- **基于图（Graph-based）**解析器,如Eisner 算法、Dozat-Manning 双仿射(Biaffine) modeli,为所有可能的中心词依词边评分,再选择最大生成树 (最大生成树) ∼ Maksimum uzantı ağacı) ∼速度较慢,但准确率更高──

Çoğu uygulama çalışmaları doğrudan spacy'yi kullanmak için kullanılır:

```python
import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("The cats were running at 3pm.")
for token in doc:
    print(f"{token.text:10s} tag={token.tag_:5s} pos={token.pos_:6s} dep={token.dep_:10s} head={token.head.text}")
```

```
The        tag=DT    pos=DET    dep=det        head=cats
cats       tag=NNS   pos=NOUN   dep=nsubj      head=running
were       tag=VBD   pos=AUX    dep=aux        head=running
running    tag=VBG   pos=VERB   dep=ROOT       head=running
at         tag=IN    pos=ADP    dep=prep       head=running
3pm        tag=NN    pos=NOUN   dep=pobj       head=at
.          tag=.     pos=PUNCT  dep=punct      head=running
```

Aşağıdan yukarıya kadar oku`dep`列,句子的语法结构已清楚了──

## 实际应用(Use It)

Her türlü NLP üretimi 库都将词性与依赖解析器作为标准流水线的一部分提供──

- **spaCy**(`en_core_web_sm`- Ne ?`md`- Ne ?`lg`- Ne ?`trf`): 快速、准确,与分词、NER、词形还原集成──`token.tag_`Evet, Penn 标签,`token.pos_`Evet, evet.`token.dep_`Bu bağımlılık.
- **Stanford NLP（stanza）**Stanford'un CoreNLP'den sonraki proje, 60+ dilde en gelişmiş seviyeye ulaştı.
- **trankit**Transformer'a dayalı, yüksek oranlı.
- **NLTK**- ...`pos_tag`❖ kullanılabilir ama daha yavaş ❖ eski, eğitim için uygun ❖

### 2026 yıl hâlâ önemli kullanımlı yerlerde (Yani 2026)

- **词形还原（Lemmatization）。**İlk ders: "Düzgün bir şekilde yeniden oluşmak için, sözcük biçimi gerekir, hep böyle"...
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子遵守语法约束,如主谓一致、必修语──
- **基于方面的情感分析（Aspect-based sentiment）。**依存解析 size hangi isimleri değiştirdiğini söyler.
- **查询理解（Query understanding）。**Filmler yönetilen Wes Anderson'ın Bill Murray'de oynadığı (Wes Anderson 执导、Bill Murray 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**UD 标签和依赖与语言无关, bu nedenle yeni diller üzerinde sı sıçrıntılı yapılandırma analizleri yapılabilir.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典,仍能完成超乎预期的工作──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-grammar-pipeline.md`- ...

```markdown
---
name: grammar-pipeline
description: 为下游 NLP 任务设计传统词性（POS）与依存（Dependency）流水线。
version: 1.0.0
phase: 5
lesson: 07
tags: [nlp, pos, parsing]
---

根据下游任务（信息提取、改写验证、查询分解、词形还原），输出：

1. 标签集：纯英语旧流水线用 Penn Treebank，多语言或跨语言用 Universal Dependencies。
2. 库：多数生产场景用 spaCy，学术级多语言用 stanza，追求最高 UD 准确率用 trankit。给出具体模型 ID。
3. 集成模式：展示 3-5 行调用库并使用所需属性（`.pos_`、`.dep_`、`.head`）的代码。
4. 待测失效情况：名词与动词歧义（`saw`、`book`、`can`）及介词短语附着歧义（PP-attachment ambiguity）是经典陷阱。抽取 20 个输出人工检查。

拒绝推荐自行编写解析器。从零构建解析器是研究项目，不是应用任务。对使用词性标签却不处理大小写变体的流水线，指出其脆弱性。
```

## 练习(Eğitimler)

1. **简单。**Küçük etiket sözcükleri (NLTK'nin Brown 子集 gibi) üzerinde en sık kullanılan etiketleme metinleri, ölçüm bırakma cümlelerinin doğruluk oranı, testinin yaklaşık %85'i sonuçlar olarak gösterilmektedir.
2. **中等。**訓練上述二元 HMM, rapor her etiket kesinlik oranı ve çağırma oranı──HMM en kolay karıştığı etiketler hangileri?
3. **困难。**Bu, bir grup üzerinde değerlendirilmiş, 50 个工标注三元组 üzerinde değerlendirilmiş, genellikle yapay sözcüklerde görülmüş, yapay yapı ve省略主语

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读(Daha Fazla Okumak)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/)Konu: Sözcük ve çözme yetkisi
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/)Çeşitli dil çözücüler kullanımındaki跨语言标签集与树库集合──
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features)- ...`Token`暴露in her türünün pratik referansı
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf): Neural analizer'i ana makaleye yaymak
