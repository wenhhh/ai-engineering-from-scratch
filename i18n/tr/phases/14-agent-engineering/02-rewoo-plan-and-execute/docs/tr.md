# ReWOO 与先规划后执行:解规划(ReWOO ve Plan-and-Execute: Çıkarılmış Planlama)

> ReAct aynı akışta değişen düşünce ve eylemlere yöneliktir. ReWOO iki bölümünü ayırır: önce tam plan oluşturur, tekrar gerçekleştirir. Sözcük kullanımının orijinalden 1/5'e düşmesi, HotpotQA'nın doğrulama oranının 4 个百分点 artması, ayrıca planlayıcıyı 7B modelinde boğazlayabilir.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 解释为什么 ReWOO'nun düzenleyici (规划器) 规划器 (规划器) 执行器 (执行器) 工作者 (工作者) 求解器 (求解器) 解决者) 划分比 ReAct'ın değişik döngüsü更省词元、更稳健──
-  Sadece standart kitlesinin gerçekleşmesi için planlar vardır                                                                                                                                                                                                                                                         
- 借助 2026 yıl 五种工作流模式(Antropik) çerçeve, karar görevleri önce planlama ve sonra gerçekleştirilmeli veya değişim biçiminde ReAct¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- 识别长时程网页或移动任务何时需要 Plan-and-Act 的合成计划数据(Sintez plan verileri)。

## 问题(Problem)

ReAct 交换进行思考、行动、观察的循环简单而灵活,但每次工具调用都必须携带完整的前前上下文,包括前后的每次思考――词量量随着深度呈二次增长――更糟的是, araçlar döngünün ortasında başarısız olduğunda, model yanlış gözlem sonuçlarına göre tüm planı yeniden yönlendirmelidir――

ReWOO(Xu 等人,arXiv:2305.18323,2023 yıl 5 月) bunu fark etti ve başka bir yol denedi: bir kez planlama, bir kez de kanıt elde etme, bir kez de LLM'yi planlama, bir kez de N 次工具取得证 (N 次工具取得证) kullanma, bir kez de LLM'yi tekrar kullanma, bir kez de çözüm elde etme.

## 概念(Konsep)

### Üç rolü)

```
规划者（Planner）：user_question -> [plan_dag]
工作者（Workers）：[plan_dag] -> [evidence]（工具调用，可并行）
求解者（Solver）：user_question, plan_dag, evidence -> final_answer
```

规划器生成 DAG──每个节点指定工具名称、参数,以及它依赖于哪些早期节点,使用 `#E1`- Evet.`#E2`之类的引用──执行器按拓顺序(Topolojik sırada)执行节点,求解器将所有结果拼合起来──

### Neden 5 kat daha az token?

ReAct'in önerilerinin uzunluğu, sayısal olarak büyümektedir. 10. adımlara kadar, öneriler 1 düşünmeyi içerir, 1 hareket, 1 gözlem, 2 düşünmeyi tekrar ekler, 2 hareket, 2 gözlem, 2 önerileri içerir.

ReWOO sadece daha büyük bir planlamacı ipucu sözcüğü gerektirir, N 个较小的执行器提示词((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

### Neden daha sağlamdır?

ReAct'te, eğer icracı 3 başarısız olursa, döngü bir hata çözmenin yolunu bulmalıdır. ReWOO'da, icracı 3 hata satırını geri döndürürür.

### 规划器蒸(Planner destillasyon)

论文in ikinci sonucu: çünkü planlayıcı gözlemlenmeyen sonuçlar görüyor, 175B öğretmen modeli planlayıcılarıyla bir 7B modeli oluşturur. Küçük model planlama sorumlusu, önerme sırasında büyük model gerektirmez.

### Ön planlama sonrası yürütme (planning and execute, 2023)

LangChain  takım 2023 yılının Ağustos ayında bir makalede, ReWOO'nun Plan ve Yürütme olarak adlandırılan bir modunu tanıtacak: Ön planlayıcı, adım listesi, yürütücü, seçilebilir ağır planlayıcı.

### Önceden plan yapıldıktan sonra eylem yapıldı.

Plan-and-Act, bu modeli uzun süredir web sayfaları ve mobil akıllı cihazlara yaymıştır. Onun önemli katkısı, yapay plan veridir: Etiketlerin rota üreticisi planlanmış eğitim verilerini açıkça içerir. Bu veriler, WebArena gibi görevlerin 30 50 ′inden fazla adımdan sonra da devam edebilmesi için mikro düzenleyici modeline kullanılır.

### 何時选择哪一种 (Ne zaman hangi seçimi yapayım)

| 模式（Pattern） | 适用情况 |
|---------|------|
| ReAct | 短任务、未知环境、需要即时响应的异常处理 |
| ReWOO | 工具已知的结构化任务、对词元用量敏感、证据获取可并行 |
| 先规划后执行（Plan-and-Execute） | 类似 ReWOO，但在部分执行后重新规划 |
| 先规划后行动（Plan-and-Act） | 长时程（>30 步）的网页、移动或计算机使用任务 |
| 思维树（Tree of Thoughts） | 值得为搜索付出成本时（第 04 课） |

Anthropic, 2024'te 12 aylık bir öneride bulundu: En basit programdan başlayın. Eğer görev sadece bir araçtırsa, ReWOO'yu inşa etmeyin.

```figure
rewoo-plan
```

## 动手实现(Build It)

`code/main.py`实现一个玩具 ReWOO:

- `Planner`:脚本化策略,根据提示词输出计划 DAG。
- `Worker`: Kayıtlama Çubuğu:
- `Solver`:Skriptation组合读取证据并生成最终答案──
- Dependence resolution:将 `#E1`之类的引用替换为较早执行器的输出──

演示回答 Fransız başkentinin nüfusu kaç, milyonlarca kişiye göre? Bu soruyu iki adımla ele alın: 1) başkent aramak, 2) nüfusu aramak, sonra çözüm bulmak.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹 önce tam planı gösterir, tekrar executor sonuçlarını gösterir, sonunda ise çözücüye yapılan birleştirme sürecini gösterir.

