# SAM 3 avec le code de la division de mots

> Pour que le modèle puisse fournir des suggestions et des images, il faut pouvoir obtenir le masque de chaque objet correspondant.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 区分 SAM(仅支持视觉提示) 、Grounded SAM / SAM 2(检测器 + SAM) ainsi que SAM 3(通过可提示概念分割原生支持文本提示)
-  Explication SAM 3 architecture: réseau de base communes  image tester  vidéo suivi de mémoire basé sur la mémoire  existence prédiction tête, ainsi que le détecteur et le suivi  conception
- Utilisez le visage en train de s' embrasser`transformers`Les résultats de la recherche de l'information et de la communication
- 延迟、概念复杂度和部署目标, entre SAM 3、Grounded SAM 2、YOLO-World et SAM-MI 选择型

## 问题(Le problème)

SAM de 2023 仅支持视觉提示:点击一个点或画一个框,它就回归掩码――对于找到照片中的所有子,需要先使用检测器 (探测器) Grounding DINO) Grounding DINO) Grounding SAM 个别分分――Grounded SAM 将其组织为流水线,但仍然是两个结模的级联,难免累积错误――

SAM 3(Meta,2025年11月,ICLR 2026) a intégré ce processus associé. Il reçoit un exemple de texte ou d'image comme indication, en une fois de plus vers la propagation, en revanche, il reçoit toutes les correspondances entre les masques et les exemples.**可提示概念分割（Promptable Concept Segmentation，PCS）**◊结合 2026 年 3 月的对象多路复用(Object Multiplex)更新(SAM 3.1), il peut être très efficace dans le suivi vidéo de plusieurs exemples du même concept。

Ce cours discute de ce changement de structure. Il s'agit d'un changement de structure.

## 核心概念 (Le concept)

### Les trois générations)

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

### 可提示概念分割(Segmentation de concepts promptables)

概念提示是简短名词短语`"yellow school bus"`- Je suis là.`"striped red umbrella"`- Je suis là.`"hand holding a mug"`) ou exemple d'image. Le modèle pour chaque exemple correspondant à un concept dans l'image retourne à la couverture, et distribue le seul exemple identifié pour chaque correspondance.

Il est différent de la vidéo classique SAM.

1. Il n'est pas nécessaire de fournir des conseils par exemple: un texte de conseils est à retourner sur tous les correspondants.
2. 开放词表(Open-vocabulary): concept可以是任何能用自然语言描述的事物──
3. Une fois de plus, plusieurs exemples, et non chaque indice, revient à un seul cache-cache.

### 关键架构组件(Pieces architecturales clés)

- **共享骨干网络（Shared Backbone）**Le système de transformation de la vision (Vision Transformer, ViT) traite les images, les tests et les traces de la mémoire.
- **存在性预测头（Presence Head）**: prévoir si le concept existe dans l'image, il y aura un résultat positif, réduire le faux positif du concept.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**: image et vidéo suivie à l'aide de prédictions indépendantes, éviter de se déranger.
- **记忆库（Memory Bank）**Le système de surveillance de la vidéo est le même que celui de SAM 2.

### Massel training (entraînement à l'échelle)

SAM 3 使用 **400 万个独特概念**                                                                                                                                                                                                                                                              **SA-CO 基准**Il contient 270.000 concepts uniques, dont la taille est 50 fois supérieure à la précédente.

### SAM 3.1 Objects Multiplex)

2026 année 3 mois更新**对象多路复用（Object Multiplex）** introduit un mécanisme de mémoire partagée, en combinant plusieurs exemples du même concept.  Dans le passé, le suivi de N 个例需要 N 个独立记忆库. 多路复用将其合并为一个共享记忆,并为各例使用独立查询. 

### SAM au sol dans 2026 est encore une scène de valeur ((où SAM au sol compte encore en 2026)

- Il faut changer d'un détecteur de mots ouverts spécifique, par exemple DINO-X ou Florence-2.
- SAM 3 许可构成障碍,其拥抱面 访问需要申请──
- Il faut un contrôle plus détaillé que SAM 3
- Les tests sont effectués à l'aide de l'équipement de test.

Le mode de production est toujours utile. Pour la plupart des travaux de production, le SAM 3 est un choix plus simple.

### YOLO-World vs SAM 3 par rapport à

- **YOLO-World**: seulement fournir des tests de qualité, pas de masque.
- **SAM 3**: complet divisé et suivi, plus lent, mais plus riche en sorties.

Produit: seulement besoin de rapidité de contrôle des flux d'eau (en utilisant YOLO-World; besoin de masquer ou de suivre des scènes en utilisant SAM 3。

### Efficience de SAM-MI

