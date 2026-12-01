# 博客与指南同步（Blogs and guides sync）

`/blogs` 合集以及 `/blog/<slug>/` 和 `/guides/<slug>/` 阅读器会在 AI Engineering from Scratch 站点上渲染完整的已发布文章。交互式图表和内联文章脚本均会保留。相关文章、合集导航和站内搜索仍保留在课程站点中。每篇文章保留其原始规范地址 `https://rohitghumare.com/...`；合集页面则拥有课程自身的规范地址（Canonical URL）。

## 发布流程

在 `rohitg00/portfolio` 中按常规站点地图（Sitemap）和页面元数据工作流发布并编辑内容。其公开的 `/api/content` 端点会从已发布页面派生出内容列表。课程站点按需拉取该订阅源及原始文章 HTML，无需维护第二份内容清单、定时提交、Webhook 密钥或重新构建课程。

双方服务均缓存五分钟，因此内容变更会在几分钟内逐步生效，而不是立即刷新。课程站点会合并并发请求，并限制文章响应大小和进程内缓存容量。在源站不可用时，已预热的进程最长可继续提供此前已验证的内容达 24 小时，并采用较短的 CDN 缓存时间；冷启动遇到源站不可用时，则会返回不缓存的 503 恢复页面。已移除的条目在订阅源刷新后会返回 404。

刷新失败后需等待 30 秒再重试源站。该退避机制不会延长此前已验证内容的最长有效时间。

仅允许向固定 portfolio 源站请求已发布且通过校验的订阅源条目。阅读器会拒绝 noindex 页面、重定向以及规范地址不匹配的页面。文章的样式与动画由原始 HTML 提供，相对资源会解析为原始资源 URL；这些资源必须保持公开可访问。阅读器会适配站点导航，而不会改写可执行的内联脚本。

## 搜索发现

该合集是课程自有的、指向自身规范地址的搜索落地页，包含原创主题上下文、可见的作者署名、课程体系链接以及完整的服务端渲染文章链接。其 CollectionPage、Person、ItemList 和面包屑结构化数据会实时反映当前订阅源，无需重新构建。静态首页链接、站点地图条目和 llms.txt 条目会将该合集暴露给爬虫。在现有 robots.txt 策略下，Googlebot、Bingbot 和面向搜索的 AI 爬虫已可直接访问该站点。

镜像文章保留 portfolio 的规范地址和原始 Article 元数据，并有意从课程站点地图中排除（课程站点地图仅列出规范的课程页面）。这遵循 [Google 规范化指南](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)：原始文章作为首选搜索结果，重复页面的权重信号可合并至原站；课程合集页与原创课程则可以独立参与排名。若要让课程站点在单篇文章查询中优先展示，就必须调整规范化策略；元数据无法承诺排名，也无法覆盖这一偏好。

部署后，请在各自站点的 Search Console 中检查 `/blogs` 和一个示例阅读器 URL，确认 Google 选定的规范地址、提交课程站点地图，并跟踪课程合集与课程页面的展示和点击数据。Search Console 的权限与索引状态独立于代码部署。

## 部署顺序

先部署暴露 `/api/content` 的 portfolio 变更，再部署课程站点变更。两个仓库均沿用各自与 Git 关联的 Vercel 部署流水线。在订阅源就绪前，课程阅读器会返回 503，而不是返回空的成功列表。

## 验证

```bash
node --test site/test_portfolio_sync.js site/test_writing_mirror.js site/test_portfolio_cache.js site/test_writing_seo.js
node site/build.js
node site/build-projects.js --strict
node site/build-manuals.js
node site/version-assets.js
node scripts/preview-writing.js /path/to/portfolio
```

本地预览会通过回环 HTTP 使用 portfolio 本地检出目录中的真实订阅源处理器和完整文章 HTML，并在 `http://127.0.0.1:4178/blogs` 提供课程合集和阅读器服务。请使用包含订阅源实现的本地检出目录。外部图片、字体和 dither 脚本仍会从各自的原始公开 URL 加载。

请检查合集筛选与搜索功能，分别点击博客和指南链接，操作文章中的交互图表，并查看明暗两种主题下的移动端与桌面端截图。请在禁用 JavaScript 的情况下检查响应 HTML 中是否包含原始文章的规范地址与完整正文。纯静态服务器无法执行这些阅读器路由。

生成式构建产物与资源版本改写结果不会提交入库。生产环境沿用既有构建流水线，并显式将合集模板打包进服务端函数。
