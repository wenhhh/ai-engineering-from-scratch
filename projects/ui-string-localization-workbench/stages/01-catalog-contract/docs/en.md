# 读取消息键名、占位符与上下文（Read message keys, placeholders and context）

**Type:** Build
**Language:** TypeScript
**Stage:** 1 / 4
**Time:** 约 2 小时
**Prerequisites:** 基础 TypeScript、JSON 对象与数组知识，并已安装 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标（What you build）

在翻译前先记录稳定的键名以及精确的插值契约。

## 公开契约（Public contract）

```typescript
placeholders(text:string):string[]; readCatalog(value:unknown):Message[]
```

消息目录将键名映射到 `{text,context,ambiguous?}`。键名以字母开头，可包含字母、数字、点号、下划线和连字符；保留的原型链属性名应当失败。要求 text 和 context 均非空。仅支持简单的 `{name}` 占位符，返回包含重复项的已排序多重集。拒绝未配对或嵌套的花括号以及 ICU 复数语法。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已预先提供。各阶段内容累加，不会替换你之前阶段的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例（Worked example）

消息 count 的文本为 `You selected {count} tools`，其上下文说明了该文本在摘要中的位置。存储的占位符多重集为 ["{count}"]。遗漏 count 占位符的译文无法获准通过。

```figure
pj-ui-string-localization-workbench-1
```

修改图示控件，先预测中间结果，再将计算结果与你的实现进行对照。该图示用于解释机制；评分器将运行真实的函数代码。

## 实现与验证（Implement and verify）

```bash
python3 scripts/project_test.py ui-string-localization-workbench --init my-ui-string-localization-workbench
python3 scripts/project_test.py ui-string-localization-workbench --stage 1 --path my-ui-string-localization-workbench --strict
```

只需初始化一次。全新的第一阶段会按预期以带名称的未实现错误失败。请保留函数签名，并对格式错误的输入抛出有意义的错误信息。保持输入文件不变。每个阶段都包含独立的留存测试输入；仅通过演示示例并不算完成。

## 失败案例与提示（Failure cases and hints）

两次出现 {count} 就要求译文中也包含两次该占位符。对于简短且易产生歧义的界面文本，上下文说明是必需的。

## 使用你的成果（Use your result）

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-ui-string-localization-workbench
node cli.ts sample.json output
```

你将得到经过审阅的语言环境 JSON、交互式消息预览以及 unresolved-strings.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习（Extend it）

将 ICU 解析器作为拥有独立契约的单独扩展加以实现。

范围说明：翻译内容是输入中提供的已记录原创候选，并非在线服务商集成，也不代表翻译质量保证。本教学子集支持简单命名占位符，不支持 ICU 消息格式。语言环境标签会影响预览中的语言元数据；实际译文语义由审阅者判断。
