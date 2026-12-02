# 文档与图示理解(Yapı ve Şekil Anlaşması)

> 文档不是照片──PDF、科学论文、发票或手写表单单具有布局、表格、图示、脚注、页眉和语义结构,普通图像理解无法捕获这些内容──视觉语言模型(VLM) 之前的技术是流水线:Tesseract 光学字符识别(OCR) + LayoutLMv3 + 表格提取启发式规则──VLM 浪潮直接输出结构化标记的免它:Donut(2022) 、Nougat(2023) 、DocLLM(2023) ⋅2026 yıl boyunca, ön kenarında uygulanmış olan 将页面图像以2576px 原生分辨率输入Claude Opus 4.7,解构标记的随之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之之

**Type:** Build
**Languages:** Python（标准库，布局感知文档解析器骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 5（自然语言处理）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 解释文档 AI'nın üç çağı:OCR 流水线、免 OCR、VLM 原生。
- LayoutLMv3'ün üç çeşit giriş akımını tanımlayın:文本、布局(边界框)、图像块,以及统一掩码──
- Beyefendi, OCR,图像 → 标记) 、Nougat(科学论文 → LaTeX) 、DocLLM(布局感知生成式) 、PaliGemma 2(VLM 原生) 。
- Yeni görev için:                                                                                                                                                                                                                                                             

## 问题(Problem)

 Bu PDF'yi anlamak görünüşten daha zor.

- 文本内容(90% 的信号)
- 布局(页眉、脚注、侧、双格式)
- 表格(行、列、合并单元格)
- Resim ve resim:
- - Ne? - Evet.
- 字体与排版(标题与正文)

OCR sadece metni aktarıyor, kalan bilgiyi kaybediyor.

## 概念(Konsep)

### 时代 1:OCR 流水线,2021 年前(Era 1  OCR boru hattı (pre-2021))

经典技术:

1. PDF → Her sayfa bir 张图像──
2. Teseract (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tesseract) (Tess) (Tess) (Tesseract) (Tessessess) (Tessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessessess
3. 布局分析器识别块 (Bölümleme)
4. 表格 yapı tanımlayıcı cihazı解析表格──
5. 領域規則 + 正则表达式提取字段──

清晰印刷文本に適しています.                                                                                                                                                                                                                                                          

### (TROCR)

TROCR(Li 等人,arXiv:2109.10282) gerçek metin görüntülerine yapılan bir dönüşüm makinesi kodlayıcı- çözücü olarak kullanıldı, Tesseract'in yerine klasik bir devrim sinir ağı ile bağlantı zamanları 序分类(CNN-CTC) yapısı──

### 时代 2:免 OCR,2022-2023年(Era 2  OCR-free (2022-2023))

İlk bölümden bir OCR modeli önerildi: tamamen kontrolden geçmek, doğrudan görüntü görüntülerini yapısal olarak çıkarmaya yönlendirme.

Kim et al., arXiv:
- 编码器-解码器变换器,编码器为Swin-B──
- 表单理解输出 JSON,摘要输出 Markdown,也可输出任何任务专属模式──
- 无OCR、无布局分析、无检测──

Nougat, Blecher, et al., arXiv:
- 专门在科学论文上训练──
- 输出 LaTeX / Markdown
- 处理公式、多布局、图片──
- Her arXiv çözücü kullanılacak bir model.

Bunlar özel modeller, genel modeller değil.

### Lv32022 Lv32022

Bu başka bir yol. LayoutLMv3(Huang 等人,arXiv:2204.08387) OCR'yi koru, ama bu durumu anlamak için:

- Üç çeşit giriş akışı:OCR 文本词元、逐词元二维边界框、图像块──
- Üç farklı modoldaki birleştirme yöntemleri:
- Aşağı游任务:分类、实体提取、表格问答──

LayoutLMv3 OCR'e dayalı dosya anlayışı 峰──擅长表单和发票──需要上游OCR──在标准化文档基准上获得VLM 出现前最佳准确率──

### Dok.L.M. (Yeni Yıl)

DokLLM(Wang 等人,arXiv:2401.00908,cihazı: 2023 12 月 31 日 gönderildi, bu nedenle编号带有 2024 1 月前) LayoutLM'nin oluşturuluşu yakınlaştırılmıştır.

### 时代 3:VLM 原生,2024年起(Era 3  VLM- doğuşcu (2024+))

2024 yılında, VLM  yeterince iyi, tamamen su akışını değiştirebilecek.

- LLaVA-NeXT'in 336 分块任意分辨率 (Bütün)
- Qwen2.5 VL 动态分辨率原生处理 2048+ 像素。
- Claude Opus 4.7 支持 2576px 文档。
- PaliGemma 2(2024 yıl 12 月) özel olarak dosya ve el yazma eğitimi için.

VLM 原生 ve OCR 流水线 arasındaki fark hızla azalmıştır. 2026 yılına kadar, VLM 原生 aşağıdaki yönlerde başarmıştır:

- 场景文字(手写 + 印刷,混合文字系统)
- 带合并单元格的复杂表格──
- 嵌入文中数学公式──
- 带文本标注的图片──

OCR 流水线 hala aşağıdaki yönlerden başarılar elde ediyor:

- Büyük çaplı saf tarama iş yükü, her sayfa gecikmesi çok önemlidir.
- 流水线可靠性 ()  确定性故障与 VLM 幻觉的对比)
- 要求可审计 OCR 输出受监管环境──

