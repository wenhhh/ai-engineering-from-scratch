# 音频生成(جيل الصوت)

> 音频是采集率 16 إلى 48 kHz 音频率 16 إلى 48 kHz 音频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频率 16 إلى 48 kHz 音频频频段 5秒段 音频段 音频段 80 إلى 240 k 采样点 没有变压器 直接对如此长序列做注意力 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 没有变压器 变压器 变压器 变压器 变压器 变压器 变压器 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 变频 

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（音频特征），阶段 6 · 04（自动语音识别），阶段 8 · 06（DDPM）
**Time:** ~45 分钟

## مشكلة (المشكلة)

ثلاث قسمات:

1. **文本转语音（Text-to-Speech，TTS）。**给定文本产生语音──干净语音带宽窄,语音结构强,词元上的变压器 已能很好解决──VALL-E(Microsoft)、NaturalSpeech 3、ElevenLabs、OpenAI TTS──
2. **音乐生成（Music Generation）。**给定提示词(文本、旋律、和弦进行、流派)产生音乐──分布广泛得多──MusicGen(Meta)、Stable Audio 2.5、Suno v4、Udio、Riffusion──
3. **音效／声音设计（Audio Effects / Sound Design）。**给定提示词产生环境声或拟音(فوليو) ――آوديوجين、آوديولدام 2、آوديولدام مستقيم مفتوح‬

三者都以神经音频编解码器加词元自归归 (Token-Autoregressive,Token-AR) أو على أساس مولد انتشار (扩散生成器)

## مفهوم (المفهوم)

![音频生成：编解码器词元与 Transformer 或扩散](../assets/audio-generation.svg)

### 神经音频编解码器(مقاطع صوتية عصبية)

Encodec(Meta,2022)、SoundStream(Google,2021)、Descript Audio Codec(DAC,2023)。卷积编码器将波形压缩为逐时间步向量;残差向量量化(بقية متجهة الكمية،RVQ) 把各向量变化为 K 个码本索引的级联──解码器逆转过程──24 kHz 音频以2 kbps 编码,使用 8  75 Hz 的 RVQ 码本,即 600 词元/秒──

```text
波形（waveform，16000 samples/sec）
    └─ 编码器卷积（encoder conv）─┐
                                ├─ RVQ 第 1 层（layer 1）→ 75 Hz 索引（indices）
                                ├─ RVQ 第 2 层（layer 2）→ 75 Hz 索引（indices）
                                ├─ ...
                                └─ RVQ 第 8 层（layer 8）
```

### الصف العلوي من نوعين من النماذج المولدة

**词元自回归（Token-autoregressive）。**将 RVQ 词元展平成序列,运行仅解码器 Transformer。MusicGen 使用延迟并行(延迟并行) ,为每条流设置偏移,并行输出 K 条码本流。VALL-E 根据文本提示词与 3 秒声音样本生成语音词元。

**潜空间扩散（Latent Diffusion）。**سوف نُحدّف الكلمات المُعدّة للثلاثة أوتومات، أو نُستخدمها في التوسع المُعدّل.

تطورات 2024 إلى 2026 السنوات: الموسيقى وسط التيارات تتناسب مع النتائج (التالي: 推理更快、样本更干净) ، فإنّ الكلمات لا تزال تُسيطر على الردّ على نفسها، لأنها نتيجة طبيعية، مناسبة للاتجاهات المنتجة.

## 生产格局 (منطقة الإنتاج)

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

## 动手实现(بنيها)

`code/main.py`模拟核心思路: باستخدام اثنين من النماذج المختلفة 风格 产生的合成音频词元序列训练微型下一词元 变压器 风格 A 交换使用低、高词元,风格 B 单调递增) ∼以风格为条件并采样。

### 第 1 步: sintet音频词元(خطوة 1: رموز الصوت الاصطناعية)

```python
def make_tokens(style, length, vocab_size, rng):
    if style == 0:  # "speech-like": alternating
        return [i % vocab_size for i in range(length)]
    # "music-like": ramp
    return [(i * 3) % vocab_size for i in range(length)]
```

### 第2 步: تدريب الكلمات الوقائية

