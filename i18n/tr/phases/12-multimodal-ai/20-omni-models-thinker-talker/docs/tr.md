# 全模态模型:Qwen2.5-Omni 与思考器-发声器拆分(Omni Models: Qwen2.5-Omni ve Düşünceci-Söycü Bölümü)

> GPT-4o 2024 Mayıs'taki ürün gösterisi için alt modelden dolayı değil, ürün biçiminden dolayı alt üstlüdür: sesli arayüz konuşur, model görüyor, kamerada görüyor ve 250 ms'e kadar içeride açılışta yanıt veriyor. 2024 yılın kalan zamanı ve 2025 yılının yarışmasında bu ürün deneyimi için açılı.

**Type:** Build
**Languages:** Python（标准库，流式流水线延迟模拟器 + 语音活动检测循环）, TypeScript
**Prerequisites:** 阶段 12 · 19（音频大语言模型），阶段 12 · 16（任意模态互转）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- Bu yüzden, bu süreçte, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- 逐组件计算对话交互的首音频字节时间(TTFAB) bütçe。
- 描述思考器内部 TMRoPE 在视觉、音频和文本之间按时间对齐的位置编码──
- 列出两种实时对话模式半双工与全双工,并解释语音活动检测(VAD)轮流发言如何驱动半双工交接──

## 问题(Problem)

Gerçek zamanlı bir konuşma asistanı çok şey hızlı bir şekilde tamamlamalıdır.

1. 听用户──实时语音词元化,通过语音活动检测(VAD) user何时说完──
2. Fotoğraflar 2-4 FPS ile 输入, 音频 ile birlikte 流式送入思考器──
3. 思考──以对话史为条件组织响应──
4. Söylemek, Yapılandırmak, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek, Çözmek

Her adım da gecikme artıyor. Sohbet deneyimi gereksinimleri:

Her bileşen akışlı işleme gerektirir.

## 概念(Konsep)

### 思考器与发声器( Düşünceci ve Konuşmacı)

Qwen2.5 Omni'nin ayrılması:

- 思考器:7B-80B 文本生成变换器──接收交错的文本 + 图像 + 音频词元,输出表示要说什么的文本词元──
- 发声器:较小的语音生成变换器(200M-1B) ・・・接收思考器的文本输出词元及最近的语音上下文词元,输出离散语音词元(残差向量量化(Residual-VQ) 索引) ・・・
- 语音解码器:流式波形解码器(SNAC、MoVQGAN 系列),实时将语音词元转换为音频采样。

Bu ayrım çok önemlidir. Düşünce makinesi iyi bir düşünce sağlamak için yeterince büyük olmalıdır. Söyleyen daha küçük olabilir.

两者并行运行:

1. 思考器输出文本词元  düşünce makinesi$t_i$- Evet.
2. 发声器接收 $t_i$(通過流式方式),输出语音词元 $s_i, s_{i+1}, \ldots, s_{i+k}$- Evet.
3. 语音解码器随到随随处理语音词元,并输出音频采样──
4. Düşünce Aracı İşleme$t_{i+3}$时,发音器已经流式输出了 $t_0, \ldots, t_{i+2}$Çeviri:

### TMRoPE: zamanla uyumlu çok modal pozisyonlara göre

