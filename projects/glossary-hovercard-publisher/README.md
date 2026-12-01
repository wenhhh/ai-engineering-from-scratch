# 术语悬浮卡片发布器（Glossary Hovercard Publisher）

帮助教育者利用经过审阅的术语表和最长短语匹配，为现有课程 HTML 添加上下文释义。保留代码块与链接不变、支持键盘无障碍操作释义，并导出带可复用术语表文件的独立批注课程页面。

你将构建带批注的 HTML 课程页面、glossary.json 与术语覆盖率报告。

## 使用自己的输入运行工具

需要 Node 22.18 或更高版本。不需要安装额外包、API 密钥、网络账号或模型服务商。

```bash
cd projects/glossary-hovercard-publisher/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制它、修改其中的值，并将新文件名传入同一命令。`node cli.ts --help` 说明了可用参数。报告文件为 output/report.html。JSON 文件保留界面所使用的全部凭据。

## 自己动手构建

```bash
python3 scripts/project_test.py glossary-hovercard-publisher --init my-glossary-hovercard-publisher
python3 scripts/project_test.py glossary-hovercard-publisher --stage 1 --path my-glossary-hovercard-publisher --strict
python3 scripts/project_test.py glossary-hovercard-publisher --all --path my-glossary-hovercard-publisher --strict --report completion.json
```

在你实现第 1 阶段之前，首次运行会失败。初始起始代码提供了全部公开类型、函数签名、CLI 包装器和输入夹具。后续阶段会在同一文件中累加行为。

1. [校验术语、别名与原创释义](stages/01-validate-glossary/docs/en.md)
2. [在符合条件的文本节点中匹配短语](stages/02-match-text/docs/en.md)
3. [在上下文中渲染无障碍释义](stages/03-accessible-definitions/docs/en.md)
4. [导出课程与可复用术语表包](stages/04-publish-bundle/docs/en.md)

## 契约与集成

- `validateGlossary(value: unknown): Term[]`
- `matchTerms(text: string, terms: Term[]): Match[]`
- `annotateLesson(html: string, terms: Term[]): {html: string; coverage: Coverage[]}`
- `publishGlossary(lesson: string, terms: Term[]): {html: string; glossary: Term[]; coverage: Coverage[]}`

阅读各阶段文档以了解精确的输入与返回结构、推演中间值、失败行为以及保留测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。HTML 在本地运行，其审阅下载文件可按文档传回 CLI；它绝不会向第三方服务提交数据。

## 验证与范围

```bash
python3 scripts/project_test.py glossary-hovercard-publisher --all --solution --strict
```

输入 HTML 是特意限定在极小子集内的平衡片段，而非任意网页 HTML。短语绝不会跨越元素或实体边界。原生 button 元素提供键盘交互支持；术语表的编辑质量仍取决于内容编审决策。

核心实现、夹具和课程正文均为原创。本地参考实现检查不会发放学习者证书。学习者完成情况由完整评分器生成自我申报凭据，而非外部认证。
