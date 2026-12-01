# SAM 3 与开放词表分割(SAM 3 & 开放词库分类)

> 模型提供文本提示和图像,就能得到每个匹配对象的掩护.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## 学习目标 (学习目标)

- 区分 SAM(仅支持视觉提示) 、基层 SAM / SAM 2(检测器 + SAM) 以及 SAM 3(通过可提示概念分割原生支持文本提示)
- 解释SAM 3 架构:共享骨干网络、图像检测器、基于记忆的视频追踪器、存在预测头,以及检测器和追踪器解设计
- 用拥抱的脸`transformers`集成,完成文本提示检测,分类和视频跟踪
- 根据延迟、概念复杂性和部署目标,在SAM3、基层SAM2、YOLO-World和SAM-MI之间选择型号

## 问题问题问题

2023年SAM 仅支持视觉提示:点击一个点或画一个框,它就回归掩码.对于查出照片中的所有子,需要先使用检测器.

SAM 3(Meta,2025年11月,ICLR 2026) 合并了这个级联过程──它接收简短名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是**可提示概念分割（Promptable Concept Segmentation，PCS）**结合2026年3月的对象多路复用(Object Multiplex)更新(SAM 3.1),它能高效跟踪视频中同样的概念的多个实例──

本课讨论了这种变化带来的结构转变――二维分化、检测和图文定位――基础已经融合到一个模型中――生产中的问题从要连接哪些流水线变成哪种可提示模型能端到端处理我的用例──

## 核心概念 (概念)

### 三代模型 (三代模型)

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

### 可提示概念分割(即时概念分类)

概念提示是简短名词短语(`"yellow school bus"`,我知道.`"striped red umbrella"`,我知道.`"hand holding a mug"`) 或图像示例――模型为图像中的每个符合概念的实例返回分割掩码,并为每个匹配项分配唯一的实例标识――

它与经典视觉提示相差三点:

1. 不必提供提示:一个文本提示即可返回全部匹配项.
2. 开放词表:概念可以是任何能用自然语言描述的事物.
3. 一次回复多个例子,而不是每一个提示只回复一个掩码.

### 关键架构组件 (关键建筑)

- **共享骨干网络（Shared Backbone）**视觉变压器 (ViT) 处理图像,检测头和基于记忆的跟踪器都读取其特征.
- **存在性预测头（Presence Head）**预测图像中是否存在这个概念,将会有没有与在哪里解,减少概念缺失时的假阳性.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**图像级检测和视频级跟踪使用独立预测头,避免彼此干扰.
- **记忆库（Memory Bank）**跨保存各个实例的特征,用于视频跟踪,与SAM2的机制相同.

### 大规模训练 (大规模训练)

SAM 3 使用 **400 万个独特概念**训练,这些概念由数据引擎结合人工智能 (人工智能,AI) 和人工复核,代标注和修改而成.**SA-CO 基准**包含27万个独特概念,规模是以前基准的50倍.SAM3在SA-CO上达到人类表现的7580%;在图像和视频PCS上表现是现有系统的两倍.

### 标题: 标题: 标题: 标题: 标题:

2026 年 3 月更新的**对象多路复用（Object Multiplex）**引入共享记忆机制,同时联合跟踪同一概念的多个实例――此前,跟踪N个实例需要N个独立记忆库――多路复用将其合并为一个共享记忆,并为各实例使用独立查询――结果是在不牺牲准确率的前提下,显著加快多目标跟踪――

### 在2026年仍有价值的场景(在2026年仍有价值的场景)

- 需要换入特定的开放词表检测器,例如DINO-X或Florence-2.
- 允许构成障碍,其拥抱面孔 访问需要申请
- 需要比SAM3提供的更详细的检测值控制.
- 检测器组件进行研究或消融实验 (除)

模块化流水线仍然是有用的地方.

### 约洛世界与萨姆3对比

- **YOLO-World**支持实时运行,适应需要高率边界框的场景.
- **SAM 3**完整分开与跟踪,速度较慢,但输出更丰富.

生产分工:只需快速检测流水线的机器人导航、快速更新的仪表盘) 使用YOLO-World;需要掩码或跟踪场景使用SAM 3。

###  SAM-MI 的效率

