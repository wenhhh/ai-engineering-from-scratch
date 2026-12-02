# 智能体初始化脚本(Tác phẩm khởi tạo cho các đại lý)

> Mỗi buổi khởi động lạnh phải trả chi phí chuẩn bị: Smart Body đọc cùng một tài liệu, thử lại cùng một cuộc khám phá, tái phát hiện cùng một con đường.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台），第 14 阶段 · 34（仓库记忆）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 识别智能体每个会话都不应重复做的工作──
-  xây dựng xác định sơ khai kịch bản, tìm kiếm vận hành 
- 持久化探测结果,让智能体读取,而不是重跑检查──
- Khi thất bại, nhanh chóng, rõ ràng thất bại,并 cung cấp một thứ hạng tìm vị trí.

## 问题(Vấn đề)

打开会话,智能体猜 Python 版本、猜测命令、列五次仓库根目录寻找入口、尝试导入未安装包、问用户配置文件在哪里──等到真正修改,已经花了十万字元做本应由单脚本完成的准备工作──

 giải pháp là một bản thảo khởi nghiệp: viết ra khi bắt đầu đọc `init_report.json`

## 概念(The Concept)

```mermaid
flowchart TD
  Start[会话开始] --> Init[init_agent.py]
  Init --> Probes[探测运行时与依赖与路径与环境与测试]
  Probes --> Report[init_report.json]
  Report --> Decision{健康?}
  Decision -- 是 --> Agent[智能体循环]
  Decision -- 否 --> Halt[明确报错并中止并告知人工]
```

### 初始化脚本探测什么 (Điều gì là bản ghi âm init)

| 探测项 | 为什么重要 |
|-------|----------------|
| 运行时版本 | 错误 Python 或 Node 版本会产生静默版本缺陷 |
| 依赖可用性 | 稍后才发现缺包，成本是现在捕获的十倍 |
| 测试命令 | 智能体必须知道如何验证；命令缺失说明工作台损坏 |
| 仓库路径 | 硬编码路径会漂移，应一次解析并固定 |
| 环境变量 | 缺少 `OPENAI_API_KEY` 是明确失效点，不是运行时谜团 |
| 状态与任务板新鲜度 | 崩溃会话留下的陈旧状态易造成误操作 |
| 最后已知正常提交 | 会话结束时交接差异的锚点 |

### 明确、快速、集中地失败 ((Thất bại lớn, thất bại nhanh, thất bại ở một nơi)

探测失败就停止并向人报告, không chấp nhận 智能体会想办法──初始化的目的就是工作台损坏时拒绝启动──

### 等性(Idempotent)

连续运行两次,第二次除更新时间,应不发生变──等性让脚本能连接CI、子或任务前斜命令──

### Quy tắc khởi động và khởi động (Initiation vs. startup rules)

Quy tắc (第 14 阶段 · 33) quy định hành động trước phải đáp ứng các điều kiện, bản thảo khởi tạo đảm bảo các quy tắc này có thể được kiểm tra. Không khởi tạo, quy tắc đã bị loại bỏ thành một câu  phải làm nhỏ. Không quy tắc, quá trình khởi tạo hoàn thiện lại cũng không thể tránh khỏi thất bại.

```figure
wb-init-probes
```

## 动手实现(Construit It)

`code/main.py`实现 `init_agent.py`- Có thể là:

- 五项探测:Python 版本、通过 `importlib.util.find_spec`检查列出的依赖、测试命令能否解析、必需环境变量、状态文件新鲜度──
- Mỗi lần quay trở lại`(name, status, detail)`
- 写入包含全部探测结果的 `init_report.json`; Khi bất kỳ thử nghiệm cấp độ ngăn chặn nào thất bại, số trả lại đều là không có giá trị 0.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本打印探测表,写入 `init_report.json`; đường bình thường là 0 rút lui, nếu không thì danh sách thất bại tìm kiếm không phải 0 rút lui.

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

Sau đây là 3 thực hành để làm cho bản thảo bắt đầu có tác dụng thực tế, tránh trở thành nghi thức thông thường:

