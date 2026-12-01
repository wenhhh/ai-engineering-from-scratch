---
id: ai-governance
title: 透明卡、数据溯源、法规与模型福利
code: CP
subtitle: 欧盟 AI 法案时间线、四大监管体系、三类透明卡、AB 2013 字段、模型福利期望值与外部评估机构。
hue: 30
sources: phases/18-ethics-safety-alignment/19-model-welfare-research, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea, phases/18-ethics-safety-alignment/26-model-system-dataset-cards, phases/18-ethics-safety-alignment/27-data-provenance-training-governance, phases/18-ethics-safety-alignment/28-alignment-research-ecosystem
source_hash: 96dcbbdf572f3a15
---

## 欧盟 AI 法案时间线
type: flow
from: phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/code/main.py

1. **2024 年 8 月 1 日**: 欧盟《AI 法案》正式生效。
2. **2025 年 2 月 2 日**: 禁止类实践与 AI 素养要求开始适用。
3. **2025 年 8 月 2 日**: GPAI 与治理义务条款开始适用。
4. **2025 年 7 月 10 日**: GPAI 行为准则发布，共 3 章 12 项承诺。
5. **2025 年 12 月 17 日**: 第 50 条透明度准则首稿发布。
6. **2026 年 8 月 2 日**: 全面适用，第 50 条透明度义务与处罚生效。
7. **2027 年 8 月 2 日**: 存量 GPAI 与嵌入式高风险系统适用。

## 四大监管体系横向对比
type: comparison
span: 2
from: phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md

| 对比维度 | 欧盟（EU） | 美国（US） | 英国（UK） | 韩国（Korea） |
|---|---|---|---|---|
| 主管机构或法律 | 欧盟 AI 法案 | NIST 辖下 CAISI | AI 安全研究所 | AI 基本法 |
| 关键日期 | 2024 年 8 月 1 日生效 | 2025 年 6 月更名 | 2025 年 2 月更名 | 2026 年 1 月生效 |
| 监管姿态 | 严格，按风险分级 | 促进增长导向 | 聚焦狭义安全问题 | 由 MSIT 主导推进 |
| 核心义务 | 风险分级与第 50 条标识 | 标准制定与技术创新 | 前沿能力安全评估 | 境外 AI 企业须设本地代表 |
| 补充细节 | 最高罚 1500 万欧元或 3% | 各州填补联邦监管空白 | 开源了 Inspect 框架 | 整合 19 项 AI 法案 |
| 监管风向信号 | 隐私关联监管的参照标杆 | 减少部署前强制评估 | 淡化偏见与言论自由措辞 | 第 12 条设 MSIT 辖下 AISI |

## 欧盟 AI 法案风险分级
type: concepts
from: phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md

- **禁止类（第 5 条）**: 社会信用评分、公共场所实时远程生物特征识别。
- **高风险类（附件 III）**: 就业、教育、信贷、执法、司法与移民领域。
- **高风险义务**: 合规性评估、风险管理、日志记录与透明度。
- **GPAI**: 所有通用 AI 提供方自 2025 年 8 月 2 日起承担合规义务。
- **系统性风险 GPAI**: 训练算力超过 1e25 FLOP，估计涉及 5-15 家机构。
- **有限风险类**: 第 50 条要求对 AI 生成内容施加标识。
- **行为准则章节**: 透明度与版权章节约束所有 GPAI；安全与安保章节约束系统性风险 GPAI。

## 透明卡覆盖范围
type: architecture
from: phases/18-ethics-safety-alignment/26-model-system-dataset-cards/docs/en.md, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/docs/en.md

```arch
node | prov | 1,1 | 数据溯源 | AB 2013、TDM 选择退出 | store
node | sheet | 2,1 | 数据表单 | Gebru et al. 2018
node | model | 3,1 | 模型卡 | Mitchell et al. 2019 | model
node | sys | 4,1 | 系统卡 | 模型与安全栈
node | dcard | 2,2 | 数据卡 | 远景、潜望、微观三层
node | reg | 4,2 | GPAI 准则 | 透明度章节
edge | prov | sheet | 上游
edge | sheet | model | 准确性
edge | model | sys | 部署
edge | sheet | dcard | 分层
edge | reg | model | 要求
```

