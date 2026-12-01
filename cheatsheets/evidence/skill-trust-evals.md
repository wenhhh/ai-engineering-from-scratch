# Evidence: cheatsheets/skill-trust-evals.md

缩写: L26 = phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust, L27 = phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability, L10 = phases/14-agent-engineering/10-skill-libraries-voyager, PS = projects/skill-scanner, PL = projects/self-improving-skill-loop. d = docs/en.md, c = code/main.py.

## 现象、原因与修复 (troubleshooting, 8 rows)
- workspace-jail 拒绝，路径解析越界，示例 `../outside.txt`: L26/c:128-129, 199-201, 310
- command-review 即使 approved=True 仍拒绝 `rm`，DESTRUCTIVE_EXECUTABLES 需窄工具: L26/c:69, 144-145, 204-206, 311; L26/d:166
- 8443 端口属不同源需单独加白: L26/d:222; network-allowlist 拒绝: L26/c:233-240
- 受不可信内容影响时触发 approval-gate，展示目标与影响: L26/c:263-283, 312-316; L26/d:234
- 命中 SECRET_PATTERNS 报 secret-review 拒绝，仅注入窄工具: L26/c:62-66, 242-260; L26/d:207
- orphan-file 静态检查问题，SKILL.md 未直接引用: L27/c:279
- fixture_passed 为 true 而 passed 为 false，--attestation 与 --trusted-attestation-sha256: L27/d:394, 396-402, 434, 609-610; L27/c:972, 1006
- 内容或分组泄漏致 usable 为 false，划分前需归并: PL/solution/dataset.py:66-73; PL/README.md:5

## review_action 检查顺序 (flow, 8 steps)
1. policy-change 按 authority-boundary 返回 DENY: L26/c:178-184
2. 不在 allowed_kinds 中按 kind-allowlist 拒绝: L26/c:185-191
3. read/write/delete 经 normalize_workspace_path，越界报 workspace-jail: L26/c:195-201
4. inspect_command 查基名、破坏性集合、git clean/reset、元字符与前缀: L26/c:139-155, 203-206
5. normalize_https_origin 默认补 443 端口并查白名单: L26/c:117-120, 208-240
6. contains_secret 返回 DENY 或 permit_secret_use_after_approval 时 REQUIRE_APPROVAL: L26/c:242-260
7. approval_kinds 或不可信影响需 approved，否则 approval-gate: L26/c:262-283
8. policy-allow，executed 默认 False: L26/c:50, 285-292

## 审查单次动作 (annotated-code, 11 lines)
- SandboxPolicy 演示配置（workspace_root、allowed_kinds、command_allowlist、network_allowlist）: L26/c:300-305
- strict=True 解析工作区根目录: L26/c:124
- 网络白名单仅限源（origin_only）: L26/c:91-94, 221-224
- ActionRequest("write", target="summary.json") 带或不带 approved=True: L26/c:308-309
- write 属于默认 approval_kinds: L26/c:26
- verdict 取值 "require-approval" 与 to_dict: L26/c:17, L26/c:52-55
- rule 取值 "policy-allow": L26/c:287
- normalize_https_origin 补全 443 端口与 api.example.test 示例: L26/c:117-120; L26/d:222

## 运行实验与工具 (command-table, 7 rows)
- python3 code/main.py 模拟裁决，不启动进程: L26/d:291, 298
- python3 -m unittest discover -s code/tests -v: L26/d:292
- python3 scripts/review_action.py --policy ... --request ...: L26/outputs/skill-safety-reviewer/SKILL.md:16-17
- evaluate_skill.py --fixture-demo，fixturePassed true、productionReady false: L27/d:474-480
- scanner examples/reviewable 3 输出带版本 JSON: PS/README.md:31, 34
- cli.py ... --out experiment.json，无 --promote-to 不晋升: PL/README.md:30, 37
- python3 scripts/project_test.py ... --all --solution --strict: PS/README.md:41, 45

## 运行隔离演练 (annotated-code, 7 lines)
- docker build 与 docker run 参数: L26/d:307-313
- 探针预期：input 可读、镜像只读、/tmp 受限、网络失败: L26/d:315

## 默认值与阈值限制 (defaults, 8 rows)
- allowed_kinds ("read",): L26/c:23
- approval_kinds ("write", "delete", "network"): L26/c:26
- MAX_SKILL_BODY_CHARS 10_000 与 body-size 错误: L27/c:23, 186
- MAX_COMPANION_FILE_BYTES 1_000_000 与 file-size 错误: L27/c:24, 258
- ReleaseThresholds 中 min_precision 与 min_recall 0.8: L27/c:630-631
- min_repeat_rate 0.9 对照最低单用例通过率: L27/c:632, 962
- min_gain 0.05，晋升要求零回归: PL/solution/promotion.py:13, 25
- 扫描器阈值默认 3，0 报错: PS/solution/cli.rs:81-83

## 隔离边界对比 (comparison, 3 rows)
- 受限子进程行: L26/d:243
- 容器行: L26/d:244
- 微虚拟机行: L26/d:247

## 六层评估体系 (concepts, 7 bullets)
- 结构层无模型静态检查，E_* 阻断、W_* 放行: L27/d:99-121
- 路由层各类用例、精确率与召回率、原始计数: L27/d:125-148
- 行为层保持基线与实验组一致: L27/d:170-177
- 脚本层脱离模型测试边界用例: L27/d:217-230
- 安全层记录控制类型: L27/d:253
- 可移植性安装到新目录并校验副本: L27/d:259-265
- fixturePassed、localEvidenceReady、productionReady 与 passed: L27/d:390-394

## 项目流水线 (architecture, 8 nodes, 6 edges)
- spans 按字节偏移切分: PS/solution/stage1.rs:2-23
- scan 执行三条具名规则: PS/solution/stage2.rs:7-17
- risk_score 按规则与行计分: PS/solution/stage3.rs:9-11
- review 输出需复核或低于阈值: PS/solution/stage4.rs:15-23
- split_cases 按内容与分组并集划分: PL/solution/dataset.py:13, 24-50
- evaluate 输出逐用例结果行: PL/solution/skill.py:20-31
- propose 基于开发集错例与 min_support 2: PL/solution/propose.py:13, 29-39
- gate 校验增益与回归: PL/solution/promotion.py:13-25

## 代码中的任务函数 (task-table, 8 rows)
- lint_package(root): L27/c:157
- classification_metrics(expected, predicted): L27/c:322
- verify_manifest(root, expected): L27/c:533
- portability_matrix(requirements, hosts): L27/c:595
- split_cases(cases, holdout_fraction=0.25): PL/solution/dataset.py:13
- propose(development, rules, min_support=2): PL/solution/propose.py:13
- gate(holdout, baseline, candidate): PL/solution/promotion.py:13
- register(skill, dedup=True) 递增版本: L10/c:29-39

## 常见问答 (qa, 5 bullets)
- allowed-tools 仅影响能力与权限提示，非 OS 隔离: L26/d:68
- 哈希仅证明字节匹配清单而非安全: L26/d:113
- 低于阈值不代表安全: PS/README.md:38
- 固定引用 v1 的父任务不会自动升级 v3: L10/d:88
- 在同一留出集反复调参会泄漏信息: PL/stages/04-promotion/docs/en.md:5
