# خودآهنگ语音识别:CTC、RNN-T 与注意力(تشخیص زبان (ASR)  CTC, RNN-T, توجه)

> 语音识别 در هر مرحله از انجام صوتی分类، دوباره با استفاده از درک انگلیسی و静音 در یک سلسله مدل ارتباط نتایج CTC、RNN-T 和注意力是三条路线── انتخاب یک روش،并理解原因──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络），阶段 5 · 10（注意力）
**Time:** ~45 分钟

## 问题(مشکل)

شما یک بخش 10 ثانیه ٬16 kHz از صدا دارید، امیدواریم که از این نوع رشته ها استفاده کنیم. مشکلات ناشی از ساختار:

سه راه ساخت و ساز این مشکل را حل کرد:

1. **连接时序分类（Connectionist Temporal Classification，CTC）。**输出每的词元概率,其中包含特殊的*空白词元(Blank) *。解码时合并重复并移除空白──非自归、速度快,wav2vec 2.0 和 MMS 使用它──
2. **循环神经网络转导器（Recurrent Neural Network Transducer，RNN-T）。**联合网络根据编码器和先前词元预测 下一个词元,支持流式处理──Google 端侧 ASR 和 NVIDIA Parakeet 使用它──
3. **注意力编码器–解码器（Attention Encoder-Decoder）。**编码器将音频压缩为隐藏状态,解码器通过交叉注意力自归归生成词元――Whisper 和 SeamlessM4T 使用它――

سال 2026 ,LibriSpeech test-clean 上最先进的词错率为1.4%(NVIDIA Parakeet-TDT-1.1B) و 1.58%(Whisper-Large-v3-turbo)

## مفهوم

![三种 ASR 建模方式：CTC、RNN-T 和注意力编码器–解码器](../assets/asr-formulations.svg)

**CTC 直觉。**编码器输出 `T`个级分布, هر توزیع پوشش`V+1`个词元(V 个字符加空白) ⋅ هدف字符串 `y`                `U < T`وقتی که همه چیز می تواند خم شود`y` برای همه حساب شده. CTC 损失 برای همه این  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه  برای همه 

优点:非自归、可流式处理、不需前──缺点是*条件独立假设) *:各预测彼此独立,因此没有内部语言模型──可通过束搜索或浅层融合引入外部语言模型──Language Model,LM)弥补──

**RNN-T 直觉。**增加一个嵌入式词元历史的*预测器(Predictor) *网络,以及把预测器状态与编码器合并成 `V+1`联合分布的*连接器(Joiner) *(`+1`نشان دادن ارزش خالی یا عدم خروجی) ・ آن به طور آشکار ساخت CTC 忽略的条件依赖―― هر گام تنها به گذشته 与词元 بستگی دارد، بنابراین حمایت از جریان پردازش――

优点:支持流式处理并包含内部语言模型──缺点: آموزش پیچیده تر、耗内存 بیشتر(三维损失格);RNN-T 损失内核本身就构成一类库──

**注意力编码器–解码器。**编码器用 632层变压器 处理对数梅尔──解码器也有 632层,通过对编码器输出做交叉注意,自归生成词元──没有对齐约束,注意力可查看音频任意位置──除非限制注意力,否则不能流式处理(例如 2024年分块的语流)──

优点:离线 ASR 质量最高,可用标准序列到序列(序列到序列,seq2seq) ابزار آموزش آسان。缺点: خود بازگشت تاخیر و طول تولید به تناسب درست, نیاز به اضافی انجنیری才能流式处理。

### 词错误率:核心指标(WER: شماره ی یک)

**词错误率（Word Error Rate，WER）**= $(S + D + I) / N$، از جمله$S$در عوض تعداد،$D$برای حذف تعداد،$I$برای شماره ی وارد شدن$N$برای ارجاع به متن کلمات زیادی. برای مقایسه با سطح انسان. برای مقایسه با سطح انسان. برای مقایسه با سطح انسان. برای مقایسه با سطح زبان. برای مقایسه با تعداد کلمات.

| 模型 | LibriSpeech test-clean | LibriSpeech test-other | 大小 |
|-------|------------------------|------------------------|------|
| Parakeet-TDT-1.1B | 1.40% | 2.78% | 11 亿参数 |
| Whisper-Large-v3-turbo | 1.58% | 3.03% | 8.09 亿 |
| Canary-1B Flash | 1.48% | 2.87% | 10 亿 |
| Seamless M4T v2 | 1.7% | 3.5% | 23 亿 |

它们均基于编码器解码器或RNN-T──纯CTC 系统(wav2vec 2.0) در آزمایش پاک بالا حدود 1.82.1%──

```figure
ctc-collapse
```

## 动手实现(بنیادش کنید)

### 第 1 步:CTC 贪心解码( مرحله 1: طمع آمیز رمزگذاری CTC)

```python
def ctc_greedy(frame_logits, blank=0, vocab=None):
    # frame_logits: list of per-frame probability vectors
    preds = [max(range(len(p)), key=lambda i: p[i]) for p in frame_logits]
    out = []
    prev = -1
    for p in preds:
        if p != prev and p != blank:
            out.append(p)
        prev = p
    return "".join(vocab[i] for i in out) if vocab else out
```

两条规则:合并连续重复,删除空白──例如 `a a _ _ a b b _ c`→ `a a b c`

### 第2 步:CTC 束搜索( مرحله 2: چراغ جستجو CTC)

