# 构建有责任归属与退役机制的反棘轮 (Mülkiyet ve Emeklilik ile İade Ratchet oluşturun)

> 交付关闭一次构建循环,也开启学习循环―― kanıtlar sistemi değiştirmelidir, aksi takdirde insan sorumsuz bir uzaklık olarak görülür.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 46、53 课
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- Bu nedenle, kullanıcıların davranışları ve düzeltmeleri, kazaların değerlendirilmesi ve değerlendirilmesi için sorumlu kişiye dönüştürülmelidir.
- Her sinyal yolu yukarı aşağıya aktarılmalı, değerlendirilmelidir, politika uygulanmalıdır veya açıklanmalıdır.
- Durgunluk ve sıklıkla ilgili sorunların öncelikli olarak belirlenmesi
- 给每项控制设定退役条件──
- 结结证、权衡与责任归属主体清晰传达一个交付决策──

## 反就是基础设施(Feedback Infrastructure)

チーム, takip kayıtları, değerlendirme sonuçları, destek çalışmaları ve kaza kayıtları topladığında bile, onlardan herhangi bir deneyim edemediği muhtemel bir deneyim vardır.

Döngü aşağıda:

1. 观察具体信号;
2. Bu, sonuçlandırma, bağlama veya varsayım ile bağlantılıdır.
3. Bu kök nedenini en erken şekilde işleyebilecek sistem katmanını bulmak;
4.  sınırların değişmesi;
5. 验证复发 olasılığı azalır;
6. Kontrolü korumak mı gerekiyor?

## 路由到责任层 (Mülkiyet katmanına giden yol)

| 信号 | 归宿 |
|---|---|
| 假阳性、回归、错误结果 | 评估或测试 |
| 缺少上下文、重复工作、过时事实 | 上下文来源或检索路由 |
| 不安全动作或权限缺口 | 政策或权限边界 |
| 超时、重试风暴、依赖不可用 | 运行时控制 |
| 新产品需求或未解权衡 | 已界定的待办项 |

Test veya yetki başarısızlık mümkün olmayan bir şey olduğunda, bir daha bir parça önerme sözcüğü eklemeyin.

```mermaid
flowchart LR
  S[信号] --> O[成效或约束]
  O --> R[根因]
  R --> D[责任层]
  D --> C[持久控制]
  C --> V[验证]
  V --> N[下一次运行]
  N --> S
```

## 责任归属是控制的一部分 (Mülkiyet Kontrolün Bir parçasıdır)

Her seferinde:

- Bir sorumlu;
-  sonuç ve tekrar oluş durumuna göre öncelik;
- Değişken ürün;
- 证明变更的验证;
- 复查或到期 penceresi;
- İptal koşulları:

Eğer kimse sorumlu değilse, sadece düzenli gözlem kayıtları vardır.

## 退役过时控制(Retire Stale Controls)

Sistemler karşısında bir politika, politikalar çelişkili ve pahalı olabilir.

- 架构或工作流变化;
- Daha düşük düzeyde değişmezlik daha yüksek düzeyde yönlendirmeler yerine getirir.
- Seçim penceresinde başarısızlık oluşmuyor;
-  yasadışı çalışmaların engellenmesini kontrol etmek, zararın önlenmesini önlemekten daha fazla sıklıkta bulunur.

Bu da bir kanıt. Sadece kontrolün dışında görünmüyor.

## 连接构建与编程智能体反(Açıklık Yapım ve Kodlama Ajanı İletişim)

Aynı dönümcü servis iki yolu:

- 产品证据改成效框架、假设、切片或测量计划──
- 编程智能体纠正改变测试、上下文、范围、自动化或交接──
- 事故 aynı zamanda ürün sınırlarını ve akıllı vücut çalışma standasını değiştirebilir.

Bu nedenle, yapısal yönlerin belirlenmesi, kodlama öncesi biten aşama değil, her değişikliğin devamlı geçişidir.

## 动手实现(Build It)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/feedback-backlog.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加运行时超时信号, 确认它路由到运行时,而不是一般等待清单──

## 实践实验:在受挫后承担一项决策 (Büyük bir başarısızlıktan sonra bir karar al)

Mesleki yolculuğunuzda bir projeye çalışarak bir karar, küçük bir deney ve bir inceleme yaparak bir çalışma akışını seçin ve bu süreci tamamlayın.[职业交付证据模板](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)İçeride.

