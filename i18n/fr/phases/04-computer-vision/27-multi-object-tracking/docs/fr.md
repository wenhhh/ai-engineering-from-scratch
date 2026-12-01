# 多目标跟踪与视频记忆(Tracking multi-objets et mémoire vidéo)

> Suivre est la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en en.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 区分检测基于跟踪与查询基于跟踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 Object Multiplex
- Pour le suivi classique de la recherche, de la réalisation de la répartition de l'Union (UE) à la Hongrie
- Expliquer la mémoire de SAM 2 et pourquoi elle est mieux traitée que la connexion basée sur IoU
- 读懂三种跟踪标标标 (MOTA、IDF1、HOTA), selon le cas choisi des indicateurs importants

## 问题(Le problème)

Le détecteur vous dit où se trouve l'objet, le traqueur vous dit où se trouve l'objet.`t`的哪条检测与第 `t-1` Les tests sont effectués sur le même objet.  Aucun suivi, on ne peut pas compter le nombre d'objets.  Dans l'ombre, on ne peut pas déterminer si le véhicule s'est arrêté pendant 8 secondes.

Suivre tous les produits de vidéo est essentiel: analyse de la santé, surveillance, conduite autonome, analyse de la médecine, surveillance des animaux sauvages, nombre de symboles. Ils partagent des composants principaux: détecteur par détecteur, modèle de mouvement, modèle de Carlmann, ou plus complexe.

En 2026, deux nouveaux modèles seront introduits:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**, étiquette de mémoire substituée; ainsi que **SAM 3.1 对象多路复用（Object Multiplex）**, pour de nombreux exemples du même concept, l'utilisation de la mémoire partagée.

## 核心概念 (Le concept)

### 基于检测的跟踪 (tracking-by-detection)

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

Chaque type de traqueur que vous rencontrerez en 2026 est une variante de ce cycle, avec les différences suivantes:

- **SORT**(2016): Karlmann 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹基于卷积神经网络 (CNN) de l'extérieur du réseau neuronal convectionnel, c'est-à-dire la reconnaissance réidentifiée, réidentifiée, réidentifiée)
- **ByteTrack**(2021): deuxième phase关联低信度检测; sans attributs extérieurs, mais au MOT17 上名列前──
- **BoT-SORT**(2022):Byte plus réparation avec réparation
- **StrongSORT / OC-SORT**:Métode de suivi de ByteTrack, amélioration du mouvement et du traitement de l'apparence

### Un passage pour comprendre Karlman 波器

卡尔曼波器(Kalman Filter) pour chaque trajectoire de maintenance de l' état `(x, y, w, h, dx, dy, dw, dh)`及协方差──每先使用速模型**预测（Predict）**état, reusage de l'équivalent**更新（Update）** prédiction incertaine, augmentation, mise à jour, augmentation de la confiance.

Tous les gadgets de suivi classiques sont utilisés par Carl Mann.

### 匈牙利算法 (l'algorithme hongrois)

- Je suis sûr .`M x N`代价矩阵 (轨迹数乘检测数), chercher à rendre le prix total le plus faible de la distribution.`1 - IoU(track_bbox, detection_bbox)`, ou la similitude des caractéristiques de l'extérieur des lignes négatives.$O((M+N)^3)$- Je suis là .$M, N$Pas plus de 1000 heures, Python en passant par `scipy.optimize.linear_sum_assignment`Le travail est déjà assez rapide.

### Le mot clé de ByteTrack est:

标准跟踪器丢弃低置信度检测(< 0.5)。ByteTrack le conservera pour**第二阶段候选（Second-stage Candidates）**Le test de tracé est effectué en fonction de la fréquence de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de l'observation de la trace de la trace de l'observation de la trace de la trace de l'observation de la trace de la trace de la trace de l'observation de la trace de la trace de la trace de la trace de la trace de l'observation de la trace de la trace de la trace de la trace de la trace de la trace de l'observation de la trace de la trace de la trace de la trace de la trace de la trace de l'observation de la trace de la trace de la trace de la trace de la trace.

### SAM 2 基于记忆的跟踪(SAM 2 suivi basé sur la mémoire)

SAM 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码), il va coder les exemples dans le souvenir──后续通过记忆与新特征交叉注意力,解码出同例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- Pour une grande stabilité, la mémoire peut être portée à travers plusieurs exemples de personnalité.
- Avec SAM 3 文本提示结合时支持开放词表──
- 无需独立运动模型──

缺点:
- Avec une grande quantité d'objets, le temps est plus lent que le ByteTrack.
- La mémoire se développe, limite sur la fenêtre.

### SAM 3.1 Objects Multiplex)

