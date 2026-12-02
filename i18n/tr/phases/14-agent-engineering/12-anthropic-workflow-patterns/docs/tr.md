# Antropik 的工作流模式:简单优于复杂(Antropik'in İş Akışları Şekilleri: Basit Üzerinde Karmaşık)

> Schluntz 和 Zhang (Anthropic,2024 年 12 月) iş akışını (Workflow,预定义路径) akıllı bedenle (Agent,动态工具使用) ayırmıştır.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Antropik'in beş çeşit çalışma akışı modeli:提示词链(Hızlı zincirleme) 路由) 路由) 并行化 (parallelization) 编排器-执行器) 编排器-执行器 (orchestrator-workers) 评估器-优化器 (evaluator-optimizer) ]]
- Zeki bedenlerin ve çalışma akımlarının farkını ve kendi inşaat maliyetlerini açıklamak.
- 识别何时应选工作流而非智能体,以及相反情况──
- Özetle, bu standartların tümünü gerçekleştirmek için, yazılı LLM kullanın.

## 问题(Problem)

Bazı sorunlar sadece bir fonksiyon ayarlaması gerektirir, ekip çok zeki bir çerçeve seçir. Önemli olan gerçek varlık: çerçeve katmanları arttırır, gizleme ipucu sözcüğü, gizleme kontrol akışı, ve erken karmaşıklığa başlatır.

## 概念(Konsep)

### 工作流与智能体(Yapışmalar vs. ajanlar)

- **工作流（Workflow）。**通过预定义代码路径编排 LLM与工具──工程师掌握图──
- **智能体（Agent）。**LLM 动态指挥自己的工具,自自决定步骤――模型掌握图―― kendi kendini belirleme adımları

İkisinde de uygulanabilir bir durum vardır.  İş akışı daha ucuz, daha hızlı, daha kolay çalıştırılır.  Akıllı vücut açık bir sorunu çözebilir, ancak bu sorunu daha zor belirleyebilir.

### 增强型 LLM (Yüksel LLM)

五种模式的基础是:一个LLM 接入三项能力,搜索(检索)、工具(行动)、记忆(持久化)。 herhangi bir API 调用都可以使用它们──

### 5 tane model

1. **提示词链（Prompt chaining）。**调用1'in output is调用2'in input. 调用2'in input. 调用2'in output is 调用2'in input. 调用2'in output is 调用2'in input. 调用2'in output is 调用2'in input. 调用2'in output is 调用2'in input. 调用2'in output is 调用2's input. 调用2's output is 调用2's input. 调用2's output is 调用2's input. 调用2's input. 调用2's output is 调用2's input. 调用2's input. 调用2's input. 调用2's input. 调用2's input.

2. **路由（Routing）。**LLM 选择调调用哪个下游 LLM 或工具── farklı kategoriye uygulanır ve farklı işleme gerektiren durumlara uygundur, örneğin:

3. **并行化（Parallelization）。**Ve oy kullanmak, aynı fikirde kalma, tekrar çoğunluk veya genel sonuçlar toplamı)

4. **编排器-执行器（Orchestrator-workers）。**编排器 LLM 动态决定运行哪些执行器,执行器也是LLM,再综合其输出――智能体循环类似,但编排器不会无限循环――

5. **评估器-优化器（Evaluator-optimizer）。**Bir LLM  önerilen cevap, diğer LLM  değerlendirme.

### 工作流何时优于智能体(Hangi iş akışı ajanları yener)

- **可预测任务（Predictable tasks）。**Eğer bu adımları listeleyebilse, onu listelemek gerekir.
- **成本受限任务（Cost-bound tasks）。**İş akımının adım sayısı sınırlıdır, akıllı vücut kontrolsüz büyüme olabilir.
- **合规受限任务（Compliance-bound tasks）。**Bu yüzden, bir taraftarın, bir tabloyu doğrudan okumak istediklerini, bir tabloyu bir tablo olarak görmektir.

