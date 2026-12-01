# Sous-titres:架构与微调(Sous-titres  Architecture & Fine-Tuning)

> Whisper est une fenêtre de 30 secondes Transformer 编码器 解码器, en 680.000小时多语言弱监督音频文本对上训练── un modèle de reconnaissance automatique de langages en 2026 qui prend en charge plusieurs tâches, en 99 langues.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Le problème)

OpenAI a publié Whisper en septembre 2022. Il s'agit du premier modèle de reconnaissance automatique du langage à être livré sous forme de outil en cours de production.

Mais vous ne pouvez pas toujours mettre le murmure comme une ligne de flux de l'eau dans la boîte noire.

1. C'est ce qu'il est à l'intérieur.
2. Comment faire pour entrer correctement dans le bloc ?
3. Qu'est-ce qui est nécessaire, et comment est-ce que c'est possible ?

## 概念(Le concept)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 Transformer 编码器 解码器。

- 输入30 秒对数梅尔频谱图,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`Le grand-v3 est 32 couches, 1280 dimensions, 20 têtes.
- 解码器:`N`个 Les blocs de transformateur, comprenant l'attention de l'effet et l'attention de la sortie du codeur, sont les mêmes en taille que le codeur.
- 输出: dans le contenu de 51,865 个词元的词表上生成字节对编码(Byte-Pair Encoding,BPE)词元。

Le grand-v3 a 15,5 milliards de paramètres. Le décodeur Turbo va être réduit de 32 niveaux à 4 niveaux, la retardation est réduite de 8 fois, le taux d'erreur de mots ne se réduit pas à 1%.

**提示词格式（Prompt Format）。**Whisper est un modèle de tâches multiples, à travers un modèle de tâches spécifiques:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`: langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence, langage de référence.
- `<|transcribe|>`Ou `<|translate|>`: tâche de l'étiquette, avec le langage source transcription, ou le traduire en anglais.
- `<|notimestamps|>`Le temps, le rythme, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps, le temps.

提示词让一个模型执行多种任务──把 `<|en|>`改为 `<|fr|>`Il est en français.

**30 秒窗口（30-Second Window）。**Toutes les opérations sont fixées sur une fenêtre de 30 secondes, longs-télécharges, courts-télécharges.

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`, statistique provient de Whisper 自身训练语料──你*必须* utiliser Whisper 的预处理(`whisper.audio.log_mel_spectrogram`), et non `librosa.feature.melspectrogram`Il y a une autre.

### 2026 années de changements (variantes en 2026)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### - Je suis un peu dégoûté.

Le processus standard de l'année 2026:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. Utilisation `generate_with_loss`Réfléchissez`transformers.Seq2SeqTrainer`Il y a une autre.
3. 参数高效方法: dans le niveau de l'attention `q_proj`- Je suis là.`k_proj`- Je suis là.`v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU 内存需求降至1/4,WER 代价小于0.3──
4. Les données ne sont pas suffisantes pour le codeur, seulement pour le codeur.
5. Utilisation de Whisper 自带分词器和提示词格式,绝不替换分词器──

社区结果: avec 20 小时医疗口述微调 Medium, WER sur le terme médical de 12% à 4,5%; avec 4 小时冰岛语微调 Turbo, WER de 18% à 6%。

```figure
sp-asr-attention
```

## 动手实现(Cachez-le)

### 第 1 步: directe运行 Souspirer( Étape 1: exécuter Souspirer hors de la boîte)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe(
    "clip.wav",
    language="en",
    task="transcribe",
    temperature=0.0,
    condition_on_previous_text=False,  # prevents runaway repetition
)
print(result["text"])
for seg in result["segments"]:
    print(f"[{seg['start']:.2f}–{seg['end']:.2f}] {seg['text']}")
```

应始终覆盖的关键默认值:`temperature=0.0`(en anglais seulement, 0.0 → 0.2 → 0.4 ... de la chaîne de retour)`condition_on_previous_text=False`(prévenir la classe de l'esprit) et `no_speech_threshold=0.6`Je suis en train de vous dire:

### 第 2 步:长音频分块(Étapes 2: coupé en morceaux de forme longue)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX  augmenté trois fonctions: 1) Silero 语音活动检测(Voice Activity Detection, VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过`pyannote.audio`Faire parler à un autre (diarisation) ⋅ Il est l'outil principal de production de transmissions en 2026 ⋅

### 第 3 步: avec LoRA 微调(Étapes 3: afin de régler avec LoRA)

```python
from transformers import WhisperForConditionalGeneration, WhisperProcessor
from peft import LoraConfig, get_peft_model

model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-large-v3-turbo")
lora = LoraConfig(
    r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"],
    lora_dropout=0.1, bias="none", task_type="SEQ_2_SEQ_LM",
)
model = get_peft_model(model, lora)
# model.print_trainable_parameters()  -> ~3M trainable / 809M total
```

随后使用标准 Trainer 循环,每 1000 步保存检查点,在留出集上使用词错率(Word Error Rate,WER) 评估──

### 第 4 步:查看每层学到了什么(Étapes 4: inspecter ce que chaque couche apprend)

```python
# Grab cross-attention weights during decode to see what the decoder attends to.
with torch.inference_mode():
    out = model.generate(
        input_features=features,
        return_dict_in_generate=True,
        output_attentions=True,
    )
# out.cross_attentions: layer × head × step × src_len
```

Avec la visualisation de l'image, vous verrez le décodeur étape par étape à la façon dont le codeur se forme en face de l'angle.

## 实际应用(Utilisez-le)

2026:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) est le processeur + GPU le plus rapide de l'année 2026 推理运行时,比原版快4倍,输出相同──

## 2026 années encore entrer en production problèmes(Pages qui sont encore expédiés en 2026)

- **静音上产生幻觉文本。**Les données de formation de l'écriture de Whisper incluent: 感谢观看!、请订阅!和歌词──调用前始终使用 VAD门控──
- **`condition_on_previous_text` 级联。**Une fois que la pollution est apparue, la fenêtre est mise en place.`False`Il y a une autre.
- **短片段填充。**2 secondes de temps de chargement jusqu'à 30 secondes de retard, le dernier temps de chargement est de 30 secondes.`pad=False`Ou bien, il y a des choses à faire.
- **错误的梅尔统计量。**Utiliser des caractéristiques de la bibliothèque et non des sons de chuchotement, produira des sorties approximatives.`whisper.audio.log_mel_spectrogram`Il y a une autre.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-whisper-tuner.md`◊ Pour un domaine déterminé de conception

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`︎ Il s'agit de Whisper 风格提示词分词, calcul解码的形状预算,并印印 10 分钟音频的分块计划──
2. **中等。**Montage`faster-whisper`, Transcription 10 minutes播客, avec une traduction artificielle comparée à WER.`language="auto"`Avec une obligation`language="en"`Il y a une autre.
3. **困难。**Utiliser le visage en étreignant`datasets`, choisir Whisper non excellent dans les langues de l'Ouest, en 2 heures de données sur l'utilisation de la LRA 微调 Medium 两轮, rapport WER 变化。

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(Profondir la lecture)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356): original architecture et programme de formation
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 étages de déchiffrement, 8 fois accélération.
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747)Le langage est le langage de la langue.
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): Basé sur CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper): Standard LoRA / 全量微调教程。
