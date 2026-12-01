# 替换区间而不泄露源值

> 在记录进入模型流水线之前移除有界敏感文本模式。

**Type:** Build
**Languages:** Python
**Prerequisites:** 先前项目阶段
**Time:** ~120 分钟

## 学习目标

- 实现公开函数契约并拒绝不受支持的输入。
- 在运行工具前先预测示例结果。
- 借助保存的证据解释失败用例。
- 在下一流水线阶段中复用输出结果。

## 你将构建什么

组合 detect 与 merge_spans。从左向右遍历，依次追加未受影响文本与字面标记 [REDACTED]，最后追加末尾剩余文本。返回 text、spans 和 redacted_characters。每条凭据包含 index、start、end 和 kinds。偏移量始终相对于原始字符串计算。

```text
redact(text, literals=()) -> dict
```

## 推演一个示例

```python
redact('banana', ['ana'])['text']
```

预期值：

```text
'b[REDACTED]'
```

请将原始游标与输出长度分开维护：替换标记可能比被移除的文本更长。将原始区间长度求和以计算 redacted_characters。无匹配记录保持原样不变且区间数为零。保留选定区间之外的表情符号和重音字符。

## 交互实验

```figure
pj-sensitive-text-redaction-gate-3
```

修改机制图中的某一项输入。预测哪个中间值应当发生变化，再对比计算出的凭据。该图用于说明本阶段契约；本地评分器会测试你实际编写的 Python 代码。

## 动手实现

打开学习者工作区中的 `main.py`。使用显式数据结构实现本阶段函数，并保留前置阶段契约。初始化时提供的 CLI 和 HTML 渲染器只是脚手架，不能替代你自己编写的实现。阶段测试会导入 `PROJECT_WORKSPACE`，因此修改教师参考文件不会让你的版本通过测试。

## 失败边界

不要对简短的私有值做哈希后写入公开凭据：这些哈希仍可能遭到字典猜测攻击。不要在异常信息或凭据中包含源字符串片段。

## 验证并检查

从仓库根目录运行：

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --stage 3 --path learning-artifacts/sensitive-text-redaction-gate --strict
```

评分器采用累计评分。请先阅读第一个失败断言，使用最小输入复现问题并修复对应函数。评分器会检查常规用例、边界条件、畸形值以及独立夹具。仅用于教师对照的等价命令为 `--stage 3 --solution --strict`。

## 实际应用与扩展

全部四个阶段通过后，使用随附 CLI 处理你自己的 JSONL 文件：

```bash
cd learning-artifacts/sensitive-text-redaction-gate
python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output
```

额外编写一个不同于本示例的留出用例，并解释为何它的结果遵循契约，而不是简单匹配硬编码样本。

保持不受支持行为的显式拒绝。扩展可接受输入格式之前，应先补充新的契约示例与测试，再修改实现代码。
