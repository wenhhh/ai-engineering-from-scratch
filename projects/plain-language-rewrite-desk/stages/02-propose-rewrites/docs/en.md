# 生成更简洁的候选段落

**Type:** Build
**Language:** TypeScript
**Stage:** 第 2 阶段，共 4 阶段
**Time:** 约 2 小时
**Prerequisites:** 具备 TypeScript、JSON 对象、数组基础，并运行 Node 22.18 或更高版本。请先完成前面的阶段。

## 构建目标

让候选改写的来源透明可见，而不是将确定性编辑伪装成模型推理。

## 公开契约

```typescript
proposeParagraphs(paragraphs:Paragraph[],recorded?:Record<string,string>):{id,candidate,method}[]
```

若提供了按段落 ID 索引的已记录提案，则优先使用它；否则应用可见短语替换规则：in order to -> to、utilize -> use、approximately -> about、prior to -> before、subsequent to -> after、due to the fact that -> because、at this point in time -> now。保留段落标识。拒绝未知提案 ID 与空候选文本。

初始工作区已包含公开类型、函数存根、CLI 以及原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 示例推演

`In order to utilize the map scale prior to measuring` 会变为 `to use the map scale before measuring`。method 字段标明为可见短语替换（visible phrase substitutions），不会宣称候选段落由大语言模型（LLM）生成。

```figure
pj-plain-language-rewrite-desk-2
```

调整图中的控件，预测中间数值，并将计算结果与你的实现对比。交互图用于解释机制；评分器将运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py plain-language-rewrite-desk --init my-plain-language-rewrite-desk
python3 scripts/project_test.py plain-language-rewrite-desk --stage 2 --path my-plain-language-rewrite-desk --strict
```

只需初始化一次。全新的第一阶段会刻意抛出具名的未实现错误并失败。请保留函数签名，并对畸形输入抛出有用的错误；保持输入内容不被修改。每个阶段都包含独立的留存输入，仅通过演示用例并不充分。

## 失败案例与提示

替换操作可能会触及受保护术语；下一阶段的对比逻辑必须捕获这类问题。切勿静默接受任何提案。

## 使用你的成果

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-plain-language-rewrite-desk
node cli.ts sample.json output
```

生成产物包括已接受的 Markdown、段落级 HTML 对比视图以及 revision-decisions.json。打开 `output/report.html` 并检查配套的机器可读文件。

## 扩展方向

在显式凭据背后接入真实服务商适配器，并单独报告其模型名称与版本。

适用范围：基线实现使用确定性的短语替换和已记录的作者提案，未随附实时模型适配器。数字、受保护术语与定义检查属于词法层面的安全护栏，不能证明所有事实或语义细微差别都得以保留。最终语义仍由作者人工审阅。
