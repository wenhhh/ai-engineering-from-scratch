# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(Audio Evaluation  WER, MOS, UTMOS, MMAU, FAD, y los cuadros de clasificación abiertos)

> 无法衡量,就无法交付──本课列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx)、文本转语音(MOS、UTMOS、SECS、ASR 往返词错误率)、音频语言(MMAU、LongAudioBench)、音乐(FAD、CLAP)、说话人(EER), así como también se puede utilizar para comparar la clasificación──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(El problema)

Cada tarea de audio tiene varios indicadores, para medir diferentes dimensiones.

| 任务 | 主指标 | 次指标 |
|------|---------|-----------|
| 自动语音识别（ASR） | 词错误率 WER | 字符错误率 CER、实时因子倒数 RTFx、首词元延迟 |
| 文本转语音（TTS） | 平均意见分 MOS / UTMOS | 说话人嵌入余弦相似度 SECS、ASR 往返 WER、CER、首音频时间 TTFA |
| 声音克隆 | SECS（ECAPA 余弦） | MOS、CER |
| 说话人验证 | 等错误率 EER | 最小检测成本 minDCF、工作点的错误接受率 FAR / 错误拒绝率 FRR |
| 说话人分离 | 分离错误率 DER | Jaccard 错误率 JER、说话人混淆 |
| 音频分类 | top-1、平均精度均值 mAP | 宏平均 F1、逐类召回率 |
| 音乐生成 | 弗雷歇音频距离 FAD | CLAP、听评小组 MOS |
| 音频语言模型 | MMAU-Pro | LongAudioBench、AudioCaps FENSE |
| 流式语音到语音（S2S） | 延迟 P50/P95 | WER、MOS |

## 概念(El concepto)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### Autónoma de reconocimiento de idiomas (ASR)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归结数字──使用 `jiwer`O de la apertura de la`whisper_normalizer`El 5% expresó que el nivel de lectura de los idiomas alcanzó el nivel humano.

**字符错误率（Character Error Rate，CER）。**Para el uso de la lengua común, el idioma se utiliza como lengua común.

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**Cada segundo del tiempo real de procesamiento de la cantidad de sesiones, cada vez más alta.

**首词元延迟（First-Token Latency）。**Desde la entrada de audio hasta el primer tiempo de transcripción de palabras, el tiempo de transcripción es fundamental para el flujo.

### 文本转语音指标(Métricas de TTS)

**平均意见分（Mean Opinion Score，MOS）。**的人工 15 分评分,黄金标准但慢──每样本至少20名听者,每模型至少100个样本──

**UTMOS（2022–2026）。**El MOS  predictor de aprendizaje, en el estándar de base con MOS  relacionados con el MOS artificial  aproximadamente 0.9──F5-TTS es 3.95, verdadero audio es 4.08──

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**Utilizando el sonido de clón, calcular referencia con clón de salida ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的klón──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**Usando el susurro 识别 TTS 输出,对照输入文本计算 WER,捕获可理解度退化──2026 años de mejor nivel avanzado para WER en el ensayo de ensayo de inglés &lt;2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,Kokoro-82M 约100 ms,F5-TTS 约1秒──

### 声音克隆专用指标(específico para el clonamiento de voz)

Uso **SECS、MOS、CER**Tres partes: SecS alto y MOS bajo significa sonido contra pero no natural; contras sonido natural pero habla hombre no contra.

### 说话人验证 (la verificación de los altavoces)

**等错误率（Equal Error Rate，EER）。** erroreacceptance rate = error rejection rate value  error rate .

**最小检测成本（Minimum Detection Cost，minDCF）。**Los costes de producción de los trabajos de la EER se incrementan en un porcentaje de 0,01%.

### 说话人分离(Diarización)

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`◊漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──pianonote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**Indicador de sustitución de DER, por el que se puede decir que el cambio de tiempo en el tiempo es más estable.

### 音频分类(Clasificación de audio)

Más Etiquetas Usar todas las categorías**平均精度均值（Mean Average Precision，mAP）**❖ BEATs-iter3 en AudioSet 上为 0.548♦

互斥多类使用 **top-1、top-5 准确率**◊Audio-MAE en Comando de habla v2 上上-1 为 99.0%──

uso de tareas desequilibradas**宏平均 F1**Y**逐类召回率**◊ por clase, el índice de accesibilidad de los resultados es más alto que el de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los cuentas de los cuentas de los cuentas de los cuentas de los resultados de los cuentas de los cuentas de los cuentas de los cuentas de los cuentas de la encuentros.

### 音乐生成(Generación de música)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**En realidad, el VGGish está en una distribución de la frecuencia de producción de música, cada vez más bajo y mejor.

**CLAP 分数（CLAP Score）。**Uso en comparación con el idioma音频预训练(CLAP)

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判定. Suno v5 obtuvo ELO 1293 en su propio examen de preferencia de base.

### 音频语言基准(Mejores de referencia de audio-idioma)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10.000 por el canal de televisión.

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%.──

**LongAudioBench。**Quizás钟音频搭配语义查询──Audio Flamingo Siguiente 超过 Gemini 2.5 Pro──

**AudioCaps / Clotho。**音频描述基准, usar SPICE、CIDER、FENSE 指标──

### 流式语音到语音(Streaming de habla a habla)

**延迟 P50 / P95 / P99。**Desde el usuario dice hasta el tiempo real de la primera audición de respuesta.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **WER / MOS**¿Qué es eso?

**插话响应性（Barge-In Responsiveness）。**Desde el tiempo del usuario hasta el tiempo del asistente, el objetivo es 150 ms.

### 2026 年排行榜 (Las tablas de clasificación de 2026)

| 排行榜 | 赛道 | URL |
|------------|--------|-----|
| Open ASR 排行榜（HF） | 英语、多语言、长音频 | `huggingface.co/spaces/hf-audio/open_asr_leaderboard` |
| TTS Arena（HF） | 英语 TTS | `huggingface.co/spaces/TTS-AGI/TTS-Arena` |
| Artificial Analysis Speech | TTS 与 STT，成对投票计算 ELO | `artificialanalysis.ai/speech` |
| MMAU-Pro | 大型音频语言模型推理 | `sonalkum.github.io/mmau-pro` |
| SpeakerBench / VoxSRC | 说话人识别 | `voxsrc.github.io` |
| MMAU 音乐子集 | 音乐音频语言模型 | MMAU 内部 |
| HEAR 基准 | 自监督音频 | `hearbenchmark.com` |

```figure
sp-wer-align
```

## 动手实现(Construirlo)

### 第 1 步:带归一化的 WER (Etapia 1: WER con normalización)

```python
from jiwer import wer, Compose, ToLowerCase, RemovePunctuation, Strip

