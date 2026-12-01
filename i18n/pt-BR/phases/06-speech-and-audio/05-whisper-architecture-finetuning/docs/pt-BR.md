# Suspiros:架构与微调(Suspiros Arquitetura e Atunamento fino)

> Whisper é uma janela de 30 segundos Transformer 编码器 解码器, em 680.000 horas de mais linguagem weak监督音频文本对上训练──一架构支持多项任务,在99种语言上表现稳健,是2026年参考自动语音识别模型──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(O problema)

O OpenAI lançou o Whisper em setembro de 2022, que é o primeiro modelo de reconhecimento automático de voz em forma de ferramenta já existente em uso geral.

Mas você não pode sempre colocar o sussurro como um fluxo de água em caixa negra.

1. O que é que está dentro dela?
2. Como é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é
3. Qual é o tempo de mudança e como é que se pode fazer?

## 概念(O conceito)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 Transformer 编码器 解码器──

- 输入30 秒对数梅尔频谱图,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 Transformer 块──Large-v3 为 32 层、1280 维、20 个头──
- 解码器:`N`个 Transformer blocos, contendo o efeito auto-atenção e a intersecção de atenção para o código de saída, tamanho e o mesmo que o código de saída.
- 输出:在包含 51,865 个词元的词表上生成字节对编码(Byte-Pair Encoding,BPE)词元。

Grande-v3 tem 15,5 mil milhões de parâmetros. Turbo vai descifrar o sistema de 32 níveis, reduzido para 4 níveis, o atraso reduzido 8 vezes, a taxa de erro de palavras não é de 1%.

**提示词格式（Prompt Format）。**Whisper é um modelo de várias tarefas, através de um sistema de comando de tarefas:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`O que é que você tem a ver com o seu nome?
- `<|transcribe|>`Ou `<|translate|>`: task tag, us source language转录语音,或将其翻译为英语文本──
- `<|notimestamps|>`Salto a tempo, velocidade mais rápida.

提示词让一个模型执行多种任务――把 `<|en|>`改为 `<|fr|>`- Está a ser traduzido em francês.

**30 秒窗口（30-Second Window）。**Todos os processamentos são fixados em 30 segundos na janela, long-audio-parcelamento,短音频填充;; janela não é o processo de processamento original, é por isso que existe o WhisperX、Whisper-Streaming 和 faster-whisper ──────────────────────────────────────────

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自Whisper 自身训练语料──你*必须*使用Whisper 的预处理(`whisper.audio.log_mel_spectrogram`), em vez de `librosa.feature.melspectrogram`- Não.

### 2026 年的变体(Variantes em 2026)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### - Não, não.

O padrão de funcionamento para 2026:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. Utilização `generate_with_loss`回调的 `transformers.Seq2SeqTrainer`- Não.
3. 参数高效方法: 在注意力层的 `q_proj`- Não.`k_proj`- Não.`v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU 内存需求降至1/4,WER 代价小于0.3──
4. Os dados não são suficientes para o código.
5. Utilize Whisper 自带分词器和提示词格式,绝不替换分词器──

社区结果:用20小时医疗口述微调 Medium, WER na medicina词汇 de 12% 降至4.5%;用4小时冰岛语微调 Turbo,WER de 18% 降至6%──

```figure
sp-asr-attention
```

## 动手实现(Construir)

### 第 1 步:直接运行 Whisper(Passo 1: executar Whisper fora da caixa)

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

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用 0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(prevenir nível de ligação)`no_speech_threshold=0.6`(静音检测)

### 第 2 步:长音频分块(Passo 2: forma longa em pedaços)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX  aumentou três funções: 1) Silero 语音活动检测(Voice Activity Detection, VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过 `pyannote.audio`Fazer falar a pessoa separada (Diarização) ⋅ é o principal instrumento de produção de transmissão de 2026 ⋅

### 第 3 步:用 LoRA 微调(Passo 3: afinar com LoRA)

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

随后使用标准 Trainer 循环,每1000 步保存检查点,在留出集上使用词错率,WER)评估──

### 第 4 步:查看每层学到了什么(Passo 4: inspecionar o que cada camada aprende)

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

Usando a visualização do gráfico, você verá a descrição de passos de digitação do codificador quando se forma contra o canto em frente.

## 实际应用(Use It)

Tecnologia de 2026:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) é o CPU + GPU mais rápido de 2026 推理运行时,比原版快4倍,输出相同──

## 2026 anos ainda entrar em produção problemas ((Trampas que ainda enviam em 2026)

- **静音上产生幻觉文本。**O Whisper é um programa de televisão que é muito mais popular e tem um grande impacto na vida dos fãs.
- **`condition_on_previous_text` 级联。**Uma visão de contaminação posterior.`False`- Não.
- **短片段填充。**2 segundos de tempo para 30 segundos de tempo para o final.`pad=False`Ou VAD 门控──
- **错误的梅尔统计量。**Utilize a sua biblioteca em vez de Whisper, produzirá uma saída quase casualizada.`whisper.audio.log_mel_spectrogram`- Não.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-whisper-tuner.md`❖ para um determinado domínio de design Whisper 微调或推理流水线──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`它对 Whisper 风格提示词分词,计算解码的形状预算,并印 10 分钟音频的分块计划──
2. **中等。**Instalação`faster-whisper`, Transcord 10 minutos , em comparação com transcordes artificiais WER `language="auto"`Com obrigação`language="en"`- Não.
3. **困难。**Usando Cara Abraçada `datasets`, seleccionar Whisper não é bom de linguagem (((como Urdu), em 2 horas de dados sobre o uso de LoRA 微调 Medium 两轮,报告 WER 变化──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(Ler mais)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356)O programa de formação e formação
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 - 4 - 4 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 8 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 - 10 -
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747)O que é que se passa com o que se passa?
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper)Baseado em CTranslate2,快4倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper): standar LoRA / 全量微调教程。
