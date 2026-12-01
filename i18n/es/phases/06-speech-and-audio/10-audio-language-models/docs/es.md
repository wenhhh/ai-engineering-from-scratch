# 音频语言模型:Qwen2.5-Omni、Audio Flamingo 与 GPT-4o Audio(Modelos de audio-lenguaje  Qwen2.5-Omni, Audio Flamingo, GPT-4o Audio)

> El modelo de lenguaje de audio de 2026 puede ser evaluado en términos de voz, sonido y música. En MMAU-Pro, el modelo de GPT-4o es el Qwen2.5-Omni-7B.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 12 · 03（视觉语言模型），阶段 7 · 10（音频 Transformer）
**Time:** ~45 分钟

## 问题(El problema)

Una sección de 5 segundos de audio en el que primero hay un perro gritando, alguien gritando ¡¡paren!, luego está en silencio.

- **转录。**说了什么? pertenece a la automatización de la lengua (Automatic Speech Recognition, ASR) 
- **语义推理。**¿Este hombre está en peligro? Necesita un entendimiento conjunto de los gritos y la voz del perro.
- **音乐推理。**¿Qué instrumentos están tocando la melodía?
- **长音频检索。**¿En esta clase de 90 minutos, el profesor explicó la disminución de la escala?

Un modelo a través de una frase de sugerencia responde a estas preguntas, es**音频语言模型（Audio-Language Model，ALM；大型版本也称 LALM）** Diferente de la pura ASR, LALM 生成自由形式的自然语言回答, no sólo es traducción

## 概念(El concepto)

![音频语言模型：音频编码器、投影器与大语言模型解码器](../assets/alm-architecture.svg)

### 三组件模板(La plantilla de tres componentes)

Cada LAM de 2026 tiene la misma estructura:

1. **音频编码器（Audio Encoder）。**Se susurra 编码器、BEATs、CLAP、WavLM, o modelo de codificador autodeterminado。
2. **投影器（Projector）。**Usando la tecnología de percepción de múltiples capas o capas, el MLP se conecta con el lenguaje de los modelos de lenguaje.
3. **大语言模型（Large Language Model，LLM）。**基于 Llama、Qwen 或 Gemma 的解码器,接收交错的文本与音频词元,生成文本──

训练:

- **阶段 1。**结编码器和LLM, sólo en ASR / 音频描述数据上训练投影器──
- **阶段 2。**En el seguimiento de la instrucción de la tarea de la frecuencia de la música (en inglés)
- **阶段 3（可选）。**语音输入和输出需要增加语音解码器,Qwen2.5-Omni 和 AF3-Chat 采用这种方式──

### 2026 年模型版图(El mapa modelo de 2026)

| 模型 | 骨干 | 音频编码器 | 输出模态 | 获取方式 |
|-------|----------|---------------|-----------------|--------|
| Qwen2.5-Omni-7B | Qwen2.5-7B | 自定义 + Whisper | 文本 + 语音 | Apache-2.0 |
| Qwen3-Omni | Qwen3 | 自定义 | 文本 + 语音 | Apache-2.0 |
| Audio Flamingo 3 | Qwen2 | AF-CLAP | 文本 | NVIDIA 非商业 |
| Audio Flamingo Next | Qwen2 | AF-CLAP v2 | 文本 | NVIDIA 非商业 |
| SALMONN | Vicuna | Whisper + BEATs | 文本 | Apache-2.0 |
| LTU / LTU-AS | Llama | CAV-MAE | 文本 | Apache-2.0 |
| GAMA | Llama | AST + Q-Former | 文本 | Apache-2.0 |
| Gemini 2.5 Flash/Pro（闭源） | Gemini | 专有 | 文本 + 语音 | API |
| GPT-4o Audio（闭源） | GPT-4o | 专有 | 文本 + 语音 | API |

### 基准现实检验,2026 年(Control de realidad de referencia (2026))

**MMAU-Pro。**1800 para preguntas y respuestas, abarcando el lenguaje, la voz, la música y la mezcla de tareas, también incluye varios grupos de frecuencias.

