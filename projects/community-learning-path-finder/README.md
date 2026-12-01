# 社区学习路径规划器（Community Learning Path Finder）

帮助学习者从明确的工作坊与资源目录中选择可行的学习序列。结合先修关系图、既定目标与时间预算，解释选择每项资源的原因，并导出可编辑的 HTML 学习地图以及供其他课程平台读取的机器可读路径。

实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。请阅读 [API.md](API.md) 了解精确的输入、输出和错误契约。

## 构建你自己的版本

```bash
python3 scripts/project_test.py community-learning-path-finder --init learning-artifacts/community-learning-path-finder
python3 scripts/project_test.py community-learning-path-finder --stage 1 --path learning-artifacts/community-learning-path-finder --strict
```

在你实现第一个契约之前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py community-learning-path-finder --all --path learning-artifacts/community-learning-path-finder --strict
cd learning-artifacts/community-learning-path-finder
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与自己的输入

```bash
python3 scripts/project_test.py community-learning-path-finder --all --solution --strict
cd projects/community-learning-path-finder/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入 JSON 包含 resources、goals、budget 以及可选的 completed ID 列表。输出包括 learning-map.html、path.json 和 unmet-prerequisites.json。编辑 HTML 中的进度 JSON 并下载 decisions.json，然后使用 --decisions decisions.json 重新运行。课程平台按数组顺序导入 path.json 中的 path 条目，并保留 id、prerequisites、minutes 与 completed 字段。

## 推演示例与限制

社区测绘从坐标基础开始，接着是实地采集，最后是成果发布。进阶分析还会要求一项外部统计学先修课。

HTML 中的编辑代表学习者自我申报的进度。导入器校验依赖一致性与指纹，不验证学习者身份或测评成绩。

## 分阶段构建

1. [对资源、目标与先修关系建模](stages/01-catalog/docs/en.md)
2. [寻找可行路径并暴露缺失的先修条件](stages/02-closure/docs/en.md)
3. [在明确的时间预算下对备选方案排序](stages/03-rank/docs/en.md)
4. [导出可编辑的学习地图与集成契约](stages/04-progress/docs/en.md)

## 一手参考资料

- [技术参考](https://docs.python.org/3/library/)
