# 多目标跟踪与视频记忆(बहु-वस्तु ट्रैकिंग और वीडियो मेमोरी)

> अनुसरण करना है परीक्षण करना है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 区分检测 आधारित ट्रैकिंग और पूछताछ आधारित ट्रैकिंग,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 ऑब्जेक्ट मल्टीप्लेक्स
-                                                                                                                                                                                                                                                               
- explicit SAM 2 की मेमोरी लाइब्रेरी, और यह क्यों IoU आधारित कनेक्शन से बेहतर है
- 读懂三种跟踪标标标(MOTA、IDF1、HOTA), उपयोग के उदाहरण के आधार पर महत्वपूर्ण संकेत चुनें

## 问题(प्रश्न)

检测器 आपको बताता है कि एक व्यक्ति कहाँ है, ट्रैकर आपको बताता है`t` के कौन से परीक्षण और  के`t-1` का परीक्षण एक ही वस्तु से संबंधित है कोई ट्रैक नहीं है,  को रेखा पार करने से कोई आंकड़ा नहीं हो सकता, या यह निर्णय लेना चाहिए4  नंबर की गाड़ी 8 सेकंड के लिए सड़क पर रुक चुकी है

सभी वीडियो-आधारित उत्पादों के लिए अनुसरण करना महत्वपूर्ण हैः खेल विश्लेषण, निगरानी, स्वचालित ड्राइविंग, चिकित्सा वीडियो विश्लेषण, वन्यजीव निगरानी, शब्द संकेत संख्याएँ। वे मुख्य घटक साझा करते हैंः प्रत्येक जांचकर्ता, गति मॉडल, कारमैन पोकर या अधिक जटिल मॉडल) 关联步骤, यूओयू पर आधारित हंगेरियन एल्गोरिदम, अतिरिक्त स्ट्रिंग या सीखने के लक्षण), और रस्ते जीवन चक्र, निर्माण, अद्यतन, समाप्ति) ।

2026 में दो नए मॉडल आएंगे।**SAM 2 基于记忆的跟踪（Memory-based Tracking）**, के लक्षण स्मृति प्रतिस्थापन आंदोलन मॉडल से जुड़े; तथा **SAM 3.1 对象多路复用（Object Multiplex）**, एक ही अवधारणा के कई उदाहरणों के लिए साझा स्मृति का उपयोग करना।

## 核心概念 (कन्सेप्ट)

### 基于检测的跟踪(ट्रैकिंग-दर-डिटेक्शन)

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

2026 में आप इस चक्र के प्रत्येक प्रकार के ट्रैकर का सामना करेंगे, जो इस प्रकार के भिन्न होंगेः

- **SORT**(2016):कार्मन 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹基于卷积神经网络 (CNN) के बाहरी लक्षण, अर्थात्重识别 (重识别) (पुनः पहचान, रीआईडी)
- **ByteTrack**(2021): द्वितीय चरण关联低信度检测; बिना बाहरी विशेषता, पर MOT17 上名列前──
- **BoT-SORT**(2022):बाइट प्लस इमोशनल रिटर्न रिटर्न रिटर्न
- **StrongSORT / OC-SORT**:बाइटट्रैक का बाद का तरीका, आंदोलन और बाहरी प्रसंस्करण में सुधार

### एक पैराग्राफ में शब्द फ़िल्टर)

卡尔曼波器(Kalman फिल्टर) के लिए प्रत्येक轨迹维护状态`(x, y, w, h, dx, dy, dw, dh)`及协方差──每先用速模型**预测（Predict）**स्थिति, पुनः प्रयोग匹配检测**更新（Update）**预测不确定性越高,更新时越信任检测── यह平滑轨迹, और短暂遮) के दौरान延续轨迹

सभी क्लासिक ट्रैकर मशीनें कार्लमैन के साथ खेल में भाग लेते हैं।

### 匈牙利算法 (हंगेरियन एल्गोरिथ्म)

给定 `M x N`代价矩阵 (轨迹数乘检测数), 寻找使总代价最小的一对一分配――代价通常为 `1 - IoU(track_bbox, detection_bbox)`, या बाहरी विशेषताओं की नकारात्मक शेष स्ट्रिंग समानता।$O((M+N)^3)$;当 $M, N$1000 से अधिक नहीं, पायथन के माध्यम से पारित `scipy.optimize.linear_sum_assignment`运行已足够快――

### ByteTrack की महत्वपूर्ण सोच (ByteTrack का मुख्य विचार)

标准跟踪器丢弃低置信度检测(< 0.5)。बाइटट्रैक इसे बनाए रखेगा**第二阶段候选（Second-stage Candidates）**: ट्रैक और उच्च विश्वासता जांच के मेल खाने के बाद, अनमेल ट्रैक का प्रयास थोड़ा हल्का IoU मूल्य कम विश्वासता परीक्षण के मेल खाने के लिए किया गया, ताकि अल्पकालिक ढलान के बाद ट्रैकिंग फिर से शुरू हो सके, जिससे लोगों के समूह के पास पहचान परिवर्तन कम हो सके।

### SAM 2 基于记忆的跟踪(SAM 2 स्मृति आधारित ट्रैकिंग)

SAM 2 द्वारा प्रत्येक उदाहरण के समय रिक्त विशेषता को संरक्षित करना**记忆库（Memory Bank）**处理视频──给定一上提示(点击、边界框或掩码), यह उदाहरणों को स्मृति में编码 करेगा──后续通过记忆与新特征的交叉注意力,解码出同一例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- एक महत्वपूर्ण उदाहरण के रूप में, यादें कई उदाहरणों के साथ ले जा सकती हैं।
- के साथ SAM 3 文本提示结合时支持开放词表──
- 无需独立运动模型──

