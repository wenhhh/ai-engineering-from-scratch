# 声音克隆与声音转换(Cloning de voz y conversión de voz)

> 声克隆使用别人的声音朗读你的文本;声音转换保留你所说的内容,而将声音转变为别人的声音. Ambas dependen de la misma descomposición:

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(El problema)

2026 años, el uso de GPU de consumo y 5 segundos de audio está disponible para hacer un clón de alta calidad de cualquier persona. ElevenLabs, F5-TTS, OpenVoice v2 y VoiceBox ofrecen un modelo o un pequeño ejemplar de clón. Esta tecnología puede beneficiar al usuario.

两项密切相关任务:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考声音 → El sonido dice que el sonido
- **声音转换（Voice Conversion，语音侧）：**源音频(A decir X) + B 的参考声音 → B decir X 的音频。

 ambos se desmoronarán en contenido  habla y ley, reorganizando el contenido de una fuente con el de otra fuente como personaje de la conversación

Un elemento clave en el año 2026 es:**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控** La línea de agua debe estar inscrita en el agua, y rechazar el clorón no aprobado.

## 概念(El concepto)

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**Introducir un video de 5 segundos en un modelo de entrenamiento de miles de personas.

采用者包括F5-TTS(2024) 、YourTTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 👇

**少样本微调（Few-Shot Fine-Tuning）。**录制目标声音 530 分钟, realizar un小时低秩适配, en el modelo básico, la calidad de la modalidad es muy baja, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo, el nivel de adaptación es muy bajo y el nivel de adaptación es muy bajo.

**声音转换（Voice Conversion，VC）。**Se trata de:

- **识别–合成（Recognition-Synthesis）。**Utiliza el modelo similar a la auto-identificación de voz para extraer contenido, como la probabilidad de probabilidad de la voz de un idioma o de un idioma, y la probabilidad de la voz de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de un idioma o de otro.
- **解耦（Disentanglement）。** entrenar a sí mismo en el espacio potencial de la botella, separarse del contenido, hablar y hablar, sugerir el tiempo de sustituir el discurso para que se incrustara── menor calidad pero más rápido, AutoVC(2019) y VITS-VC 

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**VALL-E、VALL-E 2、NaturalSpeech 3、VoiceBox 将音频视为 SoundStream / EnCodec's离散词元, en estos términos se entrenan en modelos de auto-regreso o de flujo de compatibilidad.

### 伦理不是附加功能(El poco de ética, no un paralelo)

**水印（Watermarking）。**Perth) con SilentCipher (en 2024) se utilizará en 1632 lugares de audio, los oídos humanos no pueden percibirla.

**授权门控（Consent Gates）。**Cada uno de los productos de Klon debe estar conectado a un registro de consentimiento verificable, por ejemplo, el personal Rohit                                                                                                                                                                                                                                                 

**检测（Detection）。**AASIST、RawNet2、Wav2Vec2-AASIST 都 provide tester──ASVspoof 2025 挑战赛公布:面对ElevenLabs、VALL-E 2 和 Bark 输出, la tasa de error de los mejores examinadores es de 0.82.3%──

### 2026 年数据 (Números (2026))

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

Cuando el altavoz incorpora la similitud cosina, SECS)>0.70 时, la mayoría de los oyentes normalmente no pueden emitir con la diferenciación objetivo.

```figure
sp-voice-factorize
```

## 动手实现(Construirlo)

### Paso 1: descompone con reconocimiento-síntesis (demo de código sólo en main.py))

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念简单, principal realización de la cantidad de`tts_model`Y habla de gente en el ordenador.

### Paso 2: clonación de tiro cero con F5-TTS)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

参考转录必须与音频完全一致,不匹配将破坏对齐.

### 第 3 步:用 KNN-VC 转换声音(Pase 3: conversión de voz con KNN-VC)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC utiliza WavLM 提取源音频与目标池的逐嵌入, reutiliza objetivos池中近邻替换每个源──这是非参数方法,一分钟目标语音即可使用──

### Paso 4: incrustar una marca de agua)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约 32位,经 MP3 重编码并加入轻微噪声后仍可检测──

### 第 5 步:授权门控(Pase 5: puerta de consentimiento)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用(Use It)

Tecnología de 2026:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## 常见陷(Pitras)

- **参考转录不对齐。**F5-TTS etc. Modelo requiere que el texto de referencia se ajuste completamente con el audio de referencia, incluyendo los puntos de referencia.
- **参考音频有混响。**El tiempo se ha convertido en un tiempo de crisis.
- **情绪不匹配。**Con un sonido de referencia rápido, se hará que todos los productos de clón se manifiesten felices.
- **语言泄漏。**克隆英语说话人后要求说法语,常仍带有原口音;使用跨语言模型(XTTS、VALL-E X) ⋅
- **没有水印。**El 8 de agosto de 2026 se iniciaron entregas ilegales en la UE.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-voice-cloner.md` diseño que incluya el control de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊   ◊ ◊     ◊      ◊ ◊                                                                                                                                                                                                         
2. **中等。**Usando OpenVoice v2 克隆 su propia voz, la medida de referencia entre el SECS y el Klon,并通过 Whisper 测量字符错误率(Caracter Error Rate, CER) 』
3. **困难。**Para 20 días de producción de SilentCipher, se realizan 128 kbps MP3 编解码后检测载,报告比特准确率──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读(Lea más)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885): Open Source el más avanzado de los ejemplos de clón.
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)Y [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370)El código de código de TTS:
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879): Basado en la traducción de la voz
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975): Basado en la búsqueda de la voz
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher): se puede utilizar en la producción de 32 位音频水印
- [ASVspoof 2025 结果](https://www.asvspoof.org/): Competición contra los examinadores y los sintetizadores, 2026
