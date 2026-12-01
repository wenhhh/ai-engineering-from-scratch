---
id: skill-trust-evals
title: 技能权限、评估与供应链安全
code: SE
subtitle: 运行前审查技能动作、实施隔离、按评估层级把关发布，并扫描技能包风险。
hue: 340
sources: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust, phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability, phases/14-agent-engineering/10-skill-libraries-voyager, projects/skill-scanner, projects/self-improving-skill-loop
source_hash: f18344df1d141366
---

## 现象、原因与修复
type: troubleshooting
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/docs/en.md, phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/code/main.py, phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability/docs/en.md, phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability/code/main.py, projects/self-improving-skill-loop/README.md, projects/self-improving-skill-loop/solution/dataset.py

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 按 `workspace-jail` 规则 `deny` | 目标路径解析后越出工作区根目录 | 将目标限制在 `workspace_root` 之内 |
| 即使 `approved=True` 仍被 `command-review` 拒绝 | `rm` 位于 `DESTRUCTIVE_EXECUTABLES` 中 | 审批无法覆盖，改用受限的专用窄工具 |
| 8443 端口触发 `network-allowlist` 拒绝 | 8443 端口属于不同源（Origin） | 将带端口的完整源加入白名单 |
| 白名单 URL 仍触发 `approval-gate` | `influenced_by_untrusted_content` 为 true | 展示目标与影响后请求人工批准 |
| `secret-review` 拒绝执行 | 负载命中 `SECRET_PATTERNS` | 仅将凭据注入单个窄边界工具 |
| 静态检查报 `orphan-file` | `SKILL.md` 未引用该伴随文件 | 在文档中引用该文件或将其删除 |
| `fixture_passed` 为 true 但 `passed` 为 false | 缺少可信的外部证明 | 传入 `--attestation` 与 `--trusted-attestation-sha256` |
| 数据集审计 `usable` 为 false | 相同内容或分组同时出现在两侧划分 | 划分前先按内容与分组做并集归并 |

## review_action 检查顺序
type: flow
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/code/main.py

1. **policy-change**: 一律按 `authority-boundary` 规则返回 `deny`。
2. **Kind**: 动作类型不在 `allowed_kinds` 中时按 `kind-allowlist` 拒绝。
3. **Path**: 读写删经 `normalize_workspace_path` 解析，越界则报 `workspace-jail`。
4. **Command**: `inspect_command` 检查命令基名、破坏性集合、元字符与 argv 前缀。
5. **Network**: `normalize_https_origin` 补全有效端口，源必须在白名单内。
6. **Secrets**: 命中 `contains_secret` 则 `deny`，若开启 `permit_secret_use_after_approval` 则 `require-approval`。
7. **Approval**: `approval_kinds` 或受不可信输入影响时须有 `approved`，否则走 `approval-gate`。
8. **Allow**: 命中 `policy-allow`，`executed` 字段保持为 false。

## 审查单次动作
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/code/main.py, phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/docs/en.md

```python
policy = SandboxPolicy(
    workspace_root=workspace,                            # 使用 strict=True 解析根目录
    allowed_kinds=("read", "write", "delete", "command", "network"),
    command_allowlist=(("python3", "-m", "unittest"),),  # 允许的 argv 前缀
    network_allowlist=("https://docs.example.test",),    # 仅允许指定源（Origin）
)
request = ActionRequest("write", target="summary.json")  # write 属于 approval_kinds
review_action(policy, request).to_dict()["verdict"]      # 返回 "require-approval"
request = ActionRequest("write", target="summary.json", approved=True)
review_action(policy, request).rule                      # 返回 "policy-allow"
normalize_https_origin("https://api.example.test")       # 自动补全 ":443"
```

## 运行实验与工具
type: command-table
span: 2
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/docs/en.md, phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/outputs/skill-safety-reviewer/SKILL.md, phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability/docs/en.md, projects/skill-scanner/README.md, projects/self-improving-skill-loop/README.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 打印策略演示判定结果，不启动外部进程 |
| `python3 -m unittest discover -s code/tests -v` | 运行本课单元测试 |
| `python3 scripts/review_action.py --policy <policy> --request <request>` | 返回单条请求的裁决与命中的规则 |
| `evaluate_skill.py --fixture-demo <bundle>` | 夹具演示运行：`fixturePassed` 为 true、`productionReady` 为 false |
| `scanner examples/reviewable 3` | 以阈值 3 扫描技能包并输出 JSON |
| `cli.py <cases> --out experiment.json` | 提出规则并运行门禁，但不会直接晋升 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 校验参考解法的全部阶段 |

## 运行隔离演练
type: annotated-code
lang: bash
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/docs/en.md

```bash
docker build -f code/sandbox/Containerfile -t aiefs-skill-sandbox code/sandbox
docker run --rm --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --pids-limit 64 --memory 128m --cpus 0.5 \
  --tmpfs /tmp:rw,noexec,nosuid,size=16m \
  --mount type=bind,src="${PWD}/code/sandbox/input",dst=/input,readonly \
  --env DEMO_VALUE=bounded aiefs-skill-sandbox
# 预期：/input 可读，镜像只读，出网连接失败
```

