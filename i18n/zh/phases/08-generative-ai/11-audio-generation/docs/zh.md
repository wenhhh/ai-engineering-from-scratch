# 音频生成(音频生成)

> 音频是采集率16至48kHz的一维信号――五秒片段有80k至240k采集点――没有变压器 直接对这么长的序列做注意――2026年所有生产音频模型采用相同的解法:神经编码器:

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（音频特征），阶段 6 · 04（自动语音识别），阶段 8 · 06（DDPM）
**Time:** ~45 分钟

## 问题问题问题

三类音频生成任务:

1. **文本转语音（Text-to-Speech，TTS）。**给定文本产生语音──干净语音带宽窄,语音结构强,词元上的变压器 已能很好解决──VALL-E(微软)、NaturalSpeech 3、ElevenLabs、OpenAI TTS──
2. **音乐生成（Music Generation）。**给定提示词 (文本,旋律,弦进行,流派)产生音乐.
3. **音效／声音设计（Audio Effects / Sound Design）。**给定提示词产生环境声或拟音(Foley) ――AudioGen、AudioLDM 2、Stable Audio Open。

三者都以神经音频编解码器加词元自归归 (Token-Autoregressive,Token-AR) 或扩散生成器为基础.

## 概念:概念

![音频生成：编解码器词元与 Transformer 或扩散](../assets/audio-generation.svg)

### 神经音频编解码器 (神经音频编解码器)

卷积编码器将波形压缩为逐时间步向量;残差向量量化(残量向量定量化,RVQ) 将各向量变为K个码本索引的级联――解码器逆转过程――24 kHz 音频以2 kbps 编码,使用8  75 Hz 的 RVQ 码本,即600 词元/秒――

```text
波形（waveform，16000 samples/sec）
    └─ 编码器卷积（encoder conv）─┐
                                ├─ RVQ 第 1 层（layer 1）→ 75 Hz 索引（indices）
                                ├─ RVQ 第 2 层（layer 2）→ 75 Hz 索引（indices）
                                ├─ ...
                                └─ RVQ 第 8 层（layer 8）
```

### 上层的两种生成范式 (上面有两个生成范式)

**词元自回归（Token-autoregressive）。**将 RVQ 词元展平成序列,运行仅解码器变压器──MusicGen 使用延迟并行(延迟并行),为每条流设置偏移,并行输出 K 条码本流──VALL-E 根据文本提示词与 3 秒声音样本生成语音词元──

**潜空间扩散（Latent Diffusion）。**将编解码器词元打包为连续频变量,或用分类扩散建模.

语音仍然由词汇自归主导,因为它是自然因果,适合流式输出.

## 生产格局 (生产景观)

| 系统 | 任务 | 骨干 | 延迟 |
|--------|------|----------|---------|
| ElevenLabs V3 | 文本转语音（TTS） | 词元自回归与神经声码器 | 首词元约 300ms |
| OpenAI GPT-4o audio | 全双工语音 | 端到端多模态自回归 | ~200ms |
| NaturalSpeech 3 | 文本转语音（TTS） | 潜空间流匹配 | 非流式 |
| Stable Audio 2.5 | 音乐／音效（Sound Effects，SFX） | DiT 与音频潜变量流匹配 | 1 分钟片段约 10s |
| Suno v4 | 完整歌曲 | 未公开；推测为词元自回归 | 每首约 30s |
| Udio v1.5 | 完整歌曲 | 未公开 | 每首约 30s |
| MusicGen 3.3B | 音乐 | Encodec 32kHz 上的词元自回归 | 实时 |
| AudioCraft 2 | 音乐与音效 | 流匹配 | 5s 片段约 5s |
| Riffusion v2 | 音乐 | 频谱图扩散 | ~10s |

```figure
score-matching
```

## 动手实现(建立它)

`code/main.py`模拟核心思路:用两种不同的风格产生的合成音频词元序列训练微型下一词元变压器风格A 交换使用低、高词元,风格B 单调递增) ――以风格为条件并采样。

### 第1步:合成音频词元(第一步:合成音频代币)

```python
def make_tokens(style, length, vocab_size, rng):
    if style == 0:  # "speech-like": alternating
        return [i % vocab_size for i in range(length)]
    # "music-like": ramp
    return [(i * 3) % vocab_size for i in range(length)]
```

### 第2步:训练微型词元预测器(第二步:训练一个小的代币预测器)

一个以风格为条件的二元语法(Bigram)式预测器――重点在模式:编解码器词元 → 交叉训练 → 自归采样――

### 第3步:条件采样 (步骤3:条件采样)

给定风格词元和起始词元,从预测分布采样下一词元,继续产生20至40个词元──

## 常见陷 (陷)

- **编解码器质量决定输出上限。**如果编解码器不能忠实表示某种声音,生成器再好也无济于事.
- **RVQ 误差累积。**每一个RVQ层建模前层残差.
- **音乐结构。**转变器 很难. 音乐Gen 用滑动窗口与提示延续; 稳定音频 用较短片段加交叉淡化(跨界) ⋅
- **边界伪影。**生成片段间的交叉淡化需要谨慎的重叠相加 (重)
- **对干净数据的需求。**音乐生成器需要数万小时授权音乐──2024年苏诺/乌迪奥与美国唱片业协会 (RIAA) 的诉讼让问题显现──
- **声音克隆伦理。**现在,我们已经开始使用了它,但我们已经开始使用了它.

