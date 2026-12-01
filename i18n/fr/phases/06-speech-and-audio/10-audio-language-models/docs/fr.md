# 音频语言模型:Qwen2.5-Omni、Audio Flamingo 与 GPT-4o Audio(Models de langue audio  Qwen2.5-Omni, Audio Flamingo, GPT-4o Audio)

> Le modèle de langage audio de 2026 peut être considéré par le monde entier.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 12 · 03（视觉语言模型），阶段 7 · 10（音频 Transformer）
**Time:** ~45 分钟

## 问题(Le problème)

Un chien crie d'abord, quelqu'un crie arrêt, puis tu restes silencieux.

- **转录。**说了什么? appartient à l'automatisation de la reconnaissance du langage, ASR)
- **语义推理。**Il faut comprendre que le chien crie, crie et écoute.
- **音乐推理。**Quels instruments jouent la mélodie ?
- **长音频检索。**Dans cette classe de 90 minutes, où est le professeur qui a expliqué la baisse du degré ?

Un modèle à travers un conseil répond à ces questions, c'est**音频语言模型（Audio-Language Model，ALM；大型版本也称 LALM）** diffère de la pure ASR, LALM 生成自由形式的自然语言答案, pas seulement de la traduction

## 概念(Le concept)

![音频语言模型：音频编码器、投影器与大语言模型解码器](../assets/alm-architecture.svg)

### 三组件模板(Le modèle à trois composants)

Chaque LALM de 2026 aura la même structure:

1. **音频编码器（Audio Encoder）。**Whisper 编码器、BEATs、CLAP、WavLM, ou modèle de codeur auto-défini
2. **投影器（Projector）。**Utilisé par le système de perception multiplate (Multilayer Perceptron, MLP), il est utilisé pour créer des images de la langue.
3. **大语言模型（Large Language Model，LLM）。**基于 Llama、Qwen 或 Gemma 的解码器,接收交错的文本与音频词元,生成文本──

训练:

- **阶段 1。**结编码器和LLM, uniquement dans les données de description ASR / 音频
- **阶段 2。**En suivant l'ordre de la tâche de la musique (en suivant l'ordre de la musique)
- **阶段 3（可选）。**语音输入和输出需要增加语音解码器,Qwen2.5-Omni 和 AF3-Chat 采用这种方式──

### 2026 年模型版图(La carte modèle de 2026)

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

### 基准现实检验,2026 年(Crédit de réalité de référence (2026))

**MMAU-Pro。**1800 à la question et à la réponse, couvrant les tâches de formation, de formation et de formation.

| 模型 | 总体 | 语音 | 声音 | 音乐 | 多音频 |
|-------|---------|--------|-------|-------|-------------|
| Gemini 2.5 Pro | ~60% | 73.4% | 51.9% | 64.9% | ~22% |
| Gemini 2.5 Flash | ~57% | 73.4% | 50.5% | 64.9% | 21.2% |
| GPT-4o Audio | 52.5% | — | — | — | 26.5% |
| Qwen2.5-Omni-7B | 52.2% | 57.4% | 47.6% | 61.5% | ~20% |
| Audio Flamingo 3 | ~54% | — | — | — | — |
| Audio Flamingo Next | LongAudioBench 最先进水平 | — | — | — | — |

**多音频一列暴露了所有模型的短板。**Le taux d'exactitude des conjectures est de 25%, la plupart des modèles sont situés à ce niveau.

### 2026 années LALM 有用的场景(où les LALM sont utiles en 2026)

- **呼叫中心录音合规审计。**客服是否 a déclaré le contenu de la déclaration prévue?
- **无障碍。**À l'utilisateur sourd, décrire l'événement sonore, et non seulement le transférer.
- **内容审核。**检测暴力语言、威胁语气及背景上下文──
- **播客 / 会议分章。**Il est également possible de faire des remarques sur les différents aspects de la vie.
- **音乐曲库分析。** trouver tous les B 段发生转调的曲目──

### 尚不适用的场景(Là où ils ne sont pas (encore) utiles)

- 细粒度乐理,细于和弦层面的分析──
- Le débat a été prolongé en 10 minutes.
- Il y a aussi des émissions de 22 à 26%.
- La plupart des modèles utilisent des méthodes de calcul en masse.

```figure
v4-alm-tokens
```

## 动手实现(Cachez-le)

### 第 1 步: enquête Qwen2.5-Omni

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

