# 导出已批准的语言目录与未决问题（Export approved locale and unresolved questions）

**Type:** Build
**Language:** TypeScript
**Stage:** 4 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

仅导出经过显式批准且通过上下文检查的译文。

## 公开契约（Public contract）

```typescript
reviewTranslations(messages,proposals,value?):{catalog,unresolved,review}; renderWorkbench(messages,proposals,state,locale,values?):string
```

审阅对象 `{schemaVersion:1,decisions:{[key]:{decision:"pending"|"approve"|"reject",translation,acknowledgeContext:boolean}}}` 将每项决策绑定到精确的候选文本。批准操作要求不存在问题，且对于有歧义的字符串必须确认上下文。待定或拒绝的键名保留在未解决队列中；它们不会出现在 locale.json 里。浏览器预览界面支持编辑变量以及下载审阅文件。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

批准 borrow.hello，并在批准 borrow.return 前确认上下文。导出的语言目录仅包含这两个键名；borrow.count 会一直保持未解决状态，直到其已记录的翻译候选被修正并重新审阅。

```figure
pj-ui-string-localization-workbench-4
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py ui-string-localization-workbench --init my-ui-string-localization-workbench
python3 scripts/project_test.py ui-string-localization-workbench --stage 4 --path my-ui-string-localization-workbench --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

在 CLI 中重新校验下载的决策文件。过期的译文和被篡改的批准文件不得绕过占位符检查或歧义检查。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-ui-string-localization-workbench
node cli.ts sample.json output
```

你将得到经过审阅的语言环境 JSON、交互式消息预览以及 unresolved-strings.json。打开 `output/report.html` 并检查机器可读的配套文件。运行 `node cli.ts sample.json reviewed-output locale-review.json`；将 locale.json 作为键到字符串的目录加以读取。未获批准的键名继续保持缺失，其原因记录在 unresolved-strings.json 中。

## 扩展练习（Extend it）

利用未解决队列来规划下一轮文本编辑审校。

范围说明：翻译内容是输入中提供的已记录原创候选，并非在线服务商集成，也不代表翻译质量保证。本教学子集支持简单命名占位符，不支持 ICU 消息格式。语言环境标签会影响预览中的语言元数据；实际译文语义由审阅者判断。
