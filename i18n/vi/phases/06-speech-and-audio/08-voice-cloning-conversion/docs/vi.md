# 声音克隆与声音转换(Clon giọng nói & Chuyển đổi giọng nói)

> 声克隆使用别人的声音阅读你的文本;声音转换保留你所说的内容,却将声音转变为别人的声音──两者都依赖于同一种分解:将讲者的身份与内容分离──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(Vấn đề)

Năm 2026, sử dụng tiêu dùng cấp GPU và 5 giây âm thanh là đủ để có thể tạo ra âm thanh của bất cứ ai. ElevenLabs, F5-TTS, OpenVoice v2 và VoiceBox đều cung cấp không có mẫu hoặc ít mẫu âm thanh.

两项密切相关任务:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考声音 → The sound says出的音频──
- **声音转换（Voice Conversion，语音侧）：**源音频(A nói X) + B 的参考声音 → B nói X 的音频。

Cả hai đều sẽ được phân chia thành nội dung, nói và người, tái hợp lại nội dung của một nguồn với bản chất của người nói của nguồn khác.

Một trong những điều quan trọng trong giao dịch năm 2026 là:**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控**流水线 phải được đặt trong không thể nghe thấy, và từ chối không đồng ý.

## 概念(The Concept)

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**Để tạo ra các mô hình được đào tạo trên hàng ngàn người nói, người nói sẽ được tạo ra các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra bởi các mô hình được tạo ra.

采用者包括 F5-TTS(2024) 、YourTTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 

**少样本微调（Few-Shot Fine-Tuning）。**录制目标声音 530 分钟, đối với mô hình cơ bản được thực hiện một小时低级适配(Low-Rank Adaptation,LoRA) 微调, chất lượng từ 尚可跃升至难以区分──Coqui 和 ElevenLabs đều hỗ trợ mô hình này, cộng đồng cũng sử dụng nó 微调 F5-TTS──

**声音转换（Voice Conversion，VC）。**2 loại:

- **识别–合成（Recognition-Synthesis）。**Sử dụng mô hình nhận dạng giọng nói tự động để lấy nội dung như: (đặc biệt là:
- **解耦（Disentanglement）。**训练自编码器, trong tiềm năng không gian trong phân chia nội dung, nói chuyện và người 律, đưa ra ý kiến thay thế nói chuyện người 嵌入──质量较低但更快,AutoVC(2019) và VITS-VC 变体采用它──

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**VALL-E、VALL-E 2、NaturalSpeech 3、VoiceBox sẽ xem频频视为 SoundStream / EnCodec's离散词元, trong những từ này trên đào tạo mô hình tự quay trở lại lớn hoặc流匹配模型──短提示词下质量与ElevenLabs 相当──

### 伦理不是附加功能(The ethics bit, không phải một cái nắp)

**水印（Watermarking）。**Perth) với SilentCipher (từ năm 2024) sẽ có khoảng 1632 điểm nhận dạng được đặt vào âm thanh, người ta không thể nhận ra. Nó có thể được mã hóa lại, truyền tải và thường thấy.

**授权门控（Consent Gates）。**Mỗi bản xuất khẩu của Klon đều phải có liên quan đến hồ sơ đồng ý có thể xác minh, ví dụ:  本人 Rohit 于 2026-04-22 授权此声音用于 X 用途──存入可检测改的日志──

**检测（Detection）。**AASIST、RawNet2、Wav2Vec2-AASIST 都提供检测器──ASVspoof 2025 挑战赛公布:面对ElevenLabs、VALL-E 2 和 Bark 输出, tỷ lệ lỗi của các nhà kiểm tra tiên tiến nhất là 0.82.3%──

### 2026 年数据(Tài số (2026))

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

Nói thoại người嵌入余弦相似度 (Speaker Embedding Cosine Similarity,SECS)> 0.70 时, hầu hết người nghe thường không thể sẽ xuất với mục tiêu phân biệt.

```figure
sp-voice-factorize
```

## 动手实现(Construit It)

### 第 1 步:以识别合成方式分解,main.py 中的纯代码演示(Bước 1: phân hủy với nhận dạng-sintéze (chỉ có mã demo trong main.py))

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念 đơn giản, chủ yếu thực hiện khối lượng trong `tts_model`Và nói chuyện người trong bộ máy lập trình.

### 第 2 步: dùng F5-TTS 零样本克隆(Bước 2: sao chép không bắn với F5-TTS)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

参考转录必须与音频完全一致,不匹配会破坏对齐.

### 第 3 步: dùng KNN-VC 转换声音(Step 3: chuyển đổi giọng nói với KNN-VC)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC sử dụng WavLM 提取源音频与目标池的逐嵌入,再使用目标池中近邻替换每个源──这是非参数方法,一分钟目标语音即可使用──

### 第 4 步:嵌入水印(Bước 4: nhúng một dấu nước)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约 32位,经 MP3 重编码并加入轻微噪音后仍可检测──

### 第 5 步:授权门控(Bước 5: Cổng đồng ý)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## 常见陷(Thân thủng)

- **参考转录不对齐。**F5-TTS 等模型 yêu cầu văn bản tham khảo và đài tham khảo phù hợp hoàn toàn, bao gồm các điểm tham khảo.
- **参考音频有混响。**                                                                                                                                                                                                                                                              
- **情绪不匹配。**Với một tiếng nói tham khảo nhanh, sẽ làm cho tất cả các sản phẩm xuất đều hiển thị vui vẻ.
- **语言泄漏。**克隆英语说话人后要求说法语,常仍带有原口音;使用跨语言模型 ((XTTS、VALL-E X) ⋅
- **没有水印。**2026 năm 8 tháng 1 từ EU không thể giao hợp pháp.

## 交付成果(Ship It)

保存为 `outputs/skill-voice-cloner.md`❖ Thiết kế bao gồm quyền kiểm soát, ấn và chất lượng mục tiêu của việc xây dựng hoặc chuyển đổi dòng nước.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`◊ thông qua tính toán hai  nói người trong thay đổi trước sau của các ký tự tương tự, trình bày nói người nhúng vào thay đổi。
2. **中等。**用 OpenVoice v2 克隆自己的声音,测量参考与克隆之间的SECS,并通过 Whisper 测量字符错误率(Caracter Error Rate,CER) ⋅
3. **困难。**Trong 20 tháng, công ty đã phát hành thêm SilentCipher, in nước, thực hiện 128 kbps MP3 编解码后检测载, báo cáo tỷ lệ chính xác.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885): Open Source tiên tiến nhất
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)和 [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370):                                                                                                                                                                                                                                                               
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879): dựa trên giải thích  音转换
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975): dựa trên kiểm tra âm thanh chuyển đổi
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher): có thể sử dụng trong sản xuất 32 位音频水印
- [ASVspoof 2025 结果](https://www.asvspoof.org/): Cuộc thi chống lại máy kiểm tra và máy tổng hợp, 2026
