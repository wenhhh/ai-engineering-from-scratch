# SAM 3 e Open-Vocational Segmentation)

> Para o modelo fornecer sugestões e imagens de texto, é possível obter a cobertura de cada objeto correspondente.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 区分 SAM(仅支持视觉提示) 、Grounded SAM / SAM 2(检测器 + SAM) bem como SAM 3(通过可提示概念分割原生支持文本提示)
-  Explicar SAM 3  Arquitetura: rede de base de dados compartilhada  Imagem de detector  Record baseado  Vídeo de seguimento  Presença de previsão de cabeça, bem como detector e seguidor  Design
- Uso de cara abraçada .`transformers`de SAM 3 集成,完成文本提示检测、分割和视频跟踪
- De acordo com a complexidade do conceito e o objetivo de implantação, entre SAM 3 ̊ SAM 2 ̊ YOLO-World e SAM-MI ̊

## 问题(O problema)

SAM de 2023 仅支持视觉提示:点击一个点或画一个框,它就回掩码. Para encontrar todos os 子在照片中, é necessário primeiro usar um detector.

SAM 3(Meta,2025 年 11 月,ICLR 2026) 合并了这个级联过程──它收收 short名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是它收收收短名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是它收收收短名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是它收收收短名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是它收收收收短名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识.**可提示概念分割（Promptable Concept Segmentation，PCS）**◊结合 2026 年 3 月的对象多路复用(Object Multiplex)更新(SAM 3.1), é capaz de ter um alto desempenho em acompanhamento de vídeos em vários exemplos do mesmo conceito──

Esta aula discute a mudança que a estrutura traz.

## 核心概念 (O conceito)

### 三代模型 ((As três gerações)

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

### 可提示概念分割(Segmentação de conceitos prontável)

概念提示是简短名词短语(`"yellow school bus"`- Não.`"striped red umbrella"`- Não.`"hand holding a mug"`) ou exemplo de imagem. O modelo divide o conceito de um exemplo de cada imagem em conformidade, e distribui o único exemplo de identificação para cada correspondência.

Tem três pontos diferentes do SAM:

1. Não é necessário fornecer um exemplo de sugestão: um texto de sugestão é possível retornar todos os pontos de correspondência.
2. 开放词表(Open-vocabulary): conceito pode ser qualquer coisa que possa ser descrita em linguagem natural。
3. Uma vez retornar vários exemplos, e não cada dica retornar apenas um esconderijo.

### 关键架构组件(Pesagens-chave de arquitetura)

- **共享骨干网络（Shared Backbone）**O sistema de controle de imagens, de controle de cabeça e de memória é um sistema de controle de imagens.
- **存在性预测头（Presence Head）**A previsão de que o conceito existe na imagem, será que não há nenhuma solução, reduzindo a falsidade do conceito quando falta.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**: Imagem de nível de teste e vídeo de nível de seguimento usando pré-pregência independente, evitar interferir um com o outro.
- **记忆库（Memory Bank）**A tecnologia de informação é utilizada para a comunicação de dados e para a comunicação de dados.

### Masselhauto (formação em escala)

SAM 3 使用 **400 万个独特概念**                                                                                                                                                                                                                                                              **SA-CO 基准**Conter 270.000 conceitos únicos, a escala é 50 vezes maior do que a de base anterior.

### SAM 3.1 对象多路复用(SAM 3.1 Objeto Multiplex)

2026 ano 3月更新的**对象多路复用（Object Multiplex）** Introdução de mecanismos de memória compartilhada, ao mesmo tempo em que acompanhamos vários exemplos do mesmo conceito.  Antes, acompanhamos N 个例需要 N 个独立记忆库. 多路复用将其合并为一个共享记忆,并为各例使用独立查询.  Resultados são, sob pressuposto de não-sacrificio de precisión, significativamente acelerar a múltipla meta de acompanhamento.

### SAM em terra em 2026 ainda tem valor de cenário ((onde SAM em terra ainda importa em 2026)

- 需要换入特定开放词表检测器,例如 DINO-X ou Florence-2──
- SAM 3 许可构成障碍,其 Hugging Face 访问需要申请──
- 需要比SAM 3提供的更详细检测值控制──
- • Ação de investigação ou experimentação de absorção de componentes de testes.

O módulo de fluxo de água ainda é útil. Para a maioria dos trabalhos de produção, o SAM 3 é uma escolha mais simples.

### YOLO-World vs SAM 3 em relação a

- **YOLO-World**O programa de avaliação de dados é um dos principais programas de avaliação de dados da empresa.
- **SAM 3**A velocidade é mais lenta, mas a produção é mais rica.

