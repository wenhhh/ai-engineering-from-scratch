# Phầm:架构与微调(Phầm  Kiến trúc & Đơn giản)

> Whisper là cửa sổ kéo dài 30 giây Transformer 编码器 解码器, trong 680.000 giờ nhiều ngôn ngữ kém giám sát 音频 文本对上训练── một cấu trúc hỗ trợ nhiều nhiệm vụ, trong 99 ngôn ngữ biểu hiện ổn định, là 2026 năm tham khảo mô hình nhận dạng tự động ngôn ngữ──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Vấn đề)

OpenAI đã phát hành Whisper vào tháng 9 năm 2022, đây là mô hình nhận dạng giọng nói tự động đầu tiên được giao dịch với các công cụ hiện tại chung: DATASIGNING, ASR:输入音频、获得文本,支持99种语言、耐噪声,还能运行在笔记本电脑── đến năm 2024, OpenAI đã ra mắt Large-v3 和 Turbo; đến năm 2026, từ người dùng tải về播客、语音助手 đến YouTube 字幕, Whisper 都是默认基线──

Nhưng bạn không thể mãi mãi đưa Whisper như là một dòng nước đen. Phong trào trong lĩnh vực sẽ làm cho nó thất bại: thuật ngữ, nói chuyện, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng nói, tiếng, tiếng nói, tiếng, tiếng, tiếng nói, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, tiếng, nói, tiếng, tiếng, nói, tiếng, nói, nói, nói, nói, tiếng, tiếng, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói, nói

1. Bên trong nó là cái gì đó.
2. 如何正确输入分块、流式或长音频──
3. 何時需要微调,以及如何微调.

## 概念(The Concept)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 Transformer 编码器 解码器。

- 输入:30 秒对数Mel频谱图,80 维Mel特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 Transformer 块──Large-v3 为 32层、1280维、20个头──
- 解码器:`N`个 Transformer 块, chứa sự chú ý tự động và sự chú ý giao thông phát ra cho bộ lập trình, kích thước giống với bộ lập trình.
- 输出: trong chứa 51,865 个词元的词表上生成字节对编码(Byte-Pair Encoding,BPE)词元。

Lớn v3 có 15,5 tỷ tham số. Turbo sẽ giải mã từ 32 tầng giảm xuống 4 tầng, chậm trễ giảm 8 lần, tỷ lệ lỗi từ trở lại không lên đến 1%.

**提示词格式（Prompt Format）。**Whisper là mô hình đa nhiệm vụ, thông qua giải mã máy提示词中的特殊词元控制任务:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`:语言标签,标明音频中说的语言──省略它,Whisper 会先检测语言──
- `<|transcribe|>`Hoặc`<|translate|>`: nhiệm vụ标签, dùng ngôn ngữ nguồn chuyển âm, hoặc将其翻译为英语文本──
- `<|notimestamps|>`Đúng là: nhảy qua từ cấp thời gian, tốc độ nhanh hơn.

提示词让一个模型执行多种任务――把 `<|en|>`改为 `<|fr|>`, nó đã chuyển sang tiếng Pháp.

**30 秒窗口（30-Second Window）。**Tất cả các xử lý đều được cố định trên cửa sổ 30 giây, dài âm thanh, ngắn âm thanh, đầy.

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自Whisper 自身训练语料──你*必须*使用Whisper 的预处理(`whisper.audio.log_mel_spectrogram`),而非 `librosa.feature.melspectrogram`

### 2026 年的变体(Các biến thể vào năm 2026)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(Tình chỉnh tinh tế)

Quy trình tiêu chuẩn năm 2026:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. 使用带 `generate_with_loss`回调的 `transformers.Seq2SeqTrainer`
3. Phương pháp hiệu quả cao: trong tập trung`q_proj``k_proj``v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU 内存需求降至1/4,WER 代价小于0.3──
4. Số liệu thiếu 10 小时时结编码器, chỉ có một bộ điều chỉnh nhỏ.
5. Sử dụng Whisper 自带分词器和提示词格式,绝不替换分词器──

Kết quả cộng đồng: dùng 20 giờ nói về y tế 微调 trung bình, WER trên từ ngữ y tế từ 12% xuống còn 4.5%; dùng 4 giờ nói về Iceland 微调 Turbo, WER từ 18% xuống còn 6%。

