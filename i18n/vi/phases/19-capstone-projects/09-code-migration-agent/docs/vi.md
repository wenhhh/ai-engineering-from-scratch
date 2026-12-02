# 综合实践 09:代码迁移智能体(Code Migration Agent,仓库级语言/运行时升级)

> Amazon's MigrationBench(Java 8 đến 17) và Google's App Engine Py2-to-Py3 迁移器 đã thiết lập tiêu chuẩn năm 2026。Modern's OpenRewrite quy mô lớn thực hiện xác định định định trừu tượng ngữ法树(Abstract Syntax Tree,AST) viết lại。Grit dùng mã hóa sửa đổi công cụ(Codemod) 风格领域专用语言(Domain-Specific Language,DSL) xử lý cùng loại vấn đề。Mô hình sản xuất sẽ kết hợp hai loại: xác định cơ sở ~~Deterministic Substrate) chịu trách nhiệm về an toàn tái viết, tầng lớp xử lý sự phân biệt, ~~Sandbox) hỗ trợ có phân cấu, thử nghiệm trong xây dựng Prayer Request, PR) trước toàn bộ thông qua ~~Bổ hợp thực hành yêu cầu chuyển 50 个仓 thực, Failure  Tax System, Failure  Tax System.

**Type:** Capstone
**Languages:** Python（智能体）, Java / Python（目标）, TypeScript（仪表盘，agent scaffold）
**Prerequisites:** 阶段 5（自然语言处理，NLP）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P5 · P7 · P11 · P13 · P14 · P15 · P17
**Time:** 30 小时

## 问题(vấn đề)

Kế hoạch chuyển đổi mã quy mô lớn là một trong những ứng dụng sản xuất rõ ràng nhất của mã hóa trong năm 2026  Thực tế tham khảo tiêu chuẩn (Ground Truth)  Rõ ràng: chuyển đổi sau khi thử nghiệm được thông qua  Kế hoạch chuyển đổi hệ thống Java 8  Kế hoạch chuyển đổi cần phải đầu tư vào một nhóm người chuyên dụng  Kế hoạch chuyển đổi: 50 仓库子集.  Kế hoạch chuyển đổi của OpenRewrite của Modern  OpenRewrite 处理确定性部分── Kế độ xử lý của Smart Body  Cách thức chuyển đổi  Công thức không thể phủ nhận: có sự khác biệt về cách viết lại  xây dựng hệ thống漂移、长尾语、 truyền tải dựa trên  Transitive Dependency  phá hủy.

Bạn sẽ xây dựng một hệ thống thông minh, nhận Java 8 hoặc Python 2  kho, tạo ra sự tích hợp liên tục, tạo ra các phân khúc di chuyển thông qua liên tục tích hợp, CI.

## 概念(Concept)

Đường nước có hai tầng.**确定性底层（Deterministic Substrate）**, tức là OpenRewrite của Java hoặc Python, an toàn hoàn thành phần lớn các máy tính viết lại:导入、方法签名、空值安全修改、试用资源、弃用API 替换──它速度快,并产生可审核的差异──**智能体层（Agent Layer）**Sử dụng OpenAI Agents SDK hoặc LangGraph,调用 Claude Opus 4.7 và GPT-5.4-Codex, xử lý các phương pháp không thể xử lý tình huống: xây dựng các file nâng cấp (Maven/Gradle/pyproject) 传递依赖冲突、偶发测试失败(Test Flake) 、自定义注解──

Mỗi kho được một dự kiến mục tiêu vận hành của Daytona 沙箱. 智能体代执行:运行构建分类失败;应用修复;重跑. 硬性限制为每仓库 30 分钟、8 美元、20轮智能体交互.

失败分类体系就是交付物品──50 仓库中, có vấn đề gì? chuyển giao phụ thuộc, tự xác định注解, xây dựng phiên bản, hoặc không liên quan đến di chuyển?

