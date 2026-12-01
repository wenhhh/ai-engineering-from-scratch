# 水印(marquage d'eau)  SynthID、Signature stable、C2PA

> Les trois technologies constituent le système de suivi de la source de contenu généré par l'IA en 2026: SynthID, Google DeepMind, lancé en août 2023 et étendu à l'image et à la vidéo, Gemini + Veo, en octobre 2024 par le biais du Responsible GenAI Toolkit, et le Gemini 3 Pro, lancé en novembre 2025, un détecteur multimédia de masse, afin de modifier la probabilité de la taille des images; l'image et la vidéo sont imprimées de manière imprimable; l'image et la vidéo sont capables de supporter la compression, la coupe, la coupe et la variation du taux de transmission. La signature stable, etc., ICCV 2023, ICXiv 230153.435) est utilisée par le détecteur d'information, mais le détecteur de données peut être utilisé pour détecter les données, mais chaque message contient un taux de coupe fixe de 10% des données de production de code de code de code de code de code de qualité, qui peut être retenu après la mise en page, et les données de transfert sont conservées par les CPAPAC, c2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2

**Type:** Build
**Languages:** Python, TypeScript (stdlib, token-watermark embed + detect)
**Prerequisites:** 阶段 10 · 04（采样（sampling））、阶段 01 · 09（信息论（information theory））
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Il est également possible de vérifier la qualité de l'eau et de la qualité de l'eau.
- Il faut savoir comment la signature stable, ainsi que son attaque de 2024 pour le démanteler.
- 陈述 C2PA's role, ainsi que pourquoi il est associé à l'eau imprimée.
- Il est également possible de décrire les limites de la structure de l'écriture et de la structure de la structure de l'écriture.

## 问题(Le problème)

20232024 année, profonde contrefaçon (deepfakes) avec l'IA produisant du contenu à grande échelle dans le monde politique et de consommation. L'eau imprimée est proposée comme source technique: dans la production de contenu de marquage, après réévaluation. Les preuves de 2025 indiquent que l'eau imprimée n'a pas de caractère irrégulier, mais qu'en coopérant avec les données de C2PA, des sources de traçabilité peuvent être fournies.

## 核心概念 (Le concept)

### 文本水印(Text Marquage d'eau,SynthID-text 风格)

Kirchenbauer et d'autres ont proposé en 2023 un mécanisme de production mis en place par Google comme suit:

1. Dans chaque étape de la rédaction, on peut répartir le texte en deux mots:
2. Pour les logites de la collection verte, plus δ, rend le modèle orienté vers la collection verte.
3. Le nombre de mots verts dans le texte de vie est plus élevé que prévu dans les cas où il se produit.

检测时,重新对每前进行哈希,统计生成文本中的绿色词元,并计算 z 分数(Z-Score) ――有水印文本的 z 分数 >0,人类文本则 ~0──

Sa nature comprend:
- Le lecteur est difficile à comprendre, car δ 足足小, la perte de qualité est très légère.
- 掌握词表划分函数即可检测──
- 无法抵抗改写:重写文本会破坏信号。

SynthID-text est lancé en 2024 par Google en octobre.

### Signature stable (image)

Le thème de la CICV 2023 de Fernandez et d'autres est de modifier le potentiel de diffusion des images, afin que chaque image générée soit intégrée dans les images potentielles.

La signature stable du mois de mai 2024 indique que le micro-déciateur peut conserver la qualité de l'image et en même temps délimiter l'empreinte hydrique.

### SynthID 统一检测器(2025 年 11 月)

Avec le lancement du détecteur multimédia Gemini 3 Pro, l'API de lecture de texte, images, sondage et vidéo synthétise les signaux de synthèse.

### C2PA

内容来源与真实性联盟 (Coalition for Content Provenance and Authenticity) a élaboré une déclaration de source de contenu, comprenant qui a créé, créé et vécu des changements, et utilisé la signature de la clé du créateur.

Il est complété par:
- Les données peuvent être extraites, mais les empreintes ne sont pas faciles à extraire.
- Le contenu des données est riche, peut contenir une chaîne de source complète; l'image de l'image est portée par un petit caractère.
- C2PA dépend de l'adoption de la plateforme;

Google dans la recherche, les annonces et les images sur cette image

### 局限(Limitations)

- **依赖特定模型（Model-Specific）。**SynthID pour activer le modèle synthID générant du contenu ajouter de l'eau imprimée.
- **改写（Paraphrase）。**文本水印不能在保持语义的改写后保留──
- **变换攻击（Transformation Attacks）。**Il a montré des attaques de maintenir le langage, capable de détruire le texte et de nombreuses images de l'image.
- **微调移除（Fine-Tune Removal）。**Selon la signature stable, les modifications peuvent être déplacées dans l'empreinte.

### 欧盟人工智能法案第 50 条

Le code de transparence a été publié en décembre 2025 et le deuxième a été publié en mars 2026.[欧盟委员会状态页面](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content)Le code de conduite est toujours un projet, le calendrier peut changer, il est nécessaire de prendre les mesures techniques ci-dessus à un niveau de surveillance.

### Dans la phase 18, où ça va ?

Article 2223 Classes de discussion Modèle de production, y compris les données privées et les signaux de source  Article 27 Classes de discussion Formation en gestion des données  Article 24 Classes de discussion Exigence de cadre de surveillance de ces mesures techniques 

```figure
an-watermark-greenlist
```

## 动手使用(Utilisez-le)

`code/main.py`Construire un jouet textbook waterprint──词元是整数 0..N-1;带水印的采样偏向哈希定义的绿色集合──检测机计算绿色词元的 z 分数── vous pouvez observer la situation de vérification sur le texte généré par 1000 mots, voir comment le texte est perturbé signal, et mesurer le taux d'erreur sur le texte humain──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-provenance-audit.md` la mise en œuvre de la mise en œuvre du mécanisme de contrôle des contenus de sources traçables, de la mise en œuvre du mécanisme de contrôle des signatures de la C2PA et de la couverture des différents modèles.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ rapport avec 1000 mots générés par l'écriture et les écrits écrits par l'homme, et déterminer le taux d'erreur de 95% 置信值以下──

2. 实现 un changement d'écriture attaque, remplacer 30% des mots par des mots, puis de nouveau mesurer z 分数──

3. 阅读 Kirchenbauer 等人 2023 论文第 6节中关于鲁棒性内容──为什么改写会使文本水印失效,而图像水印经受剪裁?

4. Design a adopter SynthID-text + C2PA 元データ的部署── décrit les chaînes de source vues par le consommateur,并分别指出每组件的一种失效模式──

5. Les résultats de la signature stable en 2024 indiquent que la micro-régie élimine les images d'empreintes digitales.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| SynthID | “Google 的水印” | 跨模态来源信号，覆盖文本、图像、音频和视频 |
| 词元水印（Token Watermark） | “Kirchenbauer 式” | 通过有偏采样嵌入的文本水印，可用绿色词元 z 分数检测 |
| Stable Signature | “图像水印” | 通过微调解码器嵌入的水印，发表于 ICCV 2023 |
| C2PA | “元数据标准” | 采用密码学签名、能够显露篡改的来源元数据 |
| 改写鲁棒性（Paraphrase Robustness） | “换种说法会不会破坏它” | 文本水印的一项性质，目前仍有限 |
| 微调移除（Fine-Tune Removal） | “对抗性去水印” | 通过微调解码器移除图像水印的攻击 |
| 跨模态检测器（Cross-Modal Detector） | “统一 SynthID” | 2025 年 11 月推出的跨模态统一 API |

## 延伸阅读(Profondir la lecture)

- [Kirchenbauer 等 —《大语言模型的水印》（ICML 2023，arXiv:2301.10226）](https://arxiv.org/abs/2301.10226) 词元水印机
- [Fernandez 等 — Stable Signature（ICCV 2023，arXiv:2303.15435）](https://arxiv.org/abs/2303.15435) 图像水印论文
- [《Stable Signature 并不稳定》（arXiv:2405.07145）](https://arxiv.org/abs/2405.07145) 移除 attaque
- [Google DeepMind — SynthID](https://deepmind.google/models/synthid/) 跨模态水印
- [C2PA 2.2 说明文档（2025）](https://c2pa.org/specifications/specifications/2.2/explainer/Explainer.html) 元数据标准
