# 评估与协调基准 (Bildiyeleme ve Koordinasyon Benchmarks)

> 5 2025~2026 yılının temel kapsamını kapsayan çok zeki vücut değerlendirme alanı**MultiAgentBench / MARBLE**(ACL 2025,arXiv:2503.01935) kullanılır 里程碑 KPI 评估星形 / 链形 / 树形 / 图拓;**图拓扑最适合研究**, bilişsel planlama yaklaşık % 3'lik bir gelişme oranı gösterdi.**COMMA**评估多模态非对称信息协调; GPT-4o dahil en gelişmiş modelleri her zaman yenmek zorlanmaktadır.**MedAgentBoard**(arXiv:2505.12371) dört tür sağlık görevlerini kapsar, genellikle çok sayıda akıllı vücut tek bir LLM'den daha iyi olmadığını görür.**AgentArch**(arXiv:2509.10769) 评测结合工具使用、记忆和编排的企业智能体架构──**SWE-bench Pro**([arXiv:2509.16941](https://arxiv.org/abs/2509.16941)) 41 depoda 1865 个问题包含,包括商业应用、B2B 服务和开发者工具;前沿模型在 Pro 上约23%,在 Verified 上上超过70%;为数据污染提供现实检验──根据报告,Claude Opus 4.7 ((2026年4月)**64.3%**(尚無人類一手来源发布,应视为初步结果);Verdent(智能体支架)**76.1% pass@1**([Verdent 技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。**AAAI 2026 Bridge Program WMAC**(https://multiagents.org/2026/）是2026 yılının toplumsal odak noktası. Bu ders MARBLE İndeksi, genel genişleme ve endeksi birliği üzerine kurulmuştur.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）, Phase 16 · 23 失败模式（Failure Modes）
**Time:** ~75 分钟

## 问题(Sorun)

文声称我们的多智能体系统更好时,应问:比谁好在哪些任务上如何测量?20232024 yıllarındaki多智能体评价ı oldukça karışık, herkes kendi göstergelerini,基线lerini ve görev kümelerini seçer.

没有共享基准,就无法有意地比较两个多智能体系统――更糟的是,没有留出基准,前沿模型可能发生数据污染――到2025年中,SWE-bench Verified 已部分进入训练语料,前沿模型分数虚高;Pro,未污染的现实检验为设计;

Bu ders 2026 yılının beş tipik temel noktasını gösterir, kendi ölçüm içeriğini belirler, ve size temel noktasını dikkatle okumayı öğretir.

## 概念(Könce)

### MultiAgentBench ((MARBLE):ACL 2025

arXiv:2503.01935── araştırma, kodlama ve planlama görevlerinde dört koordinasyon ögeyi değerlendirmek, yıldız şekli, zincir şekli, ağaç şekli, resim)── KPI'nin ilerlemesini izlemek için, sadece son başarıyı izlemek değil, önemli bir dönemde ilerlemesini de değerlendirmek.

测量结果:

- **图（Graph）**Araştırma sahnesi için en uygun olan, birbirini eleştiren herhangi bir noktayı destekleyen.
- **链形（Chain）**En uygun adım adım daha iyi kodlama görevleri.
- **星形（Star）**En iyi zamanım var.
- 4 tane akıllı vücuttan sonra ortaya çıkacak.**协调税（Coordination tax）**- Evet.
- **认知规划（Cognitive planning）**Her alanda yaklaşık %3'lik bir gelişme oranı görülüyor.

适用场景:希望在同等条件下比较协调拓──MARBLE 仓库https://github.com/ulab-uiuc/MARBLE）提供评估器。

### COMMA:多模态非对称信息 (çok modal asimetrik bilgi)

覆盖智能体具有不同观察模式、必须在无法完整共享信息条件下协调的任务――报告结果令人不安: GPT-4o içindeki ön kenar modelleri de dahil olmak üzere COMMA'nın智能体间协作 üzerinde yenilmek zor**随机基线（random baseline）** Bu, çok akıllı modellerin eğitim ve değerlendirme eksikliğini gösterir:LLM tek modelle işbirliği yapabilmek için çok modellerin koordine edilmesi başarısız oldu.

适用场景:系统涉及多模态或非对称信息协调──COMMA'nın belirgin bir etkisi yok sonuçlar bizi hatırlatıyor:

### MedAgentBoard: alan stres testleri

arXiv:2505.12371── dört sınıf tıbbi görev: teşhis, tedavi planlaması, rapor üretimi, hasta iletişimı, bir çok akıllı vücut, tek bir LLM ve geleneksel kural sistemleri

发现:多智能体在大多数类别上不优于单个LLM──其优势范围有限:子任务可以明确分离时,任务分解有帮助;协调开销超过专业化收益时,则有害;报告生成)──

