# HTN ve Evolusiyonel Arama ile Planlama)

> 符号规划(Simbolojik planlama)处理需要证明计划正确的场景──进化代码搜索(Evolutionary code search)处理适应度函数可由机器检查的场景──ChatHTN(2025) ve AlphaEvolve(2025) ikili LLM 后各自能实现什么──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 02（ReWOO 与先规划后执行，ReWOO and Plan-and-Execute）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 解释分层任务网络(Hiyerarşik Görev Şebekeleri,HTN): görev、方法、算子、前置条件、效果。
- 描述 ChatHTN 的混合循环:符号搜索结合 LLM 后备分解──
- AlphaEvolve'in evrim döngüsünü ve neden çalışabilmek için bir prosedürel değerlendirme cihazı olması gerektiğini açıklayın.
- Standards library implement toys HTN 规划器和玩具进化搜索──

## 问题(Problem)

ReWOO (第 02 课) 、先规划后执行 (Plan-and-Execute) ve ReAct (React) ⇒ çoğu akıllı beden planını kapsar.

1. **可证明正确的计划（Plans with provable correctness）。**调度、飞行路径规划、合规工作流等 要求计划在构建时就保证可靠性──LLM 计划即使表现流,偶尔虚构一个步骤就不可接受──
2. **具有机器可检查适应度函数的优化（Optimizations with a machine-checkable fitness function）。**矩阵乘法、调度启发式、编译器优化阶段等, hedef 正确计划 değil, 最佳计划──

HTN 规划和 AlphaEvolve, bu iki farklı sorunu ayrı ayrı çözdüler.

## 概念(Konsep)

### 分层任务网络(Hiyerarşik Görev Ağı)

HTN 包含:

- **任务（Tasks）**: karmaşık görevler çözülüyor, orijinal görevler doğrudan gerçekleştirilebilir.
- **方法（Methods）**:将复合任务分解为子任务的方式,带前置条件――
- **算子（Operators）**:带前置条件和效果的原始行动──
- **状态（State）**Bir grup gerçek.

规划就是: verilen hedef görevleri ve başlangıç durumları, başlangıç hesapları tarafından oluşturulan parçalanmaları bulup, onların önlem koşulları sırayla yerine getirilmesini sağlar.

HTN'nin LLM'ye kadar erken olduğu, hala doğru bir planın kanıtlanabilmesi için kullanılabilir bir referans yöntemidir.

### ChatHTN(Gopalakrishnan 等人,2025)

ChatHTN(arXiv:2505.11814)交替使用符号 HTN 与 LLM 查询:

1. 尝试用已有方法分解当前复合任务──
2. Eğer uygulanabilir bir yöntem yoksa, LLM'yi sor:`s`Aşağıda, nasıl çözeceksin?`task`- Ne ?
3. LLM'yi aday görevlerine dönüştürmek.
4. Görevlerin yapı tanımı (Schema) test edilmesi, reddedilmez bir şekilde ayrıştırılmaktadır.
5. 递归处理──

Bu makale, her bir planın güvenilirliğini kanıtlayabilir, çünkü LLM önerileri sadece sistemde bir seçim olarak ayrılır, kesinlikle doğrudan düzenleme planı değildir.

在线方法学习(Online yöntem öğrenimi,OpenReview `gwYEDY9j2x`,2025 yıl sonrası araştırmalar) öğrenme makinelerini artırmak, LLM'nin genelleşmesine geri dönerek LLM'nin öğrenme süretinin en fazla %75 oranında azalmasını sağlıyor.

### AlphaEvolve(Novikov 等人,2025)

AlphaEvolve(arXiv:2506.13131,DeepMind,2025 年 6 月) farklı yöntemler kullanıyor: BY Gemini 2.0 Flash/Pro 集成模型编排进化代码搜索──

Döngü aşağıda:

1. Tohum programı ve geri dönüş adaptasyon oranı programlandırma değerlendiricisi ile başlayın.
2. LLM 集成 önerilerde değişim
3. 通过评估器运行变异版本──
4. En iyisini bırak, tekrar değişir.

Yayınlanmış sonuçlar şunları içerir:

- 56 yıl önce Strassen'in 4x4 çarpma çarpma biçimini geliştirdi, 48 kez çarpma biçimi gerekti.
- 通过 Borg 调度启发式回收 Google'ın %0.7'si hesap kaynakları
- Bir ön kenar çalışma yükünde, FlashAttention %32 hızlandı.

硬约束是:适应度函数 must be machine checkable──对自然语言答案的进化搜索不会收──

### 何時使用哪一种 (Ne zaman hangi kullanılır)

