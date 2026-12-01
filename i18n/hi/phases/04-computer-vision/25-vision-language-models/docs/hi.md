# 视觉语言模型:ViT-MLP-LLM 模式(विज़न-भाषा मॉडल  ViT-MLP-LLM पैटर्न)

> 视觉编码器将图像转换为词元,多层感知机(Multilayer Perceptron,MLP)投影器将其映射到大语言模型(Large Language Model,LLM) के嵌入空间,语言模型完成其余工作──ViT-MLP-LLM 模式 2026 में सभी उत्पादन वर्ग के लिए उपयोग किया जाएगा विजन-भाषा मॉडल,VLM) ⋅

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  विवरण ViT-MLP-LLM 架构, व्याख्या तीन घटकों का प्रत्येक भूमिका
- से参数、上下文长度和基准表现比较 Qwen3-VL、InternVL3.5、LLaVA-Next GLM-4.6V के साथ
-  समझाएँ DeepStack: क्यों कई स्तरों ViT विशेषताएं केवल अंतिम स्तर का उपयोग करने की तुलना में अधिक सक्षम चित्र को मजबूत करने के लिए
- प्रयोग跨模态错误率(क्रॉस-मोडल त्रुटि दर,CMER) उत्पादन में VLM 幻觉,并据此采取行动

## 问题(प्रश्न)

CLIP (Class 4) 4 अनुच्छेद 18 课) छवियों और पाठ के लिए साझा एम्बेड स्पेस प्रदान करता है, जो कि शून्य नमूना वर्गों और जांचों का समर्थन करने के लिए पर्याप्त है।

视觉语言模型 (Vision-Language Models,VLM) जैसे Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V, CLIP परिवार के इमेज कोडिंग मशीन को पूर्ण भाषा मॉडल पर प्राप्त करेगा।

तीन घटक (ViT、投影器、LLM) मानक मोड का निर्माण करते हैं। विभिन्न मॉडल में अंतर चयनित ViT、投影器、LLM、 प्रशिक्षण डेटा तथा तैयार कार्यक्रमों में होता है। इस मोड को समझने के बाद, किसी भी घटक को प्रतिस्थापित करना निर्धारित चरणों में काम करने का काम बन जाता है।

## 核心概念 (कन्सेप्ट)

### ViT-MLP-LLM 架构(ViT-MLP-LLM वास्तुकला)

```mermaid
flowchart LR
    IMG["图像<br/>(H x W x 3)"] --> ViT["视觉编码器<br/>(ViT, CLIP-L,<br/>SigLIP, DINOv3)"]
    ViT --> FEATS["图像词元<br/>(N, d_vit)"]
    FEATS --> PROJ["投影器<br/>（2–4 层 MLP<br/>或 Q-former）"]
    PROJ --> VTOK["LLM 空间中的<br/>图像词元<br/>(N, d_llm)"]
    TXT["文本提示"] --> TOK["LLM 词元化器"]
    TOK --> TTOK["文本词元<br/>(M, d_llm)"]
    VTOK --> CONCAT["交错排列<br/>或拼接"]
    TTOK --> CONCAT
    CONCAT --> LLM["解码器 LLM<br/>（Qwen3、LLaMA 等）"]
    LLM --> OUT["文本答案"]

    style ViT fill:#dbeafe,stroke:#2563eb
    style PROJ fill:#fef3c7,stroke:#d97706
    style LLM fill:#dcfce7,stroke:#16a34a
```

1. **视觉编码器（Vision Encoder）**: पूर्व प्रशिक्षण ViT, उदाहरण के लिए CLIP-L/14、SigLIP、DINOv3 अथवा लघु调变体, उत्पन्न छवि块词元──
2. **投影器（Projector）**छोटे मॉड्यूल, आमतौर पर 24 परत MLP या Q-पूर्व के लिए, दृश्य शब्द को LLM के एम्बेडेड आयाम में प्रदर्शित किया जाएगा। अधिकांश छोटे बदलाव यहां होते हैं।
3. **大语言模型（LLM）**: केवल解码器语言模型, उदाहरण के लिए Qwen3、Llama、Mistral、GLM、InternLM, क्रमशः读取视觉与文本词元,生成文本──

मूलतः उपरोक्त तीन घटकों को प्रशिक्षित किया जा सकता है। वास्तव में, प्रशिक्षित प्रोजेक्टर आमतौर पर वीजन एडिटर और एलएलएम के बड़े हिस्से को जोड़ते हैं, जिससे कम लागत पर अरबों पैरामीटर प्रदान की जाने वाली जानकारी का उपयोग किया जा सकता है।

### गहरे स्तर के लक्षण ढेरों

