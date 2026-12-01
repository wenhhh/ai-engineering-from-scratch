# 音频语言模型:Qwen2.5-Omni、Audio Flamingo 与 GPT-4o Audio(ऑडियो-भाषा मॉडल  Qwen2.5-Omni, ऑडियो फ्लेमिंगो, GPT-4o ऑडियो)

> 2026 के साल का ऑडियो भाषा मॉडल ध्वनि, पर्यावरण ध्वनि और संगीत पर विचार कर सकता है। Qwen2.5-Omni-7B MMAU-Pro में GPT-4o ऑडियो, ऑडियो फ्लेमिंगो अगले में LongAudioBench में Gemini 2.5 Pro से ऊपर है।

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 12 · 03（视觉语言模型），阶段 7 · 10（音频 Transformer）
**Time:** ~45 分钟

## 问题(प्रश्न)

एक सेकंड में, पहले कोई कुत्ता पुकारता है, कोई चिल्लाता है, फिर चुपचाप।

- **转录。**说了什么?属于自动语音识别(स्वचालित भाषण पहचान,ASR) 
- **语义推理。** क्या यह व्यक्ति खतरे में है?                                                                                                                                                                                                                                                          
- **音乐推理。** कौन से वाद्ययंत्र मेधावी बजाते हैं?
- **长音频检索。** इस कक्षा में 90 मिनट, शिक्षक ने किस स्तर पर गिरावट की व्याख्या की?

एक मॉडल एक सुझाव के माध्यम से इन प्रश्नों का उत्तर देने के लिए है,**音频语言模型（Audio-Language Model，ALM；大型版本也称 LALM）**️ शुद्ध एएसआर से भिन्न,LALM 生成自由形式的自然语言回答, न केवल अनुवाद ️

## 概念(कन्सेप्ट)

![音频语言模型：音频编码器、投影器与大语言模型解码器](../assets/alm-architecture.svg)

### 三组件模板(तीन घटक वाला टेम्पलेट)

2026 के हर एक लॅलम में एक ही संरचना होगी।

1. **音频编码器（Audio Encoder）。**विस्पर 编码器、BEATs、CLAP、WavLM, या मॉडल स्वनिर्धारित编码器──
2. **投影器（Projector）。**बहुपरत परसेप्ट्रॉन, एमएलपी), जो एक बड़े भाषा मॉडल के शब्दों में सम्मिलित है।
3. **大语言模型（Large Language Model，LLM）。**基于 Llama、Qwen या Gemma के解码器,接收交错的文本与音频词元,生成文本──

प्रशिक्षणः

- **阶段 1。**结编码器和LLM, केवल एएसआर / 音频描述数据上训练投影器 में ही
- **阶段 2。**                                                                                                                                                                                                                                                              
- **阶段 3（可选）。**语音输入和输出需要增加语音解码器,Qwen2.5-Omni 和 AF3-Chat 采用这种方式──

### 2026 साल मॉडल संस्करण图(2026 मॉडल नक्शा)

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

### 基准现实检验,2026 年(बेंचमार्क रियलिटी चेक (2026))

**MMAU-Pro。**1800 प्रश्न उत्तर, व्याप्ती语音、声音、音乐及混合任务, भी समाहित多音频子集──

| 模型 | 总体 | 语音 | 声音 | 音乐 | 多音频 |
|-------|---------|--------|-------|-------|-------------|
| Gemini 2.5 Pro | ~60% | 73.4% | 51.9% | 64.9% | ~22% |
| Gemini 2.5 Flash | ~57% | 73.4% | 50.5% | 64.9% | 21.2% |
| GPT-4o Audio | 52.5% | — | — | — | 26.5% |
| Qwen2.5-Omni-7B | 52.2% | 57.4% | 47.6% | 61.5% | ~20% |
| Audio Flamingo 3 | ~54% | — | — | — | — |
| Audio Flamingo Next | LongAudioBench 最先进水平 | — | — | — | — |

**多音频一列暴露了所有模型的短板。**चार विकल्पों का अनुमान लगाने की सटीकता दर 25% है, अधिकांश मॉडल इस स्तर के पास हैं।

### 2026 साल LALM 有用的场景(जहां LALM 2026 में उपयोगी हैं)

- **呼叫中心录音合规审计。**客服 क्या नियमनित विवरण सामग्री का उल्लेख किया है?
- **无障碍。**सुनाई देने वाले उपयोगकर्ताओं को ध्वनि घटनाओं का वर्णन करना, केवल अनुवाद करना नहीं
- **内容审核。**检测暴力语言、威胁语气及背景上下文──
- **播客 / 会议分章。**生成语义摘要, न केवल भाषण के लिए एक श्रृंखला
- **音乐曲库分析。** खोजें सभी B 段发生转调的曲目──

### 尚不适用的场景(जहां वे (अभी तक) उपयोगी नहीं हैं)

- 细粒度乐理,细于和弦层面的分析──
- 长对话中带话人归属的推理, 10 मिनट से अधिक समय में वापस लौट आएगी
- 2226%  लगभग किसी भी समय अनुमान लगाने योग्य 
- 实时流式推理, अधिकांश मॉडल अप-लाइन थोक推理 को अपनाते हैं।

