# 视觉语言模型:ViT-MLP-LLM 模式(Vision-Language Models  ViT-MLP-LLM Pattern)

> 视觉编码器将图像转换为词元,多层感知机 (Multilayer Perceptron,MLP)投影器将其映射到大语言模型 (Large Language Model,LLM) 的嵌入空间,语言模型完成其余工作──ViT-MLP-LLM 模式用于 2026 年所有生产级视觉语言模型 (Vision-Language Model,VLM)

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Mô tả ViT-MLP-LLM 架构, giải thích ba thành phần của tác dụng của riêng mình
- Từ các số lượng ∞ trên ∞ trên ∞ trên ∞ về độ dài và基准 biểu hiện so sánh Qwen3-VL、InternVL3.5、LLaVA-Next với GLM-4.6V
-  Giải thích DeepStack: Tại sao nhiều cấp ViT đặc điểm hơn chỉ sử dụng cuối cùng
- Sử dụng跨模态错误率(Cross-Modal Error Rate,CMER) đo VLM 幻觉 trong sản xuất,并据此采取行动

## 问题(Vấn đề)

CLIP (Chapter 4) Chương 18 课) cung cấp không gian nhúng chung cho hình ảnh và văn bản, đủ để hỗ trợ không có mẫu phân loại và kiểm tra. Nhưng nó không thể trả lời được số lượng xe đỏ trong hình ảnh, vì CLIP không tạo ra văn bản, chỉ tính tính độ tương tự.

视觉语言模型 (Vision-Language Models, VLM) như Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V, sẽ tiếp cận các mô hình của CLIP gia đình trên mô hình ngôn ngữ hoàn chỉnh.

三组件 (ViT,投影器,LLM) cấu thành mô hình tiêu chuẩn. Sự khác biệt của các mô hình khác nhau nằm ở các mô hình ViT,投影器,LLM, đào tạo dữ liệu và các chương trình.

## 核心概念 (Phái niệm)

### ViT-MLP-LLM 架构(ViT-MLP-LLM kiến trúc)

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

1. **视觉编码器（Vision Encoder）**:预训练 ViT, ví dụ CLIP-L/14、SigLIP、DINOv3 或微调变体, tạo hình ảnh块词元──
2. **投影器（Projector）**Các mô-đun nhỏ, thường là 24 tầng MLP hoặc Q-trước đây, sẽ được hiển thị vào các mô hình được đặt trong LLM.
3. **大语言模型（LLM）**:仅解码器语言模型, ví dụ: Qwen3、Llama、Mistral、GLM、InternLM,按序读取视觉与文本词元,生成文本。

Trong thực tế, các máy chiếu tập thường giữ bộ viết và phần lớn LLM kết hợp, để sử dụng chi phí thấp hơn thông tin cung cấp hàng tỷ tham số.

### Đường sâu

Thông thường chiếu chỉ sử dụng ViT 最后一层──DeepStack(Qwen3-VL) từ ViT 多个深度提取并堆叠特征──深层携带高级语义,浅层携带精细空间与纹理信息──将两者都输入 LLM,能弥合图像包含什么语义) 与具体在哪里空间定位) 之间的差距──

### 三个训练阶段(Ba giai đoạn đào tạo)

现代 VLM 分阶段训练:

1. **对齐（Alignment）**ViT và LLM, chỉ dựa trên hình ảnh và mô tả văn bản đối với các máy chiếu tập trên, để học tập của nó sẽ chuyển không gian hình ảnh từ không gian ngôn ngữ.
2. **预训练（Pre-training）**: giải全部组件, quy mô lớn交错图文数据(超过5亿对) trên đào tạo, xây dựng kiến thức hình ảnh của mô hình.
3. **指令微调（Instruction Tuning）**Trong các hình ảnh được chọn, các câu hỏi, các câu trả lời, các mô hình ngôn ngữ có cảm giác thị giác sẽ trở thành một trợ lý có thể sử dụng.

大部分低秩适配 (Low-rank Adaptation, LoRA) được điều chỉnh nhỏ bằng tập hợp dữ liệu nhỏ, nhằm vào giai đoạn 3.

### 模型家族比较:2026 年初(Tình so sánh gia đình mẫu (trước đầu năm 2026))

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

### 视觉智能体(Visual agents)

Qwen3-VL-235B đạt được hiệu suất hàng đầu trên toàn cầu trên OSWorld.**视觉智能体（Visual Agents）** mô hình quan sát截图、 hiểu giao diện并输出点击、输入、滚动等动作── kết hợp các công cụ, nó có thể đóng kết thúc các nhiệm vụ bàn thường xuyên── đây là cách hoạt động của hầu hết các công cụ AI PC  trình bày năm 2026──

### 智能体能力与 RoPE 变体(Khả năng tác nhân + biến thể RoPE)

VLM 需要知道视频位于**哪个时间点**△Qwen3-VL Từ thời gian quay vị trí嵌入(Temporal Rotary Position Embeddings,T-RoPE) tiến tới**基于文本的时间对齐（Text-based Time Alignment）**, sắp được xác định thời gian 文文词元与视频交错排列──模型看`<timestamp 00:32>`、提示,就能推理时间关系──

