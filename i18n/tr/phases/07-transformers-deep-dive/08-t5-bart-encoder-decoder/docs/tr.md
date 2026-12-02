# T5、BART:编码器解码器模型(T5, BART  Encoder-Decoder Models)

> 编码器负责理解,解码器负责生成;;把它们重新组合,就得到专为输入 → 输出任务设计的模型:翻译、摘要、改写、转录。

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Problem)

仅解码器 GPT ve仅编码器 BERT farklı amaçlarla 2017 yılının yapısını daha iyi hale getirmiştir.

- 翻译:英语 → 法语。
- 摘要:5,000 词元文章 → 200 词元摘要──
- 语音识别:音频词元 → 文本词元。
- 结构化抽取:散文 → JSON。

Bu görevler için, kodlayıcı  çözücü en uygun                                                                                                                                                                                                                                                         

两篇论文定义了现代做法:

1. **T5**(Raffel 等,2019) ・・・文本到文本迁移 Transformer(Teks-to-Text Transfer Transformer) ・・・ tüm NLP görevlerini yeniden ifade edecektir文本输入、文本输出──统一架构、词表和损失──通过遮蔽片段预测预训:破坏输入中的片段,再在输出中解码它们──
2. **BART**(Lewis 等,2019) ・・・双向与自归变压器(Bidirectional and Auto-Regressive Transformer) ・・・去噪自编码器:以多种方式破坏输入(打乱、遮蔽、删除、旋转),让解码器重建原文。

2026 yılında, kodlama makinesi hala yapısal olarak önemli bir ortamda kullanılmaktadır:

- Şapşırın.
- Google'ın tercüme tekniği
- 某些具有明确上下文与编辑结构的代码补充/修复模型──
- Yapılandırılmış düşünce görevleri için kullanılır Flan-T5 ve onun değişikleri

Sadece çözücüler bir ışık yakaladı, fakat kodlayıcılar hiç yok olmadı.

## 概念(Konsep)

![带交叉注意力的编码器—解码器](../assets/encoder-decoder.svg)

### Önümüze döngü (Önümüze döngü)

```
源词元 ─▶ 编码器 ─▶ (N_src, d_model)  ──┐
                                                 │
目标词元 ─▶ 解码器模块                            │
                 ├─▶ 带掩码自注意力              │
                 ├─▶ 交叉注意力 ◀───────────────┘
                 └─▶ FFN
                ↓
              下一词元逻辑值
```

Anahtar, kodlayıcı her giriş için sadece bir kez çalışır. Kodlayıcı kendi kendine geri döner, ancak her adım üzerinde odaklanan kodlayıcı çıkışı aynıdır.

### T5 预训练:片段破坏(T5 öncesi eğitim  süresince yolsuzluk)

随机选择输入片段,平均长度 3 个词元、总量 15%──每段换成唯一哨兵:`<extra_id_0>`- Evet.`<extra_id_1>`...bkz: ...bu yüzden sadece parçalanmış parçalar ve görevlileri çıkarıyor:

```
源：The quick <extra_id_0> fox jumps <extra_id_1> dog
目标：<extra_id_0> brown <extra_id_1> over the lazy
```

Bu tür eğitim sinyalleri, tüm dizilerin öngörülmesinden daha kolaydır. T5 dergisinin yok oluşu sırasında, MLM ile (BERT) ve öncü dil modelleriyle (Prefix-LM,UniLM) rekabetçi bir güçte bulunmaktadır.

### BART 预训练:多噪声去噪音(BART öncesi eğitim  çok gürültü denoizing)

BART 尝试五种加噪函数:

1. 词元遮蔽──
2. 词元删除──
3. 文本填充(遮蔽片段,让解码器插入正确长度的内容) ⋅
4. - Evet.
5. 文档旋转──

文本填充与句换组合得到最好的下游结果──解码器始终重建原文──BART 输出完整序列,而不是仅仅被破坏片段,因此预训计算量高于T5──

### 推理(Konuşma)

GPT'ye benzer kendi kendine dönüşüm üretimi, açgözlülük, kemik arama, üst-üstün biçim ve özetler genellikle genişlik 45 kemik arama kullanır, çünkü çıkış dağılımları sohbetten daha dardır.

### 2026 年如何选择变体(2026 yılında her variansı ne zaman seçmeliyiz)

| 任务 | 是否选编码器—解码器 | 原因 |
|------|------------------|-----|
| 翻译 | 通常是 | 源序列明确，输出分布固定，束搜索有效 |
| 语音转文本 | 是（Whisper） | 输入与输出模态不同，编码器塑造音频特征 |
| 聊天/推理过程 | 否，选仅解码器 | 没有持续固定的“输入”，对话本身就是序列 |
| 代码补全 | 通常否 | 长上下文仅解码器胜出；Qwen 2.5 Coder 等代码模型均为仅解码器 |
| 摘要 | 两者皆可 | BART、PEGASUS 优于早期仅解码器基线，现代仅解码器大语言模型可与之匹敌 |
| 结构化抽取 | 两者皆可 | T5 的“文本 → 文本”能容纳任意输出格式，形式直接 |

