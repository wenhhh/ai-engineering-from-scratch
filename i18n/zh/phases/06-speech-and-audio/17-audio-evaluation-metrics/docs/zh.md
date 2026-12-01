# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(音频评估 WER,MOS,UTMOS,MMAU,FAD,和开放的领导板)

> 无法衡量,就无法交付. 本课列出2026年各音频任务的指标:自动语音识别(WER、CER、RTFx) 文本转语音(MOS、UTMOS、SECS、ASR 往返词错率) 音频语言(MMAU、LongAudioBench) 、音乐(FAD、CLAP) 、说话人(EER),以及可用于比较排行列.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题问题问题

每个音频任务都有多个指标,测量不同维度.

| 任务 | 主指标 | 次指标 |
|------|---------|-----------|
| 自动语音识别（ASR） | 词错误率 WER | 字符错误率 CER、实时因子倒数 RTFx、首词元延迟 |
| 文本转语音（TTS） | 平均意见分 MOS / UTMOS | 说话人嵌入余弦相似度 SECS、ASR 往返 WER、CER、首音频时间 TTFA |
| 声音克隆 | SECS（ECAPA 余弦） | MOS、CER |
| 说话人验证 | 等错误率 EER | 最小检测成本 minDCF、工作点的错误接受率 FAR / 错误拒绝率 FRR |
| 说话人分离 | 分离错误率 DER | Jaccard 错误率 JER、说话人混淆 |
| 音频分类 | top-1、平均精度均值 mAP | 宏平均 F1、逐类召回率 |
| 音乐生成 | 弗雷歇音频距离 FAD | CLAP、听评小组 MOS |
| 音频语言模型 | MMAU-Pro | LongAudioBench、AudioCaps FENSE |
| 流式语音到语音（S2S） | 延迟 P50/P95 | WER、MOS |

## 概念:概念

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### 自动语音识别指标(ASR指标)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`评分前转小写、去标点、归结数字──使用 `jiwer`或开放AI 的`whisper_normalizer`,5%表示朗读语音达到人类水平.

**字符错误率（Character Error Rate，CER）。**相同公式,按字符计算. 用于普通话.

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**每秒实际时间处理的音频秒数,越高越好――鱼-TDT 达到3380×,语-大v3 约30×――

**首词元延迟（First-Token Latency）。**从输入音频到首个转录词元的实际耗时,对流式至关重要.

### 文本转语音指标(TTS指标)

**平均意见分（Mean Opinion Score，MOS）。**人工 15 分评分,黄金标准但慢──每样本至少有20名听者,每模型至少有100个样本──

**UTMOS（2022–2026）。**学生的MOS预测器,在标准基准上与人工MOS相关性约为0.9──F5-TTS为3.95,真录音为4.08──

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**用于声音克隆,计算参考与克隆输出的ECAPA 嵌入余弦──&gt; 0.75 表示可识别的克隆──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**用语识别TTS 输出,对照输入文本计算WER,捕获可理解度退化――2026年最先进水平为英语测试集中的WER&lt;2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,Kokoro-82M 约100 ms,F5-TTS 约1秒.

### 声音克隆专用指标(声克隆特异性)

使用 **SECS、MOS、CER**三件套──SECS 高而MOS 低意味着音色对但不自然;反之则声音自然但说话人不对――

### 说话人验证 (语音验证)

**等错误率（Equal Error Rate，EER）。**错误接受率等于错误拒绝率的值处的错误率――ECAPA 在 VoxCeleb1-O 上 0.87%――

**最小检测成本（Minimum Detection Cost，minDCF）。**总为FAR=0.01) 的加权成本,比EER更接近生产.

### 说话人分离(日记)

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──pianonote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**对于短片段偏差更稳健.

### 音频分类(音频分类)

多标签使用所有类别**平均精度均值（Mean Average Precision，mAP）**◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

互斥多类使用**top-1、top-5 准确率**◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

不均衡任务使用**宏平均 F1**和**逐类召回率** 逐类报告,汇总准确率会掩盖失败类.

### 音乐生成 (音乐生成)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**音乐Gen-small 在 MusicCaps 上为4.5,音乐LM 为4.0──

**CLAP 分数（CLAP Score）。**使用对比语言音频预训练(CLAP) 嵌入衡量文本音频对齐,&gt; 0.3 表示合理对齐──

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判断.Suno v5 在Suno 自己的成绩对偏好基准测试中获得了ELO 1293――这是厂商提供的数据;TTS Arena 排名是语音,而不是音乐――

### 音频语言基准(音频语言基准)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**十万对音频问答.

**MMAU-Pro。**1,800个难例,分语音、声音、音乐、多音频四类──四选一随机概率25%──双子 2.5 Pro 总体约60%,所有模型多音频约22%.

**LongAudioBench。**听力高达2.5 双子球比较高.

**AudioCaps / Clotho。**音频描述基准,使用SPICE、CIDER、FENSE 指标──

### 流式语音到语音(流流语到语音)

**延迟 P50 / P95 / P99。**从用户说完到首次可听响应的实际时间――莫西为200ms,GPT-4o实时为300ms――