```figure
v4-alm-tokens
```

## 动手实现(यह निर्माण)

### 第 1 步:查询 Qwen2.5-Omni(चरण 1: Qwen2.5-Omni प्रश्न)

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

### 第 2 步:投影器模式(चरण 2: प्रोजेक्टर पैटर्न)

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

इस प्रकार सरल है। प्रोजेक्टर आमतौर पर 13 个线性层 से बना होता है।

### 第 3 步:测试 MMAU / LongAudioBench(चरण 3: बेंचमार्किंग MMAU / LongAudioBench)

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

`audio_path`指向数据集仓库中的 `data.zip`(लगभग 47 जीबी), इसलिए मूल्यांकन पूर्व आवश्यकता पहले डाउनलोड并解压. यह पूर्ण मिलान चक्र केवल बुनियादी तर्कसंगतता जांच के लिए है, इसके परिणामों को जारी MMAU-Pro 基准 परिणामों के साथ सीधे तुलना नहीं कर सकते।`model_output`列, फिर运行 [MMAU-Pro 仓库](https://github.com/sonalkum/MMAUPro)मध्य `evaluate_mmau_pro_comprehensive.py`应分别报告各个 `category`(भाषण, ध्वनि, संगीत, बहु आदि) के परिणाम में,汇总分数会掩盖模型的弱点之处──

## 实际应用(इसे उपयोग करें)

| 任务 | 2026 年选择 |
|------|-----------|
| 自由形式音频问答，开放 | Qwen2.5-Omni-7B |
| 长音频最佳开放模型 | Audio Flamingo Next |
| 最佳封闭模型 | Gemini 2.5 Pro |
| 语音输入与输出智能体 | Qwen2.5-Omni 或 GPT-4o Audio |
| 音乐推理 | Audio Flamingo 3 或 2，使用专门面向音乐的 AF-CLAP |
| 呼叫中心审计 | 通过 API 使用 Gemini 2.5 Pro，结合政策文档的检索增强生成（RAG） |

## 常见陷(झपड़ा)

- **过度相信多音频能力。**यदि कोई प्रश्न है कि X में कौन से भाग हैं, तो क्षैतिज प्रदर्शन वास्तविकता है।
- **长音频退化。** 10 मिनट से अधिक समय तक, अधिकांश मॉडल के बोलने वाले व्यक्ति को त्रुटि से बाहर निकाला जाता है।
- **静音幻觉。**प्रयोग Whisper 编码器的 LALM 继承了同类问题──加入语音活动检测(VAD)门控──
- **挑选有利基准。**厂商博客突出表现最好的类别──应亲自运行 MMAU-Pro 多音频子集──

## 交付成果(जहाज यह)

保存为 `outputs/skill-alm-picker.md`◊ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒   ⇒ ⇒ ⇒  ⇒ ⇒ ⇒      ⇒ ⇒    ⇒ ⇒                                                                        

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`, पढ़ाना प्रोजेक्टर मोड, तथा ध्वनि से ध्वनि में सम्मिलित शब्दों के लिए आउटपुट शब्दों के लिए अनुकरण LALM 路由
2. **中等。**100 एमएमएयू-प्रो 语音样本上评估 Qwen2.5-Omni-7B,论文报告与比较──
3. **困难。**构建最小音频描述基线:BEATs 编码器、两层投影机、结的Llama-3.2-1B── केवल ऑडियोकैप्स 上微调投影机, Clotho-AQA 上与 SALMONN 比较──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 大型音频语言模型（Large Audio-Language Model，LALM） | 音频 ChatGPT | 音频编码器加投影器加 LLM 解码器。 |
| 投影器（Projector） | 适配器 | 将音频特征映射到 LLM 嵌入空间的小型 MLP。 |
| MMAU | 那个基准 | 跨语音、声音和音乐的 1 万对音频问答。 |
| MMAU-Pro | 更难的 MMAU | 1800 道多音频或偏重推理的问题。 |
| LongAudioBench | 长音频评估 | 多分钟片段搭配语义查询。 |
| 语音输入与输出（Voice-In / Voice-Out） | 语音原生 | 模型直接接收并输出语音，不绕道文本。 |

## 延伸阅读( आगे पढ़ना)

- [Chu 等（2024）：Qwen2-Audio 论文](https://arxiv.org/abs/2407.10759): संदर्भ संरचना
- [Alibaba（2025）：Qwen2.5-Omni 模型](https://huggingface.co/Qwen/Qwen2.5-Omni-7B):语音输入与输出──
- [NVIDIA（2025）：Audio Flamingo 3 论文](https://arxiv.org/abs/2507.08128): खुला长音频领先模型──
- [NVIDIA（2026）：Audio Flamingo Next 论文](https://arxiv.org/abs/2604.10905):LongAudioBench 最先进水平──
- [Tang 等（2023）：SALMONN 论文](https://arxiv.org/abs/2310.13289): द्वि编码器先驱──
- [MMAU-Pro 排行榜](https://sonalkum.github.io/mmau-pro/) 2026 साल में
