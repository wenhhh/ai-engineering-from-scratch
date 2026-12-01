# Transformateur:Susper 架构(Transformateurs audio  Architecture de suspiration)

> 音频是频率随时间变化的图像──                                                                                                                                                                                                                                                        

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 08（编码器—解码器），阶段 7 · 09（ViT）
**Time:** ~45 分钟

## 问题(Le problème)

Avant 2022, le plus avancé de la reconnaissance automatique du langage (ASR) signifiait que les ondes 2.0 et HuBERT: se contrôlent elles-mêmes.

Je suis en train de faire une petite histoire.

1. **用所有数据训练。**Il est également utilisé dans les écoles de langue étrangère.
2. **单模型多任务。**通过任务词元,联合训练一个解码器完成转录、翻译、语音活动检测、语言识别和时间标注──
3. **标准编码器—解码器 Transformer。**编码器接收对数梅尔频谱图,解码器自归生成文本词元──没有声码器,没有连接主义时序分类(Connectionist Temporal Classification,CTC),也没有隐马尔可夫模型(Hidden Markov Model,HMM)。

Le résultat est que le large-v3 de Whisper à toutes sortes de voix, de bruit et de données de marque complètement inutilisées est très stable.

## 概念(Le concept)

![Whisper 流程：音频 → 梅尔频谱 → 编码器 → 解码器 → 文本](../assets/whisper.svg)

### 第 1 步:重采样与加窗(Étapes 1  échantillonnage + fenêtre)

Le taux de fréquence de 16 kHz, coupé ou rempli jusqu'à 30 secondes.

### 第 2 步:卷积前端(Étapes 2  tronc convolutif)

Les deux volumes de la Conv1D sont de 3 ̊, les étapes de 2 ̊, les 3 ̊, les 3 ̊ et les 3 ̊.

### 第 3 步:编码器(Étapes 3  encodeur)

24 层(grande 版本) Transformer 编码器 traitement 1500 个时间步, utilisant le positionnement de la string 编码、自注意力和 GELU FFN, générer 1500 × 1,280 隐藏状态──

### 第 4 步:解码器(Étapes 4  décodeur)

24 层 Transformer 解码器自归输出词元──其字节对编码(Byte Pair Encoding,BPE) 词表是GPT-2 词表的超集,加入少量音频专用特殊词元──

### 第 5 步: tâche词元(Étapes 5  jetons de tâche)

Pour contrôler les mots, dites au modèle ce qu'il faut faire:

```
<|startoftranscript|>  <|en|>  <|transcribe|>  <|0.00|>
```

Ou bien:

```
<|startoftranscript|>  <|fr|>  <|translate|>   <|0.00|>
```

模型根据这个约定训练,通过前控制任务──相当于2026年指令微调,但应用于语音──

### 第 6 步:输出(Étapes 6  sortie)

Utilisation de la largeur 5 de la fréquence de recherche et de la probabilité de la fréquence`<|notimestamps|>`词元时,按音频每0.02秒的粒度预测时间──

### Taille de chuchotement

| 模型 | 参数 | 层数 | d_model | 头数 | 显存（fp16） |
|-------|--------|--------|---------|-------|-------------|
| Tiny | 39M | 4 | 384 | 6 | ~1 GB |
| Base | 74M | 6 | 512 | 8 | ~1 GB |
| Small | 244M | 12 | 768 | 12 | ~2 GB |
| Medium | 769M | 24 | 1024 | 16 | ~5 GB |
| Large | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3 | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3-turbo | 809M | 32 | 1280 | 20 | ~6 GB（4 层解码器） |

Le grand-v3-turbo(2024) va réduire le décodeur de 32 niveaux à 4 niveaux ~~解码快8 倍,词错率 ~~Word Error Rate,WER) décomposition insuffisante 1 点── Cette vitesse de promotion fait de Whisper-turbo 成为 2026年实时语音智能体的默认方案──

### C'est pas le cas de la musique.

- Il faut une note de piane.
- Il est en train de se faire un petit tour.`faster-whisper`- Je suis là.`WhisperX`) par le biais de l'activité de la voix (VAD)
- En pratique, il est très efficace de ne pas obtenir de longues distances de plus de 30 secondes, car la traduction du langage humain nécessite rarement de longues distances.

### 2026 (en anglais)

| 任务 | 模型 | 说明 |
|------|-------|-------|
| 英语 ASR | Whisper-turbo, Moonshine | Moonshine 在边缘设备快 4 倍 |
| 多语言 ASR | Whisper-large-v3 | 97 种语言 |
| 流式 ASR | faster-whisper + VAD | 可实现 150 ms 延迟目标 |
| 文本转语音（Text-to-Speech，TTS） | Piper, XTTS-v2, Kokoro | 编码器—解码器模式，形态类似 Whisper |
| 音频与语言 | AudioLM, SeamlessM4T | 同一 Transformer 中组合文本词元与音频词元 |

```figure
n5-mel-decode
```

## 动手实现(Cachez-le)

参见 `code/main.py` Nous ne faisons pas de formation à la chute, mais à la construction de plusieurs lignes de fréquences et de méthodes de formation de tâches.

### 第 1 步: synthèse audio

Il est également utilisé pour la production de la même pièce.

### 第 2 步: simplification à la fréquence des nombres

