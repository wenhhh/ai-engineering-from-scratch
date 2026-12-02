# ColPali ile görsel-doğru belge araması

> 传统检索增强生成(RAG) PDF'leri 解析为文本、切断块、嵌入这些块并存储向量──每一步都会丢失信号:OCR 丢失图表数据,分块打断表格行,文本嵌入忽略图片──ColPali(Faysse 等,2024年7月) daha basit bir soru ortaya koydu: neden de文本提取?

**Type:** Build
**Languages:** Python（标准库，多向量索引器 + MaxSim 评分器）, TypeScript
**Prerequisites:** 阶段 11（LLM 工程：RAG 基础），阶段 12 · 05（LLaVA）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 解释双编码器检索(每个文档一个向量) 和后期交互检索(每个文档多个向量) 的区别──
- ColBERT'in en büyük benzerliği, MaxSim'in işlemini ve ColPali'nin onu metin kelimelerinden resim bloklarına nasıl yaydığını açıklayın.
- 构建微型类 ColPali 索引器:页面 → 图像块嵌入 → 对查询词嵌入执行 MaxSim → 前 k 个页面──
- Bu nedenle, bir diğer finansal rapor kullanımı için ColPali + Qwen2.5VL 生成器と文本 RAG + GPT-4を比較してください.

## 问题(Problem)

PDF'de kullanılan metin RAG'nin arşivlerin büyük kısmını terk edeceği bildirilir. Mali raporlarda Q3'te gelir artışı genellikle tabloda görülür.

文本 RAG 流水线:

1. PDF → OCR / pdf yoluyla  get文本。
2. 文本 → 300-500 词元分块。
3. 分块 → 双编码器嵌入(一个向量) 』
4. User query → 嵌入 → 余弦相似度 → 前 k 个分块──
5. 分块 + 查询 → 大语言模型(LLM)。

5 Kayıp Adım: Çizgi ele alınmamış, tablo parça parça ayrılmış, tablo düzeltilmiş, resim işaretleri kaybolmuş.

ColPali'nin çözümü: OCR'den geçerek, doğrudan sayfa görüntüsüne yerleştirilmiştir. ColBERT'in biçimindeki son dönemli iletişim aramalarını kullanın, böylece model soru sorurken küçük boyutlu görüntü bloklarına odaklanabilsin.

## 概念(Konsep)

### ColBERT(2020)

ColBERT(Khattab 和 Zaharia,arXiv:2004.12832) bir metin inceleme yöntemi.

- 查询词元获得各自嵌入($N_q$个向量) ⋅
- 文档词元获得嵌入($N_d$个向量,通常缓存)
- 分数 = her sorgu kelimesi için, dosya kelimesi ile en büyük öyru benzerliği, tekrar sorgu ve:$\sum_i \max_j \cos(q_i, d_j)$- Evet.

İşte MaxSim 运算── her soru kelime  seçim  kendi en uygun dosya kelime  son 分数  bunlar 

优点:召回率高,处理词项级语义──缺点:每个文档有 $N_d$- Değerli depolama.

### ColPali(ColPali)

ColPali(Faysse  et al., arXiv:2407.01449) ColBERT 模式应用于图像──

- Her sayfa PaliGemma tarafından düzenlenir.$N_p$个向量──
- Her kullanıcı sorusu (文本) 编码为查询词元嵌入:$N_q$个向量──
- 分数 = $\sum_i \max_j \cos(q_i, p_j)$, yani sorgu metni kelimeleri ve sayfa resimleri blokları için MaxSim kullanmak.
- 根据总分检索前 k 个页面──

文档摄取时: PaliGemma kullanılarak 嵌入每页,存储所有图像块嵌入──查询时:嵌入查询词元,对全部已存储页面嵌入计算MaxSim,返回前 k 个页面──

优点:在视觉丰富的文档上,端到端表现比文本RAG高 20-40%──每个图像块量捕获局部布局和内容──

缺点: 每页 $N_p$个图像块 × 4 字节浮点数 × $D$维向量,储量增长很快──可用乘积量化

### ColQwen2 ve ColSmol ((ColQwen2 ve ColSmol)

ColQwen2(illuin-tech,2024-2025) PaliGemma 换成Qwen2-VL──基础编码器更好,检索也更好──

ColSmol, yerel / 边缘 sahnesinin küçük boyutlu değişkenleri için kullanılır.

### VisRAG(VisRAG)

VisRAG(Yu 等人,arXiv:2410.10594) başka bir değişikliktir: görüntülörün MaxSim'i yerine getirmek yerine önce VLM'le her sayfayı tek bir vektor olarak oluşturur, sonra iki kodlayıcı kontrolü gerçekleştirir.

质量与成本的权衡:质量优先选择 ColPali,规模优先选择 VisRAG──

### M3DocRAG(M3DocRAG)

M3DocRAG(Cho 等人,arXiv:2411.04952) will多模态检索扩展到多页、多文档推理──跨文档检索页面,为VLM 组织多页上下文──

### ViDoRe:基准(ViDoRe  referans değer)

Bu ColPali'nin配套基准,即视觉文档检索评估 (Visual Document Retrieval Evaluation) ⋅ görevleri finansal rapor, bilim makalesi, idari belge, tıbbi kayıt ve el kitabı içerir.

