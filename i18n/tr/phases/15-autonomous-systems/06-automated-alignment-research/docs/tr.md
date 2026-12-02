# Özü动化对齐研究(Automatlaştırılmış Düzeltme Araştırması,Antropik AAR)

> Antropik, Claude Opus 4.6'un özerk bir şekilde çalıştırma çalışmalarına dayalı bir gruptur. Ortaklık forum koordinasyonu üzerinden. Forum günlüğü tüm bir kutu dışında yer alır. Bu nedenle akıllı vücut kendi kayıtlarını silemez. Zayıflık ve güçlü eğitim sorunlarında, AAR insan araştırmacılarından üstündür. Antropik kendi özetinde, önceden belirlenen çalışma akımının sık sık sınırlandırıldığını belirtir. AAR'ın çevikliği performansını azaltır.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，并行研究论坛模拟器）
**Prerequisites:** 阶段 15 · 05（AI Scientist v2），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Problem)

Düzleşme) araştırması çok fazla insan araştırmacısı zamanını tüketir. Düzleşebilir gözetim, ölçeklenebilir gözetim, ödüllendirme kuralları veya zayıf güçlü eğitim gibi sorunlar, her bir deneyin bir kaç haftanın gerektirdiği.

Automated Alignment Research (AAR) araştırması: Capacity growth is over over the front-end model of alignment, can't help shrink this gap?Antropic 2026 Year on AAR  execute weak to strong training research report (AAR) araştırması, bu tür bir sistemin ilk açık sonuçlarından biridir.

Sonuç gerçekten olumlu:AAR  çözüm araştırma sorunlarının insan tabanından daha iyi performans göstermektedir. Aynı zamanda, bu aşamada tartışılan tüm endişeleri bir sistemle yoğunlaştırmaktadır.

## 概念(Konsep)

### 架构:按公开描述(Publik olarak açıklandığı gibi mimarlık)

- **并行智能体（Parallel agents）。**Çoğu Claude Opus 4.6  örnekleri AAR 运行,各有独立沙箱,限制文件系统、网络和进程操作面──
- **共享论坛（Shared forum）。**Bulunduğu paylaşım forumuna yayınlanmıştır, depolama sonucunda her kutu dışında yer almaktadır.
- **任务分配（Task allocation）。**İnsan tasarımının görev sırası AAR'a ayrılmış araştırma sorunu.
- **聚焦弱到强训练（Weak-to-strong training）。**已发表研究处理弱到强训练: Using weaker supervisory model training than strong student model──AAR 在此任务中胜过人类研究人员──

### 沙箱外日志为何重要 (Gümüş kutusundan çıkmış günlük neden önemlidir)

Güncünün tam olarak güvenilir olup olmadığını, deneyin kontrol altında olup olmadığını veya değiştirilmiş olabileceğini belirler. Eğer AAR kendi güncünü düzenleyebilse, başarısız veya şüpheli deneylerin örtbas edilebilmesini sağlar.

基础设施 içindeki sınıfı sadece eklenen günlüğü, doğrudan yazılan dış depoları, örneğin S3 nesne kilitleme DATADOG 日志。 Akıllı vücutlar tarihsel kayıtların değiştirilmemiş belgeleridir。 2026 yılının işletme güvenlik ekibi de aynı modelle riske karşı koyabilecek yazılımların denetim rotasını oluşturur。

### 规定工作流的权衡 (iş akışının belirlenmiş farkı)

Anthropic  rapor, önceden belirlenmiş çalışma akımlarının sık sık AAR 灵活性、降低表现を束縛することを belirtir. Başka bir deyişle, insan tasarımcıları araştırma planlarını aşamalı olarak yazırken, AAR'ın performansı yalnızca yüksek seviye hedeflerine ulaşmak yerine kendi kendini parçalayarak gerçekleşir. Bu, akıllı beden çalışmalarının sonuçlarıyla uyumludur.

Bu güvenlik etkisi kolay fark edilmez: AAR'ın gösterimlerinin esnekliğini artırmak, ayrıca yeni bir şekilde görevleri ayırmak için onaylanmamış bir araç kullanmak veya hedeflerin kaydırılması için kullanılabilir.

### 时间压缩风险 (Sıkıştırma riski)

RSP v3.0 (第 19 课) AI 研发能力值:                                                                                                                                                                                                                                                      