## 架构(Kiến trúc)

```
目标仓库
      |
      v
OpenRewrite / libcst 确定性配方
   （安全、快速、可审计，约占修复的 70–80%）
      |
      v
每分支 Daytona 沙箱
      |
      v
智能体循环（Agent Loop；Claude Opus 4.7 / GPT-5.4-Codex）：
   - 运行构建 -> 捕获失败
   - 分类失败（构建、测试、静态检查）
   - 应用修复（补丁或重试配方）
   - 重新运行
   - 预算：30 分钟、8 美元、20 轮
      |
      v
测试与覆盖率变化关卡（Coverage Delta Gate）
      |
      v（通过）
创建 PR
      |
      v（失败）
归入失败类别 + 附复现材料
```

## 技术(Stack)

- 确定性底层:OpenRewrite(Java) hoặc libcst(Python)
- 智能体:OpenAI Agents SDK hoặc LangGraph,调用 Claude Opus 4.7 + GPT-5.4-Codex
- 沙箱:每分支使用 Daytona 开发容器(Devcontainer),预装目标运行时(Java 17 / Python 3.12)
- 构建系统:Maven、Gradle、uv(Python)
- 基准测试(Benchmark):Amazon MigrationBench của 50 仓库子集(Java 8 đến 17)  Google App Engine Py2-to-Py3 仓库
- 测试框架:并行运行器, tỷ lệ phủ sóng bởi Jacoco(Java) hoặc phủ sóng.py(Python) đo
- 可观测性(Observability):Langfuse + Mỗi kho quỹ đạo包, chứa mỗi phân biệt khối
- 仪表盘: thất bại phân loại仪表盘, hiển thị số lượng và sự khác biệt đại diện cho từng loại

```figure
ce-migration-funnel
```

## 动手实现(Construit It)

1. **配方处理（Recipe Pass）。**先运行 OpenRewrite(Java) hoặc libcst(Python)配方──覆盖 7080% của机械迁移──保存为配方提交──

2. **构建试验（Build Trial）。**Trong Daytona 沙箱安装目标运行时并运行构建.

3. **智能体循环（Agent Loop）。**LangGraph 使用工具 `run_build``read_file``edit_file``run_test``git_diff`△智能体分类失败(依赖、语法、测试、构建工具), ứng dụng nhắm mục tiêu sửa chữa并重跑──

4. **预算上限（Budget Caps）。**Mỗi kho thực hành thời gian 30 phút ≈ chi phí 8 美元 ≈ 20 vòng ≈ bất kỳ giới hạn nào, dừng lại, nhập vào  ngân sách_sự cạn kiệt并附前差异──

5. **测试与覆盖率关卡（Test + Coverage Gate）。**构建通过后运行测试套件──与基础仓库比较覆盖率──若下降超过2个百分点,归归入覆盖_回归──

6. **创建拉取请求（PR Open）。**Success time推送分支并创建 PR,附差异,以及应用了哪些配方,哪些提交了智能体编写的摘要──

7. **失败分类体系（Failure Taxonomy）。**Mỗi kho thất bại đánh dấu một loại:`dep_upgrade_required``build_tool_drift``custom_annotation``test_flake``syntax_edge_case``budget_exhausted`❖ cấu trúc thiết bị bảng.

8. **50 仓库运行（50-Repo Run）。**Trong MigrationBench, các báo cáo được thực hiện trên các tập hợp.

## 实际应用( Sử dụng nó)

```
$ migrate legacy-java-service --target java17
[recipe]   27 rewrites applied (JUnit 4->5, HashMap initializer, try-with-resources)
[build]    FAIL: cannot find symbol sun.misc.BASE64Encoder
[agent]    turn 1 classify: removed_jdk_api
[agent]    turn 2 apply: sun.misc.BASE64Encoder -> java.util.Base64
[build]    OK
[tests]    412/412 passing; coverage 84.1% -> 84.3%
[pr]       opened #1841  cost=$3.20  turns=4
```

