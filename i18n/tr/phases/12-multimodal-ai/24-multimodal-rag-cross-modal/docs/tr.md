# 多模态检索增强生成与跨模态检索(Multimodal RAG ve Cross-Modal Retrieval)

> 视觉原生文档检索增强生成(RAG) sadece bir bölümdür. 生产多模态 RAG 更广,跨文本、图像、音频和视频检索,支持旅行规划(帮我找到一个安静的有自然光的纯素早餐店) 医疗分诊( Bu fotoğraf ve bu notlar hangi türlü yaralara karşı  电商(找到与这张自拍的穿搭相似且有我的尺寸的服) 和现场服务  结合这段动机声音诊断和零件照片) 等工作流──2025 yılının üç makale özetleri, Abotorabi 等人 、 Mei 等人 ٬ Zhao 等人 tarafından kaleşip, sistematik olarak düzenlenen sorunlar: 跨模索检查 检查 融合 产生 关关键 模拟设计 评估 综合流 阅读并购 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读 阅读

**Type:** Build
**Languages:** Python（标准库，带融合的跨模态检索器 + 有据生成器）, TypeScript
**Prerequisites:** 阶段 12 · 23（ColPali），阶段 11（RAG 基础）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 设计跨模态检索:文本 → 图像、图像 → 文本、音频 → 视频等──
- Bireysel olarak, bu konudaki en önemli konularda, bir araya gelmek ve bir araya gelmek için çok fazla bilgi edinmek gerekir.
- 解释生成依据关联:当来源混合多种模态时,引用来源是什么样──
- 列出 2025年三篇 klasik多模态 RAG 综述及其子问题分类──

## 问题(Problem)

单模态 RAG 已是成熟模式:嵌入查询、嵌入分块、检索、填入大语言模型(LLM) ――多模态 RAG 需要:

1. Çok sayıda kontrol başlığı vardır. Her model, uyumlu bir alanın içine yerleştirilmelidir.
2. 融合不同模态的检索结果──
3. 跨模态引用来源的生成依据关联──
4. 覆盖跨模态信号的评估指标──

2025 yılındaki genel kayıtlar aynı sınıflandırma ile sonuçlandı.

## 概念(Konsep)

### 跨模态检索(Kross-modal geri alım)

给定模态 A 的查询,检索模态 B 的文档──有三种模式:

1. 共享嵌入空间──CLIP 和 CLAP 在共享空间产生文本 + 图像 / 文本 + 音频嵌入──跨模态余弦相似度可直接使用──仅限 CLIP 训过的配对──

2. 逐模态编码器 + 转换──文本编码器 + 图像编码器 + 在空间之间映射的小型转换模块──包括 Gupta 等人的 Sen2Sen 和其他 2024年设计──灵活,但增加复杂性──

3. 将视觉语言模型(VLM) olarak kodlayıcı. VLM 隐藏状态作为检索表示.

选择:文本 + 图像用 CLIP / SigLIP 2;文本 + 音频用 CLAP;追求前沿跨模态质量时用 VLM 隐藏状态──

### 融合策略(Fusion stratejileri)

检索到了 10 个结果:5 张图像、3 段文本、2 个音频片段──如何合并?

Bu nedenle, bu yöntemlerin birbiriyle bağlantılı olarak, bir diğer yöntemin de kullanılması gerekir.

基于注意力融合──拼接所有检索项,让小型注意力网络赋权──需要训练──

MoE 融合──门控网络路由到模态专属专家── farklı sorgu türlerini farklı yollarla kullanmak; görüntü sorunları görüntüye daha yüksek ağırlıklılık sağlamak──

Üretim standart uygulaması:分数融合,略偏向查询的主导模态──A/B testiniz alanınızda belirgin bir fayda olduğunu gösterirse, MoE'ye yeniden yükseltin──

### 生成依据关联(Yeni nesil yerleşimi)

LLM 引用支每主张的检索项──对多模态:

- 文本来源: standart引用 `[1]`- Evet.
- 图像来源:`[img 3]`...ve kısa bir açıklama...
- 音频:`[audio 2 at 0:34]`- Evet.

Bu nedenle, bu programın en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri, bu programın en önemli yönleri, bu programın en önemli yönleri ve en önemli yönleri ile yapılmıştır.

### 2025年综述 (Yüzün 2025 anketleri)

Abootorabi 等人(arXiv:2502.08826,以任意模态提问(Ask in Any Modality) ):多模态 RAG 分类──覆盖检索、融合、生成──覆盖面最广──

Mei 等人(arXiv:2504.08748,多模态 RAG 综述(A Survey of Multimodal RAG) ):侧重子任务基准和故障模式──对评估设计有用──

