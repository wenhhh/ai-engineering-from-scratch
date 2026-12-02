# 内容审核系统(Moderation Systems)  OpenAI、Perspective、Llama Guard

> Ürün içeriği denetleme sistemi 1216 课定义的安全政策付付诸实施──OpenAI Moderation API 的`omni-moderation-latest`(2024) GPT-4o'ya dayalı, bir kez kullanıldığında metin ve resim için %42 oranında artış; öte dil testinde %42 oranında artış; yanıt yapı geri dönmek 13 个类别布尔值:camsızlık, kımıldama, kımıldama, tehdit edici kımıldama, nefret, nefret, tehdit, tehdit, tehdit edici nefret, yasadışı kımıldama, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet ve şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet ve şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet, şiddet,

**Type:** Build
**Languages:** Python, TypeScript (stdlib, three-layer moderation harness)
**Prerequisites:** 阶段 18 · 16（Llama Guard / Garak / PyRIT）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Açıklama OpenAI Moderation API'nin sınıflandırma sistemi, Llama Guard 3'ün MLCommons  sınıflandırma gruplarından ne farklıdır.
- Açıklama Üç katlı denetim modeli, yani giriş, çıkış ve kendi kendini tanımlayan denetim, ve ayrı ayrı bir başarısızlık modeli belirtmektedir.
- Açıklama Perspektif API'nin LLM 时代 öncesindeki temel konum ve neden hâlâ kullanıldığını araştırmak
- 陈述 Azure'ın kullanım süresi

## 问题(Problem)

Bölüm 1216  Ders Özetleme ve Savunma Araçları  Bölüm 29  Ders Tartışması Bakanlıkları'ndaki denetim sistemleri, kullanıcı temas ürünleri arayüzünde savunma uyguladılar  Üç katlı model 2026 yılının öntanımlı konumu  Üç katlı model

## 核心概念(Köncept)

### OpenAI Moderation API

`omni-moderation-latest`(2024) GPT-4o'ya dayalı, bir kez kullanılabilir metin ve resim sınıfları, çoğu geliştiricilere ücretsiz olarak

类别如下,响应结构中共13个布尔值:
- taciz(骚扰)、 taciz/ tehdit( tehdit性骚扰)
- nefret( nefret) 、 nefret/ tehdit  tehdit  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret  nefret    nefret                                                                                                                                                                                                                                                          
- Kendine zarar vermek(kendine zarar vermek) kendine zarar vermek/bize zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm) kendine zarar vermek (self-harm)  öz-harm (self-harm)  öz-harm (self-harm)  öz-harm (self-harm) 
- cinsel (sexual content) 、sexual/minors (sexual content of unadult persons)
- şiddet(暴力)、şiddet/grafik(血暴力)
- Yasa dışı (i) ̳Yasa dışı/şiddetli ̳暴力违法'

Çok modolu destek uygundur `violence`- Evet.`self-harm`和 `sexual`, ama uygulanmaz `sexual/minors`;其余类别仅支持文本──

Öğretimi kolaylaştırmak için,`code/main.py`中的代码框架将 `/threatening`- Evet.`/intent`- Evet.`/instructions`和 `/graphic`子类合并至各自顶层父类――生产代码应使用完整的13类响应结构――

Çok dilli test kitlesinde, önceki nesil denetim noktası oranı %42 arttı. Sistem, uygulama tarafından ayarlanmıştır.

### Llama Gardiyan 3/4

Bölüm 16 课已介绍──它覆盖了14 个 MLCommons 危害类,组织方式不同于OpenAI 响应结构中的13 个布尔值──v3 支持 8 种语言──Llama Guard 4 于 2025 年 4 月推出,具有 12B 参数,原生支持多模态──

OpenAI ve Llama Guard sınıfı sistemi hem üst üste hem de farklılıklara sahiptir. OpenAI  geniş çaplı illicit ( yasa dışı)  sınıfı; Llama Guard                                                                                                                                                                                                                                         

### Perspektif API (Google Jigsaw)

Bu, LLM'nin 2020 yılından önce ortaya çıkan zararlı içerik değerlendirme sistemidir. Kategoriler arasında TOXICITY (Zararlılık) ✓ SEVERE_TOXICITY (Çok zararlılık) ✓ INSULT (KÜÇÜK) ✓ PROFANITY (KÜPKÜLÜK) ✓ HATAŞ) ✓ IDENTITY (İŞFAT) ✓ İŞFAT) ✓ TÜXICITY (TÜXİK) ✓ Tek boyutlu bir konular olarak kullanılır ve küçük boyutlu değişiklikler sağlar.

API'nin 稳定、文档充分,且积累了多年校准数据, it is widely used as content audit research basis线──Llama Guard veya OpenAI Moderation genellikle daha uygun durumlarda kullanılır.

