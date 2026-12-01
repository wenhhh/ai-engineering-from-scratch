# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(Voice Anti-Spoofing & Audio Watermarking  ASVspoof 5, AudioSeal, WaveVerify)

> A velocidade de entrega do som é superior à de protecção. Em 2026, o sistema de produção de som precisa de duas coisas: distinguir entre testadores de som verdadeiros e falsos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## 问题(O problema)

3 tipos de proteção:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5) 是黄金标准──
2. **音频水印（Audio Watermarking）。**Em produção de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som, em um sinal de som.
3. **可信来源证明（Authenticated Provenance）。**Para assinar os documentos de rádio e dados, como a C2PA / 内容真实性倡议 (Iniciativa de Autenticidade de Conteúdo) 👇

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026 年两者都需要──

## 概念(O conceito)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### ASVspoof 5:20242025年基准(ASVspoof 5  o índice de referência 2024-2025)

Comparado com versão anterior, a maior variação:

- **众包数据**, não é mais o rádio, mais perto das condições reais.
- **约 2000 名说话人**, já cerca de 100 nomes.
- **32 种攻击算法。**文本转语音、声音转换和对抗扰动──
- **两条赛道。**A Comissão Europeia (UE) adoptou uma decisão de 16 de março de 2012 sobre a aplicação da legislação comunitária relativa à segurança dos animais e dos animais.

A taxa de erro de USSpoof 5 foi de cerca de 7,23%; a taxa de erro de USSpoof de 2019 foi de 0,42% em LA.

### AASIST 与 RawNet2:检测模型家族(AASIST e RawNet2  famílias de modelos de detecção)

**AASIST**(2021, continuada até 2026): o estudo da frequência de dados é o principal programa de combate à doença da população.

**RawNet2。**O que é o que se passa com o sistema de dados?

**NeXt-TDNN 加自监督学习（SSL）特征。**2025 变体:ECAPA 风格、WavLM 特征和焦点损失, em ASVspoof 2019 LA alcançar 0,42% 等误差率──

### AudioSeal: 2024 年默认水印(AudioSeal  o 2024 marca de água padrão)

Meta de **AudioSeal**(2024 年 1 月,v0.2 于 2024 年 12 月发布) ⋅

- **局部定位。**Em 16 kHz , a resolução é de 16000 segundos .
- **生成器与检测器联合训练。**O aprendizado de um dispositivo de detecção é inserido em sinais inaudibles, o aprendizado de um dispositivo de detecção é inserido em sinais de detecção de detecção, e o aprendizado é inserido em sinais de detecção de detecção.
- **稳健。**经 MP3 / AAC 压缩,均衡, ±10% 变速,混入 +10 dB
- **快速。**A velocidade de funcionamento do testeiro é 485 vezes maior que a de WavMark.
- **容量。**Cada frase pode ser inserida em 16 bits de carga, codificar o modelo de identificação, gerar o tempo, identificar o usuário.

### WavMark ((WavMark)

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒──

- A busca é lenta.
- Pode ser movido com alto ruído ou MP3
- Não é adequado ao tratamento.

### WaveVerify,2025 年 7 月(WaveVerify (julho 2025))

针对 AudioSeal's weaknesses, especialmente tempo de mudança (反转、变速) ⋅ utilizando baseada em características de nível linear调制 (Feature-Wise Linear Modulation, FiLM) ⋅ geradores e expertos misturados (Mixture-of-Experts, MoE) ⋅ examinadores ⋅ em ataques padrão com AudioSeal ⋅ equivalente, também pode processar tempo de edição ⋅

### 攻击者利用的缺口(Os adversários da brecha exploram)

AudioMarkBench 音高偏移下, todos os bits de água foram removidos com taxa de recuperação de precisão inferior a 0,6, indicando que a água foi quase completamente removida.**音高偏移是通用攻击。**Em 2026 não há água em seu país, portanto, também é necessário AASIST 检测──

### C2PA e Iniciativa de autenticidade de conteúdo

Não é uma tecnologia de aprendizado de máquina, mas sim um formato simples.

```figure
v4-audio-watermark
```

## 动手实现(Construir)

### 第 1 步:简单频谱特征检测器,教学示例(Passo 1: um simples detector de características espectrais (jogo))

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

合成语音常具有异常平坦的高频能量──生产检测使用AASIST,而不是本代码,但直觉成立──

### 第 2 步:AudioSeal 嵌入与检测(Passo 2: AudioSeal embebed + detect)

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

### 第 3 步:等错误率评估(Passo 3: avaliação  EER)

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

### 第 4 步:生产集成 (fase 4: integração da produção)

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

Cada geração é acompanhada por: 1) água, 2) lista de assinaturas, 3) lista de revisões de revisões conforme a estratégia de reserva.

## 实际应用(Use It)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## 常见陷(Pitfalls)

- **加水印却从不运行检测器。**Não há sentido.
- **检测未经校准。**Em ASVspoof LA, os treinamentos do AASIST serão mais adequados, a taxa de precisão real diminuirá, e os preparativos devem ser feitos em seu próprio campo.
- **音高偏移缺口。**强烈变调移除多数水印,需要检测回退──
- **剥离元数据后重新托管。**O código é fácil de contornar o C2PA, sempre ao mesmo tempo, incluindo o código de código e a percepção do nível de segurança.
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-spoof-defender.md`◊ For语音生成部署选择检测模型、水印、来源清单和运营操作手册──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, em sintético áudio usando testadores de ensino e testes de impressão de água em ensino
2. **中等。**Instalação`audioseal`, em TTS 输出嵌入 16 位载荷并重新解码──用噪音破坏音频,测量比特恢复准确率──
3. **困难。**Em ASVspoof 2019 LA 上微调 RawNet2 或 AASIST,测量等错误率──再测试留出的 F5-TTS 生成片段,观察分布外(Out-of-Distribution,OOD)检测如何退化──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读(Ler mais)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825)Não é o que eu quero.
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264)O programa de apoio à investigação e à investigação
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150)O que é um teste de tempo?
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200)O que é que é que é?
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf)A avaliação de saúde
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html)A partir de hoje, o número de pessoas que estão em situação de risco é de 1.
