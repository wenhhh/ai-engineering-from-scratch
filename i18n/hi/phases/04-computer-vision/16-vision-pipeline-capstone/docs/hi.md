# 构建完整视觉流水线:综合项目(एक पूर्ण दृष्टि पाइपलाइन का निर्माण करें  कैपस्टोन)

> उत्पादन विज़ुअल सिस्टम डेटा समझौते के साथ जुड़े हुए मॉडल और नियमों की एक श्रृंखला है। इस चरण में विभिन्न घटक प्रदान किए गए हैं, समग्र परियोजनाएं उन्हें अंत से अंत तक जोड़ने वाली हैं।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## 学习目标 (शिक्षा उद्देश्य)

- डिजाइन उत्पादन विडियो प्रवाह, परीक्षण लक्ष्य, वर्गीकरण, आउटपुट संरचनात्मक JSON, और सभी असफल पथों का निपटान
- 将检测器(मास्क R-CNN या YOLO) 分类器(ConvNeXt-Tiny) और डेटा契约(पायदानटिक) एक सेवा में एकीकृत
- अंत से अंत तक प्रवाह जल लाइन के लिए आधारभूत परीक्षण करें, पहले बोतल का पता लगाएं, आमतौर पर पहले पूर्व प्रसंस्करण, फिर परीक्षक
-  न्यूनतम वितरण फास्टएपीआई  सेवा, छवि प्राप्त करें                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

## 问题(प्रश्न)

个个视觉模型很有用,而视觉产品由一串模型组成──零售货架审计是检测器,商品分类器和价格光学字符识别的组合──光学字符识别,OCR) 流水线的组合──自动驾驶由二维检测器,三维检测器、分类器、跟踪器和规划器组成──医疗预查由分类器、区域分类器和医生用户界面组成──

इन मॉडलों को जोड़ना, मशीन लर्निंग, एमएल) मूल और उत्पाद के बीच अंतर है। मॉडल के बीच प्रत्येक इंटरफ़ेस नया आउटपुट बिंदु है। प्रत्येक सेटअप परिवर्तन, पुनर्मिलन, संकुचन, संकुचन, सभी संभव है।

इस समग्र परियोजना में न्यूनतम चलाने योग्य जलप्रवाह लाइनों का निर्माण किया जाएगा: परीक्षण, विभाजन, संरचनात्मक आउटपुट और सेवा स्तर।

## 概念(कन्सेप्ट)

### 流水线(पाइपलाइन)

```mermaid
flowchart LR
    REQ["HTTP 请求<br/>+ 图像字节"] --> LOAD["解码<br/>+ 预处理"]
    LOAD --> DET["检测器<br/>(YOLO / Mask R-CNN)"]
    DET --> CROP["逐个检测区域<br/>裁剪与缩放"]
    CROP --> CLS["分类器<br/>(ConvNeXt-Tiny)"]
    CLS --> AGG["聚合<br/>检测与类别"]
    AGG --> SCHEMA["Pydantic<br/>校验"]
    SCHEMA --> RESP["JSON 响应"]

    REQ -.->|错误| RESP

    style DET fill:#fef3c7,stroke:#d97706
    style CLS fill:#dbeafe,stroke:#2563eb
    style SCHEMA fill:#dcfce7,stroke:#16a34a
```

共七个阶段── दो मॉडल चरणों की लागत अधिक है, अन्य पांच चरणों में आसानी से त्रुटि उत्पन्न होती है──

### 使用 Pydantic 定义数据契约(Pydantic के साथ डेटा अनुबंध)

प्रत्येक मॉडल की सीमाएं वस्तु के प्रकार के साथ बदल जाती हैं, जिससे चुपचाप विफलता स्पष्ट रूप से दिखाई देती है।

```
Detection(
    box: tuple[float, float, float, float],   # (x1, y1, x2, y2)，绝对像素坐标
    score: float,                              # [0, 1]
    class_id: int,                             # 来自检测器标签映射
    mask_rle: Optional[str],                   # 若存在则为 RLE 字符串
)

PipelineResult(
    image_id: str,
    detections: list[Detection],
    classifications: list[Classification],
    inference_ms: float,
)
```

यदि जांचकर्ता वापस `(cx, cy, w, h)`格式边界框,而非 `(x1, y1, x2, y2)`,पायडान्टिक परीक्षा सीमा पर विफल होगी, आपको तुरंत पता लगाने की बजाय, खाली क्षेत्र में वापस लौटने के लिए नीचे काटना

### 延迟花在哪里(जहां विलंबता जाती है)

लगभग सभी दृश्य प्रवाह तीन तथ्यों के अनुरूप हैंः

