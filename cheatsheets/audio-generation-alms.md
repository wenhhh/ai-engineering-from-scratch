---
id: audio-generation-alms
title: 音乐生成与音频语言模型
code: MG
subtitle: 编解码词元、MusicGen、音频编码器与投影器、Thinker 与 Talker、TTFAB 预算及常见音频陷阱。
hue: 285
sources: phases/06-speech-and-audio/09-music-generation, phases/06-speech-and-audio/10-audio-language-models, phases/08-generative-ai/11-audio-generation, phases/12-multimodal-ai/19-audio-language-whisper-to-af3, phases/12-multimodal-ai/20-omni-models-thinker-talker
source_hash: 453110680f89bafa
---

## 音频如何化为编解码词元
type: architecture
from: phases/08-generative-ai/11-audio-generation/docs/en.md

```arch
node | wave | 1,1 | 原始波形 | 16-48 kHz | client
node | enc | 2,1 | 卷积编码器 | 每时间步向量 | process
node | rvq | 3,1 | RVQ | 8 码本 @ 75 Hz | store
node | gen | 3,2 | 生成器 | token-AR 或扩散 | model
node | dec | 2,2 | 解码器 | 词元还原音频 | process
node | out | 1,2 | 音频输出 | |
edge | wave | enc |
edge | enc | rvq | 向量
edge | rvq | gen | 码本索引
edge | gen | dec | 新词元
edge | dec | out |
```

## 关键性能数字
type: concepts
from: phases/08-generative-ai/11-audio-generation/docs/en.md, phases/06-speech-and-audio/09-music-generation/docs/en.md, phases/12-multimodal-ai/19-audio-language-whisper-to-af3/docs/en.md, phases/12-multimodal-ai/20-omni-models-thinker-talker/docs/en.md

- **编解码速率**: 75 Hz 下 8 层 RVQ 码本每秒产出 600 个词元。
- **流式下限**: 75 帧/秒下，每路用户必须至少生成 ≥75 tokens/sec。
- **Talker 下限**: 50 Hz 语音词元要求 Talker 输出至少 ≥50 tok/s。
- **码本大小**: 常见配置为 1024 或 2048 个条目。
- **MusicGen 编解码器**: 32 kHz 采样率下的 4 码本 EnCodec。
- **Log-Mel 形状**: 100 Hz 帧率下 30 秒音频对应 (3000, 80)。
- **端到端往返**: 低于 500ms 时，用户基本不再察觉延迟。

## 两大生成器家族
type: concepts
from: phases/08-generative-ai/11-audio-generation/docs/en.md, phases/06-speech-and-audio/09-music-generation/docs/en.md

- **词元自回归（Token-AR）**: 在展平后的 RVQ 词元序列上运行仅解码器 Transformer。
- **延迟并行（Delayed parallel）**: MusicGen 为 K 条码本流施加逐流偏移并行生成。
- **VALL-E**: 仅凭文本提示词与一段 3 秒人声样本即可合成目标音色语音词元。
- **潜空间扩散**: Stable Audio Open 在压缩音频潜空间运行，擅长生成无缝循环乐段。
- **流匹配（Flow matching）**: Stable Audio 2.5 将其应用于连续音频潜表示。
- **演进趋势**: 音乐生成由流匹配占优；语音生成则由词元自回归主导。

## MusicGen、旋律引导与 FAD
type: annotated-code
lang: python
from: phases/06-speech-and-audio/09-music-generation/docs/en.md

```python
from audiocraft.models import MusicGen
model = MusicGen.get_pretrained("facebook/musicgen-small")  # 300M 参数，推理速度快
model.set_generation_params(duration=10)  # 生成音频秒数
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)  # 32 kHz 采样率保存
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(  # 保留原旋律，替换乐器音色
    ["jazz piano cover"], melody.squeeze(), sr)
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()  # 基于 VGGish 嵌入计算距离
fad.get_fad_score("generated_folder/", "reference_folder/")  # 越低越好
```

## 音频语言模型训练模板
type: flow
from: phases/06-speech-and-audio/10-audio-language-models/docs/en.md

