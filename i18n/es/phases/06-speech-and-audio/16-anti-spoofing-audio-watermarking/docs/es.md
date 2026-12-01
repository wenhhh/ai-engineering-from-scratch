# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(Voice Anti-Spoofing & Audio Watermarking  ASVspoof 5, AudioSeal, WaveVerify)

> La velocidad de entrega de los clones de sonido superó la de protección. En 2026, el sistema de producción de sonidos necesita dos cosas: distinguir entre los comprobadores de sonidos reales y falsos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## 问题(El problema)

Tres tipos de protección:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5) 是黄金标准──
2. **音频水印（Audio Watermarking）。**En la generación de sonido en el canal de radio, el sistema de detección de señales de radio está disponible para la selección de sonidos.
3. **可信来源证明（Authenticated Provenance）。**Se trata de un proyecto de investigación que se desarrolla en el ámbito de la información y de la información.

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026 年两者都需要──

## 概念(El concepto)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### ASVspoof 5:20242025年基准(ASVspoof 5  el índice de referencia 2024-2025)

Las siguientes son las principales variaciones en comparación con la versión anterior:

- **众包数据**, ya no es el estudio de la cámara, más cerca de la realidad.
- **约 2000 名说话人**, previo alrededor de 100 nombres.
- **32 种攻击算法。**文本转语音、声音转换和对抗扰动──
- **两条赛道。**La Comisión Europea ha aprobado el proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE) de la protección de los animales y de los animales.

Los Estados Unidos de América 5 últimos avances, etc. Taxa de error de alrededor del 7.23%; los Estados Unidos de América de América del pasado 2019 LA fue del 0.42%── en la implementación real, la tasa de error de espera para el medio ambiente natural es del 510%──

### AASIST 与 RawNet2:检测模型家族(AASIST y las familias de modelos de detección RawNet2 )

**AASIST**(2021, continuada hasta 2026): la atención a la frecuencia de las señales es el primer programa de la actual misión de medidas de lucha de los Estados Unidos (ASPF 5).

**RawNet2。**La red de la red de los nervios (TDNN) se ha desarrollado de forma más simple.

**NeXt-TDNN 加自监督学习（SSL）特征。**2025 变体:ECAPA 风格、WavLM 特征和焦点损失, en ASVspoof 2019 LA alcanzó el 0,42% 等误差率──

### AudioSeal: el signo de agua 2024 por defecto)

Meta de **AudioSeal**(en inglés) (en inglés)

- **局部定位。**En 16 kHz , la resolución de la imagen se reduce a 16000 segundos .
- **生成器与检测器联合训练。**El aprendizaje de los detectores se encuentra en el proceso de aumento de la velocidad.
- **稳健。**经 MP3 / AAC 压缩,均衡, ±10% 变速,混入 +10 dB
- **快速。**La velocidad de funcionamiento del detector es 485 veces más rápida que la de WavMark.
- **容量。**Cada frase puede ser emplazada en 16 bits de carga, codificar el modelo de identificación, generar tiempo, identificar el usuario.

### WavMark (WavMark)

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒──

- La búsqueda de violencia es lenta.
- Se puede eliminar el ruido alto o el MP3
- No se adapta a la realidad.

### Se ha creado una nueva plataforma de investigación para la investigación de la tecnología de la información.

针对 AudioSeal's weaknesses, especialmente tiempo cambio (反转、变速) ⋅ utilizando generadores y expertos en la combinación de características y de la modulación lineal (FiLM) ⋅ Mixture-of-Experts, MoE) ⋅ examinador ⋅ en los ataques estándar con AudioSeal ⋅ equivalente, también puede procesar tiempo edit⋅

### 攻击者利用的缺口(La brecha que los adversarios explotan)

AudioMarkBench señala:音高偏移下, todos los registros de agua tienen un porcentaje de recuperación de precisión inferior a 0.6, lo que indica que el registro de agua se ha eliminado casi por completo.**音高偏移是通用攻击。**En 2026 no hay agua en la tierra que pueda resistir completamente las modificaciones, por lo que se necesita también AASIST 检测。

### C2PA y Iniciativa de autenticidad de contenido

No es una tecnología de aprendizaje automático, sino un formato simple. Los archivos de audio llevan un código de código de los usuarios, pero los usuarios pueden volver a editar y deshacerse de los datos.

```figure
v4-audio-watermark
```

## 动手实现(Construirlo)

### Paso 1: un simple detector de características espectrales (juego))

```python
def spectral_rolloff(spec, percentile=0.85):
    cum = 0
    total = sum(spec)
    if total == 0:
        return 0
    threshold = total * percentile
    for k, v in enumerate(spec):
        cum += v
        if cum >= threshold:
            return k
    return len(spec) - 1

def is_suspicious(audio):
    spec = magnitude_spectrum(audio)
    rolloff = spectral_rolloff(spec)
    return rolloff / len(spec) > 0.92
```

合成语音常具有异常平坦的高频能量──生产检测使用AASIST,而不是 este código, pero直觉成立──

### Paso 2: AudioSeal embed + detectar)

```python
from audioseal import AudioSeal
import torch

generator = AudioSeal.load_generator("audioseal_wm_16bits")
detector = AudioSeal.load_detector("audioseal_detector_16bits")

audio = load_wav("generated.wav", sr=16000)[None, None, :]
payload = torch.tensor([[1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0]])
watermark = generator.get_watermark(audio, sample_rate=16000, message=payload)
watermarked = audio + watermark

result, decoded_payload = detector.detect_watermark(watermarked, sample_rate=16000)
# result: float in [0, 1] — probability of watermark presence
# decoded_payload: 16 bits; match against embedded payload
```

### 第 3 步:等错误率评估(Pase 3: evaluación  EER)

```python
def eer(real_scores, fake_scores):
    thresholds = sorted(set(real_scores + fake_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in fake_scores if s >= t) / len(fake_scores)
        frr = sum(1 for s in real_scores if s < t) / len(real_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

### 第 4 步: producción集成(4o paso: la integración de la producción)

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

Cada uno de ellos tiene un nombre que se refiere a la organización de la organización.

## 实际应用(Use It)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## 常见陷(Pitras)

- **加水印却从不运行检测器。**无意义──将检测器放入持续集成(CI)──
- **检测未经校准。**En los Estados Unidos, los entrenamientos de los asistentes se han adaptado, la tasa de precisión ha disminuido, y los entrenamientos de los asistentes han sido reducidos en su propio campo.
- **音高偏移缺口。**强烈变调移除多数水印, necesita inspección de regreso.
- **剥离元数据后重新托管。**El código es fácil de superar C2PA, siempre a la vez se incorpora a la codificación y la comprensión de la capa de seguridad.
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-spoof-defender.md`◊ para el desarrollo de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la aplicación de la lengua, la información, la información y la información.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, en sintetizado audio utilizar ensayos de ensayo y ensayo de ensayo de la imprenta de inmersión, ensayo.
2. **中等。**Instalación`audioseal`, en TTS 输出嵌入 16 位载荷并重新解码──用噪音破坏音频,测量比特恢复准确率──
3. **困难。**En ASVspoof 2019 LA 上微调 RawNet2 或 AASIST,测量等错误率──再测试留出的 F5-TTS 生成片段,观察分布外(Out-of-Distribution,OOD)检测如何退化──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读(Lea más)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825)Ahora mismo.
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264)El programa de trabajo de la Comisión
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150)El tiempo de la guerra de los Estados Unidos
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200):最先进检测骨干──
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf)El estudio de la salud y la salud
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html):: origen en el formato de la lista
