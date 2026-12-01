# 技能库 · 从零开始的 AI 工程

规范页面：https://aiengineeringfromscratch.com/skills.html

安装全部技能：`npx skills add rohitg00/ai-engineering-from-scratch`。安装单个技能：追加 `--skill <name>`。支持 Claude、Cursor、Codex、OpenClaw、Hermes 或任何支持读取 SKILL.md 的智能体。

## 01 快速起步

首次接触本课程时使用一次即可。

### start-learning (v1.0.0)

询问你的学习目标与时间安排，运行定级测试，并为你生成可供其他技能读取的学习计划。

- 触发词："开始学习"、"配置课程学习计划"
- 写入文件：LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill start-learning`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/start-learning/SKILL.md

### find-your-level (v1.0.0)

简短的自适应测验，告诉你应从哪个阶段开始以及可以跳过哪些课程。

- 触发词："测测我的水平"、"我应该从哪里开始"
- 写入文件：无。仅输出建议起点。
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill find-your-level`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/find-your-level/SKILL.md

### course-guide (v1.0.0)

给出一个主题、问题或报错信息，它会指出对应讲解的课程和下一步要运行的命令。

- 触发词："哪节课讲 RAG"、"我卡在注意力机制这一节了"
- 写入文件：无。为你指明相关课程。
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill course-guide`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/course-guide/SKILL.md

## 02 日常学习与练习

每次学习时使用，它们会读取并更新你的学习计划。

### learn (v1.0.0)

在终端中逐节讲授下一课内容，提出检验问题，并记录你已完成的学习进度。

- 触发词："/learn"、"教我下一课"
- 写入文件：LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill learn`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/learn/SKILL.md

### lesson-screen (v1.0.0)

在终端旁打开浏览器视图，按步骤展示课程图解并用真实数值追踪代码执行，也能在学习时构建从蓝图到 3D 模型的图示。完成测验后生成包含限时训练与间隔复习的练习页。没有本地浏览器时则提供课程页面链接。

- 触发词："打开课程屏幕"、"为这节课绘制图解"
- 写入文件：包含每一步展示画面的 .lesson-screen 目录
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill lesson-screen`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/lesson-screen/SKILL.md

### check-understanding (v1.0.0)

针对某个阶段对你进行测验，并指明进入下一阶段前需要重读的课程。

- 触发词："测验一下第 3 阶段"、"检查我的理解程度"
- 写入文件：无。输出得分和待复习内容。
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill check-understanding`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/check-understanding/SKILL.md

### build-project (v1.0.0)

每次会话指导课程项目的一个阶段，只给出提示，由你亲自编写代码并运行阶段评分器。

- 触发词："构建项目"、"继续我的项目"
- 写入文件：PROJECTS-LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill build-project`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/build-project/SKILL.md

## 03 专题学习路径

按既定顺序逐课攻克某一专项主题。

### learn-mcp (v1.0.0)

逐课深入模型上下文协议（MCP）路径：客户端、服务端、传输层、安全机制、网关与一致性测试。

- 触发词："教我 MCP"、"继续学习 MCP 路径"
- 写入文件：MCP-LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill learn-mcp`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/learn-mcp/SKILL.md

### learn-agent-skills (v1.0.0)

逐课学习智能体技能（Agent Skills）路径：编写、检索、运行、加固、测试、打包与迁移技能。

- 触发词："教我智能体技能"、"继续技能路径学习"
- 写入文件：AGENT-SKILLS-LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill learn-agent-skills`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/learn-agent-skills/SKILL.md

### learn-reverse-engineering (v1.0.0)

逐课掌握逆向工程路径：阅读自己构建的编译程序、反汇编解码、语义提升、记录证据并证明重构产物等价。

- 触发词："教我逆向工程"、"继续逆向工程路径"
- 写入文件：REVERSE-ENGINEERING-LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill learn-reverse-engineering`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/learn-reverse-engineering/SKILL.md

## 04 认证备考

通过系统课程、实验与限时模拟考准备专业认证考试。

### claude-certification (v1.0.0)

面向四条独立 Claude 认证路线的导师：选择路线、逐课学习、运行实验并完成模拟考试。

- 触发词："准备 Claude 认证"、"恢复我的认证学习"
- 写入文件：CLAUDE-CERTIFICATION.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill claude-certification`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/claude-certification/SKILL.md

### mcpa-certification (v1.0.0)

面向 Model Context Protocol Associate（MCPA）考试的导师：包含核心课程、实战实验以及带解析的练习题。

- 触发词："准备 MCPA"、"MCPA 模拟考试"
- 写入文件：MCPA-CERTIFICATION.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill mcpa-certification`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/mcpa-certification/SKILL.md

## 05 面试实战演练

每次练习一道 AI 工程面试题或一次故障演练场景。

### interview-prep (v1.0.0)

每次提出一道面试题或一个事故场景并等待你的回答。随后对照面试题库评分，逐题追问，并将暴露出的知识盲区导向对应课程或手册章节。

- 触发词："模拟面试"、"运行一个故障演练场景"
- 写入文件：INTERVIEW-LEARNING.md
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill interview-prep`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/interview-prep/SKILL.md

## 06 制作图解与技术手册

用于编写与本站风格完全一致的图解与技术手册。

### course-style (v1.0.0)

定义浅色与深色配色、字体、图解标注以及清晰简明的技术写作规范，同组其他技能都会读取它。

- 触发词："使用课程样式规范"、"检查这段文字的表达是否清晰"
- 写入文件：无。供其他技能读取。
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill course-style`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/course-style/SKILL.md

### blueprint-figure (v1.0.0)

为课程、README 和技术手册生成静态 SVG 图解。内置 9 种图示类型、配色规范以及标签字号与重叠检查。

- 触发词："绘制请求路径图解"、"为这节课制作 FIG_012"
- 写入文件：单个 SVG 文件
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill blueprint-figure`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/blueprint-figure/SKILL.md

### motion-figure (v1.1.0)

制作动态与交互式图解：SVG 动画、滑块微件、带控制面板且实时计算结果的图示，以及类似本页顶部的抖动点阵色带。

- 触发词："将这个概念动画化"、"演示这个系统如何工作"
- 写入文件：课程内嵌图解、独立图解页或抖动点阵色带
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill motion-figure`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/motion-figure/SKILL.md

### isometric-explainer (v1.0.0)

制作逐步演示流程的等距视角交互机器。由经过测试的状态模型驱动，可通过控件触发部件故障并观察失效表现。

- 触发词："用机器模型解释缓存如何淘汰条目"、"为这节课制作等距交互演示"
- 写入文件：独立 HTML 页面及其源码
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill isometric-explainer`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/isometric-explainer/SKILL.md

### write-manual (v1.1.0)

针对单个工具在特定锁定版本下编写深度技术手册，包含溯源信息、目录、每段代码清单的离线捕获快照、配套图解与自动审计。

- 触发词："为这个工具编写手册"、"启动一份 101 手册"
- 写入文件：手册目录：manual.json、章节、图解与快照
- 安装命令：`npx skills add rohitg00/ai-engineering-from-scratch --skill write-manual`
- 源码地址：https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/skills/write-manual/SKILL.md

## 07 课程交付物

409 项技能与 100 个提示词位于 `phases/**/outputs/` 目录下。可使用 `python3 scripts/install_skills.py <target> --phase <n>` 或 `--tag <tag>` 安装。
