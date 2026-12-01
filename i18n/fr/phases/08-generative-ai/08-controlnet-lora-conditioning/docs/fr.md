# ContrôleNet、LoRA et conditions contrôles(ControlNet, LoRA & Conditionnement)

> ControlNet 让你克隆预训扩散模型,使用深度图,姿态骨架,涂或边缘图引导它──LoRA 让你只训练1000万参数,就能微调200亿参数的模型──Les deux conjuguent la diffusion stable du jouet en une image flux de 2026 de livraison de chaque institution──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题(Le problème)

Les femmes en rouge sont occupées dans les rues, sans dire à quelles femmes elles sont dans la rue. Le texte ne peut décrire que 10% des images.

Pour chaque signal (à partir de zéro, le coût est trop élevé, le modèle de conditions neuf est trop élevé, vous voulez connecter le tronc SDXL de 2,6B, ajouter un petit réseau de branches de la base de la base de données, pour le faire progresser.

Vous voulez aussi apprendre un nouveau concept de modèle (( votre visage, produits, style), sans recharger le modèle entier, vous voulez augmenter le nombre de petits 100 fois.

ControlNet + LoRA + 文本,就是2026年实践者工具箱──多数生产图像流水线会在SDXL/SD3/Flux基模型上叠加 2至5 个LoRA、1至3个ControlNet 和一个IP-Adapter──

## 概念(Le concept)

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### Contrôle de réseau (Zhang et coll., 2023)

取预训练 SD,*克隆* U-Net's编码器半部,结原网络──训练克隆网络接收额外条件输入(边缘、深度、姿态)──通过*零卷积(Zero Convolution)*跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量)。

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化 signifie que ControlNet commence à fonctionner de manière constante, entraînement ne détruira pas le modèle original.

Les différents modèles de contrôleNet sont utilisés pour les petits modèles de livraison.

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### L'année de la mise en œuvre de la loi de l'Union européenne sur les droits de l'homme (JOC) est la date de la mise en œuvre de la loi de l'Union européenne sur les droits de l'homme (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC) (JOC)) (JOC) (JOC) (JOC)) (JOC) (JOC)) (JOC) (JOC) (JOC)) (JOC) (JOC)) (JOC) (JOC)) (JOC)) (JOC) (JOC)

Pour les niveaux de ligne de modèle$W \in \mathbb{R}^{d \times d}$, 结 $W$Il y a aussi:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

Parmi eux $r \ll d$ L'attention est généralement utilisée en rangant de 4 à 16, la gravité est réduite en rangant de 64 à 128 $2 \cdot d \cdot r$, au lieu de $d^2$✿SDXL Attention ✿$d=640$- Je suis là.$r=16$, chaque adaptateur est de 20k 参数 et non de 410k, moins de 20 fois.

推理时可以缩小LORA:$W' = W + \alpha \cdot B A$Il y a une autre.$\alpha = 0.5\text{-}1.5$Il y a beaucoup de LORA qui peuvent être superposées, mais il faut savoir qu'elles sont interdépendantes.

### L'adaptateur IP (Ye et al., 2023)

Un micro adaptateur à partir du texte reçoit également des images dans les conditions. Il peut être utilisé pour générer des images avec des images.

## 组合矩阵(matrice de composibilité)

| 工具 | 控制内容 | 大小 | 使用时机 |
|------|------------------|------|-------------|
| ControlNet | 空间结构（姿态、深度、边缘） | 70-360MB | 精确布局、构图 |
| LoRA | 风格、主体、概念 | 20-200MB | 个性化、风格 |
| IP-Adapter | 参考图像中的风格或主体 | 20MB | 文本无法描述外观 |
| 文本反演（Textual Inversion） | 将单个概念表示为新词元 | 10KB | 旧方案，大多已被 LoRA 替代 |
| DreamBooth | 针对主体全量微调 | 2-5GB | 强身份保持、高计算预算 |
| T2I-Adapter | 更轻的 ControlNet 替代方案 | 70MB | 边缘设备、推理预算受限 |

ControlNet est égal au contrôle spatial, LoRA est égal au contrôle de la signification.

```figure
v4-controlnet-zero
```

## 动手实现(Cachez-le)

`code/main.py`Dans un premier temps, il existe deux mécanismes:

1. **LoRA。**结预训线性层 $W$ entraînement à la basse$BA$,使 $W + BA$匹配 目标线性层── présentation $r = 1$足以完美学习秩为 1 的修正──

2. **轻量 ControlNet。**Un modèle de base  prévisionnateur, plus la lecture de signaux supplémentaires  branches de réseau                                                                                                                                                                                                                                                   

### 第 1 步: LoRA 数学(Étapes 1: mathématiques LoRA)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### 第 2 步:零初始化侧支网络(Étapes 2: réseau côté zéro-initi)

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

La première étape de la production est la même que la base.`gate`, ne se produira pas de catastrophe.

## - Je suis en train de vous dire.

- **LoRA 缩放过大。** $\alpha = 2$Ou $\alpha = 3$Il est courant de voir des effets de renforcement, mais de produire des produits trop corrompus ou dégradés.$\alpha \le 1.5$Il y a une autre.
- **ControlNet 权重冲突。**姿态 ControlNet 和深度 ControlNet sont utilisés par le poids 1.0, généralement par le contrôle excessif.
- **LoRA 用错基模型。**SDXL LoRA est en SD 1.5 en raison de la concentration de la taille non correspondante et de l'inefficacité du silence.
- **文本反演漂移。**Dans un point de contrôle, les mots sont changés pour être changés.
- **LoRA 权重合并与存储。**L'opération peut être réalisée en fonction de la taille de la base du modèle, mais perdra sa capacité de fonctionnement.$\alpha$La capacité de conserver deux versions.

## 实际应用(Utilisez-le)

| 目标 | 2026 年流水线 |
|------|---------------|
| 复现品牌美术风格 | 约 30 张精选图像上训练秩 32 的 LoRA |
| 将我的脸放入生成图像 | DreamBooth 或 LoRA + IP-Adapter-FaceID |
| 指定姿态与提示词 | ControlNet-Openpose + SDXL + 文本 |
| 感知深度的构图 | ControlNet-Depth + SD3 |
| 参考图与提示词 | IP-Adapter + 文本 |
| 精确布局 | ControlNet-Scribble 或 ControlNet-Canny |
| 替换背景 | ControlNet-Seg + 局部重绘（Inpainting，第 09 课） |
| 快速单步风格 | SDXL-Turbo 上的 LCM-LoRA |

## 交付成果(Envoyez-le)

保存 `outputs/skill-sd-toolkit-composer.md` compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement), les compétences de réception des tâches (en anglais seulement) et les compétences de réception des tâches (en anglais seulement)

## 练习(Les exercices)

1. **简单。**Dans le`code/main.py`Le directeur général de la LRA`r`De 1 à 4... quel rang peut correspondre exactement au rang de 2 ?
2. **中等。** Pour deux objectifs de changement de formation LoRA, ensemble charger et montrer la même interaction ➤ interaction Quel est le moment de la perturbation ?
3. **困难。**Utilisez des diffuseurs 叠加 SDXL-base + Canny-ControlNet(权重 0.8) + 风格 LoRA($\alpha$0.8) + Adapteur IP (p.g. 0,6)

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ControlNet | “空间控制” | 克隆编码器与零卷积跳跃连接，读取条件图像。 |
| 零卷积（Zero Convolution） | “从恒等开始” | 初始化为零的 1×1 卷积；ControlNet 起初无操作。 |
| LoRA | “低秩适配器” | $W + BA$，$r \ll d$；比全量微调少 100 倍参数。 |
| 秩 r（rank r） | “调节参数” | LoRA 压缩程度，通常 4 至 16，重度个性化为 64 以上。 |
| $\alpha$ | “LoRA 强度” | 运行时缩放 LoRA 增量。 |
| IP-Adapter | “参考图像” | 通过 CLIP 图像词元实现的小型图像条件适配器。 |
| DreamBooth | “完整主体微调” | 用主体约 30 张图像训练整个模型。 |
| 文本反演（Textual Inversion） | “新词元” | 只学习新词嵌入；旧方法，大多已被替代。 |

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(Note de production: LoRA swaps, voies de contrôle du réseau, service multi-locataires)

Le logiciel en tant que service, SaaS, fournira sur le même point de contrôle des centaines de LoRA et des dizaines de ControlNet.

- **热切换 LoRA，不合并。**Il va$W' = W + \alpha \cdot B \cdot A$Le modèle de base, qui permet de faire des suggestions rapides à chaque étape, est fixé à 3% à 5%.$\alpha$Et les modèles:                                                                                                                                                                                                                                                             `pipe.load_lora_weights()`+ `pipe.set_adapters([...], adapter_weights=[...])`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`2 · d · r · num_layers`Un peu de temps, pas une seconde.
- **ControlNet 是第二条注意力通路。**Le contrôle réseau est de 1.0 et les deux poids sont de 1.0 pour chaque étape, ce qui signifie que chaque étape augmente deux fois de plus, pas une fois de plus.
- **LoRA 也量化。**基模型量化后(见第07 课,8GB 上的流量),LoRA 增量也能良好量化为8位或4位──量化低排适应(Quantized LoRA,QLoRA)式加载允许在4位 流量基模型上叠加5至10 LoRA,而不爆内存──

Flux: Niels's Flux-on-8GB  notebook                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `weight_name="pytorch_lora_weights.safetensors"`La première est la première.`pipe.load_lora_weights("user/style-lora")`) est encore opérationnel. C'est le programme de livraison de la plupart des organisations SaaS en 2026

## 延伸阅读(Profondir la lecture)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)Le contrôle réseau.
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685)L'éducation est une forme de formation professionnelle.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721): Adapteur IP
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453)Le système de contrôle est plus facile à utiliser.
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)Le rêve de la maison.
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet)Pour le savoir:
