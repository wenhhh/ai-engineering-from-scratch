# Je suis un homme de style.

> Générateur de nombres$z$Je vais le démolir.$z$映射成中间变量 $w$, à travers AdaIN dans chaque niveau de résolution * injection * $w$ Ce changement est devenu un problème résolu pendant sept ans.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 08（归一化），阶段 3 · 07（卷积神经网络）
**Time:** ~45 分钟

## 问题(Le problème)

DCGAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $z$映射为图像── problème est $z$Tout est contrôlé: pose, lumière, identité, contexte.$z$Vous ne pouvez pas exiger un modèle de la même personne, une posture différente, parce que le fait de dire n'est pas si décomposé.

Karras et ainsi de suite, 2019, NVIDIA) a proposé:$z$输入卷积层──用恒定的 `4×4×512`张量作为网络输入,学习一个八层多层感知机(Multilayer Perceptron,MLP),将 $z \in Z \to w \in W$ par * autoadaptation des exemples de régulation  Adaptive Instance Normalization, AdaIN) * en chaque résolution$w$: préméditer à chaque revue, reutiliser $w$Les émissions de films de cinéma sont réalisées en direct par des artistes de cinéma, de cinéma et de cinéma.

Le résultat est:$W$Le niveau de haute résolution de l'image A est le niveau de la taille de l'image A.$w$, haute résolution de la couche avec l' image B $w$, qui a ouvert la voie à l'édition, à la mise en scène et à l'ensemble des styles de l'image.

## 概念(Le concept)

![StyleGAN：映射网络、AdaIN 与逐层噪声](../assets/stylegan.svg)

**映射网络（Mapping Network）。** $f: Z \to W$Il y a 8 étages de MLP.$Z = \mathcal{N}(0, I)^{512}$Il y a une autre.$W$Il n'est pas obligatoire de se répartir de manière élevée, mais d'apprendre à s'adapter à la forme des données.

**合成网络（Synthesis Network）。**De la fréquence d'apprentissage`4×4×512`開始──: chaque bloc de résolution:`upsample → conv → AdaIN(w_i) → noise → conv → AdaIN(w_i) → noise`La résolution est de 4 8 16 32 64 128 256 512 1024

**AdaIN。**

```math
\mathop{\mathrm{AdaIN}}(x, y) = y_{\text{scale}} \cdot \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x)} + y_{\text{bias}}
```

Parmi eux $y_{\text{scale}}$Avec $y_{\text{bias}}$Je suis venu .$w$Les caractéristiques de la projection sont les caractéristiques de la première et de la deuxième phase.

**逐层噪声（Per-layer Noise）。**Les caractéristiques de chaque passage sont accompagnées par un bruit de hauteur unique, réduit par des facteurs de passage individuels à apprendre.

**截断技巧（Truncation Trick）。**推理时采样 $z$, calcul $w = \text{mapping}(z)$, à nouveau calculé$w' = \hat{w} + \psi \cdot (w - \hat{w})$, parmi lesquels $\hat{w}$Il y a beaucoup de modèles.$w$平均 valeur$\psi < 1$À peu près tous les StyleGAN 演示都使用 $\psi \approx 0.7$Il y a une autre.

## StyleGAN 1 à 2 à 3

| 版本 | 年份 | 创新 |
|---------|------|------------|
| StyleGAN | 2019 | 映射网络、AdaIN、噪声与渐进增长。 |
| StyleGAN2 | 2020 | 用权重解调（Weight Demodulation）替代 AdaIN（修复水滴伪影）；跳跃／残差架构；路径长度正则化。 |
| StyleGAN3 | 2021 | 无混叠卷积与等变卷积核，消除纹理粘在像素网格上的现象。 |
| StyleGAN-XL | 2022 | 类别条件、1024²、ImageNet。 |
| R3GAN | 2024 | 以更强正则化重塑方案；参数少 20 倍，在 FFHQ-1024 上缩小与扩散的差距。 |

En 2026, StyleGAN3  est toujours le modèle de scénario suivant: a) un taux élevé de photos dans un domaine étroit; b) un petit nombre de photos dans un domaine adapté; c) un nouveau ensemble de données n'est que de 100 images; c) un éditeur basé sur des réactions; c) un éditeur qui a trouvé des photos réelles.$w$, rééditeur $w$••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••

```figure
gx-stylegan-mapping
```

## 动手实现(Cachez-le)

`code/main.py`Dans un même dimension réaliser jouets  style de la lumière  GAN : cartographie MLP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    $w$导出的缩放/偏置进行调制的合成函数, ainsi que le bruit par étape.$w$Les résultats peuvent être égaux ou supérieurs à ceux-ci.$z$拼接到生成器输入──

### 第 1 步:映射网络(Étapes 1: réseau de cartographie)

```python
def mapping(z, M):
    h = z
    for i in range(num_layers):
        h = leaky_relu(add(matmul(M[f"W{i}"], h), M[f"b{i}"]))
    return h
```

### 第 2 步:自适应实例归一化 (étape 2: normalisation de l'instance adaptative)

```python
def adain(x, w_scale, w_bias):
    mu = mean(x)
    sd = std(x)
    x_norm = [(xi - mu) / (sd + 1e-8) for xi in x]
    return [w_scale * xi + w_bias for xi in x_norm]
```

                                                                                                                                                                                                                                                              $w$Une image de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe

### 第 3 步: Chaque niveau de bruit

```python
def add_noise(x, sigma, rng):
    return [xi + sigma * rng.gauss(0, 1) for xi in x]
```

Chaque passage de sigma est à apprendre.

## - Je suis en train de vous dire.

