# A2A 101

Agent2Agent 协议 v1.0.1 详解：从设计目的到每一条请求与响应。网页版位于 [aiengineeringfromscratch.com/manual-a2a-101.html](https://aiengineeringfromscratch.com/manual-a2a-101.html)，课程每次发布时也会随附 PDF 文件 `aiefs-manual-a2a-101.pdf`。

## 内容概览

- 共 7 个部分、28 个正文章节：一页看懂协议、AgentCard、数据模型、操作原语、协议绑定、安全与扩展，以及实现 A2A。其后附有 7 个参考章节。
- 31 幅插图，均使用插图套件根据抓取文件绘制。它们在网页端会播放动画，在打印版中则保持静止。
- `capture/` 目录提供了一套抓取套件：三个智能体与一个规划器，仅用 Python 标准库编写，无外部依赖。手册中的每一段代码清单均来自 `capture/out/` 中的文件。
- 一份冲突登记表，记录了规范、proto、文档与参考 SDK 之间 40 处矛盾及各自在上游的当前状态，外加撰写过程中发现的另外 20 处差异。
- 一份对 Python、JavaScript、Java、Go、.NET 与 Rust 六套 SDK 的 14 项行为对比，以及针对抓取套件运行官方测试套件的结果。

## 目录结构

| 路径 | 用途 |
|---|---|
| `manual.json` | 清单文件：版本锁定、部分划分、配色方案、信息来源 |
| `front.md`, `sections/` | 正文内容，每节一个文件 |
| `figures/src/` | 插图源文件，构建生成 `figures/*.svg` |
| `capture/` | 抓取套件，以及录制保存在 `capture/out/` 中的输出 |
| `research/sources/` | 本地归档的 v1.0.1 原版规范、proto 与文档页面及其许可证 |
| `research/*.md` | 正文引用的事实简报与研究笔记 |

## 运行套件

```bash
cd manuals/a2a-101
python3 capture/run.py --check
```

该检查会在 41241 至 41243 端口启动三个智能体，重放全部已录制的交互，并报告 `capture/out/` 中的每个文件是否仍然一致。运行 `python3 capture/run.py` 可重新录制这些文件。`capture/README.md` 说明了每个智能体的行为以及套件与参考 SDK 之间的差异。

## 构建与检查

在仓库根目录执行：

```bash
node manuals/_shared/figkit.js build manuals/a2a-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual a2a-101
```

审计脚本必须输出 `TOTAL 0`。相关规范契约见 [manuals/AUTHORING.md](../AUTHORING.md)。
