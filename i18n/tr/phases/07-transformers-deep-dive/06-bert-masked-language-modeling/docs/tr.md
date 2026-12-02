# BERT:掩码语言建模(BERT  Maskeli Dil Modelleştirme)

> GPT 预测 下一个词,BERT 预测缺失的词──一句话的差异,支了后五年各种嵌入相关应用──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 5 · 02（文本表示）
**Time:** ~45 分钟

## 问题(Problem)

2018 yıl, her doğal dil işleme (NLP) görevi, duygusal analiz, isimlendirme, gerçek tanımlama (NAME Entity Recognition, NER) 、问答和含, hepsi kendi etiket verileri ile sıfır eğitim modelinden.

BERT(Devlin et., 2018) önerdi: Eğer bir Transformer 编码器, tüm internet cümlelerinde eğitim alırsa, onu iki tarafta da aşağıdaki tahmin eksik kelimelerini kullanmaya zorlarsa, nasıl olacak?

Sonuç olarak, 18 个月内 BERT 及其变体 (Robertta、Albert、ELECTRA) tüm NLP 排行榜ını yönetti. 2020 yılına kadar, küresel arama motorları, içerik denetimi akışları ve anlam arama sistemleri içinde BERT vardır.

2026 yılında, yalnızca kodlayıcı modelleri hala sınıflandırma, arama ve yapısal çekim için uygundur: bunlar her sözcük için kodlayıcı hızından 510 kat daha hızlı çalışmaktadır, modern arama teknolojisine dayanan yerleşimleri vardır.

## 概念(Konsep)

![掩码语言建模：选择词元、遮蔽并预测原词元](../assets/bert-mlm.svg)

### 训练信号 (öğrenme sinyali)

Bir cümle:`the quick brown fox jumps over the lazy dog`- Evet.

随机遮蔽 15% 的词元:

```
输入：  the [MASK] brown fox jumps [MASK] the lazy dog
目标：  the  quick brown fox jumps  over  the lazy dog
```

訓練模型预测被遮蔽位置的原词元──编码器是双向的,因此预测位置 1 的 `[MASK]`时能使用位置 2 及后后的 `brown fox jumps`Bu GPT yapmadığı bir şey.

### BERT'in maskesi kuralları)

Seçilen %15 词元中:

- % 80 替换为`[MASK]`- Evet.
- % 10 替换为随机词元──
- %10 değişmez.

Neden her zaman kullanmıyorsun?`[MASK]`? Çünkü hiç ortaya çıkmamıştır .`[MASK]` Eğer eğitim yaparsanız tüm modellerin örtülü olduğu yerlerde olacaktır.`[MASK]`%10'u kendiliğinden değiştirmek ve %10'u orijinal biçimde tutmak için modelin bu yoldan bağımsız olması için dağılımı ve dağılım oluşur.

### 下一句预测 ve onun neden çıkarıldığı için

İlk BERT ayrıca eğitimde bulundu. Önceki cümle tahminleri: A、B, B, B, A 后面に続くか否---RoberTa, 2019

### 2026 yılın değişimi:ModernBERT

2024 yıl ModernBERT 论文用 2026 yılının temel bileşenleri yeniden inşa edilmesi:

| 组件 | 原始 BERT（2018） | ModernBERT（2024） |
|-----------|----------------------|-------------------|
| 位置编码 | 可学习绝对位置 | RoPE |
| 激活函数 | GELU | GeGLU |
| 归一化 | LayerNorm | 前置 RMSNorm |
| 注意力 | 全稠密 | 局部（128）与全局交替 |
| 上下文长度 | 512 | 8192 |
| 分词器 | WordPiece | BPE |

2018 yılından farklı olarak, Flash Dikkatini desteklemektedir.

### 2026 yıl hâlâ adaptasyon编码器的用途(2026 yılında hala bir kodlayıcı seçen kullanım durumları)

| 任务 | 编码器优于解码器的原因 |
|------|---------------------------|
| 检索/语义搜索嵌入 | 双向上下文带来更高的每词元嵌入质量 |
| 分类（情感、意图、有害内容） | 一次前向传播，没有生成开销 |
| NER / 词元标注 | 逐位置输出，原生双向 |
| 零样本蕴含（自然语言推断，Natural Language Inference，NLI） | 编码器顶部的分类头 |
| 检索增强生成（Retrieval-Augmented Generation，RAG）的重排序器 | 交叉编码器打分，比大语言模型重排序器快 10 倍 |

```figure
transformer-residual
```

## 动手实现(Build It)

### 第 1 步:掩码逻辑(Adım 1: mantık gizleme)