```figure
sp-asr-attention
```

## 动手实现(Construit It)

### 第 1 步:直接运行 Whisper(Step 1: chạy Whisper ra khỏi hộp)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe(
    "clip.wav",
    language="en",
    task="transcribe",
    temperature=0.0,
    condition_on_previous_text=False,  # prevents runaway repetition
)
print(result["text"])
for seg in result["segments"]:
    print(f"[{seg['start']:.2f}–{seg['end']:.2f}] {seg['text']}")
```

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用 0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(防止级联幻觉) và `no_speech_threshold=0.6`(静音检测)

### 第 2 步:长音频分块(Bước 2: hình dạng dài)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX  tăng thêm 3 chức năng: 1) Silero 语音活动检测(Voice Activity Detection,VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过`pyannote.audio`Làm nói chuyện người phân chia (diary) ⋅ nó là công cụ chủ lực sản xuất chuyển tiếp năm 2026 ⋅

### 第 3 步: dùng LoRA 微调(Bước 3: sắp xếp tốt với LoRA)

```python
from transformers import WhisperForConditionalGeneration, WhisperProcessor
from peft import LoraConfig, get_peft_model

model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-large-v3-turbo")
lora = LoraConfig(
    r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"],
    lora_dropout=0.1, bias="none", task_type="SEQ_2_SEQ_LM",
)
model = get_peft_model(model, lora)
# model.print_trainable_parameters()  -> ~3M trainable / 809M total
```

Sau đó sử dụng tiêu chuẩn Trình huấn luyện viên vòng, mỗi 1000 bước lưu trữ điểm kiểm tra, trong留出集上使用词错率(Word Error Rate,WER) đánh giá。

### 第 4 步:查看每层学到了什么(Bước 4: kiểm tra những gì mỗi lớp học được)

```python
# Grab cross-attention weights during decode to see what the decoder attends to.
with torch.inference_mode():
    out = model.generate(
        input_features=features,
        return_dict_in_generate=True,
        output_attentions=True,
    )
# out.cross_attentions: layer × head × step × src_len
```

Sử dụng nhiệt lực hình ảnh, bạn sẽ thấy giải mã bước quét máy lập trình khi hình thành đối với góc line đối với nhau.

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) là CPU + GPU nhanh nhất năm 2026 推理运行时,比原版快4倍,输出相同──

## 2026 年仍会进入生产问题(Thân thủng vẫn xuất khẩu vào năm 2026)

- **静音上产生幻觉文本。**Whisper's phụ đề tập luyện dữ liệu bao gồm: 感谢观看!、请订阅!和歌词──调用前始终使用 VAD门控──
- **`condition_on_previous_text` 级联。**Một lần thấy được một cái cửa sổ sau khi bị ô nhiễm.`False`
- **短片段填充。**2 giây 音频填充至30 giây后,尾部静音可能触发幻觉──使用 `pad=False`Hoặc là VAD 门控.
- **错误的梅尔统计量。**Sử dụng các tính năng của thư viện thay vì tiếng thì thầm, sẽ tạo ra gần như tự nhiên của các đầu ra.`whisper.audio.log_mel_spectrogram`

## 交付成果(Ship It)

保存为 `outputs/skill-whisper-tuner.md`❖ Đối với một lĩnh vực nhất định thiết kế 微调或推理流水线──

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`▽ nó đối với Whisper 风格提示词分词,计算解码的形状预算,并印 10 分钟音频的分块计划──
2. **中等。**                                          `faster-whisper`, chuyển âm 10 phút播客, với chuyển âm nhân tạo so với WER.`language="auto"`Với sự bắt buộc`language="en"`
3. **困难。**Sử dụng Nhìn Ngực `datasets`, chọn Whisper 不擅长的语言 (如乌尔都语), trong 2 小时数据上使用 LoRA 微调 Medium 两轮,报告 WER 变化──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356): cấu trúc và chương trình đào tạo ban đầu
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 Lớp giải mã, 8 lần tăng tốc.
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747):长音频、词级对齐和说话的人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): dựa trên CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper):标准 LoRA / 全量微调教程。
