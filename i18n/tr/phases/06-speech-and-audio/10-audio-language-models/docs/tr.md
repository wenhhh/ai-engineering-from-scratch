# 音频语言模型:Qwen2.5-Omni、Audio Flamingo 与 GPT-4o Audio(Audio-Language Models  Qwen2.5-Omni, Audio Flamingo, GPT-4o Audio)

> 2026 yılının sesli dil modeli, ses, çevresel ses ve müzik üzerinde düşünülebilir. Qwen2.5-Omni-7B MMAU-Pro'da GPT-4o Audio,Audio Flamingo'nun üst düzeyinde, LongAudioBench'de Gemini 2.5 Pro'dan üst düzeylerde. Açık ve kapalı modeller arasındaki fark, yalnızca çok sayıda sesli görevde, tüm modeller kendi seviyesine yaklaşıyor.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 12 · 03（视觉语言模型），阶段 7 · 10（音频 Transformer）
**Time:** ~45 分钟

## 问题(Problem)

Bir dakika sonra bir köpek çığlık atıyor, biri durup bağırıyor, sonra sessizce soru sormak için birçok açıdan kullanılabilir.

- **转录。**说了什么?属于自动语音识别(Automatic Speech Recognition,ASR) 
- **语义推理。**Bu adam tehlikede mi? Köpeklerin çığlıklarını, bağırışlarını ve seslerini bir arada anlamaya gerek var mı?
- **音乐推理。**Hangi aletler melodi çalıyor?
- **长音频检索。**Bu 90 dakikalık ders sırasında, öğretmen nerede derecenin düşüşünü açıkladı?

Bir model bir ipucu ile bu soruları cevaplar.**音频语言模型（Audio-Language Model，ALM；大型版本也称 LALM）**                                                                                                                                                                                                                                                              

## 概念(Konsep)

![音频语言模型：音频编码器、投影器与大语言模型解码器](../assets/alm-architecture.svg)

### 三组件模板(Üç bileşenli şablon)

2026'da her bir şehrin aynı kemikleri vardır.

1. **音频编码器（Audio Encoder）。**Şapışmak 编码器、BEATs、CLAP、WavLM,或模型自定义编码器──
2. **投影器（Projector）。**LYTEER veya MULTILAYER SENSIPLERMACHINE (Multilayer Perceptron, MLP), büyük dil modelinin kelimelerine bağlanan bir ses kodlayıcı özelliktir.
3. **大语言模型（Large Language Model，LLM）。**Llama、Qwen veya Gemma'nın çözücüüne dayanan, 接收交错的文本与音频词元,生成文本──

訓練:

- **阶段 1。**结编码器和LLM, yalnızca ASR / 音频描述数据上训练投影器──
- **阶段 2。**Bu nedenle, bu konularda, bir dizi farklı yönlendirmeler yapılır.
- **阶段 3（可选）。**语音输入与输出需要增加语音解码器,Qwen2.5-Omni 和 AF3-Chat 采用这种方式──

### 2026 yıl model versiyonu (Moduel Map 2026)

| 模型 | 骨干 | 音频编码器 | 输出模态 | 获取方式 |
|-------|----------|---------------|-----------------|--------|
| Qwen2.5-Omni-7B | Qwen2.5-7B | 自定义 + Whisper | 文本 + 语音 | Apache-2.0 |
| Qwen3-Omni | Qwen3 | 自定义 | 文本 + 语音 | Apache-2.0 |
| Audio Flamingo 3 | Qwen2 | AF-CLAP | 文本 | NVIDIA 非商业 |
| Audio Flamingo Next | Qwen2 | AF-CLAP v2 | 文本 | NVIDIA 非商业 |
| SALMONN | Vicuna | Whisper + BEATs | 文本 | Apache-2.0 |
| LTU / LTU-AS | Llama | CAV-MAE | 文本 | Apache-2.0 |
| GAMA | Llama | AST + Q-Former | 文本 | Apache-2.0 |
| Gemini 2.5 Flash/Pro（闭源） | Gemini | 专有 | 文本 + 语音 | API |
| GPT-4o Audio（闭源） | GPT-4o | 专有 | 文本 + 语音 | API |

