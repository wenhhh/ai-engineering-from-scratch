# 上游同步第 14 批：执行框架、邮件、结构守卫与故障切换网关

固定上游：`c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。日期：2026-10-06。分支：`translation/zh-cn-full`。本批按四项目节奏完成内容汉化，未推送或部署。

## 内容范围与计数

| 项目 | 完整文档 | 起始提示 | 实际交互图 | 变更文件 |
|---|---:|---:|---:|---:|
| 执行框架评测台 `harness-bench` | 5 | 0 | 4 | 9 |
| 邮件分流审阅台 `inbox-triage-desk` | 5 | 4 | 4 | 14 |
| JSON 结构输出守卫 `json-schema-output-guard` | 6 | 4 | 4 | 18 |
| 支持故障切换的网关 `llm-gateway-with-fallbacks` | 5 | 0 | 4 | 9 |
| 合计 | 21 | 8 | 16 | 50 |

29 份 Markdown 全文翻译并通过结构检查。四份元数据、13 份源码中的帮助／说明／HTML 文案完成汉化，四个 JavaScript 文件的 16 个计算器保留原算法。没有用摘要替代正文。代码块、链接、公开接口、错误值、规则短语、模型提示、样本与测试断言保留；邮件 .eml 模板保留原有序列化内容，并在 README 与源码中解释。网关文档明确响应上限最低为 1 字节，Location 属于响应头。

新增登记 148 条项目文件凭据，其中 144 条属于项目目录、4 条属于图表文件。实际有内容汉化变化的文件为 50 个。24 份历史 GIF／PNG／JSON 录屏材料原样保留，不能算作新中文录屏。原 727 条内容记录全部未变；新增后共 875 条，其中实践项目文件 658 条，MCPA 课程／评估／支持材料合计 217 条。项目内容进度为 **18/48，剩余 30 项**。

## 真实执行验证

| 项目 | 固定上游 | 最终译版 | 跳过 |
|---|---:|---:|---:|
| `harness-bench` | 32 通过 | 32 通过 | 0 |
| `inbox-triage-desk` | 28 通过 | 28 通过 | 0 |
| `json-schema-output-guard` | 32 通过 | 32 通过 | 0 |
| `llm-gateway-with-fallbacks` | 35 通过 | 35 通过 | 0 |
| 合计 | 127 | 127 | 0 |

验收按最终配对统计为 254 次阶段测试执行，其中 Go 为 134 次。中间重复预跑不叠加到验收总数。Go 使用上轮已验证的仓库隔离工具链，Node v24.21.0、Python 3.11.2；不修改系统安装或全局配置。所有测试为 solution 模式，certificateEligible=false。本批没有重新执行全新学习者初始化失败、重复初始化保留修改的专项检查，四项已单独登记待验证。

16 种命令行情景、两版共 32 次执行完成比较，覆盖不同调用预算、实际回环故障切换、拒绝远程明文 HTTP、邮件 Unicode／仅 HTML／空目录、结构修复接受／耗尽／无效 JSON／未知属性／超大响应。标准输出、错误输出、JSON 和 .eml 逐字节一致；HTML 仅逆转登记的展示文案后逐字一致。两次 Go 网关演示各实际启动本地回环主服务、备用服务和代理，观察到 HTTP 200、两次尝试、备用服务响应，随后关闭服务器。

执行框架原创夹具的基线为 1/3（3 次调用）、错误重试为 2/3（4 次调用）、补充证据为 3/3（3 次调用）；这是人为设计的教学输出，不代表模型实测优劣。初次自编对照器误读 Name 字段，在实际字段 Harness 处停止；只修正对照器后，完整 32 次比较通过，没有改应用代码或样本答案来迁就检查。

[可复核执行包](validation/2026-10-06-batch14.json)保存八份原始阶段报告、八份执行日志、32 次 CLI 的标准流与完整文本产物，以及最终源文件摘要。它们已纳入版本库，后续不必只依赖 .git 下的临时文件。工具链来源见[已封存的运行报告](RDC_RUNTIME_VERIFICATION_2026-10-06.md)。

## 构建、回归与保留的告警

全站构建与项目严格构建退出 0。Node 全量回归 429 项通过；Python 回归 195 项通过，不含书籍模块。新增图表／导出测试 35 项，新增本批内容与执行凭据测试 13 项；此前运行凭据另有 7 项回归。测试实际调用原版与译版计算器，对比控件、机器键、默认输入、边界输入和错误行为，并检查 HTML 转义、真实 .eml 草稿及未发送标记。

git diff --check 对本批源差异报告四处 trailing-whitespace，退出 2，均为邮件四阶段元信息第 7 行保留的双空格 Markdown 硬换行；固定上游对应行也采用双空格。没有将这项检查宣称为零告警。严格 Markdown 内容结构检查通过。未通过删除命令、改断言或清理用户工作区制造全绿结果。

## 图表边界与其他未完成项

邮件图表的 ASCII 单词边界、UTF-16 偏移与 Python 的 Unicode 单词边界、字符索引不同；emoji 前缀时分别返回 3 与 2，中文邻接也可能改变命中情况。JSON 结构守卫图是固定对象的简化计算器，未执行完整递归、字节上限或实际修复循环，结构预检顺序也与完整实现不同。两项差异均在测试中复现，已在对应正文及图注明示，原算法不改，保持 unresolved 状态。

可选 Strands 与 LangChain SDK 仍未验证。未进行浏览器逐页布局／视觉验收、新中文录屏、书籍构建、全量训练、真实模型质量评估、云服务认证、邮件发送、原生桌面操作、外部规范重新核实或部署。历史 MCPA 答案键、Strands 图表及更早 Unicode 问题保持原有状态。

## 保存与接续

先完成上轮独立运行凭据的正式提交 64c0541f，封存此前已执行的 214 次测试与 8 个编译后演示场景；本轮封存动作没有算作重新执行，并纠正旧草稿对分布式演示分母的描述：4 条评估、3 条正确、执行完整。旧报告 worktree 中已有的大量暂存删除保持原状。

本批源提交：

- `bf6549b9` feat(project): translate harness-bench into Chinese
- `51ceb6d5` feat(project): translate inbox-triage-desk into Chinese
- `eb3fb1a3` feat(project): translate json-schema-output-guard into Chinese
- `e22bf89f` feat(project): translate llm-gateway-with-fallbacks into Chinese
- `cfa998df` test(i18n): protect batch14 contracts and execution evidence

提交不包含四份预期生成差异：site/data.js、site/sponsors.html、site/certifications.html、site/lesson.html。没有远端推送或部署。

下一批：local-model-eval-harness、mcp-at-scale、meeting-notes-to-actions、memory-server。入口为 `projects/local-model-eval-harness/README.md`。继续以四项目为一批，先核对主分支、当前暂存区及本批凭据，不触碰旧隔离报告 worktree 的暂存删除。运行时验证、学习者流程、中文录屏与视觉验收分开处理。
