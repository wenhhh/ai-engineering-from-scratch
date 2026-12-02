# GPT:因果语言建模(GPT  Sebep dili modeli)

> BERT Look Two Side, GPT Sadece Geçmişe Bakıyor.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT）
**Time:** ~75 分钟

## 问题(Problem)

语言模型回答一个问题:给定前 `t-1`个词元,第 `t`个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率分布是什么? 个词元的概率是什么? 个词元的概率是什么? 个词元的概率是什么? 个词元的概率是什么?

Tüm dizide bir şekilde bir sonluk eğitimi yapmak için, her pozisyonun tahminleri sadece daha önceki konumlara bağlı olmalıdır.

Çünkü bu, bir üç boyutlu element olarak gerçekleşir.`-inf`Bu pozisyonlar 0'a dönüşür. Her pozisyon sadece kendi ve önceki konumlarına odaklanır. Tüm dizide bir kez uygulanırken, bir kez ileriye doğru yayılmak N'in paralel bir dizide aşağıdaki kelimeyi öngörür.

GPT-1(2018)、GPT-2(2019)、GPT-3(2020)、GPT-4(2023)、GPT-5(2025)、Claude、Llama、Qwen、Mistral、DeepSeek、Kimi, hepsi aynı çekirdek döngüye sahip sadece çözücü因果 Transformer──区别在数据质量、规模、架构改进和后训,包括监督微调,SFT)、监督细调,SFT)、基于人类反的强化学习(RelHF)、直接偏好优化,Direct Preference Optimization,DPO) ve onun sonraki yöntemleri.

## 概念(Konsep)

![因果掩码形成三角注意力矩阵](../assets/causal-attention.svg)

### Maskeyi.

给定长度为 $N$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $N \times N$矩阵:

```math
M_{ij} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}
```

Yumuşaklıklı bir şekilde`M`Ekle: %2$\exp(-\infty) = 0$, örtülü konumların ağırlığı sıfırdır. Dikkat matçının her satırı sadece ön konumların olasılık dağılımını kapsar.

实现成本: bir kere `torch.tril()`调用──计算耗时:纳秒── tüm alanın etkisi:无处不在──

### Üçgen nereden geliyor?

掩码 genellikle dikkat üzerinde ek bir düzeltme olarak söylenir. 逆向推导就不神秘:注意是前平均的第三次改进,而三角形只是把该平均的循环边界写成矩阵.

**阶段 1：前缀平均。**En basit sonuç sırası özet: konum$i$ dönüşüm pozisyonu $0 \ldots i$∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞`out[i] = X[:i+1].mean(0)`△ Aynı hesaplama tek kez yapılabilir: △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                           

```python
import numpy as np

A = np.tril(np.ones((n, n)))
A = A / A.sum(axis=1, keepdims=True)
out = A @ X
```

$A$- Evet .$i$ davranış$[1/(i+1), \ldots, 1/(i+1), 0, \ldots, 0]$◊ karşı köşenin üstündeki sıfırın nedeni vardır.

**阶段 2：学习权重。**均平均认为每个过去词元同样相关──用学习到的分数矩阵 `S`│ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │`-inf`输入,因为 `exp(-inf) = 0`- ...

```python
def softmax(x, axis):
    e = np.exp(x - np.max(x, axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)

S = S + np.triu(np.full((n, n), -np.inf), k=1)
A = softmax(S, axis=1)
out = A @ X
```

Aynı üçgen, aynı çizgi, aynı metron, aynı metron çarpı.`-inf`掩码 yeni bir mekanizma değil, sadece aşama 1'nin sıfır elementlerinin softmax 输入域に dönüştürülmesi.

**阶段 3：内容相关权重。**阶段 2 中,`S`Geliştirilmesinden sonra sabitlenir: hangi sözcük içeriği olursa olsun, konum 7 pozisyon 3'ün ağırlığı aynıdır.`S = Q @ K.T / sqrt(d_k)`其他部分不变,掩码、softmax、矩阵乘法完全相同──