### 基准现实检验,2026 年(Benchmark reality check (2026))

**MMAU-Pro。**1800 soru cevapları, kapsamı语音、声音、音乐及混合任务, ayrıca多音频子集を含む

| 模型 | 总体 | 语音 | 声音 | 音乐 | 多音频 |
|-------|---------|--------|-------|-------|-------------|
| Gemini 2.5 Pro | ~60% | 73.4% | 51.9% | 64.9% | ~22% |
| Gemini 2.5 Flash | ~57% | 73.4% | 50.5% | 64.9% | 21.2% |
| GPT-4o Audio | 52.5% | — | — | — | 26.5% |
| Qwen2.5-Omni-7B | 52.2% | 57.4% | 47.6% | 61.5% | ~20% |
| Audio Flamingo 3 | ~54% | — | — | — | — |
| Audio Flamingo Next | LongAudioBench 最先进水平 | — | — | — | — |

**多音频一列暴露了所有模型的短板。**Dört seçim bir tahmin doğru oranı %25'dir, çoğu model bu seviyede bulunmaktadır.

### 2026 yıl LALM 有用的场景(LALM'lerin 2026 yılında yararlı olduğu yer)

- **呼叫中心录音合规审计。**客服 has say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say say
- **无障碍。**Sağır kullanıcılara ses olaylarını anlatmak için sadece kayıt yaptırmak değil.
- **内容审核。**检测暴力语言、威胁语气及背景上下文──
- **播客 / 会议分章。**生成语义摘要, sadece konuşma sırasından ayırmak değil.
- **音乐曲库分析。**Tüm B bölümlerini bul.

### 尚不适用的场景(Yolsuz olduğu yerlerde (hâlâ)

- 细粒度乐理,细于和弦层面的分析──
- 长对话中带话人归属的推理, 10 分以上就会退化──
- %22'26'da %22'si %26'da %22'si %26'da %22'si %26'da %22'si %26'da %22'si %26'da %22'si %26'da %22'si %26'da %22'si %26'si %22'si %26'si %22'si %22'si %26'si %22'si %22'si %22'si %26'si %22'si %22'si %26'si %22'si %26'si %22'si %26'si %26'si %22'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %26'si %2'si %26'si%'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'si'
- Gerçek zamanlı akışlı düşünce, çoğu model çevrimiçi bir toplu düşünce kullanır.

```figure
v4-alm-tokens
```

## 动手实现(Build It)

### 第 1 步:查询 Qwen2.5-Omni(Adım 1: sorgu Qwen2.5-Omni)

```python
from transformers import AutoModelForCausalLM, AutoProcessor

processor = AutoProcessor.from_pretrained("Qwen/Qwen2.5-Omni-7B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-Omni-7B", torch_dtype="auto")

audio, sr = load_wav("clip.wav", sr=16000)
messages = [{
    "role": "user",
    "content": [
        {"type": "audio", "audio": audio},
        {"type": "text", "text": "What sounds do you hear, and what's happening?"},
    ],
}]
inputs = processor.apply_chat_template(messages, tokenize=True, return_tensors="pt")
output = model.generate(**inputs, max_new_tokens=200)
print(processor.decode(output[0], skip_special_tokens=True))
```

### 第 2 步:投影器模式(Adım 2: Projector model)

```python
import torch.nn as nn

class AudioProjector(nn.Module):
    def __init__(self, audio_dim=1280, llm_dim=4096):
        super().__init__()
        self.down = nn.Linear(audio_dim, llm_dim)
        self.act = nn.GELU()
        self.up = nn.Linear(llm_dim, llm_dim)

    def forward(self, audio_features):
        return self.up(self.act(self.down(audio_features)))
```

Bu kadar basit olarak, projector genellikle 1 3 个线性层构成的.

### 第 3 步:测试 MMAU / LongAudioBench(Adım 3: Benchmarking MMAU / LongAudioBench)

```python
from datasets import load_dataset
mmau = load_dataset("gamma-lab-umd/MMAU-Pro", split="test")
mcq = mmau.filter(lambda item: len(item["choices"] or []) > 1)

correct = 0
for item in mcq:
    answer = call_model(item["audio_path"], item["question"], item["choices"])
    if answer == item["answer"]:
        correct += 1
print(f"Accuracy: {correct / len(mcq):.3f}")
```

