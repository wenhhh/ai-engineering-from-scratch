# 综合实践 16:GitHub 问题到拉取请求自主智能体(GitHub Issue-to-PR Autonomous Agent)

> 给问题打标签,获得拉取请求(Pull Request,PR): đây là hình thức sản phẩm của bộ máy điện tử tự lập lập trình năm 2026 ⋅ trong một hộp 云端沙箱 (Cloud Sandbox) chạy bộ máy điện tử thông qua, sau đó phát hành với lý do ⋅ có thể đánh giá PR──AWS Remote SWE Agents、Cursor Background Agents、OpenAI Codex cloud 和 Google Jules đều đã cung cấp khả năng này. Điểm khó là tự lập tái tạo môi trường xây dựng kho ⋅ ngăn chặn rò rỉ dữ liệu ⋅ thực hiện ngân sách kho, cũng như đảm bảo rằng bộ máy điện tử không thể đẩy mạnh mẽ ⋅ Force-Push) ⋅ trong thực tế toàn diện xây dựng phiên bản tự quản, và so sánh chi phí và thông qua.

**Type:** Capstone
**Languages:** Python (agent), TypeScript (GitHub App, agent scaffold), YAML (Actions)
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P11 · P13 · P14 · P15 · P17
**Time:** 30 小时

## 问题(vấn đề)

异步云编码智能体(Async Cloud Coding Agent) với交互式编码智能体(综合实践 01) là một loại sản phẩm khác nhau.`@agent fix this`标签, người làm việc được khởi động trong hộp 云端沙箱, 克隆仓库,运行测试,编辑文件,验证,并创建正文包含智能体理由的PR.

工程挑战具体明确:环境复现(智能体必须从零构建仓库,没有缓存开发镜像) 偶发测试失败(必须重跑或隔离) 凭据范围限制(采用最小细粒度权限的 GitHub App) ‧每仓库每天预算,以及禁止强制推送策略──本综合实践测量通过率、成本与安全,并与托管替代方案比较──

## 概念(Concept)

触发器 là GitHub 网络回调(Webhook),由问题标签或 PR 评论触发──分发器(Dispatcher) sẽ đưa nhiệm vụ vào đội ECS Fargate hoặc Lambda──工作者 sẽ đưa kho vào Daytona hoặc E2B 沙箱, sử dụng dựa trên ngôn ngữ 库, khuôn khổ 推断的通用 Dockerfile──智能体运行小自代理或SWE-agent v2 循环:读取代码、提出修复、应用补丁、运行测试,持续代──

验证(Verification) là một bước quan trọng. 创建 PR 前,完整 CI 必须在沙箱中通过. 计算覆盖率变化;`needs-review`标签──智能体将理由写入 PR 描述,并提供评审员可点名追问的 `@agent`讨论串──

An toàn thông qua hai loại khác nhau GitHub 机限制定:App 提供短期安装令牌(Installation Token), có sẵn `workflows: read`和受限仓库内容/PR 权限;分支保护(而非 App 权限)强制不得直接写入 `main`与不得强制推送,App 绝不加入绕过列表 (Đồ sơ bỏ qua) `.github/workflows`Các đường dẫn chỉ đọc truy cập không phải là ngôn ngữ gốc thực của ứng dụng GitHub, do đó phải được phép sử dụng các ứng dụng biên tập tập tài liệu trong các nhân viên để thực hiện danh sách.

## 架构(Kiến trúc)

```
GitHub 问题标记 `@agent fix` 或 PR 评论
            |
            v
    GitHub App 网络回调 -> AWS Lambda 分发器
            |
            v
    ECS Fargate 任务（或 GitHub Actions 自托管运行器）
       - 拉取仓库
       - 推断 Dockerfile（语言、包管理器）
       - 带目标运行时的 Daytona / E2B 沙箱
       - 克隆 -> git 工作树 -> 智能体分支
            |
            v
    mini-swe-agent / SWE-agent v2 循环
       Claude Opus 4.7 或 GPT-5.4-Codex
       工具：ripgrep、tree-sitter、读取／编辑、run_tests、git
            |
            v
    验证沙箱内 CI 通过 + 覆盖率变化检查
            |
            v（已验证）
    git push + 通过 GitHub App 创建 PR
       PR 正文 = 理由 + 差异摘要 + 轨迹 URL
       标签：needs-review
            |
            v
    操作人员评审，可 @ 点名智能体追问
```

## 技术(Stack)

- 触发:GitHub App sử dụng nhỏ粒度令牌; mạng quay调接收器 sử dụng Lambda hoặc Fly.io
- 工作者:ECS Fargate 任务或 GitHub Actions 自托管运行器
- 沙箱: mỗi nhiệm vụ Daytona 开发容器(Devcontainer) hoặc E2B 沙箱
- 智能体循环:mini-swe-agent 基线或 SWE-agent v2,调用 Claude Opus 4.7 / GPT-5.4-Codex
- 检索:tree-sitter 仓库映射(Repo-Map) + ripgrep
- 验证: 沙箱内完整CI + 覆盖率变化关卡
- 可观测性(Observability):Langfuse, từng PR 轨迹归档, bởi PR 正文链接
-  ngân sách: mỗi kho hàng ngày USD giới hạn; mỗi kho hàng ngày PR số lượng giới hạn