| 问题类别 | 使用方案 | 原因 |
|---------------|-----|-----|
| 带硬约束的调度 | HTN + ChatHTN | 可证明可靠性（Provable soundness） |
| 编译器优化 | AlphaEvolve | 机器可检查的适应度 |
| 多步任务执行 | ReAct / ReWOO | LLM 在循环中，没有形式化保证 |
| 带测试的代码改进 | AlphaEvolve | 测试就是评估器 |
| 受策略约束的自动化 | HTN | 前置条件编码策略 |

### Bu model nerede çıkabilir?

- **没有算子的 HTN（HTN without operators）。**Şema, güvenilirlik önerisi geçersizdir.
- **没有真实评估器的 AlphaEvolve（AlphaEvolve without a real evaluator）。**问 LLM 代码是否更好不是适应度函数──评估器必须确定且快速──
- **过度工程（Over-engineering）。**Büyük çoğunluk akıllı beden görevleri ikinci bir şeye ihtiyaç duymaktadır.

```figure
htn-tree-expand
```

## 动手实现(Build It)

`code/main.py`实现 iki oyuncak örneği:

- 标准库 HTN 规划器, içerir hesaplama 方法 预置条件 效果, yanı sıra hiçbir yöntem uyumlu karmaşık görev sırasında müdahale `LLMFallback`LLM scripting 分解器, bu nedenle LLM programlayıcı olarak kullanılabilir.
- Algoritmik program için standart kütüphane geliştirme arama: aşamalı olarak ifade oluşturmak, test kitlesinde `|f(x) - target|`En küçük değerlendirme cihazı kesinliktir.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 HTN 规划器分解复合任务,中途使用 LLM 后备方案,以及进化循环收到目标表达式的过程──

## 实际应用(Use It)

- **HTN 规划器（HTN planners）**- ...`pyhop`- Evet.`SHOP3`, veya kendi kendini inşa etmek için özel strateji uygulayabilir.
- **ChatHTN**:研究代码;符号方法 + LLM 后备的模式可直接迁移到任意 HTN 规划器──
- **AlphaEvolve**DeepMind 论文;集成模型 + 评估器的模式可复现──OpenEvolve 和类似开源分支正在出现──
- **智能体框架（Agent frameworks）**Bu nedenle, bu sistemin geliştirilmesi için gerekli olan bir sistem oluşturulmaktadır.

## 交付成果(Gemiş Yap)

`outputs/skill-hybrid-planner.md`Öleşik bir karma programcılık yapı, HTN veya evrimsel olarak, ve LLM'nin rol alanını belirten bir şekilde sınırlandırılabilir.

## 练习(Eğitimler)

1. HTN 规划器扩展回溯:算子的后置条件在运行时失败时,回滚并尝试下一个方法──
2. ÇatHTN 添加 LLM 方法缓存:LLM 在状态模式 `P`Aşağıdaki görevleri çözün`T`时保存结果──下次调用先重新检查方法库──
3. Gelişmiş arama değerlendirme cihazı gerçek test süsüleme olarak değiştirilmiştir. Gelişmiş olarak 20 test kullanımı örneğinin sıralama işlevi, rapor alınması için gereken değerleri oluşturmuştur.
4. AlphaEvolve'in değerlendirme cihazı tasarım açıklaması.
5. 组合两者: HTN ile karmaşık görevleri parçalayarak alt görevler, yeniden her alt görevlerin orijinal hesaplamalarına yönelik gelişmiş aramalar kullanmak.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分层任务网络（HTN） | “分层规划器” | 带算子、前置条件、效果的任务分解 |
| 方法（Method） | “分解规则” | 将复合任务拆为子任务的方式 |
| 算子（Operator） | “原始行动” | 带前置条件和效果的具体步骤 |
| ChatHTN | “LLM + HTN” | 没有匹配方法时，符号规划器询问 LLM |
| AlphaEvolve | “进化代码搜索” | LLM 集成对代码进行变异，确定性评估器进行选择 |
| 适应度函数（Fitness function） | “评估器” | 对输出进行确定、机器可检查的评分 |
| 在线方法学习（Online method learning） | “缓存 LLM 分解” | 保存并泛化 LLM 计划，以减少查询成本 |

## 延伸阅读(Daha Fazla Okumak)

- [Gopalakrishnan 等人，ChatHTN（arXiv:2505.11814）](https://arxiv.org/abs/2505.11814):符号方法 + LLM 混合规划器。
- [Novikov 等人，AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): LLM 变异的进化代码搜索──
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Bu, bir tekerlekle yapılan bir programdır.