- **水滴伪影（Droplet Artifacts）。**L'ADAN de StyleGAN 1 sera la valeur moyenne de la carte, entraînant l'apparition d'un groupe de gouttes d'eau dans la carte de caractères.
- **纹理粘连（Texture Sticking）。**La structure de StyleGAN 1、2 suit le tableau de bord et non le tableau de bord, en même temps que la valeur de l'objet.
- **模式覆盖（Mode Coverage）。**- Je suis en train de le faire .`ψ < 0.7`Il semble propre, mais seulement à partir de la zone de taille étroite; nécessite une grande variété de temps.`ψ = 1.0`Il y a une autre.
- **反演有损。**Pour faire une photo réelle .$W$Il est généralement utilisé par l'optimisation ou le codeur.

## 实际应用(Utilisez-le)

| 用途 | 方法 |
|----------|----------|
| 照片级真实人脸（动漫、产品、窄领域） | StyleGAN3 FFHQ／自定义微调 |
| 从照片编辑人脸 | e4e 反演 + StyleSpace／InterFaceGAN 方向 |
| 换脸／表情动作重演 | StyleGAN + 编码器 + 混合 |
| 虚拟形象流水线 | StyleGAN3 配合自适应判别器增强（Adaptive Discriminator Augmentation，ADA）做少数据微调 |
| 少量图像的领域适应 | 冻结映射网络，微调合成网络 |
| 多模态或文本条件生成 | 不用它，改用扩散 |

Pour la sortie, c'est la présentation de la qualité du produit, en même qualité que la diffusion de la qualité.

## 交付成果(Envoyez-le)

保存 `outputs/skill-stylegan-inversion.md` compétences recevoir photos,输出:反演方法 (e4e/ReStyle/HyperStyle)  pré pré prévision de l'espace de perte  édition budgétaire (e4e/ReStyle/HyperStyle)$W$Le nombre de personnes qui ont été affectées par l'événement est de plus en plus élevé.

## 练习(Les exercices)

1. **简单。**Pour moi .`adain_on=True`et `adain_on=False`运行  référencement`code/main.py` Comparer la variation de l'énergie fixe à la variation perturbatrice
2. **中等。**实现混合正则化(Mixing Regularization): pour le calcul des lots de formation $w_a$- Je suis là.$w_b$, synthèse première moitié util $w_a$, la dernière partie utilise$w_b$◊ Décoder est-il arrivé à déchiffrer ?
3. **困难。**取预训练 StyleGAN3 FFHQ 模型(ffhq-1024.pkl), dans un modèle de formation support向量机(Support Vector Machine,SVM), trouver le contrôle微笑的$w$方向; rapport promouvoir多远后身份开始漂移──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 映射网络（Mapping Network） | “那个 MLP” | $f: Z \to W$，八层，将潜空间几何与数据统计解耦。 |
| W 空间（W Space） | “风格空间” | 映射网络的输出，大致解耦。 |
| AdaIN | “自适应实例归一化” | 归一化特征图，再由 $w$ 投影进行缩放和平移。 |
| 截断技巧（Truncation Trick） | “Psi” | $w = \text{mean} + \psi \cdot (w - \text{mean})$，$\psi<1$ 以多样性换质量。 |
| 路径长度正则化（Path-length Regularization） | “PL 正则化” | 惩罚单位 $w$ 变化引起的过大图像变化，使 $W$ 更平滑。 |
| 权重解调（Weight Demodulation） | “StyleGAN2 的修复” | 归一化卷积权重而非激活，消除水滴伪影。 |
| 无混叠（Alias-free） | “StyleGAN3 的技巧” | 加窗 sinc 滤波器，消除纹理粘附像素网格。 |
| 反演（Inversion） | “为真实图像找到 w” | 优化或编码 $x \to w$，使 $G(w) \approx x$。 |

## 生产说明:为何 2026 年仍交付 StyleGAN(Note de production: pourquoi StyleGAN est toujours livré en 2026)

StyleGAN3 en 4090 上生成一张 10242 FFHQ 人脸不到10 ms:`num_steps = 1`, sans VAE 解码, sans passer à l'attention calcul. Du point de vue de la production, c'est la limite de retard du générateur d'image.**300 倍**Pour les produits de la petite zone, le coût total de propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété, le coût total de la propriété et le coût de la propriété.

两个运维影响:

- **无需调度器，也无需批处理器。**Le traitement continu de la masse est essentiel pour les modèles de grandes langues (LLM) et la diffusion, mais le nombre de demandes de flows par requête est le même, donc aucun bénéfice.
- **截断 `ψ` 是安全调节参数。** `ψ < 0.7`Le réseau de la carte est un réseau de données de données de la région de la carte.`ψ`Les utilisateurs supérieurs l'ont amélioré.

## 延伸阅读(Profondir la lecture)

- [Karras 等（2019）：基于风格的 GAN 生成器架构（A Style-Based Generator Architecture for GANs）](https://arxiv.org/abs/1812.04948)Je suis un homme de style.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)Je suis en train de faire un film.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)Je suis un homme de style.
- [Tov 等（2021）：为 StyleGAN 图像操作设计编码器（Designing an Encoder for StyleGAN Image Manipulation）](https://arxiv.org/abs/2102.02766)Il y a une autre chose.
- [Sauer 等（2022）：StyleGAN-XL：将 StyleGAN 扩展到大型多样数据集（StyleGAN-XL: Scaling StyleGAN to Large Diverse Datasets）](https://arxiv.org/abs/2202.00273)Le styleGAN-XL
- [Huang 等（2024）：R3GAN：GAN 已死，GAN 万岁！（R3GAN: The GAN is dead; long live the GAN!）](https://arxiv.org/abs/2501.05441)Le système de gestion des ressources humaines est le plus simple.
