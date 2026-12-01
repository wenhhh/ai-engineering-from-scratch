# 分词语料库并统计词历史（Tokenize a corpus and count word histories）

**Type:** Build
**Language:** TypeScript
**Stage:** 1 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

在不跨越句子边界的前提下，统计词频以及一词或两词历史。

## 公开契约（Public contract）

```typescript
tokenize(text: string): string[]; train(corpus: unknown): Model
```

输入语料库为 `{id:string,text:string}[]`，且具有唯一非空的 id。执行 NFC 规范化并转为小写。词元可包含 Unicode 字母/数字及词内撇号。在句号、问号、感叹号或换行符处切分句子。模型 `{schemaVersion:1,words,histories,sources}` 将词元映射到频次，将 JSON 编码的历史映射到下一词频次，并将词语映射到来源 id 列表。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

语料 `Garden club shares seeds. Garden club grows herbs.` 统计得到 garden=2、club=2，并记录 `["garden","club"] -> {shares:1,grows:1}`。不会记录从 seeds 到 garden 的转移。

```figure
pj-vocabulary-autocomplete-pad-1
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py vocabulary-autocomplete-pad --init my-vocabulary-autocomplete-pad
python3 scripts/project_test.py vocabulary-autocomplete-pad --stage 1 --path my-vocabulary-autocomplete-pad --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

使用能安全处理诸如 constructor 等词元的字典结构。不要跨越句子学习词转移。来源记录必须保持可检查。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-vocabulary-autocomplete-pad
node cli.ts sample.json output
```

你将得到一个本地自动补全写作页面以及 vocabulary-model.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习（Extend it）

在来源标识之外，进一步追踪段落级来源出处。

范围说明：这是一个透明的基于计数的本地语言模型，并非托管大语言模型（LLM）。它利用最多两个词元的上下文来建议单个下一词元。浏览器编辑器仅在输入末尾处运作。不涉及任何服务商适配器。
