# 生成有边界的翻译候选（Generate bounded translation proposals）

**Type:** Build
**Language:** TypeScript
**Stage:** 2 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

对已记录的翻译候选施加边界检查，并在审阅前报告契约问题。

## 公开契约（Public contract）

```typescript
proposeTranslations(messages:Message[],recorded:unknown,locale:string):Proposal[]
```

使用 Intl.Locale 校验语言环境标签。已记录的候选为按键映射的字符串，每条长度在 1..2000 个字符之间。未知键名应当失败；缺失的键名生成 null 翻译并标记 missing-proposal 问题。将占位符精确保留为多重集，并暴露语法或不匹配问题。返回 `{key,translation,issues,needsContext}`。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

样本中 borrow.count 的西班牙语候选省略了 {count}，因此会收到 Placeholder multiset changed 问题。borrow.return 没有占位符问题，但仍具有歧义，因为 Return 既可能表示返回操作，也可能表示导航行为。

```figure
pj-ui-string-localization-workbench-2
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py ui-string-localization-workbench --init my-ui-string-localization-workbench
python3 scripts/project_test.py ui-string-localization-workbench --stage 2 --path my-ui-string-localization-workbench --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

翻译候选不会自动获批。即使译文读起来自然通顺，缺失占位符也属于显式失败。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-ui-string-localization-workbench
node cli.ts sample.json output
```

你将得到经过审阅的语言环境 JSON、交互式消息预览以及 unresolved-strings.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习（Extend it）

添加一个真实的翻译服务商适配器，用于记录服务商与版本信息，且绝不绕过人工审阅。

范围说明：翻译内容是输入中提供的已记录原创候选，并非在线服务商集成，也不代表翻译质量保证。本教学子集支持简单命名占位符，不支持 ICU 消息格式。语言环境标签会影响预览中的语言元数据；实际译文语义由审阅者判断。
