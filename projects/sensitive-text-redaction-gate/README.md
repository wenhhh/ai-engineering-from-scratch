# 敏感文本脱敏门禁（Sensitive Text Redaction Gate）

检测 ASCII 邮箱模式、有效 IPv4 地址和显式字面量标识符。合并重叠区间，在不于凭据中暴露原文的情况下替换其并集，并导出脱敏后的 JSONL 与可检查的 HTML 台账。

需要 Python 3.12 或更高版本，无需模型凭据或第三方依赖。

## 构建你自己的版本

从仓库根目录运行：

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --init learning-artifacts/sensitive-text-redaction-gate
python3 scripts/project_test.py sensitive-text-redaction-gate --stage 1 --path learning-artifacts/sensitive-text-redaction-gate --strict
```

在实现第 1 阶段之前，首次运行会按预期失败。随附的 CLI 和 HTML 渲染器属于脚手架代码，它们会调用你编写的函数。请逐阶段实现，不要用参考实现替换自己的工作区。

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --all --path learning-artifacts/sensitive-text-redaction-gate --strict --report completion.json
cd learning-artifacts/sensitive-text-redaction-gate
python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output
```

## 运行参考实现

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --all --solution --strict
cd projects/sensitive-text-redaction-gate/solution
python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output
```

在本地打开 `demo-output/review.html`。将示例输入路径替换为你自己的 JSONL 文件，即可在演示之外使用该工具。可接受的输入输出结构定义见 [API 契约](API.md)。

## 预期结果与集成

三条自编笔记会生成四个替换区间：两个邮箱、一个 IPv4 地址和一个显式案例标识符。第三条笔记保持原样不变。导出的 JSONL 可直接交由数据集或提示词预处理步骤读取；请将 receipt.json 保存在一旁以标明准确的支持范围。

导出产物包括 `redacted.jsonl, receipt.json and review.html`。随附夹具为编写示例。测试级别的留出用例会使用不同取值和格式错误输入；仅演示运行成功不足以判定完成。

## 适用范围

这是一个有界的基于模式的脱敏器，并非通用 PII 检测器，也不能提供匿名化保证。它仅识别 ASCII 邮箱语法、有效点分 IPv4 地址以及区分大小写的字面量字符串。姓名、电话号码、IPv6、混淆地址以及编码后的密钥仍可能保留。记录 ID 必须本身是非敏感的。在共享文本前，请人工复核剩余内容。HTML 仅包含脱敏后的文本与偏移量凭据，绝不包含原始值或配置好的字面量词典。

## 阶段列表

1. [检测有界敏感区间](stages/01-detect-spans/docs/en.md)
2. [合并完全重叠的区间并集](stages/02-merge-overlaps/docs/en.md)
3. [替换区间而不泄露源值](stages/03-redact-text/docs/en.md)
4. [导出脱敏记录与有界证据](stages/04-export-safe-records/docs/en.md)

## 一手参考资料

- [Python 正则表达式](https://docs.python.org/3/library/re.html)
- [Python IP 地址校验](https://docs.python.org/3/library/ipaddress.html)
