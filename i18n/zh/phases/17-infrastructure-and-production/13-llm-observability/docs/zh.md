# 士可观测性技术选型(士可观测性堆选择)

> 2026年可观测性(可观测性) 市场分为两类――开发平台LangSmith、Langfuse、Comet Opik 将监控与评估、提示词管理、会话回放打包;网关/埋点工具Helicone、SigNoz、OpenLLMetry、Phoenix 专注遥测――Langfuse 核心采用MIT许可,开源平衡好,云端每月免费50K事件――Phoenix 原生支持OpenTelemetry,他使用弹性许可证 2.0,可适用于漂移/RAG视觉,不是持续生产后端――Arize AX 通过零拷贝冰berg/Parket集成,称分比可便化测量生产追踪100倍――LkeySmith/ClickClickClickClickClick 网页面,基于软件/Language 网页面的用户格式,可自定义,可供使用,但可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,可追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,追踪,

**Type:** Learn
**Languages:** Python (标准库，简化追踪采样模拟器)
**Prerequisites:** 阶段 17 · 08（推理指标，Inference Metrics）、阶段 14（智能体工程，Agent Engineering）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 区分捆绑评估,提示词,会话的开发平台,与仅提供追踪和标志的网关/遥测工具.
- 将Langfuse、LangSmith、Phoenix、Arize AX、Helicone、Opik 六种主要工具映射到许可、价格和优势场景――
- 解释如何使用OpenTelemetry 连接网关工具与独立评估平台.
- 指出2026年成本差异:Arize AX 零拷贝与一体化数据摄取,差距约为100倍.

## 问题背景问题

你交付能工作的LLM功能,但看不到提示词失败、工具循环、延迟退化、成本突增或提示词缓存命中中率──搜索LLM可观测性得到八种工具,都声称解决了相同的问题,价格却分为三档──

它们不是相同的问题. 长史密斯回答了 这次的长图运行为是什么失败的. 尼克斯回答了RAG流水线是否漂移.

选型看四个维度:技术(长链、原始 SDK、多服务商) 许可接受范围(仅MIT、接受弹性、商业也可以) 预算(免费、$100/月、$需要的,可选的,不需要的)

## 核心概念 (概念)

### 两类工具 (两类工具)

**开发平台（Development platforms）**将可观测性与评估、提示词管理、数据集版本管理、会话回放整合――你可以做实验、查看哪种提示词有效、使用数据集比较新提示词与过去优胜者的回归表现,包括兰格斯密,兰格斯、点观念――

**网关/遥测工具（Gateway/telemetry tools）**为推调用埋点,记录提示词、响应、词元、延迟、模型、成本,包括机、SigNoz、OpenLLMetry、Phoenix──功能精简,可通过OpenTelemetry 组合独立评估工具──

### 长:开源平衡(长  OSS平衡)

- 核心采用Apache/MIT许可,可通过Docker自托管.
- 云端免费档 每月50万事件,团队付费档 29美元/月.
- 提供评估,提示,管理,追踪,数据集,对四个开发平台的能力进行合理覆盖.
- 优势场景:需要LangSmith级功能,但必须自主管理或保持开源许可.

### 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize) 城 (Arize)

- 弹性许可证2.0,自托管简单――
- 擅长RAG 和漂移可视化,嵌入空间散点图等功能.
- 并非为持久生产后端设计,主要用于可观测性开发期.
- 优势场景:RAG 流水线开发、漂移调试,生产时搭配独立网关──

### 化方案 (化方案)

- 商业产品,通过冰山/公园 零拷贝集成数据湖.
- 声称大规模下降比数据犬级一体化可观测性便宜约100倍――原理是追踪存入自己S3 上的公园,Arize 直接读取――
- 优势场景:每天 >10M 追踪,已有数据湖,需要LLM 专业仪表盘但不想支付数据库价格

### 长链/长图 优先(长史密斯  长链/长图先)

- 商业产品,39美元/月,只有企业能自托管.
- 在LangChain和LangGraph中属同类最佳;不用两者时吸引力较低.
- 优势场景:团队确定使用LangChain,且愿意付费.

### 机:基于代理的最小可行方案 (基于代理的最小可行方案)

- 将`OPENAI_API_BASE`改为直升机代理,15-30 分钟完成配置.
- 许可,每月免费100K 请,付费20美元/月起.
- 包含故障转移,缓存,速度限制,也充当网关.
- 智能体和多步骤追踪深度较弱――
- 优势场景:快速起步,单一技术应用,需要网关与可观测性一体化.

