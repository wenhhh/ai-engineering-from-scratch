# 基准测试:SWE-bench、GAIA、AgentBench(Benchmarks: SWE-bench, GAIA, AgentBench)

> Üç temel yapı 2026 yıl akıllı vücut değerlendirmesinin bir köşeyi. SWE-benç  test kod düzeltmesi, GAIA  test genel araç kullanımı, AgentBench  test çok çevresel düşünceler.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 06（工具使用）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- SWE-bench'in test execution frameworkı (SWE-bench) ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
- Açıklama SWE-benç Verified (OpenAI,500 个任务) neden var olduğunu ve bunun dışında ne olduğunu açıklayın.
- 描述 GAIA 的设计:对人类简单、对 AI 困难;分为三个难度等级──
- 列出 AgentBench'ın 八个环境及开源 LLM 面临的主要障碍──
- SWE-bench+  DATA Pollution'un Bulunduğu ve Etkileri Hakkında Özet

## 问题(Problem)

Rating list, hangi model bir basınçta kazanmış olduğunu söyler ama söylemez:

- 基准 contaminated, örneğin 解答进入训练数据、测试泄漏──
- 基准, sizin ilginizi çeken bir kodlama, tarama veya genel kullanım kapasitesini ölçüyor mu?
- 评估器是否稳健, örneğin抽象语法树 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配 (AST) 匹配) 匹配 (T) 匹配 (T) 匹配 (T) 匹配)

引用数字之前, önce bu üç temel temel noktayı ve bu başarısızlık modelini anlamak gerekir.

## 概念(Konsep)

### SWE-bench ((Jimenez 等, ICLR 2024 口头報告)

- 12 热门Python 仓库'dan 2.294 个真实GitHub 问题──
- 智能体获得:修复前提交对应的代码库,以及自然语言问题描述──
- 智能体产出:补丁。
- 评估器:应用补丁,运行仓库测试套件──补丁必须让 FAIL_TO_PASS 测试从此前失败变为通过,且不能破坏 PASS_TO_PASS 测试──