## 交付成果(Ship It)

`outputs/skill-migration-agent.md`là giao hàng, cho kho, trước thực hiện các phương pháp xác định, tái vận hành vòng tròn thông minh, tạo ra các phân khúc chuyển đổi qua thử nghiệm, hoặc sẽ đưa kho vào lớp thất bại.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | MigrationBench 通过率 | 50 仓库子集的 pass@1 |
| 20 | 测试覆盖率保留 | 相比基础版本的平均覆盖率变化 |
| 20 | 每个已迁移仓库的成本 | 成功运行的每仓库美元成本 |
| 20 | 智能体／确定性工具集成 | OpenRewrite 处理与智能体编写的修复比例 |
| 15 | 失败分析报告 | 分类体系完整度，附代表性示例 |
| **100** | | |

## 练习(Các bài tập)

1. Chỉ sử dụng OpenRewrite (không sử dụng các thiết bị thông minh) để vận hành chuyển lưu thông.

2. 实现静态检查无新增问题(Lint-Clean) 检查:迁移后运行风格检查器(Java dùng không có vết bẩn,Python dùng ruff)  Nếu có lỗi kiểm tra tĩnh trạng mới,则令 PR 失败──测量覆盖率保留但风格退化的比例──

3. 增加最小差异(Minimal-Diff) 优化器:智能体分支测试通过后,第二轮清除不必改动──报告差异大小减少多少──

4. 扩展第三种迁移:Node 18 đến Node 22──复用沙箱封装,以自定义代码模式 替换配方层──

5. sẽ lần đầu tiên xây dựng thông qua thời gian tiêu tốn (TIME-to-First-Green-Build,TTFGB) như là người dùng trải nghiệm chỉ số đo ⋅ mục tiêu:p50 小于 10 分钟⋅

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 确定性底层（Deterministic Substrate） | “配方引擎” | OpenRewrite / libcst：具有安全保障的声明式 AST 重写 |
| 代码修改工具（Codemod） | “修改代码的程序” | 机械改变源代码的重写规则 |
| 构建漂移（Build Drift） | “工具版本偏差” | Maven / Gradle / uv 大版本间细微的行为变化 |
| 失败类别（Failure Class） | “分类桶” | 仓库未迁移成功的已标记原因：依赖、语法、测试、构建工具、预算 |
| 覆盖率变化（Coverage Delta） | “覆盖率保留” | 从基础版本到迁移分支的测试覆盖率百分比变化 |
| 智能体轮次（Agent Turn） | “工具调用轮” | 智能体循环中一次计划 -> 行动 -> 观察循环 |
| 预算耗尽（Budget Exhaustion） | “触及上限” | 仓库用尽 30 分钟／8 美元／20 轮限制，仍未通过 |

## 延伸阅读(Vì tiếp tục đọc)

- [Amazon MigrationBench](https://aws.amazon.com/blogs/devops/amazon-introduces-two-benchmark-datasets-for-evaluating-ai-agents-ability-on-code-migration/):2026 năm điển hình
- [Moderne.io OpenRewrite 平台](https://www.moderne.io): định nghĩa cơ bản
- [OpenRewrite 文档](https://docs.openrewrite.org): phụ kiện
- [Grit.io](https://www.grit.io): Một kiểu mã hóa DSL khác
- [OpenAI 沙箱代码迁移实践指南](https://developers.openai.com/cookbook/examples/agents_sdk/sandboxed-code-migration/sandboxed_code_migration_agent):Đại diện SDK 参考
- [Google App Engine Py2 到 Py3 迁移器](https://cloud.google.com/appengine): Một loại di chuyển cơ sở
- [libcst](https://github.com/Instagram/LibCST)Python 确定性底层
- [Daytona 沙箱](https://daytona.io): mỗi分支沙箱参考
