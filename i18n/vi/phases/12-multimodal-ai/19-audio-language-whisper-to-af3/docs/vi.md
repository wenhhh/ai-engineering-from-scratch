# 音频语言模型: từ Whisper đến Audio Flamingo 3 的演进(Tình hình tiếng Anh: từ Whisper đến Audio Flamingo 3 Arc)

> Whisper(Radford 等人,2022 年 12 月) giải quyết nhận dạng语音:680k 小时弱监督多语种语音、 một bộ đổi bộ lập trình đơn giản, cũng như một để sau đó mỗi lần tự động nhận dạng语音(ASR) phát hành phải trích dẫn cơ sở của nó. Nhưng nhận dạng không phải là lý thuyết.

**Type:** Build
**Languages:** Python（标准库，对数梅尔频谱图 + 音频 Q-former 骨架）, TypeScript
**Prerequisites:** 阶段 6（语音与音频），阶段 12 · 03（Q-Former）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ hình dạng điện toán đối với số lượng tần số:加窗、快速里叶变换(FFT)、波器组、 đối với số lượng变换──
- So sánh các lựa chọn:Whisper 编码器、BEATs、AF-Whisper 混合编码器──说明 từng thời điểm chiếm ưu thế
- 构建音频 Q-former:N 个可学习查询对频谱图像块执行交叉注意力──
- 解释级联式(先 Whisper 后 LLM) 与端到端音频大语言模型(LLM) 训练:为什么端到端在推理上更容易扩展──

## 问题(Vấn đề)

Whisper  giải quyết nhận dạng tiếng nói. 音频版光学字符识别(OCR) đã là một khả năng phổ biến. Nhưng khả năng phổ biến này 止步于转录. Nếu mô hình không thể lý giải được thời gian, nói chuyện, cảm xúc, âm nhạc và âm thanh môi trường, chỉ dựa trên chuyển âm là không thể hỗ trợ chức năng sản phẩm.

Có 3 điều rõ ràng:

1. 级联:Whisper 转录,LLM đối với chuyển âm văn bản suy luận。 áp dụng cho trường hợp âm thanh đơn thuần。 không áp dụng cho âm nhạc、环境音频、多说话人重叠和情绪。

2. 端到端音频 LLM:音频编码器将音频词元直接输入 LLM,跳过转录──保留声学信息(情绪、说话人、环境) ・ cần dữ liệu đào tạo mới──

3. 混合:音频编码器 + 既能转录又能推理的文本解码器──Qwen-Audio 和 Audio Flamingo 选择这条路线──

## 概念(The Concept)

### Đối với số số梅尔频谱图:输入特征(Log-Mel quang phổ: tính năng đầu vào)

Mỗi bộ lập trình âm thanh đều bắt đầu từ một đặc điểm: đối với số lượng quang phổ (Log-Mel spectrogram)

1. Tặng lên đến 16 kHz.
2. Sử dụng 25ms  cửa sổ  10ms 移执行短时里叶变换──
3. 取 FFT 结果的幅值──
4. 应用梅尔波器组 (thường được sử dụng trong 0-8000 Hz cho 80 波器 phân bố số khoảng cách), được chiếu đến tần số cảm nhận.
5. 通过对数压缩 $(\log(1 + x))$处理动态范围──

Kết quả: hình dạng为 (T, 80) 的二维数组,T 为时间数── đối với 率为 100 Hz 的 30 秒片段,形状为 (3000, 80)──

### Whisper 编码器(Whisper's encoder)

Whisper 编码器 là 12 tầng ViT 风格变换器, sẽ đối với số Mélél频谱图作为时间序列处理――输出为每时间一个隐藏状态向量――

Đối với ASR, Whisper 解码器 là một bộ chuyển đổi tập trung, để các bộ xuất bản của bộ lập trình tạo ra các từ văn bản.

Đối với 音频语言模型(ALM,即音频 LLM), cần phải将编码器输出作为另一个 LLM 的输入──模式为:结  sussur 编码器,训练 Q-former,LLM 结或微调──

### BEATs 与音频专用编码器(BEATs và bộ mã hóa âm thanh cụ thể)

Phầm phầm được đào tạo trên dữ liệu chủ yếu về giọng nói, do đó, đối với âm nhạc và âm thanh môi trường kém hơn.

BEATs(Chen 等人,2022) được đào tạo trên AudioSet trên tự giám sát biến đổi máy.

AF-Whisper(Audio Flamingo 3 的编码器): Từ Whisper-large-v3 编码器 bắt đầu, tiếp tục tập luyện chung trên语音、声音和音乐, do đó, một bộ编码器 có thể cùng lúc mang lại các tín hiệu ngôn ngữ và tín hiệu âm thanh.

### 音频 Q-ex(Audio Q-ex)

Với BLIP-2 của quan điểm Q-ex 模式 tương tự.

训练对齐阶段: chỉ训练 Q-former,在音频-文本对(AudioCaps、Clotho) trên sử dụng đối số tổn thất và mô tả tạo mất.

### 演进: SALMONN、Qwen-Audio、AF3(The arc  SALMONN, Qwen-Audio, AF3)

SALMONN(Tang 等人,2023):Whisper + BEATs + Q-former + LLaMA。首个具备较强推理能力的开放音频 LLM。MMAU 基准综合分数约为0.55。

Qwen-Audio(Chu 等人,2023): cấu trúc tương tự, trong tập hợp dữ liệu phong phú hơn, tập luyện, nhắm vào nhiều vòng đàm thoại调优──MMAU 约为0.60──

LTU,即听、思考、理解(Lắng nghe, suy nghĩ, hiểu, Gong 等人,2023): sử dụng dữ liệu suy nghĩ rõ ràng,侧重音频片段上的思维链──规模更小,但更专注──

Audio Flamingo 3(Goel 等人,2025 年 7 月):当前开放模型最佳水平──7B LLM 骨干网络──Qwen2.5-7B)、基于Whisper-large-v3 构建的AF-Whisper 音频编码器、接入LLM的小型适配器层,在1M+ 音频-文本指令对上训练──MMAU为0.72,在部分子任务上匹敌专有前沿模型──

AF3 cũng giới thiệu âm thanh theo nhu cầu thinkchain: mô hình có thể chọn trong câu trả lời cuối cùng trước đầu ra từ nghĩ.

### 级联与端到端(Cascaded vs end-to-end)

级联流水线:

1. Whisper 将音频转录为文本.
2. LLM đối với tư vấn văn bản:

Đối với 总结这个播客完全适用──但不适用于:
-                                                                                                                                                                                                                                                               
- Who is talking, Alice or Bob?  Need to talk? 
-  Bùng nổ xảy ra trong vài giây?  văn bản bị mất thời gian định vị thông tin.
-  Đây là âm thanh thực sự hay là âm thanh phát ra?

端到端保留声学信号──Qwen-Audio 和 AF3 原生处理音乐、环境和情绪──

### 2026 年生产配方(2026 công thức sản xuất)

对于新音频理解产品:

- Nếu mục tiêu là chuyển âm, không liên quan đến âm nhạc và cảm xúc, sử dụng cấp liên.
- Nếu liên quan đến âm nhạc, tình cảm, nhiều nói chuyện, hoặc các suy nghĩ về âm thanh phức tạp, sử dụng AF3 / Qwen-Audio 系列.

级联更便宜,更简单,更简单,更强,更强.

### MMAU:音频推理基准(MMAU  chuẩn lý luận âm thanh)

MMAU (大规模多模态音频理解,Massive Multimodal Audio Understanding) là dự án phát thanh năm 2024-2025:

- 10.000 音频-文本问答对,覆盖语音、音乐和环境声音──
- 覆盖分类、时间推理、因果推理和开放式问答──
- 测试级联流水线系统性遗漏的内容──

开放模型最佳水平(AF3) là 0,72;专有前沿模型约为 0,78(Gemini 2.5 Pro、Claude Opus 4.7)。差距小于 VideoMME 的开放与关源差距,说明音频 LLM 正在成熟──

```figure
audio-text-ctc
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- Sử dụng tiêu chuẩn để thực hiện đối với số lượng điện thoại:
- 音频 Q-former 骨架:给定编码器输出,计算 Q、K、V、注意力,并输出 N 个词元。
- Trong nhiệm vụ đơn giản hóa so sánh cấp liên với kết thúc.

## 交付成果(Ship It)

本课产 出 `outputs/skill-audio-llm-pipeline-picker.md`◊ cho các nhiệm vụ định频 (转录,音乐标注,情绪推断,多说话人分离,环境分类), nó sẽ chọn cấp liên kết, kết thúc AF3 hoặc hỗn hợp方案.

## 练习(Các bài tập)

1. 计算 30 秒片段在16kHz、25ms 窗口、10ms 移、80个梅尔频带下对数梅尔频谱图维度──改为48kHz 后如何变化?

2. Tại sao Whisper trong âm nhạc biểu diễn kém hơn?

3. 音频 Q-ex sử dụng 64 câu hỏi và 32 câu hỏi So sánh: nhiệm vụ phức tạp đến mức nào, 64 tài năng có giá trị?

4. 阅读 AF3 第4节 về nội dung của suy nghĩ theo nhu cầu. 提出三个最能受益于思维链的频频任务.

5. Sử dụng AF3 để thực hiện đầu ra tối thiểu người nói cách dòng nước.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 对数梅尔频谱图（Log-Mel spectrogram） | “梅尔特征” | 经过梅尔滤波器组后，包含对数幅值的二维（时间、频率）数组 |
| 音频 Q-former（Audio Q-former） | “音频 Perceiver” | 将音频编码器输出转换为送入 LLM 的定长查询的交叉注意力瓶颈 |
| 级联（Cascaded） | “先 ASR 后 LLM” | Whisper 转录、文本 LLM 推理的流水线；丢失声学信息 |
| 端到端（End-to-end） | “音频 LLM” | 音频特征通过 Q-former 直接进入 LLM；保留声学信号 |
| BEATs | “AudioSet 音频编码器” | 在 AudioSet 上训练的自监督学习（SSL）变换器；擅长音乐和环境声音 |
| MMAU | “音频推理基准” | 覆盖语音、音乐、环境的 10k 问答对；2024 年评估标准 |
| 按需思考（On-demand thinking） | “音频思维链（CoT）” | 模型可选择在最终答案前输出推理词元，将准确率提高 3-5 分 |

## 延伸阅读(Vì tiếp tục đọc)

- [Radford 等人：Whisper（arXiv:2212.04356）](https://arxiv.org/abs/2212.04356)
- [Chu 等人：Qwen-Audio（arXiv:2311.07919）](https://arxiv.org/abs/2311.07919)
- [Goel 等人：Audio Flamingo 3（arXiv:2507.08128）](https://arxiv.org/abs/2507.08128)
- [Tang 等人：SALMONN（arXiv:2310.13289）](https://arxiv.org/abs/2310.13289)
- [Gong 等人：LTU（arXiv:2305.10790）](https://arxiv.org/abs/2305.10790)