## 实际应用(Use It)

LangGraph 提供 Plan-and-Execute 实现范例:ReAct 使用 `create_react_agent`,Predere-planlama sonrası gerçekleştirme, kendi kendini tanımlama biçimleri kullanmak.

## 交付成果(Gemiş Yap)

`outputs/skill-rewoo-planner.md`Verilen araç defteri ve kullanıcı isteklerine göre oluşturulur ReWOO  planı DAG。 teslim edilmeden önce, bu programı onaylamak için bir bağ yoktur、 her referans çözülebilir、 her araç var。

## 练习(Eğitimler)

1. Ve bağımsız plan noktasının çalışmasını yürütmek. 6 noktası olan bir günde iki paralel noktası olan bir grupta, bu ne yararlar getirebilir?
2. 添加重规划器节点,任意执行器返回错误就触发它. ReWOO'yu Plan-and-Execute'a dönüştürmek için, en az değişiklik nedir?
3. Uzal小模型(7B 级别) değiştirici `Planner`,并让 `Solver`继续使用前沿模型──比较端到端质量: bu bölünme hangi yerlerde başarısız olur?
4. ReWOO 论文 第4 节的规划器蒸内容──从概念上复现 175B -> 7B 结果:需要什么训练数据?如何给计划质量评分?
5. Oyuncakların gerçekleşmesi Plan ve Eylem'in bir parçası olarak değişir: plan bir dizi değil bir gün.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ReWOO | “无观察推理（Reasoning without observations）” | 先规划、再并行获取证据、最后求解；规划提示词中没有观察结果 |
| 先规划后执行（Plan-and-Execute） | “LangChain 的规划执行模式” | 在执行后增加可选重规划器节点的 ReWOO |
| 先规划后行动（Plan-and-Act） | “扩展版规划执行” | 显式划分规划器与执行器，并用合成计划训练数据支持长时程任务 |
| 证据引用（Evidence reference） | “#E1、#E2、……” | 计划节点的占位符，分派时替换为先前执行器输出 |
| 规划器蒸馏（Planner distillation） | “小规划器、大执行器” | 用大型教师模型的规划轨迹微调小模型 |
| 词元效率（Token efficiency） | “更少往返” | 论文中，在 HotpotQA 上的词元用量为 ReAct 的 1/5 |
| DAG 执行器（DAG executor） | “拓扑分派器” | 按依赖顺序运行计划节点，每一层可并行执行 |

## 延伸阅读(Daha Fazla Okumak)

- [Xu 等人，ReWOO：将推理与观察解耦（Decoupling Reasoning from Observations，arXiv:2305.18323）](https://arxiv.org/abs/2305.18323)Klasik makale:
- [Erdogan 等人，先规划后行动（Plan-and-Act，arXiv:2503.09572）](https://arxiv.org/abs/2503.09572)Bu nedenle, bu programın geliştirilmesi için gerekli düzenlemeler yapılması gerekir.
- [LangGraph 先规划后执行教程（Plan-and-Execute tutorial）](https://docs.langchain.com/oss/python/langgraph/overview): framework implement范例。
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Seçim: seçmek için en basit yöntem