### Üç katlı model)

1. **输入审核（Input Moderation）。**生成前对用户提示词分类;被标记则拒绝──延迟为一次分类器调用──
2. **输出审核（Output Moderation）。**交付前对模型输出分类;被标记则替换为拒响应──延迟为生成后一次分类器调用──
3. **自定义审核（Custom Moderation）。** yürütme alanındaki belirli kurallar, örneğin, düzenli ifade  listeler ve iş politikası, giriş veya çıkış terminalinde kullanılabilir.

Bu üç katman tasarımda sırayla uygulanır: giriş denetimi üretimden önce tamamlanmalıdır, çıkış denetimi üretimden sonra çalışmalıdır. Aynı katman içinde gerçekleşir: aynı metinde ve aynı metinde birden fazla sınıflandırma çalıştırılır, örneğin OpenAI Moderation、Llama Guard 和 Perspective, sınıflandırma cihazının gecikmesini gizleyebilir. Seçimsel optimizasyon olarak, giriş denetimi tamamlanmasını beklerken gösterilmelidir.

### 失效模式(Başarısız Modlar)

- **仅输入审核（Input Only）。**无法捕捉输出幻觉;第 1214 课的编码攻击将绕过输入分类器──
- **仅输出审核（Output Only）。**允许任何输入到达模型,增加成本,并使攻击者能够接触内部推理──
- **仅自定义审核（Custom Only）。**无法跨类别保持鲁棒,正则表达式也很脆弱──

默认采用分层审核,多重措施互补的.

### Azure 弃用(Azure Deprecation)

Azure İçerik Moderator 2024 yılının 2 ayında kullanılmaya başlandı,2027 yılının 2 ayında reddedildi, LLM'ye dayalı Azure AI İçerik Güvenliği ile Azure OpenAI'nin ıntıldığı Azure AI İçerik Güvenliği 替代.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 16  Ders Red Team dil ortamında inceleme araçları, Bölüm 29  Ders dağıtılmış inceleme sistemi, Bölüm 30  Ders mevcut iki kullanım kabiliyetlilik kanıtı sonucu.

```figure
an-moderation-layers
```

## 动手使用(Yap)

`code/main.py`Üç katlı bir denetim çerçevesini oluşturdu: giriş denetim cihazı anahtar kelimeler ve sınıfı sayılarını kullanır, çıkış denetim cihazı aynı sınıfı çıkarmaya uygulanacak, kendi kendini tanımlayan denetim cihazı kullanım alanı kuralları.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-moderation-stack.md` Depolama için, inceleme araçlarını önerir: giriş ne biçim bir sınıflandırma cihazı ile  çıkış hangi sınıflandırma cihazı ile  hangi kendi kendini tanımlama kurallarını kabul eder ve kenarlık durumları kim tarafından değerlendirilir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖                                                                                                                                                                                                                                                                                                                                            

2. Çerçeve, bir sınıf için Perspektif API'si gibi zararlı içerik değerlendirmelerini arttırmak ve sınıf değerlerini birbiriyle karşılaştırmak için.

3. 阅读 OpenAI Moderation API 文档及 Llama Guard 3 类别列表──将每个 OpenAI 类别映射到最接近的Llama Guard 类别,并指出三个无法清晰映射的类别──

4. GitHub Kopilot gibi kod asistanı dağıtımına yönelik, tasarım denetim aracı ── en çok ilişkili ve en çok ilişkili olmayan sınıfları belirtti ve kendi kendini tanımlama kurallarını önerdi.

5. Azure İçerik Moderator 2027 yılının 2 ayında geri dönmüş olacak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OpenAI Moderation | “omni-moderation-latest” | 基于 GPT-4o 的 13 类文本分类器，部分支持多模态 |
| Perspective API | “Google Jigsaw 有害内容评分” | LLM 时代之前的有害内容评分基线 |
| Llama Guard | “MLCommons 14 类” | Meta 危害分类器；v3 为 8B 文本模型，支持 8 种语言；v4 为 12B 多模态模型 |
| 输入审核（Input Moderation） | “生成前过滤器” | 在调用模型前对用户提示词分类 |
| 输出审核（Output Moderation） | “生成后过滤器” | 在交付前对模型输出分类 |
| 自定义审核（Custom Moderation） | “领域规则” | 部署特定规则，包括正则表达式、允许列表和政策 |
| 分层审核（Layered Moderation） | “全部三层” | 标准生产部署模式 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI Moderation API 文档](https://platform.openai.com/docs/api-reference/moderations) Omni-moderasyon 端点
- [Meta PurpleLlama + Llama Guard](https://github.com/meta-llama/PurpleLlama) Llama Gardiyanı  deposu
- [Google Jigsaw Perspective API](https://perspectiveapi.com/) 有害内容评分
- [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/) Azure 替代产品
