# Jamba:SSM ile Transformer 混合架构(Hybrid SSM-Transformer)

> 状态空间模型,SSM) Transformer ile 追求的侧重点不同──Transformer 以二次复杂性的注意换取质量;SSM 递推推 递推 递推 递归) 线性时间推理和恒定内存实现,但质量落后──AI21'in Jamba(2024 yılının 3 月) ve Jamba 1.5 月) 两者将放入同一模型:每7层 Mamba 配 1层 Transformer,隔块应用混合专家(Transformer 以二次复杂性的注意换取质;SSM 递推 递推 递推 递推 递推 递推 递推 递 递归) 实现线性时间推理和恒定内存,但质落后──AI21'in Jamba(2024 yılının 3 月) 和 Jamba 1.5 月) 两者将放入同一模型:每7层 Mamba 配 1层 Transformer,隔块应用混合专家(Transformer 以二次复杂性的专家(Transformer 以二次复杂性的重点的重点换取质量;SSMix of Experts,MoE),256k 下文窗口装入单块80GB GPU Mamba课-3Mamba课-3MICLR 2026) 通过复数空间和多输输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出多输出

**Type:** Learn
**Languages:** Python (stdlib, layer-mix calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型架构）、阶段 10 · 17（原生稀疏注意力）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- Jamba blokunun üç temel bileşenini açıklayın: Transformer 层、Mamba 层和 MoE, ve ayrıca 1:7、隔层使用 MoE的交错方案──
- Yüksek seviyede SSM 递推形式, ve neden恒定内存推理yi gerçekleştirmek için
- 计算 Jamba 在 256k 上下文 下的键值缓存(Key-Value Cache,KV Cache)
- Mamba-3'ün üç yeniliği: ∆ııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı

## 问题(Problem)

Dikkat karmaşıklığı sırada uzunluk ikinci büyüme, durum uzay modeli ise doğrusal olarak. Bu fark toplanır ve büyür: 256k 词元时,Transformer Her başın dikkat矩阵ı 65B 个元素; SSM'nin akış durumu büyüklüğü sabit, sırada uzunlukla hiçbir ilgisi yoktur.

純 SSM 模型(Mamba、Mamba-2) 小規模下困惑度(Perplexity) 与Transformer 相当,但在状态跟踪(State Tracking) görev üzerinde落后,某些上下文内检索(Kontext İçinde Alış)类别也会失败──直观上,SSM tarihi sabit duruma basacak,历史变长时会失信息;注意力精确记住所有内容,却付第二次成本──

直接的解决方案是两者兼用:精确回忆重要位置使用变压器层,其他位置使用SSM层,再调节比例。Jamba 首次以生产级规模发布此混合方案:总参数 52B、激活参数 12B、256k 上下文、单块 80GB GPU。Jamba 1.5家族 将扩展到总参数 398B、激活参数 94B、Mamba−3;;ICLR 2026) mevcut en iyi saf SSM 基线,重建混合模型的基础 olarak kullanılabilir。

Bu ders, üç makale üzerinde çalışarak, doğru oranı seçmek için bir düşünce çerçevesini oluşturur.

## 概念(Konsep)

### Bir sayfada bir SSM'yi anlamak)

状态空间模型                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `h`处理序列  Yapım`x_1, ..., x_N`- ...

```math
\begin{aligned}
h_t &= A h_{t-1} + B x_t \\
y_t &= C h_t
\end{aligned}
```

Her adım, durum yoluyla 線性動力学(Linear Dynamics)`A`演化,接收输入 `B x_t`, Dışarı çıkış`C h_t`- Evet.`A, B, C`Yazı öğrenmek için.`y_t`Sadece gerek.`h_{t-1}`和 `x_t`Daha önce bir şey gerekmiyor.`x`内存恒定,每词元推理复杂性为 $O(1)$- Evet.

