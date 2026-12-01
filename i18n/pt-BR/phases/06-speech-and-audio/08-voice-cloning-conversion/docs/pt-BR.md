# 声克隆与声音转换(Cloning de voz e conversão de voz)

> O som é transformado em um texto, o som é transformado em um texto, o som é transformado em outro.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(O problema)

Em 2026, o uso de GPU de nível de consumo e 5 segundos de som foi feito para criar um som de alta qualidade. ElevenLabs, F5-TTS, OpenVoice v2 e VoiceBox fornecem um modelo zero de um único bloco. Esta tecnologia também pode ser utilizada para o usuário.

两项密切相关任务:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考音 → The sound says out音频──
- **声音转换（Voice Conversion，语音侧）：**源音频(A 说 X) + B 的参考声音 → B 说 X 的音频。

 ambos serão deformados em conteúdo  conversação e pessoa  lei, reorganizando o conteúdo de uma fonte com o de outra fonte como pessoa  conversação

Um dos principais requisitos para a entrega de 2026 é:**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控**流水线必须嵌入不可听水印,并拒绝未经同意的克隆──

## 概念(O conceito)

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**Introdução de 5 segundos em modelos de treinamento de milhares de conversas.

采用者包括 F5-TTS(2024) 、YourTTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 。

**少样本微调（Few-Shot Fine-Tuning）。**录制目标声音 530 分钟, para o modelo base realizar um小时低秩适配(Low-Rank Adaptation,LoRA)

**声音转换（Voice Conversion，VC）。**Divisão:

- **识别–合成（Recognition-Synthesis）。**Usar modelos similares a auto-identificação de voz para obter conteúdo (como:                                                                                                                                                                                                                                                      
- **解耦（Disentanglement）。** training self-editor, in bottle's potential space separation content、 talk talk and 律, 推理时替换 talk and 的人嵌入──质量较低但更快,AutoVC(2019) 和VITS-VC 变体采用它──

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**VALL-E、VALL-E 2、NaturalSpeech 3、VoiceBox 将音频视为 SoundStream / EnCodec's离散词元,在这些词元上训练大型自归归或流匹配模型──短提示词下质量与ElevenLabs 相当──

### 伦理不是附加功能(O pouco ético, não um paralelo)

**水印（Watermarking）。**Perth) e SilentCipher (em 2024) serão aproximadamente 1632 bits de identificação embutidos em um som, que os ouvidos humanos não podem perceber.

**授权门控（Consent Gates）。**Cada um dos blocos de saída deve estar ligado a registros de consentimento verificáveis, por exemplo, o próprio Rohit em 2026-04-22  autorizou este som para uso em X uso──

**检测（Detection）。**AASIST、RawNet2、Wav2Vec2-AASIST 都 provide tester──ASVspoof 2025  desafios concurso公布: face face face ElevenLabs、VALL-E 2 和 Bark 输出, taxa de erro de etc. dos testadores mais avançados é de 0,82,3%──

### 2026 年数据(Números (2026))

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

Quando o alto-falantes são capazes de fazer uma comparação com os outros, a maioria dos ouvintes geralmente não consegue fazer uma comparação com o objetivo.

```figure
sp-voice-factorize
```

## 动手实现(Construir)

### 第 1 步:以识别合成方式分解,main.py 中的纯代码演示(Passo 1: descomponha com reconhecimento-síntese (só em código em main.py))

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念简单, principalmente realização de volume em `tts_model`E o meu amigo está a escrever.

### 第 2 步: usando F5-TTS 零样本克隆(Passo 2: clone de tiro zero com F5-TTS)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

参考转录必须与音频完全一致,不匹配将破坏对齐──

### 第 3 步:用 KNN-VC 转换声音(Step 3: conversão de voz com KNN-VC)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC utiliza WavLM 提取源音频与目标池的逐嵌入, reutilize目标池中近邻替换每个源── é um método não-parametral, um minuto de objetivo语音即可使用──

### 第 4 步:嵌入水印(Passo 4: inclui uma marca de água)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约 32位,经 MP3 重编码并加入轻微噪声后仍可检测──

### 第 5 步:授权门控(Passo 5: porta de consentimento)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用(Use It)

Tecnologia de 2026:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## 常见陷(Pitfalls)

- **参考转录不对齐。**F5-TTS etc. Modelo requer que o texto de referência seja totalmente adequado ao rádio de referência, incluindo os pontos de referência.
- **参考音频有混响。**O que é que é que é?
- **情绪不匹配。**Usando um som de referência rápido, fará com que todas as exportações sejam mostradas felizes.
- **语言泄漏。**克隆英语说话人后要求说法语,常仍带有原口音;使用跨语言模型(XTTS、VALL-E X) 』
- **没有水印。**A partir de agosto de 2026 não é possível entregar legalmente na UE.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-voice-cloner.md` Design contendo o controle de potência, a impressão de água e o objetivo de qualidade de clonagem ou transformação de fluxo de água.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`◊ através do cálculo dos dois                                                                                                                                                                                                                                                            
2. **中等。**Usando OpenVoice v2 克隆自己的声音,测量参考与克隆之间的SECS,并通过Whisper 测量字符错误率(Caracter Error Rate,CER) 』
3. **困难。**Para 20 unidades de produção, em especial SilentCipher, em 128 kbps MP3

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读(Ler mais)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885)A primeira é a "Colour".
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)和 [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370)O que é que se passa?
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879)A partir de um ponto de vista de que a palavra é "tradução".
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975): Based on检索的声音转换──
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher):: Pode ser utilizado na produção de 32 位音频水印
- [ASVspoof 2025 结果](https://www.asvspoof.org/)A competição de testeiros e sintetizadores, 2026
