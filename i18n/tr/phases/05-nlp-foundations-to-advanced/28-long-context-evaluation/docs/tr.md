# 长上下文评估(Uzun bağlam değerlendirme):NIAH、RULER、LongBench、MRCR

> Gemini 3 Pro 标称 10M 词元上下文, ancak 1M 词元下,8 针 MRCR % 26.3 oranında düştü.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 23（分块策略 Chunking Strategies）
**Time:** 约 60 分钟

## 问题(Problem)

Model, 200 sayfalık bir sözleşme var, model, 1M 词元上下文を支持している.

Bu, 2026 yılındaki üst seviye kapasite farkıdır.

- **检索（大海捞针，单针）：**Ön kenar model en uzunluğu belirten önce mükemmellik yaklaşır.
- **多跳 / 聚合：**Çoğu model yaklaşık 128k'den fazla                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- **分散事实上的推理：**En başta başarısız olan görev.

Bu ders, her bir temelin neyi ölçtüğünü ve kendi alanınız için nasıl kendi kendini tanımladığını açıklar.

## 概念(Konsep)

![NIAH 基线、RULER 多任务与 LongBench 综合评估](../assets/long-context-eval.svg)

**大海捞针（Needle-in-a-Haystack，NIAH，2023）。**Bir gerçeği, örneğin 魔法文字は,长上下文中可控深度に置く,模型を探求させ,深度と長さの組み合わせを横断させ,                                                                                                                                                                                                                                          

**RULER（Nvidia，2024）。**Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvı: Çıvıvı: Çıvıvı: Çıvıvı: Çıvıvı: Çıvıvı: Çıvıvı: Çıvıvıvı: Çıvıvı: Çıvıvı: Çıvıvıvı: Çıvıvı: Çıvıvıvı: Çıvıvı: Çıvıvı: Çıvıvı: Çıvvıvı: Çvvvvvı: Çvvvvvvvvı: Çvvvvvvvvı: Çvvvvvvvvvvvı: Çvvvvvvvvvvı: Çvvvvvvvvvvı: Çvvvvvvvvvvvvvvvvı: Çvvvvvvvvvvvvvvvvvvı: Çvvvvvvvvvvvvvvvvvvvvvvı: Çvvvvvvvvvvvvvvvvvvvv

**LongBench v2（2024）。**503 道多项选择题,上下文为 8k2M个词,六类任务:单文档问答、多文档问答、长上下文习、长对话、代码仓库、长结构化数据──它是评估真实长上下文行为的生产基准──

**MRCR（多轮共指消解，Multi-Round Coreference Resolution）。**Büyük çaplı bir çok rotasyon, 8 ip, 24 ip ve 100 ip değişikliği, dikkat çekme öncesi modelin aynı anda ne kadar çok gerçeği ele alabileceğini ortaya koyuyor.

**NoLiMa。**非词汇针(Non-Lexical Needle)。目标事实与查询没有字面重叠,检索需要一步语义推理,比NIAH 更难──

**HELMET。**拼接多篇文档, herhangi bir soru sormak,测试选择性注意力──

**BABILong。**Bu yüzden, bu konuda bir şey yapmamalıyız.

### 实际应报告什么 (Gerçekten ne rapor edeceğimi)

- **标称上下文窗口（Advertised Context Window）。**规格表上的数字──
- **有效检索长度（Effective Retrieval Length）。**NIAH, belirli bir değerde, örneğin %90'da,
- **有效推理长度（Effective Reasoning Length）。**Çok atlama veya toplama görevleri aynı değer altında hala geçerken uzunluğu.
- **退化曲线（Degradation Curve）。**Görev tipi çizim doğruluk oranı aşağıdaki uzunluk değişim eğilimi ile birlikte

规格表应给两个数字:检索有效长度和推理有效长度――; 推理有效长度 genellikle sadece 2550% olarak adlandırılan pencerenin ︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-

```figure
gx-niah-decay
```

## 动手实现(Build It)

### 步骤 1: NIAH alanı için

