# SAM 3 & open-vocabulary segmentation)

> Model, metin ipucu ve resimleri sunar, böylece her eşleşen nesneyi gizleyebilir.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 区分 SAM(仅支持视觉提示) 、Grounded SAM / SAM 2(检测器 + SAM) ve SAM 3(通过可提示概念分割原生支持文本提示)
-  açıklama SAM 3  yapı: paylaşım kemik ağı、 görüntü denetleyicisi、 hafıza tabanlı video takipçisi、 varlık öngörüsü başı, ayrıca denetleyicisi ve takipçisi çözümü  tasarım
- Üstünü kucaklayan bir yüz kullan `transformers`SAM 3 集成,完成文本提示检测、分割和视频跟踪
- 延迟、概念复杂性和部署目标, SAM 3 、Grounded SAM 2 、YOLO-World ve SAM-MI 之间选择型

## 问题(Problem)

2023 SAM 仅支持视觉提示:点击一个点或画一个框,它就回掩码. 图中的所有子,需要先使用检测器. 图中的所有子,需要先使用检测器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试提示. 图的测试提示. 图的测试提示. 图的测试提示. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试器. 图的测试. 图的测试.

SAM 3(Meta,2025 yıl 11 月, ICLR 2026) birlikte bu sınıf bir süreç oluşturdu.**可提示概念分割（Promptable Concept Segmentation，PCS）**△结合 2026 年 3 月的对象多路复用(Object Multiplex)更新(SAM 3.1), it can高效跟踪视频中同一概念的多个实例──

Bu ders, bu değişimin getirdiği yapısal değişimi tartışıyor. Bu değişim bir modelde birleşmiş. Üretimdeki sorunlar, hangi su akımları ile bağlantılı olduğunuzu belirlemekten, hangi önerilen modellerin benim kullanımımdaki örnekleri halledebileceğini belirlemekten ibarettir.

## 核心概念(Köncept)

### Üç neslinin üçü

```mermaid
flowchart LR
    subgraph SAM1["SAM (2023)"]
        A1["图像 + 点/框提示"] --> A2["ViT 编码器"] --> A3["掩码解码器"]
        A3 --> A4["该提示对应的掩码"]
    end
    subgraph GSAM2["Grounded SAM 2 (2024)"]
        B1["文本"] --> B2["Grounding DINO"] --> B3["边界框"] --> B4["SAM 2"] --> B5["掩码 + 跟踪"]
        B6["图像"] --> B2
        B6 --> B4
    end
    subgraph SAM3["SAM 3 (2025)"]
        C1["文本或图像示例"] --> C2["共享骨干网络"]
        C3["图像"] --> C2
        C2 --> C4["图像检测器 + 记忆跟踪器<br/>+ 存在性预测头"]
        C4 --> C5["全部匹配掩码<br/>+ 实例标识"]
    end

    style SAM1 fill:#e5e7eb,stroke:#6b7280
    style GSAM2 fill:#fef3c7,stroke:#d97706
    style SAM3 fill:#dcfce7,stroke:#16a34a
```

### 可提示概念分割(Önlü Konsept Bölümselliği)

概念提示是简短名词短语(`"yellow school bus"`- Evet.`"striped red umbrella"`- Evet.`"hand holding a mug"`) veya resim örneği。 model, resimdeki her konsepte uygun örnek için bir kısım olarak bir kısım olarak ayrılır ve her bir eşleşme için tek örnek tanımı olarak bir bölüm olarak ayrılır。

Klasik video tiplerinden üç farklılık var:

1. Not necessarily per instance provide tip: a text tip = tüm eşleşme noktalarını geri dönüştürmek
2. 开放词表(Açık sözlük): kavramı doğal dilde tanımlayabilen herhangi bir şey olabilir.
3. Bir kez daha birçok örnek geri döndür, her ipucu değil sadece bir gizlemeyi geri döndürmek için.

### 关键架构组件(Key mimari parçalar)

