---
id: generative-evaluation
title: 生成式模型评测指标
code: EG
subtitle: 详解 FID、CLIP Score、CMMD、Elo、WER、MOS、SECS、EER 与 FAD，含代码、样本量与常见失真陷阱。
hue: 45
sources: phases/08-generative-ai/14-evaluation-fid-clip-score, phases/06-speech-and-audio/17-audio-evaluation-metrics, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified
source_hash: c54f91b92fdc866d
---

## FID 与 CLIP Score 流程
type: architecture
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md

```arch
node | real | 1,1 | 真实图像 | 留出验证集 | store
node | gen | 1,2 | 生成图像 | 1 万张及以上 | store
node | inc | 2,1 | Inception-v3 | 2048 维特征 | model
node | gauss | 3,1 | 高斯拟合 | 均值与协方差 | process
node | fid | 4,1 | FID | 越低越好 | client
node | prompt | 1,3 | 提示词 | | client
node | clip | 2,3 | CLIP 编码器 | 图像与文本 | model
node | cos | 3,3 | 余弦相似度 | 逐图计算 | process
node | score | 4,3 | CLIP Score | 越高越好 | client
edge | real | inc |
edge | gen | inc |
edge | inc | gauss | 两组特征池
edge | gauss | fid | Fréchet 距离
edge | gen | clip |
edge | prompt | clip |
edge | clip | cos |
edge | cos | score | 3 万张均值
```

## 生产级评测报告流程
type: flow
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md

1. **样本质量**: 用 1 万至 3 万张生成样本对照留出真实集算 FID。
2. **指令遵循**: 在同一批样本上对照提示词计算 CLIP Score 或 CMMD。
3. **主观偏好**: 在盲测竞技场中统计相对上一版模型的胜率。
4. **故障审计**: 随机抽查 50 张输出的手部结构、文字渲染与物体计数。
5. **多随机种子**: 至少跑 3 个随机种子并汇报标准差。
6. **每次 PR 检查**: 在 500 样本子集上跑 FID 与 CLIP Score，约耗时 30 分钟。
7. **每晚全量回归**: 跑完整 1 万张 FID、HPSv2 与 Elo 评分。

## 核心公式
type: concepts
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md

- **FID**: $\lVert \mu_r - \mu_g \rVert^2 + \mathrm{Tr}(\Sigma_r + \Sigma_g - 2 (\Sigma_r \Sigma_g)^{0.5})$。
- **CLIP Score**: `CLIP_image(x_gen)` 与 `CLIP_text(prompt)` 的余弦相似度。
- **Elo 期望胜率**: $E_a = 1 / (1 + 10^{(r_b - r_a)/400})$。
- **Elo 分数更新**: $r_a \leftarrow r_a + k (s_a - E_a)$，对手 B 反方向增减相同数值。
- **WER**: 规范化后的 $(S + D + I) / N$；CER 则按字符粒度统计。
- **DER**: (虚警 + 漏检 + 说话人混淆时长) / 总说话人时长。
- **EER**: 误接受率 FAR 等于误拒绝率 FRR 时的判定阈值。
- **Show-o 掩码比例**: $\cos\left(\frac{\pi t}{2T}\right)$，从第 0 步的 1.0 降至第 T 步的 0。

## 代码中的图像指标
type: annotated-code
lang: python
from: phases/08-generative-ai/14-evaluation-fid-clip-score/code/main.py

```python
mu_r = mean_vec(real_features)
mu_g = mean_vec(gen_features)
cov_r = covariance(real_features, mu_r)
mean_sq = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
sqrt_prod = jacobi_sqrt(prod)                    # 矩阵平方根
return mean_sq + trace(cov_r) + trace(cov_g) - 2 * trace(sqrt_prod)
score = clip_like(image, prompt)                 # 余弦相似度，越高越好
expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
actual_a = 1.0 if winner == "a" else 0.0
delta = k * (actual_a - expected_a)              # 默认 k=32
return r_a + delta, r_b - delta
```

## 代码中的音频指标
type: annotated-code
lang: python
from: phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

