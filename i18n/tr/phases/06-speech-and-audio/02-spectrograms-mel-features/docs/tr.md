# 频谱图、梅尔刻度与音频特征(Spectrograms, Mel Scale & Audio Features)

> Neural net, orijinal dalga şekillerini doğrudan işlemeyi beceremez, frekans çizelgesi daha uygun, frekans çizelgesi daha da ilerliyor.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题(Problem)

Bir bölüm 10 saniye 16 kHz ses frekansı 160.000 浮点,都在`[-1, 1]`İç,  köpek çağır veya  sözcüğ cat  etiketleri neredeyse hiçbir ilişkisi yoktur.

频谱图 (Spectrogram) bu sorunu çözdü: İnsan algısının göz ardı ettiği zaman ayrıntılarını sıkıştırır (microsekonda 动), algının dikkatli yapısını korur (~ 10~25 ms'lik bir zaman penceresinde hangi frekansların daha yüksek enerjiye sahip olduğu belirlenir).

梅尔频谱图 (Mel Spektrogram) Daha da ileri. İnsanın yüksek sesle ilgili algılama karşılığı: 100 Hz ile 200 Hz arasında eşitlik mesafesinin                                                                                                                                                                                                                                           

## 概念(Konsep)

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**Genel ayar: 25 ms 窗、10 ms 移, 16 kHz 下即 400 / 160 个采样点) ・・・每乘以窗函数(默认 Hann;Hamming'in取舍略有不同),再做快速里叶变换(Fast Fourier Transform,FFT) ・・・`(n_frames, n_freq_bins)`Çeviri: Çeviri:

**对数幅度（Log-Magnitude）。**Orijinal boyut 5  6 个量级跨越.`log(|X| + 1e-6)`Ya da`20 * log10(|X|)`压缩动态范围── tüm üretim 流水线都使用数幅度而非原始幅度──

**梅尔刻度（Mel Scale）。**HZ olarak frekans`f`- Evet .$m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值 `m`△1 kHz Aşağıdaki yakınlıklı △2 △8 kHz'i kaplayan 80 ∼4 frekanslı bardaklar otomatik dil tanıma (Automatic Speech Recognition, ASR) standart girişidir.

**梅尔滤波器组（Mel Filterbank）。**Bu nedenle, bu metinlerin birçoğu, bir dizi metin ve bir dizi metin ile bir dizi metin ile bir dizi metin ile bir dizi metin ile bir dizi metin ile bir araya gelmiştir.

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)`▽ It is Whisper、Parakeet 和 SeamlessM4T'nin giriş, aynı zamanda 2026 yılı genel olarak kullanılan ses frekansının ön端──

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**Bu, yaklaşık 2015 yılına kadar, doğrudan konvulsiyonsel sinir ağı (CNN) ve Transformer (Transformer) tarafından kullanılır.

**分辨率取舍（Resolution Trade）。**FFT 越长,频率分辨率越高,但时间分辨率越低──音频机器学习默认采用25 ms / 10 ms;音乐用50 ms / 12.5 ms;瞬态检测(鼓点、爆破音) 5 ms / 2 ms──

```figure
spectrogram-window
```

## 动手实现(Build It)

### 第 1 步:对波形分(Adım 1: dalga şeklini çerçeve)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

Bir bölüm 10 saniye 16 kHz 音频在`frame_len=400, hop=160`998 ──

### 第 2 步:Hann 窗(Adım 2: Hann penceresi)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

FFT'de ön-üst elementlerin aşamasında, non-zero-end nokta kesimi nedeniyle oluşan frekans sızıntılarını ortadan kaldırmak

### 第 3 步:STFT 幅度(Adım 3: STFT büyüklüğü)

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

生产环境使用 `torch.stft`Ya da`librosa.stft`(Dünya aşamasında FFT ve ölçümsellik kullanılır)`code/main.py`Çekilme.

### 第 4 步:梅尔波器组(Adım 4: mel filterbank)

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

- Evet .`n_fft=400`时, 8 kHz kapsamında 80 梅尔 frekanslı bir küre oluştu `(80, 201)`- Ben de öyleyim.`(n_frames, 201)`STFT'in genişliği, çarpı olarak, dönüştürülür.`(n_frames, 80)`- Evet.

### 第 5 步:对数梅尔特征(Adım 5: log-mel)

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括 `librosa.power_to_db`(referans değerinin yeniden birleştirilmesine göre)`10 * log10(power + eps)`❖ Şapışmak daha karmaşık kesim ve birleşim süreci kullanmak, gör`log_mel_spectrogram`- Evet.

### 第 6 步:MFCC(Adım 6: MFCCs)

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

DCT'yi gerçekleştiren her bir sayı için, önceki 13 faksı kalırsa, MFCC'nin 矩阵ı elde edilir. Genellikle ilk faksı terk edilir, çünkü tüm enerjileri kodlar.

## 实际应用(Use It)

2026 yılının teknolojisi:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。**Diğer konularda da kanıt verilmesi gerekiyor.

## 2026 yılında hâlâ üretim sorunları olacak.

- **梅尔维数不匹配。**訓練 80 维,推理 128 维,会静默失败──两端都记录特征形状──
- **上游采样率不匹配。**22.05 kHz Aşağı hesaplama Merit Özellikleri 16 kHz Aşağı farklıdır.
- **分贝与对数混淆。**Şapışmak                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- **归一化漂移。**訓練時逐语句归一化,推理時却使用全局归一化──这种生产故障会使词错误率 (Közet Hata Sınıfı, WER) 翻倍──
- **填充导致泄漏。**Son son ses sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, son sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, sesleri, ses

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-feature-extractor.md` Bu beceri belirli hedef model seçimi özellik türleri, lım sayı, lım ve rım ve rım ve rımı biçimleri için 

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                       
2. **中等。**- Ben de .`n_mels`设为 `{40, 80, 128}`,将 `frame_len`设为 `{200, 400, 800}`, yeniden çalıştırılmak. Zamanın üzerinde ölçümler yaparak en iyi sinyalleri hangi kombinasyon ayırt edebilir?
3. **困难。** gerçekleştirmek `power_to_db`, AudioMNIST'te küçük CNN sınıflandırma makinesi ile üç tür giriş karşılaştırma ASR 准确率:`ref=max`C) MFCC-13 加一阶差分和二阶差分── rapor top-1 准确率──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420):MFCC 论文。
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/)Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez: Merkez:
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py)Bu da bir başarı.
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html)- ...`mfcc`- Evet.`melspectrogram`Ve 移和窗函数'ın referansı
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers):面向 和 模型的生产级流水线──