Üç aşama, bir değişmezlik: Aşağı üç köşeler sıradan bir sırada çarpılır.

```figure
mask-derivation
```

### ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ...

訓練時, bütün için `(N, d_model)`序列做一次前向传播,计算 N 个交叉损失(每位置一个),求和并反向传播──沿序列并行, böylece GPT 训练能够扩展:一次 GPU 计算可处理单批 1M 个词元──

推理时逐词元生成──输入 `[t1, t2, t3]`- Al .`t4`,输入 `[t1, t2, t3, t4]`- Al .`t5`,输入 `[t1, t2, t3, t4, t5]`- Al .`t6`△Keyvalue缓存(KV Cache,第 12 课)保存 `t1…tn`Bu nedenle, bu konudaki en önemli neden, bu konudaki en önemli neden ise, bu konudaki en önemli neden ise, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki en önemli nedenlerden biri olan, bu konudaki konudaki en önemli nedenlerden biri olan, bu konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konudaki konud

### 损失:错位一个词元(Kayba  bir bir değişim)

给定词元 `[t1, t2, t3, t4]`- ...

- 输入:`[t1, t2, t3]`
- 目標:`[t2, t3, t4]`

Her bir pozisyon için .`i`计算 `-log P(target_i | inputs[:i+1])`, request和, yani tüm dizinin birincisi elde ──

Dinlediğiniz her Transformer 言語模型はこの損失訓練をします.

### 解码策略(Kodulama stratejileri)

Trenin ardından, seçim insanların hayalinden daha önemlidir.

| 方法 | 作用 | 使用时机 |
|--------|--------------|-------------|
| 贪心（Greedy） | 每步取最大值位置 | 确定性任务、代码补全 |
| 温度（Temperature） | 逻辑值除以 T 后采样 | 创作任务；T 越高，多样性越强 |
| Top-k | 仅从概率最高的 k 个词元采样 | 去掉低概率尾部 |
| Top-p（核采样，Nucleus Sampling） | 从累计概率 ≥ p 的最小集合采样 | 2020 年后的默认方案，适应分布形状 |
| Min-p | 保留满足 `p > min_p * max_p` 的词元 | 2024 年后使用；比 top-p 更擅长排除长尾 |
| 推测解码（Speculative decoding） | 草稿模型提出 N 个词元，大模型验证 | 相同质量下延迟降低 2–3 倍 |

2026 yılında, min-p 配合温度 0.7 açık ağırlık modelinin mantıklı bir değeridir.

### GPT 配方为何有效(GPT tarifini nasıl çalıştı)

1. **仅解码器。**无编码器开销, her aşamada FFN ile bir kez dikkat et.
2. **扩展。**124M → 1.5B → 175B → 万亿──Chinchilla 扩展定律(第 13 课) size bütçeyi nasıl hesaplayacağınızı söyleyin──
3. **上下文学习（In-Context Learning）。**Yaklaşık 6B13B 时涌现, model gereksinimsiz küçük düzenlemeler takip edilebilir az örnek örnekler
4. **RLHF。** İnsan tercihlerine dayanan, ıııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı
5. **前置归一化、RoPE 与 SwiGLU。**Büyük çaplı eğitimlerin sabit kalmasını sağlayın.

GPT-2'den bu yana, çekirdek yapı değişimleri büyük değil.

```figure
causal-mask
```

## 动手实现(Build It)

### 第 1 步:因果掩码(Adım 1: sebep maskası)

参见 `code/main.py`, sadece bir satır:

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

Bu da tüm mekanizma.

### 第 2 步:两层类 GPT 模型(Adım 2: 2 katlı GPT-ish modeli)

堆叠两个解码器模块(带掩码自注意力与FFN,没有交叉注意力)。添加词元嵌入、位置编码和反嵌入(Unembedding),后者与词元嵌入矩阵共享权重,这是GPT-2'den gelen standart teknik。

### 第 3 步:端到端下一词元预测(Adım 3: Sonraki belirti tahmin, sonundan sonuna)

