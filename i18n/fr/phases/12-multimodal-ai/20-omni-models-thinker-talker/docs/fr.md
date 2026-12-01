# Modèle: Qwen2.5 Omni et le séparateur pensant-parleur)

> GPT-4o a été présenté en mai 2024 et a été transformé non pas à cause du modèle de base, mais à cause du modèle de produit: vous passez par l'interface de voix, le modèle voit des images, et ne fait pas moins de 250ms à l'intérieur de l'ouverture de réponse.

**Type:** Build
**Languages:** Python（标准库，流式流水线延迟模拟器 + 语音活动检测循环）, TypeScript
**Prerequisites:** 阶段 12 · 19（音频大语言模型），阶段 12 · 16（任意模态互转）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- Pour les personnes qui ont des problèmes de santé, il est nécessaire de se préparer à la maladie.
- 逐组件计算对话交互的首音频字节时间(TTFAB) budget。
- 描述思考器内部 TMRoPE 在视觉、音频和文本之间按时间对齐位置编码──
- 列出两种实时对话模式半双工与全双工,并解释语音活动检测(VAD)

## 问题(Le problème)

L'assistant doit rapidement accomplir de nombreuses choses:

1. 听用户──实时语音词元化,通过语音活动检测(VAD) juger utilisateur何时说完──
2. Choisir un appareil photo à 2 à 4 FPS, avec le flux de l'émission de l'émission de l'émission de télévision.
3. 思考──以对话历史为条件组织响应──
4. Pour les utilisateurs, le mot "constitution" est un mot qui signifie "transmission".

Chaque étape augmente le retard. Les besoins de l'expérience de dialogue sont généralement retardés < 500 ms; en dessous de cette valeur, l'utilisateur ne remarque plus le retard.

Chaque composant a besoin d'un traitement régulier.

## 概念(Le concept)

### 思考器与发声器 (pensateur et parleur)

Qwen2.5 Omni est décomposé:

- 思考器:7B-80B 文本生成变换器──接收交错的文本 + 图像 + 音频词元,输出表示要说什么的文本词元──
- 发声器:较小的语音生成变换器(200M-1B) ・・・接收思考器的文本输出词元及最近的语音上下文词元,输出离散语音词元(残差向量量化(Résidual-VQ)索引) ・・・
- 语音解码器:流式波形解码器(SNAC、MoVQGAN 系列),实时将语音词元转换为音频采样。

Cette séparation est importante. Le pensateur doit être assez grand pour donner une bonne raison. L'émetteur peut être plus petit, car son travail est local: il convertira le texte en vocabulaire.

两者并行运行:

1. 思考器输出文本词元 $t_i$Il y a une autre.
2. 发声器接收 $t_i$(à travers le mode de la transmission),输出语音词元 $s_i, s_{i+1}, \ldots, s_{i+k}$Il y a une autre.
3. 语音解码器随到随处理语音词元,并输出音频采样──
4. Quand le pensateur traite à la lettre$t_{i+3}$Le récepteur est déjà sorti.$t_0, \ldots, t_{i+2}$Pour la réponse à la question

### TMRoPE: selon le temps à l'aide de plusieurs positions de mode

