# 多目标跟踪与视频记忆 (Büyük nesne izleme ve video belleği)

> Following is testing added. Bir sonraki kontrol, bir sonraki kontrol, bir sonraki kontrol ve bir sonraki kontrol ile uyumlu olacaktır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 区分检测基追踪与查询基追踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆追踪器、SAM 3.1 Object Multiplex
- Bu, bir ülkenin bir ülkesi olarak bilinen bir ülkenin bir ülkesi olarak bilinen bir ülkesi olarak bilinmektedir.
- SAM 2'nin hafıza kütüphanesini ve neden IoU'ya dayalı bağlantılardan daha iyi bir şekilde işlediğini açıklayın.
- 读懂三种跟踪标标(MOTA、IDF1、HOTA), kullanımı örneğine göre önemli gösterge seçin

## 问题(Problem)

Sınavcı, nesneyi nerede bulduğunu söyler, takipçi, seni söyler.`t` نىڭ哪条检测与第 `t-1`'ın denetimi aynı nesneye ait. 'in takip edilmemesi, nesneyi kontrol edemediği, 'in karanlıkta sürekli takip edilmesi veya 4'in arabaların yolda 8 saniye durduğunu belirlemesi

Following tüm video yönündeki ürünler için çok önemlidir: spor analizleri, denetimleri, otomatik sürüşleri, tıbbi video analizleri, vahşi hayvanların denetimleri, yazılı işaret sayıları.

2026 yılı iki yeni model getirecek:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **SAM 3.1 对象多路复用（Object Multiplex）**, aynı kavramın büyük bir miktarı için ortak anıları kullanmak.

## 核心概念(Köncept)

### 基于检测的跟踪 (Bazı kontrolden takip)

```mermaid
flowchart LR
    F1["第 t 帧"] --> DET["检测器"] --> D1["第 t 帧检测"]
    PREV["截至 t-1 的轨迹"] --> PREDICT["运动预测<br/>（卡尔曼）"]
    PREDICT --> PRED["第 t 帧预测轨迹"]
    D1 --> ASSOC["匈牙利分配<br/>（IoU / 余弦 / 运动）"]
    PRED --> ASSOC
    ASSOC --> UPDATE["更新已匹配轨迹"]
    ASSOC --> NEW["创建新轨迹"]
    ASSOC --> DEAD["累加未匹配时长；超过 N 后删除"]
    UPDATE --> NEXT["第 t 帧轨迹"]
    NEW --> NEXT
    DEAD --> NEXT

    style DET fill:#dbeafe,stroke:#2563eb
    style ASSOC fill:#fef3c7,stroke:#d97706
    style NEXT fill:#dcfce7,stroke:#16a34a
```

2026 yılında karşılaştığınız her tür takip cihazı, bu döngünün bir parçasıdır.

- **SORT**(2016): Karlmann 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹基于卷积神经网络 (Convolutional Neural Network,CNN) 之外观特征,即重识别 (重识别) (Çeşitleme, ReID) 嵌入──更善于处理交叉──
- **ByteTrack**(2021): İkinci aşama关联低信度检测; 无需外观特征,却在MOT17 上名列前──
- **BoT-SORT**(2022):Byte 加相机运动补偿与 ReID──
- **StrongSORT / OC-SORT**:ByteTrack'in son yöntemleri, hareket ve görünüm işlemeyi geliştirmek

### Bir paragraf içinde Kalman filtre)

Kalman Filteri , her yolun korunması için`(x, y, w, h, dx, dy, dw, dh)`及协方差──每先用速模型**预测（Predict）**status,再用匹配检测**更新（Update）**△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                    

Tüm klasik takip cihazları Carlman'ın kontrol cihazı kullanıyor.

### 匈牙利算法 (Macaristanlı algoritma)

