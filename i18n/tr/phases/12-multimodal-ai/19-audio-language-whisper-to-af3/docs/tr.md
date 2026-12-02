# 音频语言模型: from Whisper to Audio Flamingo 3 的演进(Audio-Language Models: the Whisper to Audio Flamingo 3 Arc)

> Whisper(Radford 等人,2022 yıl 12 月) solve语音识别:680k 小时弱监督多语种语音、一个简单的编码器-解码器变换器,以及一个让此后每次自动语音识别(ASR) 发布的都要引用它的基准──但识别不是推理──询问

**Type:** Build
**Languages:** Python（标准库，对数梅尔频谱图 + 音频 Q-former 骨架）, TypeScript
**Prerequisites:** 阶段 6（语音与音频），阶段 12 · 03（Q-Former）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- Sıcaklıklı bir şekilde, bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir dizi değişim için bir süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre süre boyunca.
- Bireysel:Sipper 编码器、BEATs、AF-Sipper 混合编码器──说明各自何时占优──
- 构建音频 Q-former:N 个可学习查询对频谱图像块执行交叉注意力──
- 解释级联式(先 Whisper 后 LLM)与端到端音频大语言模型(LLM) eğitim: neden端到端在推理上更容易扩展──

## 问题(Problem)

Whisper  çözdü语音识别──音频版光学字符识别(OCR) artık genel bir yetenektir── ancak bu 通用能力止步于转录── eğer model dinleme süresini, konuşmayı, insanlık, duygu, müzik yapısını ve çevresel sesini anlayabilmiyorsa, yalnızca转录den kaynaklanan ürün fonksiyonlarını destekleyemez──

Üç aşikar yol var:

1. 级联:Whisper 转录,LLM对转录文本推理──适用于纯语音场景──不适用于音乐、环境音频、多说话人重叠和情绪──

2. 端到端音频 LLM:音频编码器将音频词元直接输入 LLM,跳过转录──保留声学信息(情绪、说话人、环境) ・ yeni eğitim verilerine ihtiyaç vardır。

3. 混合:音频编码器 + 既能转录又能推理的文本解码器──Qwen-Audio 和 Audio Flamingo 选择这条路线──

## 概念(Konsep)

### Göreleme: Log-Mel spektrogramı: giriş özelliği)

Her ses sesli kodlayıcı aynı özellikten başlar:

1. 16 kHz'e kadar ağırlıklı.
2. 25 ms  penceresi  10 ms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
3. 取 FFT 结果的幅值──
4. 应用梅尔波器组 (genellikle 0-8000 Hz arasında, sayı aralığındaki 80 波器 için) tarafından görüntülenir.
5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $(\log(1 + x))$处理动态范围──

结果:形状为 (T, 80) 的二维数组,T 为时间数──对率为 100 Hz 的 30 秒片段,形状为 (3000, 80)──

### Şapış 编码器(Şapışın kodlayıcı)

Whisper 编码器 is a 12 Layer ViT 风格变换器, will be applied to the number of Mélél 频谱图 as time序列 processing──输出 for each time一个隐藏状态向量──

对于 ASR,Whisper 解码器是交叉注意力变换器,编码器输出为条件生成文本词元──这是标准的编码器-解码器结构──

︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

### BEATs 与音频专用编码器(BEATs ve ses özel kodlayıcılar)

Sısırmak, sesli olarak yapılan bir eğitimdir ve bu nedenle müzik ve çevresel ses seslere karşı daha zayıfdır.

BEATs(Chen 等人,2022) AudioSet 上 eğitimi kendi kendini kontrol değişim makinesi.