输出上的**WER / MOS**,我知道.

**插话响应性（Barge-In Responsiveness）。**从用户打断到助手静音的时间,目标&lt;150 ms──

### 排行榜2026年排行榜

| 排行榜 | 赛道 | URL |
|------------|--------|-----|
| Open ASR 排行榜（HF） | 英语、多语言、长音频 | `huggingface.co/spaces/hf-audio/open_asr_leaderboard` |
| TTS Arena（HF） | 英语 TTS | `huggingface.co/spaces/TTS-AGI/TTS-Arena` |
| Artificial Analysis Speech | TTS 与 STT，成对投票计算 ELO | `artificialanalysis.ai/speech` |
| MMAU-Pro | 大型音频语言模型推理 | `sonalkum.github.io/mmau-pro` |
| SpeakerBench / VoxSRC | 说话人识别 | `voxsrc.github.io` |
| MMAU 音乐子集 | 音乐音频语言模型 | MMAU 内部 |
| HEAR 基准 | 自监督音频 | `hearbenchmark.com` |

```figure
sp-wer-align
```

## 动手实现(建立它)

### 第1步:带归一化的WER (步骤1:WER与正常化)

```python
from jiwer import wer, Compose, ToLowerCase, RemovePunctuation, Strip

transform = Compose([ToLowerCase(), RemovePunctuation(), Strip()])
score = wer(
    truth="Please turn on the lights.",
    hypothesis="please turn on the light",
    truth_transform=transform,
    hypothesis_transform=transform,
)
# ~0.17
```

### 第2步:TTS 往返 WER(步骤2:TTS回路 WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第3步:声音克隆SECS(步骤3:语音克隆SECS)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第4步:音乐生成FAD(步4步:音乐生成FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第5步:说话人验证 EER,与第6课相同代码(步骤5: 语音验证 EER (与第6课相同的代码))

```python
def eer(same_scores, diff_scores):
    thresholds = sorted(set(same_scores + diff_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in diff_scores if s >= t) / len(diff_scores)
        frr = sum(1 for s in same_scores if s < t) / len(same_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

## 实际应用 (使用它)

每部署都配套固定评估工具,每个模型更新运行.

1. **评分前归一化。**转小写、去标点、展开数字,报告归纳规则――
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告――
3. **运行一个标准公共基准。**即使生产数据不同,报告开放ASR / TTS竞技场 / MMAU 结果,也能让评审员按相同条件比较.

## 常见陷 (陷)

- **UTMOS 外推。**在VCTK 风格干净语音上训练,对噪音,克隆,情绪音频评分不佳.
- **MOS 听评偏差。**20 名亚马逊机械土耳其工人不等于 20 名目标用户――影响重大时付费组织领域
- **FAD 依赖参考集。**不同模型应对照同参考分布.
- **汇总 WER。**总体5%可能掩盖带口音语音30%的WER,根据人口特征切片报告.
- **公共基准饱和。**多数前沿模型在标准基准上接近上限,需要反映真实流量的内部留出集.

## 交付成果(发送它)

保存为`outputs/skill-audio-evaluator.md`△ 发布选择标标,基准与报告格式为任意频频模型

## 练习(练习)

1. **简单。**运行`code/main.py`在教学输入计算 WER、CER、EER、SECS、近似FAD 和近似MMAU。
2. **中等。**构建TTS 往返WER 评估工具,将 Kokoro 或 F5-TTS 输出送入 语,对50条提示词计算WER,标记 &gt;10%的提示词──
3. **困难。**在MMAU-Pro语音与多音频子集 (各50项) 评估第10课时所选的LALM,报告类别准确率,与公布数据比较.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词错误率（WER） | ASR 分数 | 归一化后词级 `(S+D+I)/N`。 |
| 字符错误率（CER） | 字符版 WER | 用于声调语言或字符级系统。 |
| 平均意见分（MOS） | 人的意见 | 1–5 分，至少 20 名听者 × 100 个样本。 |
| UTMOS | 机器学习 MOS 预测器 | 学得的模型，与人工 MOS 相关性约 0.9。 |
| 说话人编码器余弦相似度（SECS） | 声音克隆相似度 | 参考与克隆的 ECAPA 余弦。 |
| 等错误率（EER） | 说话人验证分数 | FAR = FRR 的阈值处错误率。 |
| 说话人分离错误率（DER） | 说话人分离分数 | (FA + Miss + Confusion) / total。 |
| 弗雷歇音频距离（FAD） | 音乐生成质量 | VGGish 嵌入上的弗雷歇距离。 |
| 实时因子倒数（RTFx） | 吞吐量 | 每秒实际时间处理的音频秒数。 |

## 延伸阅读(进一步阅读)

- [jiwer 项目](https://github.com/jitsi/jiwer)带归一化工具的WER/CER库
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152)预测器:学得的MOS
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)音乐生成标准.
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 年动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena)排名:人工投票
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/)广播电视台:
- [HEAR 基准](https://hearbenchmark.com/)音频自监督学习基准──