واحد في الهيكل تمييزي لغة ثاني لغة

### 第 3 步:条件采样(خطوة 3: العينة مشروطة)

给定风格词元和起始词元,从预测分布采样下一词元,继续产生 20 至 40 词元──

## عادةً ما تكون في حيل

- **编解码器质量决定输出上限。**إذا كان المعدل غير قادر على إظهار نوع من الصوت، فإن المولد سيكون بخير أيضا.
- **RVQ 误差累积。**كل مستوى من المواد المزروعة في المرحلة الأولى من التشغيل والتنمية
- **音乐结构。**75 هرتز 下,30 秒词元序列 超过 20k 词元,对变压器 很难――音乐Gen 用滑动窗口与提示延续;Stable Audio 用较短片段加交叉淡化(Crossfading) 』
- **边界伪影。**生成片段间的交叉淡化需要谨慎的重叠相加 (→ إضافة)
- **对干净数据的需求。**音乐生成器需要数万小时授权音乐──2024年 سونو/أوديوه ومجلس الصناعة التسجيلية الأمريكي (RIAA) دعوى دعوى
- **声音克隆伦理。**3 秒樣本加文本提示词,就足足 VALL-E/XTTS/ElevenLabs 克隆声音──所有生产模型都需要滥用检测与退出单──

## 实际应用(استعمل ذلك)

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

## 交付成果(شحن ذلك)

保存 `outputs/skill-audio-brief.md` مهارات الاستقبال الصوتي                                                                                                                                                                                                                                                          

## 练习(تمارين)

1. **简单。**运行 `code/main.py`و واضحة أن النظام، والتي تسمح بتحقيق النظام
2. **中等。**加入延迟并行解码,模拟必须保持一步偏移的两条词元流,训练联合预测器──
3. **困难。**استخدام تحويلات HuggingFace في مجال أبحاث الموسيقىGen-small。 استخدام ثلاث نقاط مختلفة كلمة كل توليد 10 秒片段,以 A/B比较风格遵循。

## 关键术语(شروط مفتاح)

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

## 生产说明:音频的核心是流式输出(لاحظة الإنتاج: الصوت مشكلة البث)

音频是用户预期*边生成边到达*、而不是一次全部到达的输出模态――在生产中这意味着每输出词元时间(Time Per Output Token,TPOT) مهم، لأن الهدف من الانتشار يتم تحديد سرعت القراءة عن السرعة المستخدمة الاستماع.

اثنين من التأثيرات:

- **流匹配音频模型无法直接流式输出。**استقرار الصوت 2.5 مع الصوت 2                                                                                                                                                                                                                                                           

产品若是实时语音聊天或实时音乐续写,选编解码器自归路径──若是提交后染 30秒片段,流匹配在质量与总延迟上胜出──

## 延伸阅读(تعالي القراءة)

- [Défossez 等（2022）：Encodec：高保真神经音频压缩（Encodec: High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):编解码器标准──
- [Zeghidour 等（2021）：SoundStream](https://arxiv.org/abs/2107.03312): أول استخدام واسع في جهاز تحرير النور
- [Kumar 等（2023）：使用改进 RVQGAN 的高保真音频压缩（High-Fidelity Audio Compression with Improved RVQGAN，DAC）](https://arxiv.org/abs/2306.06546)(داك)
- [Wang 等（2023）：神经编解码器语言模型是零样本文本转语音合成器（Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers，VALL-E）](https://arxiv.org/abs/2301.02111): فالي-إي
- [Copet 等（2023）：简单且可控的音乐生成（Simple and Controllable Music Generation，MusicGen）](https://arxiv.org/abs/2306.05284)الموسيقى
- [Liu 等（2023）：AudioLDM 2：通过自监督预训练学习整体音频生成（AudioLDM 2: Learning Holistic Audio Generation with Self-supervised Pretraining）](https://arxiv.org/abs/2308.05734): صوتي 2
- [Stability AI（2025）：Stable Audio 2.5](https://stability.ai/news-updates/stability-ai-introduces-stable-audio-25-the-first-audio-model-built-for-enterprise-sound-production-at-scale) 2025 سنة تبني نموذج الموسيقى المترتبة للصنف
