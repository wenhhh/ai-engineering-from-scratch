# 生成式智能体与涌现模拟 (Yaratıcı Ajanlar ve Yenilik Simülasyonu)

> Park 等 2023 yıl(UIST '23, arXiv:2304.03442) Üç bölümlü yapı inşaat 25 智能体沙箱 **Smallville**- ...**记忆流（Memory stream）**Evet, bu bir şey.**反思（Reflection）**Zeki bir bedenin hafıza akışının üst düzey kompleksidir.**计划（Plan）**Önceden düzenlenen gün seviyesinde davranış yeniden ayrıştırılmaktadır. İşaretli sonuç ise Aşk Bayramı toplantısı ortaya çıktı: sadece bir akıllı vücut için aşkınlık kutlamalarını düzenlemek istedikleri ilk hedef, artık bir yazı düzenlemeyi bırakmak, davet etmeleri yayılmasını sağlamak, bir gün koordinasyon yapılması, toplantı sonucunda gerçekleşmesi; kalan 24 akıllı vücut için başlangıçta hiçbir şey bilmiyor.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Sorun)

Çoğu akıllı sistem ciddi bir yazıçılık ekibi: planlayıcı planlama, kodlayıcı kodlama, muayenetçi değerlendirmesi.

Smallville yapısı bu yönün temelidir. 2023 yılına kadar, en iyi yapısı da sadece aşama aşama yazılı takipçileriydi.

## 概念(Könce)

### Üç parça

**记忆流（Memory stream）。**观察、行动、反思、计划的仅追加日志──每条含时间、类型、自然语言描述及派生元数据:**近因性（Recency）**- Evet.**重要性（Importance）**(智能体自评 1-10)**相关性（Relevance）**(Bugün sorguya benzerlik)

```
[2026-02-14 09:12:03] observation: Isabella Rodriguez 问我是否喜欢爵士乐
[2026-02-14 09:14:22] reflection:   我喜欢长时间谈论音乐
[2026-02-14 10:05:00] plan:         今晚参加 Isabella 的情人节派对
```

检索结合三项分数:`score = w_recency * e^(-decay * age) + w_importance * importance + w_relevance * cos_sim`✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿

**反思（Reflection）。**定期(每 N 条记忆或重要事件时) yakın dönem hatıralarından yüksek aşama bir bütün oluşturur.

**计划（Plan）。**Önceki: Kürtme ve planlı anlaşmazlıklar, sadece yeniden planlama etkilenmiş bölümler,

### Üçüncüsü neden önemli, ablation)

Park 等分别移除观察、反思、计划进行消融,每次都降低行为可信度(可信性):

- Hiç**观察**,错过上下文, geçmiş inanç hareketlerine dayanarak.
- Hiç**反思**, yüksek sınıf inançları oluşturamıyor, birbirlerine karşı zayıf.
- Hiç**计划**, davranışlar tepki biçimindeki gürültüye dönüşüyor, hedef gider gider.

Üçüncü olarak, insan değerlendiricilerinin verdiği en yüksek güvenilirlik; herhangi bir şehri ortadan kaldırmak, belirgin bir geri dönüşü yaratacaktır.

### Sevgililer Günü'nün ortaya çıkması

给伊莎贝拉罗德里格斯 初始目标:2月14日下午5点在霍布斯咖啡馆 举办情人节聚会──剩余24个没有这个目标──在模拟几天内:

1. Isabella'nın planı başkalarını davet etmekti.
2. Her kişi komşu anı akışına davet edilir.
3. Isabel'in inancı, komşu düşüncelerinin ortaya çıkmasıdır.
4. 邻居计划加入2月14日参加聚会──
5. Komşular diğer komşulara söyleyin, çağrılar gereksiz merkezi koordine ve yayın.
6. 2 月 14 日下午 5 点, birkaç akıllı vücut Hobbs Cafe'de toplandı.

Bu, teknik anlamda ortaya çıkış: Sistem sınıfı toplantı davranışları iki taraflı davet ve kişisel planlama ile yerel etkileşimden kaynaklanır, merkezi düzenleyiciler yoktur.

### 已记录故障 (dokümente edilmiş başarısızlık modları)

Park et et...

- **空间规范错误（Spatial norm errors）。**进入已关闭商店、同时使用单人卫生间、在非用餐室吃饭――模型不能单纯依赖于环境推断社会物理规范──
- **记忆溢出。**Bu nedenle, bu durumun daha da artması için, bir süre önce, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre, bir süre sonra, bir süre sonra, bir süre sonra, bir süre, bir süre sonra, bir süre, bir süre, bir süre, bir süre bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- **反思幻觉。**Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: Anıt: An an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an an

Bu üretim ile ilgili, herhangi bir 2026 yılın modelinde bu sorunların devamı vardır.

### 三组件实现规则 (Üç bileşenli uygulama kuralları)

1. **记忆仅追加。**Çözüm değiştirilmemiş, yeni bir düzenleme için düzeltilmiştir.
2. **重要性评分便宜。**写入时调用 LLM 评 1-10 分,缓存结果──
3. **检索排序，不硬过滤。**综合分前 k 条, 没有必要丢掉下文的硬过──
4. **定期反思。**Not processing memory importance and exceeding value (Bunlar 150)
5. **计划可修改。**Yeni gözlem ile planın çelişki, sadece yeniden etkilenen bir bölüm, tüm planı yeniden yazmaz.

### Smallville  dışındaki üretimi 智能体(Smallville dışındaki üreticiler)

20242026 yıl sonra:

- **政策/市场研究的多智能体社会模拟。**Smallville 式群体模拟用户对功能的反应,比A/B 测试快,但准确性有争议──
- **游戏 NPC AI。**Smallville'de 智能体  RPG                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
- **生成式智能体评估基准。**Görev doğruluğu oranı güvenilirlik + uzun süreli davranış bağlamına dönüşmektedir.

Bu yapı bir referansdır. Bu yapı üç bölümlü bir yapı olarak kalmıştır.

### Çok zeki bir vücut injeneri anlamı için (Bunun neden çok ajanlı mühendislik için önemli olduğunu)

Smallville  kanıtlama bileşeni doğru olduğunda, çok zeki bir vücut ortaya çıkmak düşük maliyetle elde edilebilir.**涌现社会行为**Bu yapıyı kullanmak için üretim sistemi**严格任务执行**Sistem bu aşamada ön yüzün gözetmeni/karakter/orig语模式ı kullanıyor.

```figure
a5-memory-reflection
```

## 动手实现(Build It)

`code/main.py`Python Standards Library ve scriptı Akıllı Cilt Strateji Üç Komponent, gerçek olmayan LLM, kısaltma

- `MemoryStream`: sadece ek日志, yakınlık/ önem/ ilişki sorgularına göre
- `reflect(stream)`Kısa süreli yüksek önemli hafızaların kaydedilmesi
- `plan(agent_state)`Gün ve saat planları: Gün ve saat planları:
- Szenin: 5 个智能体,智能体 1 初始目标下午5 点办聚会──模拟时间步进,邀请传播、智能体聚集──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期逐时间步轨迹──最后至少5 个中3 个把聚会写入计划,并到聚会地点聚集──单个初步目标无需编排者即产生协调到达──

## 实际应用(Use It)

`outputs/skill-simulation-designer.md`设计生成式模拟:智能体数、记忆模式、反思节奏、计划时域、评估标志──

## 交付成果(Gemiş Yap)

生产模拟规则:

- **记忆就是数据库。**规模化用真实存储 (真实存储) 向量数据库、Postgres),内存标准库 sadece orijinal için kullanılır.
- **记录检索轨迹。**Her hareket kaydı onun önceki anılarını yönlendirir, bu da onu kontrol etme yeteneğidir.
- **为各智能体设词元预算。**Her zamanın bir parçası , bir kontrolü , bir düşünce , bir planı var .$O(k)$İkinci LLM 调用──N 智能体 × T 时间步 × 每步调用数可远超预算──
- **定期压缩记忆。**Düşük önemli bir yazı özet ve kesim.
- 显式**检测空间/社会规范违规**Bu kuralları öğrenmek için bir yapı oluşturulmaz.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`En az 3 toplantıyı onaylayın. 10'a kadar arttırın. Hala mı var?
2. 移除反思步骤,行为如何?对应 Park 2023 消融发现──
3.  引入竞争目标下午5点 Klaus 想作研究报告, zeki 智能体分流还是某目标主导?
4. 增加空间约束:Hobbs Cafe 最多容纳 4 个.
5. Parka falan okuyun. 6. bölüm: Çekilme deneyimi, bir kısaltma süresi geri alınamayan davranışlar bulmak, hangi bileşenleri güçlendirmek gerekir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆流（Memory stream） | “智能体日记” | 观察、行动、反思、计划的仅追加日志。 |
| 近因性（Recency） | “记忆多新” | 按时间指数衰减评分。 |
| 重要性（Importance） | “多在意” | 写入时自评 1-10 并缓存。 |
| 相关性（Relevance） | “与当前查询多相关” | 基于嵌入的余弦相似度。 |
| 反思（Reflection） | “高阶信念” | 近期记忆的综合，重新作为记忆摄入。 |
| 计划（Plan） | “日/小时/行动分解” | 自顶向下计划树，观察矛盾时可修订。 |
| Smallville | “Park 2023 沙箱” | 产生情人节涌现的 25 智能体模拟。 |
| 行为可信度（Believability） | “质量指标” | 人类评估行为是否像可信智能体的评分。 |

## 延伸阅读(Daha Fazla Okumak)

- [Park 等：生成式智能体，人类行为交互模拟（Generative Agents: Interactive Simulacra of Human Behavior）](https://arxiv.org/abs/2304.03442)Reference: Yapılandırma
- [UIST '23 论文页面（paper page）](https://dl.acm.org/doi/10.1145/3586183.3606763)Konferans: yayınlama
- [Smallville 代码发布（code release）](https://github.com/joonspk-research/generative_agents)Python 参考实现
- [Hayes-Roth 1985：控制的黑板架构（A Blackboard Architecture for Control）](https://www.sciencedirect.com/science/article/abs/pii/0004370285900639): Struktürelmiş hafıza akıllı vücut'un ön çalışmaları