| 模型 | 总体 | 语音 | 声音 | 音乐 | 多音频 |
|-------|---------|--------|-------|-------|-------------|
| Gemini 2.5 Pro | ~60% | 73.4% | 51.9% | 64.9% | ~22% |
| Gemini 2.5 Flash | ~57% | 73.4% | 50.5% | 64.9% | 21.2% |
| GPT-4o Audio | 52.5% | — | — | — | 26.5% |
| Qwen2.5-Omni-7B | 52.2% | 57.4% | 47.6% | 61.5% | ~20% |
| Audio Flamingo 3 | ~54% | — | — | — | — |
| Audio Flamingo Next | LongAudioBench 最先进水平 | — | — | — | — |

**多音频一列暴露了所有模型的短板。**La tasa de exactidumbre de las conjeturas es del 25%, la mayoría de los modelos están cerca de este nivel.

### 2026 años LALM 有用的场景(Donde LALM son útiles en 2026)

- **呼叫中心录音合规审计。**¿Ha dicho el cliente el contenido de la declaración de la normativa?
- **无障碍。**A los usuarios sordos se les puede explicar el evento de sonido, no sólo el registro.
- **内容审核。**检测暴力语言、威胁语气及背景上下文──
- **播客 / 会议分章。**Por lo tanto, no sólo se puede decir que el lenguaje es un lenguaje de la lengua.
- **音乐曲库分析。** encontrar todos los B 段发生转调的曲目──

### 尚不适用的场景(Donde no son (todavía) útiles)

- 细粒度乐理,细于和弦层面的分析──
- 长对话中带话人归属的推理, más de 10 minutos en el proceso de retrocesión.
- Más de un 22 por ciento de la audiencia en la que se habla.
- 实时流式推理, la mayoría de los modelos adoptan el método de la venta en masa.

```figure
v4-alm-tokens
```

## 动手实现(Construirlo)

### 第 1 步: consulta Qwen2.5-Omni(Pase 1: consulta Qwen2.5-Omni)

```python
from transformers import AutoModelForCausalLM, AutoProcessor

processor = AutoProcessor.from_pretrained("Qwen/Qwen2.5-Omni-7B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-Omni-7B", torch_dtype="auto")

audio, sr = load_wav("clip.wav", sr=16000)
messages = [{
    "role": "user",
    "content": [
        {"type": "audio", "audio": audio},
        {"type": "text", "text": "What sounds do you hear, and what's happening?"},
    ],
}]
inputs = processor.apply_chat_template(messages, tokenize=True, return_tensors="pt")
output = model.generate(**inputs, max_new_tokens=200)
print(processor.decode(output[0], skip_special_tokens=True))
```

### 第 2 步:投影器模式(Pase 2: el patrón del proyector)

```python
import torch.nn as nn

class AudioProjector(nn.Module):
    def __init__(self, audio_dim=1280, llm_dim=4096):
        super().__init__()
        self.down = nn.Linear(audio_dim, llm_dim)
        self.act = nn.GELU()
        self.up = nn.Linear(llm_dim, llm_dim)

    def forward(self, audio_features):
        return self.up(self.act(self.down(audio_features)))
```

En la mayoría de los casos, el proyector se compone de 1 3 个线性层.

### 第 3 步:测试 MMAU / LongAudioBench(Pase 3: evaluación comparativa MMAU / LongAudioBench)

```python
from datasets import load_dataset
mmau = load_dataset("gamma-lab-umd/MMAU-Pro", split="test")
mcq = mmau.filter(lambda item: len(item["choices"] or []) > 1)

correct = 0
for item in mcq:
    answer = call_model(item["audio_path"], item["question"], item["choices"])
    if answer == item["answer"]:
        correct += 1
print(f"Accuracy: {correct / len(mcq):.3f}")
```

