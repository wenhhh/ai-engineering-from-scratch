# 文档与图示理解(Compréhension du document et du diagramme)

> Le modèle de l'image est un modèle de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image.

**Type:** Build
**Languages:** Python（标准库，布局感知文档解析器骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 5（自然语言处理）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- 解释文档 Les trois étapes de l'IA: OCR 流水线、免 OCR、VLM 原生──
- 描述 LayoutLMv3 的三种输入流:文本、布局(边界框)、图像块,以及统一掩码──
- Pour les autres, il est nécessaire de prendre en compte les données de l'équipe de formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation.
- Pour une nouvelle tâche, sélectionnez le modèle de document.

## 问题(Le problème)

 Comprendre ce PDF est plus difficile que de le voir.

- 文本内容(90% des signaux)
- Le plan est de faire des efforts pour améliorer la qualité de la vie.
- Pour les autres, il est nécessaire de prendre des mesures pour les aider à atteindre leur objectif.
- 图片与图片──
- Je suis en train de faire une série.
- 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排文 字体

Le système de vote doit savoir  Total: $1,245 provenant du coin droit, et non du coin inférieur.

## 概念(Le concept)

### 时代 1:OCR 流水线,2021 年前(Era 1  OCR pipeline (avant 2021))

经典技术:

1. PDF → Chaque page d'une image
2. Les références à l'article 1er de la directive sont les mêmes que celles de la directive.
3. Le tableau de bord est le tableau de bord.
4. Tableau de bord
5. 领域规则 + 正则表达式提取字段──

适用于清晰印刷文本――遇到手写、倾斜扫描、复杂表格和非英语文字就容易失效―― Chaque type de défaillance nécessite une méthode de traitement particulière.

### Les États membres ont adopté la directive de l'Union européenne sur les droits de douane.