```python
def ctc_beam(frame_logits, beam=8, blank=0):
    import math
    beams = [([], 0.0)]  # (tokens, log_prob)
    for p in frame_logits:
        log_p = [math.log(max(pi, 1e-10)) for pi in p]
        candidates = []
        for seq, lp in beams:
            for t, lpt in enumerate(log_p):
                new = seq[:] if t == blank else (seq + [t] if not seq or seq[-1] != t else seq)
                candidates.append((new, lp + lpt))
        candidates.sort(key=lambda x: -x[1])
        beams = candidates[:beam]
    return beams[0][0]
```

                                                                                                                                                                                                                                                              

### 第3 步:词错率( مرحله 3: WER)

```python
def wer(ref, hyp):
    r, h = ref.split(), hyp.split()
    dp = [[0] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1):
        dp[i][0] = i
    for j in range(len(h) + 1):
        dp[0][j] = j
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            cost = 0 if r[i - 1] == h[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost,
            )
    return dp[len(r)][len(h)] / max(1, len(r))
```

### 第4 步: استفاده از همسری 推理( مرحله 4: نتیجه گیری در برابر همسری)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("clip.wav")
print(result["text"])
```

几行代码即可调用 2026 سال قوی ترین ASR عمومی ⋅ در 24 GB GPU سرعت اجرا بالا حدود 20 برابر از زمان واقعی ⋅

### 第 5 步: استفاده از پارکیت یا wav2vec 2.0 流式处理(پای 5: پخش با Parakeet یا wav2vec 2.0)

```python
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="nvidia/parakeet-tdt-1.1b")
for chunk in streaming_audio():
    print(asr(chunk, return_timestamps=True))
```

流式 ASR 需要分块编码器注意与跨块状态传递;使用支持这些能力的库(Parakeet 用NeMo,或使用带 `chunk_length_s``transformers`流水线)

## 实际应用(استفاده کنید)

سال 2026:

| 情况 | 选择 |
|-----------|------|
| 英语、离线、追求最高质量 | Whisper-large-v3-turbo |
| 多语言、要求稳健 | SeamlessM4T v2 |
| 流式、低延迟 | Parakeet-TDT-1.1B 或 Riva |
| 边缘端、移动端、延迟 <500 ms | 量化 Whisper-Tiny 或 Moonshine（2024） |
| 长音频 | 基于语音活动检测分块的 Whisper（WhisperX） |
| 专业领域（医疗、法律） | 微调 wav2vec 2.0，加领域语言模型融合 |

## سال 2026 هنوز به تولید وارد می شود مشکلات (در سال 2026)

- **没有语音活动检测（Voice Activity Detection，VAD）。**به عنوان مثال 感谢观看!──始终使用 VAD 把关──
- **字符、词与子词级 WER 混淆。**应在文本归归一化 (小写、去标点) *之后* گزارش词级 WER。
- **语言识别漂移。**Whisper خودآهنگ زبان شناخت会将杂音频错分为日语或威尔士语;已知语言时强制设置 `language="en"`
- **长音频不分块。**+ "سسس"  پنجره برای مدت 30 ثانیه,更长内容使用 `chunk_length_s=30, stride=5`

## 交付成果(باده اش)

保存为 `outputs/skill-asr-picker.md`◊ برای تعیین هدف تعینات انتخاب مدل٬ راهبرد های حل کد٬ تقسیم بندی و مدل های زبان

## تمرینات

1. **简单。**运行 `code/main.py` آن را به ساخت دستکاری CTC 输出做贪心解码,并与参考文本比较计算 WER
2. **中等。**به طور صحیح برای تحقق مرحله دوم، در نظر بگیرید که چگونه می توان با 10 نمونه از مجموعه داده های ترکیب با مقایسه با رمز و ترفند
3. **困难。**در[LibriSpeech test-clean 数据集](https://www.openslr.org/12)上 استفاده `whisper-large-v3-turbo`◊ حساب کردن ◊ WER از 100 条语句, با داده های عمومی مقایسه

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 连接时序分类（CTC） | 空白词元损失 | 对所有帧到词元对齐进行边缘化；非自回归。 |
| 循环神经网络转导器（RNN-T） | 流式损失 | CTC 加下一词元预测器；能处理词序。 |
| 注意力编码器–解码器（Attention Enc-Dec） | Whisper 风格 | 编码器加交叉注意力解码器；离线质量最佳。 |
| 词错误率（WER） | 要报告的那个数字 | 词级 `(S+D+I)/N`。 |
| 空白（Blank） | 空内容 | CTC 中表示“本帧不输出”的特殊词元。 |
| 语言模型融合（LM Fusion） | 外部语言模型 | 束搜索时加入加权的语言模型对数概率。 |
| 语音活动检测（VAD） | 静音门控 | 检测语音活动，裁去非语音内容。 |

## 延伸阅读( ادامه مطلب)

- [Graves 等（2006）：连接时序分类](https://www.cs.toronto.edu/~graves/icml_2006.pdf):CTC 论文。
- [Graves（2012）：使用循环神经网络进行序列转导](https://arxiv.org/abs/1211.3711):RNN-T 论文。
- [Radford 等 / OpenAI（2022）：Whisper，通过大规模弱监督实现稳健语音识别](https://arxiv.org/abs/2212.04356):2022 سال کلاسیک مقاله,2024 سال گسترش به v3-توربو
- [NVIDIA NeMo：Parakeet-TDT 模型卡](https://huggingface.co/nvidia/parakeet-tdt-1.1b):2026 سال 排行榜领先者
- [Hugging Face：Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard): پوشش 25 مدل و بیشتر