- **共享骨干网络（Shared Backbone）**Bir görüntü, bir kontrol başlığı ve bir hafıza tabanlı takip cihazı ile birlikte görüntü işleme yapılır.
- **存在性预测头（Presence Head）**Bu, bir görüntüde bu kavramın var olup olmadığını tahmin ederek, kavram eksikliği sırasında yanlış olumsuzluğu azaltır.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**Fotoğraf ve video sınıfı takip, birbirini rahatsız etmemek için bağımsız bir öngörüş başlığı kullanmak.
- **记忆库（Memory Bank）**Video takip için kullanılan her örnekten farklı özellikler SAM 2'nin mekanizması ile aynıdır.

### Büyük ölçekli eğitim (Skalya boyutunda eğitim)

SAM 3 使用 **400 万个独特概念**訓練, bunlar, DATA Engine tarafından  combined artificial intelligence, artificial intelligence, AI) ve 代标注和修正而成.**SA-CO 基准**270.000 farklı kavram içerir, boyutu eski temelin 50 katı. SA-CO'da insan performansının %75~80'ine ulaşan SAM 3, görüntü ve video PCS'lerinde mevcut sistemlerin iki katı.

### SAM 3.1 对象多路复用(SAM 3.1 Obyekt Çoklu)

2026 yıl 3月更新的**对象多路复用（Object Multiplex）**共有記憶機を導入し,同時同じ概念の複数の事例を共同追踪する──此前, N 个例を追踪 etmek N 个独立記憶库を必要とする──多路複用将其合并并共享記憶に,并各事例に独立查询を用い── sonuç, 犠牲の准确率の前提下, 显著加速多目的追踪──

### 2026 yılında yerleşik SAM'in hala değerli olduğu bir sahne (((2026 yılında yerleşik SAM'in hâlâ önemli olduğu bir sahne))

- 需要换入特定开放词表检测器,如DINO-X 或 Florence-2──
- SAM 3 许可构成障碍,其 Hugging Face 访问需要申请──
- SAM 3'ün sunduğu daha detaylı testlere ihtiyaç vardır.
- Testör bileşenleri üzerinde araştırma veya giderme deneyleri yapılması.

模块化流水线 hâlâ kullanışlı bir yer. Çoğu üretim işinde, SAM 3 daha basit bir seçimdir.

### YOLO-World vs SAM 3 karşılaştırma

- **YOLO-World**Sadece açık kelime gösterimleri, gizlenmeden, gerçek zamanlı çalışmayı desteklemek, yüksek oranlı sınır çerçevesinin durumuna uygun olmak.
- **SAM 3**: tam bölünme ve takip, hız daha yavaş, ama output daha zengin.

生产分工: 需快速检测的流水线(机器人导航、快速更新的仪表盘) YOLO-World kullanmak; SAM 3yi kullanmak için maskeod veya takip sahnesini kullanmak gerekir.

### SAM-MI'nın verimliliği

SAM-MI(20252026) SAM'in çözücü cihazı için, temel düşünceler şunları içerir:

- **稀疏点提示（Sparse Point Prompting）**:Dikkatli bir seçim noktası ile yoğun bir öneride bulunarak, çözücü kullanımının %96 oranında azalması
- **浅层掩码聚合（Shallow Mask Aggregation）**:将粗略掩码预测合并为更清晰的掩码──
- **解耦掩码注入（Decoupled Mask Injection）**:Kodeciye ön hesaplamaların gizlenme özelliklerini sunmak, yeniden çalıştırılmaktan kaçınmak

结果:在开放词表基准上,相比Grounded-SAM 提速约1.6倍──

### Üç model için çıkış biçimi)

Bunlar aynı genel yapıya geri döner, bu nedenle, hangi modelin yapılandırılmasına göre çalışmak zorunda değildir.

```figure
cv3-open-vocab
```

## 动手构建(Build It)

### 第 1 步:构造提示(Adım 1: Hızlı inşaat)

构建辅助函数,将用户句转换为 SAM 3 概念提示列表──这里是用户输入与模型消费内容的接边界──