`audio_path`Indicando el conjunto de datos en el almacén`data.zip`(aproximadamente 47 GB), por lo tanto, el evaluador previamente necesita descargar y resolver la presión. Este ciclo de ajuste completo solo se utiliza para el examen de racionalidad básica, y sus resultados no pueden compararse directamente con los resultados de MMAU-Pro 基准 ya publicados.`model_output`列, luego运行 [MMAU-Pro 仓库](https://github.com/sonalkum/MMAUPro)En el centro`evaluate_mmau_pro_comprehensive.py` Deben ser diferentes los informes `category`(habla, sonido, música, múltiples, etc.) como resultado, el número de puntos débiles del modelo se oculta.

## 实际应用(Use It)

| 任务 | 2026 年选择 |
|------|-----------|
| 自由形式音频问答，开放 | Qwen2.5-Omni-7B |
| 长音频最佳开放模型 | Audio Flamingo Next |
| 最佳封闭模型 | Gemini 2.5 Pro |
| 语音输入与输出智能体 | Qwen2.5-Omni 或 GPT-4o Audio |
| 音乐推理 | Audio Flamingo 3 或 2，使用专门面向音乐的 AF-CLAP |
| 呼叫中心审计 | 通过 API 使用 Gemini 2.5 Pro，结合政策文档的检索增强生成（RAG） |

## 常见陷(Pitras)

- **过度相信多音频能力。**Si la tarea pregunta qué fragmentos tienen X, la representación horizontal de las secuencias es real.
- **长音频退化。**超过 10 minutos, la mayoría de los modelos de habla se clasifican a la clase de la clase de habla.
- **静音幻觉。**Usando Whisper 编码器的 LALM 继承了同类问题──加入语音活动检测(VAD)门控──
- **挑选有利基准。**厂商博客突出表现最好的类别──应亲自运行 MMAU-Pro 多音频子集──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-alm-picker.md`△ para darse un determinado audio de la comprensión de tareas seleccionar LALM、基准子集和输出模态(文本或语音) ⋅

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , y , , , , , , , , , , , , , y , , , , , , , , , , , , , , y , , , , , , , , , , , ,
2. **中等。**En 100 ejemplos de lenguaje de MMAU-Pro, evaluó Qwen2.5-Omni-7B, comparando con el informe del trabajo.
3. **困难。**构建最小音频描述基线:BEATs 编码器、两层投影机、结的 Llama-3.2-1B── sólo en AudioCaps 上微调投影机, en Clotho-AQA 上与 SALMONN 比较──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 大型音频语言模型（Large Audio-Language Model，LALM） | 音频 ChatGPT | 音频编码器加投影器加 LLM 解码器。 |
| 投影器（Projector） | 适配器 | 将音频特征映射到 LLM 嵌入空间的小型 MLP。 |
| MMAU | 那个基准 | 跨语音、声音和音乐的 1 万对音频问答。 |
| MMAU-Pro | 更难的 MMAU | 1800 道多音频或偏重推理的问题。 |
| LongAudioBench | 长音频评估 | 多分钟片段搭配语义查询。 |
| 语音输入与输出（Voice-In / Voice-Out） | 语音原生 | 模型直接接收并输出语音，不绕道文本。 |

## 延伸阅读(Lea más)

- [Chu 等（2024）：Qwen2-Audio 论文](https://arxiv.org/abs/2407.10759): referencias a la arquitectura
- [Alibaba（2025）：Qwen2.5-Omni 模型](https://huggingface.co/Qwen/Qwen2.5-Omni-7B):语音输入与输出──
- [NVIDIA（2025）：Audio Flamingo 3 论文](https://arxiv.org/abs/2507.08128): 开放长音频领先模型──
- [NVIDIA（2026）：Audio Flamingo Next 论文](https://arxiv.org/abs/2604.10905)El nivel de trabajo es el más alto.
- [Tang 等（2023）：SALMONN 论文](https://arxiv.org/abs/2310.13289): Doble editor de la máquina de escribir
- [MMAU-Pro 排行榜](https://sonalkum.github.io/mmau-pro/) 2026 年实时排名──
