# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(Voice Anti-Spoofing & Audio Watermarking  ASVspoof 5, AudioSeal, WaveVerify)

> 音符克隆的交付速度超过防护──2026年生产语音系统需要两样东西:区分真实与伪语音检测器 (AASIST、RawNet2),以及经压缩和编辑仍保留的水印 (AudioSeal)──两者都交付,否则不要交付音符克隆──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## 问题(Vấn đề)

三种相关防护:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5) 是黄金标准──
2. **音频水印（Audio Watermarking）。**Trong các phát thanh phát thanh, các tín hiệu vô hình được đặt trong các phát thanh.
3. **可信来源证明（Authenticated Provenance）。**Đối với các tài liệu âm thanh và dữ liệu, như C2PA / 内容真实性倡议 (Động thái xác thực nội dung) 👇

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026 年两者都需要──

## 概念(The Concept)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### ASVspoof 5:20242025年基准(ASVspoof 5  điểm tham khảo 2024-2025)

Sự thay đổi lớn nhất so với phiên bản trước:

- **众包数据**, không còn là phòng thu làm sạch âm thanh, gần hơn với điều kiện thực tế.
- **约 2000 名说话人**, trước đó khoảng 100 người.
- **32 种攻击算法。**文本转语音、声音转换和对抗扰动──
- **两条赛道。**Đối với các biện pháp chống (Congratum measures, CM) độc lập kiểm tra, cũng như đối với hệ thống nhận dạng sinh học chống giả mạo

ASVspoof 5 最先进等误差率约7.23%; cũ của ASVspoof 2019 LA là 0.42%──trực sự, đối với môi trường tự nhiên音频应预期 510%等误差率──

### AASIST 与 RawNet2:检测模型家族(AASIST và RawNet2  các gia đình mô hình phát hiện)

**AASIST**(2021, tiếp tục cập nhật đến 2026):

**RawNet2。**Đường cong hình dạng đầu tiên tăng thời gian kéo dài (TDNN) 骨干──更简单的基线,微调后仍有竞争力──

**NeXt-TDNN 加自监督学习（SSL）特征。**2025 变体:ECAPA 风格、WavLM Đặc điểm và điểm mất, đạt được 0.42% 等误率在 ASVspoof 2019 LA.

### AudioSeal:2024 年默认水印(AudioSeal  watermark 2024 mặc định)

Meta của **AudioSeal**(v0.2 于 2024 年 12 月发布) ]]

- **局部定位。**Trong 16 kHz 采样分辨率 ((1/16000 秒) 下逐检测水印──
- **生成器与检测器联合训练。**生成机学习嵌入无听信号,检测机学习在增强变换后找出它.
- **稳健。**经 MP3 / AAC 压缩, cân bằng, ±10% 变速,混入 +10 dB tín hiệu 噪比 噪音 vẫn có thể giữ lại 
- **快速。**检测器 vận hành tốc độ thực tế là 485 lần, so với WavMark 快 1000 lần.
- **容量。**Mỗi câu lệnh có thể được nhúng 16 位 tải, mã hóa mô hình ID、 tạo thời gian、 user ID。

### WavMark ((WavMark)

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒── các vấn đề bao gồm:

- Đồng thời tìm kiếm bạo lực là chậm rãi.
- Có thể được thu âm cao hoặc MP3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- Không phù hợp với thời gian xử lý.

### WaveVerify,2025 年 7 月(WaveVerify (tháng 7 năm 2025))

针对 AudioSeal's weaknesses, đặc biệt là thời gian thay đổi (反转、变速)  sử dụng dựa trên các tính năng cấp线性调制 (Figure-Wise Linear Modulation,FiLM) của các nhà sản xuất và hỗn hợp chuyên gia (Mixure-of-Experts,MoE) kiểm tra器──在标准攻击上与 AudioSeal 相当,还能处理时间编辑──

### 攻击者利用的缺口(Các đối thủ lỗ hổng khai thác)

AudioMarkBench 指出:音高偏移下, tất cả các dấu hiệu nước có tỷ lệ phục hồi chính xác thấp hơn 0,6, cho thấy dấu hiệu nước gần như hoàn toàn bị di chuyển.**音高偏移是通用攻击。**Năm 2026 không có nước印能完全抵御强烈音高修改, vì vậy ngoài nước印 còn cần AASIST 检测。

### C2PA và sáng kiến thực tế nội dung (C2PA / Content Authenticity Initiative)

Nó không phải là công nghệ học máy, mà là một dạng đơn giản. Các tập tin âm thanh mang theo về các công cụ tạo, tác giả, ngày tháng.

```figure
v4-audio-watermark
```

## 动手实现(Construit It)

### 第 1 步:简单频谱特征检测器,教学示例(Bước 1: một máy dò tính quang phổ đơn giản ( đồ chơi))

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

合成语音常具有异常平坦的高频能量──生产检测使用AASIST,而不是此段代码,但直觉成立──

### 第 2 步:AudioSeal 嵌入与检测(Bước 2: AudioSeal embed + detect)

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

### 第 3 步:等错误率评估(Bước 3: đánh giá  EER)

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

### 第 4 步:生产集成(Bước 4: sự tích hợp sản xuất)

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

Mỗi lần tạo thành: 1) 水印, 2) 签名清单, 3) 符合保留策略的审计日志。

## 实际应用( Sử dụng nó)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## 常见陷(Thân thủng)

- **加水印却从不运行检测器。**Không có ý nghĩa.
- **检测未经校准。**Trong các trường học của Mỹ, các trường học có thể được đào tạo bằng AASIST.
- **音高偏移缺口。**强烈变调移除多数水印, cần kiểm tra trở lại.
- **剥离元数据后重新托管。**Codes có thể dễ dàng vượt qua C2PA, luôn luôn đồng thời gia nhập密码学和感知层(水印) phòng hộ.
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(Ship It)

保存为 `outputs/skill-spoof-defender.md`◊ Đối với ngôn ngữ sản xuất triển khai lựa chọn kiểm tra mô hình, nước印, nguồn gốc và hoạt động

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, sử dụng máy kiểm tra học và lớp học bằng chữ khắc 嵌入,检测
2. **中等。**                                          `audioseal`, trong TTS 输出嵌入 16 位载荷并重新解码──用噪音破坏音频,测量比特恢复准确率──
3. **困难。**Trong ASVspoof 2019 LA 上微调 RawNet2 hoặc AASIST, đo lường và tỷ lệ sai lầm.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825):当前基准──
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264):默认水印方案:
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150):应对时间攻击的混合专家检测器──
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200): 最先进检测骨干──
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf):稳健性评估──
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html): nguồn gốc:
