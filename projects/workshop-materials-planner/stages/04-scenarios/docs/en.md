# 导出装箱清单与不同参与人数方案（Export packing lists and participant-count scenarios）

第 4 阶段，共 4 阶段。对比不同参与人数并导出装箱回执。

## 构建机制（Build the mechanism）

将 HTML 中的参与人数滑块从 8 拖到 12。针对每个人数配置，系统都会依据同一份材料模型重新计算需求量与缺口。

```figure
pj-workshop-materials-planner-4
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

输入 JSON 包含 participants、materials、inventory、conversions 以及可选的 compare counts。输出为 packing-list.csv、shortages.json 和 planner.html。页面滑块支持 0 到 100 名参与者；CLI 则支持任意非负整数。下载 decisions.json 以保存所选人数，使用 --decisions decisions.json 重新运行，随后可使用 csv.DictReader 将 packing-list.csv 导入电子表格。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py workshop-materials-planner --stage 4 --path learning-artifacts/workshop-materials-planner --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

共享规则假定活动仅在同一并发场次中进行，且每组内部可以无限次复用器材。该模型不会排期连续多场工作坊，也不处理采购提前期或材料替代。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