SAM 2 / SAM 3 pour chaque cas de conservation de la mémoire indépendante, 50 objets ont besoin de 50 mémoires.**逐实例查询词元（Per-instance Query Tokens）** Les coûts augmentent de façon exponentielle en fonction du nombre d'exemples.

Le "Multiple Route" est un nouveau programme de suivi des groupes de personnes en 2026, qui s'applique aux groupes de personnes de concert, aux travailleurs des entrepôts, aux roues de transport.

### 必須了解的三个指标(Trois mesures à connaître)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID switches) / GT── selon le type d'erreur de mise en charge, le test sera mis en place avec un seul indicateur──
- **身份 F1（ID F1，IDF1）**Le taux de reconnaissance est le taux de reconnaissance de l'identité et le taux de réception de la valeur de l'identité.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**Le taux de détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de précision, détection de détection de précision, détection de détection de détection, détection de détection de détection, détection de détection de détection, détection de détection, détection de détection de détection, de détection de détection, de détection de détection, de détection, de détection de détection, de détection de détection, de détection, de détection, de détection de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, de détection, d'accès, de détection, d'accès, d'accès, d'accès,

监控场景关心谁是谁,报告 IDF1──体育分析,例如统计传球,报告 HOTA──一般学术比较也使用HOTA──

```figure
cv3-track-assoc
```

## 动手构建(Cachez-le)

### 第 1 步: basé sur la matrice de prix de l'UI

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

### 第 2 步:最简 SORT 风格跟踪器(Étapes 2: Traqueur de style SORT minimal)

Pour simplifier la mise en page, le modèle de calcul fixe est utilisé uniquement pour simplifier la mise en page de calcul.`sort`包提供完整版本──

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

60 行 Code recevoir par test, retour par trajet identification.

### 第 3 步:合成轨迹测试(Étape 3: Test de trajectoire synthétique)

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

Les trois objets du mouvement à la ligne droite doivent conserver leur identité dans les 20 autres.

### 第 4 步: identifiant 切换指标(Étape 4: métrique de commutateur d'identification)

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

C'est un indicateur de simplification lié à la FDI: la valeur réelle des objets est répartie.`py-motmetrics`et `TrackEval`Il y a une autre.

## 实际应用(Utilisez-le)

2026 année de production suivie:

- `ultralytics`:内置 YOLOv8 + ByteTrack / BoT-SORT, usage `results = model.track(source, tracker="bytetrack.yaml")`, est un choix de choix.
- `supervision`(Roboflow):ByteTrack 封装与标注工具──
- SAM 2 / SAM 3.1: par le biais `processor.track()` effectuer un suivi basé sur la mémoire 
- Autodécision technique : contrôleur `sort-tracker`- Je suis là .`OC-SORT`- Je suis là .`StrongSORT`Il y a une autre.

选型:

- Pour 30 secondes ou plus, suivre les passants, les véhicules, les boîtes:**ultralytics 中的 ByteTrack**Il y a une autre.
- Des exemples importants de la même catégorie de population:**SAM 3.1 Object Multiplex**Il y a une autre.
- 遮严重但外观可识别:**DeepSORT / StrongSORT**, utiliser les caractéristiques ReID
- Sportsport ou complexité:**BoT-SORT**Ou apprendre à suivre les choses.

## 交付产物(Envoyez-le)

Le programme de formation

- `outputs/prompt-tracker-picker.md`: Selon le type de scène, le mode de couverture et le budget de retard, choisissez SORT, ByteTrack, BOT-SORT, SAM 2 ou SAM 3.1
- `outputs/skill-mot-evaluator.md`: édition du cadre d'évaluation complet, pour le calcul de la valeur de la trajectoire MOTA、IDF1 和 HOTA。

## 练习(Les exercices)

1. **（简单）**Partagez les 3 ̊10 ̊30 objets de la mise en œuvre des suivants synthétiques ci-dessus, rapportez leur nombre de changements d'identification, et découvrez simplement où l'UIO 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联 关联
2. **（中等）**Dans le cadre de la mise en place de la nouvelle stratégie de l'équipe de formation, le programme de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de l'équipe de formation de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de la première de la première.
3. **（困难）**- Je suis là.`transformers`集成 SAM 2 记忆跟踪器作为替代后端──在30秒的人群片段上分别运行 SimpleTracker 和 SAM 2,手工标注 5 名显著人物的真值标识,比较标识切换次数──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): le plus simple article de suivi basé sur le contrôle
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864): Low置信度 deuxième cycle
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651): réparation de la part du gouvernement
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): Indicateur de suivi décomposable
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): suivi basé sur la mémoire
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
