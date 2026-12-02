# 视觉语言模型:ViT-MLP-LLM 模式(Vision-Language Models  ViT-MLP-LLM Şablonu)

> 视觉编码器将图像转换为词元,多层感知机 (Multilayer Perceptron,MLP)投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 视觉编码器将图像转换为词元,多层感知机 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影机将其映射到大语言模型 (Large Language Model,LLM) 的嵌入空间,语言模型完成其余工作──ViT-MLP-LLM模式将用于 2026 年所有生产级视觉语言模型 (Vision-Language Model,Vision-Language Model,VLM) 模型 (Vision-Vision-Vision-Vision-Language Model,VLM) ).

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 描述 ViT-MLP-LLM 架构,解释三个组件各自的作用
- Yapılandırma ve basamak gösterisi karşılaştırma: Qwen3-VL、InternVL3.5、LLaVA-Next ile GLM-4.6V
- DeepStack: Neden Son Dönemi Kullanmakla Daha İyi Bir Dönemi Geliştirir ?
- kullanır跨模态错误率(Cross-Modal Error Rate,CMER) üretimde VLM 幻觉,并据此采取行动

## 问题(Problem)

CLIP (Class 4) resim ve metin için paylaşımlı yerleşim alanı sağlıyor, yeterli olarak 0 örnek sınıflandırma ve aramaları desteklemek için. Ancak, CLIP'in metin üretmediği için, resimlerden birçoğunun kırmızı arabalarına cevap veremiyor.

视觉语言模型 (Vision-Language Models,VLM) gibi Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V, CLIP ailesinin görüntü kodlayıcılarını tam dil modeline alacak.

Üç Komponent: (ViT、投影器、LLM) Standart Mode oluşturur. Farklı modellerdeki farklar seçilen ViT、投影器、LLM、 eğitim verileri ve hazırlık programlarına bağlıdır. Bu modeli anladıktan sonra, herhangi bir bileşenin değiştirilmesi, belirlenmiş adımlarla işlenmeye dönüşür.

## 核心概念(Köncept)

### ViT-MLP-LLM 架构(ViT-MLP-LLM mimarisi)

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

1. **视觉编码器（Vision Encoder）**:预训练 ViT, örneğin CLIP-L/14、SigLIP、DINOv3 veya微调变体, oluşturmak
2. **投影器（Projector）**Küçük modüller, genellikle 24 kat MLP veya Q-eski olarak, görsel kelimeyi LLM'nin yerleşik boyutuna yerleştirir.
3. **大语言模型（LLM）**:仅解码器语言模型, örneğin Qwen3、Llama、Mistral、GLM、InternLM,

Aslında, projector eğitimi genellikle görsel kodlayıcıyı LLM'nin büyük bir kısmıyla birleştirir ve milyarlarca parametreyi daha düşük maliyetle kullanır.

### derin seviyede oluşum

Normal projection sadece ViT kullanmak 最后一层──DeepStack(Qwen3-VL) ViT çok fazla derinlik çekim ve toplama özellikleri──深层携带高级语义,浅层携带精细空间与纹理信息──将两者都输入 LLM,能弥合图像包含什么语义) 与具体在哪里空间定位) arasındaki fark──

### Üç eğitim aşaması

现代 VLM 分阶段训练:

1. **对齐（Alignment）**Bu nedenle, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecörün, bir projecör, bir projecör.
2. **预训练（Pre-training）**Bu nedenle, bu programın tüm bölümlerini oluşturmak için, büyük çapta 5 milyar üzerinde eğitim yaparak, modelin görsel bilgisini oluşturmak için.
3. **指令微调（Instruction Tuning）**Bu adım, görsel algılama dil modelini kullanılabilir yardımcı olarak kullanmaya başlayacak.

Büyük bölüm düşük sıralama adaptasyon (LoRA) küçük düzenleme, 3. aşama için küçük etiketleme verileri kullanmakla gerçekleştirilmiştir.

### 模型家族比较:2026 年初(Model aile karşılaştırması (2026 yılının başlarında)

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

### 视觉智能体(Vizual ajanlar)

Qwen3-VL-235B OSWorld'de küresel liderlik gösterisine ulaştı.**视觉智能体（Visual Agents）** Model observe截图、理解界面并输出点击、输入、滚动等动作──结合工具后, it can close to complete common见桌面任务──2026 yılının çoğu AI PC gösterisinin arkasındaki çalışma biçimi──

### 智能体能力与 RoPE 变体(Agentik yetenekler + RoPE çeşitleri)

VLM 需要知道视频位于**哪个时间点**△Qwen3-VL Time Rotary Position Embeddings,T-RoPE)**基于文本的时间对齐（Text-based Time Alignment）**, yakında belirtilmiş zaman 文文词元与视频 交错排列──模型看`<timestamp 00:32>`、提示,就能推理时间关系──

### 对齐问题 (ağırlama sorunu)