1. **音频编码器**: 用 Whisper 编码器、BEATs、CLAP 或 WavLM 提取特征。
2. **投影器（Projector）**: 用线性层或 MLP 将音频特征映射到 LLM 嵌入空间。
3. **LLM 主干**: 解码器读取交错排列的文本与音频词元并输出文本。
4. **第 1 阶段**: 冻结编码器与 LLM，仅在 ASR 或音频描述数据上训练投影器。
5. **第 2 阶段**: 在音频指令任务上进行全量微调或 LoRA 微调。
6. **第 3 阶段（可选）**: 挂载语音解码器，实现语音输入到语音输出。

## 投影器与音频 Q-Former
type: annotated-code
lang: python
from: phases/06-speech-and-audio/10-audio-language-models/docs/en.md, phases/12-multimodal-ai/19-audio-language-whisper-to-af3/code/main.py

```python
class AudioProjector(nn.Module):
    def __init__(self, audio_dim=1280, llm_dim=4096):
        super().__init__()
        self.down = nn.Linear(audio_dim, llm_dim)  # 从音频维度映射到 LLM 宽度
        self.act = nn.GELU()
        self.up = nn.Linear(llm_dim, llm_dim)
    def forward(self, audio_features):
        return self.up(self.act(self.down(audio_features)))
qf = QFormer(n_queries=8, hidden=20)  # N=8 个查询向量
tokens = qf.forward(frames)  # 输入 99 帧，压缩输出 8 个词元
```

## Log-Mel 与编码器默认设置
type: defaults
from: phases/12-multimodal-ai/19-audio-language-whisper-to-af3/docs/en.md, phases/12-multimodal-ai/19-audio-language-whisper-to-af3/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 采样率 | 16 kHz | 处理前先统一重采样 |
| 窗长 | 25ms | `win_ms: int = 25` |
| 帧移 | 10ms | `hop_ms: int = 10` |
| 梅尔滤波器数 | 80 | 覆盖 0-8000 Hz |
| 对数压缩 | `math.log(1 + x)` | 压缩幅度动态范围 |
| Q-former 查询数 | 32 or 64 | AF3 采用 64 个查询 |
| Whisper 编码器 | 12-layer | 在 ALM 范式中保持冻结 |

## Thinker 与 Talker 双核架构
type: architecture
from: phases/12-multimodal-ai/20-omni-models-thinker-talker/docs/en.md

```arch
node | mic | 1,1 | 麦克风与 VAD | 语音词元 | client
node | think | 2,1 | Thinker | 7B-80B, TMRoPE | model
node | talk | 3,1 | Talker | 200M-1B | model
node | dec | 3,2 | 语音解码器 | SNAC, MoVQGAN | process
node | spk | 2,2 | 扬声器 | 音频采样流 | client
edge | mic | think | 音频词元
edge | think | talk | 文本词元
edge | talk | dec | RVQ 索引
edge | dec | spk | 流式
```

