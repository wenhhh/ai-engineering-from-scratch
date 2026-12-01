# 视觉语言模型:ViT-MLP-LLM 模式(Modèles de langage de vision  Le modèle ViT-MLP-LLM)

> Le projetor va le projeter dans le grand langage du modèle large, le modèle linguistique de l'équipe de développement de l'équipe de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de l'équipe de développement de développement de développement de l'équipe de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de l'équipe de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement (de développement (de) (de) (d) (d) (d) (d) (d) (d) (d

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

-  description de l'architecture ViT-MLP-LLM, expliquer les trois composants de leur rôle
- Comparison des performances de Qwen3-VL、InternVL3.5、LLaVA-Next avec GLM-4.6V
- Expliquer DeepStack: Pourquoi les caractéristiques de ViT à plusieurs niveaux peuvent-elles être améliorées par rapport à la dernière couche ?
- Utilisation de l'erreur de modèle (CMER) pour mesurer la production de VLM

## 问题(Le problème)

CLIP (étape 4) 18 课) pour les images et le texte fournit un espace de mise en commun, suffisant pour soutenir zéro échantillon de catégories et de recherches. Mais il ne peut répondre à  图中的  车红车, car CLIP ne génère pas de texte, mais calcule uniquement la similitude.

Le modèle de langage visuel (Vision-Language Models, VLM) comme Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V, va accéder au modèle de langage complet du CLIP. Le modèle de l'image et du problème est en cours de production.

Trois composants: ViT, projecteur, LLM) constituent un modèle standard. Les différences entre les différents modèles sont les données de formation et les plans de mise en œuvre choisis.

## 核心概念 (Le concept)

### L'architecture ViT-MLP-LLM est la plus importante de toutes les structures de l'architecture ViT-MLP-LLM.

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

1. **视觉编码器（Vision Encoder）**: préentraînement ViT, par exemple CLIP-L/14、SigLIP、DINOv3 ou micro调变体, générer des images
2. **投影器（Projector）**Les modules de petite taille, généralement de 2 à 4 niveaux MLP ou Q-former, seront visuels et seront projetés dans la dimension de l'intégration de l'LLM. La plupart des micro-modèles se produisent ici.
3. **大语言模型（LLM）**Il est également possible de lire les textes suivants:

Les trois composants sont généralement entraînés. En fait, les projecteurs entraînés conservent généralement un éditeur visuel et la plupart du temps un LLM, en utilisant moins cher les informations fournies par des milliards de paramètres.

### La série est en train de se dérouler.

Pour les images de la série, il est possible de créer un lien entre les images de la série et les images de la série.

### 三个训练阶段(trois étapes de formation)

现代 VLM 分阶段训练:

1. **对齐（Alignment）**Le programme de la ViT et de la LLM, qui se base uniquement sur des images et des descriptions, permet à l'apprentissage de projeter l'espace visuel dans l'espace linguistique.
2. **预训练（Pre-training）**Les données de l'équipe de formation de la formation de base de la formation de formation de base de la formation de formation de base de la formation de formation de base de la formation de base de la formation de base de la formation de base de la formation de base de la formation de base de formation de base de la formation de base de formation de base de la formation de base de formation de la formation de base de formation de la formation de base de la formation de base de formation de la formation de base de formation de la formation de base de formation de la formation de base de formation de la formation de base de formation de la formation de base de formation de base de formation de la formation de base de formation de base de formation de la formation de base de formation de formation de base de formation de formation de base de formation de formation de formation de base de formation de formation de formation de base de formation de formation de formation de base de formation de formation de formation de formation.
3. **指令微调（Instruction Tuning）**Le modèle de langage visuel et perceptif sera transformé en assistant disponible.

La première phase de l'adaptation est la mise en œuvre de la "réforme des données" (réforme de la "réforme des données") et la "réforme des données" (réforme de la "réforme des données").

### 模型家族比较:2026 年初(Compariation de la famille de modèle (début 2026))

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

### 视觉智能体 (Agent visuel)

Qwen3-VL-235B atteint la première place mondiale dans le monde des systèmes d'exploitation OSWorld.**视觉智能体（Visual Agents）** Le modèle observe la coupe de vue  la compréhension de l'interface et la sortie de clics  l'entrée  le roulement et autres mouvements  Après avoir combiné les outils, il peut se fermer pour effectuer les tâches de la table habituelle  C'est la façon de fonctionner de la plupart des PC  présentations en 2026 