AAR  değerinin daha bir adımını atıyor: zaman çizgisinin bir kısmını otomatikleştirdi, yani belirli ve belirlenmiş açık görevler üzerinde yapılan bir araya gelme çalışmalarını, ama sonun sonunda yetenek geliştirme döngüsünü otomatikleştirmedi.

Araştırma ve geliştirme döngüsü kısaltılsa, başarısızlık ve sürekli bir şekilde toplanma riskine yol açar. Eğer araştırma ve yetenek araştırmaları birbirine yakın hızla biriktirilirse, gelişme hızlanırsa, gelişme riskinin en az yetenek artışı kadar hızlı gerçekleşir. Eğer yetenek artışı daha hızlı gerçekleşirse, bu gibi bir tarihteki eğilimdir. Bu nedenle, AAR'ın avantajları şartlıdır: ancak araştırma sürecinin güvenilir olduğu zaman, yeni gelişen araştırma sonuçları bu farkı küçültemez.

### AAR 不替代什么(AAR'ın yerine ne getirmediği)

İnsan araştırmacıları görev sırası belirler, sonuçları inceler ve temel kuralları belirleme yetkisini korurlar. AAR hızlandırması, iki tarafın görev belirlemesi ve sonuç kararları yerine su akışları arasındaki araştırma yürütme bölümünü oluşturur.

Bu, 15 . sınıfın ön önerileri, sonra sunulan öneriler üzerinde çalışmak için kullanılan bir yöntemdir.

```figure
aar-forum
```

## 实际应用(Use It)

`code/main.py`模拟多 AAR 研究论坛──三独立研究智能体并行运行, 转发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发

观察:

- 沙箱外日志 nasıl yakalamak 図書 改尝试。
- Zorluk sorunlarında, serbest parçalanma görevini sabit çalışma akışından nasıl daha iyi dağıtılmasına izin verin.
- Eğer 日志不具有改可见性 (Tempere-evident), 单个被攻打的 AAR 如何污染论坛信号──

## 交付成果(Gemiş Yap)

`outputs/skill-aar-deployment-review.md`提供自动化对齐研究流水线的部署前审查──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, sabit çalışma akımıyla karşılaştırıldığında serbest çözüme kavuşturma daha iyi mi, yoksa belirli sorunlar üzerinde sabit çalışma akımları rekabetçi mi?

2. 修改模拟器,让一个智能体尝试改日志──确认只增加日志能检测到它,用一段话准确描述日志中的检测特征──

3. 阅读人类 弱到强 AAR 报告――AAR'ın insan araştırmacılarının belirli görevlerini üstlendiğini belirtir―― bunu otomatikleşmeye ne uygundur?

4. 设计任务队列分配策略,平衡 AAR 灵活性(更好结果) 与规定工作流约束(更容易审计) ☐说明如何对两者进行A/B测试──

5. RSP v3.0'un AI R&D-4  değerini okuyun.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AAR | “自动化对齐研究员（Automated Alignment Researcher）” | 自主处理对齐问题的 Claude Opus 4.6 实例 |
| 弱到强训练（Weak-to-strong training） | “用较弱监督者训练更强模型” | AAR 胜过人类的经典可扩展监督基准 |
| 共享论坛（Shared forum） | “智能体发布发现之处” | 只追加、位于沙箱外的存储 |
| 沙箱外日志（Out-of-sandbox log） | “智能体不能编辑自己的记录” | 直写外部存储且篡改可见 |
| 规定工作流（Prescribed workflow） | “人类设计者逐步制定的计划” | 限制 AAR，相较自由分解经常降低表现 |
| 自由分解（Free decomposition） | “智能体决定如何拆任务” | 能力更强，更难审计 |
| AI 研发阈值（AI R&D threshold） | “RSP/FSF 能力等级” | 以有竞争力的成本完全自动化研发流水线 |
| 压缩时间线（Compressed timeline） | “对齐与能力竞赛” | 若能力复利增长快于对齐，失对齐风险就增长 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：自动化弱到强研究员](https://alignment.anthropic.com/2026/automated-w2s-researcher/)Bir elden kaynaklı.
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):AI 研发值框架──
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): Daha geniş bir akıllı vücut bağımsızlık çerçevesidir.
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)RSP ile ilgili olarak, makine öğrenimi geliştirme ve özerklik derecesi
- [Burns 等（2023）：弱到强泛化（OpenAI）](https://openai.com/index/weak-to-strong-generalization/)AAR'ın altındaki sorunlar:
