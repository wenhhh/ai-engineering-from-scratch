# 追踪已声明的依赖关系与未知结果

第 3 阶段，共 4 阶段。将引用追踪到具体的计划地址。

## 构建机制

svc.app 引用了 svc.db.endpoint。即使 endpoint 的值为未知，图仍会将 svc.app 连接到 svc.db。

```figure
pj-infrastructure-plan-explainer-3
```

调整控件，预测中间结果，并与计算出的证据对比。可视化图表用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约

实现 impact_graph(plan)，保留未解析的资源引用，并过滤变量（variable）或局部变量（local）等表达式根前缀。

阅读 [API.md](../../../API.md)，了解返回字段与失败行为。第一阶段的起始代码已提供文件 I/O 与 HTML 展示；请在 `main.py` 中实现领域函数。确保此前阶段的函数持续通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --stage 3 --path learning-artifacts/infrastructure-plan-explainer --strict
```

阶段测试包含独立于演示的留存输入、边界条件、畸形数据及一个对抗测试用例。修改规则前，请先检查失败的断言。

## 失败边界与扩展

该图追踪的是已声明的资源引用。动态模块输出与服务商行为可能需要超出已保存计划之外的信息。

完成全部四个阶段后，在学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将样本路径替换为你自己的 JSON 文档，检查生成的文件，并将导出的产物提供给项目 README 中说明的下游使用方。
