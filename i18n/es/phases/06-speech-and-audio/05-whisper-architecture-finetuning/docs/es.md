# Susurro:架构与微调(Susurro  Arquitectura y ajuste fino)

> Whisper es una ventana de 30 segundos Transformer 编码器 解码器, en 680.000 horas más lenguaje deficiente monitor音频文本对上训练── una estructura que apoya múltiples tareas, en 99 idiomas, es un modelo de reconocimiento automático de idiomas de referencia para el año 2026──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(El problema)

OpenAI lanzó Whisper en septiembre de 2022, es el primer modelo de reconocimiento automático de voz en forma de herramienta de entrega en uso general.

Pero no puedes siempre poner el susurro como una línea de flujo de agua en un cuadro negro.

1. En su interior es lo que es.
2. ¿Cómo se puede hacer correctamente la entrada de un bloque de datos?
3. ¿Cuándo necesita una pequeña modificación, y cómo se puede hacer?

## 概念(El concepto)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 Transformer 编码器 解码器。

- 输入30 秒对数梅尔频谱图,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 Transformer 块──Large-v3 为 32 niveles、1280 维、20 个头──
- 解码器:`N`个 Bloques de transformador, que contienen la atención de la causa y la atención de la intersección de la salida del codificador, el tamaño es el mismo que el codificador.
- 输出: contenida 51.865 个词元的词表上生成字节对编码(Byte-Pair Encoding, BPE)词元。

El mayor número de v3 tiene 15,5 mil millones de parámetros. Turbo reducirá el descifrador de 32 niveles a 4 niveles, la retraso se acortará 8 veces, el índice de error de palabras se reducirá a un 1%.

**提示词格式（Prompt Format）。**El susurro es un modelo de múltiples tareas, a través de un sistema de control de tareas.

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`El idioma de la provincia es el idioma de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la provincia de la del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del
- `<|transcribe|>`O `<|translate|>`: tarea etiqueta, usurlanguage转录语音, o将其翻译为英语文本──
- `<|notimestamps|>`Salto por el tiempo, más rápido.

提示词让一个模型执行多种任务――把 `<|en|>`改为     cambió por`<|fr|>`, se ha convertido en francés.

**30 秒窗口（30-Second Window）。**Todos los procesamientos están fijados en 30 segundos en la ventana, el tiempo de tiempo de la ventana, el tiempo de la ventana no es el tiempo de la ventana, es por eso que existe el flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo de flujo

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自Whisper 自身训练语料──你*必须*使用Whisper 的预处理(`whisper.audio.log_mel_spectrogram`), y no `librosa.feature.melspectrogram`¿Qué es eso?

### 2026 años de cambios (variantes en 2026)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(Fine-tuning)

El proceso estándar para 2026:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. Uso de la mano`generate_with_loss`Regreso de`transformers.Seq2SeqTrainer`¿Qué es eso?
3. 参数高效方法: en el nivel de atención `q_proj`¿Qué es esto?`k_proj`¿Qué es esto?`v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU 内存需求降至1/4,WER 代价小于0.3──
4. Los datos no son suficientes para el código de código.
5. Uso Whisper 自带分词器和提示词格式,绝不替换分词器──

社区结果: con 20 小时医疗口述微调 Medium, WER en el vocabulario médico desde 12% 降至4.5%; con 4 小时冰岛语微调 Turbo, WER desde 18% 降至6%──

```figure
sp-asr-attention
```

## 动手实现(Construirlo)

### 第 1 步: directa运行 Susurro(Pase 1: ejecuta Susurro fuera de la caja)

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

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用 0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(prevenir la situación de la sociedad) y `no_speech_threshold=0.6`(静音检测)

### Paso 2: forma larga en pedazos)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX  aumentó tres funciones: 1) Silero 语音活动检测(Voice Activity Detection, VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过`pyannote.audio`Hace un discurso de gente separada de la Diarización.

### Paso 3: ajustar a lora)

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

随后使用标准 Trainer 循环,每1000 步保存检查点,在留出集上使用词错率(Word Error Rate,WER)评估──

### Paso 4: inspeccionar lo que cada capa aprende)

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

Con la visualización de la gráfica de calor, se puede ver la formación de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea

## 实际应用(Use It)

Tecnología de 2026:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) es el CPU + GPU más rápido del año 2026 推理运行时,比原版快4倍,输出相同──

## 2026 años todavía entrar en producción problemas(Trampas que todavía envían en 2026)

- **静音上产生幻觉文本。**Los datos de entrenamiento de susurros incluyen 感谢观看!、请订阅!和歌词──调用前始终使用 VAD门控──
- **`condition_on_previous_text` 级联。**Una vez que se haya visto contaminación posterior a la ventana, excepto si se necesita un flujo transversal, se debe establecer`False`¿Qué es eso?
- **短片段填充。**2 segundos de tiempo de carga hasta 30 segundos después, el final de la sesión puede tener un efecto negativo.`pad=False`O VAD 门控──
- **错误的梅尔统计量。**Utiliza la librería de los rasgos más característicos que el susurro, se producirá un casi casual de la salida.`whisper.audio.log_mel_spectrogram`¿Qué es eso?

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-whisper-tuner.md`◊ para un determinado campo de diseño

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`△ Se trata de un programa de programación de la lengua inglesa.
2. **中等。**Instalación`faster-whisper`, Transcripción 10 minutos de programación, con la traducción artificial comparada con WER.`language="auto"`Con la obligación`language="en"`¿Qué es eso?
3. **困难。**Usando el rostro abrazado `datasets`, seleccionar Susurro no es un buen idioma (如乌尔都语), en 2 小时数据上使用 LoRA 微调 Medium 两轮,报告 WER 变化──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(Lea más)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356)El programa de formación y formación
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 niveles de desbloqueo, 8 veces más acelerado.
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747):长音频、词级对齐和说话的人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): Basado en CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper)El programa de trabajo de la Universidad de San Francisco (U.S.A.)