### 智能体能力与 RoPE 变体(Capacités agencées + variantes de RoPE)

VLM 需要知道视频位于**哪个时间点**◊ Qwen3-VL de temps à rotation position emplacements**基于文本的时间对齐（Text-based Time Alignment）**, est un temps clair 文文词元与视频交错排列──模型看`<timestamp 00:32>`Je peux vous dire comment faire.

### 对齐问题 (le problème de l'alignement)

Une concentration de données de clignotement, 12% des images contiennent des descriptions qui ne sont pas entièrement basées sur des images.

Skywork.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**Pour suivre ce problème:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

Le CMER plus élevé indique que le modèle est confiant dans la présentation d'images incapables de soutenir le contenu. Dans sa mise en œuvre, le contrôle du CMER ne le considère pas comme un indicateur de performance clé de production, le KPI, ce qui réduit le taux de détection d'environ 35%.

### Utilisation de l'écriture de la langue française

La quantité totale de l'adaptation à faible poids, QLoRA, peut être réalisée sur un seul plan A100 / H100. Le coût est de 5 000 000 000 échantillons, 100 000 000 000 dollars de frais de calcul, 2100 10 heures de formation.

### 空间推理仍然薄弱(Le raisonnement spatial est encore faible)

Le VLM en général est moins performant que l'homme. Les tâches spatiales pures ont une alternative à celles du VLM: un point clé spécial ou un estimateur de la position, un modèle de profondeur ou un modèle de test effectué après le traitement de la géométrie des cadres frontaliers.

```figure
v4-vlm-projector
```

## 动手构建(Cachez-le)

### 第 1 步: projetor

C'est la partie la plus courante de l'entraînement: utilisation de 24 niveaux de MLP en utilisant unité de ligne de haute erreur (GELU).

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

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`LLM va chaque sortie de marche être comme un ordinaire

### 第 2 步:端到端组装 ViT-MLP-LLM(Étapes 2: Assembler ViT-MLP-LLM de bout en bout)

Le tableau ci-dessous est le plus simple de la VLM.`transformers`, ici démontrer conception de la structure.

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

文本中  dans le texte`<image>`占位词元会被真实图像嵌入替换, ce qui est le même que LLaVA、Qwen-VL 和 InternVL

### 第 3 步: calcul CMER(Étapes 3: calcul CMER)

Une sorte de petite quantité de transport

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

Le CMER est utilisé comme indicateur de production de KPI, par point de pointe, par type de suggestion et par clientèle.

### 第 4 步:可运行的玩具 VLM 分类器(Étapes 4: Classifiateur VLM jouets (exécutable))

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

En plus des caractéristiques et des catégories synthétiques, moins de 200 étapes sont adaptées, suffisamment pour montrer le modèle de projecteur efficace.

## 实际应用(Utilisez-le)

Les trois modes d'utilisation du VLM par les équipes de production de 2026:

- **托管 API（Hosted API）**Il n'y a pas besoin d'infrastructure, mais il existe un risque de fournisseur.
- **开源自托管（Open-source Self-host）**Par le passé`transformers`et `vllm`部署 Qwen3-VL ou InternVL3.5── contrôle complet, mais la période initiale est plus élevée──
- **领域微调（Domain Fine-tuning）**:chargement Qwen2.5-VL-7B ou LLaVA-1.6-7B, en utilisant LoRA sur des échantillons personnalisés de 5 000 à 50 000`vllm`Ou `TGI`提供服务。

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

`apply_chat_template`Il est caché .`<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(Envoyez-le)

Le programme de formation

- `outputs/prompt-vlm-selector.md`Selon le taux de précision, la durée et le budget, choisissez Qwen3-VL, InternVL3.5, LLaVA-Next ou API.
- `outputs/skill-cmer-monitor.md`: générer le code de surveillance de VLM 端点, contenant le taux d'erreur de modèle ∞

## 练习(Les exercices)

1. **（简单）**Dans le VLM libre, trois suggestions sont fournies à cinq images:
2. **（中等）**Utilisation de l'objectif de l'image: 500 张带描述的图像,以 LoRA(排为 16)
3. **（困难）**Le système de calcul de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
