# 音频语言模型:Qwen2.5-Omni、Audio Flamingo 与 GPT-4o Audio(نموذجات اللغة الصوتية  Qwen2.5-Omni, Audio Flamingo, GPT-4o Audio)

> 2026 عام الصوت اللغة النموذج يمكن أن يتم التفكير في语音、环境声音和音乐. Qwen2.5-Omni-7B في MMAU-Pro فوق التتبع GPT-4o Audio,Audio Flamingo Next في LongAudioBench فوق Gemini 2.5 Pro.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 12 · 03（视觉语言模型），阶段 7 · 10（音频 Transformer）
**Time:** ~45 分钟

## مشكلة (المشكلة)

في 5 ثوانٍ صوتية، أولاً يكون هناك كلب يصرخ، ثم شخص ما يصرخ، ثم يصوت، يمكن أن يطرح سؤال مفيد من زاوية متعددة:

- **转录。**说了什么?属于自动语音识别(Automatic Speech Recognition,ASR) 
- **语义推理。**هل هذا الشخص في خطر؟
- **音乐推理。**أي أدوات تعزف المود؟
- **长音频检索。**في هذه الدورة 90 دقيقة، أين أوضح المعلم انخفاض التدرج؟

نموذج من خلال نصيحة كلمة الإجابة على هذه الأسئلة، هو**音频语言模型（Audio-Language Model，ALM；大型版本也称 LALM）** مختلفة عن ASR خالص،LALM 生成自由形式的自然语言回答,而不是 مجرد تحويل‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## مفهوم (المفهوم)

![音频语言模型：音频编码器、投影器与大语言模型解码器](../assets/alm-architecture.svg)

### 三组件模板 ((المعينة المكونة من ثلاثة مكونات)

كل مدينة في عام 2026 لديها نفس الهيكل

1. **音频编码器（Audio Encoder）。*** * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
2. **投影器（Projector）。**باستخدام مستوى أو مستوى متعدد من آلة الإدراك (Multilayer Perceptron,MLP) ، سيتم توصيل خصائص المعدل الصوتي إلى كلمات نموذج اللغة الكبرى.
3. **大语言模型（Large Language Model，LLM）。**基于 Llama、Qwen 或 Gemma 的解码器,接收交错的文本与音频词元,生成文本──

التدريب:

- **阶段 1。**结编码器和LLM, فقط على ASR / 音频描述数据 على تدريب الموقع
- **阶段 2。**في اتباع المواصفات الصوتية المهام التوجيهة (سوالات، أسئلة، تقرير، فهم الموسيقى)
- **阶段 3（可选）。**语音输入和输出需要增加语音解码器,Qwen2.5-Omni 和 AF3-Chat 采用这种方式──

### 2026 年模型版图 (خريطة النموذج لعام 2026)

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

### 基准现实检验,2026 年(تحقق الواقع المرجعي (2026))

**MMAU-Pro。**1800 على أسئلة وأجوبة، تغطي语音、声音、音乐及混合任务، أيضاً تتضمن多音频子集──

| 模型 | 总体 | 语音 | 声音 | 音乐 | 多音频 |
|-------|---------|--------|-------|-------|-------------|
| Gemini 2.5 Pro | ~60% | 73.4% | 51.9% | 64.9% | ~22% |
| Gemini 2.5 Flash | ~57% | 73.4% | 50.5% | 64.9% | 21.2% |
| GPT-4o Audio | 52.5% | — | — | — | 26.5% |
| Qwen2.5-Omni-7B | 52.2% | 57.4% | 47.6% | 61.5% | ~20% |
| Audio Flamingo 3 | ~54% | — | — | — | — |
| Audio Flamingo Next | LongAudioBench 最先进水平 | — | — | — | — |

**多音频一列暴露了所有模型的短板。**معدل صحة التخمينات هو 25٪، معظم النماذج على هذا المستوى بالقرب.

### 2026 سنة LALM 有用场景 ((حيث تكون LALM مفيدة في 2026)

- **呼叫中心录音合规审计。**هل قال العميل ما هو المفروض؟
- **无障碍。**إلى المستخدم المفتوح وصف الحدث الصوتي، وليس مجرد تحويل.
- **内容审核。**检测暴力语言、威胁语气及背景上下文──
- **播客 / 会议分章。**生成语义摘要، وليس مجرد تقسيم الكلام
- **音乐曲库分析。** إكتشاف كل المقاطع 

### 尚不适用的场景 ((حيث أنها ليست مفيدة (حتى الآن)

- 细粒度乐理,细于和弦层面的分析──
- 长对话中带话人归属的推理,超过 10 分钟就会退化──
- 多音频比较,2226% 几乎不比随机猜测好──
- في الواقع، معظم النماذج تستخدم تقييمات الكمية على الإنترنت.

