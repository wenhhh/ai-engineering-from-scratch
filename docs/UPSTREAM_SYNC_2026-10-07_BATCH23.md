# 第 23 批：认证共享界面与过期草稿计时修复

日期：2026-10-07。接续提交 fe3f3c3f，分支 translation/zh-cn-full。固定上游 c02ca08d。本批不增加实践项目，主体进度仍为48/48。

## 实际交付

六份生产文件：site/certifications.js、site/certification-ui.js、site/build.js、site/certifications.html、site/certification.html、site/assessment.html。新增独立的40项显示文案映射，补齐认证卡片、导师链接、基础级／选择题等已知枚举、复习角色、可选拓展、跨路径参考标签和独立练习标题。未知动态文本保持原值，并沿用既有转义流程。

静态目录文字由build.js生成，不能只修改当前生成HTML，否则下次构建会回退英文。三个页面先加载显示模块，再加载原阅读器。无JavaScript的目录链接、卡片和无障碍标签也应用相同中文文案；路径、链接目标、脚本原相对顺序、代码块与命令不变。

来源核验日期只调整显示格式，未改考试元数据、资格、价钱或来源核验日期。本批没有联网重新核验官方考试信息。MCPA字段items虽然存在，itemCountPublished=false时仍显示未公布，不将其猜成已发布的官方题数。

## 两处实际修复

**纯日期受时区影响。** 原代码将YYYY-MM-DD按时间戳解析，再按读者本地时区显示；在UTC以西，日期可能提前一天。新模块将日期值按UTC日历日期显示，保留日期本身。在America/Los_Angeles、Asia/Shanghai、Pacific/Honolulu、UTC四组子进程环境下，2026-09-24均显示为2026年9月24日；无效日期不滚动成另一日期。

**恢复过期草稿会重复提交。** 固定上游与本批接续前代码具有相同计时器逻辑：初次tick同步提交后，又创建新的interval。隔离复现观察到一次提交后仍残留一个计时器，下次tick导致第二条历史记录。本批先创建interval，再执行初次tick，让提交函数能够清除它，同时清空旧句柄。恢复、正常到期、重考和不限时情形均经过事件测试。评分与记录提交的17个保护函数保持逐字节一致，仅修复计时器生命周期。

## 验证结果

| 检查 | 结果 |
|---|---:|
| 全站构建与项目严格构建 | 退出0 |
| Node全量回归 | 799项通过 |
| Python项目回归（不含书籍模块） | 314项通过 |
| 新增中文界面／行为测试 | 38项，已包含在Node总数 |
| 新增源码结构保护测试 | 10项，已包含在Python总数 |
| 实际认证界面 | 2个项目、5条路径、12套评估 |
| 实际题目渲染 | 505题，原选项与顺序保持 |
| 四选项子集计分检查 | 8080组，原评分一致 |
| 认证JSON文件 | 116份逐字节不变 |
| 既有内容文件记录 | 1969条不变 |
| 既有实践共享界面记录 | 6条不变 |
| git diff --check | 退出0 |

事件测试执行真实certifications.js和certification-progress.js，覆盖单／多选、未作答计错、解析在提交后显示、重新考试、读取最近结果、旧版v1草稿、无效草稿、不同页签独立记录、存储不可用、到期自动提交、跨路径补习、加载失败和未知ID。输入使用真实题库与明确的合成记录，未访问用户浏览器资料。

测试初始化曾漏传parseReadme要求的README和roadmap参数；只修改新增测试准备代码，生产解析器和原测试未改。原始失败日志保留，以区分检查脚本错误和真实计时器缺陷。现有评分、构建和路径测试仍逐字节保留。

## 证据与源文件边界

[执行证据](validation/2026-10-07-batch23.json)保存全量日志摘要及正文、原缺陷复现、源码哈希、统计口径和限制。site/fixtures/certification-ui-zh.json保存可逆修改、保护函数、116份原JSON摘要和1975条此前记录。

新增的六条认证界面凭据单独登记在completedCertificationUIFiles，不增加课程或项目正文翻译数量。certifications.html使用排除GENERATED:CERTIFICATION-DISCOVERY内容的外壳投影哈希；其余五文件使用完整哈希。生成目录内容由构建函数产生，保持未暂存，不与源码变更混入同一提交。其他三份既有生成差异也保留。

## 尚未验收

本批是轻量DOM与内存localStorage测试，不是浏览器像素、排版、实际剪贴板或屏幕阅读器验收。未重跑48项实践的全部算法阶段套件，未安装可选SDK，未访问外部模型／账户，未重录媒体、重建电子书、授予学习者资格、推送GitHub或部署网站。此前八项运行缺口与旧上游问题保持原记录；例如MCPA第17课第三题答案键仍未修正。

## 提交与下一项

- `516edede` feat(i18n): localize certification shared interfaces
- `689863d0` fix(certifications): stop duplicate submissions on expired drafts
- `abda691c` test(i18n): verify certification UI and persisted drafts

检查点自身另行提交。下一项是实际仍未译的共用材料，而非增加测试占位任务：projects/README.md，然后projects/AUTHORING.md、projects/SUBMITTING.md、skills/build-project/SKILL.md和.claude/skills/build-project/SKILL.md。共用路线图和维护脚本还需后续扫描。每批五个实践的设置保留，但48项主体已完成，不虚构新项目。