建模质量的关键是 `A`Bu nedenle, bu konularda, uzun bir süreli bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun bir süreliğine, uzun süreliğine, uzun süreliğine, uzun süreli bir süreliğine, uzun süreliğine, uzun süreliğine, uzun süreli bir süreliğine, uzun süreliğine, uzun süreli bir süreliğine, uzun süreli bir süreliğine, uzun süreli bir süreliğine, uzun süreli kadar, uzun süreli bir süreli süreli kadar, uzun süreli süreli süreli süreli süreli süreli süreli süreli süreli, uzun süreli süreli süreli, uzun süreli süreli, uzun süreli süreli süreli süreli süreli süreli, uzun süreli süreli, uzun süreli süreli, uzun süreli süreli, uzun süreli süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, uzun süreli, süreli, uzun süreli, uzun süreli, süreli, süreli, süreli, süreli, uzun süreli, süreli, süreli, süreli, süreli, süreli, süreli kadar, süreli, süreli, süre`A, B, C`换为数据依赖参数,这就是选择性(Selektif) 的来源──Mamba-2(2024) Daha fazla basitleştirilmiş yapı,Mamba-3(2026) ayrıca belirli bir konumdaki karmaşıklığa katıldı──

关键性质:对于解码器大语言模型(Large Language Model,LLM),SSM 层可以直接替代注意力层,用每层固定大小状态替代不断增长的KV 缓存──

### Jamba blok (Jamba blok)

Jamba blok iki sayısal düzenlemede:

- `l`: dikkatle Mamba oranı。Jamba kullanımı `l = 8`,即每7层 Mamba配1层变压器,每组7 Mamba + 1 dikkat力 = 8层。
- `e`: MoE 频率。Jamba 使用 `e = 2`, hemen bir aşama uygulamalar MoE

块内层序列:

```
M  M  M  M  M  M  M  A    （7 层 Mamba + 1 层注意力（Attention））
|  M  |  M  |  M  |  M    （| 表示该位置应用 MoE）
```

Her Jamba blok 8 katı içerir. 4 katı toplanır.

### Neden 1:7 oranını kullanmak için örneğin

AI21 消融 deneyi yapıldı: Mamba ile nasıl dikkat edilir, örneğin, uzun yazılı değerlendirme sırasında en iyi birim parametresi karışıklığı ve üst yazılı hatırlama yeteneğini elde edebilir?

- dikkat çekim: 1: 1) Kalite artıyor, ancak kayda ve hız değişmektedir.
- Notes: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not:
- En iyi bölge: 1: 7 veya 1: 8

直观理解:Transformer Layer 负责精确回忆和状态跟踪,Mamba Layer 低成本完成大部分处理──

### 位置编码(Mekan kodlaması)

Mamba katmanı kendi algılama konumunu öne sürer. Başlangıçta Mamba'nın karışık modeli üzerine kurulmuştu, dikkat katmanı, rotary position embedding, RoPE kullanmamıştı.

### 内存预算(Hatırlama bütçesi)

对于 Jamba-1 的形状(32 层:28 Mamba + 4 注意力,隐藏维度 4096,32 个注意力头):

- KV 缓存(仅注意力层):256k、BF16 下为 `2 * 4 * 32 * 128 * 256k * 2 = 16 GB`, sadece 4  ध्यान katkı katkı kaydını oluşturur. Jamba tarafından yayınlanan Jamba bu katılımlarda 8 KV  başlı GQA kullanır. Böylece 4 GB'ye düşer.
- SSM 状态:每个词元前为 `28 * hidden * state_size`, ama her katlı durum büyük, sabit, sırayla uzunluk artışı yok.`28 * 4096 * 16 * 2 = 3.7 MB`- Evet.

Aynı gizli boyutlara göre, 32 kat 32 başlı tam bir sürü başlı dikkat`2 * 32 * 32 * 128 * 256k * 2 = 128 GB`△KV 缓存缩小 8 倍──即使对比大多数 2024年模型采用分组查询注意力(Gouped-Query Attention,GQA)(8) 基线(`2 * 32 * 8 * 128 * 256k * 2 = 32 GB`), 32 KV 头的 1:7 混合模型(16 GB) ile 2 倍縮小──已发行的Jamba为 4 GB,缩小了8 倍──

İşte AI21'in söylediği gibi  tek blok 80GB GPU  256k  上下文 。 tam MHA 純トランスフォーマー  KV 缓存装不下; hatta GQA 基线 de 权重和激活に留まる空間がない, Jamba 可以──

