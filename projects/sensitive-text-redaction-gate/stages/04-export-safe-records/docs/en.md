# 导出脱敏记录与有界证据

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

接受最多一万条仅含 id 和 text 字段的记录。ID 必须匹配 [A-Za-z0-9_-]{1,64} 且保持唯一。返回 schema_version=1、records、ledger、totals 和 scope。配套 CLI 会写出不含原始输入文本的 JSONL 与凭据文件。HTML 会转义脱敏后的内容，并允许审阅者展开查看偏移量台账。

```text
process(records, literals=()) -> dict; render_html(report) -> str
```

## 推演一个示例

```python
process([{'id': 'case-1', 'text': 'a@example.test'}])['totals']['spans']
```

预期值：

```text
1
```

最终测试会使用一个留出地址调用 CLI，在第二个消费端中加载 redacted.jsonl，并断言没有任何受支持的检测器仍能命中结果。测试还会检查每个导出文件，确保不包含原始地址。格式错误的 JSONL 文件必须失败且不得回显其内容。

## 交互实验

```figure
pj-sensitive-text-redaction-gate-4
```

修改机制图中的某一项输入。预测哪个中间值应当发生变化，再对比计算出的凭据。该图用于说明本阶段契约；本地评分器会测试你实际编写的 Python 代码。

## 动手实现

打开学习者工作区中的 `main.py`。使用显式数据结构实现本阶段函数，并保留前置阶段契约。初始化时提供的 CLI 和 HTML 渲染器只是脚手架，不能替代你自己编写的实现。阶段测试会导入 `PROJECT_WORKSPACE`，因此修改教师参考文件不会让你的版本通过测试。

## 失败边界

应当拒绝多余元数据，而不是将未扫描字段静默复制到输出中。提供非敏感 ID 是调用方的责任；语法校验无法证明某个 ID 是公开信息。

## 验证并检查

从仓库根目录运行：

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --stage 4 --path learning-artifacts/sensitive-text-redaction-gate --strict
```

评分器采用累计评分。请先阅读第一个失败断言，使用最小输入复现问题并修复对应函数。评分器会检查常规用例、边界条件、畸形值以及独立夹具。仅用于教师对照的等价命令为 `--stage 4 --solution --strict`。

## 实际应用与扩展

在最后阶段，从你的工作区运行 CLI 并检查每一个导出交付物：

```bash
cd learning-artifacts/sensitive-text-redaction-gate
python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output
```

三条自编笔记会生成四个替换区间：两个邮箱、一个 IPv4 地址和一个显式案例标识符。第三条笔记保持原样不变。导出的 JSONL 可直接交由数据集或提示词预处理步骤读取；请将 receipt.json 保存在一旁以标明准确的支持范围。

这是一个有界的基于模式的脱敏器，并非通用 PII 检测器，也不能提供匿名化保证。它仅识别 ASCII 邮箱语法、有效点分 IPv4 地址以及区分大小写的字面量字符串。姓名、电话号码、IPv6、混淆地址以及编码后的密钥仍可能保留。记录 ID 必须本身是非敏感的。在共享文本前，请人工复核剩余内容。HTML 仅包含脱敏后的文本与偏移量凭据，绝不包含原始值或配置好的字面量词典。