- Evet .`M x N`代价矩阵 (轨迹数乘检测数), 代价总数最小的分配――代价通常为 代价总数最小的分配――代价通常为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价总数为 代价`1 - IoU(track_bbox, detection_bbox)`, veya dış görünüş özelliklerinin 负余弦相似度──运行时间为 $O((M+N)^3)$- Evet .$M, N$1000'den fazla değil. Python'un ortalaması.`scipy.optimize.linear_sum_assignment`运行已足够快――

### ByteTrack'ın anahtar düşüncesi

标准跟踪器丢弃低置信度检测(< 0.5) ・・・ByteTrack**第二阶段候选（Second-stage Candidates）**: Trajeyle yüksek güvenle testleştikten sonra, uyumsuz trajeyle biraz daha rahat bir IoU  değerini düşük güvenle testleşmeye çalışmak, böylece kısa bir süreli bir kapalılıktan sonra takip etmeyi yeniden başlatmak, yakınında bulunan kimlik değişimini azaltmak için.

### SAM 2 基于记忆的跟踪(SAM 2 hafıza tabanlı takip)

SAM 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码), o örnekleri hatıra içiye kodlayacaktır──后续通过记忆与新特征的交叉注意,解码出同一例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- Bu durumun bir çok örneği vardır.
- SAM 3 文本提示结合时支持开放词表──
- 无需独立运动模型──

缺点:
- Bir sürü şey takip ediyor.
- Hatırlatma kütüphanesi büyür, kısıtlamalar aşağıdaki pencerede.

### SAM 3.1 对象多路复用(SAM 3.1 Obyekt Çoklu)

Önceki SAM 2 / SAM 3 her bir örnek için bağımsız hafıza kütüphanesi, 50 ობიექტი 50 ობიექტიye ihtiyaç duyar.**逐实例查询词元（Per-instance Query Tokens）**                                                                                                                                                                                                                                                              

Çoğu yol tekrar kullanımı, 2026 yılında bir grup insan takip yeni bir uyarı programı, konser konserler için uygulanır.

### 必須了解的三个指标 (bilmesi gereken üç metrik)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**: (FN + FP + ID anahtarları) / GT── hata tipi olarak, kontrol ve bağlantı başarısızlığı karışımı tek bir gösterge oluşturur.
- **身份 F1（ID F1，IDF1）**Bu, bir kişinin gerçek değerini belirlemesi için daha uygun olan bir görevdir.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**Bu, 2020 yılından beri en geniş çapta uygulanan topluluk standartıdır.

监控场景关心谁是谁,报告 IDF1──体育分析,例如统计传球,报告 HOTA──一般学术比较也使用HOTA──

```figure
cv3-track-assoc
```

## 动手构建(Build It)

### 第 1 步: 基于 IoU 的代价矩阵(Adım 1: IoU tabanlı maliyet matrisi)

```python
import numpy as np


def bbox_iou(a, b):
    """
    a, b: (N, 4) arrays of [x1, y1, x2, y2].
    Returns (N_a, N_b) IoU matrix.
    """
    ax1, ay1, ax2, ay2 = a[:, 0], a[:, 1], a[:, 2], a[:, 3]
    bx1, by1, bx2, by2 = b[:, 0], b[:, 1], b[:, 2], b[:, 3]
    inter_x1 = np.maximum(ax1[:, None], bx1[None, :])
    inter_y1 = np.maximum(ay1[:, None], by1[None, :])
    inter_x2 = np.minimum(ax2[:, None], bx2[None, :])
    inter_y2 = np.minimum(ay2[:, None], by2[None, :])
    inter = np.clip(inter_x2 - inter_x1, 0, None) * np.clip(inter_y2 - inter_y1, 0, None)
    area_a = (ax2 - ax1) * (ay2 - ay1)
    area_b = (bx2 - bx1) * (by2 - by1)
    union = area_a[:, None] + area_b[None, :] - inter
    return inter / np.clip(union, 1e-8, None)
```