## 实际应用 (使用它)

| 任务 | 2026 年技术栈 |
|------|------------|
| 商业文本转语音 | ElevenLabs、OpenAI TTS 或 Azure Neural |
| 声音克隆（已核实同意） | XTTS v2（开放）或 ElevenLabs Pro |
| 快速背景音乐 | Stable Audio 2.5 API、Suno 或 Udio |
| 带歌词音乐 | Suno v4 或 Udio v1.5 |
| 音效／拟音 | AudioCraft 2、ElevenLabs SFX 或 Stable Audio Open |
| 实时语音智能体（Agent） | GPT-4o realtime 或 Gemini Live |
| 开放权重音乐研究 | MusicGen 3.3B、Stable Audio Open 1.0、AudioLDM 2 |
| 配音／翻译 | HeyGen、ElevenLabs Dubbing |

## 交付成果(发送它)

保存`outputs/skill-audio-brief.md`△技能接收音频简报(任务、时长、风格、声音、许可证),输出:模型与托管、提示词格式(流派标签、风格描述、结构标记) 、编解码器与生成器及声码器链路、种子方案、评估计划(平均意见分(平均意见分) /对比式语言音频预训练(对比式语言音频预训练,CLAP) 分数/TTS字符错误率(性格错误率,CER) /用户 A/B) ⋅

## 练习(练习)

1. **简单。**运行`code/main.py`并显然设置风格,验证生成序列符合该风格模式.
2. **中等。**加入延迟并行解码,模拟必须保持一步偏移的两条词元流,训练联合预测器──
3. **困难。**用 HuggingFace变压器 在本地运行 MusicGen-small──用三个不同的提示词各生成10秒片段,以A/B比较风格遵循──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编解码器（Codec） | “神经压缩” | 音频编码器与解码器，典型输出为 50 至 75 Hz 词元。 |
| RVQ | “残差向量量化” | K 个量化器级联，各自建模前一个的残差。 |
| 词元（Token） | “一个编解码器符号” | 码本中的离散索引，通常 1024 或 2048。 |
| 延迟并行（Delayed Parallel） | “错位码本” | 以交错偏移输出 K 条词元流，缩短序列。 |
| 流匹配（Flow Matching） | “2024 年音频赢家” | 路径更直的扩散替代方案，采样更快。 |
| 声音提示（Voice Prompt） | “3 秒样本” | 引导克隆声音的说话人嵌入或词元前缀。 |
| 梅尔频谱图（Mel Spectrogram） | “可视化” | 对数幅度的感知频谱图，许多 TTS 系统采用。 |
| 声码器（Vocoder） | “梅尔到波形” | 将梅尔频谱图还原为音频的神经组件。 |

## 生产说明:音频的核心是流式输出

音频是用户预期*边生成边到达*、而不是一次全部到达的输出模态――在生产中这意味着每输出词元时间(Time Per Output Token,TPOT) 重要,因为目标吞吐量由用户听速度而不是阅读速度决定──16kHz 音频按约75 词元/秒编码(Encodec),服务器必须每用户产生 ≥75 词元/秒,才能流播放──

两个结构影响:

- **流匹配音频模型无法直接流式输出。**稳定音频2.5与音频Craft2 一次染固定长度片段──要流式输出,需要切块并重叠边界,类似滑动窗口扩散;比编码器自归模型多 100 至 300ms 延迟──

产品若是 实时语音聊天或 实时音乐续写,选编码器自归路径──若是 提交后染 30秒片段,流匹配在质量与总延迟上胜出──

## 延伸阅读(进一步阅读)

- [Défossez 等（2022）：Encodec：高保真神经音频压缩（Encodec: High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438)编解码器标准――
- [Zeghidour 等（2021）：SoundStream](https://arxiv.org/abs/2107.03312)首个广泛使用的神经音频编解码器.
- [Kumar 等（2023）：使用改进 RVQGAN 的高保真音频压缩（High-Fidelity Audio Compression with Improved RVQGAN，DAC）](https://arxiv.org/abs/2306.06546)现在,我们要去做什么?
- [Wang 等（2023）：神经编解码器语言模型是零样本文本转语音合成器（Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers，VALL-E）](https://arxiv.org/abs/2301.02111),我很高兴.
- [Copet 等（2023）：简单且可控的音乐生成（Simple and Controllable Music Generation，MusicGen）](https://arxiv.org/abs/2306.05284)音乐类
- [Liu 等（2023）：AudioLDM 2：通过自监督预训练学习整体音频生成（AudioLDM 2: Learning Holistic Audio Generation with Self-supervised Pretraining）](https://arxiv.org/abs/2308.05734)音频LDM 2
- [Stability AI（2025）：Stable Audio 2.5](https://stability.ai/news-updates/stability-ai-introduces-stable-audio-25-the-first-audio-model-built-for-enterprise-sound-production-at-scale) 2025年采用流匹配的文本生成音乐模型.
