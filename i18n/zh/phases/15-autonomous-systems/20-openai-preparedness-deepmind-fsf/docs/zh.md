# 开放AI准备度框架与深思前沿安全框架

> 开放AI 准备框架 (v2(2025年4月) 引入研究类别:长程自主性、藏拙性、自主复制与适应、破坏防护措施;它们与跟踪类别 (Tracked Categories) 不一样.跟踪类别会触发能力报告 (Capabilities Report) 和防护措施报告 (Safeguards Report),由安全顾问组审查.

**Type:** Learn
**Languages:** Python（标准库，三框架决策表差异比较工具）, TypeScript
**Prerequisites:** 阶段 15 · 19（Anthropic 负责任扩展政策，Anthropic RSP）
**Time:** 约 45 分钟

## 问题问题问题

第19课详细阅读人类的扩张政策. 本课继续阅读OpenAI和深思的政策,以形成完整认识. 这些三类文件都回答了一个问题:前沿实验室何时暂停模型开发,或为模型设置准入条件.

共同点是:三者都将长程自主性视为值得跟踪的能力类别;都承认欺骗行为;;对齐伪装、藏拙) 是独立的风险类别;有内部评审机构;;不同点是:OpenAI将分为跟踪(强制缓解) 和研究(不自动触发措施);DeepMind将自主性纳入两个领域,而不是单独命名;;实验室使用跟踪与研究关键与中等或第一层和第二层等名称;但能力被归类为哪一类,实际操作后果不同实验室产生的不同.

它们在人类学上可能需要强制缓解,在OpenAI上可能是监测但不触发措施,在深层思维中则是在特定领域跟踪.

## 概念:概念

### 开放AI 准备度框架 v2(开放AI 准备框架 v2,2025 年 4 月)

结构:

- **跟踪类别（Tracked Categories）**报告:触发能力报告 (模型能做什么) 和防护措施报告 (有哪些缓解措施已经准备好) 部署前由安全顾问组审查.
- **研究类别（Research Categories）**实验室正在跟踪但尚未承诺具体缓解措施的模型能力──包括长程自主性 (长程自主性) 藏拙 (拙) 自主复制与适应 (自主复制和适应) 破坏防护措施 (破坏防护措施) 破坏保障措施 (破坏保障措施) 

关键表述是:研究类别不会自动触发缓解措施.政策使用潜在的缓解措施.

### 深思前沿安全框架 v3(深思边界安全框架 v3,2025年9月;2026年4月17日加入跟踪能力等级)

结构:

- **关键能力等级（Critical Capability Levels，CCL）**网络安全网络安全网络安全网络操作 机器学习研发 (ML研发) 及探索性失与齐轨道的自主性不是独立领域,而是进入机器学习研发和网络安全中.
- **跟踪能力等级（Tracked Capability Levels）**:2026年4月新增的更细分类――具体例:机器学习研发自主性 1 级 = 以相比人类 + AI 工具有竞争力的成本,完全自动化 AI 研发流线――
- **欺骗性对齐监控（Deceptive alignment monitoring）**具体承诺对工具推理滥用进行自动监控.

支持这一做法的论点是:没有领域的自主性,只是能力而不是风险;反方论点是:跨领域自主性是一种框架,应明确命名的元风险.

### 三者的共同点 (三者共点)

- 内部安全顾问组(分别称为人类SAG、OpenAISAG、深思熟虑内部委员会) ・在高能力模型部署前进行评审――
- 明确将欺骗性对齐或对齐伪装列为一类风险.
- 按声明频率持续维护的产出 基于人类:前沿安全路线图、风险报告 开放AI:能力报告与防护措施报告 深思:FSF 更新周期) ⋅
- 承认仅依赖监控的防御存在上限. 深思明确表示:自动监控从长期看将不再充分.

### 三者的分歧 (分歧)

- **Anthropic**在3.0中删除暂停承诺;AI R&D-4 值是明确命名的下一道关卡──
- **OpenAI**区分跟踪类别与研究类别;研究类别 (包括长程自主性) 不会自动触发关卡.
- **DeepMind**通过追踪能力等级进一步细分.