Python  deney sadece örnekler üretir, gerçek kullanıcıları gözlemlemez, etkiyi ölçmez, iş başarısını kanıtlayamaz.

### 1. Daha önce neler olduğunu belirleyin.

记录用户、任务、当前工作流以及你原本希望改善的结果──链接 一条经授权观察记录、脱敏后的支持工作单记录,或可复制任务轨迹──明确区分你亲眼观察的事实、别人转述内容以及你的推断──

Bir defa başarısızlık durumunu bul: bir defa başarısızlık hipotezi, kullanılamaz sonuçlar, beklenmedik maliyetler, ya da geç kalma ilişkileri.

Eğer gerçek kullanıcı ile geçici olarak temas kuramazsanız, eşinizle veya belirlenmiş durumlara göre bir kez belirgin bir şekilde 模拟 için bir uygulama yapabilirsiniz.

### 2. (2) Yetki alanında ilerleme gösterin)

Henüz belirsiz olanları listede bulunarak en düşük maliyetli ve en büyük etkisi olan bilinmeyen sayıyı ortadan kaldırmak için en düşük maliyetli ve geri dönüşü olabilecek eylemleri seçin.

Örneğin, müşteri verilerini kullanma izni beklerken, öncelikle hassas bir çevrimiçi geri dönüş testini hazırlayabilirsiniz. Etkin ilerleme, işinizi yetki alanında ilerletmeyi ve aynı zamanda, ziyaret veya onay yetkisini kendiliğinden genişletmek yerine, kararları açıkça geliştirmeyi içerir.

### 3. BİRİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİNİN ŞÖÇİLERİN ŞÖÇİLERİNİN ŞÖÇİLERİN ŞÖÇİLERİNİN ŞÖÇİLERİN ŞÖÇİLERİN ŞÖÇİLERİN ŞÖÇİLERİN ŞÖÇİLERİNİN ŞÖÇİLERİN ŞÖÇİLERİN ŞÖÇİLERİN ŞÖÇİLERİN ŞÖÇİLİN ŞÖÇİLİN ŞÖÇİLİN ŞÖÇİLİN ŞÖÇİLİN ŞÖÇİLİN ŞÖÇİLİN ŞÖN ŞÖÇİLİN ŞÖÇİN ŞÖÇ)

Bu konuda bir kısa karar vermek için bir makale yazmak gerekir.

- Kullanıcı sorunu ve plan düzenlemesini teşvik eden kanıtlar;
- En az iki alternatif program, makul durumlarda daha düşük maliyetli işçi programı veya inşaat yapmayan programı içermelidir.
- Kalite, iletişim tasarımı, iş miktarı, işletme maliyeti ve risk arasındaki denge;
- Önerilen program, kalmış belirsizlikler ve tahta ihtiyaçları;
-  karar vericiler  etkilenen çıkarcıların ve en geç karar verme süresi 

Bir rol oynayan ortak, bu değerlerden birine karşı bir soru sormasını rica ediyorum. Bu muhalefetini ve önerilerinizin nasıl değiştirildiğini not edin.

### 4. 运行有边界的实验(4. Bağlı Bir Deneyim Çalıştır)

Cevaplamanız gereken soruya göre, önce önce toplama sonuçlarından önce, önce önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, önce, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, sonra, bir, sonra, sonra, daha sonra, bir, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha fazlasına bir şey daha daha daha fazlasına sahip olacak.

Kullanıcının başlangıç noktasından başlayarak tüm iletişim süreci tamamlanıp tamamlanana kadar, bir çıkış hatası veya veri eksikliği durumunu içerir. Kullanıcının başarısızlıklarını fark edip edemeyeceğini, düzeltmeye ve kurtarmayı tamamlayabileceğini gözlemlemek için, sizin gizli yardımıza ihtiyaç yoktur.

Yapay inceleme ve düzeltme zamanını tüm çalışma akışına dahil etmek.

### 5. Sonuçlar ve Ekonomikaya karşılaştırın)

Aynı gösterge tanımlaması, görev örneği genel tarzı, toplama tarzı ve karşılaştırılabilir gözlem penceresi, kayıt tabanı ve sonraki takip verileri kullanmak.