SWE-agent ((Yang et al., 2024) yayınlama sırasında %12.5'e ulaştı.

### SWE-bench Verified (SWE-bench Verified)

OpenAI, 2024 Ağustos ayında 500 görev içeren bir insanlık seçimi koleksiyonu ile başlatıldı. Bu, belirsiz sorular, güvenilir olmayan testler ve belirsiz görevleri ortadan kaldırdı. Bu, akıllı bir vücudun gerçek düzeltmeleri teslim edebileceklerini ölçmek için ana temel noktayı oluşturdu.

### Numarık Sınınırlama

- SWE-bench  sorunu % 94'ten fazla çoğu modelin eğitim verileri sonuna kadar erken.
- **SWE-bench+**Bu nedenle, bu testlerin başarısı %32.67, yani modellerin açıklamasında düzeltme yöntemini görmesi, %32.67, ayrıca test kapsamının zayıf olması ve şüpheye değer olması nedeniyle %31.08, %32.67, %32.67, %32.67, %32.67, %32.67, %33.53, %33.53, %33.53, %33.53, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %34, %43, %43, %43, %43, %43, %43, %43, %43, %43, %43,%3,43, %43,%3,43,%3,43,%3,43,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,53,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,59,5
- Daha temiz verilir ama tamamen kirlenmez.

实际影响: SWE-bench 上得分 50% 的模型, SWE-bench + 上可能只有 35%──如果宣称 SWE-bench 性能,应始终同时报告二者──

### GAIA(Mialon 等,2023 yıl 11 月)(GAIA)

- 466 soru var; bunlardan 300'ü huggingface.co/gaia-benchmark için saklanmıştır.
- 设计理念:概念上对人类简单(92%), fakat AI 困难(带插件的GPT-4:15%) 
- 测试推理、多模态、网页和工具使用──
- Üç zorluk derecesi; Üçüncü derece uzun araç zinciri gerekir.

GAIA genel kapasiteyi ölçmek için kullanılır, özel olarak kod yönlendirilen bir temel ile karıştırılmamalıdır.

### Ajan Bench ((Liu等,ICLR 2024)

- 8 个环境,覆盖代码(Bash、DB、KG)、游戏(Alfworld、LTP)、网页(WebShop、Mind2Web) 和开放式生成──
- Çok döngülik bir iletişim, her bir bölümde yaklaşık 4.000-13.000 döngü vardır.
- Önemli Bulgu: Uzun vadeli düşünce, karar ve talimatları takip etmek, açık kaynaklı LLM'nin iş modelinin takip edilmesinin engelliği.

### Bunlar neyi ölçmüyor?

- 现实运行成本, örneğin sözcükleri ve gerçek tüketim zamanı
- Koruma koşulları altında güvenlik davranışları için.
- Sizin alanınızdaki performans, kendi değerlendirmenizle kullanılmalıdır.
- 尾部失败:基准关注平均值,而生产运维人员关心最差的1%──

### 基准测试的误区(Benchmarking yanlış gittiğinde)

- **执着于单个数字（Single-number fixation）。**SWE-benç %50  sağlanan bilgi P50/P75/P95 gibi değildir 成本加步数分布──
- **受污染的性能宣称（Contaminated claims）。**報告 SWE-bench 却不提 Verified 或 SWE-bench+, will generate error―
- **把基准当作开发目标（Benchmark-as-development-target）。**基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化 基准优化

```figure
ae-swebench-gate
```

## 动手实现(Build It)

`code/main.py` SWE-benç benzer bir deneysel değerlendirme yürütme çerçevesini gerçekleştirmek:

- 合成的缺陷修复任务,共 3 个.
- 提出补丁的脚本化智能体──
- 检查 FAIL_TO_PASS(缺陷已修复)
- △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                          

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

output göstermek için her görev ve her zorluk derecesinin çözülme oranı, değerlendirme kurallarını spesifikleştirmek için

## 实际应用(Use It)

- **SWE-bench Verified**:面向代码智能体──始终报告 Verified 分数──
- **GAIA**: Face towards general intelligent body.
- **AgentBench**: çok çevreye göre kullanılır
- **自定义评估（Custom evals）**(第 30 课): Ürünler için gerçek biçim

## 交付成果(Gemiş Yap)

`outputs/skill-benchmark-harness.md`Bu nedenle, SWE-bench 式评估执行框架 (SWE-bench 式评估执行 framework) oluşturmak için FAIL_TO_PASS / PASS_TO_PASS 门禁──

## 练习(Eğitimler)

1. 选择一个自己的真实仓库,将实验性评估执行框架(Harness)移植过去──为已知缺陷编写3个 FAIL_TO_PASS 测试──
2. 添加步骤数指标── Bu üç görev üzerinde, her sorunun çözülmesi için kaç tane akıllı adım gerekiyor?
3. SWE-bench+ 论文──实现解答泄漏检查,将问题文本与差异内容做模式匹配──
4. GAIA Public Data Divide Download a question. GPT-4 级智能体会 nasıl işlenir?
5. 阅读 AgentBench 根据环境划分的结果──哪个环境与您的产品使用场景相近?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SWE-bench | “代码智能体基准” | 2,294 个 GitHub 问题；补丁必须使 FAIL_TO_PASS 测试转为通过 |
| SWE-bench Verified | “干净的 SWE-bench” | OpenAI 人工筛选的 500 个任务 |
| FAIL_TO_PASS | “修复门禁” | 此前失败、补丁后必须通过的测试 |
| PASS_TO_PASS | “无回归门禁” | 此前通过、之后必须继续通过的测试 |
| GAIA | “通用能力基准” | 466 个对人类简单、对 AI 困难的多工具问题 |
| AgentBench | “多环境基准” | 8 个环境，长周期多轮交互 |
| 数据污染（Contamination） | “训练集泄漏” | 基准任务出现在模型训练中 |
| SWE-bench+ | “污染审计” | 在成功的 SWE-bench 补丁中发现 32.67% 存在解答泄漏 |

## 延伸阅读(Daha Fazla Okumak)

- [Jimenez 等，SWE-bench（arXiv:2310.06770）](https://arxiv.org/abs/2310.06770): 原始基准
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): yapay seçim
- [Mialon 等，GAIA（arXiv:2311.12983）](https://arxiv.org/abs/2311.12983): Genel yetkinlik
- [Liu 等，AgentBench（arXiv:2308.03688）](https://arxiv.org/abs/2308.03688):多环境套件
