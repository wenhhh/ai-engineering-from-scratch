# AI 工程生态全景（AI Engineering Landscape）

这是一份收录 AI 工程师常用构建工具的开放全景图，涵盖开源与闭源工具，并按各自承担的任务分组。网页版地址：[aiengineeringfromscratch.com/landscape](https://aiengineeringfromscratch.com/landscape)。

收录完全免费。每个工具对应 [`entries/`](entries/) 目录中的一个小型 JSON 文件。

## 添加你的工具

选择最适合你的方式。以下三种路径最终都会归入同一处。

### 1. 使用表单（约两分钟）

1. 打开[添加工具](https://aiengineeringfromscratch.com/landscape#add)表单。
2. 填写六个字段。X 账号为可选项。表单会在你输入时实时校验。
3. 选择 **Open pull request on GitHub**。GitHub 会打开一个已填好你条目内容的新文件页面。
4. 选择 **Commit changes**，再选择 **Create pull request**。GitHub 会自动为你创建 Fork。

你无需克隆仓库，也无需手写 JSON。

### 2. 自行添加文件

创建 `landscape/entries/<your-tool>.json`：

```json
{
  "name": "Acme Evals",
  "url": "https://acme.dev",
  "category": "evaluation",
  "description": "Runs evaluation suites against model outputs and reports regressions.",
  "open_source": true,
  "repo": "https://github.com/acme/evals",
  "logo_url": "https://acme.dev/logo.svg"
}
```

然后检查它：

```bash
node site/build-landscape.js --check
```

### 3. 提交 Issue

平时不常用 GitHub？[在 Issue 中提交详情](https://github.com/rohitg00/ai-engineering-from-scratch/issues/new?template=landscape_tool.yml)。维护者会为你添加条目。

## 字段说明

| 字段 | 必填 | 规则 |
|---|---|---|
| `name` | 是 | 工具名称，不超过 60 个字符。 |
| `url` | 是 | 工具官网地址，仅限 `https://`。 |
| `category` | 是 | [`categories.json`](categories.json) 中的一个分类 ID。 |
| `also` | 否 | 最多三个附加分类 ID，用于同时承担多项工作的工具。由维护者设置。 |
| `description` | 是 | 用一句话说明该工具的功能，不超过 200 个字符，以句号结尾。不得包含排名或宣传性断言。 |
| `open_source` | 是 | `true` 或 `false`。 |
| `repo` | 仅开源工具 | 位于 GitHub、GitLab 或 Codeberg 上的公开源码仓库。 |
| `x` | 否 | 工具的 X 账号句柄，不含 `@`。 |
| `logo_url` | 二选一 | 指向 SVG 或 PNG 徽标的链接。合并后会有任务将其复制到仓库中。 |
| `logo` | 二选一 | `<your-tool>.svg` 或 `<your-tool>.png`，需在同一个拉取请求中将文件添加到 `site/logos/landscape/`。 |

文件名即工具的 ID。请使用小写字母、数字和连字符。

## 徽标要求

- 支持 SVG 或 PNG，大小不超过 100 KB。优先使用 SVG。
- PNG 图片每条边至少 48 像素。128 像素或更高会更清晰。
- 方形标志效果最佳。每个徽标都会展示在白色底块上。
- SVG 不得包含脚本、内嵌图像或指向外部文件的链接。检查脚本会拒绝此类文件。
- 徽标属于各自所有者的商标。仅在你有权分享时才添加徽标。

## 分类体系

分类划分为六个组：模型与算力、开发者工具、数据与检索、智能体基础设施、语音与媒体，以及智能体产品。完整列表及 ID 见 [`categories.json`](categories.json)。聊天助手、大厂实验室智能体与编程智能体分属不同分类，因为实验室的对话应用、智能体产品和编程智能体属于不同的工具形态。

同一分类中的工具按字母顺序排列。维护者可通过 `categories.json` 中的 `pinned` 列表将工具置顶到分类开头，通过 `featured` 以更大尺寸展示工具，并通过 `sponsors` 标记赞助方。

如需提议新增分类，请先提交 Issue。每个分类至少需要三个无法归入现有分类的工具。

## 收录规则

1. **开源工具**需要拥有至少 2,500 个星标的公开仓库。
2. **闭源工具**需要拥有独立域名上的上线产品及公开文档。不接受 `vercel.app` 等预览托管域名。
3. **每个工具仅限一条目**，归入最契合的单一分类。
4. **由实际参与该工具开发的人提交。** 维护者也可代为添加工具。
5. **收录免费。** 这与[课程赞助](../SPONSORS.md)相互独立。课程赞助方会以更大尺寸展示并标明赞助方身份。
6. **外链带有 `rel="nofollow"`。** 收录条目不作为反向链接（Backlink）。
7. **清理长期停更条目。** 连续 12 个月无发布版本或无提交记录的工具将从图谱中移除。
8. **每个拉取请求限提交一个工具。** 批量及自动化提交将被直接关闭。

维护者会在 7 天内合并符合规范的条目。

## 构建方式

`site/build-landscape.js` 会读取 `categories.json` 以及 `entries/` 中的每个文件，依据 `site/landscape-rules.js` 中的规则校验每条记录，并生成供页面使用的 `site/landscape-data.js`。页面上的表单复用同一份规则文件，因此表单校验与构建校验始终保持一致。

| 命令 | 作用 |
|---|---|
| `node site/build-landscape.js --check` | 检查每个条目和徽标文件，不发起网络请求。 |
| `node site/build-landscape.js --check --remote` | 同时下载每个待拉取的 `logo_url` 并校验文件。 |
| `node site/build-landscape.js --fetch-logos` | 将每个待拉取的 `logo_url` 保存到 `site/logos/landscape/`。 |
| `node site/build-landscape.js --stars <entry files>` | 读取每个开源仓库的星标数，低于 2,500 时失败。CI 会对拉取请求新增或修改的条目执行该检查。 |
| `node site/build-landscape.js` | 生成 `site/landscape-data.js`。 |
| `node --test site/test_landscape.js` | 运行测试。 |

`site/landscape-data.js` 属于生成文件，切勿提交入库。

## 数据来源

首批智能体产品与智能体基础设施条目源自 Assistant Benchmark 的 [The AI Agent Market Map](https://assistantbenchmark.com/articles/the-ai-agent-market-map)。首批内置 PNG 徽标取自各产品官方网站图标，或其所在组织的 GitHub 头像。
