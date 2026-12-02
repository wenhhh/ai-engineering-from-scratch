# 序列到序列模型(Sequence-to-Sequence Models)

> İki RNN 尝试充当翻译器──它们遇到的瓶,正是引起注意力机制的出现──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 08（用于文本的 CNN 与 RNN，CNNs + RNNs for Text），阶段 3 · 11（PyTorch 入门，PyTorch Intro）
**Time:** ~75 分钟

## 问题(Problem)

分类把变长序列映射为单标,翻译则把变长序列映射为另一个变长序列──输入和输出使用不同词表,可能属于不同语言,长度也不保证相同──

序列到序列(Sequence-to-sequence,seq2seq) yapı(Sutskever、Vinyals、Le,2014) bunu bir basit şablonla çözmüştür: iki RNN, bir read取源句并生成定长上下文向量, diğer bir read取该向量,逐词元生成目标句──就是第 08 课写的代码,只是组合方式不同──

Birinci, NLP'de en çok öğretim değerinin bulunmadığı başarısızlık örnekleri, dikkat ve Transformer neden bu şeyleri başarıyor açıklayabilir. İkinci olarak, eğitim programındaki öğretmen zorunluluğu (Öğretmen zorlaması) 、 planlı örnekleme (planned sampling), ve düşünce zamanının bir parçası arama (Beam search), LLM'nin içindeki modern üretim sistemlerini de dahil etmek için hala uygundur.

## 概念(Konsep)

**编码器（Encoder）。**RNN'in son gizli durumu**上下文向量（Context vector）**Teorik olarak, kaynak metninin orijinal biçiminden başka, bilgi hiçbir kayıp görmemelidir.

**解码器（Decoder）。**Ünlü metin veimiresinin başlangıcındaki diğer RNN kullanın. Her adım önce üretilen kelimenin içeriye girmesi, hedef kelimenin üzerinde dağılımı, örneği veya argmax kullanın.`<EOS>`Ya da en büyük uzunluğu elde edebilirsiniz.

**训练（Training）：**Her çözümü bir adım hesaplamak için, bir dizi aramaya ve sonra iki ağ için zaman standartı yaparak, zaman boyunca geri yayılma.

**教师强制（Teacher forcing）。**訓練時,解码器在步骤 `t`Yerin girişidir.`t-1`Bu, eğitimin sabit olmasını sağlar; yoksa erken hatalar seviyesinde yayılır, model öğrenemez.**暴露偏差（Exposure bias）**- Evet.

**瓶颈（The bottleneck）。**编码器 from source文本学到的一切,都必须压入一个上下文向量──长句丢失细节,稀有词变模糊,词序调整(chat noir与黑猫) yalnızca bellek üzerine kurulmalı, değil hesaplamak。

Dikkatli olmamıza izin verin. Bu sorunun çözülmesi için sadece son bir çözüm değil, kodlayıcıların* her* gizli durumunu görmeye çalışın.

```figure
lstm-gates
```

## 动手实现(Build It)

### 步骤 1:编码器(Bir kodlayıcı)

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

`outputs`形状为 `[batch, seq_len, hidden_dim]`Her giriş pozisyonu gizli bir durumdur.`hidden`形状为 `[1, batch, hidden_dim]`, için son adım. ⇒ Section 8 课说分类时对输出做池化, burada son gizli durumu üst aşağı yönlü olarak korur, aşamalı olarak dışarı çıkışı ⇒

### 步骤 2:解码器(Bir dekodör)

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

解码器每次调用推进一步──输入是一批单词元及当前隐藏状态,输出是下一个词元的词表 logits 和更新后的隐藏状态──

### 步骤 3:带教师强制的训练循环 (öğretim döngüsü öğretmen zorla)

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

两个参数值说明――`ignore_index=0`跳过填充词元的损失;`teacher_forcing_ratio`Bu, 1.0, yani tam öğretmen zorunluluğu ile başlayan her adım gerçek kelimeler yerine model tahminlerinin olasılığıdır.

### 4 adım: Açgözlülük, açgözlülük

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

贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码) 贪心解码 (Greedy decoding) 贪心解码 (Greedy decoding) 贪心解码) 贪心解码 (Greedy decoding) 贪心解码) 贪心的选择率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率**束搜索（Beam search）**Önceki yazı`k`个部分序列,最后再选择最高的完整序列──常用束宽为 3-5──

### 步骤 5:演示瓶(Şeşe boynuzu, gösterildi)

Oyuncak kopyalama görevinde eğitim modeli:`[a, b, c, d, e]`Amacın da bu.`[a, b, c, d, e]`❖ Aradan artan dizi uzunluğu, gözlem doğruluğu oranı