```figure
v4-alm-tokens
```

## 动手实现(بنيها)

### 第 1 步: استفسار Qwen2.5-Omni(خطوة 1: استفسار Qwen2.5-Omni)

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

### 第2 步:投影器模式(خطوة 2: نمط المضرب)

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

على هذا السهل. المضرب عادة ما يتكون من 13 个线性层.

### 第 3 步:测试 MMAU / LongAudioBench(خطوة 3: تقييم مقارنة MMAU / LongAudioBench)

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

`audio_path`إندرس إلى مخزن المعلومات`data.zip`(حوالي 47 جيجابايت) ، لذلك يجب تحميل المشكلة أولاً. هذا الدور التطابق الكامل لا يستخدم إلا للتحقق من الرأي الأساسي ، لا يمكن مقارنة نتائجه مباشرة مع نتائج MMAU-Pro المطبوعة.`model_output`列, ثم运行 [MMAU-Pro 仓库](https://github.com/sonalkum/MMAUPro)وسط`evaluate_mmau_pro_comprehensive.py`应分别报告各个 `category`نتيجة (الحديث، الصوت، الموسيقى، والكثير وغيرها) ، فإن النسبة المئوية ستغطي نقاط ضعف النموذج.

## 实际应用(استعمل ذلك)

| 任务 | 2026 年选择 |
|------|-----------|
| 自由形式音频问答，开放 | Qwen2.5-Omni-7B |
| 长音频最佳开放模型 | Audio Flamingo Next |
| 最佳封闭模型 | Gemini 2.5 Pro |
| 语音输入与输出智能体 | Qwen2.5-Omni 或 GPT-4o Audio |
| 音乐推理 | Audio Flamingo 3 或 2，使用专门面向音乐的 AF-CLAP |
| 呼叫中心审计 | 通过 API 使用 Gemini 2.5 Pro，结合政策文档的检索增强生成（RAG） |

## عادةً ما تكون في حيل

- **过度相信多音频能力。**إذا سألت المهمة أي جزء من المقطع لديه X، فإن إظهار المرحلة المتوازية هو حقيقي.
- **长音频退化。**أكثر من 10 دقائق، معظم النماذج من الكلام ينتمي إلى الخطأ.
- **静音幻觉。**استخدام فيسبر 编码器的 LALM 继承了同类问题──加入语音活动检测(VAD)门控──
- **挑选有利基准。**厂商博客突出表现最好的类别──应亲自运行 MMAU-Pro 多音频子集──

## 交付成果(شحن ذلك)

保存为 `outputs/skill-alm-picker.md`◊ لـ given given audio understanding task select LALM、基准子集和输出模态(文本或语音)

## 练习(تمارين)

1. **简单。**运行 `code/main.py`, انظر تدريس وضعية المضربات ، وكذلك من الصوت إضافة كلمة النص إلى الناتج من المثيلات لالمطارات
2. **中等。**في 100 مثال من MMAU-Pro 语音 على تقييم Qwen2.5-Omni-7B، مقارنة مع تقرير الدراسة
3. **困难。**构建最小音频描述基线:BEATs 编码器、两层投影器、结的Llama-3.2-1B──仅在AudioCaps 上微调投影器,在Clotho-AQA 上与SALMONN比较──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 大型音频语言模型（Large Audio-Language Model，LALM） | 音频 ChatGPT | 音频编码器加投影器加 LLM 解码器。 |
| 投影器（Projector） | 适配器 | 将音频特征映射到 LLM 嵌入空间的小型 MLP。 |
| MMAU | 那个基准 | 跨语音、声音和音乐的 1 万对音频问答。 |
| MMAU-Pro | 更难的 MMAU | 1800 道多音频或偏重推理的问题。 |
| LongAudioBench | 长音频评估 | 多分钟片段搭配语义查询。 |
| 语音输入与输出（Voice-In / Voice-Out） | 语音原生 | 模型直接接收并输出语音，不绕道文本。 |

## 延伸阅读(تعالي القراءة)

- [Chu 等（2024）：Qwen2-Audio 论文](https://arxiv.org/abs/2407.10759): للمراجعة
- [Alibaba（2025）：Qwen2.5-Omni 模型](https://huggingface.co/Qwen/Qwen2.5-Omni-7B):语音输入与输出──
- [NVIDIA（2025）：Audio Flamingo 3 论文](https://arxiv.org/abs/2507.08128): 开放长音频领先模型──
- [NVIDIA（2026）：Audio Flamingo Next 论文](https://arxiv.org/abs/2604.10905):LongAudioBench 最先进水平──
- [Tang 等（2023）：SALMONN 论文](https://arxiv.org/abs/2310.13289): دو编码器先驱──
- [MMAU-Pro 排行榜](https://sonalkum.github.io/mmau-pro/) 2026 年实时排名──
