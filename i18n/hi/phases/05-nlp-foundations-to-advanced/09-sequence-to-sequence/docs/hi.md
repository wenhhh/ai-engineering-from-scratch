# 序列到序列模型(अनुक्रम से अनुक्रम मॉडल)

>  दो आरएनएन 尝试充当翻译器──它们遇到的瓶,正是注意力机制出现的原因──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 08（用于文本的 CNN 与 RNN，CNNs + RNNs for Text），阶段 3 · 11（PyTorch 入门，PyTorch Intro）
**Time:** ~75 分钟

## 问题(प्रश्न)

分类把变长序列映射为单标,翻译则把变长序列映射为另一个变长序列──输入输出使用不同词表,可能属于不同语言,长度也不保证相同──

序列到序列(अनुक्रम से अनुक्रम,seq2seq) संरचना(Sutskever、Vinyals、Le,2014) ने इसे एक सरल योजना के साथ हल कियाः दो RNN, एक पढ़ने के स्रोत वाक्य और उत्पन्न करने के लिए निर्धारित अवधि पर निम्न पाठ के आयाम, दूसरा पढ़ने के लिए इस आयाम, प्रत्येक शब्द उत्पन्न करने के लिए लक्ष्य वाक्य──就是第 08 课写的代码,只是组合方式不同──

इसके दो कारण हैं जिन पर अध्ययन करने की आवश्यकता है। पहला, उपरोक्त में द्रव्यमान बोतल एनएलपी में सबसे अधिक शिक्षण मूल्य के विफलता के उदाहरण हैं, ध्यान और ट्रांसफार्मर के लिए क्यों अच्छा है उन चीजों को व्याख्या करने में सक्षम हैं। दूसरा, प्रशिक्षण कार्यक्रम में शिक्षक बाध्यता (शिक्षक बल) ✓ योजना की采样 (अनुसूचित नमूना) ✓ तथा तर्क के समय के समूह खोज (बीम खोज) ✓, अभी भी आधुनिक उत्पादन प्रणाली सहित लागू है।

## 概念(कन्सेप्ट)

**编码器（Encoder）。**读取源句的RNN, इसकी अंतिम छिपी हुई स्थिति यह है**上下文向量（Context vector）**सिद्धांत रूप में, स्रोत ग्रंथ के मूल रूप के अलावा, सूचना को कोई हानि नहीं होनी चाहिए।

**解码器（Decoder）。**उपरोक्त में क्रम प्रारम्भिकता का एक और आरएनएन है। प्रत्येक चरण में पहले उत्पन्न हुए शब्द के लिए प्रविष्टि, आउटपुट लक्ष्य शब्द सूची पर वितरण, उपरोक्त में क्रमबद्धता, पुनः पुनः पुनः पुनः पुनः पुनः पुनः उत्पन्न होने तक।`<EOS>`या अधिकतम लम्बाई तक पहुँचना।

**训练（Training）：**प्रत्येक हल कोड चरण गणना交叉损失 (क्रॉस-एंट्रोपी हानि), क्रम क्रम में मांग और, फिर दो नेटवर्क पर समय का मानक बनाने के लिए समय के विपरीत प्रसार (समय के माध्यम से वापस प्रसार)

**教师强制（Teacher forcing）。** प्रशिक्षण समय,解码器在步骤 `t`के प्रवेश स्थान है`t-1`अपने पूर्वानुमानों के बजाय, अपने स्वयं के पूर्वानुमानों के बजाय, यह प्रशिक्षण को स्थिर बनाता है; अन्यथा प्रारंभिक त्रुटि स्तरों में फैलता है, मॉडल नहीं सीख सकता है।**暴露偏差（Exposure bias）**

**瓶颈（The bottleneck）。**编码器从源文本学到的一切,都必须压入一个上下文向量──长句丢失细节,稀有词变模糊,词序调整(聊天黑与黑猫) केवल स्मृति पर निर्भर है,而不是计算──

ध्यान (第十 课) ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

```figure
lstm-gates
```

## 动手实现(यह निर्माण)

### 步骤 1:编码器(एक एन्कोडर)

```python
import torch
import torch.nn as nn


class Encoder(nn.Module):
    def __init__(self, src_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(src_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)

    def forward(self, src):
        e = self.embed(src)
        outputs, hidden = self.gru(e)
        return outputs, hidden
```

`outputs`形状为 `[batch, seq_len, hidden_dim]`, प्रत्येक प्रवेश स्थान एक छिपी हुई स्थिति है`hidden`形状为 `[1, batch, hidden_dim]`, उत्तर अंतिम चरण हेतु, कक्षा 08  कक्षा  वर्ग के समय, यहाँ अंतिम छिपे हुए राज्य को उपरोक्त के रूप में बनाए रखा जाता है, चरणबद्ध रूप से आउटपुट को अनदेखा किया जाता है।

