# خود برنامه نویسی هوشمند版图(مناظر آژانس کدگذاری مستقل,2026)

> SWE-bench Verified در عرض سه سال از ۴٪ به ۸۰.۹٪ افزایش یافت. همان کلاود سونت ۴.۵ در SWE-agent v1 ۴۳.۲٪ افزایش یافت. در حالت مستقل Cline ۵۹.۸٪: چارچوبی که در اطراف مدل است، به همان اندازه که در حال حاضر با خود مدل است. OpenHands ([[OpenDevin]]) فعال ترین سیستم عامل مجوز MIT است که چرخه کد ACT آن مستقیماً در جعبه انجام حرکات پایتون است، نه JSON.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(مشکل)

 کدام برنامه نویسی هوشمندانه بهترین است                                                                                                                                                                                                                                                          

از سال 2022 تا 2026، صنعت درک می کند که چارچوب های پشتیبانی (Scaffolding) بسیار مهم است، از جمله چک索层,规划器,沙箱,编辑验证循环,反格式,Claude Sonnet 4.5 配 SWE-agent v1, در SWE-bench Verified بدست می آورد 43.2%; همان مدل وارد چارچوب های مستقل Cline, بدست می آورد 59.8%;;

 یکی دیگر از مشکلات این است که، نتایج پایه نزدیک و بعد، ممکن است به عقب رفتن توانایی های واقعی خود را پنهان کند. SWE-bench تایید شده  و نزدیک و، تقسیم مشکل در میان تقسیم بندی ساده ترین وظایف است.

## مفهوم

### 一段话 درک کردن SWE-بینچ ((SWE-بینچ، یک پاراگراف)

SWE-bench(Jimenez 等) با استفاده از带真实修复补丁的 GitHub 问题,要求智能体生成使测试套件通过补丁──SWE-bench Verified(OpenAI,2024) 是人工选的500 题子集,移除模糊和有问题的任务──SWE-bench Pro 是更难的后继,要求10 行以上修改,当前前沿智能体得分为2359%──

### 2022 → 2026 曲线实际展示了什么(چه چیزی منحنی 2022 → 2026 واقعا نشان می دهد)

- **2022**:研究模型在原始 SWE-ベンچ 上约 ~4%──
- **2024**:GPT-4 + Devin 式框架 حدود ~14%
- **2025**:Aider و SWE-agent 中的 کلاود 3.5 / 3.7 سونت  پیشروی تا 40 55% 
- **2026**:Claude Sonnet 4.5 及前沿竞争者在SWE-ベンچ تایید شده 达到7080%+── عصر AI 排行榜实时跟踪──

斜率 از سه منبع متراکم شده در میان خود آمده است: بهتر پایه مدل  Better framework  Better framework  Better framework  Better basis model  Better framework  Better framework  Better basis  Better basis  Better basis  Better basis  Better basis  Better basis  Better basis  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame  Better frame    Better frame    Better                                                                                                                                                                                                                                                                                                                                                          

### CodeAct با JSON 工具调用(CodeAct در مقابل تماس های ابزار JSON)

OpenHands(All-Hands-AI,arXiv:2407.16741,原 OpenDevin) برای انتخاب یک ساختار خاص استفاده می کند:模型不输出由宿主解码执行的JSON工具调用,而输出Python代码,由Jupyter 风格内核在沙箱运行──智能体能在一个动作中遍历文件、串联工具、捕获自身异常──

权衡如下:

- **JSON 工具调用（JSON tool calls）**: هر حرکتی یک دور؛ آسان به بررسی؛ ظرفیت ساخت محدود؛ بطور متذکر، زیرا هر بار استفاده از آن ها از طریق یک دستگاه آزمایشی آشکار است.
- **CodeAct**یک حرکت می تواند یک برنامه کامل باشد؛ می تواند ترکیب شود؛ نیاز به تقویت جعبه است؛ دست های باز با دوکر جدا شده است؛

两种架构都投入生产――CodeAct 在开放平台(OpenHands、smolagents) 主导; JSON 工具调用仍主导执行器受服务商控制的托管服务(Anthropic Managed Agents、OpenAI Assistants)

### چارچوب سال 2026 (تکنیک در منظره سال 2026)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### 支框架为何起主导作用 ((چرا کفش ها برتری دارند))

编程运行是长时程轨迹 (第1课),可靠性跨步骤累积――框架在三个环节提高分数:

1. **检索（Retrieval）**: پیدا کردن فایل هایی که نیاز به خواندن دارند، یک بطری ساده است که نادیده گرفته می شود.
2. **验证器循环（Verifier loop）**:运行测试、读取堆跟踪(Stack trace)并重试,在SWE-bench上能带来10个以上百分点的差异──
3. **故障遏制（Failure containment）**: از اشتباه در زمان گرداندن جعبه شن جلوگیری از آسیب جمع آوری.

### 基准和与真实分布 ((شبیه سازی معیار و توزیع واقعی)

OpenHands نویسندگان و Epoch AI اشاره کردند،SWE-bench Verified 有简单任务尾部:500 题中 161 题只需要12 行修改──高分部分由此驱动──SWE-bench Pro 限定 10 行以上修改,即使前沿系统也只得到2359%──你的生产分布几乎肯定更接近Pro,而不是 Verified──

در این انتخاب، باید از لیست خود برای اصلاح و رفع نقص ها، یک گروه سختی مانند وظایف Pro را انتخاب کنید تا آزمایش کنید.

```figure
a5-scaffold-delta
```

## 实际应用(استفاده کنید)

`code/main.py`در توزیع وظایف کوچک ثابت در مقایسه با دو چارچوب بازی:

1. هر دور انجام یک حرکت**JSON 工具调用**چارچوب
2. هر حرکت می تواند یک بخش کوچک از پایتون را به خارج کند**CodeAct**چارچوب

两者都使用模型(确定性规则),从而将框架差与模型质量分离――输出展示,CodeAct با استفاده از کمتر轮次解决更多任务,代价是单动作影响范围(爆射) بزرگتر――

## 交付成果(باده اش)

`outputs/skill-scaffold-audit.md` کمک به اتخاذ چارچوب پیش از بررسی: بررسی کیفیت آزمون٬ آیا دستگاه های تأیید کننده٬ جداسازی صندوق٬ تناسب با توزیع وجود دارد٬

## تمرینات

1. 运行 `code/main.py` در مجموع یک وظیفه، هر چارچوب چند دور را می گیرد؟

2. 阅读OpenHands 论文(arXiv:2407.16741)。论文认为 CodeAct 在复杂任务上优于 JSON 工具调用。指出论文承认一种失效模式,用一句话说明它何时会主导生产故障。

3. از کمبود积压 انتخاب یک نیاز به跨 دو فایل اصلاح 10 行以上的任务── تخمین پیش رو مدل اتخاذ a) JSON 工具调用、((b) احتمال موفقیت در CodeAct 时端到端, توضیح差──

4. SWE-bench Verified 161 پرونده وجود دارد

5. 阅读 OpenAI介绍 SWE-بینچ Verified,解释移除模糊任务的具体方法,并指出选会遗漏的一类任务

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读( ادامه مطلب)

- [Jimenez 等：SWE-bench](https://www.swebench.com/):原始基准与方法──
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 选子集 چگونه ساخت شود
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741):CodeAct 架构与事件流设计。
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks): واقعاً دنباله دار
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):长时程编程智能体可靠性框架――
