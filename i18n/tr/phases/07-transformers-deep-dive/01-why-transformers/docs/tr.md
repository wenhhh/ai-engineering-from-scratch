# Neden seçtin Transformer:RNN 的问题(Neden Transformers  RNN ile ilgili sorunlar)

> RNN 逐个处理词元(Token),Transformer 同时处理所有词元── This one architecture选择改变了 2017 yıl sonra深度学习(Deep Learning,DL)的所有扩展曲线──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 · 09（序列到序列），阶段 5 · 10（注意力机制）
**Time:** ~45 分钟

## 问题(Problem)

2017 yılından önce, dünyanın en gelişmiş dil 翻訳和语音序列 modelleri, döngülü sinir ağlarıdır.

它们有三个致命弱点――串行计算意味着无法沿时间轴并行:词元`t+1`需要词元 `t`1.024'lik uzunluklı bir kelime dizisi, her döngü boyunca 1.000.000 kez hareket noktası işlemini tamamlayabilen bir GPU'da 1.024'lik bir dizi adım gerçekleştirmek anlamına gelir.

梯度消失 (Geriş Gradients) 50 个词元 önceki bilgi 50 kez geçmiştir 线性变化压缩――门控循环结构 (LSTM、GRU) 缓解压缩,但没有消除它──长距离依赖,例如我去年夏天在飞往京都的飞机上读的那本是......,常常处理失败──

Sıkı genişliğin gizli durumu, çözücü herhangi bir içeriği görmeden önce, kodlayıcı tüm kaynak dizisini bir boyutla sıkıştırmalı demektir.

2017 yılında yapılan bir makalede dikkat tüm ihtiyaçlarınızdır. dikkat tüm ihtiyaçlarınızdır.

2026 yılına kadar, bu program her türlü modolu yönetiyor:语言:GPT-5、Claude 4、Llama 4)、视觉(ViT、DINOv2、SAM 3)、音频(Hısır)、生物学(AlphaFold 3)、机器人(RT-2)。 Aynı modüler,输入不同而已。

## 概念(Konsep)

![RNN 串行计算与 Transformer 并行注意力对比](../assets/rnn-vs-transformer.svg)

**循环构成瓶颈。**RNN 计算 $h_t = f(h_{t-1}, x_t)$❖ Her adım öncesine bağlı,$h_4$Ön hesaplama$h_5$❖ Modern GPU                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

**注意力相当于广播。**Kendine dikkat et (Self-Attention)$(i, j)$计算 `output_i = sum_j(a_ij * v_j)`◊ Tüm N×N dikkat gücü matçları bir kez satım matçları çarpma ile doldurulur.