**锚定最后已知正常提交。**sẽ gửi hiện tại với thành công cuối cùng cùng cùng cùng lúc viết `LKG`文件对照── Nếu sự khác biệt vượt quá ngân sách, thông thường 50 tài liệu, từ chối khởi động và yêu cầu công nhận nhân tạo mới基线── đây là phương pháp để kiểm tra AI Code Review của Cloudflare để kiểm tra các thông minh giới hạn: mỗi cuộc kiểm tra sẽ xác định cùng một điểm bình thường được biết đến cuối cùng, không cho phép các cuộc họp di chuyển tích lũy──

**带生存时间（TTL）的锁文件。**首次探测全部成功后写入 `prereqs.lock`◊后续运行在 N 小时内信任锁,默认 24 小时,跳过昂贵探测.

**热路径无网络、无 LLM、无意外。**Việc tìm kiếm ban đầu là một công việc cơ bản của sự xác định. Việc tìm kiếm bằng cách sử dụng LLM phân loại thất bại, hoặc truy cập vào giấy phép kiểm tra dịch vụ bên ngoài, không phải là tìm kiếm, mà là một dòng công việc.

## 实际应用( Sử dụng nó)

生产中:

- **Claude Code 钩子。** `pre-task`子调用初始化脚本,失败就拒绝启动智能体──
- **GitHub Actions。** `setup-agent`作业运行初始化脚本,智能体作业依赖于它.
- **Docker 入口点。**智能体容器先运行初始化,再执行 智能体运行时;失败时展示日志。

Đổi đầu, bản văn không sử dụng một khung cụ thể, vì vậy có thể được chuyển.

## 交付成果(Ship It)

`outputs/skill-init-script.md`调研项目,将准备工作归类为探测,输出项目特定 `init_agent.py`Với CI 工作流, trong bất kỳ bước nào của智能体前运行.

## 练习(Các bài tập)

1. 添加探测, so với trình trước và trình bình thường cuối cùng, hơn 50 thay đổi trong tài liệu đã từ chối khởi động.
2. 让脚本写 `prereqs.lock`, khóa hơn 7 ngày đã từ chối khởi động.
3. 添加 `--fix`标志, tự động cài đặt thiếu phát triển phụ thuộc, nhưng chưa được phê duyệt không thay đổi vận hành phụ thuộc.
4. sẽ tìm kiếm từ hàm mã hóa cứng chuyển đến YAML đăng ký, luận chứng lấy.
5. Đối với mỗi cuộc thăm dò thêm thời gian ngân sách, hơn 3 giây là báo cáo thiết kế.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 探测（Probe） | “检查” | 返回 `(name, status, detail)` 的确定性函数 |
| 初始化报告（Init report） | “准备输出” | 写在状态旁、包含探测结果的 JSON |
| 幂等（Idempotent） | “可安全重跑” | 连续两次报告除时间戳外完全相同 |
| 明确失败（Fail loud） | “不要吞错” | 停止并向人报告，不静默回退 |
| 准备成本（Setup tax） | “引导成本” | 智能体每个会话重新发现显而易见内容消耗的词元 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [GitHub Actions：用于准备工作的复合动作（Composite actions for setup）](https://docs.github.com/en/actions/sharing-automations/creating-actions/creating-a-composite-action)
- [microservices.io，GenAI 开发平台：护栏（Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html): đệ trình trước với kiểm tra CI như một sự khởi đầu
- [Augment Code《如何构建 AGENTS.md》（How to Build Your AGENTS.md，2026）](https://www.augmentcode.com/guides/how-to-build-agents-md):初始化预期
- [Codex Blog《Codex CLI 上下文压缩》（Codex CLI Context Compaction）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/): sẽ bắt đầu cuộc họp như là sự khởi đầu của cảm giác nén
- 第 14 阶段 · 33: Quy tắc sử dụng
- 第 14 阶段 · 34: Bàn trình trạng thái khởi động
- 第14阶段 · 38: Định hướng đầu tiên
- 第14 阶段 · 40: Kết nối điểm bình thường cuối cùng trong báo cáo đầu tiên tiêu thụ
