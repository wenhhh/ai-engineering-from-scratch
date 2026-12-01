# 音频语言模型: de Whisper à Audio Flamingo 3 的演进(Modèles audio-linguage: le Whisper à Audio Flamingo 3 Arc)

> Whisper(Radford 等人,2022 12 月) a résolu la reconnaissance du langage: 680k 小时弱监督多语种语音、 un simple éditeur-décodeur changer, ainsi qu'un faire en sorte que chaque fois automatique de reconnaissance du langage, l'ASR publie tous les codes de référence à ce langage. Mais la reconnaissance n'est pas une hypothèse.

**Type:** Build
**Languages:** Python（标准库，对数梅尔频谱图 + 音频 Q-former 骨架）, TypeScript
**Prerequisites:** 阶段 6（语音与音频），阶段 12 · 03（Q-Former）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- De l'ordre des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquences à la fréquence des ondes à la fréquences à la fréquences à la fréquence des ondes à la fréquences à la fréquences à la fréquence des ondes à la fréquences à la fréquence des ondes à la fréquences à la fréquences à la fréquence des ondes
- Comparer les éditeurs:Susper 编码器、BEATs、AF-Susper 混合编码器──说明各自何时占优──
- 构建音频 Q-former:N 个可学习查询对频谱图像块执行交叉注意力──
- 解释级联式(先 Whisper 后 LLM)与端到端音频大语言模型(LLM) entraînement: pourquoi端到端在推理上更容易扩展──

## 问题(Le problème)

Whisper  résolu la reconnaissance de voix. L'OCR est déjà une capacité générale. Mais cette capacité générale ne peut être utilisée que pour la transcription. Si le modèle ne peut pas comprendre le temps, les conversations, les émotions, la structure musicale et l'environnement du son, il ne peut pas être utilisé pour la production.

Il y a trois étapes évidentes:

1. 级联:Whisper 转录,LLM 对转录文本推理──适用于纯语音场景──不适用于音乐、环境音频、多说话人重叠和情绪──

2. 端到端音频 LLM:音频编码器将音频词元直接输入 LLM,跳过转录──保留声学信息(情绪、说话人、环境)──需要新的训练数据──

3. 混合:音频编码器 + 既能转录又能推理的文本解码器──Qwen-Audio 和 Audio Flamingo 选择这条路线──

## 概念(Le concept)

### Pour le nombre de méels:输入特征(Log-Mel spectrogramme: la fonction d'entrée)

Chaque éditeur de fréquences est basé sur le même trait:

1. Le poids est de 16 kHz.
2. Avec 25ms de vitres, 10ms de déménagement pour effectuer des changements de temps.
3. 取 FFT 结果的幅值──
4. 应用梅尔波器组 (habituellement réalisé à 80 波器 de 0 à 8000 Hz), cartographié à la fréquence de perception.
5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $(\log(1 + x))$处理动态范围──

结果: 形状为 (T, 80) 的二维数组, T 为时间数──对率为 100 Hz 的 30 秒片段,形状为 (3000, 80)──

### Whisper 编码器(Le codeur de Whisper)

Whisper 编码器 est un schéma de 12 niveaux de ViT 风格变换器, qui sera utilisé comme un schéma de traitement de séquences de temps.

Pour ASR, le Whisper est un éditeur de changement d'attention, qui est utilisé pour générer des mots.

Pour le modèle de langue de l'émission, il faut utiliser le codeur comme autre mode de l'émission.

### BEATs 与音频专用编码器(BEATs et encoders audio spécifiques)

Le murmure est entraîné sur les données du maître de la voix, donc moins fort pour la musique et l'environnement.

BEATs(Chen 等人,2022) est un appareil de contrôle de soi entraîné par AudioSet.

AF-Whisper(Audio Flamingo 3's Codifier): à partir de Whisper-large-v3 编码器, il continue à se former ensemble sur le langage, les sons et la musique, de sorte que le seul codeur est capable de transporter simultanément des signaux et des signaux vocaux.

### 音频 Q-ancien

Avec BLIP-2 de la vision Q-ancien 模式相同── un nombre fixe de requêtes à apprendre (habituellement 32 ou 64) sur le codeur audio

訓練對齐阶段: 訓練對齐阶段: 訓練對 Q-former, 在音频-文本对(AudioCaps、Clotho) 上使用對比损失与描述生成损失──指令阶段:端到端训练,解 LLM, 在指令数据上训练──

### Le groupe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe

SALMONN(Tang 等人,2023):Susper + BEATs + Q-former + LLaMA。

Qwen-Audio(Chu 等人,2023): architecture similaire, dans un ensemble de données plus riche, pour les discussions à plusieurs rounds.

LTU,即听、思考、理解(Listen, Think, Understand, Gong 等人,2023): utilisation de données de raisonnement explicite, focalisée sur les images de la série.

Audio Flamingo 3(Goel 等人,2025年7月): 当前开放模型最佳水平──7B LLM 骨干网络──Qwen2.5-7B)、基于Whisper-large-v3 构建的AF-Whisper 音频编码器、接入LLM's小型适配器层,在1M+ 音频-文本指令对上训练──MMAU为0.72,在部分子任务上匹敌专有前沿模型──