सामान्य प्रोजेक्शन केवल ViT का उपयोग करना 最后一层──DeepStack(Qwen3-VL) से ViT 多个深度提取并堆叠特征──深层携带高级语义,浅层携带精细空间与纹理信息──将两者都输入 LLM,能弥合图像包含什么语义) 与具体在哪里空间定位) के बीच अंतर──

### 三个训练阶段(तीन प्रशिक्षण चरण)

现代 VLM 分阶段 प्रशिक्षण:

1. **对齐（Alignment）**:结 ViT 和 LLM, केवल चित्र एवं विवरण ग्रंथों पर प्रशिक्षण प्रोजेक्टर पर आधारित है, जिससे इसकी शिक्षा विज़ुअल स्पेस को भाषाई स्पेस में映射 करेगी।
2. **预训练（Pre-training）**: हल全部组件, बड़े पैमाने पर交错图文数据(500 करोड़ से अधिक) पर प्रशिक्षण, मॉडल का निर्माण विजुअल ज्ञान
3. **指令微调（Instruction Tuning）**: चयनित छवियों में, प्रश्नों के उत्तरों के तीन समूहों पर, संवाद व्यवहार और कार्य प्रारूप में, प्रोफेसर संवाद करते हैं।

बड़े भाग निम्न क्रम में अनुकूलन (LoRA) लघु समायोजन लघु अंकन डेटा संग्रह का उपयोग करके, तीसरे चरण के लिए किया गया है।

### 模型家族比较:2026 年初(मॉडल परिवार तुलना (शुरू 2026))

| 模型 | 参数量 | 视觉编码器 | LLM | 上下文 | 优势 |
|-------|--------|----------------|-----|---------|-----------|
| Qwen3-VL-235B-A22B（混合专家（Mixture of Experts，MoE）） | 2350 亿（激活 220 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 通用最先进水平（State of the Art，SOTA）、图形用户界面（Graphical User Interface，GUI）智能体 |
| Qwen3-VL-30B-A3B（MoE） | 300 亿（激活 30 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 较小的 MoE 替代方案 |
| Qwen3-VL-8B（稠密） | 80 亿 | 自定义 ViT | Qwen3 | 128K | 生产默认稠密模型 |
| InternVL3.5-38B | 380 亿 | InternViT-6B | Qwen3 + GPT-OSS | 128K | MMBench / MMVet 表现强 |
| InternVL3.5-241B-A28B | 2410 亿（激活 280 亿） | InternViT-6B | Qwen3 | 128K | 可与 GPT-4o 竞争 |
| LLaVA-Next 72B | 720 亿 | SigLIP | Llama-3 | 32K | 开放、易于微调 |
| GLM-4.6V | 约 700 亿 | 自定义 | GLM | 64K | 开源、光学字符识别（Optical Character Recognition，OCR）能力强 |
| MiniCPM-V-2.6 | 80 亿 | SigLIP | MiniCPM | 32K | 适合边缘部署 |

### 视觉智能体(दृश्य एजेंट)

Qwen3-VL-235B OSWorld में वैश्विक अग्रणी प्रदर्शन को प्राप्त करने में सक्षम है।**视觉智能体（Visual Agents）** मॉडल देखने का चित्रण  इंटरफ़ेस को समझने और आउटपुट क्लिक करें  इनपुट  रोलिंग आदि क्रियाओं  संयोजन उपकरण के बाद, यह नियमित रूप से टेबल के काम को पूरा करने के लिए बंद हो सकता है  यह 2026 के अधिकांश AI पीसी  प्रदर्शन के पीछे चल रहा है 

### 智能体能力与 RoPE 变体(एजेंटिक क्षमताएं + RoPE वेरिएंट)

VLM 需要知道视频位于**哪个时间点**◊ Qwen3-VL से समय घूर्णन स्थान嵌入(समय रोटरी स्थिति एम्बेडमेंट,T-RoPE)**基于文本的时间对齐（Text-based Time Alignment）**, शीघ्र स्पष्ट समय 文文词元与视频交错排列──模型看`<timestamp 00:32>`、 सुझाव, हम समय के संबंध का अनुमान लगा सकते हैं

### 对齐问题 (अनुसूची समस्या)

एक क्रैप डेटा सेक्शन में, 12% चित्रों में चित्रों के वर्णन पर पूर्ण रूप से आधारित नहीं है।

स्काईवर्क.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**इस समस्या का पता लगाने के लिएः

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

 उच्च सीएमईआर मॉडल आत्मविश्वास से चित्रों को समर्थित नहीं करने की सामग्री का बयान करता है। इसके तैनाती में, निगरानी सीएमईआर इसे उत्पादन के प्रमुख प्रदर्शन संकेतक के रूप में नहीं दर्शाता है।

### प्रयोग LoRA / QLoRA 微调(LoRA / QLoRA के साथ ठीक से ट्यून)

