---
name: skill-feature-skew-audit
description: 审计特征工程流水线中的时间穿越与训练-服务偏差风险
version: 1.0.0
phase: 2
lesson: 21
tags: [feature-store, point-in-time, training-serving-skew, leakage, backfill]
---

# 特征偏差审计（Feature Skew Audit）

当模型离线表现优秀、上线后却明显下滑时，使用本技能；在团队引入特征存储或新特征即将上线前也应执行本审计。按顺序逐项排查并记录发现。

## 第 1 步：梳理两条数据路径

为每个特征写下以下两行映射：

```text
training path: <source table> -> <transformation code> -> <join to labels>
serving path:  <source> -> <transformation code> -> <store or request-time compute>
```

如果这两行指向了不同的变换代码，直接将该特征标为“双套代码路径”，这是头号偏差风险。

## 第 2 步：检查训练连接是否存在时间穿越

- 连接条件必须用到标签时间戳，而不能只按实体键连接。
- 连接应选取事件时间不晚于标签时间的最晚一行。
- 连接应丢弃年龄超过 TTL 的过期行。
- 对回填或事后修正的数据行记录创建时间戳，并确保连接忽略创建于标签时间之后的行。
- 聚合窗口必须截止于标签时间；诸如“标签前后 30 天”的窗口都会造成泄露。

快速检验：统计训练集中特征行时间晚于标签时间的样本数，只要大于零就是数据泄露。

## 第 3 步：对比特征定义细节

逐个特征对比两条路径在以下五点上是否一致：

| 核查点 | 核查问题 |
|---|---|
| 窗口边界 | 两条路径的窗口两端是闭区间还是开区间？ |
| 缺失值处理 | 遇到无历史或特征过期时，两条路径是否填同一默认值？ |
| 单位与类型 | 货币单位、时区、整型还是浮点型是否完全一致？ |
| 舍入规则 | 是否在相同步骤采用相同的取整或四舍五入方式？ |
| 类别映射 | 词表映射及未知类别的处理逻辑是否一致？ |

## 第 4 步：对比数据时效

- 训练样本在标签时刻的特征年龄平均值与最大值分别是多少？
- 线上服务在请求时刻的特征年龄平均值与最大值分别是多少？
- 物化任务失败时会怎样？TTL 必须把过期值降级为默认值，绝不能静默放行陈旧值。

用延迟一周的快照训练出的模型，面对实时现算值时行为可能完全走样。请对齐两端的新鲜度，或使用与线上相同新鲜度的数据重训模型。

## 第 5 步：实测偏差幅度

1. 记录线上服务路径实际使用的特征值，连同实体键和请求时间一并落盘。
2. 用训练路径针对相同的 (entity, time) 重新计算特征。
3. 按特征报告不一致率与平均绝对差。
4. 用三组对比拆解根因：在线存储读取 vs 训练路径、实时现算 vs 训练路径、第二套代码路径 vs 实时现算。

只要任一特征有超过 1% 的样本值不一致，即标记异常（除非差异属于已知并建档的新鲜度差距）。

## 第 6 步：输出审计结果

```text
Feature: <name, version>
Paths: shared definition | two code paths
Time travel: none found | <rows affected and cause>
Definition gaps: <window edges, defaults, units, rounding>
Freshness: training <age>, serving <age>, TTL <days>
Measured skew: <mismatch rate, mean |diff|>
Fix: <move both paths to one registry definition | fix join | align default | align TTL>
```

修复优先级：先清除时间穿越，再把两条路径收拢到同一份注册表定义，最后对齐数据时效。