TroCR (Li et d'autres, arXiv:2109.10282) est utilisé pour former des transformateurs de codeur-décodeur en synthèse avec des images de texte réel, en remplacement de Tesseract 经典的卷积神经网络与连接时序分类(CNN-CTC) structure。

### 时代 2: libre de la RCO, 2022-2023 年(Ére 2  libre de la RCO (2022-2023))

Première série de modèles OCR proposés: complètement sauter le test, directement projeter l'image image à la sortie structurée.

Je suis en train de faire une petite fête.
- 编码器-解码器变换器,编码器为Swin-B──
- Écrire un extrait de JSON, extrait de Markdown, ou encore extraire n'importe quel mode de tâche.
- Il n'y a pas de RCA, pas d'analyse, pas de test.

Le président de la République a déclaré que la Commission avait déjà adopté une décision concernant la mise en œuvre de la politique de sécurité.
- 专门在科学论文上训练──
- 输出 LaTeX / Marquage à la fin
- - Je suis en train de faire une photo.
- Chaque arXiv est un modèle utilisé.

Ce sont des modèles spécialisés, pas des modèles généraux.

### Le plan LMv3 (en 2022)

C'est un autre chemin. L'élaboration de la Lv3 est en train de se faire.

- Trois types de flux d'entrée: OCR 文本词元、逐词元二维边界框、图像块──
- Pour les trois modèles unifiés de formation utilisant le masque, l'objectif est de couvrir le texte, de couvrir les blocs d'images, de couvrir le tableau.
- Les résultats de la recherche ont été obtenus en tant que résultats de recherche.

LayoutLMv3 est basé sur la compréhension des documents OCR 峰──擅长表单和发票──需要上游OCR──在标准化文档基准上获得VLM 出现前最佳准确率──

### Documents relatifs à la mise en œuvre de la loi

DocLLM(Wang 等人,arXiv:2401.00908, daté du 31 décembre 2023, donc nommé avec le 1er janvier 2024) est le générateur de LayoutLM.

### 时代 3:VLM 原生,2024 年起(Era 3  VLM-native (2024+))

En 2024, VLM est assez bon pour remplacer complètement le flux d'eau.

- LLaVA-NeXT 336 分块任意分辨率 (en anglais seulement)
- Qwen2.5-VL 动态分辨率原生处理 2048+ 像素。
- Claude Opus 4.7 支持 2576px 文档。
- PaliGemma 2(2024 年 12 月) est une formation spécialisée en matière de documentation et de rédaction manuelle.

Le VLM Origins et la ligne de débit OCR se sont rapidement réduits.

- 场景文字(手写 + 印刷,混合文字系统)
- 带合并单元格的复杂表格──
- 嵌入文中数学公式──
- 带文本标注的图片──

Les résultats de l'OCR sont encore les suivants:

- La charge de travail de nettoyage à grande échelle, le retard de chaque page est important.
- Résultats de la recherche sur les problèmes de sécurité et de sécurité
- 要求可审计 OCR 输出受监管环境──

### La frontière de Claude 4.7 / GPT-5

En 2576 像素原生输入下, avant avant VLM 文档理解准确率接近人类──2026年初基准数字:

- DocVQA:Claude 4.7 environ 95,1,PaliGemma 2 environ 88.4,Nougat environ 77,3,流水线 LayoutLMv3 environ 83。
- Le tableau QQ:Claude 4.7 environ 92,2 GPT-4V environ 78
- Le projet de loi de la Commission sur les droits de l'homme

La différence entre les modèles de source fermée est principalement la résolution de soi et la base du modèle de langue large (LLM) de taille ⋅7B  open model落后几分钟, mais est en train de se poursuivre ⋅

### Matematique et la production de la TeX)

Les travaux scientifiques nécessitent des formules précises LaTeX 输出──Nougat pour cela a été formé──en utilisant la LaTeX pour l'entraînement de VLM Qwen2.5VL-Math、Nougat 衍生模型) peut produire une utilisation LaTeX──en utilisant la VLM Note de formation LaTeX , générera des transcriptions lisibles mais non précises──

Pour les travaux scientifiques de 2026: d'abord Nougat  traitement PDF, puis VLM  traitement difficile pages。

### Handwriting (écriture à la main)

C'est toujours la tâche la plus difficile. Dans le domaine de l'impression et de la rédaction, le coût de la ligne de transport est encore supérieur à celui de la VLM.

### Récipitée de 2026

 Pour les nouveaux projets d'IA:

- Édition de la série Lv3 + Règles, coût-efficacité élevé
- 混合文档(科学 + 手写 + 表单):VLM 原生(PaliGemma 2 ou Qwen2.5-VL)
- 完整 arXiv 摄取:Nougat 处理数学,VLM 处理图片──
- 监管场景:OCR 流水线 + VLM 验证器 effectuer un échange de données nucléaires.

```figure
mm-doc-layout
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- 简化的布局感知分词器:给定(文本、边界框) 对,生成 LayoutLMv3 风格输入。
- Donut 风格任务模式生成器:表单的 JSON 模板──
- Comparer le budget de l'OCR 流水线、Donut、Nougat 和 VLM

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-document-ai-stack-picker.md` donner un certain nombre de documents  projets                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

## 练习(Les exercices)

1. 项目每天处理10M 张发票―― quelle technique peut minimiser le coût par page en cas de taux de précision non perte ?

2. Pourquoi la mise en page de LLMv3 est-elle meilleure sur la simple réponse que la simple CLIP VLM, mais plus faible sur le texte de scène ?

3. Nougat 生成 LaTeX── propose un VLM original de sortie en vraie sur la latéx supérieure à Nougat, ainsi qu'un Nougat 胜出的 cas──

4. 阅读 PaliGemma 2 论文(Google,2024)── Comparé à PaliGemma 1, quels sont les principaux éléments de formation qui ont été ajoutés pour améliorer le taux de précision des documents ?

5. 设计满足监管要求的混合方案:OCR 流水线为主,VLM为辅交叉核对.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OCR 流水线（OCR pipeline） | “Tesseract 风格” | 分阶段技术栈：检测 -> OCR -> 布局 -> 规则；确定性强，但脆弱 |
| 免 OCR（OCR-free） | “Donut 风格” | 跳过显式 OCR、直接从图像到输出的单个变换器模型 |
| 布局感知（Layout-aware） | “LayoutLM” | 输入包含逐词元边界框坐标；跨模态统一掩码 |
| VLM 原生（VLM-native） | “前沿 VLM” | 直接将高分辨率页面图像输入 Claude/GPT/Qwen VLM；无流水线 |
| DocVQA | “文档基准” | 文档视觉问答标准；被引用最多的分数 |
| 标记输出（Markup output） | “LaTeX / MD” | 用结构化输出格式替代自由文本，使下游自动化成为可能 |

## 延伸阅读(Profondir la lecture)

- [Li 等人：TrOCR（arXiv:2109.10282）](https://arxiv.org/abs/2109.10282)
- [Blecher 等人：Nougat（arXiv:2308.13418）](https://arxiv.org/abs/2308.13418)
- [Huang 等人：LayoutLMv3（arXiv:2204.08387）](https://arxiv.org/abs/2204.08387)
- [Kim 等人：Donut（arXiv:2111.15664）](https://arxiv.org/abs/2111.15664)
- [Wang 等人：DocLLM（arXiv:2401.00908）](https://arxiv.org/abs/2401.00908)