Yaklaşık 2022 yılından beri, sadece çözücü orijinal kodlayıcıların görevlerini üstlendi, çünkü: a) sadece çözücülerin küçük düzeltmelerinin öneriyle genişletilmesi; b) bir yapı iki türden daha kolay genişletilmesi; c) RLHF ışığa göre çözücü kullanmak.

```figure
encoder-decoder
```

## 动手实现(Build It)

参见 `code/main.py`❖ Oyuncak dilini kullanmak için T5 式片段破坏を実現します。 Bu ders için en pratik tek bir bileşektir, çünkü sonrakiler için 解码器预训配配配中都能见到它──

### 第 1 步:片段破坏(Adım 1: yolsuzluk kapsamı)

```python
def corrupt_spans(tokens, mask_rate=0.15, mean_span=3.0, rng=None):
    """Pick spans summing to ~mask_rate of tokens. Return (corrupted_input, target)."""
    n = len(tokens)
    n_mask = max(1, int(n * mask_rate))
    n_spans = max(1, int(round(n_mask / mean_span)))
    ...
```

目標格式 T5 约定'e göre:`<sent0> span0 <sent1> span1 ...`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △ △ △ △                                                       

### 第 2 步:验证往返重建 (Başlangıç: dönüş yolculuğu doğrulanması)

根据被破坏输入和目标重建原句──若破坏可逆,前向过程就定义明确──这是只是合理性检查,真实训练不会这样操作,但测试便宜,能捕捉片段记录中的差一错──

### 第 3 步:BART 噪音(Adım 3: BART gürültü)

五个函数:`token_mask`- Evet.`token_delete`- Evet.`text_infill`- Evet.`sentence_permute`- Evet.`document_rotate`◊ 组合其中2并显示结果──

## 实际应用(Use It)

HuggingFace 参考实现:

```python
from transformers import T5ForConditionalGeneration, T5Tokenizer
tok = T5Tokenizer.from_pretrained("google/flan-t5-base")
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")

inputs = tok("translate English to French: Attention is all you need.", return_tensors="pt")
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

T5'in teknikleri, görev adını giriş metine yazmaktır. Aynı model onlarca görev ele alabilir, çünkü her görev metin giriş, metin çıkışıdır. 2026 yılında, sadece çözücü modeller tarafından kurulmuştur.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-seq2seq-picker.md` Bu beceri yeni görev için giriş  çıkış yapı  gecikme ve kalite hedefine göre kodlayıcı  çözücü veya sadece çözücü seçmek 

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, 30 词元句子应用片段破坏,验证将非哨兵源词元与解码后的目标片段拼接能重现原文──
2. **中等。**BART'i gerçekleştirmek`text_infill`噪声: 将随机片段替换为单个 `<mask>`词元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器 字元,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码器,解码,解码器,解码器,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码,解码
3. **困难。**猪拉丁语语料(200对) 微调`flan-t5-small`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △       △   `Llama-3.2-1B`Ben de.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器—解码器（Encoder-decoder） | “序列到序列 Transformer” | 两套堆叠：输入用双向编码器，输出用带交叉注意力的因果解码器。 |
| 交叉注意力（Cross-attention） | “源与目标交流的位置” | 解码器 Q × 编码器 K/V，是编码器信息进入解码器的唯一位置。 |
| 片段破坏（Span corruption） | “T5 的预训练技巧” | 用哨兵词元替换随机片段，由解码器输出这些片段。 |
| 去噪目标（Denoising objective） | “BART 的游戏” | 对输入应用噪声函数，训练解码器重建干净序列。 |
| 哨兵词元（Sentinel token） | “`<extra_id_N>` 占位符” | 在源中标记被破坏片段，并在目标中再次标记它们的特殊词元。 |
| Flan | “指令微调的 T5” | 在 >1,800 个任务上微调 T5，使编码器—解码器在指令遵循方面具有竞争力。 |
| 束搜索（Beam search） | “解码策略” | 每步保留最优 k 个部分序列，是翻译/摘要的标准方法。 |
| 教师强制（Teacher forcing） | “训练时输入” | 训练时向解码器输入真实的前一输出词元，而非采样词元。 |

## 延伸阅读(Daha Fazla Okumak)

- [Raffel 等（2019）：用统一文本到文本 Transformer 探索迁移学习极限（Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer）](https://arxiv.org/abs/1910.10683)- Evet.
- [Lewis 等（2019）：BART：面向自然语言生成、翻译与理解的去噪序列到序列预训练（BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension）](https://arxiv.org/abs/1910.13461)- Hayır.
- [Chung 等（2022）：扩展指令微调语言模型（Scaling Instruction-Finetuned Language Models）](https://arxiv.org/abs/2210.11416)- Flan-T5
- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Whisper,2026 yıl tipi kodlayıcı 解码器。
- [HuggingFace 的 `modeling_t5.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/t5/modeling_t5.py):: gerçekleştirmek için