```
seq_len=5   复制准确率: 98%
seq_len=10  复制准确率: 91%
seq_len=20  复制准确率: 62%
seq_len=40  复制准确率: 23%
```

单个GRU 隐藏状态无法无损记住40个词元的输入――信息在编码器的每一步存在,但解码器只看到最后的状态――注意直接解决这个点――

## 实际应用(Use It)

PyTorch 提供基于 `nn.Transformer`和 `nn.LSTM`模板──Hugging Face 的 `transformers`Kütüp, BART、T5、mBART、NLLB gibi milyarlarca kelime üzerinde eğitim alan tam bir kodlayıcı 解码器 modeli sunar.

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("facebook/bart-base")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/bart-base")

src = tok("Translate this to French: Hello, how are you?", return_tensors="pt")
out = model.generate(**src, max_new_tokens=50, num_beams=4)
print(tok.decode(out[0], skip_special_tokens=True))
```

现代编码器解码器用变压器 取代RNN──高层结构,即编码器、解码器、逐词元生成, 2014 seq2seq 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论文 论 论文 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论

### 何時仍使用基于RNN 的 seq2seq (RNN tabanlı seq2seq için ne zaman hala ulaşmak)

Yeni projeler neredeyse seçilmez, özel istisnalar şunları içerir:

- İçinde bir içişimin içinde bir sözcük için bir kelime kullanın.
- Transformer 内存成本承受不可能な设备端文本生成──
- Öğrenmek, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak, anlamamak,

### 暴露偏差及其缓解办法 (Bışarılanma önyargısı ve onun azaltılması)

- **计划采样（Scheduled sampling）。**訓練中漸漸降低教員強制比例,模型學會自自錯中復原させよう。
- **最小风险训练（Minimum risk training）。**句级 BLEU 分数而非词元级交叉训练, daha yakın gerçek hedefe.
- **强化学习微调（Reinforcement learning fine-tuning）。**Ödülü gösterme dizisi üreticisi,现代 LLM 的人类反强化学习(RLHF) kullanacaktır.

Üç çeşit yöntem de Transformer tabanlı üretim için uygundur.

## 交付成果(Gemiş Yap)

保存为 `outputs/prompt-seq2seq-design.md`- ...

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

## 练习(Eğitimler)

1. **简单。**实现玩具复制任务,在目标等源的输入输出对上训练 GRU seq2seq,测量长度 5、10、20 时的准确率,复现瓶──
2. **中等。**添加束宽为 3 的束搜索解码──在小型平行语料上测量 BLEU,与贪心比较──记录束搜索在哪些位置胜出,通常是最后几个词,以及哪里没有差异──
3. **困难。**10k'lık bir değişim verisi`facebook/bart-base`◊ Bireyin girişine, küçük modelleye ve temel modelleye karşılaştırma 4'ün çıkışına, rapor BLEU, 10 个定性例を選択します。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器（Encoder） | 输入 RNN | 读取源，生成逐步隐藏状态及最终上下文向量。 |
| 解码器（Decoder） | 输出 RNN | 从上下文向量初始化，逐个生成目标词元。 |
| 上下文向量（Context vector） | 摘要 | 编码器最终隐藏状态，大小固定，正是注意力解决的瓶颈。 |
| 教师强制（Teacher forcing） | 使用真实词元 | 训练时输入真实的前一词元，使学习稳定。 |
| 暴露偏差（Exposure bias） | 训练与测试差距 | 用真实词元训练的模型从未练习如何从自身错误中恢复。 |
| 束搜索（Beam search） | 更好的解码 | 每步保留前 k 个部分序列，而非贪心地直接选定。 |

## 延伸阅读(Daha Fazla Okumak)

- [Sutskever、Vinyals、Le（2014）：使用神经网络进行序列到序列学习（Sequence to Sequence Learning with Neural Networks）](https://arxiv.org/abs/1409.3215)Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri Çeviri: Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Ç Ç Ç Ç Çeviri Çeviri Ç Ç Çeviri Çeviri Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç
- [Cho 等（2014）：使用 RNN 编码器–解码器学习短语表示以进行统计机器翻译（Learning Phrase Representations using RNN Encoder-Decoder for Statistical Machine Translation）](https://arxiv.org/abs/1406.1078): Giriş GRU ve kodlayıcı 解码器框架──
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)Bu yüzden, bu konuda bir şey yapmamalıyız.
- [PyTorch 从零实现 NLP 教程（NLP from Scratch）](https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html): Can construct seq2seq 加注意力代码──
