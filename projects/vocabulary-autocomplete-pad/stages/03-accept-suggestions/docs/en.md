# 在写作编辑器中采纳建议（Accept suggestions in a writing pad）

**Type:** Build
**Language:** TypeScript
**Stage:** 3 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

在插入补全建议前，区分尚未输入完毕的词元和已经完成的词语。

## 公开契约（Public contract）

```typescript
completeText(model: Model, text: string, limit?: number): {prefix:string;history:string[];suggestions:Suggestion[]}; acceptSuggestion(text:string,prefix:string,word:string):string
```

仅使用最后一个句子边界之后的文本。如果它以单词字符或撇号结尾，则弹出最后一个词元作为 prefix；否则 prefix 为空。history 为最后两个完整的词元。采纳建议会替换精确的后缀 prefix，并追加一个空格。要求传入规范化的单词元建议。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

`Garden club sh` 会解析为前缀 sh 和历史 [garden,club]。采纳 shares 后会生成 `Garden club shares `，并保留之前的文本。club 后面带有空格时表示空前缀。

```figure
pj-vocabulary-autocomplete-pad-3
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py vocabulary-autocomplete-pad --init my-vocabulary-autocomplete-pad
python3 scripts/project_test.py vocabulary-autocomplete-pad --stage 3 --path my-vocabulary-autocomplete-pad --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

遇到句号后历史会重置。不要直接把补全词拼接在前缀后面而忘记替换它。拒绝过期的前缀。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-vocabulary-autocomplete-pad
node cli.ts sample.json output
```

你将得到一个本地自动补全写作页面以及 vocabulary-model.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习（Extend it）

支持任意光标位置编辑，而不仅限于文档规定的输入末尾位置。

范围说明：这是一个透明的基于计数的本地语言模型，并非托管大语言模型（LLM）。它利用最多两个词元的上下文来建议单个下一词元。浏览器编辑器仅在输入末尾处运作。不涉及任何服务商适配器。