## 7B 规模下的 TTFAB 延迟预算
type: defaults
from: phases/12-multimodal-ai/20-omni-models-thinker-talker/docs/en.md, phases/12-multimodal-ai/20-omni-models-thinker-talker/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 麦克风到音频词元 | 40-80ms | 流式实时提取 |
| 预填充（Prefill） | 100-200ms | 70B 规模下耗时显著更长 |
| Thinker 首文本词元 | 40ms | 随 Thinker 参数量增大而上升 |
| Talker 处理首文本词元 | 20ms | 课程模型中至少 15ms |
| 首批语音词元提交 | 40ms | 发生在残差 VQ 解码之前 |
| 残差 VQ 解码 | 30ms | `rvq_decode = 30` |
| 语音波形解码 | 50-80ms | `wave_decode = 70` |
| 总计 TTFAB | 320-490ms | 70B 规模下约为 600-900ms |

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/09-music-generation/docs/en.md, phases/06-speech-and-audio/10-audio-language-models/docs/en.md, phases/08-generative-ai/11-audio-generation/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 音乐超过 30 秒后反复循环 | 自回归模型窗口到期易打转 | 使用交叉淡入淡出拼接或改用 ACE-Step |
| 音乐节拍偏离预设 BPM | 模型长程节奏易飘移 | 添加 BPM 标签或用 librosa `beat_track` 校验 |
| 歌声吐字含糊不清 | 开源模型对歌词对齐较弱 | 改用商业 API 或针对人声歌词微调 |
| 静音段出现幻觉输出 | Whisper 编码器固有特性所致 | 前置部署 VAD 门禁过滤静音 |
| 超过 10 分钟后说话人张冠李戴 | 长音频上下文衰减退化 | 先做说话人日志切分，再分段汇总 |
| 多音频问答准确率接近 25% | 退化到四选一随机猜测水平 | 不要轻信“哪段音频如何”类多段对比任务 |
| RVQ 第 1 层的误差向下传播 | 残差量化级联误差累积 | 对更高层级的码本采样将温度设为 0 |
| 片段拼接处出现咔哒杂音 | 交叉淡化边界未平滑过渡 | 认真做好重叠相加（overlap-add）窗平滑 |

## 代码常用操作
type: task-table
span: 2
from: phases/06-speech-and-audio/10-audio-language-models/docs/en.md, phases/06-speech-and-audio/10-audio-language-models/code/main.py, phases/12-multimodal-ai/19-audio-language-whisper-to-af3/code/main.py, phases/12-multimodal-ai/20-omni-models-thinker-talker/code/main.py, phases/08-generative-ai/11-audio-generation/code/main.py, phases/08-generative-ai/11-audio-generation/docs/en.md

| 任务 | 代码 |
|---|---|
| 加载 ALM 多模态处理器 | `AutoProcessor.from_pretrained("Qwen/Qwen2.5-Omni-7B")` |
| 生成模型回答 | `model.generate(**inputs, max_new_tokens=200)` |
| 加载 MMAU-Pro 基准 | `load_dataset("gamma-lab-umd/MMAU-Pro", split="test")` |
| 官方评分 MMAU-Pro | `evaluate_mmau_pro_comprehensive.py` |
| 将音频切分为重叠帧 | `window_frames(wave, 16000, 25, 10)` |
| 拆解统计 TTFAB 各段耗时 | `ttfab(cfg)` |
| 采样生成编解码词元 | `generate(counts, style, start, length, rng, temperature=1.0)` |

## 常见问题
type: qa
from: phases/12-multimodal-ai/19-audio-language-whisper-to-af3/docs/en.md, phases/12-multimodal-ai/20-omni-models-thinker-talker/docs/en.md

- **什么时候用级联管线（ASR+LLM）就够了？** 当任务纯粹是文字转写、不涉及音乐和情绪识别时。
- **什么时候必须上端到端模型？** 需要理解音乐、情绪、多说话人或复杂声学推理时。
- **级联方案会丢失哪些信息？** 语气情绪、说话人身份、精确时序以及深度伪造声学线索。
- **为什么 Talker 必须做得很小？** 7B 规模的 Talker 根本达不到 50 tok/s 的实时音频流下限。
- **为什么需要 TMRoPE？** 它为每个词元赋予绝对时间戳，从而让视觉、音频与文本在时间轴上对齐。
- **半双工还是全双工？** Qwen2.5-Omni 默认半双工；Moshi 支持全双工实时打断交互。

## 实用提示
type: tips
from: phases/06-speech-and-audio/09-music-generation/docs/en.md, phases/06-speech-and-audio/10-audio-language-models/docs/en.md, phases/08-generative-ai/11-audio-generation/docs/en.md

- 若追求稳妥合规交付，优先只生成纯器乐音乐。
- 为每段生成音频嵌入不可感知水印与来源元数据。
- 评测 MMAU-Pro 时务必按每个 `category` 分项报告得分。
- 先挑好音频编解码器，它决定了生成音质的天花板；目前开源最佳为 DAC。
- 涉及声音克隆功能时，务必配套滥用检测与声音退出名单机制。
