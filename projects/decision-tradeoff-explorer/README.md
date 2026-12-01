# 决策权衡探索器（Decision Tradeoff Explorer）

帮助社区团队使用用户提供的评估标准表与佐证说明来比较实际项目方案。应用显式约束、加权评分和敏感性分析，保持缺失值可见，并导出交互式 HTML 决策看板与可复用的决策记录。

仅使用标准库。共四个阶段，约八小时。评分器会直接测试 TypeScript 实现。

## 构建项目

1. [声明方案与佐证材料](stages/01-declare-evidence/docs/en.md)
2. [计算可比较的评分](stages/02-normalize-and-score/docs/en.md)
3. [探索敏感性与支配关系](stages/03-sweep-preferences/docs/en.md)
4. [导出选定的决策场景](stages/04-export-board/docs/en.md)

```bash
python3 scripts/project_test.py decision-tradeoff-explorer --init /tmp/decision-tradeoff-explorer-work
python3 scripts/project_test.py decision-tradeoff-explorer --stage 1 --path /tmp/decision-tradeoff-explorer-work --strict
python3 scripts/project_test.py decision-tradeoff-explorer --all --solution --strict
```

在你完成实现之前，全新的起始代码会失败。运行参考解答绝不会发放学习者完成证书。

## 运行自己的决策分析

```bash
cd projects/decision-tradeoff-explorer/solution
node --experimental-strip-types cli.ts fixtures/exhibition.json /tmp/decision-board
python3 -m http.server 8123 --directory /tmp/decision-board
```

打开 localhost:8123，调整某项标准的权重，选择一个符合条件的方案并下载 decision-record.json。检查完成后停止临时服务器。CLI 执行完毕后会自行退出；预览服务器是一个单独启动的显式命令。需要 Node 22.18+。

输入模式和精确的公开函数契约位于各阶段文档中。评分采用固定且显式声明的取值范围以及非负归一化权重。缺失值始终保持可见，即使该标准的权重为零，缺失也会使方案失去入选资格。约束是硬性限制。平局按 ID 排序。未知值绝不会静默插补。

导出的 CSV 保留每一条原始来源说明。第 1 版 JSON 包含完整的决策输入和选定权重，因此其他程序可以通过 `score({criteria:receipt.criteria,options:receipt.options},receipt.weights)` 重新计算结果。HTML 下载保留当前用户选定的场景。浏览器不执行任何网络请求，只对预设或用户提供的凭据进行评分；它不会推断真实偏好，也不会替用户作决策。

[Node TypeScript 支持](https://nodejs.org/api/typescript.html)说明了原生的类型剥离运行时。

## 完成凭据

```bash
python3 scripts/project_test.py decision-tradeoff-explorer --all --path /tmp/decision-tradeoff-explorer-work --strict --report /tmp/decision-tradeoff-explorer-result.json
```

本地报告是未签名的自我申报凭据。可编辑交互图计算的是示例数值；命令行程序运行的才是真实实现。
