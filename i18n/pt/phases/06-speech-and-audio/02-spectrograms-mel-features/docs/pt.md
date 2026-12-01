# 频谱图、梅尔刻度与音频特征(Espectogramas, Mel Scale & Audio Features)

> A rede nervosa não é muito boa para processar diretamente as ondas originais, os gráficos de frequência são mais adequados a elas, os gráficos de frequência são mais adequados para elas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题(O problema)

Uma secção de 10 segundos 16 kHz de freqüência contém 160.000 个浮点, tudo em `[-1, 1]`Interior, com o nome de um cão ou um termo cat  é quase sem relação.

O espectrograma resolveu o problema: ele comprime os detalhes do tempo ignorado pelo sentimento humano (microssegundos) e mantém a estrutura do sentimento em torno de 1025 ms.

O Mél-spectrograma (Mel Spectrogram) é mais adiante. O Mél-spectrograma é um dos principais elementos de aprendizagem de máquinas de voz.

## 概念(O conceito)

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**A configuração típica é de 25 ms 窗、10 ms 移, em 16 kHz 下即400 / 160 个采样点) ・・・`(n_frames, n_freq_bins)`É um tipo de "título".

**对数幅度（Log-Magnitude）。**A amplitude original atravessa 56 个数级──取 `log(|X| + 1e-6)`Ou `20 * log10(|X|)`压缩动态范围── todas as linhas de produção são utilizadas para a amplitude numérica, e não para a amplitude original──

**梅尔刻度（Mel Scale）。**以 Hz por frequência`f` através $m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值 `m`∼1 kHz 以下近似线性,以上近似对数──覆盖 08 kHz 80 个梅尔频率桶是自动语音识别(Automatic Speech Recognition,ASR) 的标准输入──

**梅尔滤波器组（Mel Filterbank）。**Em um conjunto de três angulos de onda em escala de onda, cada onda é o aumento de peso e a amplitude de um barril de frequência de FFT em relação ao outro.

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)`▽ é Whisper、Parakeet 和 SeamlessM4T, também é 2026 ano de uso geral

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**Para fazer o segundo tipo de separação de restantes séries (Discret Cosine Transform, DCT), conservado os primeiros 13 fatos, para se relacionar e comprimir mais.

**分辨率取舍（Resolution Trade）。**FFT 越长, frequência de resolução 越高, mas tempo de resolução 越低.

```figure
spectrogram-window
```

## 动手实现(Construir)

### 第 1 步:对波形分(Passo 1: enquadrar a forma de onda)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

Uma secção de 10 segundos 16 kHz de frequência`frame_len=400, hop=160`时会产生 998 ──

### 第 2 步:Hann 窗(Passo 2: Janela Hann)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

Em FFT, a fuga de frequência causada por uma interrupção de ponto não-zero é eliminada.

### 第 3 步:STFT 幅度(Passo 3: magnitude STFT)

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

Produção ambiental`torch.stft`Ou `librosa.stft`(FFT e dimensionamento)  O ciclo aqui utilizado é para ensino, em`code/main.py`中处理短音频──

### 第 4 步:梅尔波器组(Step 4: mel filterbank)

```python
def hz_to_mel(f):
    return 2595.0 * math.log10(1.0 + f / 700.0)

def mel_to_hz(m):
    return 700.0 * (10 ** (m / 2595.0) - 1)

