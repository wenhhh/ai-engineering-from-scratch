# 检测有界敏感区间

> 在记录进入模型流水线之前移除有界敏感文本模式。

**Type:** Build
**Languages:** Python
**Prerequisites:** 基础 Python 字典与列表
**Time:** ~120 分钟

## 学习目标

- 实现公开函数契约并拒绝不受支持的输入。
- 在运行工具前先预测示例结果。
- 借助保存的证据解释失败用例。
- 在下一流水线阶段中复用输出结果。

## 你将构建什么

返回起止 Python 字符偏移量以及类别 EMAIL、IPV4 或 LITERAL。结束偏移量为左闭右开区间端点（不含）。结果按 start、end、kind 排序。绝不返回匹配到的原文文本。检测器使用 ipaddress 校验点分地址，而不是接受任意四个数字组成的字符串。字面量匹配区分大小写，且包含重叠匹配。

```text
detect(text, literals=()) -> list[dict]
```

## 推演一个示例

```python
detect('To a@example.test!')
```

预期值：

```text
[{'start': 3, 'end': 17, 'kind': 'EMAIL'}]
```

字符偏移量与 UTF-8 字节偏移量不同：`🌳 a@example.test` 中的树形表情符号占用一个 Python 字符，因此邮箱起始位置为 2。请在扫描之前先校验文本和字面量上限。尝试输入 `999.1.1.1`：正则候选结果仍必须通过地址校验。

## 交互实验

```figure
pj-sensitive-text-redaction-gate-1
```

修改机制图中的某一项输入。预测哪个中间值应当发生变化，再对比计算出的凭据。该图用于说明本阶段契约；本地评分器会测试你实际编写的 Python 代码。

## 动手实现

打开学习者工作区中的 `main.py`。使用显式数据结构实现本阶段函数，并保留前置阶段契约。初始化时提供的 CLI 和 HTML 渲染器只是脚手架，不能替代你自己编写的实现。阶段测试会导入 `PROJECT_WORKSPACE`，因此修改教师参考文件不会让你的版本通过测试。

## 失败边界

若 text 类型无效、文本超过一百万个字符、存在空字面量或字面量超过一百个，均应抛出 ValueError。当单条记录的匹配次数超过 10,000 次时立即抛出 ValueError；绝不返回部分脱敏结果。请对照完整的允许邮箱前缀字符集检查起始边界，否则纯标点字符串可能在每个字符处都触发一次新的扫描。

## 验证并检查

从仓库根目录运行：

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --stage 1 --path learning-artifacts/sensitive-text-redaction-gate --strict
```

评分器采用累计评分。请先阅读第一个失败断言，使用最小输入复现问题并修复对应函数。评分器会检查常规用例、边界条件、畸形值以及独立夹具。仅用于教师对照的等价命令为 `--stage 1 --solution --strict`。

## 实际应用与扩展

全部四个阶段通过后，使用随附 CLI 处理你自己的 JSONL 文件：

```bash
cd learning-artifacts/sensitive-text-redaction-gate
python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output
```

额外编写一个不同于本示例的留出用例，并解释为何它的结果遵循契约，而不是简单匹配硬编码样本。

保持不受支持行为的显式拒绝。扩展可接受输入格式之前，应先补充新的契约示例与测试，再修改实现代码。