### 第 2 步:最简 SORT 风格跟踪器(Adım 2: Minimum SORT tarzı izleyici)

Bu nedenle, bu programın en son olarak kullanılması gereken bir programdır.`sort`包提供完整版本──

```python
from scipy.optimize import linear_sum_assignment


class Track:
    def __init__(self, tid, bbox, frame):
        self.id = tid
        self.bbox = bbox
        self.last_frame = frame
        self.hits = 1

    def update(self, bbox, frame):
        self.bbox = bbox
        self.last_frame = frame
        self.hits += 1


class SimpleTracker:
    def __init__(self, iou_threshold=0.3, max_age=5):
        self.tracks = []
        self.next_id = 1
        self.iou_threshold = iou_threshold
        self.max_age = max_age

    def step(self, detections, frame):
        if not self.tracks:
            for d in detections:
                self.tracks.append(Track(self.next_id, d, frame))
                self.next_id += 1
            return [(t.id, t.bbox) for t in self.tracks]

        track_boxes = np.array([t.bbox for t in self.tracks])
        det_boxes = np.array(detections) if len(detections) else np.empty((0, 4))

        iou = bbox_iou(track_boxes, det_boxes) if len(det_boxes) else np.zeros((len(track_boxes), 0))
        cost = 1 - iou
        cost[iou < self.iou_threshold] = 1e6

        matched_track = set()
        matched_det = set()
        if cost.size > 0:
            row, col = linear_sum_assignment(cost)
            for r, c in zip(row, col):
                if cost[r, c] < 1.0:
                    self.tracks[r].update(det_boxes[c], frame)
                    matched_track.add(r); matched_det.add(c)

        for i, d in enumerate(det_boxes):
            if i not in matched_det:
                self.tracks.append(Track(self.next_id, d, frame))
                self.next_id += 1

        self.tracks = [t for t in self.tracks if frame - t.last_frame <= self.max_age]
        return [(t.id, t.bbox) for t in self.tracks]
```

60 行 Kodu alım, kontrol, dönüş, yol belirleme.

### 第 3 步:合成轨迹测试(Adım 3: Sentetik yoldaki test)

```python
def synthetic_frames(num_frames=20, num_objects=3, H=240, W=320, seed=0):
    rng = np.random.default_rng(seed)
    starts = rng.uniform(20, 200, size=(num_objects, 2))
    velocities = rng.uniform(-5, 5, size=(num_objects, 2))
    frames = []
    for f in range(num_frames):
        dets = []
        for i in range(num_objects):
            cx, cy = starts[i] + f * velocities[i]
            dets.append([cx - 10, cy - 10, cx + 10, cy + 10])
        frames.append(dets)
    return frames


tracker = SimpleTracker()
for f, dets in enumerate(synthetic_frames()):
    tracks = tracker.step(dets, f)
```

Üç düz çizgi hareketinde bulunan nesneler, tüm 20'de kendi özgünlerini korumakla görevlidirler.

### 第 4 步:标识切换指标(Adım 4: Kimlik-ağışlayıcı metrik)

```python
def count_id_switches(tracks_per_frame, gt_per_frame):
    """
    tracks_per_frame:  list of list of (track_id, bbox)
    gt_per_frame:      list of list of (gt_id, bbox)
    Returns number of ID switches.
    """
    prev_assignment = {}
    switches = 0
    for tracks, gts in zip(tracks_per_frame, gt_per_frame):
        if not tracks or not gts:
            continue
        t_boxes = np.array([b for _, b in tracks])
        g_boxes = np.array([b for _, b in gts])
        iou = bbox_iou(g_boxes, t_boxes)
        for g_idx, (gt_id, _) in enumerate(gts):
            j = iou[g_idx].argmax()
            if iou[g_idx, j] > 0.5:
                t_id = tracks[j][0]
                if gt_id in prev_assignment and prev_assignment[gt_id] != t_id:
                    switches += 1
                prev_assignment[gt_id] = t_id
    return switches
```

Bu, IDF1 ile ilgili basitleştirme göstergesidir: Statistik gerçek değer nesnelerin dağıtıldığı tahmin yolu belirlemesi değişimi kaç kez.`py-motmetrics`和 `TrackEval`- Evet.

## 实际应用(Use It)

2026 yıl üretim takipçisi:

- `ultralytics`:内置 YOLOv8 + ByteTrack / BoT-SORT, kullan `results = model.track(source, tracker="bytetrack.yaml")`, is default selection.
- `supervision`(Roboflow):ByteTrack 封装与标注工具──
- SAM 2 / SAM 3.1: geçiyor`processor.track()`追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追踪 追
- Özdefini tekni:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`- Ne ?`OC-SORT`- Ne ?`StrongSORT`- Evet.

选型:

- Hızlı bir şekilde, 30 saniye sonra,**ultralytics 中的 ByteTrack**- Evet.
- Popüler gruplardaki aynı sınıfların büyük sayıda örneği:**SAM 3.1 Object Multiplex**- Evet.
- 遮严重 ama görünüşü tanınabilir:**DeepSORT / StrongSORT**,ReID Özellikleri kullanın
- Spor veya kompleks:**BoT-SORT**Ya da öğrenmek için takip cihazı.

## 交付产物(Gemiş Ol)

本课产 出:

- `outputs/prompt-tracker-picker.md`:ScenarioType、遮模式和延迟预算, SORT、ByteTrack、BoT-SORT、SAM 2 veya SAM 3.1─yi seçin.
- `outputs/skill-mot-evaluator.md`:编写完整评估框架,对照真值轨迹计算 MOTA、IDF1 和 HOTA。

## 练习(Eğitimler)

1. **（简单）**Bu tür 3 ̊10 ̊30 nesneyi kullanarak, yukarıdaki yapılmış takip cihazını kullanarak, kendi kimlik değişimlerini rapor edin ve basit bir şekilde IoU 关联 关联 失效的位置的位置的找出.
2. **（中等）**Bu nedenle, bu durumun bir sonraki döneminde, bir süreliğine daha fazla bilgi verilmeye devam edecektir.
3. **（困难）**- Evet .`transformers`集成 SAM 2'nin anıları takip eden cihazı alternatif arka uç olarak kullanılır. 30 saniyelik bir insan grubu bölümünde SimpleTracker ve SAM 2'yi ayrı ayrı kullanır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 基于检测的跟踪（Tracking-by-detection） | “先检测再关联” | 逐帧检测器，加基于 IoU 或外观的匈牙利分配 |
| 卡尔曼滤波器（Kalman Filter） | “运动预测” | 用线性动力学与协方差实现平滑轨迹预测和遮挡处理 |
| 匈牙利算法（Hungarian Algorithm） | “最优分配” | 求解最小代价二分图匹配，使用 `scipy.optimize.linear_sum_assignment` |
| ByteTrack | “低置信度第二轮” | 将未匹配轨迹与低置信度检测重新匹配，在短暂遮挡后恢复跟踪 |
| DeepSORT | “SORT 加外观” | 加入 ReID 特征进行跨帧匹配，更善于保持标识 |
| 记忆库（Memory Bank） | “SAM 2 技巧” | 跨帧保存各实例时空特征，用交叉注意力替代显式关联 |
| 对象多路复用（Object Multiplex） | “SAM 3.1 共享记忆” | 单个共享记忆配合逐实例查询，快速跟踪大量对象 |
| 高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA） | “现代跟踪指标” | 分解为检测与关联准确率，是社区标准 |

## 延伸阅读(Daha Fazla Okumak)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): en basit test tabanlı takip makalesi
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864):低置信度 ikinci döngü uyum
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651)Şirketin başı:
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): parçalanabilir izleme göstergesi
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/)Hatıralara dayalı takip cihazı
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
