# 语音活动检测与轮次切换:Silero、Cobra 与刷新技巧(Détection et prise de virage de l'activité vocale  Silero, Cobra et le flush trick)

> Chaque groupe de voix intelligentes dépend de deux jugements: le utilisateur est-il en train de parler, ainsi que le fait qu'il ait déjà parlé.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 11（实时音频），阶段 6 · 12（语音助手）
**Time:** ~45 分钟

## 问题(Le problème)

语音智能体 rend trois jugements différents pour chaque bloc de 20 ms:

1. **本帧是语音吗？**语音活动检测(Voice Activity Detection,VAD),逐二分类──
2. **用户开始了新语句吗？**起始检测  Détection de démarrage
3. **用户说完了吗？**端点检测(End-Pointing),即轮次结束──

Le programme de l'année 2026 est Silero VAD (ouverture) basé sur la profondeur de l'apprentissage (en plus de la fréquence de contrôle des points de contrôle), une nouvelle fois basée sur la fréquence de contrôle des positions de l'apprentissage.

## 概念(Le concept)

![VAD 级联：能量 → Silero → 轮次检测器 → 刷新技巧](../assets/vad-turn-taking.svg)

### 三级 VAD 级联(La cascade de trois niveaux de VAD)

**第一级：能量门控（Energy Gate）。**La valeur de la base de la base est de -40 dBFS, mais tout bruit supérieur à la valeur de la base est de -40 dBFS.

**第二级：Silero VAD**Le taux de faux positifs, FPR) de 5% (environ 87,7%), est un taux de faux positifs réels, TPR) de 87,7%, est un choix ouvert.

**第三级：语义轮次检测器（Semantic Turn Detector）。**Utilise le LiveKit 轮次检测模型 (en anglais: LiveKit 轮次检测模型) ou auto-construe un petit classifiant,区分句中停顿与已经说完── il utilise la langue sur le texte ci-dessous (en anglais: 语调和最近词语), et ne regarde pas seulement le silence──

### 关键参数与默认值(paramètres clés et leurs défauts)

- **阈值（Threshold）。**Silero 输出概率,&gt; 0,5 为语音(默认),或设 &gt; 0.3(敏感)。值越低,首词截断越少,误报越多。
- **最短语音时长（Minimum Speech Duration）。**拒绝短于250 ms的语音, généralement de la toux ou du bruit de la chaise.
- **静音延续（Silence Hangover，端点检测）。**VAD retour à 0 后等 500 800 ms, reannonce la ronde de fin.
- **预录缓冲（Pre-Roll Buffer）。**Gardez le VAD 触发前 300500 ms 音频, empêcher  d'être coupé

### 刷新技巧, Kyūtai 2025(Le tour de la flûte (Kyutai 2025))

流式语音转文本(Speech-to-Text,STT) modèle a une pré延迟:Kyutai STT-1B pour 500 ms,STT-2.6B pour 2,5 secondes.**向 STT 发送刷新信号**La vitesse de traitement est d'environ 4 fois la durée réelle, donc 500 ms de traitement est d'environ 125 ms de traitement.

端到端看,125 ms de VAD avec le rafraîchissement du STT 组合 peuvent atteindre le niveau de dialogue retardée。

### Comparison de la VAD de 2026)

| VAD | FPR 5% 时的 TPR | 延迟 | 许可 |
|-----|--------------|---------|---------|
| WebRTC VAD（Google，2013） | 50.0% | 30 ms | BSD |
| Silero VAD（2020–2026） | 87.7% | ~1 ms | MIT |
| Cobra VAD（Picovoice） | 98.9% | ~1 ms | 商业 |
| pyannote 分段 | 95% | ~10 ms | 类 MIT |

Silero est un choix standard adapté, Cobra est un programme de mise à niveau de la norme et du taux de précision.

```figure
sp-vad-cascade
```

## 动手实现(Cachez-le)

### 第 1 步: energia门控(Étapes 1: la porte d'énergie)

```python
def energy_vad(chunk, threshold_dbfs=-40.0):
    rms = (sum(x * x for x in chunk) / len(chunk)) ** 0.5
    dbfs = 20.0 * math.log10(max(rms, 1e-10))
    return dbfs > threshold_dbfs
```

### 第 2 步: dans Python 中使用 Silero VAD(Étapes 2: Silero VAD en Python)

```python
from silero_vad import load_silero_vad, get_speech_timestamps

vad = load_silero_vad()
audio = torch.tensor(waveform_16k, dtype=torch.float32)
segments = get_speech_timestamps(
    audio, vad, sampling_rate=16000,
    threshold=0.5,
    min_speech_duration_ms=250,
    min_silence_duration_ms=500,
    speech_pad_ms=300,
)
for s in segments:
    print(f"{s['start']/16000:.2f}s - {s['end']/16000:.2f}s")
```

