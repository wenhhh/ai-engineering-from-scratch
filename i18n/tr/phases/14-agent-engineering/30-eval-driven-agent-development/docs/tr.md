# 评估驱动的智能体开发 (Eval-Driven Agent Development)

> Antropik  öneriler:  basit bir ipuçtan başlayarak, genel bir değerlendirme ile, yalnızca ihtiyaç olduğunda bir çok adım artırabilir.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段全部内容。
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 列出三个评估层:静态基准、自定义离线、在线生产,以及各自用途──
- 解释评估器优化器的紧密循环──
- 描述 2026 yılının en iyi uygulamaları: değerlendirme ile kod bir araya getirildi, CI'de yürütüldü, PR için birleştirildi.
- 14. aşama her ders, ortaya çıkan değerlendirme örnekleriyle bağlantılıdır.

## 问题(Problem)

智能体能通过演示,却以演示无法预测的方式在生产中失败. 基准回答是模型总体上有能力吗,而不是智能体是否为我的产品交付正确补丁──答案是三层持续评估,并将每个护和学到的规则映射到评估用例──

## 概念(Konsep)

### Üç değerlendirme katmanı)

1. **静态基准（Static benchmarks）**: kod kullanımı SWE-bench Verified(第 19 课), webpage/桌面使用 WebArena/OSWorld(第 20 课),通用能力使用 GAIA(第 19 课),工具使用采用 BFCL V4(第 06 课) 用于跨模型比较和回归门禁──污染确存在:SWE-bench+ 发现 32.67% 解答泄漏──始终报告 SWE-bench Verified 或经经泄漏审计的数据(集如SWE-bench+) 上分数──

2. **自定义离线评估（Custom offline evals）**: ürün biçimi için:
   - LLM 作为法官 ((Langfuse、Phoenix、Opik,第 24 课)
   - 基于执行:运行补丁,检查测――
   - 轨迹基:将动作序列与黄金轨迹比较; OSWorld-Human 显示顶尖智能体步骤数为黄金轨迹的1.42.7倍

3. **在线评估（Online evals）**Şöyle diyor:
   - 会话回放 (Langfuse)
   - 护触发告警 (第 16、21 课) ⋅
   - 逐步骤成本与延迟跟踪 (BİLİK)

### 评估器优化器(Evaluator-optimizer,Anthropic)

紧密循环:

1. 提议者生成输出──
2. 评估器判断──
3. 改进, until evaluator determines through.

Bu, kendi kendini geliştirme (Self-Refine, 第 05 课) ının teşvikidir.

### 2026 yılın en iyi uygulamaları

- 评估与代码一起放在一起──
- Her PR'nin bir CI'de çalışması gerekiyor.
-                                                                                                                                                                                                                                                               
- Her bir değerlendirme bir örnekle gösterilmiştir.
- Her öğrenilen kural, örneğin Yöntemleme ‒iş akışı öğrenme kuralları, hepsi başarısızlık örneğine dönüştürülmüştür.

### 串联第 14 阶段(Fase 14'i bir arada bağlamak)

Bölüm 14. Çoğu ders değerlendirme örnekleri oluşturur, aşağıda en tipik içeriği listelenir:

| 课程 | 生成的评估用例 |
|--------|------------------------|
| 01 智能体循环（Agent Loop） | 预算耗尽、无限循环守卫 |
| 02 ReWOO | 工具失败时规划器正确重规划 |
| 03 Reflexion | 重试时应用学到的反思 |
| 05 Self-Refine/CRITIC | 裁判判定改进后的输出通过 |
| 06 工具使用（Tool Use） | 参数强制转换有效，未知工具被拒绝 |
| 07-10 记忆（Memory） | 检索引用匹配来源，过期事实失效 |
| 12 工作流模式（Workflow Patterns） | 每种模式产生正确输出 |
| 13 LangGraph | 恢复准确重现状态 |
| 14 AutoGen 参与者（Actors） | 死信队列捕获崩溃处理器 |
| 16 OpenAI Agents SDK | 护栏针对正确输入触发拦截 |
| 17 Claude Agent SDK | 子智能体结果返回编排器 |
| 19-20 基准（Benchmarks） | SWE-bench Verified 分数、WebArena 成功率、OSWorld 效率 |
| 21 计算机使用（Computer Use） | 逐步骤安全捕获注入 DOM |
| 23 OTel | 跨度发出必需属性 |
| 26 失效模式（Failure Modes） | 检测器标注已知失败 |
| 27 提示词注入（Prompt Injection） | PVE 拒绝被投毒的检索内容 |
| 28 编排（Orchestration） | 监督者路由到正确专家 |
| 29 运行时形态（Runtime Shapes） | 死信队列处理 N% 的失败 |

Eğer değerlendirme kitlemelerinin her satırında bir örnek varsa, 14. aşamada bulunan temel bölümleri kaplamış olursunuz.

### 评估驱动开发的失效点 (değerlendirme yönündeki gelişme başarısız olduğunda)

- **没有基线（No baseline）。** son bilinen normal durum değerlendirmesi okunması zor, depolama tabanı 
- **LLM 裁判缺乏事实依据（LLM-judge without grounding）。**裁判也会幻觉──Critic 模式 (Critic 模式) ♂️第 05 课), dış araçlarla yargılama için temel oluşturmak için kullanmak──
- **对评估过拟合（Over-fitting to evals）。**                                                                                                                                                                                                                                                              
- **不稳定评估（Flaky evals）。**Kesin olmayan kullanım durumları yanlış bildirim oluşturur, sabitlenmelidir.