Le réflexeur doit intégrer des images  (par exemple, à 4 FPS jusqu'à)  (au moins 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 secondes)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  (à moins de 50 seconds)  ().

TMRoPE pour chaque mot distribue l'absolue temps── vue des mots dans t=2.3s, audio des mots dans t=2.32s, utilisateur dit arrêt de texte des mots dans t=2.35s── rotation position codé(RoPE) par temps rotation attention, le modèle les verra sur le temps se produire simultanément──

C'est ainsi qu'il se déplace en disant que vous avez bien l'infrastructure de création: le modèle va être le même concept.

### 流式语音合成(Synthèse de la parole en continu)

语音词元必须流式输出──Mini-Omni(Xie 和 Wu,2024) propose语言模型能够听说,说,并同时以流式方式思考:

Moshi(Défossez 等人,2024年10月) est la réalisation ouverte la plus rapide. Un seul A100 sur TTFAB est de 160ms. L'architecture est un seul changeur 7B, en échange de textes et de mots, en utilisant le flux de pensée et de voix séparés à l'intérieur.

### VAD et tournée

语音活动检测在输入侧运行── il existe deux modes:

- 半双工(Half-duplex): utilisateur dit,模型听;模型说, utilisateur听──通过 VAD 静音检测(约200ms)
- Les deux parties peuvent parler simultanément. Le modèle peut donner une réponse à la situation.

Qwen2.5 Omni 默认支持半双工,通过静音值轮流发言──全双工需要应用层处理──

### Qwen3-Omni (novembre 2025)

C'est la dernière version. Il est utilisé avec Qwen3-80B 思考器、 较大的发音器和改进的TMRoPE-v2──延迟接近GPT-4o 的250ms──权重开放──在OmniBench 上与Gemini 2.0 Live 具备竞争力──

### 生产延迟预算 (budget de la latence de la production)

典型流式交互:

- 麦克风 -> 音频词元:40-80ms。
- 预填充(提示词 + 历史):7B 时 100-200ms,70B 时多得多──
- Je suis en train de réfléchir.
- 发声器处理首个文本词元:20ms。
- 首批语音词元确定:40ms。
- Résultat de la VQ: 30 minutes.
- 语音波形解码:50-80ms──

总 TTFAB:7B 时 320-490ms,70B 时 600-900ms。 la qualité de la première ligne signifie généralement 70B+, il existe donc une différence de retard de la première ligne。

### 词元速率计算(Mathématique du taux de référence)

16 kHz 语音、50 Hz 基础语音词元 signifie que la sortie par seconde nécessite 50 语音词元。 l'émetteur doit sortir ≥50 tok/s 才能跟上。 sur H100, le typiste LLM 吞吐量 est de 30-80 tok/s,小型(200-300M) l'émetteur suffit de rapidité; 7B 发声器则会落后。

C'est la raison pour laquelle il existe des micro-émetteurs spéciaux, et non pas directement avec le modèle principal.

```figure
l5-thinker-talker
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- Utilisation de la même façon que les mots de sortie de la même façon que les pensées de l'émetteur de courant.
- Pour la taille et le taux de modélisation de la configuration du modèle TTFAB
- 演示 Basé sur la valeur de la VAD 静音值

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-omni-streaming-budget.md`△ donnez un objectif de produit de langue en temps réel TTFAB 和功能集合(视觉输入、双语、全双工), choisissez Qwen2.5Omni、Qwen3-Omni、Moshi ou Mini-Omni, et définissez la taille du pensateur/émetteur de voix。

## 练习(Les exercices)

1. objectif TTFAB pour 300ms── adoption de 7B 思考器 et 300M 发声器, écrire un retard de chaque composant──

2. Qwen2.5-Omni Utilisation TMRoPE。 Pour les utilisateurs en t=1s  commencer à parler、摄像头 en t=1.2s 捕捉到手势的提示词,描述模型看到的内容──

3. Les deux groupes de travail ont été formés pour une formation de cette capacité.

4. 阅读 Moshi 论文第 4 节── décrit le mode de séparation de l'incarnation, ainsi que pourquoi elle a évité la séparation des pensateurs et des émetteurs de voix──

5. 计算吞吐量预算: Pour suivre la base de 50 mots par seconde à 16 kHz, l'émetteur doit produire des mots rapidement ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 思考器（Thinker） | “推理大脑” | 生成要说的内容的大型文本生成变换器 |
| 发声器（Talker） | “生成语音的嘴” | 根据思考器文本生成离散语音词元的小型变换器 |
| TTFAB | “延迟预算” | 首音频字节时间：从用户说话结束到首个音频采样输出 |
| TMRoPE | “时间对齐 RoPE” | 在视觉、音频、文本间使用绝对时间戳的位置编码 |
| 半双工（Half-duplex） | “轮流发言” | 用户与模型交替；VAD 静音检测用户是否说完 |
| 全双工（Full-duplex） | “同时” | 模型可同时说和听；能给出回应性附和 |
| 内心独白（Inner monologue） | “Moshi 分离” | 思考流与发声流交错的单模型设计 |

## 延伸阅读(Profondir la lecture)

- [Xu 等人：Qwen2.5-Omni（arXiv:2503.20215）](https://arxiv.org/abs/2503.20215)
- [Qwen 团队：Qwen3-Omni（arXiv:2509.17765）](https://arxiv.org/html/2509.17765v1)
- [Xie 与 Wu：Mini-Omni（arXiv:2408.16725）](https://arxiv.org/abs/2408.16725)
- [Défossez 等人：Moshi（arXiv:2410.00037）](https://arxiv.org/abs/2410.00037)
- [Zeng 等人：GLM-4-Voice（arXiv:2412.02612）](https://arxiv.org/abs/2412.02612)