### 第 3 步:轮次结束状态机(Étapes 3: machine d'état de tour de bout)

```python
class TurnDetector:
    def __init__(self, silence_hangover_ms=500, min_speech_ms=250):
        self.state = "idle"
        self.speech_ms = 0
        self.silence_ms = 0
        self.silence_hangover_ms = silence_hangover_ms
        self.min_speech_ms = min_speech_ms

    def update(self, is_speech, chunk_ms=20):
        if is_speech:
            self.speech_ms += chunk_ms
            self.silence_ms = 0
            if self.state == "idle" and self.speech_ms >= self.min_speech_ms:
                self.state = "speaking"
                return "START"
        else:
            self.silence_ms += chunk_ms
            if self.state == "speaking" and self.silence_ms >= self.silence_hangover_ms:
                self.state = "idle"
                self.speech_ms = 0
                return "END"
        return None
```

### 第4 步:刷新技巧骨架(Étapes 4: le squelette du truc de la flûte)

```python
def flush_on_end(stt_client, audio_buffer):
    stt_client.send_audio(audio_buffer)
    stt_client.send_flush()
    return stt_client.recv_transcript(timeout_ms=150)
```

STT(Kyutai、Deepgram、AssemblyAI) doit soutenir le refresh, c'est seulement valable。Susper streaming n'est pas soutenue, car il est basé sur un bloc, il faut toujours attendre que le bloc soit terminé。

## 实际应用(Utilisez-le)

| 情况 | VAD 选择 |
|-----------|-----------|
| 开放、快速、通用 | Silero VAD |
| 商业呼叫中心 | Cobra VAD |
| 端侧，手机 | Silero VAD ONNX |
| 研究 / 说话人分离 | pyannote 分段 |
| 零依赖回退 | WebRTC VAD（旧方案） |
| 要求轮次结束质量 | Silero 叠加 LiveKit turn-detector |

經驗法则: sauf si vous avez vraiment aucun choix, sinon ne livrez pas de pure énergie VAD。

## - Je suis en train de vous dire.

- **固定阈值。**L'environnement est silencieux, l'environnement bruyant est inefficace, ou l'on utilise le siléro.
- **静音延续过短。**Le meilleur spectre de dialogue est de 500 à 800 ms.
- **静音延续过长。**显得迟缓, avec l'utilisateur cible faire A/B 测试。
- **没有预录缓冲。**Utilisateur audio préview 200300 ms 会失失──始终保留滚动预录──
- **忽略语义端点。**, faire penser......包含长停顿──用户不希望思考中途被断断──使用LiveKit 轮次检测器或类似模型──

## 交付成果(Envoyez-le)

保存为 `outputs/skill-vad-tuner.md`◊ Choisir le modèle VAD 模型、值、静音延续、预录缓冲和轮次检测策略──

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`,模拟语音、静音、语音、咳序列,测试三级 VAD──
2. **中等。**Montage`silero-vad`, traitement 5 minutes d'enregistrement, modification de la valeur en réduisant simultanément la coupe et l'erreur de commentaire, rapport de précision et de réaction.
3. **困难。**构建小型轮次检测器:Silero VAD 加三层多层感知机(MLP),输入最近10个词的嵌入式(使用句子变化器) ・ 在人标轮次结束数据集上训练,让F1比仅使用Silero高10%──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 语音活动检测（VAD） | 语音检测器 | 逐帧二分类：是不是语音？ |
| 轮次检测（Turn Detection） | 端点检测 | VAD 加静音延续加语义端点。 |
| 静音延续（Silence Hangover） | 说完后等待 | 宣告轮次结束前等待的 500–800 ms。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 300–500 ms 音频。 |
| 刷新技巧（Flush Trick） | Kyutai 技巧 | VAD → 刷新 STT，将延迟从 500 ms 降为 125 ms。 |
| 语义端点（Semantic Endpoint） | “他是想停下来吗？” | 查看词语而不只查看静音的机器学习分类器。 |
| FPR 5% 时的 TPR | 接收者操作特征曲线（ROC）上的点 | 标准 VAD 基准，Silero 为 87.7%，WebRTC 为 50%。 |

## 延伸阅读(Profondir la lecture)

- [Silero VAD 项目](https://github.com/snakers4/silero-vad): pour référence à l'ouverture de la VAD
- [Picovoice Cobra VAD 产品](https://picovoice.ai/products/voice/voice-activity-detection/)Le taux de croissance est de 0,5% en France.
- [Kyutai：Unmute 与刷新技巧](https://kyutai.org/stt): inférieur à 200 ms de techniques techniques.
- [LiveKit：轮次检测](https://docs.livekit.io/agents/logic/turns/): production dans le langage de la langue
- [WebRTC VAD 源码](https://webrtc.googlesource.com/src/):ancienne version
- [pyannote 分段项目](https://github.com/pyannote/pyannote-audio): parler à la personne séparée de la classe de la section.