### 对齐问题 (vấn đề sắp xếp)

Một tập trung dữ liệu thu thập, 12% của các hình ảnh chứa không hoàn toàn dựa trên mô tả hình ảnh.

Skywork.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**Để theo dõi vấn đề này:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

CMER cao hơn cho thấy mô hình tự tin trình bày nội dung hình ảnh không thể hỗ trợ. Trong triển khai của nó, giám sát CMER không coi nó là chỉ số hiệu suất quan trọng trong sản xuất, làm cho tỷ lệ nhận thức giảm khoảng 35%.

### 使用 LoRA / QLoRA 微调(Tích chỉnh tốt với LoRA / QLoRA)

多数团队无力全量微调 700 亿参数 VLM。 đối với tập trung tầng và máy chiếu sử dụng LoRA( xếp hạng là 1664), hoặc áp dụng 4 位 cơ sở trọng lượng của định lượng thấp xếp hạng thích ứng(Quantized Low-rank Adaptation,QLoRA), có thể hoàn thành trên đơn张 A100 / H100。 chi phí là 5,00050,000 个样本、1005,000 美元计算费用、210 小时训练──

### Không gian vẫn yếu (Space is still weak)

VLM hiện tại trong cơ sở suy luận không gian (space-thinking basis ((上下、左右、计数、距离) có điểm số là 5060%. Nếu sử dụng ví dụ phụ thuộc vào một đối tượng nào trên một đối tượng khác, phải được chứng minh đầy đủ, vì biểu hiện chung của VLM thấp hơn con người.

```figure
v4-vlm-projector
```

## 动手构建(Xây dựng nó)

### 第 1 步:投影器(Bước 1: Máy chiếu)

Đây là phần tập luyện thường xuyên nhất: sử dụng các đơn vị đường dẫn cao điểm sai lầm (Gaussian Error Linear Unit, GELU) của 24 tầng MLP.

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

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`LLM sẽ mỗi output行 như một từ ngữ bình thường

### 第 2 步:端到端组装 ViT-MLP-LLM(Step 2: Phong hợp ViT-MLP-LLM từ đầu đến cuối)

Dưới đây là cấu trúc VLM ngắn nhất.`transformers`, đây là một biểu diễn về cấu trúc khái niệm.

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

文本中 `<image>`占位词元会被真实图像嵌入替换, đây là cùng một mô hình với LLaVA、Qwen-VL 和 InternVL.

### 第 3 步:计算 CMER(Step 3: tính toán CMER)

Một loại vận hành nhẹ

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

Để làm cho CMER là sản xuất KPI, theo điểm kết thúc, kiểu gợi ý và khách hàng phân biệt giám sát.

### 第 4 步:可运行的玩具 VLM 分类器(Bước 4: Định dạng VLM đồ chơi (có thể chạy))

演示投影器可训练──输入模拟的ViT特征,通过一个微型LLM 风格词元预测类别──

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

Trong các đặc điểm và loại tổng hợp đối với, không đến 200 bước có thể phù hợp, đủ để hiển thị mô hình máy chiếu hiệu quả.

## 实际应用( Sử dụng nó)

Năm 2026 sản xuất đội sử dụng VLM bằng ba cách:

- **托管 API（Hosted API）**:OpenAI Vision、Anthropic Claude Vision、Google Gemini Vision── không cần cơ sở hạ tầng, nhưng có nguồn cung ứng.
- **开源自托管（Open-source Self-host）**: qua `transformers`和 `vllm`部署 Qwen3-VL hoặc InternVL3.5── kiểm soát hoàn chỉnh, nhưng dự án đầu tư cao hơn──
- **领域微调（Domain Fine-tuning）**: tải về Qwen2.5-VL-7B hoặc LLaVA-1.6-7B, trong 5.00050.000 个自定义样本上使用LoRA,通过 `vllm`Hoặc`TGI`提供服务。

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

`apply_chat_template`                                                                                                                                                                                                                                                              `<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(Ship It)

本课产 出:

- `outputs/prompt-vlm-selector.md`Theo tỷ lệ xác định, chậm trễ, theo văn bản dài hạn và ngân sách, chọn Qwen3-VL, InternVL3.5, LLaVA-Next hoặc API.
- `outputs/skill-cmer-monitor.md`: tạo ra sản xuất VLM 端点的监测代码,包含跨模态错误率、各端点仪表盘和告警值──

## 练习(Các bài tập)

1. **（简单）**Trong VLM mở tùy ý, đối với 5 bức ảnh khác nhau vận hành ba lời khuyên:
2. **（中等）**Sử dụng mục tiêu lĩnh vực 500 张带描述的图像,以 LoRA(排为 16) 微调 Qwen2.5-VL-3B 或 LLaVA-1.6-7B──比较零样本与微调后的MMBench风格准确率──
3. **（困难）**Để thay thế VLM 默认 SigLIP/CLIP 图像编码器 thành DINOv3──结 LLM với DINOv3, chỉ tập trung vào các máy chiếu, đo lường, không gian suy đoán, v.v.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
