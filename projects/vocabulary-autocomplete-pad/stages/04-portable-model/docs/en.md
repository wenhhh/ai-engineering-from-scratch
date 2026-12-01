# 导出学到的模型与编辑器函数（Export the learned model and editor function）

**Type:** Build
**Language:** TypeScript
**Stage:** 4 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

校验可移植的模型，并交付一个调用相同建议函数的写作编辑器。

## 公开契约（Public contract）

```typescript
importModel(value: unknown): Model; renderPad(model: Model, initial?: string): string
```

导入函数会检查 Schema 版本、正整数计数、规范化后的词语、来源数组、历史键长度以及受一元词频约束的条件计数。返回一个副本。编辑器会在每条建议旁展示计数证据，并导出精确的模型与写作文本。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

导出模型，经由 importModel 重新解析后再调用 suggest。候选列表应当完全一致；JSON 传输绝不能改变词元计数或来源证据。

```figure
pj-vocabulary-autocomplete-pad-4
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py vocabulary-autocomplete-pad --init my-vocabulary-autocomplete-pad
python3 scripts/project_test.py vocabulary-autocomplete-pad --stage 4 --path my-vocabulary-autocomplete-pad --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

将导入的 JSON 视为纯数据。内嵌脚本分隔符必须转义；渲染建议时使用 DOM 的 textContent。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-vocabulary-autocomplete-pad
node cli.ts sample.json output
```

你将得到一个本地自动补全写作页面以及 vocabulary-model.json。打开 `output/report.html` 并检查机器可读的配套文件。可使用 `importModel(JSON.parse(modelFile))`，然后调用 `suggest(model,"se",["shares","native"])`。若要通过 CLI 复用模型，可将 `{model: exportedModel, text:"Garden club sh"}` 作为输入 JSON 传入。

## 扩展练习（Extend it）

将 suggest 封装为编辑器插件。

范围说明：这是一个透明的基于计数的本地语言模型，并非托管大语言模型（LLM）。它利用最多两个词元的上下文来建议单个下一词元。浏览器编辑器仅在输入末尾处运作。不涉及任何服务商适配器。
