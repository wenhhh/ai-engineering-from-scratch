# 使用传入的插值变量预览字符串（Preview strings with supplied interpolation values）

**Type:** Build
**Language:** TypeScript
**Stage:** 3 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

将插值结果渲染为文本，让审阅者看到真实的界面布局内容。

## 公开契约（Public contract）

```typescript
previewMessage(template:string,values:Record<string,string|number>):string
```

将每个受支持的占位符替换为传入的自有属性值。缺失值保留为原始 {name} 标记。返回纯文本；HTML 调用方必须使用 textContent 或进行转义。请先校验占位符语法。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

当变量值为 `{count:3,name:"Lina"}` 时，`Hola, {name}` 预览结果为 Hola, Lina。缺失的 name 会继续保持为可见的 {name}。修改预览变量值绝不会改动已存储的译文。

```figure
pj-ui-string-localization-workbench-3
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py ui-string-localization-workbench --init my-ui-string-localization-workbench
python3 scripts/project_test.py ui-string-localization-workbench --stage 3 --path my-ui-string-localization-workbench --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

包含标签标记的值在界面中必须保持为可见纯文本。切勿使用 JavaScript 动态求值或读取继承的对象属性。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-ui-string-localization-workbench
node cli.ts sample.json output
```

你将得到经过审阅的语言环境 JSON、交互式消息预览以及 unresolved-strings.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习（Extend it）

针对选定的产品组件，使用真实浏览器尺寸测量文本溢出情况。

范围说明：翻译内容是输入中提供的已记录原创候选，并非在线服务商集成，也不代表翻译质量保证。本教学子集支持简单命名占位符，不支持 ICU 消息格式。语言环境标签会影响预览中的语言元数据；实际译文语义由审阅者判断。