**加速并非固定倍数。**区别在于$O(N)$ile$O(1)$Bu nedenle, aynı cihazı kullanmak için, her bir transformerin 5  10 倍 hızlandırılması gerekir.$O(N^2)$内存壁 (Beni eleştirenler için de bu konuyu eleştirirken,

**Transformer 的代价。**dikkat çekmek$O(N^2)$扩展──2K 上下文没有问题;128K 上下文则需要滑滑窗口、旋转位置嵌入(Rotary Position Embedding,RoPE) 外推、Flash Attention 分块或线性注意力变体──循环结构的时间和内存均为$O(N)$Transformer 权衡时间与内存,再通过并行收回时间成本──

**归纳偏置的变化。**RNN 假设局部性和近期信息更重要──Transformer bu tür bir varsayım yapmaz, her bir konum için dikkat edilmesi mümkündür── Transformer 需要更多的数据才能训练好,但数据充足后能扩展得更远──Chinchilla(2022) Bunun üzerine biçimlendirilmiştir:给定足够的词元,Transformer 总能胜过相同的 RNN──

```figure
rnn-vs-parallel
```

## 动手实现(Build It)

Bu, sinir ağını oluşturmak değil, bir bilgisayarın farkını hissettirmenizi sağlayan bir çekirdek gibi bir sayısal değer oluşturur.

### 第 1 步:测量串行深度(Adım 1: seri derinliğini ölç)

参见 `code/main.py`◊ Biz iki işlevi oluştururuz: biri diziler için kodlanır, RNN gibi bir diziler; diğerleri diziler için kodlanır, dikkatle yayılan gibi bir dizi.

```python
def rnn_style(xs):
    h = 0.0
    for x in xs:
        h = 0.9 * h + x   # can't parallelize: h depends on previous h
    return h

def attention_style(xs):
    return sum(xs) / len(xs)  # every x is independent
```

En fazla 100.000 elementin sırasını ölçtüğümüzde iki şey de zaman alıyor.$O(N)$, tek bir CPU 流水线 kullanmak. Python'da bile, uzunluk ≥ 1,000 时注意式归约也更快, çünkü Python `sum()`C 实现,代时没有每步的解释器开销.

### 第 2 步:计算理论操作数 (Hatır 2: teorik işlemleri sayın)

两个算法都执行 N 次加法──区别是*依赖深度*:下一步开始前必须串行执行多少次操作──RNN深度 = N──注意力采用树形归约时深度 = log(N),采用并行扫描时为1──决定 GPU 时间是深度,而不是操作数──

### 第 3 步:实测长序列扩展情况(Adım 3: Uzun dizilerde deneysel ölçekleme)

Çaplama zaman çizelgesi, doğrudan sunum$O(N)$差── 2026 Mac 笔记本上, 1000 个元素的序列快速到难测; 100,000 个元素则呈现清晰的线性扫描── Transformer,并与等效的12层 LSTM 之相比, 2016 yılında neden engellediğini anlamak için gerçek eğitim zamanını kullanmak zorunlu olacaktır.

## 实际应用(Use It)

2026 yıl halihazırda RNN'nin durumuna uygun:

| 情形 | 选择 |
|-----------|------|
| 流式推理，每次一个词元，恒定内存 | RNN 或状态空间模型（State-Space Model，SSM），如 Mamba、RWKV |
| 极长序列（>1M 个词元），注意力内存爆炸 | 线性注意力、Mamba 2、Hyena |
| 没有矩阵乘法加速器的边缘设备 | 深度可分离 RNN 的每瓦浮点运算性能仍占优 |
| 其他情形（训练、批量推理、最大 128K 上下文） | Transformer |

Mamba等状态空间模型 (SSM) doğasında yapılandırılmış parametrize edilmiş RNN'dir, iki avantajı vardır:$O(N)$扫描内存, ayrıca seçimle süzme gerçekleştirilen paralel eğitimler── bunlar Transformer'ın %90'ının kalitesine ulaşırken daha iyi长上下文扩展性──2026 yılında, çoğu ön kenardaki laboratuvar eğitimleri karışık SSM+Transformer 模型(Jamba、Samba gibi)── döngü kaybolmaz, yerine bileşen haline gelir──

## 交付成果(Gemiş Yap)

参见 `outputs/skill-architecture-picker.md`Bu beceri, uzunluğu, toplama ve eğitim bütçesine göre yeni bir dizi sorununun seçimi yapılandırılması için kullanılır.

## 练习(Eğitimler)

1. **简单。**Çekil`code/main.py`Orta `rnn_style`, ölçümün uzunluğu 64'ün gizli durum boyutuna değiştirmek, yeniden ölçmek.
2. **中等。**Temiz Python ile gerçekleştirilen işlem ve işlem için yapılan testlerin uzunluğu 1024'e ulaştığı zaman, işlem ve işlemlerin derinliği aynı değerle sonuçlanır.
3. **困难。**Bu işlemler, GPU'nun üstündeki PyTorch'a aktarılacak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 循环（Recurrence） | “RNN 是串行的” | 步骤 `t` 依赖步骤 `t-1` 的计算，迫使时间轴上的执行串行化。 |
| 串行深度（Serial depth） | “计算图有多深” | 相互依赖操作的最长链；即使硬件无限，它也约束实际耗时。 |
| 注意力（Attention） | “让词元相互观察” | 加权和 $\sum_j a_{ij} v_j$，其中 $a_{ij}$ 来自位置 $i$ 与 $j$ 的相似度分数。 |
| 上下文窗口（Context window） | “模型能看到多少” | 注意力层可接收的输入位置数；二次内存成本随此值扩展。 |
| 归纳偏置（Inductive bias） | “架构内置的假设” | 对数据形态的先验；卷积神经网络（Convolutional Neural Network，CNN）假设平移不变性，RNN 假设近期信息更重要。 |
| 状态空间模型（State-space model） | “有代数支撑的 RNN” | 通过结构化状态空间矩阵参数化循环，以支持并行训练。 |
| 二次瓶颈（Quadratic bottleneck） | “上下文为何昂贵” | 注意力内存相对于序列长度为 $O(N^2)$；Flash Attention 隐藏的是常数，而非扩展规律。 |

## 延伸阅读(Daha Fazla Okumak)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)Bu nedenle, bu süreçte, doğal dil işleme (NLP) ile ilgili çalışmaların devam etmesi için, bu süreçte, doğal dil işleme (NLP) ile ilgili çalışmaların devam etmesi gerekmektedir.
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural MT by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)Dikkat çekilme noktası, RNN'de yer aldı.
- [Hochreiter、Schmidhuber（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf):原始 LSTM 论文,留作参考。
- [Gu、Dao（2023）：Mamba：选择性状态空间的线性时间序列建模（Mamba: Linear-Time Sequence Modeling with Selective State Spaces）](https://arxiv.org/abs/2312.00752)Transformer'ın Modern Reactionı:
