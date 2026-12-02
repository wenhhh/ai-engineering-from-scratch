# Şapış:架构与微调(Şapış  Mimarlık & Güzel Düzenleme)

> Whisper, 30 saniyelik pencerede Transformer 编码器 解码器, 680.000h多语言弱监督音频 文本对上训练── 99 种语言上表现稳健, 文本对上训练── 99 种语言上表现稳健, 文本对上训练── 2026 yılının referans otomatik语音识别模型──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Problem)

OpenAI, Whisper'i 2022'de Eylül'de yayınladı. Bu, genel olarak mevcut araç biçiminde teslim edilen ilk otomatik ses tanıma (Automatic Speech Recognition, ASR) modeli:输入音频、获得文本,支持99种语言、耐受噪声,还能在笔记本电脑上运行── 2024 yılına kadar, OpenAI, Large-v3 和 Turbo'yu tanıttı. 2026 yılına kadar,播客转录、语音助手到YouTube 字幕, Whisper 都是默认基线──

Ama sen daima Sıfırlamayı Kara Kutusu Akış Su hattı olarak göremezsin. Bölge kaydırımı onu başarısız eder: teknik terimleri, konuşmalar, nüfus sesleri, özel isimler, kısa filmler ve sesler her zaman sorun çıkarabilir.

1. İçinde ne var ki?
2. Nasıl doğru bir şekilde bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parça, bir parçası, bir parçası, bir bir bir parçası, bir bir bir parçası, bir parçası, bir bir parçası, bir parçası, bir parçası, bir bir parçası, bir parçası, bir bir parçası, bir parçası, bir bir
3. Ne zaman, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, nasıl, bir şekilde, nasıl, nasıl, bir şekilde, nasıl, bir şekilde, bir şekilde, nasıl, bir şekilde, nasıl, bir şekilde, bir şekilde, nasıl, bir şekilde, nasıl, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde,

## 概念(Konsep)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 Transformer 编码器解码器。

- 输入:30 秒对数梅尔频谱图,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 Transformer 块──Large-v3 为 32 层、1280 维、20 个头──
- 解码器:`N`个 Transformer 块, içerir sonuç kendi dikkatini ve kodlayıcı çıkışına karşı kesinti dikkatini, büyüklüğü kodlayıcı ile aynıdır.
- 输出:在包含 51,865 个词元的词表上生成字节对编码(Byte-Pair Encoding,BPE)词元。

Büyük-v3 15.5 milyar parametre vardır. Turbo çözerek 32 katından 4 katıya düşecek, gecikme 8 katı kısaltılacak, kelime hatası oranı %1'e düşmeyecek.

**提示词格式（Prompt Format）。**Whisper is multi-task model, 解码器提示词中的特殊词元控制任务:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`Çeviri: 标签,标明音频中说的语言──省略它,Whisper 会先检测语言──
- `<|transcribe|>`Ya da`<|translate|>`: görev etiketi, with source language转录语音,或将其翻译为英语文本──
- `<|notimestamps|>`Sıcaklık, hız daha hızlı.

提示词让一个模型执行多种任务――把 `<|en|>`改为 `<|fr|>`Fransızca'ya dönüştü.

**30 秒窗口（30-Second Window）。**Tüm işlemler 30 saniyelik pencerede sabitlenir, uzun sesli bölükler, kısa sesli doldurulur.

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自Whisper 自身训练语料──你*必须*使用Whisper 的预处理(`whisper.audio.log_mel_spectrogram`),而非 `librosa.feature.melspectrogram`- Evet.

### 2026 yılın değişimi (2026 yılın değişimi)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(Düzgün ayarlama)

2026 Yıllık Standart Gezi:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2.  使用带`generate_with_loss` 回调 的`transformers.Seq2SeqTrainer`- Evet.
3. 参数高效方法: `q_proj`- Evet.`k_proj`- Evet.`v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU 内存需要降至1/4,WER 代价小于0.3──
4. Veriler az 10 saat, sadece küçük bir kodlama makinesi.
5. Whisper 自带分词器和提示词格式,绝不替换分词器──

社区结果: 20 小时医疗口述微调 Ortalama,医疗词汇 üzerindeki WER %12'den %4.5'e düştü; 4 小时冰岛语微调 Turbo,WER %18'den %6'e düştü.

```figure
sp-asr-attention
```

## 动手实现(Build It)

### 第 1 步:直接运行 Şapışmak(Adım 1: Kasadan Şapışmak çalıştırın)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe(
    "clip.wav",
    language="en",
    task="transcribe",
    temperature=0.0,
    condition_on_previous_text=False,  # prevents runaway repetition
)
print(result["text"])
for seg in result["segments"]:
    print(f"[{seg['start']:.2f}–{seg['end']:.2f}] {seg['text']}")
```

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(防止级联幻觉) ve`no_speech_threshold=0.6`(静音检测)

### 第 2 步:长音频分块(Adım 2: parça parça uzun şekli)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX 增加了三项功能:(1) Silero 语音活动检测(Voice Activity Detection,VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过`pyannote.audio`Yapılan konuşmalar için insan ayırması (diaryisation) ⋅2026 yılının üretim dönüşümü için kullanılan bir araçtır.

### 第 3 步:用 LoRA 微调(Adım 3: LoRA ile ince ayarlama)

```python
from transformers import WhisperForConditionalGeneration, WhisperProcessor
from peft import LoraConfig, get_peft_model

model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-large-v3-turbo")
lora = LoraConfig(
    r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"],
    lora_dropout=0.1, bias="none", task_type="SEQ_2_SEQ_LM",
)
model = get_peft_model(model, lora)
# model.print_trainable_parameters()  -> ~3M trainable / 809M total
```

随后使用标准 Trainer 循环,每1000 步保存检查点,在留出集上使用词错率,WER) 评估──

### 第 4 步:查看每层学到了什么(4 adım: her katmanın ne öğrendiğini incelemek)

```python
# Grab cross-attention weights during decode to see what the decoder attends to.
with torch.inference_mode():
    out = model.generate(
        input_features=features,
        return_dict_in_generate=True,
        output_attentions=True,
    )
# out.cross_attentions: layer × head × step × src_len
```

Bu kısım, sözcük zamanının iç ifadelerini fısıltıyor.

## 实际应用(Use It)

2026 yılının teknolojisi:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) 2026 yılının en hızlı CPU + GPU 推理运行时,原版快4倍,输出相同──

## 2026 yılında hâlâ üretim sorunları olacak.

- **静音上产生幻觉文本。**Whisper'in yazılım eğitim verileri, 感谢观看!、请订阅!和歌词──调用前始终使用 VAD 门控──
- **`condition_on_previous_text` 级联。**Bir görüntü kirlenmeden sonra penceresi.`False`- Evet.
- **短片段填充。**2 saniye sonra, son sesiniz daha sonra daha fazla ses duyurmaya başlar.`pad=False`Ya da kontrol altında.
- **错误的梅尔统计量。**Kütüphanenin Merel Özellikleri, Şapışmak yerine, Yaklaşık bir şekilde ortaya çıkar.`whisper.audio.log_mel_spectrogram`- Evet.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-whisper-tuner.md`❖ belirli alanlar için tasarlanmıştır

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ 
2. **中等。**- Yapımcılık`faster-whisper`, Transcript 10 dakika, yapay transcript ile karşılaştırın WER 尝试`language="auto"`İhtiyaçlı`language="en"`- Evet.
3. **困难。**Yüzü Sarmak`datasets`,选择 Whisper 不擅长的语言(如乌尔都语),在 2 小时数据上使用 LoRA 微调 Medium 两轮,报告 WER 变化──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(Daha Fazla Okumak)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356): Original Architektur ve eğitim programı
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 kat çözücü, 8 kat hızlandırıcı.
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747)Çeng音频、词级对齐和说话人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): Based CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper)Standart LoRA / 全量微调教程──
