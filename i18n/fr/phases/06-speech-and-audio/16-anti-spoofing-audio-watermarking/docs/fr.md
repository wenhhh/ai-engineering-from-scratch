# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(Voice Anti-Spoofing & Audio Watermarking  ASVspoof 5, AudioSeal, WaveVerify)

> La vitesse de livraison du son est supérieure à celle de la protection. En 2026, le système de production de son a besoin de deux choses: distinguer le vrai du faux son du détecteur de son (AASIST, RawNet2) et le code de compression et de l'édition de l'imprimerie (AudioSeal).

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## 问题(Le problème)

3 types de protection:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5) 是黄金标准──
2. **音频水印（Audio Watermarking）。**En génération de son, il est inséré dans un signal inconnu, pour le tester, après l'avoir utilisé.
3. **可信来源证明（Authenticated Provenance）。**Pour les documents audio et les données en ligne, comme l'initiative C2PA / 内容真实性倡议 (Initiative d'authenticité du contenu) 👇

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026年两者都需要──

## 概念(Le concept)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### Les résultats de l'enquête ont été obtenus en fonction des résultats obtenus.

Comparé à la version précédente:

- **众包数据**, c'est plus le cas de la salle de concert, plus près de la réalité.
- **约 2000 名说话人**Il y a environ 100 personnes.
- **32 种攻击算法。**文本转语音、音转换和对抗 perturbation──
- **两条赛道。**Les mesures de contre-mesure, CM) contrôle indépendant, ainsi que l'anti-contrefaçon du système de reconnaissance biologique

Les résultats de l'étude de l'USSpoof 5 sont les plus avancés et le taux d'erreur est d'environ 7,23%; les résultats de l'USSpoof 2019 sont de 0,42% en 2019[6].

### AASIST et RawNet2: les familles de modèles de détection AASIST et RawNet2

**AASIST**L'étude de la fréquence des données est la première des cinq missions de lutte contre la pollution.

**RawNet2。**Les résultats de la recherche ont été obtenus en raison de la forte concurrence de la part de la société.

**NeXt-TDNN 加自监督学习（SSL）特征。**2025: Écapa 风格、WavLM Caractéristiques et Perte de focus, réalisée en 2019 à 0,42% et taux d'erreur[2].

### AudioSeal:2024 年默认水印(AudioSeal  l'étiquette d'eau par défaut 2024)

Meta **AudioSeal**(en anglais seulement)

- **局部定位。**Dans 16 kHz, la résolution est de 1/16000 secondes.
- **生成器与检测器联合训练。**L'apprentissage de l'équipement est inséré dans un signal inaudible, l'apprentissage de l'équipement de détection est augmenté par un changement de puissance et le fait de le trouver.
- **稳健。**经 MP3 / AAC 压缩,均衡, ±10% 变速,混入 +10 dB
- **快速。**La vitesse de fonctionnement de l'appareil est de 485 fois plus rapide que celle de WavMark.
- **容量。**Chaque phrase peut être emballée à 16 places, coder le modèle d'identification, générer le temps, l'identification utilisateur.

### - Je suis un peu dégoûté.

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒──:

- La recherche est lente.
- L'émission de musique est en cours de réalisation.
- Il ne convient pas à la réelle traitement.

### La réaction de la société est de se concentrer sur les questions de sécurité et de sécurité.

针对 AudioSeal's weak points,特别是时间变换(反转、变速) ⋅使用基于特征级线性调制(Feature-Wise Linear Modulation,FiLM) 的生成器和混合专家(Mixure-of-Experts,MoE)检测器──在标准攻击上与 AudioSeal 相当,还能处理时间编辑──

### 攻击者利用的缺口(Les adversaires exploitent les lacunes)

AudioMarkBench note: "En cas de déplacement élevé, le taux de récupération de tous les signes d'eau est inférieur à 0,6, ce qui indique que l'empreinte d'eau a été presque complètement déplacée".**音高偏移是通用攻击。**En 2026, il n'y a pas d'eau imprimée qui puisse résister complètement à la forte modification du niveau de l'eau, donc il faut aussi AASIST pour le contrôle.

### C2PA et initiatives de réalisme du contenu (C2PA / Content Authenticity Initiative)

Il ne s'agit pas d'une technique d'apprentissage automatique, mais d'un format simple.

```figure
v4-audio-watermark
```

## 动手实现(Cachez-le)

### 第 1 步:简单频谱特征检测器,教学示例(Étapes 1: un simple détecteur de caractéristiques spectrales (jouet))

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

### 第 2 步:AudioSeal 嵌入与检测(Étapes 2: AudioSeal intégrer + détecter)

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

### 第 3 步:等错误率评估(Étapes 3: évaluation  EER)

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

### 第 4 步:生产集成(Étapes 4: intégration de la production)

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

Chaque année, les résultats de la formation sont fournis par le comité de formation.

## 实际应用(Utilisez-le)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## - Je suis en train de vous dire.

- **加水印却从不运行检测器。**Il n'y a aucun intérêt à mettre un test en continu.
- **检测未经校准。**Les résultats de l'AASIST sont plus adaptés, le taux de précision est plus faible, il faut qu'il soit dans son domaine de formation.
- **音高偏移缺口。**Il faut vérifier le retour.
- **剥离元数据后重新托管。**Le code est facile à contourner C2PA, toujours en même temps que le code et le code.
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(Envoyez-le)

保存为 `outputs/skill-spoof-defender.md`◊ Pour le langage généré, le déploiement de sélection de tests, le modèle de production de l'eau, le manuel de production et de gestion de l'eau.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, en utilisant des inspecteurs et des imprimés de l'enseignement dans le synthétisé audio.
2. **中等。**Montage`audioseal`, en TTS 输出嵌入 16 位载荷并重新解码──使用噪音破坏音频,测量比特恢复准确率──
3. **困难。**Dans l'ASVspoof 2019 LA 上微调 RawNet2 ou AASIST, mesure et taux d'erreur.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读(Profondir la lecture)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825)Il est un homme de bien.
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264)Le programme de l'économie de marché
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150): la gestion des attaques de temps
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200): le premier à faire des tests de dépistage
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf)Une évaluation de la santé
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html): source de la liste des formats