```python
transform = Compose([ToLowerCase(), RemovePunctuation(), Strip()])
score = wer(truth="<ref>", hypothesis="<hyp>",
            truth_transform=transform, hypothesis_transform=transform)
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")
emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

## 指标计算函数
type: task-table
from: phases/08-generative-ai/14-evaluation-fid-clip-score/code/main.py, phases/06-speech-and-audio/17-audio-evaluation-metrics/code/main.py, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

| 任务 | 代码 |
|---|---|
| 计算图像 FID | `fid(real_features, gen_features)` |
| 根据胜负更新 Elo | `elo_update(r_a, r_b, winner, k=32)` |
| 计算词错误率 WER | `wer(ref, hyp)` |
| 计算字错误率 CER | `cer(ref, hyp)` |
| 计算等错误率 EER | `eer_from_scores(same, diff)` |
| 计算类 FAD 嵌入距离 | `embedding_fad_like(real_embeds, fake_embeds)` |
| 计算多项选择准确率 | `mmau_accuracy(predictions, golds)` |
| 计算 TTS 回环 WER | `ttr_wer(tts_model, asr_model, texts)` |

## 图像评测指标对比
type: comparison
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md
span: 2

| 维度 | FID | CLIP Score | CMMD | 人类偏好 |
|---|---|---|---|---|
| 度量对象 | 生成样本质量 | 提示词语义遵循 | 质量与细微差异 | 综合主观偏好 |
| 特征来源 | Inception-v3 2048 维 | CLIP 图文编码 | CLIP 特征 | 人类评审或 LLM 裁判 |
| 最低样本量 | 1 万张对照真实验证集 | 3 万张 | 5 千张 | 200 对盲测对比 |
| 主要短板 | 小 N 失真、偏离 ImageNet 域 | 组合构图弱、偏好短提示 | 文档未单独列出 | 裁判方差与提示词分布 |

## 统一多模态模型采样开销
type: comparison
from: phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md

| 维度 | Chameleon、Emu3 | Transfusion | Show-o |
|---|---|---|---|
| 解码方式 | 自回归逐 Token 生成 | 连续扩散去噪 | 掩码离散扩散 |
| 前向步数 | 1024-4096 次前向 | 约 20 步 | 约 16 步 |
| 单步输出 | 每次生成 1 个 Token | 全 Transformer 前向 | 每次提交 Top-K 个 Token |

## 音频指标参考基线
type: concepts
from: phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

- **WER**: 朗读语音低于 5% 即接近人类水平。
- **UTMOS**: 与人工 MOS 相关性约 0.9；F5-TTS 为 3.95，真值音频为 4.08。
- **SECS**: 高于 0.75 表示音色克隆已具备明显可辨识度。
- **CLAP**: 高于 0.3 表示文本与音频对齐较为合理。
- **EER**: ECAPA 在 VoxCeleb1-O 上可达 0.87%。
- **FAD**: MusicGen-small 在 MusicCaps 上为 4.5，越低越好。
- **MMAU-Pro**: 四选一题型的随机猜测基线为 25%。
- **打断响应（Barge-in）**: 端到端延迟目标低于 150 ms。

## 默认值
type: defaults
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md, phases/08-generative-ai/14-evaluation-fid-clip-score/code/main.py, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| Elo `k` 系数 | 32 | `elo_update` 单场更新幅度 |
| Elo 初始分 | 1000 | 参赛双方初始分相同 |
| FID 样本数 | 10k | 样本量过小会导致 FID 不可靠 |
| CLIP Score 样本数 | 30k | 全部样本取平均得到标量分 |
| Inception 输入尺寸 | 299×299 | 对比各模型时须保持分辨率一致 |
| MOS 试听人数 | 至少 20 名听者 | 每个模型至少测 100 条以上样本 |
| Show-o 步数 `T` | 8 | 采用余弦调度 |
| 保留比例下限 | 0.15 | 每步 `keep_ratio` 最低值 |

## 故障排查
type: troubleshooting
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 少量样本测出极低 FID | 样本数 N 过小低估了协方差 | 使用 1 万张或更多样本 |
| 人脸或艺术画风下 FID 失真 | Inception 在 ImageNet 上训练 | 换用领域特征提取器（如 FD-DINO） |
| 跨分辨率对比时 FID 漂移 | 统一被缩放到 299×299 | 在完全匹配的分辨率下对比 |
| CLIP 分升高但画质反而变差 | 堆砌 "high quality, 4k, masterpiece" | 检查属性绑定与色彩过饱和 |
| Elo 榜单分数失去区分度 | 模型训练时见过评测提示词 | 改用严格留出的私有提示词集 |
| 5% 平均 WER 掩盖口音 30% 错误 | 整体均值被主流口音稀释 | 按人口统计分组切片汇报 WER |
| 克隆语音的 UTMOS 分很低 | 模型仅在干净人声上训练 | 改用对应领域的人工 MOS 评审组 |
| 不同模型的 FAD 无法直接比较 | 使用了不同的参考音频集 | 所有模型统一使用同一参考集 |

## 评测实践准则
type: tips
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

- 计算 WER 前务必先做文本规范化，并明确汇报规范化规则。
- 汇报完整分布，如按类别统计延迟的 P50/P95/P99。
- 同时运行一个公开权威基准与一个内部留出测试集。
- 将真实数据集的图像特征提前缓存为 `.npz` 文件复用。
- 批量生成评测样本时设置 `num_images_per_prompt=8`。
- 联合使用三项互相印证的定量指标并配合人工定性复查。

## 常见问题
type: qa
from: phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md

- **为什么要引入 CMMD？** 它基于 CLIP 特征与 MMD 距离，偏差更小且无需高斯分布假设。
- **SECS 高但 MOS 低说明什么？** 说明音色克隆得很像，但合成语音听起来不自然。
- **选 EER 还是 minDCF？** minDCF 更贴近生产实际，它针对具体工作点对误报与漏报加权。
- **生成 1 万张 SDXL 样本要多久？** 单卡 L4 串行逐条请求大约需要 11 小时。
- **为什么 Show-o 天然支持局部重绘？** 因为它的训练目标本身就是预测被掩码遮住的 Token。