思考器 needs to integrate images((örneğin 4 FPS ile ulaşmak) 音频((per 50 saniye 到达)

TMRoPE için her kelime için mutlak zaman dağılımı ⋅ görüntü kelime t=2.3s, ses频 kelime t=2.32s, kullanıcı ⋅ duruma ⋅ t=2.35s, kullanıcı ⋅ dönüm pozisyonu kodlama ⋅ RoPE) zaman ⋅ dönüm dikkat, model onları görerek zaman üzerinde aynı anda gerçekleşecek ⋅

Bu yüzden o bir kenara çekilip, "Sen iyi misin?" diyebilmesi için bir altyapıya sahip olmayı başardı.

### 流式语音合成(Ağış konuşma sentezi)

语音词元必须流式输出──Mini-Omni(Xie 和 Wu,2024) 语言模型能够听说,说,并同时以流式方式思考:思考器输出词元与发音器输出词元交错在同一序列中──思考器 一旦确定下一个文本词元,发音器就立即启动──没有批次边界──

Moshi(Défossez 等人,2024 yıl 10 月) en hızlı açık gerçekleşme olmuştur. Tek A100'e TTFAB 160ms için. Yapılandırma tek 7B 变换器, değişik olarak metin ve语音词元 çıkarmak, 内心独白分离思考流与发音流的利用.

### VAD 与轮流发言(VAD ve dönüş)

语音活动检测在输入侧运行──有两种模式:

- 半双工(半duplex): user说,模型听;模型说,用户听──通过 VAD 静音检测(约200ms)明确交接──
- Tüm işler: her iki taraf aynı anda konuşabilir.

Qwen2.5 Omni 默认支持半双工,通过静音值轮流发言──全双工需要应用层处理──

### Qwen3-Omni(2025 年 11 月)

Bu son versiyonun ardından Qwen3-80B  düşünce makinesi                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### 生产延迟预算 (İşlemede gecikme bütçesi)

Tipik bir iletişim:

- 麦克风 -> 音频词元:40-80ms。
- 预填充(提示词 + 历史):7B 时 100-200ms,70B 时多得多──
- 首个思考器文本词元:40ms。
- 发声器处理首个文本词元:20ms。
- 首批语音词元确定:40ms。
- Geriye kalanı VQ 解码:30ms。
- 语音波形解码:50-80ms

总 TTFAB:7B 时 320-490ms,70B 时 600-900ms。前沿质量通常意味着70B+, bu nedenle ön kenar model gecikme farkı vardır。

### 词元速率计算(Token-rate matematik)

16kHz 语音、50 Hz 基础语音词元, her saniye için 50 语音词元 gerekir.

Bu özel küçük ses çıkarıcıların var olmasının nedeni, doğrudan kullanan ana modelin değil.

```figure
l5-thinker-talker
```

## 动手使用(Yap)

`code/main.py`- ...

- Uzd模拟词元输出速率模拟思考器-发声器流水线──
- Modelle boyut ve oranı hesaplanabilir.
- 演示基于 VAD 静音值的半双工轮流发言──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-omni-streaming-budget.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                          

## 练习(Eğitimler)

1. 目標 TTFAB 为300ms── 7B 思考器和300M 发声器, Write out each component's delay──

2. Qwen2.5-Omni TMRoPE kullanın. t=1s kullanıcıları için konuşmaya başlayın.

3. Tüm iş destek gerektirir model yan yan yan dinle output audio频── önerilen bir eğitim biçimi bu yetenek için kullanılır.

4. 阅读 Moshi 论文第4节──描述内心独白的分离方式,以及为什么它避免了思考器发音机分离──

5. 計算吞吐量预算: Alt katı aşamaları için her saniye 50 kelime 16kHz 语音,发音机多快地输出词语?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 思考器（Thinker） | “推理大脑” | 生成要说的内容的大型文本生成变换器 |
| 发声器（Talker） | “生成语音的嘴” | 根据思考器文本生成离散语音词元的小型变换器 |
| TTFAB | “延迟预算” | 首音频字节时间：从用户说话结束到首个音频采样输出 |
| TMRoPE | “时间对齐 RoPE” | 在视觉、音频、文本间使用绝对时间戳的位置编码 |
| 半双工（Half-duplex） | “轮流发言” | 用户与模型交替；VAD 静音检测用户是否说完 |
| 全双工（Full-duplex） | “同时” | 模型可同时说和听；能给出回应性附和 |
| 内心独白（Inner monologue） | “Moshi 分离” | 思考流与发声流交错的单模型设计 |

## 延伸阅读(Daha Fazla Okumak)

- [Xu 等人：Qwen2.5-Omni（arXiv:2503.20215）](https://arxiv.org/abs/2503.20215)
- [Qwen 团队：Qwen3-Omni（arXiv:2509.17765）](https://arxiv.org/html/2509.17765v1)
- [Xie 与 Wu：Mini-Omni（arXiv:2408.16725）](https://arxiv.org/abs/2408.16725)
- [Défossez 等人：Moshi（arXiv:2410.00037）](https://arxiv.org/abs/2410.00037)
- [Zeng 等人：GLM-4-Voice（arXiv:2412.02612）](https://arxiv.org/abs/2412.02612)