20 词元玩具词表上, for each position generate logical value──对错位一个词元的目标计算交叉损失──不计算梯度,只做前向传播合理性检查──

### 第4 步:采样(Adım 4: örnekleme)

实现贪心、温度、top-k、top-p、min-p──对固定提示词分行并比较输出──一个采样函数约10 行──

## 实际应用(Use It)

2026 yılının PyTorch 惯用写法:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")
tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")

prompt = "Attention is all you need because"
inputs = tok(prompt, return_tensors="pt")
out = model.generate(
    **inputs,
    max_new_tokens=64,
    temperature=0.7,
    top_p=0.9,
    do_sample=True,
)
print(tok.decode(out[0]))
```

İçeride`generate()`执行前向传播,取最终位置逻辑值,采样下一词元并追加,然后重复──所有生产大语言模型推理技术(vLLM、TensorRT-LLM、llama.cpp、Ollama、MLX) hepsi aynı döngüyü gerçekleştirdi, ve büyük miktarda optimize edildi:批量预填充、连续批处理、KV 缓存分页、推测解码──

**GPT 与 BERT，各用一行解释：**GPT 预测 $P(x_t \mid x_{<t})$,BERT 预测 $P(x_{\text{masked}} \mid x_{\text{unmasked}})$                                                                                                                                                                                                                                                              

## 交付成果(Gemiş Yap)

参见 `outputs/skill-sampling-tuner.md`◊ Bu beceri yeni oluşturma görevleri için parametre seçme,并标明何时必须确定性解码──

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, test softmax 后因果注意力矩阵为下三角──抽查第 3 行, sadece 03 列 üzerinde ağırlıklı olmalıdır──
2. **中等。**实现宽度为 4束搜索(Beam Search) ―― 在 10 个短提示词上比较beam-4与贪心的困惑度──束搜索总能胜出吗?
3. **困难。**实现推测解码:微型二层模型生成草稿,六层模型验证―― 100 kez uzunluğu 64'ün tamamı ölçümün gerçek zaman tüketimini hızlandırmak için, çıkışın ve验证 modelinin açgözlülüğünün çıkışının doğrulanmasını sağlar.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 因果掩码（Causal mask） | “三角形” | 向注意力分数添加上三角 `-inf` 矩阵，使位置 `i` 只看到位置 `≤ i`。 |
| 下一词元预测（Next-token prediction） | “损失” | 每个位置上，模型分布相对于真实下一词元的交叉熵。 |
| 自回归（Autoregressive） | “每次生成一个” | 将输出反馈为输入；只有训练时并行，生成时不并行。 |
| 逻辑值（Logits） | “softmax 前的分数” | 语言模型头在 softmax 前的原始输出，采样基于这些值。 |
| 温度（Temperature） | “创造力旋钮” | 逻辑值除以 $T$；$T \to 0$ 为贪心，$T \to \infty$ 为均匀分布。 |
| Top-p | “核采样” | 将分布截断为概率和 $\ge p$ 的最小集合，再从剩余部分采样。 |
| Min-p | “比 top-p 更好” | 保留满足 `p ≥ min_p × max_p` 的词元；截断阈值随分布尖锐程度适应。 |
| 推测解码（Speculative decoding） | “草稿与验证” | 低成本模型提出 N 个词元，大模型并行验证。 |
| 教师强制（Teacher forcing） | “训练技巧” | 训练时输入真实的前一词元，而非模型预测，是序列到序列语言模型的标准做法。 |

## 延伸阅读(Daha Fazla Okumak)

- [Radford 等（2018）：通过生成式预训练改进语言理解（Improving Language Understanding by Generative Pre-Training）](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf):GPT-1:
- [Radford 等（2019）：语言模型是无监督多任务学习者（Language Models are Unsupervised Multitask Learners）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf):GPT-2:
- [Brown 等（2020）：语言模型是少样本学习者（Language Models are Few-Shot Learners）](https://arxiv.org/abs/2005.14165)GPT-3:
- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)Bu yüzden de bu konuda bir şey yapmamalıyız.
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):典型因果语言模型参考代码──
