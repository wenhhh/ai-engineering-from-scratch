# 托管 LLM 平台(管理的 LLM平台):Bedrock、Vertex AI、Azure OpenAI

> 三家超大规模云服务商 ((Hyperscaler) 采用三种策略――AWS Bedrock 是模型市场,通过同一API提供Claude、Llama、Titan、Stability 和 Cohere――Azure OpenAI通过OpenAI的独家合作,以及提供专用容量预配吞吐量单位(Provisioned Throughput Units,PTU) 开展服务――Vertex AI 以Gemini为先,在长期下文和多模态方面具有最优势――2026年人工分析对相当于L 3.1 405B部署测量:Azure OpenAI 延迟位数约为50 ms,Bed 型约为75 ms;PTU解释了差距,因为专用容量优于按容量决定―― 享快速策略,而谁管理云端产品和财务产品,谁将在此中测量您的能力,而不是使用云端产品的能力.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，成本与延迟的简化比较器)
**Prerequisites:** 阶段 11（LLM 工程，LLM Engineering）、阶段 13（工具与协议，Tools & Protocols）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 描述三种平台策略 (模型市场,独家合作,双子座优先),并为每种策略匹配产品的例子.
- 解释Azure OpenAI预配吞吐量单位 (PTU) 带来什么以及为什么在405B规模下,按需Bedrock的实测延迟通常慢约25 ms──
- 绘制各平台的FinOps 归因能力图:Bedrock应用程序推理资料、Vertex 每团队一个项目、Azure 作用域加 PTU 预留──
- 写出至少两家服务商的策略,解释为什么在2026年,

## 问题背景问题

你选择了Claude 3.7 Sonnet,现在需要提供推理服务. 你可以直接调用Anthropic API,也可以通过AWS Bedrock或网关调用.

更深层次的问题是模型目录. 如果同一个产品需要克劳德·拉玛和双胞胎,就无法从同一处购买全部模型,除非这个入口同时整合了Bedrock、维特克斯和Azure OpenAI.

本课程 关于这些三种投注,以及延迟差距,FinOps 差异和供应商锁定风险.

## 核心概念 (概念)

### 三种策略 (三种策略)

**AWS Bedrock**是模型市场,提供Claude(Anthropic)、Llama(Meta)、Titan(AWS 第一方)、稳定性(图像)、Cohere(嵌入)、Mistral,以及图像与嵌入子目录──它们共用一个API、一套IAM和一个CloudWatch 导出入口──Bedrock的判断是:客户需要选择空间,胜过依赖某个模型──

**Azure OpenAI**采用独家合作策略. 在Azure 数据中心可以使用GPT-4/4o/5o系列,DALL·E、Whisper以及OpenAI模型微调 (细节调整) Azure OpenAI服务目录不包含非OpenAI模型;这些模型属于独立的产品Azure AI Foundry.Azure的判断是:OpenAI将保持前沿地位,而客户希望在这个特定合作关系上获得企业级管控.

**Vertex AI**将双子座放在第一位,其他模型其次――它提供双子座 1.5 / 2.0 / 2.5 Flash 和 Pro,以及第三方模型目录 模型园──Vertex 押注多模态长上下文;双子座的 1M 词元(Token) 上下文是其差异化优势──

### 规模化部署的延迟差距 (规模上的延迟差距)

人工分析 持续开展基准测试――在等效的Llama 3.1 405B 部署中,Azure 使用PTU首词元延迟(Time to First Token,TTFT) 中位数约为50 ms,Bedrock 在共享按需模式下约75 ms──差距并不是AWS的失败,而是容量模式的差异──Azure 销售PTU,为您租用预留 GPU 容量──Bedrock 也提供应对的定制通过,但每单位起价约为21美元/小时,大多数客户仍然使用共享按需容量──

如果产品服务等级协议 (服务级协议,SLA) 要求P99的TTFT < 100 ms,你要么购买Azure PTU或Bedrock提供通量,要么接受默认容量下的波动――

### 预配吞吐量的经济性 (换的吞吐量经济性)

 Azure PTU 是一个预留推算能力. 对于可预测的工作负载,与按需模式相比,最大可节省约70%──每小时费用固定,与流量无关,置时也应为预留费用──亏损平衡点通常在持续利用率上约为40%-60%.

床提供通量的价格为每小时 $21-$根据模型和区域的计算方式, 亏损平衡点约占最高利用率的一半,需要按月承诺使用量.

根据双子座 SKU 销售预配容量,定价随模型和区域变化,公开披露较少.

### 能力:真正的差异所在

**Bedrock Application Inference Profiles**提供了模型市场中最直接的归因方式.`team`,我知道.`product`,我知道.`feature`标签,让所有模型调用都通过该档案;CloudWatch就能按档案分开成本,无需后处理.

**Vertex**归因方式是每个团队一个项目,并为所有资源添加标签. 你将团队建模为 GCP 项目,为每个资源打标签,再使用BigQuery 发票出口 + DataStudio 汇总. 更多工作,但BigQuery 允许你对成本数据执行任意SQL.

**Azure**根据订阅或资源组作用域加标,并将PTU 预留作为一等成本对象.标签来自资源组继承,而不是来自请求,因此请求因需要应用程序见解自定义标标标,或由网关写入请求头.

