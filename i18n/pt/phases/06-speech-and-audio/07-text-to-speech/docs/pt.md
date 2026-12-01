# 文本转语音: de Tacotron até F5 junto com Kokoro(Text-to-Speech (TTS)  De Tacotron até F5 e Kokoro)

> Automatic语音识别将语音转换为文本,文本转语音则反向将文本转换为语音──2026 年的技术分三部分:文本 → 词元、词元 → 梅特征、梅特征 → 波形── cada parte tem uma forma de escrita adequada para o computador.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 09（序列到序列），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(O problema)

Você tem uma fiatura: por favor, lembre-me a partir de 6 de tarde, de modo a que você possa fazer o seu próprio trabalho. Você também precisa mudar o seu nome, processar o seu código de mistura de entrada.

现代文本转语音(Text-to-Speech,TTS)流水线如下:

1. **文本前端（Text Frontend）。**归一化文本(日期、数字、邮箱),转为音素或子词词元,预测律特征──
2. **声学模型（Acoustic Model）。**文本 → 梅尔频谱图──包括 Tacotron 2(2017)、FastSpeech 2(2020)、VITS(2021)、F5-TTS(2024)、Kokoro(2024)。
3. **声码器（Vocoder）。**梅特征 → 波形──incluindo WaveNet(2016)、WaveRNN、HiFi-GAN(2020)、BigVGAN(2022), bem como depois de 2024

Em 2026, o modelo de expansão e de correspondência de fluxo de extremo em extremo torna os limites entre o modelo sonoro e o codor sonoro obscuros, mas os modelos de pensamento de três partes ainda são adequados para a avaliação.

## 概念(O conceito)

![Tacotron、FastSpeech、VITS 与 F5/Kokoro 的并列比较](../assets/tts.svg)

**Tacotron 2（2017）。**序列到序列(Sequência a sequência,Seq2seq):字符嵌入 → 双向长短期记忆网络(BiLSTM)编码器 → 位置敏感注意力 → 自归 LSTM 解码器输出梅尔── 自归导致速度慢,长文本上不稳定,仍常被引用为基线──

**FastSpeech 2（2020）。**Não-auto-regressão──时长预测器输出每音素对应多少梅尔,一次前向完成,比塔科特龙快10倍──单调对齐会牺牲一些自然度,但已广泛部署──

**VITS（2021）。**通过变分推断,端到端联合训练编码器、基于流的时长建模和 HiFi-GAN 声码器──单模型、高质量,是20222024年主导的开源 TTS──变体包括YourTTS(多说话人零样本) 和XTTS v2(2024,Coqui)──

**F5-TTS（2024）。**Baseada em fluxo de correspondência (Flow Matching) de expansão Transformer, apenas em 5 segundos referência

**Kokoro（2024）。**O modelo é o modelo de desenvolvimento de um sistema de processamento de computadores (CPU) com capacidade de operação de 8200 milhões de parâmetros.

**OpenAI TTS-1-HD、ElevenLabs v2.5、Google Chirp-3。**商业最先进方案──ElevenLabs v2.5 的情绪标签([ sussurrando],低声说;[ rir], rir]说) 和角色声音在 2026 年有声书制作中占主导──

### 声码器演进(Vocoder evolução)

| 年代 | 声码器 | 延迟 | 质量 |
|-----|---------|---------|---------|
| 2016 | WaveNet | 仅离线 | 发布时最先进 |
| 2018 | WaveRNN | 约实时 | 良好 |
| 2020 | HiFi-GAN | 100× 实时 | 接近人声 |
| 2022 | BigVGAN | 50× 实时 | 可泛化到不同说话人与语言 |
| 2024 | SNAC、DAC（神经编解码器） | 与自回归模型集成 | 离散词元、比特效率高 |

Até 2026, a maioria dos modelos TTS já está em fase de desenvolvimento, tornando-se um modelo interno.

### 评估(Evaluation)

- **平均意见分（Mean Opinion Score，MOS）。**A taxa de quantidade de 15%, ainda é o padrão de ouro, mas a velocidade é lenta.
- **比较平均意见分（Comparative MOS，CMOS）。**Comparado com a preferência de A e B, o único marcador pode ser obtido em um espaço de confiança mais estreito.
- **UTMOS、DNSMOS。**无参考 神经网络 MOS 预测器, para classificação
- **通过 ASR 计算字符错误率（Character Error Rate，CER）。**O TTS é um sistema de transferência de dados, que é um sistema de transferência de dados.
- **说话人嵌入余弦相似度（Speaker Embedding Cosine Similarity，SECS）。**衡量声音克隆质量──

2026  LibriTTS test-clean dados:

| 模型 | UTMOS | CER（通过 Whisper） | 大小 |
|-------|-------|-------------------|------|
| 真实录音 | 4.08 | 1.2% | — |
| F5-TTS | 3.95 | 2.1% | 3.35 亿 |
| XTTS v2 | 3.81 | 3.5% | 4.7 亿 |
| VITS | 3.62 | 3.1% | 2500 万 |
| Kokoro v0.19 | 3.87 | 1.8% | 8200 万 |
| Parler-TTS Large | 3.76 | 2.8% | 23 亿 |

```figure
sp-tts-stack
```

## 动手实现(Construir)

### 第 1 步:将输入转换为音素(Passo 1: fonemize input)

```python
from phonemizer import phonemize
ph = phonemize("Hello world", language="en-us", backend="espeak")
# 'həloʊ wɜːld'
```