बहुसंख्यक टीमों का पूर्ण आकार छोटा 700 बिलियन पैरामीटर VLM。 ध्यान स्तर और प्रोजेक्टर के उपयोग के लिए लोरा( क्रमशः 1664), या 4 बिट्स आधार भार का अनुकूलन (Quantized Low-rank Adaptation, QLoRA) को अपनाएं, एक ही चेंज A100 / H100 पर पूरा किया जा सकता है── लागत 5,00050,000 个样本、1005,000 美元计算费用、210 小时训练──

### 空间推理仍然薄弱 (अंतरिक्ष तर्क अभी भी कमजोर है)

वर्तमान VLM में अंतरिक्ष परिकल्पना आधार ([[上下、左右、计数、距离) पर स्कोर 5060% है। यदि उपयोग के उदाहरण पर निर्भर है कि कौन सा वस्तु दूसरे वस्तु पर है, तो इसे पूरी तरह से सत्यापित करना आवश्यक है, क्योंकि सामान्य VLM का प्रदर्शन मानव से कम है।

```figure
v4-vlm-projector
```

## 动手构建(इसे बनाएं)

### 第 1 步:投影器(चरण 1: प्रोजेक्टर)

यह सबसे आम प्रशिक्षण का हिस्सा हैः उच्च त्रुटि लाइनर एकाइयों का उपयोग करना (गॉसियन त्रुटि रैखिक इकाई, GELU) के 24 स्तर MLP

```python
import torch
import torch.nn as nn


class Projector(nn.Module):
    def __init__(self, vit_dim=768, llm_dim=4096, hidden=4096):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(vit_dim, hidden),
            nn.GELU(),
            nn.Linear(hidden, llm_dim),
        )

    def forward(self, x):
        return self.net(x)
```

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`LLM प्रत्येक आउटपुट पथ को एक साधारण शब्द के रूप में बना देगा

### 第 2 步:端到端组装 ViT-MLP-LLM(चरण 2: अंत से अंत तक ViT-MLP-LLM को इकट्ठा करें)

नीचे सबसे सरल VLM पूर्ववर्ती प्रसार की ढांचा है।`transformers`, यहाँ अवधारणा संरचना प्रदर्शित करते हैं।

```python
class MinimalVLM(nn.Module):
    def __init__(self, vit, projector, llm, image_token_id):
        super().__init__()
        self.vit = vit
        self.projector = projector
        self.llm = llm
        self.image_token_id = image_token_id  # placeholder token in text prompt

    def forward(self, image, input_ids, attention_mask):
        # 1. vision features
        vision_tokens = self.vit(image)                     # (B, N_patches, d_vit)
        vision_embeds = self.projector(vision_tokens)       # (B, N_patches, d_llm)

        # 2. text embeddings
        text_embeds = self.llm.get_input_embeddings()(input_ids)  # (B, M, d_llm)

        # 3. replace image placeholder tokens with vision embeds
        merged = self._merge(text_embeds, vision_embeds, input_ids)

        # 4. run LLM
        return self.llm(inputs_embeds=merged, attention_mask=attention_mask)

    def _merge(self, text_embeds, vision_embeds, input_ids):
        out = text_embeds.clone()
        expected = vision_embeds.size(1)
        for b in range(input_ids.size(0)):
            positions = (input_ids[b] == self.image_token_id).nonzero(as_tuple=True)[0]
            if len(positions) != expected:
                raise ValueError(
                    f"batch item {b} has {len(positions)} image tokens but vision_embeds has {expected} patches."
                    " Every sample in the batch must be pre-padded to the same number of image placeholder tokens.")
            out[b, positions] = vision_embeds[b]
        return out
```

文本中 `<image>`占位词元会被真实图像嵌入替换, यह LLaVA、Qwen-VL 和 InternVL के समान है

### 第 3 步:计算 CMER(चरण 3: CMER गणना)

एक प्रकार की हल्के परिचालन जाँच

```python
import torch.nn.functional as F


def cross_modal_error_rate(image_emb, text_emb, text_confidence, sim_threshold=0.25, conf_threshold=0.8):
    """
    image_emb, text_emb: embeddings of image and generated text (normalised internally)
    text_confidence:     mean per-token probability in [0, 1]
    Returns:             fraction of high-confidence outputs with low image-text alignment
    """
    image_emb = F.normalize(image_emb, dim=-1)
    text_emb = F.normalize(text_emb, dim=-1)
    sim = (image_emb * text_emb).sum(dim=-1)        # cosine similarity
    high_conf_low_sim = (text_confidence > conf_threshold) & (sim < sim_threshold)
    return high_conf_low_sim.float().mean().item()
```

CMER को उत्पादन KPI के रूप में उपयोग करना, अंत बिंदु पर सुझाव प्रकार और ग्राहक से अलग निगरानी करना।

### 第 4 步:可运行的玩具 VLM 分类器(चरण 4: खिलौना VLM वर्गीकरण (चलन योग्य))

演示投影器可以训练──输入模拟的ViT特征,通过一个微型LLM 风格词元预测类别──

```python
class ToyVLM(nn.Module):
    def __init__(self, vit_dim=32, llm_dim=64, num_classes=5):
        super().__init__()
        self.projector = Projector(vit_dim, llm_dim, hidden=64)
        self.head = nn.Linear(llm_dim, num_classes)

    def forward(self, vision_tokens):
        projected = self.projector(vision_tokens)
        pooled = projected.mean(dim=1)
        return self.head(pooled)
```

संश्लेषित विशेषताएं और वर्गों पर, 200 से कम चरणों में अनुकूलन योग्य है, जो प्रोजेक्टर मोड को प्रदर्शित करने के लिए पर्याप्त है।

## 实际应用(इसे उपयोग करें)

2026 साल उत्पादन टीम VLM का उपयोग तीन तरीके से करती हैः

- **托管 API（Hosted API）**:OpenAI Vision、Anthropic Claude Vision、Google Gemini Vision── कोई बुनियादी ढांचा नहीं है, लेकिन आपूर्ति करने का जोखिम है।
- **开源自托管（Open-source Self-host）**: के माध्यम से `transformers`和 `vllm`部署 Qwen3-VL या InternVL3.5── नियंत्रण पूर्ण, लेकिन पूर्व अवधि में निवेश अधिक उच्च──
- **领域微调（Domain Fine-tuning）**: लोरा का प्रयोग 5,00050,000 个自定义样本上加载 Qwen2.5-VL-7B या LLaVA-1.6-7B,通过 `vllm`या `TGI`提供服务──

```python
from transformers import AutoProcessor, AutoModelForVision2Seq
import torch
from PIL import Image

model_id = "Qwen/Qwen3-VL-8B-Instruct"
processor = AutoProcessor.from_pretrained(model_id)
model = AutoModelForVision2Seq.from_pretrained(model_id, torch_dtype=torch.bfloat16, device_map="auto")

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": Image.open("plot.png")},
        {"type": "text", "text": "What does this chart show?"},
    ],
}]
inputs = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to("cuda")
generated = model.generate(**inputs, max_new_tokens=256)
answer = processor.decode(generated[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
```

`apply_chat_template`छुपा हुआ है`<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(जहाज यह)

本课产出:

- `outputs/prompt-vlm-selector.md`: सटीकता दर, देरी, निम्न में से एक की लंबाई और बजट के आधार पर, Qwen3-VL, InternVL3.5, LLaVA-Next या API चुनें।
- `outputs/skill-cmer-monitor.md`: उत्पन्न उत्पादन VLM 端点 का निगरानी कोड, समाहित跨模态 त्रुटि दर、各端点仪表盘和告警值──

## 练习(अनुশীলन)

1. **（简单）**VLM पर, पाँच चित्रों के लिए तीन टिप्स का उपयोग करेंः यह क्या है?
2. **（中等）**प्रयोग लक्ष्य क्षेत्र 500 张带描述的图像,以 LoRA(排为 16) लघु调 Qwen2.5-VL-3B या LLaVA-1.6-7B──
3. **（困难）**VLM 默认 SigLIP/CLIP 图像编码器 को DINOv3 结 LLM और DINOv3 में बदलना, केवल भार प्रशिक्षण प्रोजेक्टर, माप गणना, अंतरिक्ष परिकल्पना आदि गहन पूर्वानुमान कार्य में सुधार होगा या नहीं।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| ViT-MLP-LLM | “VLM 模式” | 视觉编码器、投影器与语言模型，2026 年所有 VLM 的组成 |
| 投影器（Projector） | “桥梁” | 将视觉词元映射到 LLM 嵌入空间的 2–4 层 MLP 或 Q-former |
| DeepStack | “Qwen3-VL 特征技巧” | 堆叠多层次 ViT 特征，而非仅使用最后一层 |
| 图像词元（Image Token） | “<image> 占位符” | 文本流中的特殊词元，由投影后的视觉嵌入替换 |
| 跨模态错误率（Cross-Modal Error Rate，CMER） | “幻觉 KPI” | 当文本置信度高、图文相似度低时升高 |
| 视觉智能体（Visual Agent） | “会点击的 VLM” | 通过工具调用操作 GUI 的 VLM，涵盖 OSWorld、移动端与网页 |
| Q-former | “固定数量词元桥梁” | BLIP-2 风格投影器，生成固定数量的视觉查询词元 |
| 对齐 / 预训练 / 指令微调（Alignment / Pre-training / Instruction Tuning） | “三个阶段” | 标准 VLM 训练流水线 |

## 延伸阅读( आगे पढ़ना)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
