# 对前缀与下一词候选进行排序（Rank prefix and next-word candidates）

**Type:** Build
**Language:** TypeScript
**Stage:** 2 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

按匹配到的最长历史长度对候选词排序，并展示其背后的计数依据。

## 公开契约（Public contract）

```typescript
suggest(model: Model, prefix: string, history?: string[], limit?: number): Suggestion[]
```

规范化前缀；按 startsWith 过滤词表中的词语。对每个词优先使用匹配的最长后缀历史（先 2 词再 1 词），否则回退到其一元词频（unigram count）。按阶数降序、计数降序、再按词典序排列。返回 `{word,score,order,count,sources}`；其中 score 为用于展示的 order * 1000000 + count，排序使用独立的 order 与 count。limit 默认为 5，且必须是 0..50 之间的整数。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

在历史 `["garden","club"]` 之后输入前缀 `s`，阶数为 2、计数为 1 的 shares 会排在阶数为 0、计数为 20 的 seed 之前。较低的原始计数在条件证据更强时依然可以优先。

```figure
pj-vocabulary-autocomplete-pad-2
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py vocabulary-autocomplete-pad --init my-vocabulary-autocomplete-pad
python3 scripts/project_test.py vocabulary-autocomplete-pad --stage 2 --path my-vocabulary-autocomplete-pad --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

未见过的历史会自动回退。没有候选词的前缀返回 []；不会伪造远程补全结果。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-vocabulary-autocomplete-pad
node cli.ts sample.json output
```

你将得到一个本地自动补全写作页面以及 vocabulary-model.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习（Extend it）

在保留原始计数证据的同时加入平滑处理。

范围说明：这是一个透明的基于计数的本地语言模型，并非托管大语言模型（LLM）。它利用最多两个词元的上下文来建议单个下一词元。浏览器编辑器仅在输入末尾处运作。不涉及任何服务商适配器。