```python
def split_concepts(sentence):
    """
    Heuristic splitter for multi-concept prompts.
    Returns list of short noun phrases.
    """
    for sep in [",", ";", "and", "or", "&"]:
        if sep in sentence:
            parts = [p.strip() for p in sentence.replace("and ", ",").split(",")]
            return [p for p in parts if p]
    return [sentence.strip()]

print(split_concepts("cats, dogs and balloons"))
```

SAM 3 Her gelişme için bir kavram alınır; çok kavram sorgulaması, döngü veya toplama işlemleri için

### 第 2 步:后处理辅助函数(Adım 2: Post-processing yardımcıları)

SAM 3'ün orijinal çıkışını, aşama 4'ün 16. bölümüne uygun olarak net bir test sonuç listesine dönüştürmek.

```python
from dataclasses import dataclass
from typing import List

@dataclass
class ConceptDetection:
    concept: str
    instance_id: int
    box: tuple          # (x1, y1, x2, y2)
    score: float
    mask_rle: str       # run-length encoded


def rle_encode(binary_mask):
    flat = binary_mask.flatten().astype("uint8")
    runs = []
    prev, count = flat[0], 0
    for v in flat:
        if v == prev:
            count += 1
        else:
            runs.append((int(prev), count))
            prev, count = v, 1
    runs.append((int(prev), count))
    return ";".join(f"{v}x{c}" for v, c in runs)
```

游程编码(Run-length Encoding,RLE) çok sayıda yüksek çözünürlüklü gömleğe karşı bile, yükleme yükünü küçültmek mümkündür. SAM 2、SAM 3 ve Yerleşik SAM 2 için aynı biçim uygundur.

### 第 3 步:统一开放词表分割接口(Adım 3: Birleştirilmiş açık kelime bölünme arayüzü)

Bu, bir tek yöntemin arkasında bir paketle birlikte, aşağıdaki kodun değiştirilmesine gerek yok.

```python
from abc import ABC, abstractmethod
import numpy as np

class OpenVocabSeg(ABC):
    @abstractmethod
    def detect(self, image: np.ndarray, concept: str) -> List[ConceptDetection]:
        ...


class StubOpenVocabSeg(OpenVocabSeg):
    """
    Deterministic stub used for pipeline testing when real models are not loaded.
    """
    def detect(self, image, concept):
        h, w = image.shape[:2]
        return [
            ConceptDetection(
                concept=concept,
                instance_id=0,
                box=(w * 0.2, h * 0.3, w * 0.5, h * 0.8),
                score=0.89,
                mask_rle="0x100;1x50;0x200",
            ),
            ConceptDetection(
                concept=concept,
                instance_id=1,
                box=(w * 0.55, h * 0.25, w * 0.85, h * 0.75),
                score=0.74,
                mask_rle="0x80;1x40;0x220",
            ),
        ]
```

实际的 `SAM3OpenVocabSeg`Sonraki bölüm`transformers.Sam3Model`和 `Sam3Processor`- Evet.

### 第 4 步:Küçük Yüz SAM 3 用法参考(Adım 4:Küçük Yüz SAM 3 kullanımı (referans))

对于真实模型,使用 `transformers`集成:

```python
from transformers import Sam3Processor, Sam3Model
import torch

processor = Sam3Processor.from_pretrained("facebook/sam3")
model = Sam3Model.from_pretrained("facebook/sam3").eval()

inputs = processor(images=pil_image, return_tensors="pt")
inputs = processor.set_text_prompt(inputs, "yellow school bus")

with torch.no_grad():
    outputs = model(**inputs)

masks = processor.post_process_masks(
    outputs.masks, inputs.original_sizes, inputs.reshaped_input_sizes
)
boxes = outputs.boxes
scores = outputs.scores
```

Bir ipucu, bir kez tüm eşleşmeleri tekrar kullanın.

### 第 5 步: Ölçmek Yerleşik SAM 2 原本提供能力(Adım 5: Yerleşik SAM 2 size ücretsiz olarak ne verdiğini ölçün)

Gerçek akış su hattında, yerleşik SAM 2'yi SAM 3'e değiştirmek için ne olacak?

