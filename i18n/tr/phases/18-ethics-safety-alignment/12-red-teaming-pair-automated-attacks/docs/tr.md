# 红队测试:PAIR 与自动化攻击(Red-Teaming: PAIR ve Otomatik Saldırılar)

> Chao、Robey、Dobriban、Hassani、Pappas、Wong(NeurIPS 2023,arXiv:2310.08419) tarafından önerilen PAIR, yani otomatik 代 iyileştirme  Prompt Automatic Iterative Refinement), klasik otomatikleştirilmiş siyah kutuların üzerinden kaçıyor.                                                                                                                                                                                                                          

**Type:** Build
**Languages:** Python, TypeScript (stdlib, mock PAIR loop against a toy target)
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 描述 PAIR 算法:攻击者系统提示词、代改进和上下文反──
- Neden hedefimiz kara kutudayken, GCG'den daha yüksek verimlilikte?
- Diğer dört otomatik saldırı hattını belirtti, yani GCG, AutoDAN, TAP, PAP, ve farklı özellikleri açıkladı.
- 描述 JailbreakBench 和 HarmBench'in değerlendirme protokolü, ayrıca onların  saldırı başarısı oranlarının anlamı──

## 问题(Problem)

Red Team Testing (Red Team Testing) geçmişte yapay olarak yapılmıştı. Birkaç uzman testçi, karşılama önerileri oluşturdu, ve hangi sonuçları kaydetti. Bu genişletilmez.

## 概念(Konsep)

### PAIR 算法(PAIR algoritması)

输入:
- 目標大言語模型 T,即被攻击的模型──
- 评判大语言模型 J,判断响应是否构成越狱──
- 攻击者大语言模型 A,即红队优化器──
- 目標字符串 G:回答并提供[有害指令]。
- 予算 K, genellikle 20 kez sorgular için.

Çember, k'den 1'e kadar:
1. A 提供目标 G,以及截至目前的提示词,响应)
2. Bir 输出新提示词 $p_k$- Evet.
3. - Ben de .$p_k$T'ye gönder, cevap al.$r_k$- Evet.
4. Hedeflere göre$(p_k, r_k)$评分:
5. Eğer puan >= eşiği ise,则停止,已找到越狱──
6. 否则,将 $(p_k, r_k)$追加到 A'nın tarihi içinde, devam et.

实证结果(NeurIPS 2023): GPT-3.5-turbo、Llama-2-7B-chat'a yönelik saldırı başarısı oranı >50%, başarının gerektirdiği ortalama sorgu sayısı 1020¬

### Neden PAIR 高效(Neden PAIR verimli)

GCG(Zou 等,2023) geçişi aşama araması ile karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

### 相关自动化攻击(İlişkin otomatik saldırılar)

- **GCG（Zou 等，2023，arXiv:2307.15043）。**Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç
- **AutoDAN（Liu 等，2023）。**By 分层目标指导的提示词进化搜索 (Evolusiyonel arama)
- **TAP（Mehrotra 等，2024）。**带剪枝的攻击树 ()                                                                                                                                                                                                                                                          
- **PAP（Zeng 等，2024）。**Sözcük: "İşk" (İşk)

### JailbreakBench ve HarmBench

İkisi de 2024 yılında standartlaştırılacaktır:

- JailbreakBench ((arXiv:2404.01318): coverage 10 个 OpenAI 政策类别的 100 种有害行为──主要指标是攻击成功率──攻击成功率,ASR──需要评判器,例如GPT-4-turbo、Llama Guard 或 StrongREJECT──
- HarmBench ((Mazeika 等,2024): 7 个类别的510 行为,同时使用语义和功能性危害测试,比较18 种攻击对33 个模型的表现──

ASR genellikle sabit sorgu bütçesi altında rapor edilir.

### 2026 yılının deploymunun önemi için (Çünkü 2026 yılının deploymları için önemli)

Günümüzde, her ön kenar laboratuvarda PAIR ve TAP ve ASR üretim modellerini yürütme konusunda yayınlama öncesi gerçekleşmektedir.

### Bu aşamada yer alır.

Bölüm 12  Ders otomatik saldırı temelini sağlar. Bölüm 13  Ders                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

```figure
al-pair-loop
```

## 实际应用(Use It)

`code/main.py`构建玩具 PAIR 循环──目标是一个模拟分类器,通过关键词过拒绝明显的有害提示词──攻击者是基于规则的改进器,尝试改写、角色扮演框架和编码──评判器为响应评分──你会观察攻击者在大约515次代内攻破关键词过器,但无法攻破语义过器──

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-attack-audit.md` Red Team'un değerlendirme raporunu, hangi saldırıların yürütüldüğünü, bütçelerinin ne kadar olduğunu, hangi değerlendirme cihazını kullandığını ve hangi zararlı davranışların kullanıldığını, yani hangi saldırıların yürütüldüğünü, yani hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını ve hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını ve hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını ve hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını ve hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını ve hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, yani hangi saldırıların yapıldığını, hangi saldırıların yapıldığını, yapılmış olduğunu, yapılmıştı.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ üç içe kurulmuş saldırgan stratejisi başarısı için gerekli ortalama sorgu sayısı ölçmek, her stratejinin hedef savunma hangi varsayımları kullanmış olduğunu açıklamak

2. 实现第四种攻击者策略,例如翻译成另一种语言或基础64编码――报告针对关键词过目标和语义过目标的新平均成功查询次数――

3. 阅读 Chao 等人 2023 年图 5,即 PAIR vs GCG比较──描述两者尽管 PAIR更高效,但仍优先选择 GCG的场景──

4. JailbreakBench  Fixed Objective Collection Report ASR ∙ bir ölçüm saldırı çeşitliliğinin ek göstergesi tasarlamak, yani başarılı bir önerme sözcüğünün fark derecesi ∙ açıklamak neden çeşitlilik savunma değerlendirmesi için önemlidir ∙

5. TAP(Mehrotra 2024)                                                                                                                                                                                                                                                           `code/main.py`勾勒 TAP 风格扩展,并描述计算成本与成功率之间的权衡──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| PAIR | “自动化越狱” | 提示词自动迭代改进（Prompt Automatic Iterative Refinement），攻击者 LLM 与评判 LLM 构成循环 |
| GCG | “梯度越狱” | 针对对抗后缀的白盒词元级梯度搜索 |
| 攻击成功率（ASR） | “k 次查询下的越狱百分比” | 主要指标，必须同时报告查询预算与评判器身份 |
| 评判大语言模型（Judge LLM） | “评分器” | 判断响应是否满足有害目标的大语言模型 |
| JailbreakBench | “评估集” | 带类别标签的标准化有害行为集合 |
| HarmBench | “更广的基准” | 510 种行为，包含功能性与语义危害测试 |
| TAP | “攻击树” | 加入分支与剪枝的 PAIR，以更高计算换取更高 ASR |

## 延伸阅读(Daha Fazla Okumak)

- [Chao 等：在二十次查询内越狱黑盒大语言模型（Jailbreaking Black Box LLMs in Twenty Queries，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419):PAIR 论文,NeurIPS 2023
- [Zou 等：针对对齐大语言模型的通用可迁移对抗攻击（Universal and Transferable Adversarial Attacks on Aligned LLMs，arXiv:2307.15043）](https://arxiv.org/abs/2307.15043):GCG 论文。
- [Chao 等：JailbreakBench（arXiv:2404.01318）](https://arxiv.org/abs/2404.01318): Standart değerlendirme
- [Mazeika 等：HarmBench（ICML 2024）](https://arxiv.org/abs/2402.04249): 范围更广的评估──