En az bir kullanıcı sonuç göstergesini, bir kalite veya güvenlik göstergesini ve yapay incelemenin toplam süresi dahil edilmelidir. Eğer sonuçlar hedefe ulaşılmasa, gerçek kayıtlar gibi de yapılmalıdır.

 model调用、重试、支服务与人工审查, her başarılı bir görev tamamlama için birim maliyetinin tahmin edilmesi,  write明人力費假设,并区分实验用量与估值──  cost and value hypothesis behind artificial alternative scheme or project will be compared with 

借助 mevcut [FinOps for LLMs 课程](https://aiengineeringfromscratch.com/lesson?path=phases/17-infrastructure-and-production/27-finops-llms)Değişiklik modeli, birçok olası karşılaşmalardan biridir; kısıtlı çalışma akışı kapsamı veya belirli bir el adımını korumak, genellikle daha iyi ürün kararları verir.

### 6. - Çeliği kapat.

Önceden belirlenen standartlara göre devam etmeleri, düzenlemeleri veya durdurulmaları önerilmektedir. Eğer kanıtlar yeterli değilse, gözlem verilerinin eksikliğini belirleyen ve sonraki sınırı olan testlerin de bulunmasını sağlar.

 teslimat sürecinin kendisinde gelişmeler için bir seçenek seçin: daha net bir görev çerçevesini  daha erken kullanıcı aramaları  daha iyi inceleme düzenini  daha küçük akıllı vücutların iletişim oranını, veya daha sıkı değerlendirme kullanımı örneğini seçin, ve sorumluyu ve rekabet günlüğünü belirleyin.

Bu nedenle, bir projeyi yeniden oluşturmak için bir süreliğine çalışmaya başlamak için, bir projeyi yeniden oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturmak için bir proje oluşturulmuştur.

## 交付产物(Geleştirilmiş Sanatlı)

- Ben de .[career-delivery-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐   ☐ ☐ ☐      ☐  ☐    ☐                                                                                             

## 验证方式(Tahqiqatlayın)

Bu yapay kabul puan tablosunu iş arkadaşlarınızla birlikte kullanın.**已满足（met）**- Evet.**需改进（needs work）**Ya da**未观察到（not observed）**Bu, sadece formunu doldurmak için yeterli bir karar vermediğini gösterir.

| 检查项 | 达到要求的证据 |
|---|---|
| 工作流依据充分 | 有可追溯的观察记录支撑问题陈述；转述主张、推断与模拟场景均已明确标注。 |
| 权限边界清晰 | 后续可逆工作明确清晰，任何受限行动均在等待真正的决策负责人批准。 |
| 权衡沟通充分 | 记录了可信的备选方案、利益相关方质疑、推荐方案以及明确的决策请求。 |
| 交互经过验证 | 走查覆盖成功路径、失败情况、恢复过程以及人工审查投入。 |
| 结果完成对比 | 基线与后续跟进的口径一致；样本量、护栏、成本与对比局限均清晰可见。 |
| 正视并承担受挫 | 证据切实推动了继续/调整/停止的决策与有责任人跟进的下一步行动。 |
| 流程持续改进 | 有一项工作流改进指定了负责人、复盘日期以及基于证据的保留/修订/退役结论。 |

Tüm benzer adımlar geçmesine rağmen, gözlemlenmeyen gerçek kullanıcı davranışları hala bir eksikliktir.

## 练习(Eğitimler)

1. Bir kullanıcı şikayeti ile bir kaza halinde bir olayla ilgili bir olayla ilgili bir şikayet, bir olayla ilgili bir şikayet olarak değişmiştir.
2. Her tekrarın en erken aşamasını önleyebilir.
3. Bu nedenle, bu testler, bir test yapma emri veya bir gözlem oluşturur.
4. "Politika kuralları, geri dönüş koşullarını tanımlar.
5. Bir kez kabul edilmiş bir düzeltme, bir sonraki görev çerçevesine geriye doğru ilerleyecektir.

## 延伸阅读(Daha Fazla Okumak)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), tartışmak amacıyla düzenlenmiş öğrenme gerçekleştirmek için ölçüm yönlendirmesi
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), tartışmalar, kanıtların sürekli ürün geliştirme teknolojisi ve örgütleme döngüsüne bağlanması için yapılacak.
- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), sistem yaşam döngüsü gelişmesi ile ilgili ihtiyaçları tartışmak.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/feedback-backlog.json`                                                                                                                                                                                                                                                              