AF-Whisper(Audio Flamingo 3'ün kodlayıcıları): Whisper-large-v3 kodlayıcılarından itibaren,语音、声音和音乐 üzerinde birleşik eğitim yapmaya devam ederek, tek bir kodlayıcı olarak aynı anda dil sinyalleri ve ses sinyallerini taşıyabilmektedir. SALMONN gibi daha erken sistemler, Whisper ile BEAT özelliklerini birleştirerek aynı kapsamlılık elde eder.

### 音频 Q-eski

BLIP-2'nin görsel Q-eski 模式 aynıdır. Sıkı sayıda öğrenilme sorusu (öntemde 32 veya 64) ses kodlayıcıya aktarım için yapılan sorular.

訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對損與描述對損的使用在音频文本對((AudioCaps、Clotho) 上

### 演进: SALMONN、Qwen-Audio、AF3(Ark  SALMONN, Qwen-Audio, AF3)

SALMONN(Tang 等人,2023):Susper + BEATs + Q-former + LLaMA。

Qwen-Audio(Chu 等人,2023): Arşiv benzer, daha zengin bir veri kümesi üzerinde eğitim, çoklu sohbet düzenlemesi için.

LTU,即听、思考、理解(Dinle, Düşün, Anla, Gong 等人,2023): açıkça düşünme verisini kullanmak,侧重音频片段上的思维链──规模更小,但更专注──

Audio Flamingo 3(Goel 等人,2025 yıl 7 月):当前开放模型最佳水平──7B LLM 骨干网络──Qwen2.5-7B)、基于Whisper-large-v3 构建的AF-Whisper 音频编码器、接入LLM'nin小型适配器层,在1M+ 音频-文本指令对上训练──MMAU为0.72,在部分子任务上匹敌专有前沿模型──

AF3 ayrıca sesli olarak düşünce zinciri de dahil etti: model final answer öncesinde seçilebilir fikir kelime                                                                                                                                                                                                                                                  

### 级联与端到端(Kaskaded vs. sonu sonu)

Sınıf:

1. Şapışırız, ses sesleri metin için kaydedilmeye devam eder.
2. LLM için metin önerisi

总结这个播客完全适用──但不适用于:
-  Bu şarkı ne duygu?  duygu ses içinde, yazıda değil.
- Kim konuşuyor, Alice ya da Bob?
- Bir kaç saniye içinde patlama oldu.
-  Bu gerçek ses mi yoksa üretilen ses mi? Derin sahtelik testi sesik özelliklere ihtiyaç duyar.

端到端保留声学信号──Qwen-Audio 和 AF3 原生处理音乐、环境和情绪──

### 2026 yıl üretim配方(2026 üretim tarifi)

对于新音频理解产品:

- Eğer hedefiniz, müzik ve duygusal düşüncelerle ilgili değilse, kullanın.
- Eğer müzik, duygu, konuşma veya karmaşık ses düşüncesi ile ilgili ise AF3 / Qwen-Audio 系列 kullanın.

级联更便宜、更简单──端到端能力更强──

### MMAU:音频推理基准(MMAU  sesli akıl yürütme referansı)

MMAU( büyük boyutlu çok modoldaki ses anlayışı, Büyük Çok Modaldaki Ses Anlayışı) 2024-2025 yılları için ses düzenlemesi için bir temel oluşturur:

- 10.000 音频-文本问答对,覆盖语音、音乐和环境声音──
- 覆盖分类、时间推理、因果推理和开放式问答──
- 测试级联流水线系统性遗漏的内容──

开放模型最佳水平(AF3) 0.72;专有前沿模型约0.78(Gemini 2.5 Pro、Claude Opus 4.7) ・・・差距小于 VideoMME 的开放与闭源差距,说明音频 LLM 正在成熟──

```figure
audio-text-ctc
```

## 动手使用(Yap)

`code/main.py`- ...

- Sınıfın bir parçası olarak, bu konudaki en iyi yöntemler, bu konudaki en iyi yöntemlerin birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun bir birçoğunun birçoğunun birçoğunun birçoğunun birçoğunun bir birçoğunun bir bir bir birçoğunun bir bir birçoğunun birçoğunun birçoğunun bir bir bir birçoğunun bir birçoğunun bir bir birçoğunun birçoğunun bir bir birçoğunun bir bir birçoğunun bir bir birçoğunun bir bir birçoğunun bir birçoğunun bir bir bir birçoğunun bir bir bir birçoğunun bir bir bir birço
- 音频 Q-former 骨架:给定编码器输出,计算 Q、K、V、注意力,并输出 N 个词元。
- Sınıfı basitleştirme görevleri ile karşılaştırın.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-audio-llm-pipeline-picker.md`◊ belirli ses sesli görevleri ((转录、音乐标注、情绪推断、多说话人分离、环境分类), bu, bir seviye, bir uç veya bir karışık program seçer.

## 练习(Eğitimler)

1. 計算 30 秒片段在 16kHz、25ms 窗口、10ms 移、80 个梅尔频带下对数梅尔频谱图维度──改为48kHz 后如何变化?

2. Neden Şapışkırık müzikte daha zayıf performans gösterir?

3. 音频 Q-former 64 sorgu kullanmak ve 32 sorgu karşılaştırması: görev karmaşıklığı ne kadar, 64 才值?

4. AF3 Bölüm 4'ü, "Proses-need Thinking" içeriği hakkında.

5. AF3'ün çıkışını kullanarak en az konuşma insanı ayırmak için su akışından ayırmak.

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

## 延伸阅读(Daha Fazla Okumak)

- [Radford 等人：Whisper（arXiv:2212.04356）](https://arxiv.org/abs/2212.04356)
- [Chu 等人：Qwen-Audio（arXiv:2311.07919）](https://arxiv.org/abs/2311.07919)
- [Goel 等人：Audio Flamingo 3（arXiv:2507.08128）](https://arxiv.org/abs/2507.08128)
- [Tang 等人：SALMONN（arXiv:2310.13289）](https://arxiv.org/abs/2310.13289)
- [Gong 等人：LTU（arXiv:2305.10790）](https://arxiv.org/abs/2305.10790)
