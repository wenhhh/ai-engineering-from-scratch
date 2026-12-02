# 综合项目:交付可复用智能体工作台包(Capstone: Ship a Reusable Agent Workbench Pack)

>                                                                                                                                                                                                                                                               `cp -r`即可复制,让智能体第二天早晨就能可靠地工作──综合项目就是这个课程的产品──

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将七项工作台支能力 (Tạm dịch:                                                                                                                                                                                                                                                         
- 固定结构定义(Schema) 脚本与模板,让新仓库获得已知良好基线──
- 添加一个以等方式安装工作台包的安装脚本──
- Quyết định những nội dung bao gồm bao gồm không bao gồm, và từng phần chỉ định dựa trên đó.
- 展示 một lần thay đổi kho thợ trợ giúp trí tuệ, và kèm theo chứng cứ có thể tái hiện của nhà kiểm tra.

## 问题(Vấn đề)

散落在Google Doc、聊天历史和三份只记得一半脚本里的工作台,每季都重建──解决方案是版本化工作台包:一个包含支能力、结构定义(Schema) 、脚本和单命令安装器的仓库或目录──

完成本课时, đĩa sẽ có `outputs/agent-workbench-pack/`, và đưa nó vào kho mục tiêu tùy ý .`bin/install.sh`

## 概念(The Concept)

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### 包布局 (Phân bố bản gói)

```
outputs/agent-workbench-pack/
├── AGENTS.md
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json
│   ├── task_board.schema.json
│   └── scope_contract.schema.json
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py
│   ├── verify_agent.py
│   └── generate_handoff.py
├── bin/
│   └── install.sh
└── README.md
```

### 纳入与排除(Những gì ở lại, những gì ở lại)

纳入:

- 支能力的结构定义 (Sơ đồ) 它们就是契约──
- Trên đây là bốn kịch bản.
- Các văn bản:

排除:

- 项目专属任务―― nhiệm vụ thuộc mục tiêu kho hàng, không thuộc về
- 厂商 SDK 调用──工作台包不依赖框架──
- Nhận thông tin: Đặt gói bên cạnh vật liệu nhập cảnh hiện có của nhóm, chứ không được đưa vào đó.

### 安装器 (Đội cài đặt)

Một câu ngắn gọn `bin/install.sh`(hoặc `bin/install.py`):

1. Không có gì`--force`时拒绝覆盖已有工作台包──
2. Sẽ đóng gói sao chép đến mục tiêu kho.
3. Nếu có`.github/workflows/`, tiếp nối CI.
4. 打印后续步骤:填写看板、设置验收命令、运行初始化脚本──

### 版本管理(Versioning)

包携带 `VERSION`文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──目标仓库的 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件`agent_state.json`记录初始化时使用的包版本──

```figure
wb-pack-install
```

## 动手实现(Construit It)

`code/main.py`Trong lớp học bên cạnh `outputs/agent-workbench-pack/`, dựa trên cấu trúc định nghĩa của chương trình trên đường này, kịch bản và tài liệu đã được biên soạn như nội dung ban đầu.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各种支能力所需文件并固定其版本,写入 README,印包目录树,并以退出码 0 退出──重跑具有等性──

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

工作台包 chỉ có thể bắt đầu phân叉, cập nhật và không thân thiện trên游才 có giá trị.

**`VERSION` 是契约，不是营销。**Main version nâng cấp yêu cầu trạng thái di chuyển,次版本 nâng cấp yêu cầu chạy lại kiểm tra, sửa chữa phiên bản chỉ thay đổi tài liệu.`.workbench-version`; mục tiêu khóa bản và gói `VERSION`Không đồng bộ`lint_pack.py`拒绝交付──这是正确的`npm``Cargo`和 `pyproject.toml`Cách thức trải qua một thập kỷ thay đổi; Nhất trí không thay đổi những quy tắc này.

**跨工具分发采用单一来源（Single Source）。**Nx dùng một `nx ai-setup`Từ một cấu hình tạo`AGENTS.md``CLAUDE.md``.cursor/rules/``.github/copilot-instructions.md`和 MCP 服务器──包也应如此;安装器生成符链接(`ln -s AGENTS.md CLAUDE.md`), để một sự thật đơn lẻ được phát ra cho tất cả các lập trình viên thông minh.

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。**卸载不得删除用户的 `agent_state.json``task_board.json`Hoặc`outputs/`                                                                                                                                                                                                                                                                                                        `AGENTS.md`(可用 `--keep-agents-md`Bảo trì); Nếu tài liệu trạng thái có bất kỳ thay đổi chưa được gửi, thì từ chối tiếp tục.

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。**工作台包以 SkillKit 技能发布:`skillkit install agent-workbench-pack`Từ một nguồn cài đặt đến 32 loại AI 智能体──包仓库 là thực tế nguồn,SkillKit là phân phát道──厂商锁定被打破,七支能力保持相同──

## 实际应用( Sử dụng nó)

包的三种交付形式:

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`
- **公开模板仓库。**分叉后定制, qua `VERSION`控制漂移──
- **SkillKit 技能。**接入智能体产品, dùng một lệnh cài đặt.

包是配方, mỗi lần lắp đặt là một phần hoàn thành được thực hiện theo配方.

## 交付成果(Ship It)

`outputs/skill-workbench-pack.md`生成项目定制包:根据团队历史明确规则,让范围通配模式匹配仓库,并为评级标准增加一个领域专属维度──

## 练习(Các bài tập)

1. Quyết định phần thứ năm có thể được chọn là đáng để được đưa vào quy định, và nêu rõ dựa trên đó.
2. Sử dụng Python 重写安装器并添加 `--dry-run`❖ So sánh nó với sử dụng của bash.
3. 添加 `bin/uninstall.sh`, an toàn chuyển tải; nếu các tài liệu trạng thái có lịch sử không thể bỏ qua, thì từ chối thực hiện.
4. 添加 `lint_pack.py`,包与 `VERSION`Không đồng thời thất bại.
5. 编写 từ bàn tay chuyển đến sổ tay hoạt động của gói này.

## 职业实践: chứng minh một lần kho变更(Quá trình thực hành: chứng minh một kho thay đổi)

打包演示 chỉ chứng minh rằng biên bản tập có thể chạy và tạo ra các tài liệu, không chứng minh rằng cơ thể thông minh của bạn có thể hoàn thành nhiệm vụ mới, các kiểm tra được tạo ra có thể chứng minh nhiệm vụ đó, cũng không chứng minh rằng hệ thống đã được triển khai có thể hoạt động bình thường.

Trong kho chứa mà bạn có quyền thay đổi, chọn một nhiệm vụ thực tế nhỏ, sử dụng một bộ máy thông minh lập trình mà bạn đã có quyền truy cập để hoàn thành. Một lỗi sửa chữa, một chức năng có biên giới hoặc một hoạt động được cải tiến có thể; đồng thời cài đặt nhiều bộ máy thông minh không thuộc về yêu cầu thực hành này.

Trong quá trình thử nghiệm, bạn sẽ có thể tự mình sao chép các mẫu chứng cứ của mình.`learning-artifacts/`Trong khi đó, lưu giữ các mẫu và công cụ đã được ký vào kho như là tài liệu tham khảo.

### 1. 界定任务并选择自主度 ((1. Quá trình nhiệm vụ và chọn tự trị)

Sử dụng khung nhiệm vụ của Chương 43 và kế hoạch chứng minh của Chương 44. ghi lại phiên bản bắt đầu, có thể quan sát mục tiêu không mục tiêu, cho phép thay đổi và chứng minh nhận, và xác định nhu cầu cho người dùng thực sự hoặc người vận hành hành đó.

 chọn một mô hình làm việc: hướng dẫn theo từng bước tiến, thực hiện các điểm kiểm tra, hoặc có biên giới tự hành.

设置 钟时间预算; nếu智能体支持暴露用量数据,重新设置 Token或成本上限―― đối với không thể đạt được chỉ số đo nên như thực tế ghi lại― 设置重复失败、需要新增权限、预算耗尽或未决约决策设置停止条件,并指明谁有权裁决――

### 2. 准备最小有效环境(2. Chuẩn bị môi trường hữu ích nhỏ nhất)

检索相关实现代码、调用方、测试以及本地指令──记录为何每项来源应进入上下文,以及哪些现有证据能够推翻过时笔记──勿默认加载整个仓库──

Đối với mỗi dự án mở rộng được thực hiện một sự lựa chọn rõ ràng: kỹ năng (skill) cung cấp có thể lặp lại quy trình, MCP (instrument) cung cấp khả năng truy cập, 子 (hook) thực hiện kiểm tra xác định,插件 (plugin) 打包 (package) reuse (reuse) ability── chỉ cần duy trì mở rộng,并授予能使其工作的最小权限──

 ghi lại một bản văn hoặc chi phí bảo trì mà bạn quyết định từ chối do đề xuất mở rộng.  Kiểm tra lại một ký ức hoặc chỉ thị quá khứ; khi chứng minh được hỗ trợ, trong cấu hình bảo trì của bạn, hãy hủy bỏ hoặc thay thế nó, sau đó kiểm tra lại các hoạt động bị ảnh hưởng, xác nhận việc di chuyển nó sẽ không mất các ràng buộc cần thiết.

### 3. 捕获基线并实施(3. nắm bắt đường cơ sở và thực hiện)

Trong sửa đổi trước khi chạy gần nhất hiện có kiểm tra, và hiển thị trạng thái hiện tại của hành vi yêu cầu, giữ lệnh, phiên bản, kết quả và vị trí chứng cứ.

让智能体在契约边界内实现──维护一个干预日志, ghi lại từng lần sửa chữa nhân tạo、 quyền thay đổi hoặc điều chỉnh kế hoạch──委派 (委派) 作为可选项; nếu thực sự hữu ích, trước khi giới thiệu người khác làm việc, áp dụng Điều 45 课业所有权与集成契约──

### 4. 质疑并检验证据 ((4. Thử thách bằng chứng)

选择能够直接观察变更表面的证明方式―― đối với UI, tái cấu trúc và kiểm tra toàn bộ đường user dưới chiều rộng của cửa sổ quan sát liên quan; đối với API, kiểm tra yêu cầu và phản ứng sau khi trình tự hóa; đối với CLI, các lệnh sau khi xây dựng được thực hiện并核对退出码和输出――按任务需要选择检查项并说明其局限性――

独立于智能体实现,根据任务契约写出一个预期结果―― trong một lần复制中文中文为人引入一个具体错误结果,例如放弃非法值或错失必填响应字段,然后运行相同的验收检查:检查必须因此失败――

Nếu kiểm tra vẫn được thông qua, trước tiên tăng cường tuyên bố hoặc phương tiện quan sát tái nhận thức nó; sau đó phục hồi đúng thực hiện và tái vận hành cho đến khi qua, giữ lại hai chứng cứ thực hiện này.

Đối với mục tiêu ban đầu và cho phép sửa đổi đường kiểm tra cuối cùng khác nhau (bao gồm cả kiểm tra sau khi sửa đổi)  Hãy yêu cầu một đồng nghiệp hoặc một kiểm tra viên độc lập để có thể nghi ngờ bằng chứng yếu nhất trong khuôn khổ việc thực hiện không thay đổi  Các quyết định cuối cùng vẫn thuộc về bạn; sự xác nhận bằng miệng của một người thông minh khác không tạo thành bằng chứng thực hiện 

### 5. 演练运行与恢复(5.

Trong một lần thực hiện bản địa hoặc dự kiến xuất bản (staging) môi trường vận hành các sản phẩm thay đổi sau đó.`local``staging`Hoặc`live`,并附上精确版本号或产品标识;; 实践本地只能支持本地结论; 本实践不要求生产环境部署;;

 chọn một tín hiệu lỗi liên quan đến nhiệm vụ, kích hoạt giá trị, cửa sổ quan sát với người chịu trách nhiệm, và giải thích quá trình phản ứng sau giá trị vượt quá.

演练回滚到已知良好产品,并验证此前行为是否恢复──若涉及持久化数据,需一并纳入考量只取代二进制文件未必能逆转数据变──记录任何未能验证的恢复步骤──

### 6. 改进下次运行并交接(6. Cải thiện chạy tiếp theo và giao nó)

Kết quả cuối cùng sẽ tương đương với cơ sở, bao gồm cả thời gian sử dụng, dữ liệu sử dụng có sẵn và số lần can thiệp nhân tạo. Một nhiệm vụ duy nhất chỉ có thể mô tả tình hình thực tế của nhiệm vụ, không thể chứng minh rằng bộ não thông minh trên toàn bộ nhanh hơn hoặc đáng tin cậy hơn.

借鉴第46 课程方法, sẽ một lần nhìn thấy những sửa chữa nặng để kiểm tra  giới hạn quyền hạn nhỏ hơn  tự động hóa quy trình hoặc ví dụ rõ ràng hơn, và tái vận hành kiểm tra bị ảnh hưởng                                                                                                                                                                                                                                     

### 人工审查评分标准(Đề tài đánh giá thủ công)

Xin kiểm tra viên kiểm tra chứng cứ tài liệu, và ít nhất là tái hiện yếu nhất của kiểm tra nhận.`demonstrated``needs revision`Hoặc`unverified`, kèm theo chỉ dẫn chứng minh và lý do giải thích. Chỉ bằng cách điền vào biểu mẫu hoặc chạy qua và gói gọn văn bản không thể thay thế những quan sát thực tế này.

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

Trong khi đó, nhiệm vụ được hoàn thành trước khi giải quyết tất cả các vấn đề.`needs revision`Các vấn đề; sẽ không thể có được bằng chứng được giữ lại vì`unverified`,并相应缩短结论范围―― Bộ sách này cho thấy khả năng phán đoán về công việc trong nhiệm vụ có biên giới, chứ không phải là đảm bảo về việc tuyển dụng hoặc trên mạng.

## 交付产物(Đồ tạo được vận chuyển)

Bảo quản bao bì làm việc có thể sử dụng được và bạn sẽ hoàn thành việc làm của mình.[career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md)副本──该模板将任务框架、执行计划、运行时证书、审查记录、恢复练习与交接串联成一个可审查的案例研究──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读(Vì tiếp tục đọc)

- 阶段 14 · 31 đến 14 · 41  包中包含的每项支能力
- [SkillKit](https://github.com/rohitg00/skillkit) Lắp đặt kỹ năng này trong 32 loại AI 智能体
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) 面向六种工具的单一来源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/) 包的路由入口必须实现的要求
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness) 等效工作台包的参考实现
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30  消费包中验证关卡的评估驱动智能体开发
- 阶段 14 · 41   包所改进的前后对基准
