# 构建完整视觉流水线:综合项目(Tüm Görüş Boru hattı inşa edin  Capstone)

> 生产视觉系统, bir dizi model ve kural olarak veri anlaşması ile bağlantılıdır. Bu aşamada her bir parça sunuldu, bütünleşik proje onları bir sonuna kadar bağlayacaktır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## 学习目标(Eğitim hedefleri)

- 设计生产视觉流水线,检测目标、进行分类、输出结构化 JSON,并处理所有失败路径
- 将检测器(Mask R-CNN veya YOLO) 分类器(ConvNeXt-Tiny)
- Sonuna kadar su akışı için temel test yapın, ilk şişeyi bulun, genellikle önce önceden işlenir, sonra denetçi.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

## 问题(Problem)

个个视觉模型很有用,而视觉产品由一串模型组成──零售货架审计是检测器,商品分类器和价格光学字符识别的组合──光学字符识别,OCR) 流水线的组合──自动驾驶由二维检测器,三维检测器、分类器、跟踪器和规划器组成──医疗预查由分类器、区域分类器和医生用户界面组成──

Bu modellerin birbirine bağlanması, makine öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme öğrenmesinin, malzeme ve malzeme öğrenmesinin, malzeme ve malzeme yapımlarının, malzeme ve malzeme yapımlarının, malzeme ve malzeme yapımlarının, malzeme ve malzeme yapımlarının, malzeme ve malzeme, malzeme ve malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme, malzeme

Bu kapsamlı proje, en az kullanılabilir su hattı oluşturmak için:检测、分类、结构化输出和服务层――4 aşama diğer içeriği bu çerçeveye yerleştirilebilir: Mask R-CNN YOLOv8 olarak değiştirilecek, OCR başını artırılacak, bölük bölük veya takip cihazını oluşturulacak, yapı sabit kalır, parçalar çıkarabilir.

## 概念(Konsep)

### 流水线 (Hamır boru hattı)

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

共七个阶段──两个模型阶段成本高,其他五个阶段则容易出现错误──

### 使用 Pydantic 定义数据契约(Pydantic ile veri sözleşmeleri)

Her modelin sınırı, bir nesne türüyle değişir, sessizlik başarısızlığa uğrar.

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

Eğer test cihazı geri döner `(cx, cy, w, h)`格式边界框,而非 `(x1, y1, x2, y2)`...Pydantic sınavı sınırda başarısız olur, boş bölgeye geri dönmek için neden sessizce kesmek yerine hemen fark etmeni sağlar.

### 延迟花在哪里 (Gelip giden yer)

Neredeyse tüm videolar üç gerçeğe uyuyor:

1. **预处理通常是开销最大的单个环节。**JPEG 解码、色空间转换、缩放都受CPU 限制,而且易被忽略──
2. **检测器占据大部分 GPU 时间。**GPU'nun %70-90%'ı test yapmadan önce yayılmaya geçiyor.
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**İçeriyor: Non-Maximum Suppression,NMS) 游程编码(Run-Length Encoding,RLE) 编解码──始终在实际目标上分析性能──

Zamanın dağılmasını anlamak, optimize çalışmalarını öncelikli olarak çıkarmak için.

### 失效模式 (Kahraman modları)

- **空检测结果（Empty detections）**: Return空列表, do not collapse,并记录日志。
- **越界框（Out-of-bounds boxes）**: 剪前将坐标限制在图像尺寸内──
- **过小裁剪（Tiny crops）**: sınır çerçevesinden küçük sınıflandırma en az giriş yaparken, atlamak için sınıflandırma
- **损坏上传（Corrupt upload）**Bu da bir hata.
- **模型加载失败（Model load failure）**:: ilk istek beklemek yerine, servis başlatılmasında başarısızlık

Üretim akımları, başarısızlıkların gizli olduğunu yazmak yerine, birer birer işlenmelidir.`try/except`❖ Her başarısızlığın bir hatası vardır.

### 批处理(batching)

Üretim hizmetleri birden fazla müşteriye yöneliktir. Bişirimler arasında toplu olarak yapılan denetim ve sınıflandırma, topluğunu artırabilir.`torchserve`ile`triton`Çekilmek için küçük bir servis.

```figure
v4-vision-pipeline
```

## 动手构建(Build It)

### 第 1 步:数据契约(Adım 1: Veri sözleşmeleri)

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

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 第 2 步: minimum Pipeline 类(Adım 2: Minimum Pipeline sınıfı)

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

Her bir bağlantının bir türü vardır, her bir başarısızlık yolunun belirli bir çözüm yolu vardır.

### 第 3 步:连接检测器与分类器(Adım 3: Bir dedektör ve bir sınıflandırıcı telleştirin)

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

### 第 4 步:FastAPI 服务(Adım 4: FastAPI hizmet)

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

Kullanım`uvicorn main:app --host 0.0.0.0 --port 8000`运行。使用 `curl -F 'file=@dog.jpg' http://localhost:8000/detect`测试──

### 第 5 步:流水线基准测试(Adım 5: Boru hattını işaretle)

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

CPU'nun tipik çıkışı: önceden işleme yaklaşık 3 milisaniye, inceleme 300-500 milisaniye, sınıf 20-40 milisaniye, toplam 350-550 milisaniye.

## 实际使用(Yapın)

生产模板 trend towards the same structure,并增加以下内容:

- **模型版本管理（Model versioning）**:始终在响应中记录模型名称与权重哈希──
- **逐请求跟踪 ID（Per-request trace IDs）**Bu nedenle, bu süreçte, her bir istek için yavaşça cevap verilmiştir.
- **降级路径（Fallback path）**Bu yüzden, bu sorunun başarısız olmasını sağlamak yerine, tekrar tekrar sorgulamayı başaramaya çalışın.
- **安全过滤器（Safety filters）**:不宜工作场所内容(Not Safe for Work,NSFW) ile kişisel olarak tanımlanabilir bilgi,PII)过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**: 提供接受图像 URL 列表的 `/detect_batch`, toplu olarak işlenmesi için

生产服务可用 `torchserve`- Evet.`Triton Inference Server`- Evet.`BentoML`, kutular açılır, toplama işlemi, sürüm yönetimi, etiketleme ve sağlık denetimi, orijinal ve küçük ölçekli ürünlerin doğrudan çalışması.`FastAPI`- Evet.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-vision-service-shape-reviewer.md`Bu nedenle, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta ise, bu konudaki bir diğer önemli nokta.
- `outputs/skill-pipeline-budget-planner.md`Hedef gecikme ve toplama seviyesine göre, her su hattı aşamasında zaman bütçesi dağıtılması, hangi aşamasında en çok bütçeden fazla beceri belirlenmesi

## 练习(Eğitimler)

1. **（简单）**Herhangi bir açık veri kümesi 10 resim üzerinde çalıştırılır. Raporlama dönemlerinin ortalama zaman harcamaları ve her resim denetimi sayısının dağılımı.
2. **（中等）**Çı`Detection`增加掩码输出字段,以 RLE编码──验证 Even images contain 10 目标, JSON also hold at 1MB 以下──
3. **（困难）**Bitim işlemcilerin sayısı: en fazla 10 millimetrlik bir kesim çizgisini toplar, bir GPU'da tüm sınıfı kullanır ve istek üzerine sonuçları gönderir.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): Production Machine Learning Deployment'in klasik özetleri
- [BentoML 文档](https://docs.bentoml.com): Satış işleme, sürüm yönetimi ve gösterge hizmet çerçevesini sunmak
- [torchserve 文档](https://pytorch.org/serve/):PyTorch 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server): destekleme: çoklu üretim ve çoklu üretim