Bir crawling datacenter, %12'nin resimleri tamamen resimlere dayalı olmayan bir resimlerin açıklamasına dayanmaktadır. Bu tür veriler üzerinde eğitim alan VLM 会然学会产生幻觉(Halüsinasyon): uydurma nesne、 yanlış okuma sayı、虚构关系──bu üretimdeki en büyük başarısızlık modudur.

Skywork.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**Bu sorunu takip etmek için:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

较高的CMER, modelin güvenle görüntülerin desteklenmeyen içeriğini ifade etmesini ifade eder. Onun uygulanmasında, CMER'i izlemek ve onu üretim anahtar performans göstergesi olarak kullanmak, görüntüleme oranını yaklaşık %35 oranında düşürmek için KPI'yi kullanır.

### 使用 LoRA / QLoRA 微调(LoRA / QLoRA ile ince ayarlama)

Çoğu ekip gücünün tümüyle küçükleştirilmiş 700 milyar parametreler VLM。 dikkat katman ve projeksiyon cihazı kullanımı LoRA(1664 olarak düzenlenmiştir), veya 4 位 temel ağırlık ölçümsel olarak düşük düzenli olarak uygulanmıştır(Kvantisasyon düşük sıralama uyarlaması,QLoRA), tek cüzdan A100 / H100 üzerinde tamamlanabilir。 maliyet 5.00050,000 个样本、1005,000 美元计算费用、210 小时训练──

### 空间推理仍然薄弱 (Uçsuzluk hâlâ zayıf)

VLM'de kullanılan bir VLM'de, diğer bir nesne üzerinde hangi nesneye bağlı olduğunu göstermek için yeterli bir şekilde test edilmelidir. Çünkü genel VLM'de insanlardan daha düşük performans göstermektedir.

```figure
v4-vlm-projector
```

## 动手构建(Build It)

### 第 1 步:投影器(Adım 1: Projector)

Bu en sık yapılan eğitim bölümü: Yüksek Hata Linear Birimi (GELU) kullanmak.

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

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`❖LLM her çıkışını bir sıradan kelime olarak yapar.

### 第 2 步:端到端组装 ViT-MLP-LLM(Adım 2: ViT-MLP-LLM'i sonundan sonuna monte edin)

Aşağıda en basit VLM ön yönlü yayımlı yapılandırması yer alıyor.`transformers`Burada bir kavramı gösteriyoruz.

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

文本中 `<image>`占位词元会被真实图像嵌入替换, LLaVA、Qwen-VL 和 InternVL'nin aynı biçimiyle aynıdır.

### 第 3 步:计算 CMER(Adım 3: CMER hesaplama)

Bir çeşit hafiflik kontrolü.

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

CMER'i KPI üretimi olarak, son noktalara göre tip tip ve müşteri ayrı kontrol olarak kullanmak.

### 第 4 步:可运行的玩具 VLM 分类器(Adım 4: Oyuncak VLM sınıflandırıcısı (hareket edilebilir))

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

Yapılandırılmış özellikler ve sınıflar üzerinde, 200 adımdan daha az, projector modelini göstermek için yeterli olarak uygulanabilir.

## 实际应用(Use It)

2026 yılında üretim ekipleri VLM'yi üç şekilde kullanıyor:

- **托管 API（Hosted API）**OpenAI Vision, Antropik Claude Vision, Google Gemini Vision, hiçbir altyapıya ihtiyaç duyulmuyor, ancak tedarikçi riskleri var.
- **开源自托管（Open-source Self-host）**:  `transformers`和 `vllm`部署 Qwen3-VL veya InternVL3.5── kontrol tamamen, ancak ön dönem yatırım daha yüksek──
- **领域微调（Domain Fine-tuning）**: yüklenme Qwen2.5-VL-7B veya LLaVA-1.6-7B, 5,00050,000 个自定义样本上使用LoRA,通过 `vllm`Ya da`TGI`Hizmet sağlama.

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

`apply_chat_template`Saklanmış .`<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(Gemiş Ol)

本课产 出:

- `outputs/prompt-vlm-selector.md`Yapılan çalışmaların sonucunda, bu programın başlıklı alanları:
- `outputs/skill-cmer-monitor.md`: üretmek VLM 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端点 端 端点 端 端 端 端 端 端点 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 端 

## 练习(Eğitimler)

1. **（简单）**Özgür açık VLM üzerinde, beş resim için üç ipucu kullanın:  bu nedir?  bir dizi nesne  anlatın sahne ── yapay her cevap doğru                                                                                                                                                                                                                                          
2. **（中等）**Kullanım hedef alanında 500 张带描述的图像,以 LoRA(排为 16)微调 Qwen2.5-VL-3B 或 LLaVA-1.6-7B──比较零样本与微调后的MMBench 风格准确率──
3. **（困难）**VLM'yi DINOv3 ile DINOv3 ile değiştirmek için VLM'yi öntanımlı bir SigLIP/CLIP ı değiştirmek.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
