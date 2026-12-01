# 测量安全读请求的延迟

> 汇总观测样本，而不凭空捏造性能保证。

**Type:** Build
**Languages:** Go
**Stage:** 1 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

使用最近秩（nearest-rank）百分位数汇总非负有限延迟样本。保留样本数量与最大值，以免极小规模的实验伪装成稳定的概率分布。库适配器仅执行 GET 请求。

## 推演示例

样本 [2,4,10,20,80] 的 P50=10、P95=80、最大值为 80、样本数为 5。排序操作不得修改调用方传入的切片。

```figure
pj-hedged-request-lab-1
```

## 实现契约

`Summarize([]float64)(Distribution,error)` 返回 samples、p50Ms、p95Ms 与 maxMs。拒绝空切片、负数、NaN 以及无穷大值。`SafeURL(string)error` 接受不含凭据或片段标识符的 HTTP(S) URL。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py hedged-request-lab --init /tmp/hedged-request-lab-work
python3 scripts/project_test.py hedged-request-lab --stage 1 --path /tmp/hedged-request-lab-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

收集多次受控运行的数据。仅五个数据点上的最近秩 P95 就是最大值本身；它不能用作生产环境的尾部延迟估计。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