def mel_filterbank(n_mels, n_fft, sr, fmin=0, fmax=None):
    fmax = fmax or sr / 2
    mels = [hz_to_mel(fmin) + (hz_to_mel(fmax) - hz_to_mel(fmin)) * i / (n_mels + 1)
            for i in range(n_mels + 2)]
    hzs = [mel_to_hz(m) for m in mels]
    bins = [int(h * n_fft / sr) for h in hzs]
    fb = [[0.0] * (n_fft // 2 + 1) for _ in range(n_mels)]
    for m in range(n_mels):
        for k in range(bins[m], bins[m + 1]):
            fb[m][k] = (k - bins[m]) / max(1, bins[m + 1] - bins[m])
        for k in range(bins[m + 1], bins[m + 2]):
            fb[m][k] = (bins[m + 2] - k) / max(1, bins[m + 2] - bins[m + 1])
    return fb
```

- Não .`n_fft=400`时, cobrindo 80                                                                                                                                                                                                                                                            `(80, 201)`- Não, não.`(n_frames, 201)`A amplitude da STFT multiplicada por sua transmissão, obtém `(n_frames, 80)`- Não.

### 第 5 步:对数梅尔特征(Passo 5: log-mel)

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `librosa.power_to_db`(com relação ao valor de referência de regeneração) e`10 * log10(power + eps)`❖ Suspirar usar mais complexo processo de corte e integração, ver it `log_mel_spectrogram`- Não.

### 第 6 步:MFCC(Passo 6: MFCCs)

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

Para cada um dos fatores de execução de DCT, retendo os 13 fatores, obtém-se a MFCC 矩阵── geralmente abandonando o primeiro fator, pois codifica a energia total──

## 实际应用(Use It)

Tecnologia de 2026:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。**Adopção de outras configurações necessitam de provas.

## 2026 anos ainda entrar em produção problemas ((Trampas que ainda enviam em 2026)

- **梅尔维数不匹配。**Treinar com 80 dimensões, pensar com 128 dimensões, vai ficar silencioso e não conseguir.
- **上游采样率不匹配。**Os resultados da análise de dados foram apresentados em uma análise de dados de dados.
- **分贝与对数混淆。**Fosse  requer para a maioria das características, em vez de分贝梅尔特征──某些拥抱脸 流水线会自动检测,自定义代码不会──
- **归一化漂移。**训练时逐语句归结,推理时却使用全局归结.                                                                                                                                                                                                                                                     
- **填充导致泄漏。**Em seu último volume, o volume é de um volume de volume de uma série de volumes.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-feature-extractor.md`                                                                                                                                                                                                                                                              

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`△ é sintetizado de frequência de sinal de frequência de 200 → 4000 Hz), e imprime cada + maximal valor de cada barril de frequência de que se encontra.
2. **中等。**- Não .`n_mels`设为 `{40, 80, 128}`,将 `frame_len`设为 `{200, 400, 800}`, re-operação. A linha de tempo de medição de ponta de banda larga. Qual é o conjunto mais capaz de distinguir os sinais de frequência?
3. **困难。** realização `power_to_db`, em AudioMNIST , em pequeno número de CNN , em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média, em média`ref=max`C) MFCC-13 加一阶差分和二阶差分―― relatório top-1 准确率──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 帧（Frame） | 一个切片 | 输入一次 FFT 的 25 ms 波形片段。 |
| 帧移（Hop） | 步幅 | 相邻帧之间的采样点数；ASR 默认 10 ms。 |
| 窗（Window） | Hann/Hamming 那类东西 | 逐点相乘，让帧边缘逐渐降至零的函数。 |
| 短时傅里叶变换（STFT） | 频谱图生成器 | 分帧加窗后做 FFT，生成时间 × 频率矩阵。 |
| 梅尔（Mel） | 变换后的频率 | 对数感知刻度；`m = 2595·log10(1 + f/700)`。 |
| 滤波器组（Filterbank） | 那个矩阵 | 将 STFT 投影到梅尔频率桶的三角滤波器。 |
| 对数梅尔特征（Log-Mel） | Whisper 的输入 | `log(mel_spec + eps)`；2026 年已标准化。 |
| 梅尔频率倒谱系数（MFCC） | 传统特征 | 对对数梅尔特征做 DCT；13 个去相关系数。 |

## 延伸阅读(Ler mais)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420)O MFCC
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/)O que é que é o "Mel刻度"
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py):阅读参考实现──
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html)- Não .`mfcc`- Não.`melspectrogram`E também a referência das funções de movimento e de janela.
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers): Fação para Parakeet 和 Canary 模型的生产级流水线──