缺点:
- बैतट्रैक से धीमी गति से बहुत सारे वस्तुओं का पीछा करते हैं।
-  स्मरण पुस्तकालय बढ़ेगा, नीचे खिड़की पर प्रतिबंध लगाएगा

### SAM 3.1 对象多路复用(SAM 3.1 ऑब्जेक्ट मल्टीप्लेक्स)

इस प्रकार, प्रत्येक उदाहरण के लिए 50 वस्तुओं को 50 स्मृति संग्रह की आवश्यकता होती है।**逐实例查询词元（Per-instance Query Tokens）** लागत में वृद्धि हुई है।

多路复用 (多路复用) 2026 वर्ष के लिए एक नया मानक कार्यक्रम है, जो संगीत सभा के लिए उपयुक्त है।

### 必須了解的三个指标(तीन मीट्रिक जानने के लिए)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID स्विच) / GT── गलत प्रकार के हिसाब से, परीक्षण और संबंधित विफलता के साथ एक ही सूचक को मिलाकर प्रस्तुत किया जाएगा──
- **身份 F1（ID F1，IDF1）**पहचान सटीकता दर और कॉल-अप दर के समायोजन और औसत, विशेष रूप से प्रत्येक वास्तविक मूल्य रस्ते पर ध्यान केंद्रित करते हैं समय के साथ पहचान बनाए रखने की डिग्री।
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**:分解为检测准确率 (Detection Accuracy,DetA) के साथ जुड़े हुए准确率 (Association Accuracy,AssA), 2020 के बाद से सबसे अधिक व्यापक समुदाय मानक है।

监控场景关心谁是谁,报告 IDF1──体育分析, उदा.

```figure
cv3-track-assoc
```

## 动手构建(इसे बनाएं)

### 第 1 步: आधारित IoU के मूल्य矩阵(चरण 1: IoU आधारित लागत मैट्रिक्स)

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

### 第 2 步:最简 SORT 风格跟踪器(चरण 2: न्यूनतम SORT शैली ट्रैकर)

                                                                                                                                                                                                                                                              `sort`包提供完整版本──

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

60 行 कोड प्राप्त करने के लिए परीक्षण, वापस करने के लिए क्रमबद्ध रस्सी पहचान,. वास्तविक प्रणाली भी शामिल होगा कार्लमैन पूर्वानुमान,, बाइटट्रैक द्वितीय चरण पुनः संगत और बाहरी विशेषता,,

### 第 3 步:合成轨迹测试(चरण 3: सिंथेटिक ट्रयाक्टरी टेस्ट)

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

तीनों वस्तुओं को अपनी पहचान बनाए रखने के लिए 20 में से एक होना चाहिए।

### 第 4 步:标识切换指标(चरण 4: आईडी-स्विच मेट्रिक्स)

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

यह आईडीएफ 1 से संबंधित सरलीकरण सूचक है: सांख्यिकीय वास्तविक मूल्य वस्तुओं के आवंटित होने के पूर्वानुमान के निशान में परिवर्तन कितनी बार किया गया है।`py-motmetrics`和 `TrackEval`

## 实际应用(इसे उपयोग करें)

2026 साल उत्पादन ट्रैकर्स:

- `ultralytics`:内置 YOLOv8 + बाइटट्रैक / बोट-सोर्ट, उपयोग `results = model.track(source, tracker="bytetrack.yaml")`, है मर्मतः चयन
- `supervision`(रोबोटफ्लो):बाइटट्रैक 封装与标注工具──
- SAM 2 / SAM 3.1: पारित `processor.track()` स्मरण आधारित अनुगमन करना 
- स्व परिभाषा तकनीक:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`/`OC-SORT`/`StrongSORT`

选型:

- 以 प्रति सेकंड 30 以上 ट्रैकिंग वाइडर्स, वाहन, बॉक्सः**ultralytics 中的 ByteTrack**
- जनसमूह में एक ही श्रेणी के कई उदाहरणः**SAM 3.1 Object Multiplex**
- 遮严重 परंतु बाहरी रूप से पहचाने जाने योग्यः**DeepSORT / StrongSORT**, प्रयोग ReID विशेषताएँ
- खेल या जटिल交互:**BoT-SORT**या सीखने के लिए एक ट्रैकर मशीन

## 交付产物(जहाज यह)

本课产出:

- `outputs/prompt-tracker-picker.md`: परिदृश्य प्रकार, छायांकन मोड और देरी बजट के आधार पर, SORT,ByteTrack,BoT-SORT,SAM 2 या SAM 3.1 का चयन करें।
- `outputs/skill-mot-evaluator.md`:编写完整评估框架,对照真值轨迹计算 MOTA、IDF1 和 HOTA。

## 练习(अनुশীলन)

1. **（简单）**3 ̊10 ̊30 वस्तुओं का उपयोग करके उपरोक्त संश्लेषित ट्रैकर का उपयोग करें, अपनी पहचान बदलने की संख्या रिपोर्ट करें, और बस पता लगाएं कि कौन सी स्थिति है।
2. **（中等）**                                                                                                                                                                                                                                                              
3. **（困难）**   के माध्यम से `transformers`集成 SAM 2 का स्मृति ट्रैकर वैकल्पिक बैकएंड के रूप में। 30 सेकंड में अलग-अलग चलाने के लिए SimpleTracker और SAM 2 का उपयोग करें।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): सबसे सरल परीक्षण आधारित ट्रैकिंग निबंध
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864): निम्न विश्वास से द्वितीय दौर के मैच
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651):相机运动补偿
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): विभाजक ट्रैकिंग सूचक
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): स्मृति आधारित ट्रैकर
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
