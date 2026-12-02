# 流式语音到语音:Moshi、Hibiki 与全双工对话(Streaming Speech-to-Speech  Moshi, Hibiki ve Full-Duplex Dialog)

> 20242026 yılında ses AI¬¬¬yi yeniden tanımladı. Moshi, tek modelle 200 ms 延迟同时听和说,Hibiki 逐块进行语音到语音翻译――, 两者都放弃 ASR → LLM → TTS 流水线,改用基于 Mimi 编解码词元的统一全双工架构――, bu yeni bir referans tasarımıdır.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 13（神经音频编解码器），阶段 6 · 11（实时音频），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Problem)

Bölüm 11'e göre 12'de inşa edilen her bir ses akıllı cisiminde yaklaşık 300500 ms'lik sabit gecikme sınırları vardır: VAD 触发, STT 处理, LLM 推理, TTS 生成── her aşamada en az gecikme vardır, düzenlenebilir ve birlikte gidebilir, ancak akım hattı yapısı sizi kısıtlıyor──

Moshi ((Kyutai,20242026) başka bir soru ortaya koydu: Eğer su akışı yoksa? Eğer bir model devamlı olarak doğrudan alıyor ve çıkıyorsa, metin sadece orta 內心独白 olarak, gerekli aşama değil mi?

Cevap:**全双工语音到语音（Full-Duplex Speech-to-Speech）**△ teorik gecikme 160 ms(80 ms Mimi 加 80 ms 声学延迟),单张 L4 GPU 实际延迟 200 ms, sadece en iyi 流水线语音智能体 yarısından oluşmaktadır.

## 概念(Konsep)

![Moshi 架构：两条并行 Mimi 流与内心独白文本](../assets/moshi-hibiki.svg)

### Moshi 架构(Moshi mimarisi)

**输入（Inputs）。**两条 Mimi 编解码流, ortalama 12.5 Hz、8 个码本:

- 流 1: user音频,经 Mimi 编码,持续到达──
- 流 2:Moshi 自身音频,由 Moshi 生成。

**Transformer。**Bir 70 milyar parameter of Time Transformer (Temporal Transformer) iki akışı işlemeyi ve bir iç içi özenli akışı.

1. 接收最新用户 Mimi 词元,8 个码本。
2. 接收最近生成的Moshi Mimi 词元,8 个码本。
3. 生成下一个Moshi 文本词元,即内心独白──
4. 经小型深度变压器 生成下一个Moshi Mimi 词元组,8 个码本。

User 音频、Moshi 音频、Moshi 文本三条流并行运行──Moshi 话语时能听用户,用户插话时可以断自己,还可用进行反而不断主要话语──

**深度 Transformer（Depth Transformer）。**单内 8 个码本并非并行预测,因为码本间存在依赖――小型两层深度变压器 在 80 ms内顺序预测它们――这是自归编解码语言模型的标准分解方式,VALL-E、VibeVoice也使用――

### İç iç monolog metni neden yardımcı olur)

没有显式文本,模型必须在声学流中隐式建模语言――Moshi's洞见是强制音频旁同时输出文本词元――文本流本质上是Moshi'nin söylediği içeriğin çevrimiçi,语义连贯性改善,更容易更换语言模型头,也免费提供转录――

### Hibiki:流式语音到语音翻译 (Hibiki: konuşma-söz çevirisini akışlatma)

Aynı yapıta tercüme verileri için eğitim,连续接收源语言音频并输出目标语言音频──Hibiki-Zero(2026年2月) artık sözcük seviyesine göre eğitim verileri, değişim cümle seviyesinin verileri ve gruplara göre stratejiyi optimize etmek için kullanmak için kullanmak için kullanmak zorunda değil.

İlk olarak dört dil destekledi, yaklaşık 1000 saat veri yeni dillere uyum sağlayabilir.

### 更完整的 Kyutai 技术,2026 年(Kyutai'nin daha geniş bir yığın (2026))

- **Moshi**:全双工对话, Fransızca öncelikli, İngilizce destek iyi。
- **Hibiki / Hibiki-Zero**:同声语音翻译。
- **Kyutai STT**:流式自动语音识别,前 500 ms veya 2.5 saniye
- **Kyutai Pocket TTS**:CPU 可运行的 1 milyar参数文本转语音模型,2026年 1月发布──
- **Unmute**Bu bileşenlerin tümü bir kamu hizmetinde toplanmaktadır.

L40S GPU 吞吐量:64 个并发会话,速度为实时3倍──

### Sesam CSM:近亲方案(Sesam CSM  kuzeni)

Sesam CSM(2025) benzer bir düşünceyi kullanıyor:Llama-3 骨干加 Mimi 编解码头。 ama CSM tek yönlüdür, aşağıdaki metin ve metin üzerinde, tüm işlemi değil, tüm işlemi oluşturur。 bu pazarda  sesli 临场感 en iyi TTS'dir, ancak Moshi'nin tüm işleme yeteneğine eşit değildir。

### 2026 yıl performans verileri (2026 performans numaraları)

| 模型 | 延迟 | 用例 | 许可 |
|-------|---------|----------|---------|
| Moshi | 200 ms（L4） | 英语 / 法语全双工对话 | CC-BY 4.0 |
| Hibiki | 帧率 12.5 Hz | 法语 ↔ 英语流式翻译 | CC-BY 4.0 |
| Hibiki-Zero | 相同 | 5 个语言对，无需对齐数据 | CC-BY 4.0 |
| Sesame CSM-1B | 首音频时间 200 ms | 上下文条件 TTS | Apache-2.0 |
| GPT-4o Realtime | ~300 ms | 闭源，OpenAI API | 商业 |
| Gemini 2.5 Live | ~350 ms | 闭源，Google API | 商业 |

```figure
sp-fullduplex
```

## 动手实现(Build It)

### 第 1 步:接口(Adım 1: ara yüzü)

Moshi 暴露 WebSocket 服务器, sürekli alım ve geri dönüş 80 ms  Mimi 编码音频块,双向同时进行──

```python
import asyncio
import websockets
from moshi.client_utils import encode_audio_mimi, decode_audio_mimi

async def moshi_chat():
    async with websockets.connect("ws://localhost:8998/api/chat") as ws:
        mic_task = asyncio.create_task(stream_mic_to(ws))
        spk_task = asyncio.create_task(stream_from_to_speaker(ws))
        await asyncio.gather(mic_task, spk_task)
```

### 第 2 步:全双工循环(Adım 2: tam çiftlik döngüsü)

```python
async def stream_mic_to(ws):
    async for chunk_80ms in mic_stream_at_12_5_hz():
        mimi_tokens = encode_audio_mimi(chunk_80ms)
        await ws.send(serialize(mimi_tokens))

async def stream_from_to_speaker(ws):
    async for msg in ws:
        mimi_tokens, text_token = deserialize(msg)
        audio = decode_audio_mimi(mimi_tokens)
        await play(audio)
```

双方向同时运行,Python asyncio 或 Rust futures 是标准传输实现方式──

### 第 3 步: training objectives, concept说明(Adım 3: eğitim amacı (konseptual))

对于每80 ms `t`- ...

- 输入:`user_mimi[0..t]`- Evet.`moshi_mimi[0..t-1]`- Evet.`moshi_text[0..t-1]`
- 预测:`moshi_text[t]`, sonra`moshi_mimi[t, codebook_0..7]`

文本先于音频预测,即内心独白;音频在深度 Transformer 内按码本顺序预测。

### 第4 步:Moshi'nin üstünlükleri ve eksiklikleri(Adım 4: Moshi'nin kazandığı ve kazanmadığı yer)

Moshi'nin avantajları:

- 便宜硬件上端到端低于250 ms。
- Doğal karşı karşı karşı ve kesintisi.
- Su akışı gerekmiyor.

Moshi 不擅长:

- 工具调用,未针对其训练,需要独立 LLM 路径──
- 长推理,Moshi yaklaşık 80 milyar parameter dialog model, Claude/GPT-4 değil.
- Küçük bir konu faktesi doğruluğu.
- Çoğu işletme üretim kullanım durumu,2026 yıl hâlâ kullanılıyor 流水線。

## 实际应用(Use It)

| 情况 | 选择 |
|-----------|------|
| 最低延迟语音陪伴 | Moshi |
| 实时翻译通话 | Hibiki |
| 语音演示 / 研究 | Moshi、CSM |
| 带工具的企业智能体 | 第 12 课流水线，而非 Moshi |
| 上下文中的自定义声音 TTS | Sesame CSM |
| 任意语言语音到语音 | GPT-4o Realtime 或 Gemini 2.5 Live，商业 |

## 常见陷(Şeytanlar)

- **工具调用受限。**Moshi, bir iletişim modeli, akıllı beden çerçevesidir, bir akım su hattı işleme aracı gerekir.
- **特定声音条件。**Moshi, tek bir eğitim rolü kullanıyor, Klon bağımsız eğitim gerektiriyor.
- **语言覆盖。**Fransızca ve İngilizce Çıkış, diğer sınırlılıklar. Hibiki-Zero yardımcı, ama hala eğitim verisi gerekir.
- **资源成本。**完整Moshi 会话占用GPU槽位,低成本共享租户部署模式 değil

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-duplex-pipeline.md`❖ için语音智能体工作负载选择流水线或全双工架构,并说明理由──

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, 符号模拟双流加内心独白架构──
2. **中等。**Üstümde bir yüzü sarmak, bir sunucu, bir konuşma test etmek, bir konuşma test etmek, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapmak, bir konuşma yapma yapma, bir konuşma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yap
3. **困难。**12. ders 流水线智能体与莫希 在 20条匹配测试语句上 P50 延迟比较, hangi durumlarda 流水线在架构上仍占优的情况写明.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 全双工（Full-Duplex） | 同时听和说 | 同一模型上两条音频流同时活跃。 |
| 内心独白（Inner Monologue） | 模型文本流 | Moshi 输出音频的同时输出文本词元。 |
| 深度 Transformer（Depth Transformer） | 码本间预测器 | 在一个 80 ms 帧内预测 8 个码本的小型 Transformer。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz、8 个码本，语义加声学，支撑 Moshi。 |
| 流式语音到语音（Streaming Speech-to-Speech，S2S） | 实时音频 → 音频 | 逐块翻译或对话，没有流水线阶段。 |
| 反馈应答（Back-Channeling） | “嗯”式回应 | Moshi 可发出简短确认，不打断自身轮次。 |

## 延伸阅读(Daha Fazla Okumak)

- [Défossez 等（2024）：Moshi，语音–文本基础模型](https://arxiv.org/html/2410.00037v2):原始论文。
- [Kyutai Labs（2026）：Hibiki-Zero 论文](https://arxiv.org/abs/2602.12345):无需对齐数据的流式翻译──
- [Sesame（2025）：跨越声音的恐怖谷](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice):CSM 规格。
- [Kyutai：Moshi 仓库](https://github.com/kyutai-labs/moshi):安装与服务器──
- [OpenAI：Realtime API 文档](https://platform.openai.com/docs/guides/realtime):封闭商业同类方案
- [Kyutai：延迟流建模](https://github.com/kyutai-labs/delayed-streams-modeling): Alt kat STT/TTS 框架。