音素是通用桥梁──质量低于VITS 水平的模型,应避免直接输入原文──

### 第 2 步:运行 Kokoro,2026 年的 CPU 默认选择(Passo 2: executar Kokoro (2026 CPU de padrão))

```python
from kokoro import KPipeline
tts = KPipeline(lang_code="a")  # "a" = American English
audio, sr = tts("Please remind me to water the plants at 6 pm.", voice="af_bella")
# audio: float32 tensor, sr=24000
```

- O que é o "Casa de Transporte"?

### 第 3 步:运行带声音克隆的F5-TTS(Passo 3: executar F5-TTS com clonagem de voz)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="my_voice_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please remind me to water the plants.",
)
```

传入 5 秒参考片段及其转录文本, F5 会克隆律与音色──

### 第 4 步: desde zero construir HiFi-GAN 声码器(Passo 4: Vocoder HiFi-GAN a partir do zero)

 Complete realization too big, incapacidade de inserir no script do programa, mas estrutura como segue:

```python
class HiFiGAN(nn.Module):
    def __init__(self, mel_channels=80, upsample_rates=[8, 8, 2, 2]):
        super().__init__()
        # 4 upsample blocks, total 256x to go from mel-rate to audio-rate
        ...
    def forward(self, mel):
        return self.blocks(mel)  # -> waveform
```

                                                                                                                                                                                                                                                              `hifi-gan`倉庫或nvidia-NeMo 预训练检查点即可──

### 第 5 步:完整流水线,伪代码(Passo 5: o oleoduto completo (pseudo-código))

```python
text = "Please remind me at 6 pm."
phones = phonemize(text)
mel = acoustic_model(phones, speaker=alice)      # [T, 80]
wav = vocoder(mel)                                # [T * 256]
soundfile.write("out.wav", wav, 24000)
```

## 实际应用(Use It)

Tecnologia de 2026:

| 情况 | 选择 |
|-----------|------|
| 实时英语语音助手 | Kokoro（CPU）或 XTTS v2（GPU） |
| 根据 5 秒参考音频克隆声音 | F5-TTS |
| 商业角色声音 | ElevenLabs v2.5 |
| 有声书旁白 | ElevenLabs v2.5 或微调 XTTS v2 |
| 低资源语言 | 在 5–20 小时目标语言数据上训练 VITS |
| 表现力 / 情绪标签 | ElevenLabs v2.5 或微调 StyleTTS 2 |

截至2026年,开源领先选择是:**质量选 F5-TTS，效率选 Kokoro** excepto para a investigação histórica, não é necessário recusar o Tacotron

## 常见陷(Pitfalls)

- **没有文本归一化器。**Dr. Smith中的 Dr. 读作 Doctor(博士)还是 Drive(道路)?2026读作 vinte e vinte e seis 还是两零两六?在音素转换之前归归一化。
- **词表外专有名词（Out-of-Vocabulary，OOV）。**Ghumare会被读成高yu-mair?为未知词元提供字素到音素模型作为回归──
- **削波（Clipping）。**O som do sistema de som é muito pequeno, mas, se for o caso, o volume de som é muito pequeno.`np.clip(wav, -1, 1)`- Não.
- **采样率不匹配。**Kokoro 输出 24 kHz, 下游要求 16 kHz, deve ser re-aprovado, caso contrário ocorrerá confusão.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-tts-designer.md`◊ para determinados sons、延迟与语言目标设计 TTS 流水线──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`                                                                                                                                                                                                                                                              
2. **中等。**Instal Kokoro, com som.`af_bella`Com`am_adam`合成同句,比较音频时长与主观质量──
3. **困难。**Regista o seu próprio 5 segundos de referência, usando o F5-TTS 克隆, relatório referência音频与克隆输出之间的SECS──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 音素（Phoneme） | 声音单位 | 抽象语音类别；英语 ARPABet 有 39 个。 |
| 时长预测器（Duration Predictor） | 每个音素持续多久 | 非自回归模型的输出，即每个音素对应的整数帧数。 |
| 声码器（Vocoder） | 梅尔特征 → 波形 | 将梅尔频谱图映射为原始采样点的神经网络。 |
| HiFi-GAN | 标准声码器 | 基于生成对抗网络，2020–2024 年占主导。 |
| 平均意见分（MOS） | 主观质量 | 人工评分者给出的 1–5 分平均意见分。 |
| 说话人嵌入余弦相似度（SECS） | 声音克隆指标 | 目标与输出说话人嵌入的余弦相似度。 |
| F5-TTS | 2024 年开源最先进方案 | 流匹配扩散，支持零样本克隆。 |
| Kokoro | CPU 英语领先方案 | 8200 万参数模型，Apache 2.0。 |

## 延伸阅读(Ler mais)

- [Shen 等（2017）：Tacotron 2 论文](https://arxiv.org/abs/1712.05884):序列到序列基线──
- [Kim、Kong、Son（2021）：VITS 论文](https://arxiv.org/abs/2106.06103)Baseado no modelo de extremo a extremo.
- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885)O programa é o mais avançado.
- [Kong、Kim、Bae（2020）：HiFi-GAN 论文](https://arxiv.org/abs/2010.05646):2026 ano ainda está em depósito de código de voz.
- [Hugging Face 上的 Kokoro-82M 模型](https://huggingface.co/hexgrad/Kokoro-82M):2024 年适合 CPU 的英语 TTS──
