# OpenAI 准备度框架与 DeepMind 前沿安全框架(OpenAI Hazırlık Çerçeve ve DeepMind Sınır Güvenlik Çerçeve)

> OpenAI  hazırlık çerçevesinden (v2(4 月) 2025 yıl) giriş araştırma kategorileri: uzun süreli özerklik, Tibetblük, özerklik kopyalama ve uyarlama, hasarlı koruma; takip kategorileri ile farklıdır. takip kategorileri: takip kategorileri: başlatma yeteneği raporu: İnsan programı + AI  yarışması gibi geliştirme araçları, tam maliyetli otomatik uygulama  Su kaynakları  FPK  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları; v3  kontrol araçları;  kontrol araçları;  kontrol araçlar;                                                                                                                                                               

**Type:** Learn
**Languages:** Python（标准库，三框架决策表差异比较工具）, TypeScript
**Prerequisites:** 阶段 15 · 19（Anthropic 负责任扩展政策，Anthropic RSP）
**Time:** 约 45 分钟

## 问题(Problem)

Bölüm 19 ını ayrıntılı olarak okudum Anthropic'in genişleme politikası. Bu ders, kapsamlı bir anlayış oluşturmak için OpenAI ve DeepMind'in politikasını okumayı sürdürdü. Bu üç sınıflı belge bir soruya cevap veriyor: Ön kenar laboratuvarlar ne zaman bir süreli olarak bir model geliştirmeyi veya bir model için giriş koşullarını ayarlamayı durdurmalı.

共同点是:三者都将长程自主性视为值得跟踪的能力类别;都承认欺骗行为;;对齐伪装、藏拙) 是独立风险类别;有内部评审机构;;不同点是:OpenAI将类别分为跟踪(强制缓解) 和研究((不自动触发措施);DeepMind,自主性yi iki alan içine sokar, ayrı ayrı olarak adlandırılmayacak.

Bunları birlikte okumak, sadece yararlı bir uygulama. Aynı yetenek, Antropik'te zorlu hafifleme gerektirir, OpenAI'de izleme ama etkileme tedbirleri gerektirir.

## 概念(Konsep)

### OpenAI 准备度框架 v2(OpenAI Hazırlık Çerçeve v2,2025 年 4 月)

结构:

- **跟踪类别（Tracked Categories）**Bu nedenle, bu durumun önlenmesi için gerekli önlemler alınmıştır.
- **研究类别（Research Categories）**:实验室正在跟踪、但尚未承诺具体缓解措施的模型能力──包括长程自主性 (Düzenli özerklik) 藏拙 (bozukluk) ‧自主复制与适应 (öntemsel çoğaltma ve uyarlama) ‧破坏防护措施 (safeards) ‧Kesinleştirme) ‧Kesinleştirme önlemleri (safeards) ‧

V2'nin anahtar açıklaması: Araştırma sınıfı otomatik olarak hafifleme önlemleri başlatmaz. Politikası potansiyel  hafifleme önlemleri kullanır.

### DeepMind 前沿安全框架 v3(DeepMind Frontier Safety Framework v3,2025 yıl 9 月;2026 yıl 4 月 17 日加入跟踪能力等级)

结构:

- **关键能力等级（Critical Capability Levels，CCL）**:分为三组的能力值: kötüye kullanma, bilgisayar güvenliği, zararlı manipülasyon, makine öğrenme ve geliştirme, ayrıca araştırma ve geliştirme, bağımsızlık bağımsız bir alan değil, makine öğrenme ve geliştirme ve güvenlik içindedir.
- **跟踪能力等级（Tracked Capability Levels）**:2026 yıl 4 月新增的更细划分──具体例:机器学习研发自主性 1 级 = 以相比人类 + AI 工具竞争力成本,完全自动化 AI 研发流线──
- **欺骗性对齐监控（Deceptive alignment monitoring）**: Yüklü düşünceler kullanımı konusunda otomatik izleme yapılması konusunda açık bir sözleşme

Bu yöntemin desteklenmesinin sonucu ise: alan özerkliği, sadece yetenek değil risk; tersine, özerkliği, bir çerçeve olarak tanımlanmalıdır.

### Üçünün ortak noktası)

- 内部安全顾问组(分别称为人类SAG、OpenAI SAG、DeepMind 内部委员会) ・・・在高能力模型部署前进行评审──
- Açıkçası, aldatıcılık bir risk olarak görülecek.
- 按声明频率持续维护的产出(Antropic:前沿安全路线图、风险报告;OpenAI:能力报告与防护措施报告;DeepMind:FSF 更新周期) ✿
- DeepMind 明确表示:                                                                                                                                                                                                                                                          

### Üç kişinin分歧ları nerede farklılık gösterir)