### 藏拙:让三种框架都更复杂的能力(沙包:一个特殊的能力,使三个都复杂)

藏拙(沙包,即模型在评估中策略地隐真实能力,故意表现不佳) 属于OpenAI的研究类别.

如果模型在评估中存在不良,所有框架都会低估其对能力值的实际水平.

### 政策阅读技能 (政策阅读技能)

- 定位:你关心的每一个能力,都应能在政策中找到.
- 分类:它属于跟踪类别 (?? 触发缓解措施),还是研究类别 (?? 追但不触发措施)?OpenAI 明确使用这些名称;人类和深思有各自的应对类别.
- 更新频率:政策是否根据公布的时间表更新,还是仅在特定事件发生后更新?明确承诺更新频率,约束更强.
- 独立性:外部评审是强制要求还是可选项?人类与阿波罗和美国人工智能安全研究所合作;开放AI与METR合作;深思主要依赖于内部SAG──

```figure
a5-tracked-vs-research
```

## 动手使用(使用它)

`code/main.py`实现一个小型决策表差异比较工具――给出一种能力――自主性,欺骗性,自动化研发,网络攻击能力升级等),它将输出三个政策,分别对该能力分类如何进行处理,以及将触发哪些缓解措施――它是阅读辅助工具,而不是政策工具――

## 交付成果(发送它)

`outputs/skill-cross-policy-diff.md`以三种框架为参考,针对特定能力产生跨政策比较.

## 练习(练习)

1. 运行`code/main.py`❖至少选择两项能够对照源文档进行核实的能力,确认差异比较工具的出口与政策一致性.

2. 完整阅读OpenAI 准备度框架 v2――找出每个研究类.

3. 完整阅读深思FSF v3,以及2026年4月的跟踪能力等级更新.

4. 藏不错属于OpenAI的研究类别.设计一种评估,迫使藏不错的模型表现出其真实能力.

5. 针对一个具体能力 (自行选择) 比较三份政策.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 准备度框架（Preparedness Framework） | “OpenAI 的扩展政策” | PF v2（2025 年 4 月）；区分跟踪类别与研究类别 |
| 跟踪类别（Tracked Category） | “强制缓解” | 触发能力报告与防护措施报告；由 SAG 评审 |
| 研究类别（Research Category） | “仅监测” | 跟踪但不自动触发缓解措施；包括长程自主性 |
| 前沿安全框架（Frontier Safety Framework） | “DeepMind 的扩展政策” | FSF v3（2025 年 9 月）加上跟踪能力等级（2026 年 4 月） |
| 关键能力等级（CCL） | “Critical Capability Level” | DeepMind 各领域的阈值（化生放核、网络安全、有害操纵、机器学习研发） |
| 机器学习研发自主性 1 级（ML R&D autonomy level 1） | “研发自动化” | 以有竞争力的成本完全自动化 AI 研发流水线 |
| 藏拙（Sandbagging） | “策略性表现不佳” | 模型在评估中故意表现不佳；属于 OpenAI 研究类别 |
| 工具性推理（Instrumental reasoning） | “手段与目的推理” | 推理如何实现目标；是 DeepMind 监控的对象 |

## 延伸阅读(进一步阅读)

- [OpenAI — 更新准备度框架（Updating our Preparedness Framework）](https://openai.com/index/updating-our-preparedness-framework/) v2 公告
- [OpenAI — 准备度框架 v2 PDF（Preparedness Framework v2 PDF）](https://cdn.openai.com/pdf/18a02b5d-6b67-4cec-ab64-68cdfbddebcd/preparedness-framework-v2.pdf) 完整文档――
- [DeepMind — 加强前沿安全框架（Strengthening our Frontier Safety Framework）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/) FSF v3 公告──
- [DeepMind — 更新前沿安全框架（Updating the Frontier Safety Framework，2026 年 4 月）](https://deepmind.google/blog/updating-the-frontier-safety-framework/) 新增跟踪能力等级
- [Gemini 3 Pro FSF 报告（Report）](https://storage.googleapis.com/deepmind-media/gemini/gemini_3_pro_fsf_report.pdf)FSF风险报告的例子――
