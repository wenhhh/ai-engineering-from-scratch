# 多目标跟踪与视频记忆 (Multi-Object Tracking y memoria de vídeo)

> Seguimiento es la prueba de la prueba.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分基于检测的跟踪与基于查询的跟踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 Object Multiplex
- Para el seguimiento de la investigación basada en el clásico, desde el punto de vista de la intersección entre la Unión, la Unión Europea y la distribución húngara
- Explicar la memoria de SAM 2 y por qué es mejor procesar la conexión basada en IoU
- 读懂三种跟踪标标(MOTA、IDF1、HOTA), según el caso de uso seleccionar un indicador importante

## 问题(El problema)

El detector te dice dónde está el objeto, el rastreador te dice la primera.`t`¿Qué tipo de pruebas hay?`t-1` El examen pertenece al mismo objeto.  No se ha seguido, no se puede calcular el número de objetos  Continuar el seguimiento de la bola en la sombra, o juzgar 4 号 车已停车在车道 8秒──

El seguimiento de todos los productos de video es fundamental: análisis de la salud, control, conducción automática, análisis de la salud, control de animales salvajes, registro de textos. Compartir componentes centrales: cada uno de los examinadores, modelos de movimiento, modelos de movimiento, y otros procesos relacionados, basados en algoritmos húngaros de IoU, y de la evolución de los procesos de aprendizaje, así como en el ciclo de vida de la trayectoria.

El año 2026 traerá dos nuevos modelos:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**, en la característica de memoria sustituir el movimiento modelo; y **SAM 3.1 对象多路复用（Object Multiplex）**, para muchos ejemplos del mismo concepto el uso de la memoria compartida.

## 核心概念 (El concepto)

### 基于检测的跟踪(Rastreamiento por detección)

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

Cada tipo de rastreador que encontrarás en 2026 es una variante de este ciclo, las diferencias son las siguientes:

- **SORT**(2016): Karlmann 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹基于卷积神经网络 (CNN) de la red neuronal convencional (CNN) de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región).
- **ByteTrack**(2021): Segunda fase关联低信任度检测; no se necesita ningún rasgo exterior, pero está en el MOT17 上名列前──
- **BoT-SORT**(2022):Byte +相机运动补偿与 ReID──
- **StrongSORT / OC-SORT**:Método de retorno de ByTrack, mejora del movimiento y el tratamiento de la apariencia

### Un mensaje de entendimiento (Karlman 波器)

卡尔曼波器(Kalman Filter) para cada trayecto mantenimiento estado `(x, y, w, h, dx, dy, dw, dh)`及协方差──每先用速模型**预测（Predict）** estado, reutilización de la prueba de correspondencia**更新（Update）**△ Prevé incertidumbre △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △, △,   ,                                                                          

Todos los dispositivos de seguimiento clásicos están en movimiento.

### 匈牙利算法 (El algoritmo húngaro)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `M x N`代价矩阵 (轨迹数乘检测数), busca hacer el total de los precios mínimos de una a una distribución.`1 - IoU(track_bbox, detection_bbox)`, o similaridad de los ramos negativos de las características de la apariencia.$O((M+N)^3)$¡ ¡ Qué !$M, N$No más de 1000 horas, Python en medio de paso `scipy.optimize.linear_sum_assignment`运行已足够快――

### La idea clave de ByteTrack)

标准跟踪器丢弃低置信度检测(< 0.5)。ByteTrack se conservará para**第二阶段候选（Second-stage Candidates）**Tras la coincidencia de la pista con la de alta confianza, los trayectos no coincidentes intentaron adaptarse a la baja de la confianza con un poco de flexibilidad, para así recuperar el seguimiento y reducir el cambio de identificación de las personas en el área.

### SAM 2 基于记忆的跟踪(SAM 2 seguimiento basado en la memoria)

SAM 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码), que codifica los ejemplos en la memoria──后续通过记忆与新特征交叉注意,解码出同样的实例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- Para un gran número de ejemplos, el recuerdo puede ser de varios ejemplos.
- Con SAM 3 文本提示结合时支持开放词表──
- 无需独立运动模型──

缺点:
- Seguimos una gran cantidad de objetos en el tiempo más lento que ByteTrack.
- 记忆库会增长,限制上下文窗口──

### SAM 3.1 objetos múltiples