```figure
ae-eval-three-layers
```

## 动手实现(Build It)

`code/main.py`Yönlendirme:

- 带类别(benchmark、custom、online) 的使用例注册表──
- 待测脚本化智能体──
- 评估器优化器循环: 提议、判断、改进, passing or reaching the maximum number of rounds.
- CI 门禁:汇总通过率,以及对基线的回归

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:逐例通过或失败、回归标志、CI 门禁裁决──

## 实际应用(Use It)

- Akıllı Codes aynı depoda yazılmış örnekleri değerlendirecektir.
- Her PR'nin bir bağlantı yoluyla yürütülmesi gerekiyor.
- Geri dönüp inşaat başarısız oldu.
- 持续 takip geçiş oranı
- Her üretim başarısızlığı yeni bir kullanım örneğine bağlanacak.

## 交付成果(Gemiş Yap)

`outputs/skill-eval-suite.md`Akıllı beden ürünleri oluşturmak için üç katlı değerlendirme kitlesi, CI 门禁与回归跟踪を含む.

## 练习(Eğitimler)

1. Bir kere üretim başarısızlığı seçin, tekrarlanabilir değerlendirme örneği yazın.
2. Kendi alanında oluşturmak için gerçekleri, dil ve dil içerir.
3. Bu nedenle, bu konuyla ilgili bir diğer önemli konuyla ilgili olarak, bu konuyla ilgili bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer bir diğer konuyla ilgili olarak, bir diğer bir diğer konuyla ilgili olarak, bir diğer bir diğer konuyla ilgili olarak, bir diğer bir diğer bir şekilde, bir diğer bir diğer bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir de, bir diğerye de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, veya diğerine, bir de, bir de, bir de, bir de, de, bir de, de, bir de, bir de, de, bir de, de, de, bir de, bir de, de, bir de, de, bir de, de, de, bir de, de, de, de, bir de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de
4. 添加轨迹效率指标: Zekiyeşlik, altın yolları karşısında kaç adım kullanmıştır?
5. 14. aşamada her ders, bir takım değerlendirme örneklerine yerleştirilmelidir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 静态基准（Static benchmark） | “现成评估” | SWE-bench、GAIA、AgentBench、WebArena、OSWorld |
| 自定义离线评估（Custom offline eval） | “领域评估” | 针对产品形态使用 LLM 裁判、执行或轨迹评估 |
| 在线评估（Online eval） | “生产评估” | 会话回放、护栏告警、成本和延迟跟踪 |
| 评估器优化器（Evaluator-optimizer） | “提议—判断—改进” | 迭代直到裁判判定通过 |
| CI 门禁（CI gate） | “合并阻断器” | 评估回归时使构建失败 |
| 基线（Baseline） | “最后已知正常状态” | 用于检测回归的参考分数 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类专家最少步骤数 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Başlangıçta, değerlendirme yapıldı.
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): yapay seçim
- [Berkeley 函数调用排行榜（Function Calling Leaderboard）](https://gorilla.cs.berkeley.edu/leaderboard.html): tool utilization基准
- [Langfuse 文档](https://langfuse.com/)Bu konuda: evaluating与会话回放实践
