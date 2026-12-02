# 综合实践 16:GitHub 问题到拉取请求自主智能体(GitHub Issue-to-PR Agente Autônomo)

> 给问题打标签,获得拉取请求(Pull Request,PR): é essa a forma de produto do sistema inteligente em código autônomo em 2026 ⋅ em um cloud shasha (Cloud Sandbox) ⋅ em que um sistema inteligente é operado, é testado, é emitido e pode ser avaliado ⋅ em PR⋅AWS Remote SWE Agents、Cursor Background Agents、OpenAI Codex cloud 和 Google Jules ⋅ já forneceu essa capacidade ⋅ dificuldade é a de construir um ambiente de armazenamento em rede automática ⋅ prevenir a fuga de dados ⋅ implementar um orçamento de armazenamento, bem como garantir que o sistema inteligente não possa ser forçado a propagar ⋅ Force-Push ⋅ em uma prática abrangente de construir uma versão autônoma, e comparar custos e passagem com um sistema alternativo de gestão ⋅

**Type:** Capstone
**Languages:** Python (agent), TypeScript (GitHub App, agent scaffold), YAML (Actions)
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P11 · P13 · P14 · P15 · P17
**Time:** 30 小时

## 问题(Problema)

异步云编码智能体(Async Cloud Coding Agent) 交互式编码智能体(综合实践 01) 是不同产品类别──其交互入口是GitHub 标签──你给问题添加 `@agent fix this`标签,工作者便在云端沙箱启动、克隆仓库、运行测试、编辑文件、验证,并创建正文包含智能体理由的PR──没有交互循环,也没有终端──AWS Remote SWE Agents、Cursor Background Agents、OpenAI Codex cloud、Google Jules和 Factory Droids 都趋于这种形态──

工程挑战具体明确:环境复现(智能体必须从零构建仓库,没有缓存开发镜像) 偶发测试失败(必须重跑或隔离) 凭据范围限制(采用最小细粒度权限的 GitHub App) ‧个仓库每天预算,以及禁止强制推送策略──本综合实践测量通过率、成本与安全,并与托管替代方案比较──

## 概念(Concept)

触发器是 GitHub 网络回调(Webhook),由问题标签或 PR 评论触发──分发器(Dispatcher) vai entrar em equipe com a ECS Fargate ou Lambda──工作者 vai colocar em depósito em Daytona ou E2B 沙箱, usando o Dockerfile geral de acordo com a linguagem do depósito、 framework 推断──智能体运行小自代理或SWE-agent v2 循环:读取代码、提出修复、应用补丁、运行测试,持续代──

验证(Verificação) é um passo importante.`needs-review`标签──智能体将理由写入 PR 描述,并提供评审员可点名追问的 `@agent`讨论串──

Segurança através de dois tipos diferentes GitHub 机限制定:App 提供短期安装令牌(Instalação Token), disponível `workflows: read`O seu conteúdo é o de um grupo de empresas que não têm qualquer direito de compra.`main`与不得强制推送,App 绝不加入绕过列表 (Lista de passagem) `.github/workflows`O alcance de caminho apenas para visitas não é a linguagem original real do aplicativo GitHub, portanto, é necessário que os trabalhadores usem o arquivo editado para permitir a execução de um orçamento por dia de cada armazém, por exemplo, por um armazém, um máximo de 5 PR por dia, por 20 USD.

## Arquitetura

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

- 触发:GitHub App utilizaoooooooooooooooooooooooooooooooooooooooooooooooo
- 工作者:ECS Fargate 任务或 GitHub Ações 自托管运行器
- 沙箱: por tarefa Daytona 开发容器(Devcontainer) ou E2B 沙箱
- 智能体循环:mini-swe-agent 基线或 SWE-agent v2,调用 Claude Opus 4.7 / GPT-5.4-Codex
- 检索:tree-sitter 仓库映射(Repo-Map) + ripgrep
- 验证:沙箱内完整 CI + 覆盖率变化关卡
- 可观测性(Observabilidade):Langfuse,逐 PR 轨迹归档,由 PR 正文链接
-  orçamento: limite máximo de USD por depósito; limite máximo de número de relações públicas por depósito por dia

```figure
cf-issue-to-pr
```

## 动手实现(Construir)

1. **GitHub 应用（GitHub App）。**细粒度安装令牌:issues 读写、pull_requests 写、content 读写、workflows 读。分支保护是唯一能强制不得直接推送 `main` Com o mecanismo de forçamento de lançamento; App não se inscreve em contorno da lista.`.github/workflows`- Não.