### 开源开发平台 (Opik)  OSS开发平台

- 亚帕奇2.0,完全开源.
- 功能类似于长,延续彗星体系.
- 优势场景:已使用彗星的 ML 团队,希望在同一界面获得LLM可观测性──

### 标签:开放电信 优先的完整APM(标签 开放电信-第一完整APM)

- 通过OpenTelemetry同时处理一般应用性能监控 (APM) 和LLM.
- 优势场景:统一服务与LLM调用可观测性

### 连接层:OpenTelemetry 与 GenAI 语义约定(接:OpenTelemetry + GenAI语义公约)

开通电信在2025年底发布了GenAI语义约定,包括`gen_ai.system`,我知道.`gen_ai.request.model`,我知道.`gen_ai.usage.input_tokens`◊消费 电气设备可互操作,正在形成的生产模式是:

1. 每次LLM调用发出符合GAI规定的 OTel.
2. 路由到直升机 / 港口关,支持日常工作.
3. 果公司的公司,
4. 归档到冰山 数据湖,使用Ariz AX或DuckDB长期分析.

### 陷:在错误层埋点 (陷:在错误层上使用仪器)

在智能体框架内埋点,例如添加LangSmith 追踪,会合该框架. 在HTTP/OpenAI SDK层通过OpenLLMetry或网关埋点,则具有可移植性.

### 采样:不能保留全部内容

每天 > 1M 请求时,全量追踪保留成本超过 LLM 调用本身.

### 应记住的数值 (你应该记住的数字)

- 长 免费云档:50K事件/月。
- 长史密斯:39美元/用户/月。
- 机 免费档:100K 请求/月。
- 亚里兹AX宣称:规模化时比一体化方案便宜约100倍.
- 开通电气技术技术技术有限公司 约定于2025年发布,2026年广泛采用.

```figure
i4-otel-glue
```

## 实际应用 (使用它)

`code/main.py`模拟每天1M 追踪全量采集采样采样加错误保留策略的表现,报告存储成本和各自丢失的信息――

## 交付成果(发送它)

本课产出发 `outputs/skill-observability-stack.md`△根据技术、规模,预算和许可策略选择工具组合.

## 练习(练习)

1. 使用LangChain的团队需要开源可观测性,在Langfuse和Opik中选择并论证.
2. 每天5M 追踪,达达特og 报价15万美元/月,计算Ariz AX 亏损平衡点.
3. 设计组织规范中每次LLM调用必须包含的OpenTelemetry GenAI属性集.
4. 论证城 单独用于生产是否足够,何时不足?
5. 机可用吗? 价格为100秒?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| OpenLLMetry | “LLM 的 OTel” | LLM 的开源 OpenTelemetry 埋点 |
| GenAI 语义约定（GenAI conventions） | “OTel 属性” | LLM 调用的标准 OTel 属性名 |
| LangSmith | “LangChain 可观测性” | 与 LangChain 生态整合的商业平台 |
| Langfuse | “开源 LangSmith” | MIT 开源，功能相似 |
| Phoenix | “Arize 开发工具” | OpenTelemetry 原生开发/评估平台 |
| Arize AX | “规模化可观测性” | 商业零拷贝 Iceberg/Parquet 可观测性 |
| Helicone | “代理可观测性” | 收集 LLM 遥测的 HTTP 代理，附带网关能力 |
| Opik | “Comet 的 LLM 工具” | Comet 的 Apache 2.0 开源开发平台 |
| 会话回放（Session replay） | “重新运行追踪” | 回放包含工具调用的完整智能体会话 |
| 评估（Eval） | “离线测试” | 在标注数据集运行候选模型或提示词 |

## 延伸阅读(进一步阅读)

- [SigNoz：2026 年主要 LLM 可观测性工具](https://signoz.io/comparisons/llm-observability-tools/)
- [Langfuse：Arize AX 替代方案分析](https://langfuse.com/faq/all/best-phoenix-arize-alternatives)
- [PremAI：配置 Langfuse、LangSmith、Helicone、Phoenix](https://blog.premai.io/llm-observability-setting-up-langfuse-langsmith-helicone-phoenix/)
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Arize Phoenix 文档](https://docs.arize.com/phoenix)
- [Helicone 文档](https://docs.helicone.ai/)