总体模式是:Bedrock 原生能力最直接,Vertex 借助BigQuery 最灵活;Azure 如果没有埋点,成本最不透明――

### 供应商锁定是2026年风险(锁定是2026年风险)

当一个模型占主导地位时,承诺只使用一个云服务商并没有大障碍. 2026年,前沿模型每月都在变化:这个季度是Claude 3.7,下一个季度是Gemini 2.5,再一个季度是GPT-5――锁定一个平台,就会将自己在三分之二的前沿模型之外.

实践团队采用的模式是:产品关键 LLM 调用至少两个服务商.常见组合是Bedrock加Azure OpenAI:一家提供Claude,另一家提供GPT,通过同一网关进行故障转移.网关会选择最优路径,因此成本增长可以被忽视.

### 数据驻留、BAA与受监管行业 (数据居住,BAA和受监管的行业)

许多地区都提供BAA、VPC端点和防护机制,
提供HIPAA、SOC 2、ISO 27001 和欧盟数据存留,是受监管企业的默认选择.
维特克斯:提供HIPAA、GDPR、按区域数据存储,以及谷歌云的合规体系.

三者都满足基本合规清单. 区别在于数据保留策略,日志处理方式以及滥用监控.

### 应记住的数值 (你应该记住的数字)

- 在Llama 3.1 405B的部署中,TTFT的中位数约为50 ms (使用PTU) ⋅
- 按需模式的TTFT中位数约为75 ms.
- 床提供输出量:每单位 $21-$五十个小时.
-  Azure PTU 亏平衡点:持续利用率约为40-60%.
- 利率高,比按需模式节省70%

```figure
i4-platform-lanes
```

## 实际应用 (使用它)

`code/main.py`在合成工作负载上,比较三种平台,建模按需求与PTU的经济性,TTFT波动和成本归因的精确程度.运行它,查看PTU在哪些情况下划算,以及模型市场覆盖广度何时比TTFT差距更重要.

## 交付成果(发送它)

本课产出发 `outputs/skill-managed-platform-picker.md`◎输入工作负载图像,包括所需模型,TTFT SLA,每日使用量和规范要求,它将推主平台,备用平台以及FinOps埋点方案.

## 练习(练习)

1. 运行`code/main.py`△对于70B级模型,持续利用率达到多少时 Azure PTU比按需模式便宜?
2. 产品需要Claude 3.7 Sonnet 和 GPT-4o――设计双服务商部署:各模型部署到哪个云服务商,前端使用什么网关,故障转移策略是什么?
3. 一位受监管的医疗客户要求BAA、美国东部数据驻留,以及低于100ms的P99 TTFT――选择一个平台,并使用三个具体能力说明理由――
4. 你发现本月Bedrock 账单增长了4倍,而流量没有变化――不使用应用推理资料时,如何找到原因?使用配置档案需要多久?
5. 阅读人类API 和床 定价页面──对于每月100万词元的Claude 工作负载,直接人类API、床按需模式和床提供吞吐量 哪个更便宜?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Bedrock | “AWS 的 LLM 服务” | 覆盖 Claude、Llama、Titan、Mistral、Cohere 的模型市场 |
| Azure OpenAI | “Azure 的 ChatGPT” | 在 Azure 数据中心提供专属 OpenAI 模型，附带企业级管控 |
| Vertex AI | “Google 的 LLM” | 以 Gemini 为先，并通过 Model Garden 提供第三方模型的平台 |
| 预配吞吐量单位（PTU） | “专用容量” | Provisioned Throughput Unit，预留推理 GPU，按小时计费 |
| Application Inference Profile | “Bedrock 打标签” | 按产品记录成本和用量的带标签配置档案，由 CloudWatch 原生支持 |
| Model Garden | “Vertex 模型目录” | Vertex AI 的第三方模型区域，与 Gemini 分开 |
| 至少两家服务商（Two-provider minimum） | “LLM 冗余” | 每条关键 LLM 路径跨 ≥2 家超大规模云服务商运行的策略 |
| 业务伙伴协议（BAA） | “HIPAA 文书” | Business Associate Agreement，处理受保护健康信息（PHI）所必需，三家均提供 |
| 滥用监控（Abuse monitoring） | “日志监视器” | 服务商对提示词和输出执行安全扫描，企业客户可以退出 |

## 延伸阅读(进一步阅读)

- [AWS Bedrock 定价](https://aws.amazon.com/bedrock/pricing/)权威费率表及提供产量定价
- [Azure OpenAI Service 定价](https://azure.microsoft.com/en-us/pricing/details/azure-openai/)经济性及费率表
- [Vertex AI 生成式 AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing)双子座档位及模型园 附加费用──
- [Artificial Analysis LLM 排行榜](https://artificialanalysis.ai/)跨服务商持续开展延迟与吞吐量基准测试
- [The AI Journal：AWS Bedrock 与 Azure OpenAI 的 2026 年 CTO 指南](https://theaijournal.co/2026/03/aws-bedrock-vs-azure-openai/)企业决策框架
- [Finout：Bedrock、Vertex 与 Azure 的 FinOps 对比](https://www.finout.io/blog/bedrock-vs.-vertex-vs.-azure-cognitive-a-finops-comparison-for-ai-spend)并排比较成本归因机制