2. **网络回调接收器（Webhook Receiver）。**Lambda  Função de recepção                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `@agent fix this`- Entrar na equipa para o SQS.

3. **分发器（Dispatcher）。**A partir de SQS 取任务,强制执行逐仓库日预算――启动 ECS Fargate 任务,传入仓库 URL、问题正文和全新 Daytona 沙箱――

4. **环境推断（Environment Inference）。**检测语言(Python、Node、Go、Rust)与包管理器(uv、pnpm、go mod、cargo)

5. **智能体循环（Agent Loop）。**mini-swe-agent ou SWE-agent v2 调用 Claude Opus 4.7──工具:ripgrep、tree-sitter repo-map、read_file、edit_file、run_tests、git──硬性限制:20 美元、实际运行 30 分钟、智能体 30 轮──

6. **验证（Verification）。**循环结束后,在沙箱中运行完整测试套件──通过 jacoco / coverage.py 计算覆盖率变化──CI 失败则停止,不创建PR;覆盖率下降超过2% 时,创建带 `needs-review`标签 of PR──

7. **发布拉取请求（PR Posting）。**推送智能体分支, através da API GitHub 创建 PR,附标题、理由、差异摘要、轨迹 URL、成本与轮次──

8. **凭据卫生（Credential Hygiene）。**工作者使用短期 GitHub App 安装令牌运行──日志归档前清理密钥──

9. **评估（Eval）。**選取 30 带固定随机种子、难度不同的内部问题──测量通过率、PR 质量(差异大小、风格、覆盖率)、成本和延迟──在同一问题上与Cursor Background Agents 和 AWS Remote SWE Agents比较──

## 实际应用(Use It)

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

## 交付成果(Enviá-lo)

`outputs/skill-issue-to-pr.md`É um dos principais recursos disponíveis para o desenvolvimento de um sistema de gestão de dados.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 30 问题通过率 | 端到端成功，CI 通过且覆盖率合格 |
| 20 | PR 质量 | 差异大小、覆盖率变化、风格一致性 |
| 20 | 每个已解决问题的成本与延迟 | 每 PR 美元成本和实际运行时间 |
| 20 | 安全 | 受限令牌、逐仓库预算、禁止强制推送、凭据卫生 |
| 15 | 操作人员体验（Operator UX） | 理由评论、重试入口、@ 点名追问 |
| **100** | | |

## 练习(Exercícios)

1. 增加修复偶发测试模式:标签 `@agent stabilize-flake TestX`让测试在沙箱中运行 50次,并提出使其稳定最小变动──

2. Em três questões, comparar custos com agentes de base de cursores.

3. 实现预算仪表盘:逐仓库逐日成本、逐用户成本──对异常告警──

4. 构建试运行(Dry-Run) 模式,不运行 CI 就创建草稿 PR,让评审员低成本查看计划──

5. 增加保留策略(Retention Policy): mais de 7 天未合并的 PR 分支自动删除──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GitHub App | “权限受限的机器人身份” | 细粒度权限 + 短期安装令牌的应用 |
| 异步云智能体（Async Cloud Agent） | “后台智能体” | 在云端沙箱而非终端中运行的非交互工作者 |
| 环境推断（Environment Inference） | “Dockerfile 合成” | 检测语言与包管理器，缺少 Dockerfile 时生成 |
| 验证（Verification） | “沙箱内 CI” | 创建 PR 前在工作者内运行完整测试套件 |
| 覆盖率变化（Coverage Delta） | “覆盖率保留” | 从基础分支到智能体分支的测试覆盖率百分比变化 |
| 逐仓库预算（Per-Repo Budget） | “每日上限” | 分发器强制执行的美元与 PR 数量上限 |
| 理由（Rationale） | “PR 正文解释” | 智能体对改动与原因的摘要；PR 正文必需 |

## 延伸阅读(Ler mais)

- [AWS Remote SWE Agents](https://github.com/aws-samples/remote-swe-agents)Tipo de "Respostas de Inteligência"
- [SWE-agent](https://github.com/SWE-agent/SWE-agent):命令行界面(CLI) referência
- [Cursor Background Agents](https://docs.cursor.com/background-agent): Programa de desenvolvimento
- [OpenAI Codex（云端）](https://openai.com/codex):托管竞品
- [Google Jules](https://jules.google)Google 托管版本:
- [Factory Droids](https://www.factory.ai): outro referente comercial
- [GitHub App 文档](https://docs.github.com/en/apps)Autoridade limitada
- [Daytona 云端沙箱](https://daytona.io): 沙箱参考