完整梅尔频谱需要快速里叶变换(Fast Fourier Transform,FFT) ・・・这里使用简化的分与逐能量版本,不依赖 `librosa`Le processus de démonstration:

```python
def frame_signal(x, frame_size=400, hop=160):
    frames = []
    for start in range(0, len(x) - frame_size + 1, hop):
        frames.append(x[start:start + frame_size])
    return frames
```

长 25 ms, 移 10 ms, avec Whisper加窗一致──教学上用逐能量代替梅尔频带──

### 第 3 步: remplir jusqu' à 30 秒( Étape 3: pad jusqu' à 30 s)

Whisper 始终处理 30 秒分块,将频谱图填充或截断到3000 ──

### 第 4 步:构建提示词元(Étapes 4: construire les jetons de prompt)

```python
def whisper_prompt(lang="en", task="transcribe", timestamps=True):
    tokens = ["<|startoftranscript|>", f"<|{lang}|>", f"<|{task}|>"]
    if not timestamps:
        tokens.append("<|notimestamps|>")
    return tokens
```

C'est tout le contrôle de l'interface:

## 实际应用(Utilisez-le)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("meeting.wav", language="en", task="transcribe")
print(result["text"])
print(result["segments"][0]["start"], result["segments"][0]["end"])
```

Plus rapide et plus compatible version OpenAI:

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")
segments, info = model.transcribe("meeting.wav", vad_filter=True)
for s in segments:
    print(f"{s.start:.2f} - {s.end:.2f}: {s.text}")
```

**2026 年何时选择 Whisper：**

- 单模型多语言 ASR。
- Pour les émissions, les émissions sont enregistrées en direct.
- Résultats de recherche/Résultats de recherche

**何时选择其他方案：**

- 边缘端超低延迟流式处理:同等质量下 Moonshine 优于 微笑──
- 需要 <200 ms 的实时对话 AI: utiliser un ASR spécialisé
- Pour le coup, je dois ajouter une note de piano.

## 交付成果(Envoyez-le)

参见 `outputs/skill-asr-configurator.md`◊ Cette compétence est utilisée pour la sélection de modèles ASR ∞

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py` Confirmer 16 kHz、1 seconde de signal dans 10 ms 移下约100 ;30 secondes 约3,000 ──
2. **中等。**- Je veux le faire .`numpy.fft`Construire une structure complète à des fréquences de calcul ⋅ test 80 ⋅ fréquences avec des erreurs de valeur numérique`librosa.feature.melspectrogram(n_mels=80)`Une seule.
3. **困难。**实现流式推理:音频按10秒窗口、2秒重叠分块,逐块运行 微笑,再合并转录──在5分钟播客样本上测量对单次处理的词错率──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 梅尔频谱图（Mel spectrogram） | “音频图像” | 二维表示：一轴为频带，另一轴为时间帧，每格是对数缩放的能量。 |
| 对数梅尔（Log-mel） | “Whisper 看到的内容” | 对梅尔频谱取对数，近似人类对响度的感知。 |
| 帧（Frame） | “一个时间切片” | 25 ms 样本窗口，以 10 ms 步幅重叠。 |
| 任务词元（Task token） | “语音的提示前缀” | 解码器提示词中的 `<\|transcribe\|>` / `<\|translate\|>` 等特殊词元。 |
| 语音活动检测（VAD） | “找到语音” | 在 ASR 前移除静音的门控，大幅降低成本。 |
| 连接主义时序分类（CTC） | “无需对齐的时序分类” | 用于免对齐训练的经典 ASR 损失；Whisper 不使用它。 |
| Whisper-turbo | “小解码器、完整编码器” | large-v3 编码器与 4 层解码器，解码快 8 倍。 |
| Faster-whisper | “生产封装” | 基于 CTranslate2 重新实现，支持 int8 量化，比 OpenAI 参考实现快 4 倍。 |

## 延伸阅读(Profondir la lecture)

- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Susper 论文。
- [OpenAI Whisper 仓库](https://github.com/openai/whisper): référence code et modèle`whisper/model.py`Environ 400 pages, on peut apprendre de la première à la dernière partie du Conv1D, du codeur et du codeur.
- [OpenAI Whisper：`whisper/decoding.py`](https://github.com/openai/whisper/blob/main/whisper/decoding.py): 56 步的束搜索与任务词元逻辑在此,500 行,可完整阅读──
- [Baevski 等（2020）：wav2vec 2.0：语音表示自监督学习框架（wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations）](https://arxiv.org/abs/2006.11477)Le premier est que, dans certains cas, il offre encore les caractéristiques les plus avancées.
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper)Le nombre de produits de la production est de 4,4%.
- [Jia 等（2024）：Moonshine：面向实时转录与语音命令的语音识别（Moonshine: Speech Recognition for Live Transcription and Voice Commands）](https://arxiv.org/abs/2410.15608):2024                                                                                                                                                                                                                                                              
- [HuggingFace 博客：使用 Transformers 微调 Whisper 实现多语言 ASR（Fine-Tune Whisper For Multilingual ASR with Transformers）](https://huggingface.co/blog/fine-tune-whisper)Le traitement de la fréquence et du temps de traitement.
- [HuggingFace 的 `modeling_whisper.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/whisper/modeling_whisper.py)Le programme de formation est basé sur la formation de la formation professionnelle.