Además, el SAM 2 / SAM 3 para cada caso de almacenamiento de memoria independiente, 50 objetos necesita 50 objetos de memoria.**逐实例查询词元（Per-instance Query Tokens）** El coste aumenta de forma exponencial en función del número de casos.

多路复用 es un nuevo programa de seguimiento de la población de 2026 años, aplicable a la población de la sala de conciertos, los trabajadores de almacenes, los viajeros y los viajeros.

### 必須了解的三个指标 (Tres métricas para saber)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID switches) / GT── según el tipo de error en el peso, se va a realizar un análisis con un error en la combinación de un solo indicador──
- **身份 F1（ID F1，IDF1）**La tasa de identificación y la tasa de retorno se centran en la medida en que se mantiene el identificador en el tiempo, en particular en los trayectos de valor real.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**La precisión de detección, DetA) y la precisión de asociación, AssA), es el estándar comunitario más completo desde 2020.

监控场景关心谁是谁,报告 IDF1──体育分析,例如统计传球,报告 HOTA──一般学术比较也使用HOTA──

```figure
cv3-track-assoc
```

## 动手构建(Construirlo)

### 第 1 步: Based on IoU 的代价矩阵(Pase 1: Matriz de costos basada en IoU)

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

### Paso 2: SORT de estilo mínimo de seguimiento)

Para simplificar la imagen de un modelo de Fast-Carlman, sólo se utiliza un simple IoU 关联; producción en el tiempo de un predictor de Carlman es indispensable.`sort`包提供完整版本──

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

60 行 Código de recepción de cada ensayo, regreso de cada ensayo de identificación.

### Paso 3: Prueba de trayectoria sintética)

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

Tres objetos de movimiento en línea recta deben mantener sus identidades en todos los 20 .

### Paso 4: Identificación de los cambios de datos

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

Este es un indicador de simplificación relacionado con IDF1: estadística real valor de objetos distribuidos.`py-motmetrics`Y `TrackEval`¿Qué es eso?

## 实际应用(Use It)

2026 años de producción de seguidores:

- `ultralytics`:内置 YOLOv8 + ByteTrack / BoT-SORT, utilización `results = model.track(source, tracker="bytetrack.yaml")`, es una elección de carácter.
- `supervision`(Roboflow):ByteTrack 封装与标注工具──
- SAM 2 / SAM 3.1: por el`processor.track()` llevar a cabo un seguimiento basado en la memoria 
- Autodeterminada técnica:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`- ¿ Qué ?`OC-SORT`- ¿ Qué ?`StrongSORT`¿Qué es eso?

选型:

- Es decir, por 30 segundos, más de un seguimiento de los pasajeros, vehículos y cajas.**ultralytics 中的 ByteTrack**¿Qué es eso?
- Muchos ejemplos de la misma categoría en el grupo:**SAM 3.1 Object Multiplex**¿Qué es eso?
- 遮严重 pero de aspecto reconocible:**DeepSORT / StrongSORT**, utilizar ReID características
- El deporte o la complejidad:**BoT-SORT**O aprender a seguir a los demás.

## 交付产物(Envío)

本课产 出:

- `outputs/prompt-tracker-picker.md`De acuerdo con el tipo de escenario, el modelo de cobertura y el presupuesto de retraso, seleccione SORT, ByteTrack, BOT-SORT, SAM 2 o SAM 3.1
- `outputs/skill-mot-evaluator.md`El proyecto de investigación de la Comisión de Investigación y Desarrollo de la Información sobre la situación de la información y la información sobre la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información y la información sobre la información.

## 练习(Ejercicios)

1. **（简单）**Se utilizan 3 ̊10 ̊30 objetos para realizar los siguientes seguidores de la composición, para informar el número de veces de cambio de identificación, para determinar la posición de la simple conexión de la conexión.
2. **（中等）**En la actualidad, el número de usuarios de Facebook ha aumentado de 5 a 10 por ciento.
3. **（困难）** Por el `transformers`集成 SAM 2 记忆跟踪器作为替代后端──在30秒的人群片段上分别运行 SimpleTracker 和 SAM 2,手工标签 5 名显著人物的真值标识,比较标识切换次数──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): más sencillo basado en la investigación
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864): Low置信度 segunda ronda de la
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651):相机运动补偿 (en inglés:相机运动补偿)
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): Indicador de seguimiento descomponible
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): un seguidor basado en recuerdos
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