### 第 2 步:投影器模式(Étapes 2: le modèle du projecteur)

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

Comme c'est simple, le projecteur est généralement composé de 13 个线性层.

### 第 3 步:测试 MMAU / LongAudioBench(Étapes 3: comparation MMAU / LongAudioBench)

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

`audio_path`Indirect dans le stockage de données`data.zip`(environ 47 Go), donc le rating pré-neutons télécharger et résoudre les problèmes. Ce cycle de correspondance complet est uniquement utilisé pour les tests de rationalité fondamentale, ses résultats ne peuvent être comparés directement aux résultats de base de MMAU-Pro publiés.`model_output`列, puis运行 [MMAU-Pro 仓库](https://github.com/sonalkum/MMAUPro)Le centre`evaluate_mmau_pro_comprehensive.py` Les rapports doivent être séparés.`category`(parleur, son, musique, etc.) résultent des faiblesses du modèle.

## 实际应用(Utilisez-le)

| 任务 | 2026 年选择 |
|------|-----------|
| 自由形式音频问答，开放 | Qwen2.5-Omni-7B |
| 长音频最佳开放模型 | Audio Flamingo Next |
| 最佳封闭模型 | Gemini 2.5 Pro |
| 语音输入与输出智能体 | Qwen2.5-Omni 或 GPT-4o Audio |
| 音乐推理 | Audio Flamingo 3 或 2，使用专门面向音乐的 AF-CLAP |
| 呼叫中心审计 | 通过 API 使用 Gemini 2.5 Pro，结合政策文档的检索增强生成（RAG） |

## - Je suis en train de vous dire.

- **过度相信多音频能力。**Si l'on se demande quel est le segment X, l'expression horizontale est réelle.
- **长音频退化。**超过10分钟, la plupart des modèles de talkman appartiennent à la catégorie de la faute.
- **静音幻觉。**Utilisation de Whisper 编码器的 LALM 继承了同类问题──加入语音活动检测(VAD)门控──
- **挑选有利基准。**厂商博客突出表现最好的类别──应亲自运行 MMAU-Pro 多音频子集──

## 交付成果(Envoyez-le)

保存为 `outputs/skill-alm-picker.md`◊ Pour une tâche de compréhension de la langue, choisir LALM、基准子集和输出模态 (en anglais seulement)

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, voir le modèle de projecteur de l'enseignement, ainsi que les modèles de LALM 路由从音频嵌入、文本词元到输出词元
2. **中等。**Dans 100 exemples de langage MMAU-Pro, Qwen2.5 Omni-7B est évalué par rapport au rapport de l'étude.
3. **困难。**构建最小音频描述基线:BEATs 编码器、两层投影机、结的Llama-3.2-1B──仅在AudioCaps 上微调投影机,在Clotho-AQA 上与SALMONN比较──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 大型音频语言模型（Large Audio-Language Model，LALM） | 音频 ChatGPT | 音频编码器加投影器加 LLM 解码器。 |
| 投影器（Projector） | 适配器 | 将音频特征映射到 LLM 嵌入空间的小型 MLP。 |
| MMAU | 那个基准 | 跨语音、声音和音乐的 1 万对音频问答。 |
| MMAU-Pro | 更难的 MMAU | 1800 道多音频或偏重推理的问题。 |
| LongAudioBench | 长音频评估 | 多分钟片段搭配语义查询。 |
| 语音输入与输出（Voice-In / Voice-Out） | 语音原生 | 模型直接接收并输出语音，不绕道文本。 |

## 延伸阅读(Profondir la lecture)

- [Chu 等（2024）：Qwen2-Audio 论文](https://arxiv.org/abs/2407.10759): référence à l'architecture
- [Alibaba（2025）：Qwen2.5-Omni 模型](https://huggingface.co/Qwen/Qwen2.5-Omni-7B):语音输入与输出──
- [NVIDIA（2025）：Audio Flamingo 3 论文](https://arxiv.org/abs/2507.08128): ouverture longue voix
- [NVIDIA（2026）：Audio Flamingo Next 论文](https://arxiv.org/abs/2604.10905)Le niveau de la première édition.
- [Tang 等（2023）：SALMONN 论文](https://arxiv.org/abs/2310.13289): Double codeur pré-décédent
- [MMAU-Pro 排行榜](https://sonalkum.github.io/mmau-pro/) 2026 年实时排名──