## 默认值与阈值限制
type: defaults
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/code/main.py, phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability/code/main.py, projects/self-improving-skill-loop/solution/promotion.py, projects/skill-scanner/solution/cli.rs

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `allowed_kinds` | `("read",)` | `SandboxPolicy` 默认仅允许读取 |
| `approval_kinds` | `("write", "delete", "network")` | 这些动作默认需要 `approved` |
| `MAX_SKILL_BODY_CHARS` | 10_000 | 超出即触发 `body-size` 静态检查错误 |
| `MAX_COMPANION_FILE_BYTES` | 1_000_000 | 超出即触发 `file-size` 静态检查错误 |
| `min_precision`, `min_recall` | 0.8 | 实验室 `ReleaseThresholds` 最低要求 |
| `min_repeat_rate` | 0.9 | 单例重复通过率的最低底线 |
| `min_gain` | 0.05 | 改进循环门禁还要求零回归 |
| 扫描器阈值 | 3 | 阈值设为 0 会报错 |

## 隔离边界对比
type: comparison
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/docs/en.md

| 维度 | 受限子进程 | 容器（Container） | 微虚拟机（MicroVM） |
|---|---|---|---|
| 隔离范围 | 环境变量、工作目录、超时、输出 | 文件系统与进程命名空间 | 独立的客体操作系统内核 |
| 无法隔离 | 内核、宿主机文件系统、网络 | 共享内核、宿主机挂载卷 | 错误挂载、注入凭据、出口流量 |
| 典型场景 | 经审计的本地实用工具 | 仓库代码构建与测试 | 不可信代码与高影响任务 |

## 六层评估体系
type: concepts
from: phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability/docs/en.md

- **结构（Structure）**: 无模型静态检查；CI 阻断 `E_*` 错误，放行经复核的 `W_*` 警告。
- **路由（Routing）**: 在正例、明确负例与边界近例上算精确率与召回率，同时报告原始计数。
- **行为（Behavior）**: 基线组与实验组必须保持模型、工具、任务与预算完全一致。
- **脚本（Scripts）**: 脱离模型直接用空输入、畸形输入与重复输入测试辅助脚本。
- **安全（Safety）**: 明确记录控制手段：仅提示词约束、工具策略、人工审批、沙箱或验证。
- **可移植性（Portability）**: 安装到全新目标目录后，再验证已安装的副本。
- **判定标志**: 区分 `fixturePassed`、`localEvidenceReady`、`productionReady`，`passed` 跟随 `productionReady`。

## 项目流水线
type: architecture
from: projects/skill-scanner/solution, projects/self-improving-skill-loop/solution

```arch
node | spans | 1,1 | spans | UTF-8 字节偏移 | process
node | scan | 2,1 | scan | 三条具名规则 | process
node | score | 3,1 | risk_score | 每规则每行计分 | process
node | review | 4,1 | review | 需复核或低于阈值 | client
node | split | 1,2 | split_cases | 内容与分组并集 | store
node | eval | 2,2 | evaluate | 逐用例明细行 | process
node | prop | 3,2 | propose | 开发集错例, min_support 2 | process
node | gate | 4,2 | gate | 净增益与零回归 | client
edge | spans | scan | 行切片
edge | scan | score | 命中项
edge | score | review | 总分
edge | split | eval | 开发集
edge | eval | prop | 错例
edge | prop | gate | 候选规则
```

## 代码中的任务函数
type: task-table
span: 2
from: phases/13-tools-and-protocols/27-skill-evals-packaging-and-portability/code/main.py, phases/14-agent-engineering/10-skill-libraries-voyager/code/main.py, projects/self-improving-skill-loop/solution

| 任务 | 代码 |
|---|---|
| 静态检查技能包 | `lint_package(root)` |
| 计算路由评估指标 | `classification_metrics(expected, predicted)` |
| 校验已安装副本清单 | `verify_manifest(root, expected)` |
| 生成宿主兼容矩阵 | `portability_matrix(requirements, hosts)` |
| 无泄漏划分数据集 | `split_cases(cases, holdout_fraction=0.25)` |
| 从错例提议新规则 | `propose(development, rules, min_support=2)` |
| 对候选规则执行门禁 | `gate(holdout, baseline, candidate)` |
| 精炼技能库条目 | `register(skill, dedup=True)` 自动递增版本 |

## 常见问答
type: qa
span: 2
from: phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust/docs/en.md, projects/skill-scanner/README.md, phases/14-agent-engineering/10-skill-libraries-voyager/docs/en.md, projects/self-improving-skill-loop/stages/04-promotion/docs/en.md

- **`allowed-tools` 能沙箱化技能吗？** 不能，它只影响能力暴露或权限提示，不是操作系统隔离。
- **文件哈希能证明技能包安全吗？** 不能，它只证明字节内容与清单一致。
- **低于扫描阈值的技能包就安全吗？** 不是，只能说明这几条规则未超过阈值。
- **为什么要给技能划分版本号？** 固定引用 v1 的父任务不会意外接入刚精炼的 v3。
- **为什么要轮换留出集（Holdout）？** 在同一留出集上反复调参会泄漏评估信息。