AF3 introduit également le système de pensée par requête: le modèle peut être sélectionné dans la réponse finale avant de sortir des mots de pensée.

### 级联与端到端(Cascadé par rapport à bout en bout)

级联流水线:

1. Whisper 将音频转录为文本.
2. Le programme de la maîtrise de la littérature

Pour le total, il est parfaitement adapté, mais pas adapté à:
-  Ce titre est qu'est-ce que l'émotion ?  L'émotion existe dans le son, et non dans le texte.
- Qui est en train de parler, Alice ou Bob ?
- L'explosion a eu lieu en quelques secondes.
-  Est-ce que c'est vrai ou généré ? Profondeur de falsification des tests nécessite des caractéristiques sonores

端到端保留声学信号──Qwen-Audio 和 AF3 原生处理音乐、环境和情绪──

### 2026 années de production

对于新音频理解产品:

- Si l'objectif est de transcrire, ne concerne pas la musique et l'émotion, utilisez le niveau de connexion.
- Si vous avez des questions sur la musique, l'émotion, le langage ou la musique, utilisez la série AF3 / Qwen-Audio ⋅

Le niveau de capacité est plus élevé.

### MMAU:音频推理基准(MMAU  le critère de référence du raisonnement audio)

MMAU (en anglais: MMAU) est une série de programmes de communication audio de 2024 à 2025.

- 10 000 音频-文本问答对,覆盖语音、音乐和环境声音──
- 覆盖分类、时间推理、因果推理和开放式问答──
- 测试级联流水线系统性遗漏的内容──

开放模型最佳水平(AF3) est de 0,72;专有前沿模型约为 0,78(Gemini 2.5 Pro、Claude Opus 4.7)。差距小于VideoMME 的开放与闭源差距,说明音频 LLM 正在成熟──

```figure
audio-text-ctc
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- Il est également possible de modifier le système de calcul de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence.
- 音频 Q-former 骨架:给定编码器输出,计算 Q、K、V、注意力,并输出 N 个词元。
- En simplifiant les tâches, comparer les niveaux de connexion avec les niveaux de fin à fin.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-audio-llm-pipeline-picker.md`◊ donner une tâche de fréquence fixe ([[transcription]], étiquette musicale]], émotion, conclusion, nombre de propositions), elle choisit un niveau de connexion, un bout à l'autre ou un schéma mixte.

## 练习(Les exercices)

1. 計算 30 秒片段在 16kHz、25ms 窗口、10ms 移、80 个梅尔频带下对数梅尔频谱图维度──改为48kHz 后如何变化?

2. Pourquoi le Whisper a-t-il moins de performances musicales ?

3. 音频 Q-former Utilisation de 64 requêtes et 32 requêtes Par rapport: Complique de tâches à quel point, 64 compétences valent?

4. Lire l'AF3 Section 4 sur le contenu de la réflexion sur la nécessité.

5. Utiliser AF3 pour réaliser le minimum de conversion.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 对数梅尔频谱图（Log-Mel spectrogram） | “梅尔特征” | 经过梅尔滤波器组后，包含对数幅值的二维（时间、频率）数组 |
| 音频 Q-former（Audio Q-former） | “音频 Perceiver” | 将音频编码器输出转换为送入 LLM 的定长查询的交叉注意力瓶颈 |
| 级联（Cascaded） | “先 ASR 后 LLM” | Whisper 转录、文本 LLM 推理的流水线；丢失声学信息 |
| 端到端（End-to-end） | “音频 LLM” | 音频特征通过 Q-former 直接进入 LLM；保留声学信号 |
| BEATs | “AudioSet 音频编码器” | 在 AudioSet 上训练的自监督学习（SSL）变换器；擅长音乐和环境声音 |
| MMAU | “音频推理基准” | 覆盖语音、音乐、环境的 10k 问答对；2024 年评估标准 |
| 按需思考（On-demand thinking） | “音频思维链（CoT）” | 模型可选择在最终答案前输出推理词元，将准确率提高 3-5 分 |

## 延伸阅读(Profondir la lecture)

- [Radford 等人：Whisper（arXiv:2212.04356）](https://arxiv.org/abs/2212.04356)
- [Chu 等人：Qwen-Audio（arXiv:2311.07919）](https://arxiv.org/abs/2311.07919)
- [Goel 等人：Audio Flamingo 3（arXiv:2507.08128）](https://arxiv.org/abs/2507.08128)
- [Tang 等人：SALMONN（arXiv:2310.13289）](https://arxiv.org/abs/2310.13289)
- [Gong 等人：LTU（arXiv:2305.10790）](https://arxiv.org/abs/2305.10790)
