# 导出已接受的修订与变更记录

**Type:** Build
**Language:** TypeScript
**Stage:** 第 4 阶段，共 4 阶段
**Time:** 约 2 小时
**Prerequisites:** 具备 TypeScript、JSON 对象、数组基础，并运行 Node 22.18 或更高版本。请先完成前面的阶段。

## 构建目标

仅应用明确接受且通过事实核查的提案，其余段落保留原始文本。

## 公开契约

```typescript
exportRevisions(comparisons,value?):{markdown,changeRecord,decisions,unresolved}; renderDesk(comparisons,state):string
```

审阅结构 `{schemaVersion:1,decisions:[{id,decision:"accept"|"reject"|"pending",candidate}]}` 将每项决定绑定到精确的候选文本。未知、重复或过时的决定均应失败。存在未解决问题却标记为 accept 时同样失败。处于 pending 或 rejected 状态的段落保留原文。导出 accepted.md、changes.md、带版本号的决定文件以及待决 ID 列表。

初始工作区已包含公开类型、函数存根、CLI 以及原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 示例推演

在界面中接受 p1 并拒绝 p2，下载决定文件后重新运行命令。accepted.md 将包含更简短的第一段，以及未做修改的第二段原文。若手动修改审阅文件以强行接受 p2，CLI 会将其拒绝。

```figure
pj-plain-language-rewrite-desk-4
```

调整图中的控件，预测中间数值，并将计算结果与你的实现对比。交互图用于解释机制；评分器将运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py plain-language-rewrite-desk --init my-plain-language-rewrite-desk
python3 scripts/project_test.py plain-language-rewrite-desk --stage 4 --path my-plain-language-rewrite-desk --strict
```

只需初始化一次。全新的第一阶段会刻意抛出具名的未实现错误并失败。请保留函数签名，并对畸形输入抛出有用的错误；保持输入内容不被修改。每个阶段都包含独立的留存输入，仅通过演示用例并不充分。

## 失败案例与提示

先前的批准不能沿用到已更改的提案文本上。在 CLI 导入时重新校验可保护这一边界，即便下载的文件曾被手动编辑过。

## 使用你的成果

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-plain-language-rewrite-desk
node cli.ts sample.json output
```

生成产物包括已接受的 Markdown、段落级 HTML 对比视图以及 revision-decisions.json。打开 `output/report.html` 并检查配套的机器可读文件。将下载的 revision-decisions.json 作为第三个命令行参数传入。accepted.md 是一份完整文档：已接受的段落使用修订稿；待定或被拒绝的段落保留原文。

## 扩展方向

记录审阅者身份以及作者提供的时间戳。

适用范围：基线实现使用确定性的短语替换和已记录的作者提案，未随附实时模型适配器。数字、受保护术语与定义检查属于词法层面的安全护栏，不能证明所有事实或语义细微差别都得以保留。最终语义仍由作者人工审阅。