## 运行课程代码
type: command-table
from: phases/18-ethics-safety-alignment/19-model-welfare-research/code/main.py, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/code/main.py, phases/18-ethics-safety-alignment/26-model-system-dataset-cards/code/main.py, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/code/main.py, phases/18-ethics-safety-alignment/28-alignment-research-ecosystem/code/main.py

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (L19) | 输出每项干预措施的期望值 EV 及 INVEST/skip 结论 |
| `python3 code/main.py` (L24) | 输出监管时间线 `TIMELINE` |
| `python3 code/main.py` (L26) | 输出模型卡、数据表单与系统卡示例 |
| `python3 code/main.py` (L27) | 输出 12 项 AB 2013 摘要清单 |
| `flag_followups(summary)` | 列出各字段触发的后续合规义务 |
| `render_markdown(summary)` | 对空缺字段输出 `(missing)` 标记 |
| `python3 code/main.py` (L28) | 输出五家机构的 `ECOSYSTEM` 生态图谱 |

## AB 2013 第 3111(a) 条字段清单
type: annotated-code
lang: python
from: phases/18-ethics-safety-alignment/27-data-provenance-training-governance/code/main.py, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/docs/en.md

```python
AB_2013_FIELDS = [
    "sources_or_owners",                            # 第 1 项：来源或所有方
    "how_dataset_furthers_intended_purpose",        # 第 2 项：数据集如何支持预期用途
    "number_of_data_points (or range)",             # 第 3 项：数据点数量或范围
    "types_of_data_points (label types or general characteristics)",  # 第 4 项：数据类型或特征
    "purchased_or_licensed (Y/N)",                  # 第 6 项：是否购买或获授权
    "cleaning_processing_or_modification_description",  # 第 9 项：清洗、处理与修改说明
    "dates_first_used_during_development",          # 第 11 项：开发期间首次使用日期
    "uses_synthetic_data_generation (Y/N)",         # 第 12 项：是否含合成数据，相对数据表单新增
]
# 第 5 项版权标记：遵守欧盟 TDM 选择退出机制
# 第 7 项个人信息标记：触发加州 CPRA 义务
# 第 8 项汇总消费者信息，第 10 项数据采集时间段
```

## 模型福利期望价值计算
type: annotated-code
lang: python
from: phases/18-ethics-safety-alignment/19-model-welfare-research/code/main.py

```python
def ev(intervention, scenario):
    return (intervention.benefit_if_welfare_matters
            * scenario.moral_patienthood_probability
            - intervention.cost_usd_per_conversation)
verdict = "INVEST" if v > 0 else "skip"   # 仅当 EV > 0 时值得投入
Intervention("end-conversation on extreme edge cases", 0.002, 1.0)
Intervention("shutdown deployed model", 1000.0, 2.0)
Scenario("low moral-patienthood probability", 0.01)
Scenario("high moral-patienthood probability", 0.50)
```

## 关键数字参考
type: defaults
from: phases/18-ethics-safety-alignment/19-model-welfare-research/code/main.py, phases/18-ethics-safety-alignment/26-model-system-dataset-cards/docs/en.md, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/docs/en.md, phases/18-ethics-safety-alignment/28-alignment-research-ecosystem/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 结束对话干预成本 | 0.002 | 第 19 课代码中单次对话的美元成本 |
| 道德受动者概率 p | 0.01 | 中等 0.10，高概率 0.50 |
| 含伦理考量的模型卡比例 | 0.3% | Hugging Face 审计，Oreamuno et al. 2023 |
| 详尽卡片带来的下载提升 | up to 29% | Liang et al. 2024 研究结论 |
| AB 2013 公示起始日 | January 1, 2026 | 适用于 2022 年 1 月 1 日及之后发布的系统 |
| 热门来源新增限制比例 | about 25% | 2023 -> 2024 年变化，Consent in Crisis |
| MATS 项目规模 | 527+ researchers | 产出 180+ 篇论文，h-index 47 |
| MATS 校友流向安全领域比例 | ~80% | 2025 年前校友统计 |