Produção: apenas precisa de rápida inspecção do fluxo de água (RED) usando o YOLO-World; precisa de ocultação ou rastreamento de cenários usando o SAM 3。

### SAM-MI 的效率(SAM-MI eficiência)

SAM-MI(20252026) em relação a SAM, os principais pensamentos incluem:

- **稀疏点提示（Sparse Point Prompting）**Com pouca atenção, o uso de um descifrador reduz 96%
- **浅层掩码聚合（Shallow Mask Aggregation）**O que é que se passa com o "Brasil"?
- **解耦掩码注入（Decoupled Mask Injection）**Para o descifrador fornecer características de ocultação de cálculo prévio, evitar re-aparecimento.

Resultado: em termos de base de dados, em comparação com o Grounded-SAM 提速约1.6倍──

### 三种模型的输出格式 (formato de saída para os três modelos)

Todos eles retornam à mesma estrutura geral, portanto, não é necessário que o fluxo de água seja baseado no modelo que funciona.

```figure
cv3-open-vocab
```

## 动手构建(Construir)

### 第 1 步:构造提示(Passo 1: Construção rápida)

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

SAM 3 Cada vez que se propaga, recebe um conceito; para vários conceitos de consulta, ciclo ou tratamento em massa.

### 第 2 步:后处理辅助函数(Passo 2: auxiliares pós-processamento)

Transformar a saída original do SAM 3 em lista de resultados de teste clara, conforme a clause 4 do capítulo 16 do curso.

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

游程编码(Run-length Encoding,RLE) mesmo em face de um grande número de alta resolução de mascaradas também pode reduzir a carga de resposta.

### 第 3 步:统一开放词表分割接口(Passo 3: Uma interface de segmentação de vocabulário aberto unificada)

Para qualquer outro lado, você pode ver o código de código em baixo sem necessidade de alterar.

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

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `SAM3OpenVocabSeg`- Não .`transformers.Sam3Model`和 `Sam3Processor`- Não.

### 第 4 步:Aguardando o rosto SAM 3 用法参考(Passo 4:Aguardando o rosto SAM 3 uso (referência))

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

Uma dica, uma vez, de volta a todos os acertos.

### 第 5 步:衡量Grounded SAM 2 原本提供能力(Passo 5: Medir o que o SAM 2Grounded lhe deu de graça)

Fazer uma vez o teste de base de resultados que realmente refletem: em real fluxo de água, o que acontecerá com o SAM 2 substituído por SAM 3?

- 延迟:SAM 3 省去一次前向传播, pois não é necessário mais um testeiro independente, mas o modelo em si é mais pesado; o corpo geral geralmente tem um ritmo plano ou um pouco de velocidade.
- 准确率:SAM 3 para raro ou 组合概念 (红色条纹雨) claramente melhor; para consuvio单词概念则相近──
- 灵活性:Grounded SAM 2 允许替换检测器(DINO-X、Florence-2、Grounding DINO 1.5),SAM 3 则是整体式模型──

结论:SAM 3 é uma escolha em comum de 2026 开放词表分割的默认选择――如果需要灵活替换检测器或不同许可条款,Grounded SAM 2 仍然适合方案――

## 实际应用(Use It)

O modelo de produção:

- **实时标注（Real-time Annotation）**:SAM 3 配合 CVAT的标签即文本提示功能──标注人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**: usar SAM 3.1 Object Multiplex  realizar seguimento multi-objectivo,将视频输入基于记忆的跟踪器──
- **机器人（Robotics）**A SAM 3 é utilizada para o controle de palavras abertas, por exemplo, como um programa de operações básicas.
- **医学成像（Medical Imaging）**No conceito médico, a SAM 3 é uma forma de se abraçar.

Ultralítica em seu Python 包中封装 SAM 3:

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同──

## 交付产物(Enviá-lo)

本课产出:

- `outputs/prompt-open-vocab-stack-picker.md`De acordo com o teor de diferença, a diferença entre o SAM 3 e o SAM-MI é:
- `outputs/skill-concept-prompt-designer.md`A definição de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo

## 练习(Exercícios)

1. **（简单）**Usando o conceito de auto-seleção, em 10 张图像运行 SAM 3――与同图像上的 SAM 2 + Grounding DINO 1.5 比较,报告各模型漏掉的概念――
2. **（中等）**Em SAM 3 上构建点击纳入 /点击排除 User interface:文本提示返回候选例,用户点击选择哪些计为正例──将最终概念集合输出为 JSON──
3. **（困难）**Em conjunto de conceitos de auto-definição, a SAM 3 é de 5 tipos de componentes eletrônicos, por exemplo, 20 张标注图像.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
