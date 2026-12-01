# 长上下文评估(लंबी संदर्भ मूल्यांकन):NIAH、RULER、LongBench、MRCR

> मिथुन 3 प्रो 标称 10M 词元上下文, लेकिन 1M 词元下,8 针 MRCR 得分降至 26.3%──标称不等于可用──长上下文评估告诉你部署模型的实际容量──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 23（分块策略 Chunking Strategies）
**Time:** 约 60 分钟

## 问题(प्रश्न)

आप एक 200 पृष्ठ अनुबंध है, मॉडल दावा समर्थन 1M 词元上下文──आप चिपका अनुबंध और पूछें终止条款是什么, मॉडल जवाब दिया, लेकिन कवर के आधार पर, क्योंकि समाप्ति条款 120k 词元 गहराई में स्थित है, मॉडल के वास्तविक ध्यान से परे स्थानों में स्थित है──

यह 2026 के लिए एक या 10 एम के लिए एक क्षमता अंतर है, वास्तव में केवल 60~70% उपलब्ध है, और यह कार्य पर निर्भर करता है।

- **检索（大海捞针，单针）：**पूर्वोत्तर मॉडल में अधिकतम लम्बाई से पहले पूर्णता के करीब आना
- **多跳 / 聚合：**बहुसंख्यक मॉडल लगभग 128 हजार से अधिक हैं।
- **分散事实上的推理：**अंतिम असफल मिशन

长上下文评估测量这些维度──本课说明各基准──它们实际测量什么,以及如何为您的领域构建自定义针测试──

## 概念(कन्सेप्ट)

![NIAH 基线、RULER 多任务与 LongBench 综合评估](../assets/long-context-eval.svg)

**大海捞针（Needle-in-a-Haystack，NIAH，2023）。**एक तथ्य को, उदाहरण के लिए,  जादू शब्द , पर रखा है नीचे के भीतर नियंत्रण की गहराई, चलो मॉडल जांच यह, पार गहराई और लंबाई के संयोजन में।

**RULER（Nvidia，2024）。**चार वर्ग共 13 类任务:检索(单键、多键、多值) 、多跳追踪(变量追踪) 聚合(常见词频) 、问答――上下文长度可配置为4k至128k以上,能揭示在NIAH 满分却在多跳失败的模型──2024年发布时,17 声称支持32k以上下文的模型,只有一半在32k 仍然保持质量──

**LongBench v2（2024）。**503 道多项选择题,上下文为8k2M个词,六类任务:单文档问答、多文档问答、长上下文学习、长对话、代码仓库、长结构化数据――यह वास्तविकता का आकलन करने के लिए है

**MRCR（多轮共指消解，Multi-Round Coreference Resolution）。**बड़े पैमाने पर कई चक्रों में 8 सुई, 24 सुई और 100 सुई के परिवर्तन होते हैं, जो ध्यान से पहले मॉडल को एक साथ कई तथ्यों को संभाल सकते हैं।

**NoLiMa。**非词汇针(Non-Lexical Needle)。 लक्ष्य तथ्य एवं पूछताछ कोई字面重叠 नहीं,检索需要一步语义推理,比NIAH 更难──

**HELMET。**拼接多篇文档,提出其中任意一篇问题,测试选择性注意力──

**BABILong。**️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ 

### 实际应报告什么(क्या वास्तव में रिपोर्ट करना है)

- **标称上下文窗口（Advertised Context Window）。**规格表上的数字──
- **有效检索长度（Effective Retrieval Length）。**NIAH में किसी न किसी मूल्य, उदाहरण के लिए 90%, नीचे अभी भी पारित लंबाई
- **有效推理长度（Effective Reasoning Length）。**दो कूद या जमा करने के लिए कार्य एक ही मूल्य के तहत पारित किया गया है।
- **退化曲线（Degradation Curve）。**按任务类型绘制准确率下文长度变化曲线与下文长度变化曲线

规格表应给两个数字:检索有效长度和推理有效长度―― 规格表应给两个数字:检索有效长度和推理有效长度―― 推理有效长度 आमतौर पर केवल 2550% के लिए ही नामित खिड़की का उपयोग किया जाता है।

```figure
gx-niah-decay
```

## 动手实现(यह निर्माण)

### 步骤 1: क्षेत्र के लिए NIAH

参见 `code/main.py`, बुनियादी संरचना इस प्रकार हैः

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

遍历 `depth_ratio`∈ {0, 0.25, 0.5, 0.75, 1.0} × `total_tokens`∈ {1k, 4k, 16k, 64k}, चित्रण热力图, यह就是目标模型的 NIAH 评估卡──

### 步骤 2:多针变体(बहु-नाल)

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

三魔词是什么 इस तरह के प्रश्न सभी तीनों को खोजने की आवश्यकता है।

### 步骤 3:多跳变量追踪(RULER 风格)

```python
haystack = """X1 = 42. ... (filler) ... X2 = X1 + 10. ... (filler) ... X3 = X2 * 2."""
question = "What is X3?"
```

答案需要串联三赋值步骤──前沿模型在128k 时,这里的准确率常常降至5070%──

### 步骤 4: आपके तकनीक पर चल रहा है LongBench v2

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

报告逐类准确率──汇总分数会掩盖很大的任务级差异──

## 陷(फंदा)

- **仅 NIAH 评估。**में 1M 词元通过 NIAH,无法说明多跳能力──始终运行 RULER 或自定义多跳试──
- **深度采样不充分。**许多实现只测试 depth=0.5──应测试 depth=0、0.25、0.5、0.75、1.0,因为中间迷失(中间迷失) 确实存在──
- **与填充文本的词汇重叠。**目標事實與填寫文本共享关键词时,检索变得简单──使用 NoLiMa 风格的无重叠目标事实──
- **忽略延迟。**1M 词元提示的预填充(Prefill) आवश्यकता 30120 秒──除准确率,还要测量首词元延迟(Time-to-First-Token)──
- **供应商自报分数。**OpenAI, गूगल, मानव विज्ञान अपने स्वयं के अंक प्रकाशित करते हैं।

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 场景 | 基准 |
|-----------|-----------|
| 快速合理性检查 | 自定义 NIAH，3 个深度 × 3 个长度 |
| 生产模型选择 | 目标长度上的 RULER（13 项任务） |
| 真实问答质量 | LongBench v2 单文档问答子集 |
| 多跳推理 | BABILong 或自定义变量追踪 |
| 对话 | 目标长度上的 MRCR 8 针 |
| 模型升级回归 | 固定内部 NIAH + RULER 测试工具，每个新模型都运行 |

उत्पादन अनुभव: अपेक्षित अवधि पर एनआईएएच पूरा करना एक अनुमानित कार्य परीक्षण से पहले, मत विश्वास करो

## 交付成果(जहाज यह)

保存为 `outputs/skill-long-context-eval.md`:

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

## 练习(अनुশীলन)

1. **简单。**构建 3 个深度(0.25、0.5、0.75) × 3 个长度(1k、4k、16k) का NIAH,任意模型运行, में पारित दर के रूप में चित्रित किया जाएगा 3×3 热力图。
2. **中等。**加入 3 सुई परिवर्तन, प्रत्येक लंबाई के नीचे मापें, समान लंबाई के एकल सुई पारित दर के साथ तुलना करें
3. **困难。**构建包含 3 跳、X1 → X2 → X3 के चर ट्रैकिंग मिशन, एम्बेड 64k 填充文本──在三个前沿模型上测量准确率,报告各模型的有效推理长度──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NIAH | 大海捞针（Needle in a Haystack） | 在填充文本植入事实，让模型检索它。 |
| RULER | 强化版 NIAH | 检索、多跳、聚合、问答四类共 13 种任务。 |
| 有效上下文（Effective Context） | 实际容量 | 准确率仍高于阈值时的长度。 |
| 中间迷失（Lost in the Middle） | 深度偏差 | 模型对长输入中部内容关注不足。 |
| 多针（Multi-Needle） | 同时处理多个事实 | 植入多个目标，测试注意力分配，而不只是检索。 |
| MRCR | 多轮共指消解 | 8、24 或 100 针共指，揭示注意力饱和。 |
| NoLiMa | 非词汇针（Non-Lexical Needle） | 目标与查询没有字面词元重叠，需要推理。 |

## 延伸阅读( आगे पढ़ना)

- [Kamradt（2023）：大海捞针分析（Needle in a Haystack Analysis）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack):原始 NIAH 仓库。
- [Hsieh 等（2024）：RULER：长上下文语言模型的真实上下文有多大？（What's the Real Context Size of Your Long-Context LMs?）](https://arxiv.org/abs/2404.06654):多任务基准──
- [Bai 等（2024）：LongBench v2](https://arxiv.org/abs/2412.15204): वास्तविक परिदृश्य长上下文评估。
- [Modarressi 等（2024）：NoLiMa：非词汇针（Non-Lexical Needles）](https://arxiv.org/abs/2404.06666): अधिक कठिन की रक्षा करना
- [Kuratov 等（2024）：BABILong](https://arxiv.org/abs/2406.10149):大海中的推理──
- [Liu 等（2024）：中间迷失：语言模型如何使用长上下文（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172): गहराई偏差论文──
