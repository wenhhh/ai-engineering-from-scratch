# 活动材料规划器（Workshop Materials Planner）

帮助工作坊主办方核对按参与者计算的消耗材料、可复用器材以及库存快照。利用显式单位换算与声明的共享规则计算物资缺口，使无法换算的数量保持可见，并导出包含不同参与人数对比的装箱清单。

本实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。精确的输入、输出与错误契约请阅读 [API.md](API.md)。

## 构建自己的版本（Build your version）

```bash
python3 scripts/project_test.py workshop-materials-planner --init learning-artifacts/workshop-materials-planner
python3 scripts/project_test.py workshop-materials-planner --stage 1 --path learning-artifacts/workshop-materials-planner --strict
```

在实现第一个契约前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策都会调用你的实现。

```bash
python3 scripts/project_test.py workshop-materials-planner --all --path learning-artifacts/workshop-materials-planner --strict
cd learning-artifacts/workshop-materials-planner
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现并传入自定义输入（Run the reference and your own input）

```bash
python3 scripts/project_test.py workshop-materials-planner --all --solution --strict
cd projects/workshop-materials-planner/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入 JSON 包含 participants、materials、inventory、conversions 以及可选的 compare counts。输出为 packing-list.csv、shortages.json 和 planner.html。页面滑块支持 0 到 100 名参与者；CLI 则支持任意非负整数。下载 decisions.json 以保存所选人数，使用 --decisions decisions.json 重新运行，随后可使用 csv.DictReader 将 packing-list.csv 导入电子表格。

## 推演示例与限制（Worked example and limits）

8 名参与者需要每人一份纸张，以及每 3 人一组一把剪刀。除非你显式提供换算关系，否则一瓶胶水并没有已知的毫升数。

共享规则假定活动仅在同一并发场次中进行，且每组内部可以无限次复用器材。该模型不会排期连续多场工作坊，也不处理采购提前期或材料替代。

## 分阶段构建（Stages）

1. [为参与者、材料与库存单位建模](stages/01-model/docs/en.md)
2. [分别按规模计算消耗品与共享器材](stages/02-scale/docs/en.md)
3. [计算物资缺口并审阅不确定换算](stages/03-shortages/docs/en.md)
4. [导出装箱清单与不同参与人数方案](stages/04-scenarios/docs/en.md)

## 一手参考资料（Primary references）

- [技术参考资料](https://docs.python.org/3/library/)
