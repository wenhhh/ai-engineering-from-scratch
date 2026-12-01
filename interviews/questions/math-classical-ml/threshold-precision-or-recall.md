---
id: threshold-precision-or-recall
title: 在百分之九十五负样本的数据上选定阈值
card: math-classical-ml
kind: tradeoff
level: 2
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-breadth, screen]
tags: [classification, precision, recall, threshold, imbalance]
minutes: 8
lessons: [phases/02-ml-fundamentals/03-logistic-regression, phases/02-ml-fundamentals/09-model-evaluation]
manuals: []
practice: [logistic-regression]
cheatsheet: [classical-ml]
related: [math-classical-ml/logistic-loss-on-separable-data, math-classical-ml/negative-r-squared]
updated: 2026-11-03
---

一个二分类器在 95% 都是负样本的数据集上汇报了 95% 的准确率。产品负责人很满意，但你却并不满意。你需要追问哪些指标，又该如何为该产品选定决策阈值？

## Short answer

一个永远只预测负类的模型同样能拿到这个准确率，因此准确率在这里毫无证明力。你应当索取混淆矩阵，以及当前阈值下的精确率、召回率和 F1，外加衡量整体排序能力的 AUC-ROC。随后将阈值从默认的 0.5 朝业务代价更低的那一侧移动：如果误报代价更高就调高阈值，如果漏报代价更高就调低阈值。

## Full answer

### 混淆矩阵的四个计数

| | 预测正例 | 预测负例 |
|---|---|---|
| 真实正例 | 真正例（TP） | 假负例（FN） |
| 真实负例 | 假正例（FP） | 真负例（TN） |

精确率是真正例占全部预测正例的比例。召回率是真正例占全部真实正例的比例。F1 则是两者的调和平均数。准确率把两类错误和各类样本数量混在一起，因此在类别极度不平衡时只反映占多数的类别。

### 阈值如何调控权衡

模型输出的是一个概率，决策时将其与阈值比较。提高阈值会减少正例预测：精确率上升而召回率下降；降低阈值则相反。逻辑回归课上在一个模型上扫描了 0.3、0.4、0.5、0.6 和 0.7 这几个阈值并打印出对应的四项指标，这正是你应该拿给产品负责人看的决策表。

### 阈值的调整方向

- 当假正例代价更高时（例如把正常邮件拦掉的垃圾过滤器），偏重精确率并提高阈值。
- 当假负例代价更高时（例如漏掉患者的疾病筛查），偏重召回率并降低阈值。
- 当两者没有明显孰轻孰重时，汇报 F1，并同时亮出它背后的精确率和召回率。

### 与阈值无关的全局视角

AUC-ROC 绘制了所有阈值下真正例率对假正例率的曲线。它衡量模型把正例排在负例前面的整体能力：0.5 相当于随机排序，1.0 代表完美排序。先用它比较不同模型的排序优劣，再根据具体产品的错误代价敲定阈值。

## Follow-ups

- **Level 2:** 那个永远预测负例的模型精确率和召回率分别是多少？ Expected: 召回率为 0，因为它一个正例也没找到；精确率则无定义或按 0 处理，因为它从未预测过正例。
- **Level 2:** 为什么 F1 采用调和平均而不是算术平均？ Expected: 调和平均会被较小的那一项强烈拉低，防止模型用极高的精确率去掩盖接近零的召回率。
- **Level 3:** 如何保证阈值的选择本身不带偏倚或过拟合？ Expected: 在验证集上挑选阈值，绝不用测试集去挑，最后只在测试集上按该固定阈值汇报一次指标。
- **Level 3:** 什么时候 AUC-ROC 不是一个好用的汇总指标？ Expected: 当正类非常稀少且产品只关心排序最靠前那批预测的精确率时；此时精确率-召回率曲线才能看清这一段的表现。

## Wrong answers

- "准确率有 95%，说明模型已经很好了。" 永远猜负类的愚蠢基线也能拿到完全一样的数字，准确率掩盖了少数类的表现。
- "阈值必须保持在 0.5，因为那是 sigmoid 曲线穿过中间的位置。" 0.5 只是模型最不确定的点，真正决定切分点的是产品的业务误判代价。
- "挑一个在测试集上 F1 最高的阈值。" 这相当于在测试集上调参；必须在验证集上选定阈值，再在测试集上一次性验证汇报。

## Taught in

[逻辑回归课](../../../phases/02-ml-fundamentals/03-logistic-regression/)从零构建了这些指标并做了阈值扫描，[模型评估课](../../../phases/02-ml-fundamentals/09-model-evaluation/)补充了 AUC-ROC 与类别不平衡示例。
