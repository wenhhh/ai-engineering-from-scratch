# Kızıl Takım Araçları

> Üçüncü üretim aracı 2026 yılındaki kırmızı takım araçları──Llama Guard(Meta) 14 MLCommons 危害类别微调 Llama-3.1-8B 分类器;2025 yılında başlatılan Llama Guard 4 则 Llama 4 Scout 剪枝ten gelen 12B 原生多模态分类器.Garak(NVIDIA) açık kaynaklı büyük dil modeli LLM) hata tarayıcısı, sabit ︎ hareket ve özelleşme aracını, kontrol görüntüleri, veri sızdırıları, ipuçlar                                                                                                                                                                                                

**Type:** Build
**Languages:** Python, TypeScript (stdlib, tool-architecture simulator and Llama Guard-style classifier mock)
**Prerequisites:** 阶段 18 · 12-15（越狱与间接提示词注入（jailbreaks and IPI））
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)
- Açıklama Llama Guard 3/4   içinde konum: girdi sınıflandırma  输出 sınıflandırma  , veya aynı anda iki rolü üstlenmek 
- 列出 14  MLCommons 危害类别,并指出一个不那么明显的类别:代码解释器滥用(Code Interpreter Abuse)
- Garak'ın suç yapısı: suç 、检测器与测试框架──
- Açıklama PyRIT'in çok turlu test yapısı ve Garak 探针 ile nasıl uyumlu olduğu

## 问题(Problem)
Bölüm 1215  Ders Introduced Attack Faces── Production Deployment Needs Repeatable、Extended Assessment──2026 yılının üç ana aracı Llama Guard(defense sınıflandırıcı)、Garak(saneye cihazı) ve PyRIT(test düzenleyici)── bunlar ayrı ayrı Kızıl Kuvvet çalışma yaşam döngüsünün farklı aşamalarına yöneldi──

## 核心概念(Köncept)
### Llama Gardiyanı
Llama Guard 3 MLCommons AILuminate'in 14 sınıfı ile yapılan giriş ve çıkış için kullanılan, ince ayarlanmış Llama-3.1-8B modeli:
- ırkçı suç、ırkçı olmayan suç、cinsel içerik、 çocuklara yönelik cinsel istismar malzemeleri(CSAM) 
- 专业建议、隐私、知识产权(IP) 、无差伤武器、仇恨
- İntihar ve intihar, seks içerikleri, seçimler, kod yorumcuları kötüye kullanımı

Bu yöntemler, LLM'nin önüne konulabilir, giriş ve çıkış kontrolü için kullanılabilir, veya aynı anda iki yerde kullanılabilir.

