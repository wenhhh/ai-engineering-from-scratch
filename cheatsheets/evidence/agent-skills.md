# Evidence: cheatsheets/agent-skills.md

缩写: P = phases/13-tools-and-protocols. L22 = P/22-skills-and-agent-sdks, L24 = P/24-skill-discovery-and-progressive-disclosure, L25 = P/25-skill-invocation-and-routing, SR = projects/skill-router, SI = projects/skill-installer, SV = projects/skill-validator. d = docs/en.md, c = code/main.py, sm = solution/main.ts, sc = solution/cli.ts.

## 技能生命周期 (flow, 8 steps)
- 发现: L22/d:305
- 校验: L22/d:306
- 编目: L22/d:307
- 选择: L22/d:308
- 激活: L22/d:309
- 渐进披露: L22/d:310
- 执行: L22/d:311
- 验证: L22/d:312

## 安装、调用与移除 (command-table, 7)
- npx skills add ... --skill skill-contract-reviewer --full-depth 嵌套技能包: L22/d:91, 95-97
- /skill-contract-reviewer 后接请求: L22/d:121, L25/d:87
- Codex 中的 /skills: L22/d:120, L25/d:87
- python3 <SKILL_ROOT>/scripts/check_skill.py <TARGET_ROOT>/my-first-skill 展示 argv、cwd 与退出码: L22/d:129, 146-148
- npx skills remove skill-contract-reviewer 使用相同宿主与作用域: L22/d:171-174
- python3 scripts/install_skills.py /tmp/aiefs-skills --phase 13 --type skill 生成 manifest.json: L22/d:411-415
- python3 -m unittest discover -s code/tests -v: L22/d:365, L24/d:238, L25/d:261

## 实战项目运行与评分 (task-table, 8)
- --init learning-artifacts/skill-router: SR/README.md:14
- --stage 1 --path learning-artifacts/skill-router: SR/README.md:15
- node learning-artifacts/skill-router/cli.ts ... examples/skills ... examples/request.json: SR/README.md:30
- node learning-artifacts/skill-installer/cli.ts inspect ... orchard-release.json codex: SI/README.md:30
- cli.ts install bundle.json agent root expected-source-digest: SI/sc:9, SI/README.md:37
- rustc --edition=2021 learning-artifacts/skill-validator/cli.rs -o learning-artifacts/skill-validator/validator: SV/README.md:30
- validator projects/skill-validator/examples/orchard-release 2000 --activate references/restore.md: SV/README.md:31. 默认预算 2000: SV/solution/cli.rs:57
- python3 scripts/project_test.py skill-validator --all --solution --strict: SV/README.md:41

## 校验、编目、披露与路由（课程） (annotated-code, 11 lines)
- validate_skill_text(text, directory_name, allowed_runtime_extensions=()): L22/d:353
- select_primitives(task) 映射到代码、指令、技能、钩子、子智能体、MCP 工具: L22/d:357
- discover_scope(Scope("project", project_root)) 与用户作用域: L24/c:373-376
- discover_scope 仅检查直接子目录: L24/d:248
- build_catalog(candidates, precedence=("project", "user"), budget=CatalogBudget(max_entries=10, max_catalog_chars=2_000)): L24/c:377-381
- load_skill_body 第 2 层，load_reference 第 3 层: L24/c:383-384, L24/d:228-230
- validate_reference(skill_directory, reference) 路径包含校验: L24/c:301, L24/d:229
- route_request(skills, request, adapter) 先过滤资格再排序: L25/c:217-221, L25/d:254
- build_invocation_matrix(policy) 2x2 视图: L25/c:195, L25/d:253

## 路由器与安装器（项目） (annotated-code, 8 lines)
- loadCatalog(root) 读取 SKILL.md 与 routing.json: SR/sc:5, 14-48
- rank(skills, query, files) 关键词 2、路径 3: SR/sm:50, 60
- plan(skills, selected, allowed) 依赖优先: SR/sm:78-102
- route(..., margin = 1) 与四种状态: SR/sm:104-125
- safePath(name) 拒绝点段、绝对路径、盘符前缀、反斜杠: SI/sm:23-31
- translate(bundle, agent) 重建带引号头部、保留正文: SI/sm:64-75
- digest(bundle.files) 排序键值对 SHA-256: SI/sm:55-63, 83
- install(root, bundle, agent, expectedDigest) 带备份分阶段重命名: SI/sm:76-81, 134-156

## 人工与模型调用权限矩阵 (comparison, 4 rows)
- 人工可调用行（共享与仅限人工）: L25/d:62-65
- 模型可调用行（共享与仅限模型）: L25/d:62-65
- 单个宿主字段行（默认值）: L25/d:69
- 示例行（测试规划、发布准备、内部风格指南、已弃用包）: L25/d:62-65
- 默认双向、disable-model-invocation: true 仅人工、user-invocable: false 仅模型: L25/d:69

## 限制与默认值 (defaults, 8)
- name 上限 64 与 NAME_PATTERN: L22/c:19, 150-151
- description 上限 1024，说明做什么和何时用: L22/c:171-174, L22/d:244
- compatibility 上限 500: L22/c:187-191
- max_description_chars 240: L24/c:33
- max_catalog_chars 8_000: L24/c:34
- 正文与参考资料 max_chars 12_000: L24/c:289, 329
- model_threshold 0.2: L25/c:44
- margin = 1，小于该差值判歧义: SR/sm:109, 114-115

## 故障与修复 (troubleshooting, 8)
- 无命中得分时返回 no-match: SR/sm:70, 113
- 差值低于 margin 时返回 ambiguous: SR/sm:114-115, SR/project.json:103
- 权限不足导致 blocked 与 permission denied: SR/sm:93-94, 122-123
- 标签、别名、多行或流式值报 unsupported YAML syntax；接受普通或双引号标量: SV/solution/stage1.rs:22-27, SV/README.md:5, 37
- integrity mismatch 时用 inspect 查 source_digest: SI/sm:83-84, SI/sc:12-18
- modified installation 将修改移入源技能包: SI/sm:113-118, SI/stages/04-upgrades/docs/en.md:5
- 技能不可用时重扫或开新会话: L22/d:110-111, 150-151
- 模型未选用需查发现日志与目录预算: L24/d:40-48, 173-177

## 编写规范 (tips, 6)
- name 匹配父目录名: L22/d:244
- 能力子句加触发子句: L24/d:105-111
- 反向边界与近似误触发测试: L25/d:120, 167-173
- 先过滤资格再排序并学会放弃: L25/d:142-147
- Shell 命令中不得插入原始参数: L25/d:190
- 声明依赖与回退方案，不可用时中止: L22/d:339-341

## 常见问题 (qa, 5)
- 钩子 vs 技能: L22/d:389-390
- 工具 vs 技能: L22/d:391, 318
- 显式调用仍需过策略门禁: L25/d:89
- 路由器只输出计划不执行: SR/README.md:37
- 安装成功不等于已被激活: SI/README.md:37
