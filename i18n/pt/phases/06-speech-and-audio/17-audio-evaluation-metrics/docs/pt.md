# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(Audio Evaluation  WER, MOS, UTMOS, MMAU, FAD, e as Tablas de Líder Abertas)

> 无法衡量,就无法交付;;本课列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx)、文本转语音(MOS、UTMOS、SECS、ASR 往返词错率)、音频语言(MMAU、LongAudioBench)、音乐(FAD、CLAP)、说话人(EER), bem como lista de comparações

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(O problema)

Cada tarefa de rádio tem vários indicadores, medir diferentes dimensões.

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

## 概念(O conceito)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### Automática de reconhecimento de idiomas (ASR)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归结数字──使用 `jiwer`Ou OpenAI `whisper_normalizer`◊&lt;5% indicam que o nível de leitura e leitura dos idiomas alcançou o nível humano.

**字符错误率（Character Error Rate，CER）。**Para usar em língua comum, é usado em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem de língua comum, em linguagem comum, em linguagem comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua comum, em língua, em língua comum, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, em língua, por língua, em língua, por língua, em língua, por língua, por língua, por língua, por língua, por língua, por língua

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**Cada segundo real tempo de processamento de número de segundos de som, cada vez mais bom.

**首词元延迟（First-Token Latency）。**Desde o tempo de entrada de áudio até o tempo de primeira transcrição de palavras, é essencial para o fluxo.

### 文本转语音指标(TTS métricas)

**平均意见分（Mean Opinion Score，MOS）。**O que é o que é um modelo de um modelo?

**UTMOS（2022–2026）。**O MOS  pré-determinador, em padrão de referência com MOS  correlação com o MOS artificial  aproximadamente 0,9―F5-TTS é 3,95, real-record 4.08―

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**Utilizado em voz clon, cálculo referência com clon de saída ECAPA 嵌入余弦──&gt; 0,75 表示可辨识的klon──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**Us Whisper 识别 TTS 输出,对照输入文本计算 WER,捕获可理解度退化──2026 年最先进水平为英语测试集上的 WER &lt;2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,Kokoro-82M 约100 ms,F5-TTS 约1秒──

### 声音克隆专用指标(específico ao clonamento de voz)

Utilização **SECS、MOS、CER**三件套──SECS Alto e MOS 低 significa "tão alto" em relação à natureza, mas não natural; contra-título "tão alto" em relação à natureza, mas não natural.

### 说话人验证 (Verificação do orador)

**等错误率（Equal Error Rate，EER）。** errore acceptance rate = errore rejection rate  value  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error rate  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error  error     error                                                                                                                                                                              

**最小检测成本（Minimum Detection Cost，minDCF）。**O custo de produção de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço de aço.

### 说话人分离 (diarização)

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`◊漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──pianonote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**Indicador de substituição do DER, para o corte de fragmentos de diferença mais estável.

### 音频分类(Classificação de áudio)

多标签使用所有类别的**平均精度均值（Mean Average Precision，mAP）**❖ BEATs-iter3 在 AudioSet 上为 0.548──

互斥多类使用 **top-1、top-5 准确率**◊Audio-MAE em Comando de Discursão v2 上 上 1 为 99.0%──

Não-equilíbrio**宏平均 F1**和**逐类召回率**◊ por classe, o índice de prejuízo será coberto

### 音乐生成(Geração de música)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**O VGGish está empenhado em uma distribuição de tempo, cada vez menor.

**CLAP 分数（CLAP Score）。**Utilize comparativamente linguagem音频预训练(CLAP) embutidos em mensagem

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判断. Suno v5 em Suno 自己的成绩对偏好基准测试获得ELO 1293──这是厂商提供的数据;TTS Arena 排名是语音,而不是音乐──

### 音频语言基准(Bensmarques de áudio-língua)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10 mil por audiência.

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%.──

**LongAudioBench。**Talvez钟音频搭配语义查询──Audio Flamingo Next 超过 Gemini 2.5 Pro──

**AudioCaps / Clotho。**音频描述基准, usar SPICE、CIDER、FENSE 指标──

### 流式语音到语音(Streaming fala-a-fala)

**延迟 P50 / P95 / P99。**Desde o usuário dizendo até o primeiro tempo de resposta real.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **WER / MOS**- Não.

**插话响应性（Barge-In Responsiveness）。**Desde o usuário quebrando até o assistente que está em voz baixa, o objetivo é 150 ms.

### 2026 年排行榜 (Os rankings de 2026)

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

## 动手实现(Construir)

### 第 1 步:带归一化的 WER (NORMALIZAÇÃO)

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

### 第 2 步:TTS 往返 WER(Passo 2: TTS ida e volta WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步:声音克隆 SECS(Passo 3: SECS para clonagem de voz)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(Passo 4: FAD para geração de música)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第 5 步:说话人验证 EER,与第 6 课相同代码(Passo 5: EER para verificação de alto-falantes (o mesmo código que lição 6))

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

Cada depósito é acompanhado de instrumentos de avaliação fixa, cada modelo é atualizado e executado.

1. **评分前归一化。**转小写、去标点、展开数字, report归一化规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,MMAU 按类报告,
3. **运行一个标准公共基准。**Mesmo que os dados de produção sejam diferentes, o relatório Open ASR / TTS Arena / MMAU  resultados, também pode fazer com que os avaliadores comparem em condições idênticas.

## 常见陷(Pitfalls)

- **UTMOS 外推。**Em VCTK 风格干净语音上训练,对噪音、克隆、情绪音频评分不佳──
- **MOS 听评偏差。**20 名 Amazon Mechanical Turk 工人不等 20 名目标用户──影响重大时付费组织领域听评组──
- **FAD 依赖参考集。**Diferente modelo deve ser comparado e distribuído em referência.
- **汇总 WER。**% total % potencial % de WER, segundo o relatório 
- **公共基准饱和。**O número de modelos de vanguarda, que se aproxima do limite superior no nível de base padrão, precisa refletir o fluxo interno de fluxo real.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-audio-evaluator.md`◊ para qualquer modelo de rádio publicar um indicador de seleção,

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, em ensino de entrada calculada WER、CER、EER、SECS、近似FAD 和近似MMAU。
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 Whisper,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词──
3. **困难。**Em MMAU-Pro 语音与多音频子集 ( 50 项)  , a avaliação do 10o 课选LALM, relatório por classe de precisão, com dados publicados comparar:

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [jiwer 项目](https://github.com/jitsi/jiwer)O que é o problema?
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152)O MOS 预测器──
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)É um grande problema.
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): TTS 排名──
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/)O que é o "Reijo de Relógio"?
- [HEAR 基准](https://hearbenchmark.com/)O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