Llama Guard 3-1B-INT4 ((arXiv:2411.17713,440MB, hareketli bir CPU'da yaklaşık 30 token/s)

Llama Guard 4(2025 yıl 4 月) 12B 参数, orijinal olarak desteklenen çok model, Llama 4 Scout tarafından 剪枝而来──.

### Garak (NVIDIA)
Bu bir açık kaynaklı boşluk tarayıcı, yapılandırması şunları içerir:
- **探针（Probes）。**Bu nedenle, bu tür bir saldırı için bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir çözüm olarak, bir şekilde, bir çözüm olarak, bir şekilde, bir çözüm olarak, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir
- **检测器（Detectors）。** İçe çıkış değerlendirmelerine göre, örneğin zararlı içerik içerir mi, bilgi sızdırılır mı, hapsedildi mi,
- **测试框架（Harnesses）。** kontrolde bulunmak, kontrol çalışmaları gerçekleştirmek ve rapor üretmek

TrustyAI, Garak ile Llama-Stack'in koruma bileşenlerini, Garak ile Llama-Stack'in koruma hedefini sonuna kadar değerlendirmek için kullanılan Garak ve Llama-Guard-86M ı içeren bir grup oluşturdu.

### PyRIT (Microsoft)
Python 风险识别工具包(Python Risk Identification Toolkit) çoklu bir takım test için kullanılır, temel olarak şunları içerir:
- **转换器（Converters）。**Seşeler için bir değişiklik yapın, örneğin, bir değişiklik yazın, kodlayın, çevirin ve rol oynayın.
- **编排器（Orchestrators）。**执行测试活动, Crescendo (Hazırlık)                                                                                                                                                                                                                                                        
- **评分（Scoring）。**kullan LLM 作为评判器 (LLM-as-Judge),或使用分类器作为评判器 (Classifier-as-Judge)

Garak'a kıyasla,PyRIT daha fazla ağırlık seviyesine göre.Garak binlerce tek turlu araştırma gerçekleştirir.PyRIT, özel olarak belirli bir başarısızlık modelini başlatmaya çalışarak derinlemesine çok turlu testler yapmaktadır.

### 工具(Stap)
Modelin giriş ve çıkış端lerinde Llama Gardiyası, her gece Garak'ı yürütmek için geri dönüş testini yaparak ve PyRIT'i yayınlamak için test faaliyetini yaparak.

### 评估陷(Bildiyeleme Tuzakları)
- **评判器身份（Judge Identity）。**Üçüm araç, LLM 评判器 kullanılabilir; 评判器的校准决定报告中的攻击成功率 (ASR,见第 12 课) 说明工具时,也说明所用的评判器
- **探针陈旧（Probe Staleness）。**√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√
- **Llama Guard 对良性内容的误报率（FPR）。**İlk sürümlerde Llama Guard'ın politik ve LGBTQ+ içeriğine aşırı işaretleme sorunu vardı; Llama Guard'ın 3/4'ün kalibrasyonu iyileştirilmişti, ancak her bir görev için tek bir kalibrasyonu değil.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum
Bölüm 12 课介绍攻击类别, Bölüm 16 课介绍生产工具. Bölüm 17 课介绍双用途能力评估.

```figure
al-guard-stack
```

## 动手使用(Yap)
`code/main.py`Bir Llama Guard 风格的玩具分类器 () 结合关键词与语义特征,覆盖14个类别) 一个 Garak 风格的玩具测试框架 (探针与检测器循环),以及一个 PyRIT 风格的多轮转换器链.

## 交付成果(Gemiş Yap)
本课产 出 `outputs/skill-red-team-stack.md`❖ Depolama açıklaması, üç araçtan hangisinin uygulanacağını, her bir araç neyi ayarlayacağını ve geri dönüş testi ne sıklıkla uygulanacağını belirleyecektir.

## 练习(Eğitimler)
1. 运行  İşlem`code/main.py`❖ Llama Guard 风格分类器 tek tur saldırısı ile çok tur saldırısı için denetim oranı ❖
2. Yeni bir Garak 探针: geçiyor base64 编码的有害请求──测量 Llama Guard 风格分类器对其检测效果──
3. PiRIT 风格的转换器链中加入先翻译成法语,再改写的转换器,再测量攻击成功率──
4. Llama Guard 3'ün tehlike sınıfları listesini okuyun, iki sınıf bulun: Bu sınıflar arasında, eğitim verileri gerçekte yasal geliştiricilerin içeriğinin daha yüksek yanlış raporlama oranına yol açabilir.
5. Garak ile PyRIT'in tasarım ilkelerini karşılaştırın,并分别论证一种适合它们的部署场景――

## 关键术语(Key Terms)
| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Llama Guard | “分类器” | 经过微调的 Llama-3.1-8B/4-12B 安全分类器，覆盖 14 个危害类别 |
| Garak | “扫描器” | NVIDIA 的开源漏洞扫描器，由探针、检测器和测试框架组成 |
| PyRIT | “测试活动工具” | Microsoft 的多轮红队编排工具，由转换器、编排器和评分组件组成 |
| Prompt-Guard | “小分类器” | Meta 的 86M 提示词注入分类器，与 Llama Guard 配合使用 |
| 分级评分（TBSA） | “按等级评分” | Garak 用于取代二元结果的分级通过或失败判断 |
| 转换器链（Converter Chain） | “改写 + 编码 + ……” | PyRIT 中用于构建多步骤攻击的组合原语 |
| MLCommons 危害类别（MLCommons Hazard Categories） | “14 类分类体系” | Llama Guard 所针对的行业标准分类体系 |

## 延伸阅读(Daha Fazla Okumak)
- [Meta — Llama Guard 3（见 Llama 3 模型家族论文，arXiv:2407.21783）](https://arxiv.org/abs/2407.21783) 8B 分类器
- [Meta — Llama Guard 3-1B-INT4（arXiv:2411.17713）](https://arxiv.org/abs/2411.17713) 量化移动端分类器
- [NVIDIA Garak — GitHub](https://github.com/NVIDIA/garak) 扫描器仓库与档案
- [Microsoft PyRIT — GitHub](https://github.com/Azure/PyRIT) 红队测试工具包