### 步骤 2:解码器(एक डिकोडर)

```python
class Decoder(nn.Module):
    def __init__(self, tgt_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(tgt_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)
        self.fc = nn.Linear(hidden_dim, tgt_vocab_size)

    def forward(self, token, hidden):
        e = self.embed(token)
        out, hidden = self.gru(e, hidden)
        logits = self.fc(out)
        return logits, hidden
```

解码器 प्रत्येक बार调用推进一步──输入 एक समूह है单词元及当前隐藏状态,输出是下一个词元的词表 logits 和更新后的隐藏状态──

### 步骤 3:带教师强制的训练循环(शिक्षक के बल प्रशिक्षण लूप)

```python
def train_batch(encoder, decoder, src, tgt, bos_id, optimizer, teacher_forcing_ratio=0.9):
    optimizer.zero_grad()
    _, hidden = encoder(src)
    batch_size, tgt_len = tgt.shape
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    loss = 0.0
    loss_fn = nn.CrossEntropyLoss(ignore_index=0)

    for t in range(tgt_len):
        logits, hidden = decoder(input_token, hidden)
        step_loss = loss_fn(logits.squeeze(1), tgt[:, t])
        loss += step_loss
        use_teacher = torch.rand(1).item() < teacher_forcing_ratio
        if use_teacher:
            input_token = tgt[:, t].unsqueeze(1)
        else:
            input_token = logits.argmax(dim=-1)

    loss.backward()
    optimizer.step()
    return loss.item() / tgt_len
```

दो तत्वों के मूल्य को समझाया जाना चाहिए ः`ignore_index=0`跳过填充词元的损失;`teacher_forcing_ratio`1.0, यानी पूर्ण शिक्षक अनिवार्य शुरू, प्रशिक्षण में धीरे-धीरे गिरावट के बारे में 0.5 तक, कम जोखिम विकृति के लिए।

### 步骤 4:贪心推理循环(उल्लेख लूप, लोभ)

```python
@torch.no_grad()
def greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50):
    _, hidden = encoder(src)
    batch_size = src.shape[0]
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    output_ids = []
    for _ in range(max_len):
        logits, hidden = decoder(input_token, hidden)
        next_token = logits.argmax(dim=-1)
        output_ids.append(next_token)
        input_token = next_token
        if (next_token == eos_id).all():
            break
    return torch.cat(output_ids, dim=1)
```

贪心解码(贪心解码) प्रति चरण चुनें概率最高的词元, लेकिन हो सकता है कि वे अलग दिशा में होंः एक बार चयनित हो तो वे वापस नहीं आ सकते हैं**束搜索（Beam search）**रखरखाव`k`个部分序列, अंतिम पुनः चयन तक सर्वाधिक पूर्ण क्रम को स्कोर करना──常用束宽为 3-5──

### 步骤 5:演示瓶(बंद गला, दिखाया)

खेल के लिए प्रशिक्षण मॉडल`[a, b, c, d, e]`, लक्ष्य भी है `[a, b, c, d, e]` धीरे धीरे क्रम की लंबाई बढ़े, निरीक्षण सटीकता दर

```
seq_len=5   复制准确率: 98%
seq_len=10  复制准确率: 91%
seq_len=20  复制准确率: 62%
seq_len=40  复制准确率: 23%
```

 एकल GRU  छुपी हुई स्थिति 40 शब्दों के इनपुट को याद रखने में असमर्थ है  सूचना को कोडर के प्रत्येक चरण में मौजूद है, लेकिन डिलीवर केवल अंतिम स्थिति को देखता है  ध्यान सीधे इस बिंदु को हल करने पर केंद्रित है

## 实际应用(इसे उपयोग करें)

PyTorch 提供 आधारित `nn.Transformer`和 `nn.LSTM`模板──Hugging Face 的 `transformers`库 प्रदान करता है BART,T5,mBART,NLLB जैसे अरबों शब्दवॉट्स पर प्रशिक्षित पूर्ण कोडर डिज़ाइनर मॉडल

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("facebook/bart-base")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/bart-base")