1. **预处理通常是开销最大的单个环节。**JPEG 解码、色空间转换、缩放都受CPU 限制,而且易被忽略──
2. **检测器占据大部分 GPU 时间。**70-90% के जीपीयू का समय परीक्षण के पूर्व प्रसार पर खर्च होता है।
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**इसमें गैर-अत्यधिक मूल्य निषेध (Non-Maximum Suppression,NMS) 游程编码 (Run-Length Encoding,RLE) 编解码──始终在实际目标上分析性能──

 समय वितरण को समझें, ताकि अनुकूलन कार्य को प्राथमिकता दी जा सके

### 失效模式(विफल मोड)

- **空检测结果（Empty detections）**: लौट लौट空列表, मत崩,并记录日志。
- **越界框（Out-of-bounds boxes）**: कट कट अग्रिम होगा आसन सीमा छवि आकार में
- **过小裁剪（Tiny crops）**: सीमा सीमा वर्ग से छोटा है
- **损坏上传（Corrupt upload）**: वापसी के साथ विशिष्ट त्रुटि कोड के 400 响应, न कि 500 
- **模型加载失败（Model load failure）**सेवा शुरू होने पर असफलता, पहले अनुरोध तक प्रतीक्षा करने के बजाय

उत्पादन प्रवाह जल लाइन को एक-एक करके संसाधित किया जाना चाहिए, न कि लेखन में विफलता का गुप्त उपयोग करना चाहिए।`try/except` हर असफलता में एक त्रुटि तथा प्रतिक्रिया होती है

### 批处理(बैचिंग)

उत्पादन सेवा कई ग्राहक खातों में होती है। अनुरोधों के पार परीक्षण और विभाजन, संचलन में वृद्धि हो सकती है।`torchserve``triton`मूल जीवन समर्थन; लोड可预测的小服务可以自行实现微批处理器 (Microbatcher) 

```figure
v4-vision-pipeline
```

## 动手构建(इसे बनाएं)

### 第 1 步:数据契约(चरण 1: डेटा अनुबंध)

```python
from pydantic import BaseModel, Field
from typing import List, Optional, Tuple

class Detection(BaseModel):
    box: Tuple[float, float, float, float]
    score: float = Field(ge=0, le=1)
    class_id: int = Field(ge=0)
    mask_rle: Optional[str] = None


class Classification(BaseModel):
    detection_index: int
    class_id: int
    class_name: str
    score: float = Field(ge=0, le=1)


class PipelineResult(BaseModel):
    image_id: str
    detections: List[Detection]
    classifications: List[Classification]
    inference_ms: float
```

 किसी भी कठोर धारा के लिए, कुछ सेकंड के लिए लिखा गया कोड  एक घंटे की बचत कर सकता है 

### 第 2 步: न्यूनतम पाइपलाइन 类(चरण 2: न्यूनतम पाइपलाइन वर्ग)

```python
import time
import numpy as np
import torch
from PIL import Image

class VisionPipeline:
    def __init__(self, detector, classifier, class_names,
                 device="cpu", min_crop=32):
        self.detector = detector.to(device).eval()
        self.classifier = classifier.to(device).eval()
        self.class_names = class_names
        self.device = device
        self.min_crop = min_crop

    def preprocess(self, image):
        """
        image: PIL.Image or np.ndarray (H, W, 3) uint8
        returns: CHW float tensor on device
        """
        if isinstance(image, Image.Image):
            image = np.asarray(image.convert("RGB"))
        tensor = torch.from_numpy(image).permute(2, 0, 1).float() / 255.0
        return tensor.to(self.device)

    @torch.no_grad()
    def detect(self, image_tensor):
        return self.detector([image_tensor])[0]

    @torch.no_grad()
    def classify(self, crops):
        if len(crops) == 0:
            return []
        batch = torch.stack(crops).to(self.device)
        logits = self.classifier(batch)
        probs = logits.softmax(-1)
        scores, cls = probs.max(-1)
        return list(zip(cls.tolist(), scores.tolist()))

    def run(self, image, image_id="anonymous"):
        t0 = time.perf_counter()
        tensor = self.preprocess(image)
        det = self.detect(tensor)

        crops = []
        detections = []
        valid_indices = []
        for i, (box, score, cls) in enumerate(zip(det["boxes"], det["scores"], det["labels"])):
            x1, y1, x2, y2 = [max(0, int(b)) for b in box.tolist()]
            x2 = min(x2, tensor.shape[-1])
            y2 = min(y2, tensor.shape[-2])
            detections.append(Detection(
                box=(x1, y1, x2, y2),
                score=float(score),
                class_id=int(cls),
            ))
            if (x2 - x1) < self.min_crop or (y2 - y1) < self.min_crop:
                continue
            crop = tensor[:, y1:y2, x1:x2]
            crop = torch.nn.functional.interpolate(
                crop.unsqueeze(0),
                size=(224, 224),
                mode="bilinear",
                align_corners=False,
            )[0]
            crops.append(crop)
            valid_indices.append(i)

        class_preds = self.classify(crops)

        classifications = []
        for valid_idx, (cls_id, cls_score) in zip(valid_indices, class_preds):
            classifications.append(Classification(
                detection_index=valid_idx,
                class_id=int(cls_id),
                class_name=self.class_names[cls_id],
                score=float(cls_score),
            ))

        return PipelineResult(
            image_id=image_id,
            detections=detections,
            classifications=classifications,
            inference_ms=(time.perf_counter() - t0) * 1000,
        )
```