SAM-MI(20252026) pour les solutions SAM, les principales solutions sont:

- **稀疏点提示（Sparse Point Prompting）**Avec une petite quantité de points de sélection, la réduction de 96% du décodage.
- **浅层掩码聚合（Shallow Mask Aggregation）**:将粗略掩码预测合并为更清晰的掩码──
- **解耦掩码注入（Decoupled Mask Injection）**: à l'écran de déchiffrement fournir des caractéristiques de cache pré-computées, éviter de refaire fonctionnement

结果:在开放词表基准上,相比Grounded-SAM 提速约1.6倍──

### 三种模型的输出格式(Format de sortie pour les trois modèles)

Ils reviennent tous à la même structure générale, donc il n'est pas nécessaire de fonctionner selon le modèle de configuration.

```figure
cv3-open-vocab
```

## 动手构建(Cachez-le)

### 第 1 步: construire une idée (étape 1: Construction rapide)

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

SAM 3 Pour chaque fois que la propagation est préconisée, on reçoit un concept; pour la recherche, le cycle ou le traitement en masse de plusieurs concepts.

### 第 2 步:后处理辅助函数(Étapes 2: aides à la post-traitement)

La liste des résultats de test de SAM 3 est définie en conformité avec la section 4 du cours 16.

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

游程编码(Run-length Encoding,RLE) même face à une grande quantité de masques à haute résolution peut également réduire la charge de réponse.

### 第 3 步:统一开放词表分割接口(Étap 3: Une interface de segmentation unifiée ouverte-vocab)

Pour les autres, il est nécessaire de modifier le code de base.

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

 réellement `SAM3OpenVocabSeg`  子类会封装 `transformers.Sam3Model`et `Sam3Processor`Il y a une autre.

### 第 4 步:Couper le visage SAM 3 用法参考(Étapes 4:Couper le visage SAM 3 utilisation (référence))

Pour le modèle, utilisez`transformers`集成:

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

Une seule suggestion, une fois, répétez tous les correspondances.

### 第 5 步: Mesurer le SAM 2 basé 原本提供能力(Étapes 5: Mesurer ce que le SAM 2 basé vous a donné gratuitement)

Une fois de plus, le test de base de l'effet réellement reflété: dans la ligne de flux réel, va-t-il remplacer le SAM 2 par le SAM 3 ?

- 延迟:SAM 3 省去一次前向传播, car il n'est plus nécessaire d'un testeur indépendant, mais le modèle lui-même est plus lourd; le corps est généralement équilibré ou légèrement plus rapide.
- 准确率:SAM 3 pour les concepts rares ou de composition 红色条纹雨) nettement mieux; pour les concepts de simples et ordinaires 相近──
- 灵活性: SAM 2 允许替换检测器(DINO-X、Florence-2、DINO 1,5),SAM 3 则是整体式模型──

Conclusion: SAM 3 est une option préconisée de 2026 ⋅ si vous avez besoin d'un testateur de remplacement de l'appareil ou d'une autre disposition de licence, SAM 2 est toujours adapté.

## 实际应用(Utilisez-le)

Mode de déploiement de la production:

- **实时标注（Real-time Annotation）**:SAM 3 配合 CVAT 的标签即文本提示功能──标注人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**: utiliser SAM 3.1 Object Multiplex  pour effectuer un suivi multi-objectif, va voir le vidéo entrer un suivi fondé sur la mémoire
- **机器人（Robotics）**:SAM 3 utilise pour le contrôle des expressions ouvertes, par exemple, comme un programme de fonctionnement de base.
- **医学成像（Medical Imaging）**: dans le concept médical, la SAM 3 doit être appliquée à l'aide d'un câlin.

Ultralytics en Python est enveloppé dans SAM 3:

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同──

## 交付产物(Envoyez-le)

Le programme de formation

- `outputs/prompt-open-vocab-stack-picker.md`Selon la complexité et la permission des concepts, SAM 3 、 Grounded SAM 2 、YOLO-World ∼ SAM-MI ∼
- `outputs/skill-concept-prompt-designer.md`: la capacité de transformer l'expression utilisateur en un modèle adapté à la SAM 3 概念提示, comprenant la division, le désagrégation et le retour

## 练习(Les exercices)

1. **（简单）**Utilisez le concept de sélection automatique, pour effectuer SAM 3 sur 10 images, comparer avec SAM 2 + Grounding DINO 1.5 sur la même image, pour les concepts échoués.
2. **（中等）**Dans SAM 3 , le constructeur clique sur Insérer / Éliminer.
3. **（困难）**Dans le même ensemble de tests avec zéro échantillon, SAM 3 comparer, mesurer l'intersection sur l'Union, IoU)

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