针对SAM的解码器瓶,核心思路包括:

- **稀疏点提示（Sparse Point Prompting）**通过少量精心选择的点代替密集提示,将解码器调用减少96%──
- **浅层掩码聚合（Shallow Mask Aggregation）**预测合并为更清晰的掩码.
- **解耦掩码注入（Decoupled Mask Injection）**解码器提供预先计算的掩码特征,避免重新运行.

结果:在开放词表基准上,相比基层SAM 提速约1.6倍

### 三种模型的输出格式 (三种模型的输出格式)

它们都回归相同的通用结构,因此流水线下游不需要根据运行的模型设置分支.

```figure
cv3-open-vocab
```

## 动手构建(建造它)

### 第1步:构造提示(第一步:快速建设)

构建辅助函数,将用户句子转换为 SAM 3 概念提示列表──这里是用户输入与模型消费内容的接边界──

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

SAM 3 每次前向传播接收一个概念;对于多个概念查询,循环或批量处理.

### 第2步:后处理辅助函数(第二步:后处理辅助)

将SAM3的原始输出转换为清晰检测结果列表,符合阶段4 第16课程的流水线接口约定.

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

游程编码(运行长度编码,RLE) 即使面对大量高分辨率掩码也能缩小应应载荷──同样适用于SAM 2、SAM 3 和地面SAM 2──

### 第3步:统一开放词表分割接口(步骤3: 统一的开口语分区接口)

将任何后端 ((SAM 3、Grounded SAM 2、YOLO-World + SAM 2) 封装在单一方法后面──更换后端时,下游代码无需更改──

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

实际的`SAM3OpenVocabSeg`类会封装`transformers.Sam3Model`和 `Sam3Processor`,我知道.

### 第4步:拥抱脸SAM 3 用法参考(步骤4:拥抱脸SAM 3使用 (参考))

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

一个提示,一次调用返回所有匹配项.

### 第5步:衡量地面 SAM 2 原本提供的能力(步骤5:测量地面 SAM 2 给了你免费的东西)

在真实流水线中,将基层SAM2替换为SAM3会发生什么?

- 延迟:SAM 3 省去一次前向传播,因为不再需要独立检测器,但模型本身更重;总体通常持平或略有提速――
- 准确率:SAM 3对罕见或组合概念 (红色条纹雨)明显更好;对常见单词概念则相近.
- 灵活性:地面 SAM 2 允许替换检测器 ((DINO-X、佛罗伦萨-2、地面 DINO 1.5),SAM 3 则是整体式模型。

结论:SAM 3 是2026年开放词表分的默认选择. 如果需要灵活替换检测器或不同许可条款,Grounded SAM 2 仍然是合适方案.

## 实际应用 (使用它)

生产部署模式:

- **实时标注（Real-time Annotation）**标签名:SAM 3 配合CVAT的标签即文本提示功能──标签人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**通过SAM 3.1对象多重复式进行多目标跟踪,将视频输入基于记忆的跟踪器──
- **机器人（Robotics）**作为规划基本操作运行,SAM 3 用于开放词表操控,例如拿起红色杯子.
- **医学成像（Medical Imaging）**需要在拥抱面 申请访问.

超分析在其Python包中封装了SAM3:

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同.

## 交付产物(运输它)

本课产出:

- `outputs/prompt-open-vocab-stack-picker.md`根据延迟、概念复杂性和许可,在SAM 3、Grounded SAM 2、YOLO-World和SAM-MI 之间选择的提示词语──
- `outputs/skill-concept-prompt-designer.md`简介:将用户表述转换为适合式的SAM 3 概念提示技巧,包括分歧,消歧和回退.

## 练习(练习)

1. **（简单）**用自选的概念提示,在10张图像上运行SAM 3――与同一图像上的SAM 2+Grounding DINO 1.5 比较,报告各模型漏掉的概念――
2. **（中等）**在 SAM 3 上构建点击纳入 /点击排除用户界面:文本提示返回候选例,用户点击选择哪些计为正例──将最终概念集合输出为 JSON──
3. **（困难）**在自定义概念集中微调SAM 3,例如5类电子元件,每类20张标签图像.在同一测试集中与零样本中,SAM 3比较,衡量掩码交并比较,

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
