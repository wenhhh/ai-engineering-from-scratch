# SAM 3 với open-word表分割(SAM 3 & Open-Vocabulary Segmentation)

> Để mô hình cung cấp các gợi ý văn bản và hình ảnh, chúng ta có thể nhận được ẩn chứa của mỗi đối tượng phù hợp.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分 SAM(仅支持视觉提示) 、Grounded SAM / SAM 2(检测器 + SAM) và SAM 3(通过可提示概念分割原生支持文本提示)
- 解释 SAM 3  cấu trúc: chia sẻ hệ thống xương mạng, thiết bị kiểm tra hình ảnh, thiết bị theo dõi video dựa trên trí nhớ, thiết bị dự đoán tồn tại, thiết bị kiểm tra và thiết bị theo dõi
- Sử dụng khuôn mặt ôm `transformers`của SAM 3 集成,完成文本提示检测、分割和视频跟踪
- 根据延迟、概念复杂度和部署目标,在SAM 3、Grounded SAM 2、YOLO-World和SAM-MI 之间选择型

## 问题(Vấn đề)

SAM năm 2023 仅支持视觉提示:点击一个点或画一个框,它就回掩码. Đối với việc tìm ra tất cả các 子 trong ảnh, cần phải sử dụng đầu tiên một bộ kiểm tra.

SAM 3(Meta,2025 年 11 月,ICLR 2026) đã kết hợp với quy trình liên kết này. Nó nhận được ngắn gọn từ ngắn gọn短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识.**可提示概念分割（Promptable Concept Segmentation，PCS）**△结合 2026 年 3 月的对象多路复用(Object Multiplex)更新(SAM 3.1), nó có thể hiệu quả theo dõi nhiều ví dụ về cùng một khái niệm trong video.

Trong bài này, chúng tôi sẽ thảo luận về sự thay đổi cấu trúc đã mang lại.

## 核心概念 (Phái niệm)

### 三代模型 (The three generations)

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

### 可提示概念分割(Promple Concept Segmentation)

概念提示是简短名词短语(`"yellow school bus"``"striped red umbrella"``"hand holding a mug"`(với các mô hình khác nhau, mô hình được phân chia để phân tích các mô hình khác nhau, và phân bổ các mô hình khác nhau cho mỗi mô hình khác nhau.

Nó khác với các mô hình cổ điển SAM có 3 điểm:

1. Không cần thiết cho từng ví dụ cung cấp gợi ý: một gợi ý văn bản là có thể trả lại tất cả các kết hợp.
2. 开放词表(Open-vocabulary): khái niệm có thể là bất cứ điều gì có thể sử dụng ngôn ngữ tự nhiên để mô tả các sự kiện.
3. Một lần quay lại nhiều ví dụ, chứ không phải mỗi gợi ý chỉ quay lại một ẩn dụ.

### 关键架构组件(Các mảnh kiến trúc chính)

- **共享骨干网络（Shared Backbone）**Đơn vị hình ảnh biến đổi (Vision Transformer, ViT) xử lý hình ảnh, kiểm tra đầu và bộ nhớ dựa trên bộ theo dõi đều đọc các đặc điểm của nó.
- **存在性预测头（Presence Head）**: dự đoán liệu có ý tưởng này trong hình ảnh, sẽ không có ý tưởng nào trong đó, giảm ý tưởng thiếu tích cực.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**: hình ảnh cấp kiểm tra và video cấp theo dõi sử dụng tự do dự đoán đầu, tránh lẫn nhau nhiễu.
- **记忆库（Memory Bank）**:跨保存各例的特征,用于视频跟踪,与SAM 2相同的机制.

### ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

SAM 3 使用 **400 万个独特概念** tập, những khái niệm này được kết hợp bởi động cơ dữ liệu với trí tuệ nhân tạo (AI) với nhân tạo tái tạo, 代标注和修改而成.**SA-CO 基准**Có 270.000 khái niệm độc đáo, kích thước là 50 lần so với các chuẩn bị trước đây. SAM 3 đạt 75~80% của biểu hiện của con người trên SA-CO, biểu hiện trên hình ảnh và video PCS là hai lần của hệ thống hiện có.

### SAM 3.1 đối tượng多路复用(SAM 3.1 Object Multiplex)

2026 年 3 月更新的**对象多路复用（Object Multiplex）**引入共享记忆机制,同时联合跟踪同一概念的多个实例――此前,跟踪N 个实例需要N个独立记忆库――多路复用将其合并为一个共享记忆,并为各实例使用独立查询――结果在不牺牲准确率的前提下,显著加快多目标跟踪――

### SAM đất đai trong năm 2026 vẫn có giá trị trường hợp ((Trong đó SAM đất đai vẫn quan trọng trong năm 2026)

- 需要换入特定开放词表检测器, ví dụ DINO-X hoặc Florence-2──
- SAM 3 许可构成障碍,其拥抱脸 访问需要申请。
- 需要比SAM 3 cung cấp các kiểm tra chi tiết hơn 值控制.
- Thực hiện nghiên cứu hoặc thử nghiệm tiêu hóa đối với các bộ phận kiểm tra (Ablation)

模块化流水线 vẫn là một nơi hữu ích. Đối với hầu hết các công việc sản xuất, SAM 3 là một lựa chọn đơn giản hơn.

### YOLO-World vs SAM 3 đối với

- **YOLO-World**: chỉ cung cấp kiểm tra biểu tượng mở, không có mớ phủ kín.
- **SAM 3**: chia cắt hoàn chỉnh với theo dõi, tốc độ chậm hơn, nhưng输出丰富 hơn.

生产分工: chỉ cần nhanh chóng kiểm tra dòng nước của máy bay (机器人导航、快速更新的仪表盘) sử dụng YOLO-World; cần ẩn hoặc theo dõi các cảnh sử dụng SAM 3。

### Sam-MI 的效率 (sam-mi hiệu quả)

SAM-MI(20252026) đối với SAM của giải mã器瓶, các tư tưởng chính bao gồm:

- **稀疏点提示（Sparse Point Prompting）**: dùng ít ít ít ít ít ít ít ít ít ít ít hơn, sẽ giảm 96%
- **浅层掩码聚合（Shallow Mask Aggregation）**:将粗略掩码预测合并为更清晰掩码──
- **解耦掩码注入（Decoupled Mask Injection）**:向解码器提供预计算的掩码特征,避免重新运行──

Kết quả: Trong mở từ表基准上,相比 Grounded-SAM 提速约1.6倍──

### 三种模型的输出格式(Phương thức đầu ra cho ba mô hình)

Chúng đều trở lại cùng cấu trúc chung (đường biên giới, biểu tượng, số lượng, ẩn chứa và biểu tượng), vì vậy không cần phải chạy theo các mô hình thiết lập phân khúc nào.

```figure
cv3-open-vocab
```

## 动手构建(Xây dựng nó)

### 第 1 步:构造提示(Bước 1: Xây dựng nhanh chóng)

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

SAM 3 Mỗi lần tiếp cận truyền tải nhận được một khái niệm; đối với nhiều khái niệm truy vấn, vòng lặp hoặc xử lý hàng loạt.

### 第 2 步:后处理辅助函数(Bước 2: trợ lý xử lý sau)

Chuyển đầu ra đầu ra SAM 3 thành danh sách kết quả kiểm tra rõ ràng, phù hợp với quy định giao tiếp dòng chảy của giai đoạn 4  Section 16 课程.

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

游程编码(Run-length Encoding,RLE) ngay cả khi đối mặt với lượng lớn các ổ chứa độ phân giải cao cũng có thể thu nhỏ đáp ứng tải.

### 第 3 步:统一开放词表分割接口(Bước 3: Một giao diện phân đoạn mở mở đơn vị)

Để đóng gói bất kỳ phần sau nào của SAM 3 √Grounded SAM 2 √YOLO-World + SAM 2) √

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

Thực tế`SAM3OpenVocabSeg`     `transformers.Sam3Model`和 `Sam3Processor`

### 第 4 步:Họnh mặt SAM 3 用法参考(Step 4:Họnh mặt SAM 3 sử dụng (chỉ dẫn))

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

Một lời khuyên, một lần调用 trở lại tất cả các kết hợp.

### 第 5 步: đo được SAM 2 nguyên bản cung cấp năng lực(Bước 5: đo được những gì SAM 2 đã cung cấp cho bạn miễn phí)

Một lần thực hiện một thử nghiệm cơ bản phản ánh hiệu quả: Trong dòng chảy thực tế, sẽ thay thế SAM 2 thành SAM 3 sẽ xảy ra gì?

- 延迟:SAM 3 省去一次前向传播, vì không còn cần thiết cho máy kiểm tra độc lập, nhưng mô hình tự nó nặng hơn; tổng thể thường có tỷ lệ hoặc hơi có tốc độ.
- 准确率:SAM 3 đối với khái niệm hiếm gặp hoặc组合
- 灵活性:Grounded SAM 2 允许替换检测器 ((DINO-X、Florence-2、Grounding DINO 1.5),SAM 3 则是整体式模型。

Kết luận:SAM 3 là một lựa chọn cố định chia rẽ năm 2026  Nếu cần thiết thay thế máy kiểm tra hoặc điều khoản giấy phép khác, SAM 2 vẫn là một lựa chọn phù hợp.

## 实际应用( Sử dụng nó)

生产部署模式:

- **实时标注（Real-time Annotation）**:SAM 3 配合 CVAT的标签即文本提示功能──标签人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**: sử dụng SAM 3.1 Object Multiplex  thực hiện theo dõi đa mục tiêu, sẽ video输入 dựa trên bộ nhớ theo dõi.
- **机器人（Robotics）**:SAM 3 dùng để mở từ biểu thao tác, ví dụ:拿起红色杯,作为规划基本操作运行.
- **医学成像（Medical Imaging）**Trong khái niệm y tế, SAM 3 cần được ấp ủ  ứng dụng truy cập.

Ultralytics trong gói Python  trong gói đóng gói SAM 3:

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同──

## 交付产物(Ship It)

本课产 出:

- `outputs/prompt-open-vocab-stack-picker.md`Theo sự phức tạp và sự chấp thuận của khái niệm, trong SAM 3  Gần SAM 2  YOLO-World và SAM-MI  chọn các kiểu lời khuyên từ từ:
- `outputs/skill-concept-prompt-designer.md`: chuyển đổi mô tả người dùng thành mô hình phù hợp SAM 3 概念提示的技能, bao gồm chia rẽ,消歧和回退.

## 练习(Các bài tập)

1. **（简单）**Sử dụng ý tưởng tự chọn, chạy SAM 3 trên 10 张 hình ảnh, so sánh với SAM 2 + Grounding DINO 1.5 trên cùng một hình ảnh, báo cáo các mô hình bị bỏ rơi ý tưởng.
2. **（中等）**Trong SAM 3 trên xây dựng 点击纳入 /点击排除  user界面:文本提示返回候选例,用户点击选择哪些计为正例──将最终概念集合输出为 JSON──
3. **（困难）**Trong tập hợp khái niệm tự định, SAM 3 được điều chỉnh nhỏ, ví dụ như 5 loại các bộ phận điện tử, mỗi lớp 20张标注图像.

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

## 延伸阅读(Vì tiếp tục đọc)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