参见 `code/main.py`。函数 `create_mlm_batch`接收词元 ID 列表、词表大小和掩码概率,返回应用掩码后的输入 ID与标签( yalnızca örtülü konumlarda etiketlenmiştir, kalanı -100, PyTorch'ın göz ardı etmemelinde belirlenmiştir) ]]

```python
def create_mlm_batch(tokens, vocab_size, mask_prob=0.15, rng=None):
    input_ids = list(tokens)
    labels = [-100] * len(tokens)
    for i, t in enumerate(tokens):
        if rng.random() < mask_prob:
            labels[i] = t
            r = rng.random()
            if r < 0.8:
                input_ids[i] = MASK_ID
            elif r < 0.9:
                input_ids[i] = rng.randrange(vocab_size)
            # else: keep original
    return input_ids, labels
```

### 第 2 步:在微型语料上运行 MLM 预测(Adım 2: küçük bir korpus üzerinde MLM tahmin çalıştırın)

20 kelimesi 、200 cümle içeren bir dil içeriği üzerinde eğitim iki katlı kodlayıcı ve gömleyici dil inşaatı  Masked Language Modeling,MLM) başı  Burada hesaplama seviyesi yok, sadece önceden yayımlanan mantıklılık kontrolü yapılır; tam eğitim PyTorch gerektirir

### 第3 步:BİRLEŞİN maske tipi

展示三路规则 nasıl modeller yokken nasıl yapılır `[MASK]`时仍可用──分别对未遮蔽句和被遮蔽句预测──两者都应产生合理的词元分布,因为模型训练时见过这两类模式──

### 第 4 步:微调输出头(Adım 4: ince ayarlı baş)

Oyuncak duygu verileri kitlesinde, MLM başını sınıf başı olarak değiştirmek.

## 实际应用(Use It)

```python
from transformers import AutoModel, AutoTokenizer

tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")

text = "Attention is all you need."
inputs = tok(text, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, N, 768)
```

**嵌入模型是微调后的 BERT。** `sentence-transformers`Orta `all-MiniLM-L6-v2`Bu model, bir BERT'in kayıpları için aynı kodlayıcıdır.

**交叉编码器重排序器也是微调后的 BERT。**Onlar için .`[CLS] query [SEP] doc [SEP]`                                                                                                                                                                                                                                                              

**2026 年何时不选 BERT。**任何生成任务──编码器没有合理的自归词元生成方式──另外,不足 1B 参数──而小型解码器可以更高灵活性达到同等质量的场景,也不应选择它(Phi-3-Mini、Qwen2-1.5B)──

## 交付成果(Gemiş Yap)

参见 `outputs/skill-bert-finetuner.md`Bu beceri yeni sınıflandırma veya çekim görevleri tanımlama için BERT'nin küçük düzenlemeleri, temel seçimi, başlık, veri, değerlendirme ve durdurma koşulları dahil olmak üzere kullanılmıştır.

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`Bu sayede, %15'i seçilmiş, %80'i de seçilmiştir.`[MASK]`- Evet.
2. **中等。**实现全词遮蔽( Whole-Word Masking): bir kelimenin ayrılığı 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 完全词的含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义: 含义:
3. **困难。**İctimaiyet verilerinden 10.000 cümle kullanarak, SST-2 情感任务微调 için`[CLS]`词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元── 词元

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 掩码语言建模（MLM） | “遮蔽后预测语言” | 训练信号：随机把 15% 的词元替换为 `[MASK]`，预测原词元。 |
| 双向（Bidirectional） | “两边都看” | 编码器注意力没有因果掩码，每个位置都能看到其他所有位置。 |
| `[CLS]` | “池化词元” | 加在每个序列前的特殊词元，其最终嵌入用作句子级表示。 |
| `[SEP]` | “片段分隔符” | 分隔成对序列，例如查询/文档、句子 A/B。 |
| 下一句预测（NSP） | “预测下一句” | BERT 的第二项预训练任务；RoBERTa 表明它无用，2019 年后被移除。 |
| 微调（Fine-tuning） | “适配任务” | 编码器大部分保持冻结，在顶部训练小型输出头完成下游任务。 |
| 交叉编码器（Cross-encoder） | “重排序器” | 同时接收查询与文档，输出相关性分数的 BERT。 |
| ModernBERT | “2024 年更新版” | 用 RoPE、RMSNorm、GeGLU、交替局部/全局注意力和 8K 上下文重建的编码器。 |

## 延伸阅读(Daha Fazla Okumak)

- [Devlin 等（2018）：BERT：面向语言理解的深度双向 Transformer 预训练（BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding）](https://arxiv.org/abs/1810.04805):原始论文。
- [Liu 等（2019）：RoBERTa：稳健优化的 BERT 预训练方法（RoBERTa: A Robustly Optimized BERT Pretraining Approach）](https://arxiv.org/abs/1907.11692)Nasıl BERT'i doğruca eğitmek, NSP'yi yok etmek?
- [Clark 等（2020）：ELECTRA：将文本编码器预训练为判别器而非生成器（ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators）](https://arxiv.org/abs/2003.10555):相同计算量下,替换词元检测优于MLM。
- [Warner 等（2024）：更智能、更好、更快、更长：现代双向编码器（Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder）](https://arxiv.org/abs/2412.13663)ModernBERT'in öyküsü:
- [HuggingFace 的 `modeling_bert.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bert/modeling_bert.py): tipik kodlayıcı referans gerçekleştirmek için