प्रत्येक संपर्क में एक प्रकार का है, प्रत्येक असफलता मार्ग में एक विशिष्ट प्रसंस्करण निर्णय है।

### 第 3 步:连接检测器与分类器(चरण 3: एक डिटेक्टर और एक वर्गीकरण तार)

```python
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2
from torchvision.models import convnext_tiny

# Use ImageNet-pretrained weights for a realistic pipeline without training
detector = maskrcnn_resnet50_fpn_v2(weights="DEFAULT")
classifier = convnext_tiny(weights="DEFAULT")
class_names = [f"imagenet_class_{i}" for i in range(1000)]

pipe = VisionPipeline(detector, classifier, class_names)

# Smoke test with a synthetic image
test_image = (np.random.rand(400, 600, 3) * 255).astype(np.uint8)
result = pipe.run(test_image, image_id="demo")
print(result.model_dump_json(indent=2)[:500])
```

### 第 4 步:फास्टएपीआई 服务(चरण 4:फास्टएपीआई सेवा)

```python
from fastapi import FastAPI, UploadFile, HTTPException
from io import BytesIO

app = FastAPI()
pipe = None  # initialised on startup

@app.on_event("startup")
def load():
    global pipe
    detector = maskrcnn_resnet50_fpn_v2(weights="DEFAULT").eval()
    classifier = convnext_tiny(weights="DEFAULT").eval()
    pipe = VisionPipeline(detector, classifier, class_names=[f"c{i}" for i in range(1000)])

@app.post("/detect")
async def detect_endpoint(file: UploadFile):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="unsupported image type")
    data = await file.read()
    try:
        img = Image.open(BytesIO(data)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="cannot decode image")
    result = pipe.run(img, image_id=file.filename or "upload")
    return result.model_dump()
```

उपयोग `uvicorn main:app --host 0.0.0.0 --port 8000`运行。使用 `curl -F 'file=@dog.jpg' http://localhost:8000/detect`测试──

### 第 5 步:流水线基准测试(चरण 5: पाइपलाइन को बेंचमार्क करें)

```python
import time

def benchmark(pipe, num_runs=20, image_size=(400, 600)):
    img = (np.random.rand(*image_size, 3) * 255).astype(np.uint8)
    pipe.run(img)  # warm up

    stages = {"preprocess": [], "detect": [], "classify": [], "total": []}
    for _ in range(num_runs):
        t0 = time.perf_counter()
        tensor = pipe.preprocess(img)
        t1 = time.perf_counter()
        det = pipe.detect(tensor)
        t2 = time.perf_counter()
        crops = []
        for box in det["boxes"]:
            x1, y1, x2, y2 = [max(0, int(b)) for b in box.tolist()]
            x2 = min(x2, tensor.shape[-1])
            y2 = min(y2, tensor.shape[-2])
            if (x2 - x1) >= pipe.min_crop and (y2 - y1) >= pipe.min_crop:
                crop = tensor[:, y1:y2, x1:x2]
                crop = torch.nn.functional.interpolate(
                    crop.unsqueeze(0), size=(224, 224), mode="bilinear", align_corners=False
                )[0]
                crops.append(crop)
        pipe.classify(crops)
        t3 = time.perf_counter()
        stages["preprocess"].append((t1 - t0) * 1000)
        stages["detect"].append((t2 - t1) * 1000)
        stages["classify"].append((t3 - t2) * 1000)
        stages["total"].append((t3 - t0) * 1000)

    for stage, times in stages.items():
        times.sort()
        print(f"{stage:12s}  p50={times[len(times)//2]:7.1f} ms  p95={times[int(len(times)*0.95)]:7.1f} ms")
```