`audio_path` 指向数据集仓库中的`data.zip`Bu nedenle, bu tamamen uyum döngüsü sadece temel mantıklılık kontrolü için kullanılır, sonuçları yayınlanan MMAU-Pro 基准 sonuçlarıyla doğrudan karşılaştırılamaz.`model_output`列, sonra运行 [MMAU-Pro 仓库](https://github.com/sonalkum/MMAUPro)Orta `evaluate_mmau_pro_comprehensive.py`应分别报告各个 `category`(dedikleri, sesleri, müzikleri, çokluları) sonucu olarak, toplam sayı modelin zayıflıklarını örtbas eder.

## 实际应用(Use It)

| 任务 | 2026 年选择 |
|------|-----------|
| 自由形式音频问答，开放 | Qwen2.5-Omni-7B |
| 长音频最佳开放模型 | Audio Flamingo Next |
| 最佳封闭模型 | Gemini 2.5 Pro |
| 语音输入与输出智能体 | Qwen2.5-Omni 或 GPT-4o Audio |
| 音乐推理 | Audio Flamingo 3 或 2，使用专门面向音乐的 AF-CLAP |
| 呼叫中心审计 | 通过 API 使用 Gemini 2.5 Pro，结合政策文档的检索增强生成（RAG） |

## 常见陷(Şeytanlar)

- **过度相信多音频能力。**Eğer görev soruyorsa hangi bölümde X var, asane seviyedeki gösterim gerçek varlıklı olacaktır.
- **长音频退化。**超过 10 分钟, çoğu model konuşmacılıktan ayrılır, tekrar sonuçlanır.
- **静音幻觉。**Whisper 编码器的 LALM 继承了同类问题──加入语音活动检测(VAD)门控──
- **挑选有利基准。**厂商博客突出表现最好的类别──应亲自运行 MMAU-Pro 多音频子集──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-alm-picker.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △    △ △ △ △                                     

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`,Taksil projector modelini ve sesli ekleme 文字词元から输出词元の模拟 LALM 路由〜
2. **中等。**100 MMAU-Pro 语音样本 üzerinde Qwen2.5-Omni-7B'yi değerlendirme, çalışma raporlarıyla karşılaştırmak
3. **困难。**构建最小音频描述基线:BEATs 编码器、双层投影机、结的Llama-3.2-1B──仅在AudioCaps 上微调投影机,在Clotho-AQA 上与SALMONN 比较──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 大型音频语言模型（Large Audio-Language Model，LALM） | 音频 ChatGPT | 音频编码器加投影器加 LLM 解码器。 |
| 投影器（Projector） | 适配器 | 将音频特征映射到 LLM 嵌入空间的小型 MLP。 |
| MMAU | 那个基准 | 跨语音、声音和音乐的 1 万对音频问答。 |
| MMAU-Pro | 更难的 MMAU | 1800 道多音频或偏重推理的问题。 |
| LongAudioBench | 长音频评估 | 多分钟片段搭配语义查询。 |
| 语音输入与输出（Voice-In / Voice-Out） | 语音原生 | 模型直接接收并输出语音，不绕道文本。 |

## 延伸阅读(Daha Fazla Okumak)

- [Chu 等（2024）：Qwen2-Audio 论文](https://arxiv.org/abs/2407.10759)Bu nedenle, bu konuya değinmek için:
- [Alibaba（2025）：Qwen2.5-Omni 模型](https://huggingface.co/Qwen/Qwen2.5-Omni-7B):语音输入与输出──
- [NVIDIA（2025）：Audio Flamingo 3 论文](https://arxiv.org/abs/2507.08128): 开放长音频领先模型──
- [NVIDIA（2026）：Audio Flamingo Next 论文](https://arxiv.org/abs/2604.10905)LongAudioBench, en ileri seviyede.
- [Tang 等（2023）：SALMONN 论文](https://arxiv.org/abs/2310.13289):双编码器先驱──
- [MMAU-Pro 排行榜](https://sonalkum.github.io/mmau-pro/) 2026 yıl 实时排名──
