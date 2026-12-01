# 手册（Manuals）

一本手册只聚焦一个主题及其某个确切版本，从设计目的讲起，一直剖析到每一次请求与响应。课程讲解一个概念后便继续向前；而手册会一直停留在同一个系统上，直到你能预测它在手册未展示场景下的行为。

每本手册都遵循同样的规则：

- 扉页锁定了版本号、源码提交（commit）以及事实验证日期。
- 你看到的每一条记录都来自真实运行。每本手册自带的采集套件（capture kit）会离线驱动目标系统，不依赖网络也不需要密钥，并且每段清单（listing）都标明了截取自哪个文件。
- 每一项论断都可追溯至分级来源（ranked source），每一节末尾都列出了撰写所依据的文件。
- 图表使用统一的配色编码和箭头语法，确保同一颜色或虚线在每一页上都代表相同的含义。

每本手册都有位于 `aiengineeringfromscratch.com/manual-<id>.html` 的网页版，以及随每次发布附带的 PDF 版本 `aiefs-manual-<id>.pdf`。

## 编写手册

请先阅读 [AUTHORING.md](AUTHORING.md)。它定义了手册与章节的结构、Markdown 子集、图表类型与配色、采集套件规范，以及审计工具强制检查的文本限制。

```bash
node --test site/test_manuals.js
node site/build-manuals.js
node scripts/audit_manuals.js --manual <id>
```