## 故障排查
type: troubleshooting
span: 2
from: phases/18-ethics-safety-alignment/27-data-provenance-training-governance/docs/en.md, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/code/main.py, phases/18-ethics-safety-alignment/26-model-system-dataset-cards/docs/en.md, phases/18-ethics-safety-alignment/19-model-welfare-research/docs/en.md, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md, phases/18-ethics-safety-alignment/28-alignment-research-ecosystem/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 收到从模型权重中擦除数据的请求 | 权重无法做外科手术式精准擦除 | 在采集阶段即做好合规；遗忘训练仅部分有效 |
| 数据集包含个人信息 | 命中 AB 2013 第 7 项 | 履行加州 CPRA 合规义务 |
| 数据集包含受版权保护材料 | 命中 AB 2013 第 5 项 | 尊重欧盟 TDM 选择退出信号 |
| 透明卡声明缺少佐证 | 卡片本身只是一纸文字声明 | 补充可验证凭证（如 Laminator） |
| 模型福利自述随提问方式变化 | 自述会迎合用户预期 | 改用行为测试、模型生物与内部探针 |
| 实验室自行评估自家模型 | 存在结构性利益冲突 | 引入独立第三方外部评估机构 |
| 业务部署跨越多个司法管辖区 | 各地法规要求宽严不一 | 按最严格标准合规（通常为欧盟 AI 法案） |
| 模型卡仅有占位符文本 | 关键评估章节薄弱 | 补充按子群拆分的定量分析数据 |

## 各类透明卡适用场景
type: tips
from: phases/18-ethics-safety-alignment/26-model-system-dataset-cards/docs/en.md

- 使用模型卡（Model Card）记录模型：预期用途、影响因素、指标与分层分析。
- 使用数据表单（Datasheet）记录数据：动机、构成、采集、标注、用途、分发与维护。
- 面向不同读者时用数据卡（Data Card）：非专家看宏观层，审计员看微观层。
- 记录部署系统时用系统卡（System Card）：安全防护、提示注入防御、数据外泄检测与事件响应。
- 补充可持续发展字段，披露碳排放、水耗与算力能耗足迹。

## 缩写词表
type: glossary
from: phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/docs/en.md, phases/18-ethics-safety-alignment/28-alignment-research-ecosystem/docs/en.md

- **GPAI**: 通用人工智能（General-Purpose AI），即大型基础模型。
- **CAISI**: 人工智能标准与创新中心，由美国 AISI 更名而来。
- **MSIT**: 韩国科学技术信息通信部，负责监管韩国 AISI。
- **TDM**: 文本与数据挖掘，欧盟版权指令中附带选择退出权的例外条款。
- **CPRA**: 加州隐私权法案，由 AB 2013 第 7 项触发。
- **MATS**: 机器学习对齐与理论学者项目，核心导师制与人才输送管道。
- **METR**: 模型评估与威胁研究机构，专攻基于任务的能力评估。
- **选择退出信号**: `robots.txt`、C2PA "No AI Training" 与 `TDM.Reservation`。

## 常见问题
type: qa
from: phases/18-ethics-safety-alignment/19-model-welfare-research/docs/en.md, phases/18-ethics-safety-alignment/27-data-provenance-training-governance/docs/en.md, phases/18-ethics-safety-alignment/28-alignment-research-ecosystem/docs/en.md

- **模型福利研究是在主张模型有意识吗？** 不是，它是在道德不确定性条件下做期望价值权衡。
- **Claude Opus 4 与 4.1 上线了什么特性？** 它们在极端边缘情况下可以主动终止对话。
- **什么是“灵性极乐吸引子”？** 两个 Claude 实例自由对话时常收敛到冥想式狂喜状态。
- **合法利益（Legitimate interest）需要事先征得同意吗？** 按 2025 年数据保护机构观点，提供选择退出的公开一方内容无需额外征求同意。
- **实验室之外的第三方机构各自负责什么？** Redwood 负责 AI 控制，Apollo 负责欺骗评估，Eleos 负责模型福利评估。
- **为什么需要外部评估？** 多机构制衡结构本身就是质量控制机制。