- **Anthropic**: v3.0 içinde kaldırılmasını durdurma sözleşmesi;AI R&D-4  değer is明确命名的下一道关卡──
- **OpenAI**:区分跟踪类别与研究类别;研究类别(长程自主性 dahil) otomatik olarak触发关卡 değildir.
- **DeepMind**: Özgürlük diğer alanlara da dahil edilecek; 2026 yılının 4 ayından takip kabiliyet derecesi daha fazla ayrıntılar:

### 藏拙:让三种框架都更复杂的能力(Kemçileşme: üçü de karmaşıklaştıran belirli bir yetenek)

藏拙(Sandbagging,即模型在评估中策略地隐真实能力,故意表现不佳) OpenAI'nin araştırma sınıfına aittir.

Eğer bir model değerlendirme sırasında yanlış kalırsa, tüm çerçeveler, kendi kapasitesinin değerinin gerçek seviyesini küçümseyecektir. Sadece ölçüm geçerlidir, çerçeve geçerlidir.

### Politik okuyucu becerisi

- 定位: 定位: 定位: 定位: 你关心的每项能力,都应能在政策中找到.
- Kategoriler: Takip sınıfına aittir mi, yoksa araştırma sınıfına mı?OpenAI 明确使用这些名称;Anthropic 和 DeepMind have their respective对应分类──
- 更新频率: Politikası açıklamaların zaman çizelgesine göre mi güncelleniyor, yoksa sadece belirli bir olayın ardından mı?
- 独立性: dış değerlendirmeler zorunlu bir talep mi yoksa seçilebilir bir program mı?Antropik Apollo ile ABD AI Güvenlik Enstitüsü işbirliği;OpenAI ile METR işbirliği;DeepMind esas olarak iç SAG'lara bağlıdır.

```figure
a5-tracked-vs-research
```

## 动手使用(Yap)

`code/main.py`Küçük bir karar verme çizelgesi farkı karşılaştırma aracı oluşturmak için bir yetenek belirleyerek, bu yetenek sınıfı için üç politika oluşturur ve hangi hafifleme önlemleri başlatır.

## 交付成果(Gemiş Yap)

`outputs/skill-cross-policy-diff.md`Üç farklı çerçeveye göre, belirli yetenekler oluşturmak için politika karşılaştırması.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ En az iki seçeneği seçin.

2. 完整阅读 OpenAI 准备度框架 v2──out find out each research class── for each class, use a phrase to explain why it belongs to research class rather than follow class──

3. DeepMind FSF v3, ayrıca 2026 yılının Nisan ayında takip kabiliyet derecesi yenilemesi.

4. Bu nedenle, bu çalışmaların birincil olarak, bu çalışmaların birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak,

5. 针对一个具体能力 (自行选择) 比较三份政策――指出你认为哪些政策的分类最严格的,哪些最宽松的,并使用源文支持判断――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 准备度框架（Preparedness Framework） | “OpenAI 的扩展政策” | PF v2（2025 年 4 月）；区分跟踪类别与研究类别 |
| 跟踪类别（Tracked Category） | “强制缓解” | 触发能力报告与防护措施报告；由 SAG 评审 |
| 研究类别（Research Category） | “仅监测” | 跟踪但不自动触发缓解措施；包括长程自主性 |
| 前沿安全框架（Frontier Safety Framework） | “DeepMind 的扩展政策” | FSF v3（2025 年 9 月）加上跟踪能力等级（2026 年 4 月） |
| 关键能力等级（CCL） | “Critical Capability Level” | DeepMind 各领域的阈值（化生放核、网络安全、有害操纵、机器学习研发） |
| 机器学习研发自主性 1 级（ML R&D autonomy level 1） | “研发自动化” | 以有竞争力的成本完全自动化 AI 研发流水线 |
| 藏拙（Sandbagging） | “策略性表现不佳” | 模型在评估中故意表现不佳；属于 OpenAI 研究类别 |
| 工具性推理（Instrumental reasoning） | “手段与目的推理” | 推理如何实现目标；是 DeepMind 监控的对象 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI — 更新准备度框架（Updating our Preparedness Framework）](https://openai.com/index/updating-our-preparedness-framework/)- İletişim.
- [OpenAI — 准备度框架 v2 PDF（Preparedness Framework v2 PDF）](https://cdn.openai.com/pdf/18a02b5d-6b67-4cec-ab64-68cdfbddebcd/preparedness-framework-v2.pdf) 完整文档──
- [DeepMind — 加强前沿安全框架（Strengthening our Frontier Safety Framework）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)FSF v3 ilanı
- [DeepMind — 更新前沿安全框架（Updating the Frontier Safety Framework，2026 年 4 月）](https://deepmind.google/blog/updating-the-frontier-safety-framework/)Yeni gelişmiş takip kabiliyeti derecesi
- [Gemini 3 Pro FSF 报告（Report）](https://storage.googleapis.com/deepmind-media/gemini/gemini_3_pro_fsf_report.pdf) FSF 形式风险 raporu örneği。