- 延迟:SAM 3 省去一次前向传播, çünkü artık bağımsız denetleyiciler gerekmiyor, ancak modelin kendisi daha ağırdır; genel genellikle düz veya biraz fazla hızlıdır.
- 准确率:SAM 3 için nadir veya组合概念 (红色条纹雨) belirgin daha iyi; için常见单词概念则相近──
- 灵活性:Grounded SAM 2 允许替换检测器(DINO-X、Florence-2、Grounding DINO 1.5),SAM 3 则是整体式模型──

Sonuç:SAM 3 2026 yılın açılış sözcüğü açılışında ayrılmış bir seçeneği seçmektedir.

## 实际应用(Use It)

生产部署模式:

- **实时标注（Real-time Annotation）**:SAM 3 配合 CVAT的标签即文本提示功能──标注人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**: SAM 3.1 Object Multiplex kullanılarak  çok amaçlı takip, video  giriş hatıra tabanlı takip cihazı olacaktır
- **机器人（Robotics）**:SAM 3 Açıklama İşlemleri için kullanılır, örneğin, bir kırmızı kaşık kaldırmak için, bir temel operasyon için kullanılır.
- **医学成像（Medical Imaging）**: in medisina konsepte üzerinde küçük düzeltme SAM 3, needs in Hugging Face 申请访问。

Ultralytics, Python'da SAM 3'i kapsıyor.

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同──

## 交付产物(Gemiş Ol)

本课产 出:

- `outputs/prompt-open-vocab-stack-picker.md`Bu nedenle, SAM 3'ün temelinde SAM 2'nin, YOLO-World ile SAM-MI arasında seçilen tipleri belirtiyor.
- `outputs/skill-concept-prompt-designer.md`: user expression'ı biçimlere uygun olarak dönüştürmek SAM 3 概念提示の技能, bölünme, ayrılığa ve geri dönüşü kapsar.

## 练习(Eğitimler)

1. **（简单）**Kendiliğinden seçilen kavramı kullanarak, 10 张 resim üzerinde SAM 3 ⋅ SAM 2 + Grounding DINO 1.5 ile aynı resim üzerinde çalışarak, rapor her modelin kaybolduğu kavramı ⋅
2. **（中等）**Bu nedenle, kullanıcılar, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir seçim yaparak, yeni bir bir bir seçim yaparak, bir bir bir bir bir bir bir bir şekilde, bir bir bir bir bir bir şekilde, bir bir bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir
3. **（困难）**SAM 3'ün, örneğin 5 sınıf elektronik bileşenlerin, her sınıfın 20 张标注图像――samı test kitlesinde sıfır çekimle SAM 3'ün, AB üzerinde kesiminin yükselmesini ölçmek için birleştirilmiştir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 开放词表分割（Open-vocabulary Segmentation） | “按文本分割” | 为自然语言描述的对象生成掩码，而非局限于固定标签集 |
| 可提示概念分割（Promptable Concept Segmentation，PCS） | “用概念提示进行分割” | SAM 3 的核心任务：给定名词短语或图像示例，分割所有匹配实例 |
| 概念提示（Concept Prompt） | “文本输入” | 简短名词短语或图像示例，而非完整句子 |
| 存在性预测头（Presence Head） | “这里有没有？” | 在定位前判断图像中是否存在概念的 SAM 3 模块 |
| SA-CO | “SAM 3 基准” | 包含 27 万个概念的开放词表分割基准，规模是此前开放词表基准的 50 倍 |
| 对象多路复用（Object Multiplex） | “SAM 3.1 更新” | 基于共享记忆的多目标跟踪，可快速联合跟踪多个实例 |
| Grounded SAM 2 | “模块化流水线” | 检测器与 SAM 2 级联，需要替换检测器时仍有价值 |
| SAM-MI | “高效 SAM 变体” | 通过掩码注入（Mask Injection）实现相对 Grounded-SAM 的 1.6 倍提速 |

## 延伸阅读(Daha Fazla Okumak)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
