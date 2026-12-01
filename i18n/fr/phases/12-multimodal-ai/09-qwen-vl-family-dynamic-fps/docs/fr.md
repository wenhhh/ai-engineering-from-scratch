# Qwen-VL Familianità动态率视频(Qwen-VL Famille et vidéo dynamique-FPS)

> Qwen-VL Famille comprend Qwen-VL(2023)、Qwen2-VL(2024)、Qwen2.5-VL(2025)、Qwen3-VL(2025), est le modèle de langage visuel ouvert le plus influent de 2026 ⋅ chaque génération a fait un choix architectural décisif, les autres membres de l'écosystème ouvert ont suivi en 12 mois: à travers M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-RoPE ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-Rown ⋅ M-W ⋅ M-W ⋅ M-W ⋅ M-W                                               

**Type:** Learn
**Languages:** Python, TypeScript（标准库，M-RoPE 编码器 + 动态 FPS 采样器）
**Prerequisites:** 阶段 12 · 06（分块打包，Patch-n'-pack）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 計算 M-RoPE's three axes rotation (((temps、altitude、largeur), expliquer pourquoi trois éléments manquent
- Pour le moment, le taux de dépistage des événements est de 0,5% en moyenne.
- 按顺序说出Qwen-VL's four generations upgrades et leurs propres capacités.
- 接入 Qwen2.5 VL 式 JSON 智能体输出格式, du VLM 回答中解析结构化工具调用──

## 问题(Le problème)

Qwen-VL 于 2023 年 8 月发布,直接回应 LLaVA-1.5 和 BLIP-2──Qwen 团队针对三个缺口:分辨率、视频、结构化输出──

La résolution:LLaVA-1.5  fonctionne en 336x336, adapté à la photo, mais ne peut pas être résolu en chinois.

视频:Video-LLaMA 堆叠逐编码器, re-envoi dans LLM── il est adapté à un court métrage, mais ne convient pas à l'axe de temps en soi.

 Structured output:LLaVA 输出自由文本, tandis que les êtres intelligents ont besoin de JSON。Qwen-VL en utilisant une formation de format de sortie JSON explicite, y compris en tant que bordure du texte.

Qwen-VL Cada generación se développe dans l'une de ces trois directions.

## 概念(Le concept)

### Qwen-VL(2023 年 8 月)

Première génération utilise OpenCLIP ViT-bigG/14 编码器(2.5B 参数) 兼容 LLama's Q-Former(1 步、256 查询)

- 448x448 résolution, alors ouvert VLM le plus avancé niveau.
- Selon le lien: usage avec manifestation坐标词元输出图文对训练──猫位于 <box>(112, 204), (280, 344)</box>──
- Depuis le début, on a commencé à utiliser le chinois + l'anglais pour la formation multilingue.

Le premier est le premier, le deuxième, le deuxième, le troisième et le troisième.

### Qwen2-VL(2024 年 9 月):M-RoPE 与原生分辨率(Qwen2-VL (septembre 2024)  M-RoPE et résolution native)

Qwen2-VL Uż原生动态分辨率 ViT 编码器取代固定分辨率 + Q-Former 系统── Principales variations:

- Origins de l'image: H, W, H, W, H, W, H, W, H, W, H, H, W, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H
- M-RoPE (M-RoPE) ⋅ chaque mot porte trois dimensions (t, h, w), et non un dimension ⋅ image t=0, vidéo t = frame_index── RoPE ⋅ selon la fréquence de rotation de chaque axe / key向量, sans besoin de position emplacé ⋅
- MLP 投影器── de côté Q-Former, pour le combiner avec les images de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image.
- 动态 FPS 视频──默认按1-2 FPS 采样,但模型接受任意数──

结果:Qwen2-VL-7B dans plusieurs modèles de base atteint le GPT-4o 水平, et a surpassé le DocVQA 94.5 contre 88.4)

### Qwen2.5-VL(2025 年 2 月):动态 FPS + 绝对时间(Qwen2.5-VL (février 2025)  FPS dynamique + temps absolu)

Le changement majeur dans le monde de la télévision est que la télévision a besoin de plus de temps.

- Le temps absolu dans les ID de position (s) ne nécessite pas d'indexation (s)  0、1、2......), l'axe de temps de M-RoPE est directement en relation avec le temps réel, donc l'intervalle entre les deux ID est en relation avec le nombre de secondes qui les séparent.
- 动态 FPS──缓慢画面使用 1 FPS,动作使用 4+ FPS──由用户或训练者选择,M-RoPE 随之适配──
- ViT 窗口注意力(Windows attention)。空间注意力限制在窗内(块内局部), afin d'améliorer la capacité de débit;
- 显式 JSON 输出格式──使用工具调用数据训练:{\"outil\": \"clique\", \"coords\": [380, 220]}──开箱即可用于智能体──
- MRoPE-v2 缩放──位置 avec la plus grande taille d'entrée réduite, de sorte que 10 minutes de vidéo ne dépasse pas la fréquence de la gamme──

基准方面:Qwen2.5-VL-72B dans la plupart des vidéos 基准上超过GPT-4o, dans le dossier atteint Gemini 2.0 水平,并创下开放模型 GUI根据关联最佳水平(ScreenSpot 准确率 84%,GPT-4o为 38%)

### Qwen3-VL(2025 年 11 月)

Qwen3-VL est une augmentation de la mise à niveau basée sur l'intégration et non sur la reconstruction: plus grand réseau de formation LLM (Qwen3-72B)  plus grand train de données  meilleur OCR, ainsi que la plus forte théorie de Qwen3 mode de pensée  apportée.

La conclusion du schéma est que, d'ici 2025, la structure de Qwen-VL est stable.

### M-RoPE 的数学形式(M-RoPE mathématiquement)

经典 RoPE 使用成对坐标, selon la position `m`旋转维度为 `d`          `q`- Le numéro de la liste:

```math
\begin{aligned}
q_{\text{rot}}[2i] &= q[2i] \cos(m \theta_i) - q[2i+1] \sin(m \theta_i) \\
q_{\text{rot}}[2i+1] &= q[2i] \sin(m \theta_i) + q[2i+1] \cos(m \theta_i) \\
\theta_i &= 10000^{-2i/d}
\end{aligned}
```

M-RoPE va cacher la dimension divisée en trois sections.`d = 96`, temps, hauteur, largeur de chaque section, 32 dimensions, chacun de ces blocs d'image, trois sections séparément appliquées.`R_t(5)`- Je suis là.`R_h(10)`- Je suis là.`R_w(20)`Le tour.

文本词元使用 `t = text_index, h = 0, w = 0`(ou quelque sorte de résolution) garder la capacité de l'utiliser`t = frame_time, h = row, w = col`;单张图像使用 `t = 0`Il y a une autre.

Le code de position est le même sans avoir à décomposer le code ou un tableau de position différent, en ce qui concerne le traitement du texte, des images et des vidéos.

### 动态 FPS 采样逻辑(Logique de prélèvement d'échantillons dynamique-FPS)

给定时长为 `T`秒的视频, ainsi que les objectifs`B`- Le numéro de la liste:

1. 计算可承担的最大FPS:`fps_max = B / (T * tokens_per_frame)`Il y a une autre.
2. De `{1, 2, 4, 8}`选择满足 `fps <= fps_max`Le but de la FPS:
3. Si le mouvement est plus large, choisissez un FPS plus élevé, le mouvement moins élevé choisissez une valeur plus faible.
4. Pour déterminer le FPS 均采样, selon le temps de chaque seconde  définir son M-RoPE 时间 ID──

Qwen2.5-VL dans l'entraînement dans le secret de l'apprentissage de cette logique;`fps`Paramètres contrôlés: 60 secondes de mouvement, 4 FPS, par jour 81 mots = 19440 mots, 32k 上下文可以容纳──

### 结构化智能体输出(Expôt d'agent structuré)

Qwen2.5 VL'entraînement du corps intelligent spécifique à l'utilisation des outils structurés:

```
{
  "tool": "mouse_click",
  "coords": [1024, 512],
  "button": "left",
  "modifier": null
}
```

解析是确定性的: pour le modèle de sortie d'exécution JSON.parse。 par rapport, le texte libre点击 (1024, 512) nécessite une expression normale et un traitement discriminatoire。 ce changement fait que le débit de ScreenSpot de Qwen2.5 VL passe de 55% à 84%。

```figure
mm-mrope-axes
```

## 实际应用(Utilisez-le)

`code/main.py`实现:

- Pour le mélange de texte, de blocs d'images et de vidéos, la séquence de coupe est calculée en M-RoPE.
- 动态 FPS 采样器:给定 (durée, budget, niveau de mouvement), sélectionner FPS 并输出时间──
- 玩具 Qwen2.5-VL JSON 输出解析器,处理带坐标字段的工具调用答应──

运行它,再把 5 分钟视频的固定FPS 换成动态FPS,体会差异──

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-qwen-vl-pipeline-designer.md` Donner des tâches de surveillance, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle, de contrôle et de contrôle, de contrôle, de contrôle, de contrôle, de contrôle et de contrôle, et de contrôle, et de contrôle de contrôle, de contrôle, et de contrôle de contrôle de contrôle, et de contrôle de contrôle de contrôle de contrôle, et de contrôle de contrôle de contrôle de contrôle.

## 练习(Les exercices)

1. Pour calculer la position (t=3, h=5, w=7) de l'image, utilisez le chiffre de 48(par section 16, la base de la théra pour 10000) calculer le M-RoPE 旋转── donner pour chaque section le premier angle de rotation du siège──

2. 10 minutes de sécurité de la caméra vidéo à 1 FPS

3. Pour 30 secondes de jeu de cartes  30 secondes de présentation  30 secondes UI  intelligent corps vidéo sélection FPS。 selon le mode FPS 逻辑分别说明理由。

4. Qwen2.5VL  complètement éliminé Q-Former── Pourquoi simple MLP en 2025 valide, et en 2023 pas?

5. Pour le calcul de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| M-RoPE | “多模态 RoPE” | 三维旋转位置嵌入，在隐藏维度中划分时间、高度、宽度区段 |
| 动态 FPS（Dynamic FPS） | “智能采样” | 根据运动、时长和词元预算逐视频选择帧采样率 |
| 绝对时间编码（Absolute time encoding） | “时间对齐的 M-RoPE” | 根据每帧的时间戳设置时间位置 ID，让模型看到实际秒数而非帧索引，且不增加额外词元 |
| 窗口注意力（Window attention） | “局部注意力” | 将空间自注意力限制在小窗口以提速，定期加入全局注意力 |
| 结构化智能体输出（Structured agent output） | “JSON 模式” | 通过训练数据监督，让 VLM 输出包含坐标和工具名的可解析 JSON |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 逐请求控制参数，限制总像素数，从而限制词元数 |
| 依据关联（Grounding） | “指出它” | 将边界框坐标作为文本词元输出，从 Qwen-VL v1 起使用 |

## 延伸阅读(Profondir la lecture)

- [Bai 等人：Qwen-VL（arXiv:2308.12966）](https://arxiv.org/abs/2308.12966)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Qwen 团队：Qwen3-VL（arXiv:2511.21631）](https://arxiv.org/abs/2511.21631)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