CPU पर विशिष्ट आउटपुटः प्रीप्रैसेसिंग लगभग 3 मिलीसेकंड, जांच 300-500 मिलीसेकंड, विभाजन 20-40 मिलीसेकंड, कुल 350-550 मिलीसेकंड।

## 实际使用(इसे उपयोग करें)

उत्पादन ढाँचा समान संरचना की ओर बढ़ता है, निम्नलिखित सामग्री में वृद्धि करता हैः

- **模型版本管理（Model versioning）**:始终在响应中记录模型名称与权重哈希──
- **逐请求跟踪 ID（Per-request trace IDs）**प्रत्येक अनुरोध के लिए प्रत्येक चरण का समय व्यतीत होता है, जिससे यह धीमी गति से प्रतिक्रिया करने के लिए आसान हो जाता है।
- **降级路径（Fallback path）**:分类器超时,返回不带分类检测结果, बजाय पूरे अनुरोध को विफल करने के लिए
- **安全过滤器（Safety filters）**:不宜工作场所内容(नॉन सेफ फॉर वर्क,NSFW) के साथ व्यक्तिगत पहचान योग्य जानकारी(व्यक्तिगत पहचान योग्य जानकारी,पीआईआई) 过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**: प्रदान स्वीकार छवि URL सूची `/detect_batch`, बड़े पैमाने पर प्रसंस्करण हेतु

उत्पादन सेवा उपलब्ध `torchserve``Triton Inference Server``BentoML`, वे खुले हैं या थोक प्रसंस्करण, संस्करण प्रबंधन, संकेतकों और स्वास्थ्य जांचों के लिए सीधे काम करते हैं।`FastAPI`यह भी कर सकते हैं.

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-vision-service-shape-reviewer.md`: समीक्षा विज़ुअल सर्विस कोड में उल्लंघन करार या प्रतिक्रिया संरचना के मुद्दे, और पहली विनाशकारी त्रुटि का संकेत शब्द
- `outputs/skill-pipeline-budget-planner.md`: लक्ष्य विलंब और संचलन के आधार पर, प्रत्येक प्रवाह लाइन चरण के लिए समय बजट आवंटित करें, और किस चरण में सबसे पहले बजट से अधिक कौशल का पता लगाएं।

## 练习(अनुশীলन)

1. **（简单）**किसी भी खुले डेटाबेस में 10 छवियों पर प्रवाह लाइन पर काम करना।
2. **（中等）**`Detection`增加掩码输出字段,以 RLE 编码──验证 भले ही छवि में 10 लक्ष्य हों, JSON भी 1MB में बने रहे निम्नलिखित──
3. **（困难）**विभाजन से पहले माइक्रो-बैक प्रोसेसर बढ़ाएंः अधिकतम 10 मिलीसेकंड का कटआउट इकट्ठा करें, एक बार में GPU 调用中全部分类,并根据请求返回结果──测量每秒 5 并发请求时吞吐量增加与新增延迟──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 流水线（Pipeline） | “系统” | 预处理、推理、后处理的有序链条，相邻步骤间都有带类型接口 |
| 数据契约（Data contract） | “模式” | 各阶段输入输出遵循的 Pydantic / dataclass 定义，在边界发现集成错误 |
| 预处理（Preprocessing） | “模型之前” | 解码、颜色转换、缩放、归一化，通常是最大的 CPU 时间开销 |
| 后处理（Postprocessing） | “模型之后” | NMS、掩码缩放、阈值处理、RLE 编码，在 GPU 上便宜，在 CPU 上昂贵 |
| 微批处理器（Microbatcher） | “先收集再前向” | 在固定窗口内等待多个请求，再执行一次批量前向传播的聚合器 |
| 跟踪 ID（Trace ID） | “请求 ID” | 在各阶段记录的逐请求标识，支持端到端追踪慢请求 |
| 失败码（Failure code） | “具名错误” | 每类失败对应具体错误码，而非通用 500，支持客户端重试逻辑 |
| 健康检查（Health check） | “就绪探针” | 低成本端点，报告服务能否响应；负载均衡器依赖它 |

## 延伸阅读( आगे पढ़ना)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): उत्पादन मशीन सीखने के विभाग का क्लासिक अवलोकन
- [BentoML 文档](https://docs.bentoml.com): आपूर्ति आपूर्ति, संस्करण प्रबंधन और संकेतक के सेवा ढांचे
- [torchserve 文档](https://pytorch.org/serve/):PyTorch 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server): समर्थन थोक प्रसंस्करण और बहु मॉडल की उच्च संचलन सेवा