### 智能体何时优于工作流(Agentlerin iş akışlarını yendiği yer)

- **开放式研究（Open-ended research）。**Son adım, sonraki adımdan geri dönmekle bağlıdır.
- **长度可变任务（Variable-length tasks）。**İş saatlerce sürebilir, adım sayısı bilinmiyor.
- **新领域（Novel domains）。**尚不清楚正确工作流时,先探索,后固化──

### 配套的上下文工程 (Kontext mühendisliği arkadaşı)

面向 AI 智能体的有效上下文工程(AI ajanları için etkili bağlam mühendisliği,Anthropic,2025) 相邻学科形式化:200k 窗口是预算,不是容器──需要决定放入什么、何时压缩、何时允许上下文增长──阶段 14 的上下文压缩课详细讨论此事,即本课程重新编号前阶段 14 的第 06 课──

```figure
workflow-chain
```

## 动手实现(Build It)

`code/main.py`Kullanım`ScriptedLLM`实现全部五种工作流模式:

- `prompt_chain(input, steps)`Bu da bir başarı.
- `route(input, classifier, handlers)`:分类 + 分派。
- `parallel_vote(prompt, n, aggregator)`Şöyle bir şey var:
- `orchestrator_workers(task, workers)`:编排器选择执行器。
- `evaluator_optimizer(task, proposer, evaluator, max_iter)`Çeviri geçene kadar.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Her model kendi yollarını yazdırırır. Her model yaklaşık 10-15 kod satırını içerir.

## 实际应用(Use It)

- Çoğu görev doğrudan API kullanır.
- 只有模式确实需要持久状态(LangGraph) 、参与者模型并发(AutoGen v0.4) 或角色模板(CrewAI) 当,才使用框架──
- Hope to use again Claude Code's executive framework (Cloed Code'nin yürütme çerçevesini kullanmak)

## 交付成果(Gemiş Yap)

`outputs/skill-workflow-picker.md`Görevlerin tanımına göre, uygun bir model seçmek, karar vermeye dayalı bir süreç oluşturmak ve akıllı bedenin yollarını yeniden oluşturmak için yeterli iş akımının eksikliği sırasında kullanmak.

## 练习(Eğitimler)

1. 实现带信度值的路由──低于值 -> 升级给人工── 一线支持场景中的值应设在哪里?
2. Çı`parallel_vote`Bir kez daha nasıl bir araya gelebilir?
3. - Ben de .`evaluator_optimizer`改为多臂老虎机(Bandit):跨代保留前2个输出,避免后期的好结果被后期的坏结果覆盖──
4. 组合提示词链与路由:路由器从三条链中选择一条──与单个大提示词方案比较词元成本──
5. 選択するあなたの生産機能, 図出工作流图并統計ステップ── Burada akıllı beden kullanmak gerçekten daha iyi mi?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作流（Workflow） | “预定义流程” | 工程师掌控的 LLM 与工具调用图 |
| 智能体（Agent） | “自主 AI” | 模型掌控图，动态指挥工具 |
| 增强型 LLM（Augmented LLM） | “带工具的 LLM” | LLM + 搜索 + 工具 + 记忆，是基本单元 |
| 提示词链（Prompt chaining） | “顺序调用” | 调用 N 的输出是调用 N+1 的输入 |
| 路由（Routing） | “分类器分派” | 选择由哪条链或哪个模型处理输入 |
| 并行化（Parallelization） | “扇出” | N 次并发调用，通过分块或投票聚合 |
| 编排器-执行器（Orchestrator-workers） | “分派智能体” | 编排器 LLM 动态选择专门 LLM |
| 评估器-优化器（Evaluator-optimizer） | “提议者 + 裁判” | 迭代直到评估器通过，是 Self-Refine 的推广 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic，构建有效智能体（Building Effective Agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents):五种工作流模式──
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):配套学科。
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Bu, bir süreliğine maliyet ödemek için geçerli bir durumdur.
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/): ürünlerin düzenlenmesi- gerçekleştirme­ci modeli