ColPali-v1 , ViDoRe'de %80'lik %5'lik %50'lik %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %50'lik %60'lık %60'lık %50'lik %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %60'lık %80'lık %60'lık %80'lık %80'lık %60'lık %80'lık %60'lık %80'lık %80'lık %80'lık %80'lık %80'lık %60'lık %80'lık %80'lık %80'lık %80'lık %80'lık %80'lık %80'lık %80'lık %80'lık %80'lık %80'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2'lık %2

### 端到端 RAG 流水线 ((Büyük-büyük RAG boru hattı)

视觉原生 RAG'ın akışı:

1. 摄取:PDF → 页面图像 → PaliGemma 编码 → 存储全部图像块嵌入──
2. 查询:用户文本 → 查询词元嵌入 → 对所有已索引页面执行 MaxSim → 前 k 个页面──
3. 生成:前 k 个页面图像 + 查询 → VLM(Qwen2.5-VL 或 Claude)→ 答案。

OCR yok. Resim, tablo, yazı ve çizim cevap üretime katılmıştır.

### 存储计算(Doruyucu matematik)

50 sayfalık mali rapor, her sayfa 729 个图像块, 128 维 için yerleştirilmiştir:

- ColPali:50 * 729 * 128 * 4 byte = yaklaşık 18 MB 原始存储,8x PQ 后约 2.3 MB。
- 文本 RAG:50 parça * 768-dim * 4 byte = yaklaşık 150 kB。

ColPali'nin her dosyanın orijinal depolama alanı yaklaşık 120x'dir. Büyük boyutlu bir sahne altında, 8x OPQ / PQ'sı yaklaşık 15x'e düşecek, genellikle kabul edilebilir.

### 文本 RAG 何時仍然胜出(Teks-RAG hala kazanırken)

- 没有布局信号的纯文本文档(维基文章、聊天日志) ⋅文本 RAG 更简单,存储更便宜──
- Depolama maliyeti, en büyük milyonlarca sayfa arşivini oluşturuyor.
- 严格监管要求检索时同时提供可提取的OCR 文本──

2026 yılındaki diğer tüm olaylar için, finansal raporlar, bilim makaleleri, hukuk sözleşmeleri, tıbbi kayıtlar, kullanıcı deneyimi belgeleri, görsel yaşam RAG 胜出──

```figure
mm-maxsim
```

## 动手使用(Yap)

`code/main.py`- ...

- 简化图像块编码器:将页面(特征向量组成的小网格) 映射为图像块嵌入数组──
- MaxSim 评分器:计算查询词元嵌入集合与页面图像块集合之间 ColBERT 风格分数──
- 索引 5 个简化页面,运行 3 个查询,返回带分数的前 k 个结果──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-vision-rag-designer.md`△给定文档 RAG 项目,选择 ColPali / ColQwen2 / VisRAG / 文本 RAG,并估算储存──

## 练习(Eğitimler)

1. 200 sayfa yıllık gazetesi, her sayfa 729 个图像块,128 维嵌入,4 字节浮点数──计算原始存储和PQ 压缩(8x)后的存储──

2. MaxSim $\sum_i \max_j \cos(q_i, p_j)$Bu aramak ve yakalamak basit ortalama benzerlik nedir yakalamak değil?

3. ColPali, sayfa indeksini bir resim blokları topluluğu olarak kullanır. Eğer bir kelime sınıfı indeksini değiştirirsek, ne değişir?

4. 1M ページ语料设计端到端流水线, her sorunun gecikmesi bütçesi 500ms.

5. 阅读 M3DocRAG(arXiv:2411.04952)  description of multi-page attention mode, as well as it with single page ColPali 检索 检索有何不同──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后期交互（Late interaction） | “ColBERT 风格” | 使用逐词元或逐图像块嵌入 + MaxSim 检索，而非单个文档向量 |
| 最大相似度（MaxSim） | “对图像块取最大值” | 为每个查询词元选择相似度最高的文档词元，再沿查询求和 |
| 双编码器（Bi-encoder） | “单向量” | 每个文档一个向量；更快，但丢失细粒度信息 |
| 多向量（Multi-vector） | “每文档多个向量” | 每个文档 / 页面存储 $N_p$ 个向量；存储成本增加，但召回率提高 |
| 图像块嵌入（Patch embedding） | “页面特征” | VLM 编码器为每个图像块产生一个向量，按页面缓存 |
| ViDoRe | “视觉文档基准” | ColPali 的视觉文档检索基准套件 |
| PQ 量化（PQ quantization） | “乘积量化” | 保持向量相似度、同时将存储缩小约 8x 的压缩 |

## 延伸阅读(Daha Fazla Okumak)

- [Faysse 等人：ColPali（arXiv:2407.01449）](https://arxiv.org/abs/2407.01449)
- [Khattab 与 Zaharia：ColBERT（arXiv:2004.12832）](https://arxiv.org/abs/2004.12832)
- [Yu 等人：VisRAG（arXiv:2410.10594）](https://arxiv.org/abs/2410.10594)
- [Cho 等人：M3DocRAG（arXiv:2411.04952）](https://arxiv.org/abs/2411.04952)
- [illuin-tech/colpali 的 GitHub 仓库](https://github.com/illuin-tech/colpali)