transform = Compose([ToLowerCase(), RemovePunctuation(), Strip()])
score = wer(
    truth="Please turn on the lights.",
    hypothesis="please turn on the light",
    truth_transform=transform,
    hypothesis_transform=transform,
)
# ~0.17
```

### Se trata de un proyecto de investigación que se desarrolla en el ámbito de la seguridad social.

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步:声音克隆 SECS(Pase 3: SECS para la clonación de voz)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(Pase 4: FAD para la generación de música)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第 5 步:说话人验证 EER,与第 6 课相同代码(Pase 5: EER para la verificación de los altavoces (el mismo código que la Lección 6))

```python
def eer(same_scores, diff_scores):
    thresholds = sorted(set(same_scores + diff_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in diff_scores if s >= t) / len(diff_scores)
        frr = sum(1 for s in same_scores if s < t) / len(same_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

## 实际应用(Use It)

Cada depósito tiene un conjunto de instrumentos de evaluación fija, cada modelo actualiza su funcionamiento.

1. **评分前归一化。**转小写、去标点、展开数字, report归一化规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告,MMAU 按类报告,MMAU 按类召回率,MMAU 按类报告,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回报告,MMAU 按类召回回报告,MMAU 按类召回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回
3. **运行一个标准公共基准。**Incluso si la producción de datos difiere, el informe Open ASR / TTS Arena / MMAU  resultados, también puede hacer que los evaluadores de acuerdo con las mismas condiciones comparación.

## 常见陷(Pitras)

- **UTMOS 外推。**En el VCTK 风格干净语音上训练, sobre el ruido 克隆 情绪音频评分不佳──
- **MOS 听评偏差。**20 名 Amazon Mechanical Turk 工人不等于 20 名目标用户──影响重大时付费组织领域听评组──
- **FAD 依赖参考集。**Diferente modelo debe ser comparado con la misma distribución de referencia.
- **汇总 WER。** 5% en general puede ocultar con 30% de la RAE, según el informe de la población 
- **公共基准饱和。**El número de modelos de vanguardia en el estándar de base se acerca al límite superior, y requiere reflejar el flujo interno de los residuos de los mismos.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-audio-evaluator.md`◊ para cualquier modelo de audio frecuente publicar indices de selección,

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, en el cálculo de la entrada de enseñanza WER、CER、EER、SECS、近似 FAD 和近似 MMAU。
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 Whisper,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词──
3. **困难。**En el MMAU-Pro 语音与多音频子集 (en cada 50 项) evaluar la 10 课选LALM, reportar por clase precisión, comparar con datos publicados.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词错误率（WER） | ASR 分数 | 归一化后词级 `(S+D+I)/N`。 |
| 字符错误率（CER） | 字符版 WER | 用于声调语言或字符级系统。 |
| 平均意见分（MOS） | 人的意见 | 1–5 分，至少 20 名听者 × 100 个样本。 |
| UTMOS | 机器学习 MOS 预测器 | 学得的模型，与人工 MOS 相关性约 0.9。 |
| 说话人编码器余弦相似度（SECS） | 声音克隆相似度 | 参考与克隆的 ECAPA 余弦。 |
| 等错误率（EER） | 说话人验证分数 | FAR = FRR 的阈值处错误率。 |
| 说话人分离错误率（DER） | 说话人分离分数 | (FA + Miss + Confusion) / total。 |
| 弗雷歇音频距离（FAD） | 音乐生成质量 | VGGish 嵌入上的弗雷歇距离。 |
| 实时因子倒数（RTFx） | 吞吐量 | 每秒实际时间处理的音频秒数。 |

## 延伸阅读(Lea más)

- [jiwer 项目](https://github.com/jitsi/jiwer)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la política de la Unión Europea.
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152):学得的 MOS 预测器──
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)El tema es:
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): TTS 排名──
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/)El programa de televisión de la Unión Europea (UE) se ha desarrollado en el ámbito de la televisión.
- [HEAR 基准](https://hearbenchmark.com/)El estudio de la lengua inglesa se desarrolla en el campo de la lengua inglesa.
