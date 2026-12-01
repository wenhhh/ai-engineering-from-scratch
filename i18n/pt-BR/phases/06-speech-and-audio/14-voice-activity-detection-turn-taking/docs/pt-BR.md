# 语音活动检测与轮次切换:Silero、Cobra 与刷新技巧(Detecção de atividade de voz e tomada de viradas  Silero, Cobra e o truque Flush)

> Cada sistema de comunicação inteligente depende de dois julgamentos: o usuário está falando ou não, bem como se já está falando.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 11（实时音频），阶段 6 · 12（语音助手）
**Time:** ~45 分钟

## 问题(O problema)

语音智能体 faz três julgamentos diferentes para cada bloco de 20 ms:

1. **本帧是语音吗？**语音活动检测(Detecção de Atividade de Voz, VAD),逐二分类──
2. **用户开始了新语句吗？**起始检测 (Detecção de início)
3. **用户说完了吗？**端点检测(End-Poing),即轮次结束──

朴素能量值遇到任何噪音都会失败, incluindo交通、键盘和杂人声──2026 年の方案是 Silero VAD(開放、基于深度学习) 加轮次检测模型(语义端点检测),再加基于 VAD 校准的静音延续──

## 概念(O conceito)

![VAD 级联：能量 → Silero → 轮次检测器 → 刷新技巧](../assets/vad-turn-taking.svg)

### 三级 VAD 级联(A cascata de três níveis VAD)

**第一级：能量门控（Energy Gate）。**成本最低──均方根(Root Mean Square,RMS) 值设为 -40 dBFS,掉明显静音,但任何超过值的噪音都触发──

**第二级：Silero VAD**(20202026, MIT) ・100.000 parâmetros, em 6000 多种语言上训练。单 CPU 线程处理每30 ms块约需要1 ms。在假正率(False Positive Rate,FPR) 5% 时,真实率(True Positive Rate,TPR) 为 87.7%,是开源默认选择──

**第三级：语义轮次检测器（Semantic Turn Detector）。**Utilize LiveKit 轮次检测模型 ({{lang-en:Liveto de teste de turnos}}) ou autoconstruir um pequeno segmento de palavras, sem apenas olhar para a voz.

### 关键参数与默认值 (parâmetros-chave e seus padrões)

- **阈值（Threshold）。**Silero 输出概率,&gt; 0,5 为语音(默认),或设 &gt; 0,3(sensitiv)。值越低,首词截断越少,误报越多。
- **最短语音时长（Minimum Speech Duration）。**拒绝短于250 ms 的语音, normalmente é tosse ou ruído de cadeira。
- **静音延续（Silence Hangover，端点检测）。**VAD voltar para 0 后等 500800 ms, reannonce 轮次结束──过短会打断用户,过长显得迟缓──
- **预录缓冲（Pre-Roll Buffer）。**Mantém o VAD 触发前 300500 ms 音频, evitar que seja cortado

### 刷新技巧,Kyutai 2025(O truque de flush (Kyutai 2025))

流式语音转文本(Speech-to-Text,STT) Modelo tem pre延迟:Kyutai STT-1B é de 500 ms, STT-2.6B é de 2,5 segundos.**向 STT 发送刷新信号**, Força imediata de saída;. STT  velocidade de processamento cerca de 4 vezes na hora real, portanto 500 ms 缓冲 cerca de 125 ms 才能处理完毕──

端到端看,125 ms de VAD com o renovado STT 组合可达到对话级延迟──

### 2026 ano VAD (comparar VAD)

| VAD | FPR 5% 时的 TPR | 延迟 | 许可 |
|-----|--------------|---------|---------|
| WebRTC VAD（Google，2013） | 50.0% | 30 ms | BSD |
| Silero VAD（2020–2026） | 87.7% | ~1 ms | MIT |
| Cobra VAD（Picovoice） | 98.9% | ~1 ms | 商业 |
| pyannote 分段 | 95% | ~10 ms | 类 MIT |

Silero é um programa de elevação de preços de COBRA, COBRA é um programa de elevação de preços de COBRA e COBRA é um programa de elevação de preços de COBRA.

```figure
sp-vad-cascade
```

## 动手实现(Construir)

### 第 1 步: energia门控(Passo 1: o portão de energia)