参见 `code/main.py`Temel yapı aşağıda:

```python
def build_haystack(filler_text, needle, depth_ratio, total_tokens):
    if not (0.0 <= depth_ratio <= 1.0):
        raise ValueError(f"depth_ratio must be in [0, 1], got {depth_ratio}")
    if total_tokens <= 0:
        raise ValueError(f"total_tokens must be positive, got {total_tokens}")

    filler_tokens = tokenize(filler_text)
    needle_tokens = tokenize(needle)
    if not filler_tokens:
        raise ValueError("filler_text produced no tokens")

    # Repeat filler until long enough to fill the haystack body.
    body_len = max(total_tokens - len(needle_tokens), 0)
    while len(filler_tokens) < body_len:
        filler_tokens = filler_tokens + filler_tokens
    filler_tokens = filler_tokens[:body_len]

    insert_at = min(int(body_len * depth_ratio), body_len)
    haystack = filler_tokens[:insert_at] + needle_tokens + filler_tokens[insert_at:]
    return " ".join(haystack)


def score_niah(model, haystack, question, expected):
    answer = model.complete(f"Context: {haystack}\nQ: {question}\nA:", max_tokens=50)
    return 1 if expected.lower() in answer.lower() else 0
```

Çıkış`depth_ratio`∈ {0, 0.25, 0.5, 0.75, 1.0} × `total_tokens`∈ {1k, 4k, 16k, 64k}, 热力图, this is the target model of NIAH 评估卡──

### 步骤 2:多针变体(Multi-Iğne)

```python
def build_multi_needle(filler, needles, total_tokens):
    depths = [0.1, 0.4, 0.7]
    chunks = [filler[:int(total_tokens * 0.1)]]
    for depth, needle in zip(depths, needles):
        chunks.append(needle)
        next_chunk = filler[int(total_tokens * depth): int(total_tokens * (depth + 0.3))]
        chunks.append(next_chunk)
    return " ".join(chunks)
```

三魔术词是什么这样的问题要求找全三个──单针成功并不能预测多针成功──

### 步骤 3:多跳变量追踪(RULER 风格)

```python
haystack = """X1 = 42. ... (filler) ... X2 = X1 + 10. ... (filler) ... X3 = X2 * 2."""
question = "What is X3?"
```

Cevap: Üç değerlendirme adımıyla birleştirilmelidir.

### Çevre 4: LongBench v2 üzerinde çalışın

```python
from datasets import load_dataset
longbench = load_dataset("THUDM/LongBench-v2")

def eval_model_on_longbench(model, subset="single-doc-qa"):
    tasks = [x for x in longbench["test"] if x["task"] == subset]
    correct = 0
    for x in tasks:
        answer = model.complete(x["context"] + "\n\nQ: " + x["question"], max_tokens=20)
        if normalize(answer) == normalize(x["answer"]):
            correct += 1
    return correct / len(tasks)
```

Rapor sınıfı doğruluk oranı, büyük görev düzeyleri farkını örtüyor.

## Tuzaklar

- **仅 NIAH 评估。**NIAH'dan geçen 1M 词元, cannot explain多跳能力──始终运行 RULER 或自定义多跳测──
- **深度采样不充分。**许多实现只测试 depth=0.5──应测试 depth=0、0.25、0.5、0.75、1.0,因为中间迷失(Lost in the Middle)确实存在──
- **与填充文本的词汇重叠。**目標事實與填寫文本共享关键词 当,检索变得简单──使用 NoLiMa 风格的无重叠目标事实──
- **忽略延迟。**1M 词元提示的预填充(Prefill) 30120 秒必要──准确率 dışında, ayrıca ölçmek gerekir首词元延迟(Time-to-First-Token)。
- **供应商自报分数。**OpenAI, Google, Antropik, kendi oranlarını yayınlıyor.

## 实际应用(Use It)

2026 yılının teknolojisi:

| 场景 | 基准 |
|-----------|-----------|
| 快速合理性检查 | 自定义 NIAH，3 个深度 × 3 个长度 |
| 生产模型选择 | 目标长度上的 RULER（13 项任务） |
| 真实问答质量 | LongBench v2 单文档问答子集 |
| 多跳推理 | BABILong 或自定义变量追踪 |
| 对话 | 目标长度上的 MRCR 8 针 |
| 模型升级回归 | 固定内部 NIAH + RULER 测试工具，每个新模型都运行 |

Üretim deneyimi: NIAH'yi beklenen uzunlukta tamamlamak için bir tane daha düşünme görev testi yapmadan önce, güvenmeyin.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-long-context-eval.md`- ...

```markdown
---
name: long-context-eval
description: 为给定模型和用例设计长上下文评估组合。
version: 1.0.0
phase: 5
lesson: 28
tags: [nlp, long-context, evaluation]
---

给定目标模型、目标上下文长度和用例，输出：

1. 测试（Tests）。NIAH 深度 × 长度网格、RULER 多跳、自定义领域任务。
2. 采样（Sampling）。每个长度都测试深度 0、0.25、0.5、0.75、1.0。
3. 指标（Metrics）。检索通过率、推理通过率、首词元延迟、每次查询成本。
4. 截止点（Cutoff）。有效检索长度（90% 通过）和有效推理长度（70% 通过），两者都报告。
5. 回归（Regression）。固定测试工具，每次模型升级重跑，展示差值。

拒绝仅凭模型卡信任上下文窗口。对任何多跳工作负载拒绝仅做 NIAH 评估。拒绝把供应商自报的长上下文分数当作独立证据。
```

## 练习(Eğitimler)

1. **简单。**构建 3 个深度(0.25、0.5、0.75) × 3 个长度(1k、4k、16k) NIAH,任意模型运行中,将通过率绘成3×3热力图──
2. **中等。**加入 3针变体, ölçmek her uzunluk altında tüm 3针'in göstergesini, aynı uzunlukta tek bir针 geçiş oranı karşılaştırmak
3. **困难。**构建包含 3 跳、X1 → X2 → X3 变量追踪任务,嵌入 64k 填写文本──在三个前沿模型上测量准确率,报告各模型的有效推理长度──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NIAH | 大海捞针（Needle in a Haystack） | 在填充文本植入事实，让模型检索它。 |
| RULER | 强化版 NIAH | 检索、多跳、聚合、问答四类共 13 种任务。 |
| 有效上下文（Effective Context） | 实际容量 | 准确率仍高于阈值时的长度。 |
| 中间迷失（Lost in the Middle） | 深度偏差 | 模型对长输入中部内容关注不足。 |
| 多针（Multi-Needle） | 同时处理多个事实 | 植入多个目标，测试注意力分配，而不只是检索。 |
| MRCR | 多轮共指消解 | 8、24 或 100 针共指，揭示注意力饱和。 |
| NoLiMa | 非词汇针（Non-Lexical Needle） | 目标与查询没有字面词元重叠，需要推理。 |

## 延伸阅读(Daha Fazla Okumak)

- [Kamradt（2023）：大海捞针分析（Needle in a Haystack Analysis）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack):原始 NIAH 仓库。
- [Hsieh 等（2024）：RULER：长上下文语言模型的真实上下文有多大？（What's the Real Context Size of Your Long-Context LMs?）](https://arxiv.org/abs/2404.06654):多任务基准──
- [Bai 等（2024）：LongBench v2](https://arxiv.org/abs/2412.15204)Bu yüzden, bu durumun bir sonucu olarak ortaya çıkması gerekiyor.
- [Modarressi 等（2024）：NoLiMa：非词汇针（Non-Lexical Needles）](https://arxiv.org/abs/2404.06666)Daha zor bir görev.
- [Kuratov 等（2024）：BABILong](https://arxiv.org/abs/2406.10149)Büyük denizde bir düşünce.
- [Liu 等（2024）：中间迷失：语言模型如何使用长上下文（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172):深度偏差论文──
