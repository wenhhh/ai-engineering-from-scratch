# Modèles unifiés de démonstration et de diffusion discrète)

> Transfusion 混合连续与离散表示──Show-o(Xie 等人,2024年8月)走另一条路:文本词元采用因果下一词元预测,图像词元采用 MaskGIT 式掩码离散散散散散散散(Masked discrete diffusion)── les deux sont situés dans le même changeur, utilisant la même attention cache── résultat est dans un réseau de base、每模态一个分词器、一种损失形式(将下一词元扩展为掩码) 统一 VQA、文图、图像补充混合模态生成──本课和理 Show-o 设计, expliquer pourquoi le cache de diffusion Transmu 散散散可以并行、少步生成图像,并与融合、E3对照──

**Type:** Learn
**Languages:** Python, TypeScript（标准库，掩码离散扩散采样器）
**Prerequisites:** 阶段 12 · 13（Transfusion）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 解释掩码离散扩散:均遮蔽词元,再要求变换器恢复它们的调度──
- Depuis la vitesse et la qualité comparée et le tableau de résolution (Show-o、MaskGIT) et le tableau de résolution (Retour à lui-même)
- Pour le déploiement de la même tâche, il faut utiliser les mêmes points de contrôle pour effectuer les quatre tâches suivantes:
- 选择掩码调度 (余弦、线性、截断), en raison de son impact sur la qualité du modèle.

## 问题(Le problème)

Transfusion double perte de poids entraînement efficace, mais le processus est plus difficile à traiter: continuous diffusion perte de poids et dispersée NTP perte de poids est différente.

La réponse à la montre est de garder deux modes de dissociation comme le chameau, mais de générer des images avec des dissociations masquées, et non en ordre de génération.

## 概念(Le concept)

### La diffusion discrète masquée, masqueGIT)

Chang et d'autres personnes (en 2022) Original MaskGIT 技巧很简洁──从完全遮蔽的图像开始,每个词元都是特殊的`<MASK>`ID── par étape et par prédiction de tous les mots de couverture, conserver la confiance maximale du haut-K 预测, rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest rest restent à peu près 8-16 fois代后, tous les mots sont remplis── par étape et par étape le nombre de mots de couverture doit être réglé, le résultat est bon──

訓練简单: de [0, 1] 均采样遮蔽比例, appliqué à l'image VQ 词元上, entraînement de changement de changement de récupération est partie遮蔽──

### Show-o: un changement de machine,混合掩码

Show-o va mettre en place le MaskGIT  into enjeu de langue

- 文本词元:因果,标准 LLM 方式──
- 图像词元: dans la même région d'image, faites en sorte que les autres images soient vues pendant la prévision.
- 文本与图像之间:文本关注前置图像,图像关注前置文本──

訓練交替 effectuer:
1. 文本序列上的标准 NTP──
2. T2I 样本:文本 → 图像,遮蔽图像词元,采用掩码词元预测损失──
3. VQA 样本:图像 → 文本,遮蔽文本词元, en fait, c'est NTP。

La perte est`<MASK>`词元上的交叉,同时覆盖文本 NTP(只遮蔽最后一个词元) 和图像掩码扩散(随机子集被遮蔽)

### Il s'agit d'un échantillonnage parallèle.

Montrez-vous environ 16 étapes pour générer une image, plutôt que 1000 étapes pour reculer, ou 20 étapes pour se propager.

Comparer avec:
- Chameleon / Emu3: à l'origine, il faut des N_tokens, chaque image est généralement 1024-4096 fois.
- Transfusion: continuellement, environ 20 étapes, chaque étape une fois complet transformateur avant propagation.
- Show-o: masquer码离散扩散, environ 16 étapes, chaque étape une fois complet transformateur

Dans la même mesure, Show-o 快于Chameleon, le nombre de étapes approche de la transfusion, mais le coût par étape est plus faible.

### Comme dans un seul point de contrôle.

Show-o 推理支持四项任务,由提示词格式选择:

- 文本生成:标准自归文本输出──
- VQA: saisie d'images, saisie de texte.
- T2I:输入文本, traversée masquerode离散散散输出图像──
- 图像修补(Inpainting):输入部分词元被遮蔽的图像,填补缺失部分──

图像修复能力自然来自掩码预测训练──遮蔽 VQ 词元网格的一个区块,输入其余部分及文本提示词,预测被遮蔽词元──