```python
def energy_vad(chunk, threshold_dbfs=-40.0):
    rms = (sum(x * x for x in chunk) / len(chunk)) ** 0.5
    dbfs = 20.0 * math.log10(max(rms, 1e-10))
    return dbfs > threshold_dbfs
```

### 第 2 步:在Python 中使用Silero VAD(Step 2: Silero VAD em Python)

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

### 第 3 步:轮次结束状态机(Passo 3: máquina de estado de turn-end)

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

### 第 4 步:刷新技巧骨架(Passo 4: o esqueleto do truque de flush)

```python
def flush_on_end(stt_client, audio_buffer):
    stt_client.send_audio(audio_buffer)
    stt_client.send_flush()
    return stt_client.recv_transcript(timeout_ms=150)
```

STT(Kyutai、Deepgram、AssemblyAI) deve apoiar a renovação, isso é só válido。Whisper streaming não suporta, porque é baseado em blocos, sempre deve esperar pelo bloco concluído。

## 实际应用(Use It)

| 情况 | VAD 选择 |
|-----------|-----------|
| 开放、快速、通用 | Silero VAD |
| 商业呼叫中心 | Cobra VAD |
| 端侧，手机 | Silero VAD ONNX |
| 研究 / 说话人分离 | pyannote 分段 |
| 零依赖回退 | WebRTC VAD（旧方案） |
| 要求轮次结束质量 | Silero 叠加 LiveKit turn-detector |

經驗法则: Se não tiverem escolha, não entreguem energia pura VAD.

## 常见陷(Pitfalls)

- **固定阈值。**Tranquil ambiente eficaz, ruído ambiente inefficiente, ou seja,
- **静音延续过短。**智能体在句中打断, melhor alcance do diálogo é de 500800 ms。
- **静音延续过长。**显得迟缓,与目标用户做 A/B 测试──
- **没有预录缓冲。**Usuário 音频前 200300 ms 会失失──始终保留滚动预录──
- **忽略语义端点。**,让我想想......包含长停顿──用户不希望思考中途被断──使用LiveKit 轮次检测器或类似模型──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-vad-tuner.md`◊ Selecionar VAD 模型、值、静音延续、预录缓冲和轮次检测策略──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`,模拟语音、静音、语音、咳序列,测试三级 VAD──
2. **中等。**Instalação`silero-vad`, processar 5 minutos de gravação, ajustar o valor para reduzir ao mesmo tempo a interrupção e o erro de toque, a taxa de precisão e a taxa de convocação do relatório.
3. **困难。**Construir pequeno rotor de teste: Silero VAD 加三层多层感知机(MLP),输入最近10个词的嵌入式(Use sentence-transformers) ・ 在人标轮次结束数据集上训练,让F1比仅使用Silero高10%──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 语音活动检测（VAD） | 语音检测器 | 逐帧二分类：是不是语音？ |
| 轮次检测（Turn Detection） | 端点检测 | VAD 加静音延续加语义端点。 |
| 静音延续（Silence Hangover） | 说完后等待 | 宣告轮次结束前等待的 500–800 ms。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 300–500 ms 音频。 |
| 刷新技巧（Flush Trick） | Kyutai 技巧 | VAD → 刷新 STT，将延迟从 500 ms 降为 125 ms。 |
| 语义端点（Semantic Endpoint） | “他是想停下来吗？” | 查看词语而不只查看静音的机器学习分类器。 |
| FPR 5% 时的 TPR | 接收者操作特征曲线（ROC）上的点 | 标准 VAD 基准，Silero 为 87.7%，WebRTC 为 50%。 |

## 延伸阅读(Ler mais)

- [Silero VAD 项目](https://github.com/snakers4/silero-vad)Referência: aberta à VAD
- [Picovoice Cobra VAD 产品](https://picovoice.ai/products/voice/voice-activity-detection/)O número de empresas que se encontram em situação de risco é de aproximadamente
- [Kyutai：Unmute 与刷新技巧](https://kyutai.org/stt): Menos de 200 ms de engenharia.
- [LiveKit：轮次检测](https://docs.livekit.io/agents/logic/turns/)A produção é um processo de produção.
- [WebRTC VAD 源码](https://webrtc.googlesource.com/src/)A primeira é a primeira.
- [pyannote 分段项目](https://github.com/pyannote/pyannote-audio)Não é o que eu quero dizer.