Zhao 等人(arXiv:2503.18016):面向视觉的综述──对 ColPali 系列工作介绍较强──

阅读三者可了解 2025 yılın ilkbaharında en iyi teknik seviyede olanların çoğu sorun hâlâ çözülmedi.

### MuRAG:奠基论文 (MüRAG, temel kağıt)

MuRAG(Chen 等人,2022) ilk çok modelli RAG¬ı.

### 生产旅行规划器示例 (Bir üretim seyahat planlaması örneği)

Sorgu: Help me find a quiet  has natural light of pure素早餐店──

流水线:

1. 分解查询──安静 → 音频/评论关键词;纯素早餐 → 菜单项;自然光 → 图像特征──
2. 逐模态检索:
   - Bu yüzden, bu konuda bir şey yapmamalıyız.
   - Fotoğrafları otel fotoğraflarında çekilmek için:
   - Çevre sesli filmlerde sesli arama yapın: 低分贝,无音乐──
3. 融合分数── her restoranın bir bütün vardır──
4. Önceki İçerikler → 带全部证据的 VLM 生成器 → 带引用的答案──

Bu çok fazla metin RAG'dir. Her model sadece metin topluluğunun atık sinyallerine dayanarak tamamlanmıştır.

### 智能体式多模态 RAG(Agent multimodal RAG)

Do jump: Eğer ilk arama cevapları yüksek güvenle geri dönmezse, LLM yeniden arama yapmayı ve tekrar arama yapmayı başaracak.

- 检索初始前 10 个结果 → LLM 提出太了,选 <40 dB → 再次检索──
- 检索图像 → LLM 发现一张含菜单 → 检索菜单文本 → 回答──

Karmaşıklığı arttırır, ancak tek bir soruyu ele alabilir.

### 评估(Beyalanma)

跨模态评估仍未成熟──常见代理指标:

- Her türlü biçimden hatırlatma
- 融合后前 k 个结果的准确率──
- İnsanlık değerlendirmesinin sonu sonu sonu tamamıyla.
- 任务专属指标(完成的预订、发生的购买)

没有标准基准覆盖所有模态──多数论文在领域专属任务上评估──

```figure
contrastive-matrix
```

## 动手使用(Yap)

`code/main.py`- ...

- Üç模拟检索器 (文本、图像、音频),
- Kullanılabilir yapılandırılabilir güçleme biçimi
- 输出带引用最终答案的生成器──
- 置信度较低时改写查询的简单智能体循环──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-multimodal-rag-designer.md`❖ Çok yönlü sorgu süreci ürün özellikleri, tasarım sorgu cihazları, birleşim, üreticiler ve değerlendirmeler

## 练习(Eğitimler)

1. 提出医疗分诊多模态 RAG:查询 = 伤处照片 + 文本症状── hangi modeller hangi bilgi kütüphanelerinden kontrol edilir?

2. Bölümsel birleşim basit bir güçlendirme ve oluşum.

3. 阅读 Aboutorabi 等人的分类(第 3 节) ・・・三种经典子问题是什么?

4. Çeviri: R.A.G. 设计评估规格.

5. 智能体式多跳 RAG'ın her dönüşü gecikme bedeli taşır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 跨模态检索（Cross-modal retrieval） | “用一种模态查询，检索另一种” | 文本查询检索图像；图像查询检索文本；需要共享空间或转换器 |
| 分数融合（Score fusion） | “合并分数” | 对逐模态检索分数加权求和；最简单的融合 |
| MoE 融合（MoE fusion） | “按模态路由的专家” | 门控网络为每个查询选择信任哪种模态的分数 |
| 有据生成（Grounded generation） | “引用来源” | 答案中的每个主张都标注来源索引 |
| MuRAG | “首个多模态 RAG” | 奠定多模态 RAG 模式的 2022 年论文 |
| 智能体式多跳（Agentic multi-hop） | “改写并重试” | 首轮置信度较低时，LLM 重新查询检索器 |

## 延伸阅读(Daha Fazla Okumak)

- [Abootorabi 等人：以任意模态提问（Ask in Any Modality，arXiv:2502.08826）](https://arxiv.org/abs/2502.08826)
- [Mei 等人：多模态 RAG 综述（A Survey of Multimodal RAG，arXiv:2504.08748）](https://arxiv.org/abs/2504.08748)
- [Zhao 等人：视觉 RAG 综述（Vision RAG Survey，arXiv:2503.18016）](https://arxiv.org/abs/2503.18016)
- [Chen 等人：MuRAG（arXiv:2210.02928）](https://arxiv.org/abs/2210.02928)
- [Liu 等人：REACT（arXiv:2301.10382）](https://arxiv.org/abs/2301.10382)