### 掩码调度(l'horaire de masquage)

Chaque étape de la couverture affecte la qualité.

```math
\text{mask\_ratio}(t) = \cos\left(\frac{\pi t}{2T}\right) \qquad t = 0, \ldots, T
```

第 0 步全部遮蔽, proportion 1.0;第 $T$步无任何遮蔽──余弦将分布质量集中在预测最有信息量的中比例──线性调度也有效,但更快进入平台期──

### Le spectacle

Le programme de formation est basé sur la formation de professeur de droit de l'université de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la région de la Sud.

### Localisation de Show-o

Les classes de l'année 2026 sont les suivantes:

- 离散词元 + NTP:Chameleon、Emu3──简单,但推理慢──
- 离散词元 + 掩码扩散:Show-o、MaskGIT、LlamaGen、Muse。并行采样, encore sous la forme de restrictions
- 连续 + 扩散: transfusion, MMDiT, DIT, qualité maximale, formation plus complexe
- Le réseau de communication de l'Union européenne est le réseau de communication de l'Union européenne.

按任务选择: nécessite un modèle ouvert à une vitesse raisonnable pour terminer T2I + 修复 + VQA, sélectionnez Show-o;质量至上且能承担双损失连接复杂度, sélectionnez Transfusion。

```figure
masked-diffusion-unmask
```

## 实际应用(Utilisez-le)

`code/main.py`模拟 Show-o 采样:

- Un jeu de jeu contenant 16 mots VQ.
- Un modèle de changement de courant, selon les suggestions et les prévisions.
- 按余弦调度执行 8 步并行掩码采样──
- 打印中状态 (en anglais)

On le fait, on observe comment le voile disparaît progressivement.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-unified-gen-model-picker.md`△ donner un besoin de compréhension simultané avec la production △ T2I △ Modifier, △ Exiger un ouverture de poids de produit, il est dans le Show-o Familie、 Transfusion/MMDiT Familie、Emu3 / Chameleon Familie

## 练习(Les exercices)

1. Pourquoi pas un pas ? 0 étape de levée de toute l'obscurité va émerger quel problème ?

2. 掩码扩散天然支持修补―― proposer un usage réel ou supposé du produit, rendant le show-o 修补比专用模型更有优势――

3. 余弦与线性调度: suivi T=8 时每步未遮蔽词元数── qui est plus équilibré?

4. Un张 512x512 Afficher 图像包含 1024 词元──词表 $K=16384$时, modèle de sortie $1024 \cdot \log_2(16384) = 14{,}336$位数据(environ 1,75 KiB) ―― Diffusion stable 输出 512*512*24 = 6,291,456 位原始像素(environ 768 KiB)。 taux de contraction est combien, pour changer quelle qualité?

5. 阅读 LlamaGen(arXiv:2406.06525) ―― Quelles sont les différences entre les conditions de catégorie LlamaGen et la méthode de Show-o 掩码 ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 掩码离散扩散（Masked discrete diffusion） | “MaskGIT 风格” | 训练时预测被遮蔽词元，推理时迭代解除最有置信度预测的遮蔽 |
| 余弦调度（Cosine schedule） | “解除遮蔽调度” | 遮蔽比例随推理步骤衰减，将置信度增长集中在中间范围 |
| 并行解码（Parallel decoding） | “一次所有词元” | 每步用一次前向传播预测整个被遮蔽词元序列，再确定 top-K |
| 混合注意力（Hybrid attention） | “因果 + 双向” | 文本词元之间因果、图像区域内部双向的掩码 |
| 图像修补（Inpainting） | “填补生成” | 以部分词元被遮蔽的图像为条件，预测缺失词元，天然来自训练目标 |
| 确定速率（Commitment rate） | “每步 top-K” | 每次迭代声明为“完成”的词元数量，控制推理成本与质量权衡 |

## 延伸阅读(Profondir la lecture)

- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
- [Show-o2（arXiv:2506.15564）](https://arxiv.org/abs/2506.15564)
- [Chang 等人：MaskGIT（arXiv:2202.04200）](https://arxiv.org/abs/2202.04200)
- [Sun 等人：LlamaGen（arXiv:2406.06525）](https://arxiv.org/abs/2406.06525)
- [Chang 等人：Muse（arXiv:2301.00704）](https://arxiv.org/abs/2301.00704)