### Claude 4.7 / GPT-5 Önbölü

2576 像素原生输入下,前沿 VLM'in dosya anlayışı doğruluk oranı insanlara yaklaşmaktadır.

- DocVQA:Claude 4.7 约95.1,PaliGemma 2 约88.4,Nougat 约77.3,流水线 LayoutLMv3 约83──
- ÇartQA:Claude 4.7 约 92.2,GPT-4V 约 78──
- VisualMRC:Claude 4.7 约 94。

Kapalı kaynak modelinin farkı esas olarak kendi çözünürlüğü ve temel büyük dil modeli (LLM) büyüklüğü¬7B açık modelin geride kaldığı birkaç dakika, ama takip ediliyor¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 数学公式与 LaTeX 输出(Matematika denklemleri ve LaTeX çıkışı)

Ilmî dergiler kesin formüller gerektirir LaTeX 输出。Nougat bunun için eğitim görmüştür.

对于 2026 年的科学论文流水线:先用Nougat 处理 PDF,再用VLM 处理难页──

### 手写(El yazısı)

Bu hala en zor alt görevdir. Çaplama ve el yazısı karışımında, OCR 流水线 maliyeti hâlâ VLM'den iyidir.

### 2026 yıl配方(2026 tarifi)

Yeni AI projeleri için:

- Büyük çaplı çaplı yayın:LayoutLMv3 + 规则,成本效率高──
- 混合文档(科学 + 手写 + 表单):VLM 原生(PaliGemma 2 veya Qwen2.5-VL) 』
- 完整 arXiv 摄取:Nougat 处理数学,VLM 处理图片──
- 监管场景:OCR 流水线 + VLM 验证器交叉核对──

```figure
mm-doc-layout
```

## 动手使用(Yap)

`code/main.py`- ...

- 简化的布局感知分词器:给定(文本、边界框) 对,生成 LayoutLMv3 风格输入。
- Donut 风格任务模式生成器:表单的 JSON 模板──
- OCR 流水线、Donut、Nougat 和 VLM orijinalinin her sayfasındaki 流水线、Donut、Nougat 和 VLM orijinalinin bütçesi。

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-document-ai-stack-picker.md`                                                                                                                                                                                                                                                                                                            

## 练习(Eğitimler)

1. 项目每天处理10M 张发票── hangi teknik 能在不损失准确率的情况下最小化每页成本?

2. LayoutLMv3 neden tek bir soru sorusunda saf CLIP VLM'den daha iyi, ama sahne yazısında daha zayıf?

3. Nougat 生成 LaTeX── bir VLM 原生输出提出在 LaTeX保真度上优于Nougat'ın test案例,以及一个Nougat 胜出的案例──

4. 阅读 PaliGemma 2 论文(Google,2024) ―― PaliGemma 1 ile karşılaştırıldığında, hangi önemli eğitim verileri arttı, dosya doğruluğu oranını arttırdı?

5. 设计满足监管要求的混合方案:OCR 流水线为主,VLM 为辅交叉核对.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OCR 流水线（OCR pipeline） | “Tesseract 风格” | 分阶段技术栈：检测 -> OCR -> 布局 -> 规则；确定性强，但脆弱 |
| 免 OCR（OCR-free） | “Donut 风格” | 跳过显式 OCR、直接从图像到输出的单个变换器模型 |
| 布局感知（Layout-aware） | “LayoutLM” | 输入包含逐词元边界框坐标；跨模态统一掩码 |
| VLM 原生（VLM-native） | “前沿 VLM” | 直接将高分辨率页面图像输入 Claude/GPT/Qwen VLM；无流水线 |
| DocVQA | “文档基准” | 文档视觉问答标准；被引用最多的分数 |
| 标记输出（Markup output） | “LaTeX / MD” | 用结构化输出格式替代自由文本，使下游自动化成为可能 |

## 延伸阅读(Daha Fazla Okumak)

- [Li 等人：TrOCR（arXiv:2109.10282）](https://arxiv.org/abs/2109.10282)
- [Blecher 等人：Nougat（arXiv:2308.13418）](https://arxiv.org/abs/2308.13418)
- [Huang 等人：LayoutLMv3（arXiv:2204.08387）](https://arxiv.org/abs/2204.08387)
- [Kim 等人：Donut（arXiv:2111.15664）](https://arxiv.org/abs/2111.15664)
- [Wang 等人：DocLLM（arXiv:2401.00908）](https://arxiv.org/abs/2401.00908)
