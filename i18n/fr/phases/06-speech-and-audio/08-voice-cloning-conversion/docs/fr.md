# 声克隆与声音转换(Clonage de la voix et conversion de la voix)

> Les voix sont transformées en un autre homme, les voix sont transformées en un autre homme, les voix sont transformées en un autre homme.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(Le problème)

En 2026, l'utilisation de GPU de consommation et de 5 secondes de son est suffisante pour créer de la voix de n'importe qui. ElevenLabs, F5-TTS, OpenVoice v2 et VoiceBox offrent un modèle ou un modèle de son. Cette technologie est aussi bénéfique pour les utilisateurs.

两项密切相关任务:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考音 → The sound says出的音频──
- **声音转换（Voice Conversion，语音侧）：**源音频(A 说 X) + B 的参考声音 → B 说 X 的音频。

Les deux seront divisés en contenu, en discours et en loi, et se réassembleront en un contenu d'une source et en un autre.

Une des clés de la livraison de 2026 est:**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控**Il doit être inséré dans un réseau de distribution de services et refuser de recevoir des informations non autorisées.

## 概念(Le concept)

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**Le codeur de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de langue de

采用者包括 F5-TTS(2024) 、YourTTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 👇

**少样本微调（Few-Shot Fine-Tuning）。**L'équipe de formation de la société de formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de

**声音转换（Voice Conversion，VC）。**Les deux catégories:

- **识别–合成（Recognition-Synthesis）。**Il est également utilisé pour la définition de la différence de langage et de la différence de prononciation.
- **解耦（Disentanglement）。** entraînement de l'auto-éditeur, dans le potentiel de l'espace de la bouteille                                                                                                                                                                                                                                                 

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**VALL-E、VALL-E 2、NaturalSpeech 3、VoiceBox 将音频视为 SoundStream / EnCodec's离散词元, dans ces mots, on entraîne un modèle de grande auto-retour ou de grande correspondance.

### 伦理不是附加功能(Le morceau éthique, pas un boulon)

**水印（Watermarking）。**Perth) et SilentCipher (en 2024) seront environ 1632 places identifiées dans le son, les oreilles humaines ne peuvent pas le percevoir.

**授权门控（Consent Gates）。**Chaque sortie de l'émission doit être liée à un enregistrement de consentement vérifiable, par exemple, le jour de l'édition 2026-04-22 de Rohit.

**检测（Detection）。**AASIST、RawNet2、Wav2Vec2-AASIST 都 provide tester──ASVspoof 2025  Challenge contest public: face à ElevenLabs、VALL-E 2 和 Bark 输出, le taux d'erreur des plus avancés de l'analyseur est de 0,82,3%──

### 2026 年数据(Nombre (2026))

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

Quand la plupart des auditeurs ne peuvent généralement pas exprimer leur ressemblance avec le but.

```figure
sp-voice-factorize
```

## 动手实现(Cachez-le)

### 第 1 步:以识别合成方式分解,main.py 中的纯代码演示(Étapes 1: décomposer avec la reconnaissance-synthèse (démo seulement en code dans main.py))

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念 simple, principalement réalisé en volume`tts_model`Et le rédacteur en chef...

### 第 2 步: avec F5-TTS 零样本克隆(Étape 2: clone à tir zéro avec F5-TTS)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

Les transcriptions doivent être entièrement conformes à la fréquence, ne pas correspondre à la fréquence.

### 第 3 步: avec KNN-VC 转换声音(Étapes 3: conversion vocale avec KNN-VC)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC utilise WavLM 提取源音频与目标池的逐嵌入, réutiliser le voisin le plus proche du groupe de l'objectif pour remplacer chaque source── c'est une méthode non paramétrique, un min.

### 第 4 步:嵌入水印(Étapes 4: incruster une marque d'eau)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约 32位,经 MP3 重编码并加入轻微噪音后仍可检测──

### 第 5 步:授权门控(Étape 5: porte de consentement)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用(Utilisez-le)

2026:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## - Je suis en train de vous dire.

- **参考转录不对齐。**F5-TTS et autres modèles exigent une correspondance complète du texte de référence avec le référencement audio, y compris les points de référence.
- **参考音频有混响。**Réponse: Je suis en train de faire une réaction.
- **情绪不匹配。**Avec un son de référence rapide, tout le monde peut être heureux.
- **语言泄漏。**克隆英语说话人后要求说法语,常仍带有原口音; utiliser un modèle de langage différent (XTTS、VALL-E X) ⋅
- **没有水印。**En août 2026, les livraisons ne sont pas légales dans l'UE.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-voice-cloner.md` Conception contenant des autorisations de contrôle de l'eau, de la qualité et des objectifs de clonage ou de transformation des flux d'eau.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊   ◊ ◊     ◊ ◊   ◊                                                                                                                                                
2. **中等。**Utilisez OpenVoice v2 克隆自己的声音, mesure référence entre le SECS et le Klon,并通过 Whisper 测量字符错误率(Caracter Error Rate,CER) 』
3. **困难。**Pour 20 pièces de production et d'impression de SilentCipher, effectuer 128 kbps MP3

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读(Profondir la lecture)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885)Le premier est le premier.
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)et [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370)Le code de la TTS:
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879): Basé sur la résolution du son
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975): basé sur le changement de voix
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher): 32 places de production
- [ASVspoof 2025 结果](https://www.asvspoof.org/)Le défi de l'équipe de la Commission est de faire face à la situation actuelle.