### Mamba-3:2026 yılın saf SSM 基线(Mamba-3: saf SSM başlangıç 2026)

Mamba-3(ICLR 2026, arXiv:2603.15569) için saf SSM 引入三项创新:

1. **指数梯形离散化（Exponential-Trapezoidal Discretization）。**Mamba-2'nin Euro-Fasal Ayrılıklarını (Euler-Metod Diskretization) kullanmak için daha güçlü bir akışkanlık kullanılır.`x_t`Dışarıda bir şey yap.

2. **复数状态更新（Complex-Valued State Update）。**Önceki Mamba シリーズ将状态矩阵从复数(S4) basitleştirme gerçek对角矩阵(Mamba), yeniden basitleştirme缩小单位矩阵(Mamba-2) ・・・Mamba-3 重新引入复数,等价在状态上的数据依赖旋转嵌入,恢复了前前实数简化损失的状态跟踪能力──

3. **多输入多输出投影（Multi-Input Multi-Output，MIMO）。**Rektür değer projeksiyonunun değişik özellikleri ile ölçüm projeksiyonu kullanmak.

1.5B 参数 altında, Mamba-3'ün ortalama aşağı doğrulama oranı Gated DeltaNet'e göre 0.6 % %point yüksektir; MIMO 变体再提高 1.2 点,总计提高 1.8 点──

Mamba-3 henüz büyük ölçekli üretim karışık modeli için kullanılmamıştır, ancak açıkça sonraki nesil Jamba sınıfı modelinde SSM  bölümünün adayıdır.

### 何時选择混合模型 (Hibridi ne zaman kullanırız)

混合模型在以下情况占优:

- 上下文足够长(64k 以上), KV'yi tamamen Transformer'ın yükü haline getirir.
- 任务同时涉及短程结构 (SSM'ye uygun) 和长程回忆 (Transformer gerektirir)
- Sadece GPU'da bir depolama bütçesi altında çalıştırılmasını bekliyoruz.

混合模型在以下情况不占优:

- Ünlü yazılar:
- Görevler tüm konumlar arasındaki dikkat gerektirir, örneğin derin düşünme ve trans-dokumental交叉引用, karışık modellerde dikkat seviyesi nadiren olumsuz etkilere neden olur.
- 扩展至万亿参数前沿模型──目前纯变压器 + MLA + MoE(DeepSeek-V3 式) 在能力竞争中领先──

### 竞争格局(Rekabet manzarası)

| 模型 | 家族 | 规模 | 独特主张 |
|-------|--------|------|-------------|
| Mamba-2 | 纯 SSM | 3B | 线性时间、恒定内存 |
| Jamba | 混合 | 52B/12B | 80GB 上支持 256k |
| Jamba 1.5 Large | 混合 | 398B/94B | 企业级长上下文 |
| Mamba-3 | 纯 SSM | 1.5B（论文） | 恢复状态跟踪 |
| DeepSeek-V3 | 纯 Transformer + MoE | 671B/37B | 前沿能力 |

2026 yıl şema: Mamba-3'ün durumu takip eden ilerlemeler, sonraki neslin karışık oranını daha da düşürmeye, yani daha fazla SSM ∼ daha az dikkat etmeye neden olabilir.

```figure
swiglu-ffn
```

## 使用方法(Yap)

`code/main.py`Bu, bir karma yapı içi bellek hesaplayıcıdır.

- 目標上下文の KV 缓存──
- SSM 状态内存。
- Birçok model şekli vardır N aşağıdaki genel内存.

计算器支持:

- 純變壓器 基線,KV 缓存随 N 增长──
- Jamba 式 1:7 混合──
- Tamamen KV'si yok.

已发布形状的数值直接来自Jamba-1 和Jamba-1.5 论文,假想变体则通过外推得到──

Gerçekte Deployment'ın birleştirme dikkatleri:

- Çoğu üretim önerisi hizmetleri (vLLM、SGLang) Jamba ve Mamba'yı destekler, ancak belirli bir sürüm kontrol edilmelidir.
- 256k 上下文 下,Jamba'nın内存优势体现为并发请求吞吐量──同样显存(Video RAM,VRAM)
- Mamba-3 bağımsız modeli henüz üretilmemiş, şu anda 1.5B büyüklüğünde bir araştırma preview.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-hybrid-picker.md`                                                                                                                                                                                                                                                                                                                                            

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, hesap 32 katlı saf Transformer (Hidden Dimensions 4096、32 头) ile aynı şekil Jamba-1 混合模型在 256k 上下文的 KV 缓存――验证 AI21 论文声称的约8倍内存缩减――

2. 修改计算器,模拟 1:3 混合(4 Mamba: 1 Dikkat) y 1:15 混合(14 Mamba: 1 Dikkat) ・・・ KV 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓存 缓

3. 阅读 Jamba 论文(arXiv:2403.19887) 第 3 节──解释为何 Mamba-2 更快,AI21 却采用 Mamba-1──提示:混合架构消融部分记录原因──

4. 計算 Jamba 1.5 Büyük(总参数 398B、激活参数 94B) ayrımcılık kullanımı MoE ′s参数开销── DeepSeek-V3(37B/671B) ′s激活比率比较, Jamba 架构使激活比率更高──

5. 阅读 Mamba-3 论文(arXiv:2603.15569) 第 3 节──用三句话解释复数状态更新为何等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态空间模型（State Space Model，SSM） | “固定状态递推” | 使用可学习递推 `h_t = A h_{t-1} + B x_t` 的层，每词元内存恒定 |
| 选择性 SSM（Selective SSM） | “Mamba 的技巧” | 数据依赖的 A、B、C 参数，以线性时间提供类似门控的选择性 |
| 注意力与 Mamba 比例（Attention-to-Mamba Ratio） | “多少注意力层” | Jamba 中 `l = 8` 表示每 7 层 Mamba 配 1 层注意力 |
| Jamba 块（Jamba Block） | “8 层组” | 1 层注意力 + 7 层 Mamba，交替位置应用 MoE |
| SSM 状态（SSM State） | “隐藏缓冲区” | 每层固定大小状态，在 Mamba 层替代 KV 缓存 |
| 256k 上下文（256k Context） | “Jamba 的代表性数字” | Jamba-1 可在单块 80GB GPU 容纳的序列长度，纯 Transformer 在此规模做不到 |
| Mamba-3 | “2026 年纯 SSM” | 当前最佳纯 SSM 架构，采用复数状态与 MIMO，可作为重建混合模型的基线 |
| 多输入多输出（Multi-Input Multi-Output，MIMO） | “多输入多输出” | Mamba-3 用矩阵值投影替代逐特征标量投影的创新 |
| 指数梯形离散化（Exponential-Trapezoidal Discretization） | “Mamba-3 递推” | 更有表达力的递推，涵盖 Mamba-2 欧拉法离散化 |
| 混合架构（Hybrid Architecture） | “混合注意力与 SSM” | 交错排列 Transformer 和 SSM 层的模型，Jamba 是生产范例 |

## 延伸阅读(Daha Fazla Okumak)

- [Lieber 等人：Jamba，一种混合 Transformer-Mamba 语言模型（arXiv:2403.19887）](https://arxiv.org/abs/2403.19887):原始 Jamba 论文、比例消融、256k 上下文主张。
- [AI21：Jamba 1.5，大规模混合 Transformer-Mamba（arXiv:2408.12570）](https://arxiv.org/abs/2408.12570): expand后的家族,公开 398B/94B 和 12B/52B 版本──
- [Gu、Dao：Mamba，以选择性状态空间实现线性时间序列建模（arXiv:2312.00752）](https://arxiv.org/abs/2312.00752)Jamba Sorumluluklar Üyesi
- [Dao、Gu：Mamba-2（arXiv:2405.21060）](https://arxiv.org/abs/2405.21060): simplified structured state space's posterior re-
- [Lahoti 等人：Mamba-3（arXiv:2603.15569，ICLR 2026）](https://arxiv.org/abs/2603.15569)Şimdiki durum: MIMO ve 2026 yılının saf SSM ön kenarı
- [Gu 等人：用结构化状态空间高效建模长序列（arXiv:2111.00396）](https://arxiv.org/abs/2111.00396)S4 论文,LLM 中 SSM 谱系的起点──