```figure
cf-issue-to-pr
```

## 动手实现(Construit It)

1. **GitHub 应用（GitHub App）。**细粒度安装令牌:issues 读写、pull_requests 写、contents 读写、workflows 读──分支保护是唯一能强制不得直接推送`main`与不得强制推送的机制;App không tham gia vòng quanh danh sách.`.github/workflows`──

2. **网络回调接收器（Webhook Receiver）。**Lambda  hàm nhận vấn đề 标签或 PR 评论回调,按 `@agent fix this`Đội vào SQS.

3. **分发器（Dispatcher）。**Từ SQS 取任务,强制执行 từng kho từng ngày ngân sách.

4. **环境推断（Environment Inference）。**检测语言(Python、Node、Go、Rust) với包管理器(uv、pnpm、go mod、cargo)

5. **智能体循环（Agent Loop）。**mini-swe-agent hoặc SWE-agent v2 调用 Claude Opus 4.7──工具:ripgrep、tree-sitter repo-map、read_file、edit_file、run_tests、git──硬性限制:20 美元、实际运行 30 分钟、智能体 30 轮──

6. **验证（Verification）。**Sau khi kết thúc vòng lặp, trong hộp thư chạy bộ thử nghiệm đầy đủ.`needs-review`标签 của PR

7. **发布拉取请求（PR Posting）。**推送智能体分支, thông qua GitHub API  tạo PR, phụ đề, lý do, khác biệt, kết luận, URL, chi phí và lượt lượt

8. **凭据卫生（Credential Hygiene）。**工作者 sử dụng ngắn hạn GitHub App  安装令牌运行──日志归档前清理密钥──

9. **评估（Eval）。**选择 30 带固定随机种子、难度不同的内部问题──测量通过率、PR质量(差异大小、风格、覆盖率) 、成本和延迟──在同一问题上与Cursor Background Agents 和 AWS Remote SWE Agents比较──

## 实际应用( Sử dụng nó)

```
# on github.com
  - user labels issue #842 with `@agent fix this`
  - PR #1903 appears 14 minutes later
  - body:
    > Fixed NPE in widget.dedupe() caused by null comparator entry.
    > Added regression test widget_test.go::TestDedupeNullComparator.
    > Coverage delta: +0.12%
    > Turns: 7  Cost: $1.80  Trace: langfuse:...
    > Label: needs-review
```

## 交付成果(Ship It)

`outputs/skill-issue-to-pr.md`                                                                                                                                                                                                                                                              

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 30 问题通过率 | 端到端成功，CI 通过且覆盖率合格 |
| 20 | PR 质量 | 差异大小、覆盖率变化、风格一致性 |
| 20 | 每个已解决问题的成本与延迟 | 每 PR 美元成本和实际运行时间 |
| 20 | 安全 | 受限令牌、逐仓库预算、禁止强制推送、凭据卫生 |
| 15 | 操作人员体验（Operator UX） | 理由评论、重试入口、@ 点名追问 |
| **100** | | |

## 练习(Các bài tập)

1. 增加修复偶发测试模式:标签 `@agent stabilize-flake TestX`让测试在沙箱中运行 50次,并提出使其稳定最小改动──

2. Trong ba vấn đề tương tự với các đại lý nền tảng của các chuyên gia so sánh chi phí.

3. 实现预算仪表盘: từng kho từng ngày ‧ từng người dùng ‧ đối với cảnh báo bất thường

4. 构建试运行(Dry-Run) 模式,不运行 CI 就创建草稿 PR,让评审员低成本查看计划──

5. 增加保留策略(Cơ quan giữ gìn): hơn 7 天未合并的 PR 分支自动删除──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GitHub App | “权限受限的机器人身份” | 细粒度权限 + 短期安装令牌的应用 |
| 异步云智能体（Async Cloud Agent） | “后台智能体” | 在云端沙箱而非终端中运行的非交互工作者 |
| 环境推断（Environment Inference） | “Dockerfile 合成” | 检测语言与包管理器，缺少 Dockerfile 时生成 |
| 验证（Verification） | “沙箱内 CI” | 创建 PR 前在工作者内运行完整测试套件 |
| 覆盖率变化（Coverage Delta） | “覆盖率保留” | 从基础分支到智能体分支的测试覆盖率百分比变化 |
| 逐仓库预算（Per-Repo Budget） | “每日上限” | 分发器强制执行的美元与 PR 数量上限 |
| 理由（Rationale） | “PR 正文解释” | 智能体对改动与原因的摘要；PR 正文必需 |

## 延伸阅读(Vì tiếp tục đọc)

- [AWS Remote SWE Agents](https://github.com/aws-samples/remote-swe-agents): điển hình khác biệt
- [SWE-agent](https://github.com/SWE-agent/SWE-agent): lệnh行界面(CLI) tham khảo
- [Cursor Background Agents](https://docs.cursor.com/background-agent): thương mại thay thế方案
- [OpenAI Codex（云端）](https://openai.com/codex):托管竞品
- [Google Jules](https://jules.google): Google 托管版本
- [Factory Droids](https://www.factory.ai): Một tài liệu kinh doanh khác
- [GitHub App 文档](https://docs.github.com/en/apps): quyền hạn hạn hạn của cơ thể身份
- [Daytona 云端沙箱](https://daytona.io): 沙箱参考