适用场景: alanınızda belirgin tek bir LLM 基线 vardır. MedAgentBoard'ın deneyimi genişletilse, birçok önerilen çok akıllı sistem aşırı tasarlanmıştır.

### AgentArch: Enterprise架构 (Enterprise Architectures)

arXiv:2509.10769──将工具使用、记忆、编排层叠组合的企业场景──基准隔离各层贡献:增加工具帮助多少?增加记忆呢?增加多智能体编排呢?

适用场景:You are designing enterprise intelligent body technology, needs to prove the necessity of each layer──AgentArch  help avoid purchasing unmeasurable value functions──

### SWE-bench Pro:现实检验 (gerçeklik kontrolü)

ArXiv:2509.16941──41 倉庫 içindeki 1865 个问题,包括商业应用、B2B 服务和开发者工具──针对更晚的培训截止时间,设计为**未受污染（uncontaminated）**前沿模型在 Pro 上约23%,在 Verified 上上超过70%──

2026 yıl 4 月分数:
- Claude Opus 4.7 Pro 上:**64.3%**(Bununla ilgili olarak, açıkça akıllı vücut ekip koordinasyonu tarafından yayımlanan rapora göre, başlangıç sonucu olarak görülmelidir)
- Verdent(智能体支架) on Verified 上:**76.1% pass@1**([技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。
- Akıllı bedenin desteği kullanılmazken, ön kenar model Pro'nun başlangıç oranı yaklaşık %2335%'dir.[SWE-bench Pro 论文](https://arxiv.org/abs/2509.16941))。

启示:我们超越SWE-bench Verified不再构建能力证券──Pro is the current entry test──智能体团队支架在 Pro 上带来可测量收益 (BİZB) 3040 个百分点差), 2026 yılında çok sayıda akıllı vücut koordinasyonunu destekleyen en güçlü gerçek kanıtlardan biridir──

### AAAI 2026 WMAC

AAAI 2026 Köprü Programı:多智能体协调研讨会(Biri Ajan Koordinasyonu Atölyesinde,https://multiagents.org/2026/）。这是2026 Multi Smart Body AI Araştırmalarının Toplum odak noktası. Giriş makaleleri ve konferans makaleleri koleksiyonu yeni bir yaklaşımı değerlendirmenin tipik alanıdır.

### 审慎阅读基准主张:2026年检查清单(Benchmark iddialarını şüpheci bir şekilde okuyun  2026 kontrol listesi)

Birileri çok zeki bir vücut elde ettiğini iddia ediyor:

1. **哪个基准、哪个划分（Which benchmark, which split）？**SWE-benç Verified ve Pro 差 çok büyük bir farkı vardır.
2. **污染检查（Contamination check）。**基准是否在模型训练截止时间后发布? yoksa dikkatli bir şekilde izleyin.
3. **基线比较（Baseline comparison）。**Tek bir LLM 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随机 随
4. **统计显著性（Statistical significance）。**N 次试验、p 值、置信区间──前沿模型方差较高,单次运行会误导──
5. **任务多样性（Task diversity）。**Bir görev mi yoksa çok mu? Üretim için genelleşme çok önemlidir.
6. **成本披露（Cost disclosure）。**Her görev için 20 kat daha fazla maliyetle %90'lık bir proje yapılır.

### Bunlar基准都未能充分测量的内容(Bütün referans değerlerinin iyi ölçmediği)

- **长程协调（Long-horizon coordination）。**实际持续数天的交互――当前所有基准运行时间都较短――
- **对抗韧性（Adversarial resilience）。**Zeki bir insan kötü niyetle saldırdığında ne olur?
- **部署中的漂移（Drift under deployment）。**基准静态,生产分布会变化──
- **成本归一化性能（Cost-normalized performance）。**Çoğu temel rapor, dolarlık doğruluk oranı değil, orijinal doğruluk oranı olarak gösterilmiştir.

Gerçek ilgi alanının boyutunu etrafında, kendi iç temelini oluşturmak, genellikle doğru bir uygulama.

```figure
a5-bench-gap
```

## 动手构建(Build It)

`code/main.py`Bu bir gösteriydi.

- Oyuncak görevinde 3 tane zeki sistem simgeleyin.
- Bölüm: BİRİNİZ:
- Bu görevden sonra, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha yaparak, bir tane daha daha yaparak, bir tane daha daha yaparak, bir tane daha yaparak, bir tane daha daha yaparak, bir tane daha daha yaparak, bir tane yaparak, bir daha daha daha daha yaparak,
- 显式与随机基线相比较──
- 打印基准主张评分卡──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

预期输出:系统评分卡,包含原始准确率、里程碑成绩率、单任务成本、随机基线差值,以及污染检查说明──

## 实际使用(Yapın)

`outputs/skill-benchmark-reader.md`阅读任何多智能体基准主张,并应用审查清单──输出: 评级与限制说明──

## 交付上线(Gemiş Ol)

生产评估规范:

- **构建内部基准（Build an internal benchmark）**, gerçek üretim dağılımını yansıtıyor, halka açık bir temel sağlayabilir, ancak onu değiştiremez.
- Her zaman karşılaştırır.**加入随机基线（Include a random baseline）**◊ koordinasyon görevleri içinde eğer büyük ölçüde aşamazsanız, görev tanımlanamaz.
- **报告准确率时同时报告成本（Report cost alongside accuracy）。**Bu, bir takımın ihtiyaç duyduğu her iki şey.
- **每季度重建基准（Rebuild the benchmark quarterly）。**Ürün dağılımları değişir;过时基准会误导――
- **避免对公开基准过拟合（Avoid published-benchmark overfitting）。**Eğer takım özel olarak SWE-bench Pro'yu optimize ederse, üretim performansı geri dönecektir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Üç simülasyon sisteminden her biri en iyi maliyetli sistem bulur.
2. 阅读 MultiAgentBench ((arXiv:2503.01935) ◦ Görev alanına göre, MARBLE 会推四种拓中哪一种──用论文结果说明理由──
3. SWE-bench Pro'yu okuyun.
4. COMMA'nın çok yönlü koordinasyon bulguları hakkında bilgi almak için, iç temelinde yer alabilecek basit çok yönlü koordinasyon görevlerini tasarlamak için neyin yararlı olduğunu düşünün.
5. Bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuyu bir araştırma yaparak, bu konuyu bir değerlendirebilir mi?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MARBLE | “MultiAgentBench” | ACL 2025；采用里程碑 KPI 的星形 / 链形 / 树形 / 图拓扑。 |
| COMMA | “多模态基准” | 多模态非对称信息协调；前沿模型难以超越随机。 |
| MedAgentBoard | “领域压力测试” | 四类医疗任务；常发现多智能体并不优于单 LLM。 |
| AgentArch | “企业基准” | 工具 + 记忆 + 编排层叠组合。 |
| SWE-bench Pro | “抗污染” | 1865 个问题、41 个仓库；约 23%，相较 Verified 的 70% 以上（污染信号）。 |
| 里程碑达成率（Milestone achievement） | “部分得分” | 奖励进展、而非仅奖励最终成功的基准。 |
| 污染（Contamination） | “基准泄漏进训练” | 发布后，基准逐渐进入训练语料，分数虚高。 |
| WMAC | “AAAI 2026 Bridge Program” | 多智能体协调研讨会；社区焦点。 |

## 延伸阅读(Daha Fazla Okumak)

- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935)KPI'nin genişlemesi için önemli bir temel oluşturmak.
- [MARBLE 仓库（repository）](https://github.com/ulab-uiuc/MARBLE):: gerçekleştirmek için
- [MedAgentBoard](https://arxiv.org/abs/2505.12371): alan basınç testi;多智能体往往占优
- [AgentArch](https://arxiv.org/abs/2509.10769)Şirketler:
- [SWE-bench 排行榜（leaderboards）](https://www.swebench.com/)Önceki öykü: Verified ve Pro 分数
- [AAAI 2026 WMAC](https://multiagents.org/2026/):2026 yıl社区焦点──