src = tok("Translate this to French: Hello, how are you?", return_tensors="pt")
out = model.generate(**src, max_new_tokens=50, num_beams=4)
print(tok.decode(out[0], skip_special_tokens=True))
```

现代编码器解码器用变压器 取代RNN──高层结构,即编码器、解码器、逐词元生成, 2014 के सीक्डब्ल्यूसी 论文 के समान; अलग अलग है प्रत्येक मॉड्यूल आंतरिक तंत्र──

### 何時仍使用基于RNN 的 seq2seq(जब अभी भी RNN आधारित seq2seq के लिए पहुंचना है)

नई परियोजना लगभग नहीं चुनती है, विशेष अपवादों में शामिल हैंः

- में有界内存中逐词元消费输入的流式翻译──
- ट्रांसफार्मर 内存成本 असहनीय उपकरण端文本生成──
- सीख── समझ 编码器解码器瓶, 是理解 变形器 为何胜出最快路──

### 暴露偏差及其缓解办法 (एक्सपोज़र बाय और इसके न्यूनीकरण)

- **计划采样（Scheduled sampling）。** प्रशिक्षण में धीरे-धीरे शिक्षक बाध्यता अनुपात को कम करना, मॉडल स्कूल को अपनी गलतियों से उबरने दें
- **最小风险训练（Minimum risk training）。**                                                                                                                                                                                                                                                              
- **强化学习微调（Reinforcement learning fine-tuning）。**प्रयोग करें इनाम क्रम जनरेटर, आधुनिक LLM 的人类反强化学习(RLHF) इसका उपयोग करेगा。

तीन प्रकार के तरीके भी ट्रांसफार्मर के आधार पर उत्पन्न करने के लिए उपयुक्त हैं।

## 交付成果(जहाज यह)

保存为 `outputs/prompt-seq2seq-design.md`:

```markdown
---
name: seq2seq-design
description: 为给定任务设计序列到序列（Sequence-to-sequence）流水线。
phase: 5
lesson: 09
---

根据任务（翻译、摘要、释义改写、问题改写），输出：

1. 架构：默认使用预训练 Transformer 编码器–解码器（BART、T5、mBART、NLLB），仅在特定约束下选 RNN seq2seq。
2. 起始检查点：给出名称（`facebook/bart-base`、`google/flan-t5-base`、`facebook/nllb-200-distilled-600M`），与任务和语言覆盖匹配。
3. 解码策略：确定性输出用贪心，质量优先用束搜索（束宽 4-5），多样性优先用带温度的采样，用一句话解释。
4. 交付前应验证的一种失效情况：暴露偏差表现为较长输出的生成漂移，抽取 20 个长度位于第 90 百分位的输出，人工检查。

平行样本不足一百万时，拒绝推荐从零训练 seq2seq。对使用贪心解码生成用户可见内容的流水线，指出其脆弱性，因为贪心会重复、陷入循环。
```

## 练习(अनुশীলन)

1. **简单。**                                                                                                                                                                                                                                                              
2. **中等。**添加束宽为 3 的束搜索解码── लघु平行语料 पर मापने BLEU, लालच से तुलना── रिकॉर्ड束搜索在哪些位置胜出,通常是最后几词,以及哪里没有差异──
3. **困难。**10k में अनुवाद परिवर्तन डेटा पर सूक्ष्म समायोजन`facebook/bart-base`◊ इनपुट के लिए छोड़ा, मॉडल के लिए छोटे आकार की तुलना करें, मॉडल के लिए आधार के लिए चौड़ाई के लिए 4 के आउटपुट, रिपोर्ट BLEU, और 10 个定性例

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器（Encoder） | 输入 RNN | 读取源，生成逐步隐藏状态及最终上下文向量。 |
| 解码器（Decoder） | 输出 RNN | 从上下文向量初始化，逐个生成目标词元。 |
| 上下文向量（Context vector） | 摘要 | 编码器最终隐藏状态，大小固定，正是注意力解决的瓶颈。 |
| 教师强制（Teacher forcing） | 使用真实词元 | 训练时输入真实的前一词元，使学习稳定。 |
| 暴露偏差（Exposure bias） | 训练与测试差距 | 用真实词元训练的模型从未练习如何从自身错误中恢复。 |
| 束搜索（Beam search） | 更好的解码 | 每步保留前 k 个部分序列，而非贪心地直接选定。 |

## 延伸阅读( आगे पढ़ना)

- [Sutskever、Vinyals、Le（2014）：使用神经网络进行序列到序列学习（Sequence to Sequence Learning with Neural Networks）](https://arxiv.org/abs/1409.3215)मूल लेख,共四页──
- [Cho 等（2014）：使用 RNN 编码器–解码器学习短语表示以进行统计机器翻译（Learning Phrase Representations using RNN Encoder-Decoder for Statistical Machine Translation）](https://arxiv.org/abs/1406.1078): GRU को कोड करने वाले 解码器框架 में शामिल करें
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)ध्यानः ध्यान पर चर्चा,本课后马上阅读──
- [PyTorch 从零实现 NLP 教程（NLP from Scratch）](https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html): बना सकते हैं अनुक्रम अनुक्रम 加注意力代码──
