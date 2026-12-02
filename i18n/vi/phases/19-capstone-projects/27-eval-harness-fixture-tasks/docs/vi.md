# 综合项目第 27 课:基于任务具的评估框架(Capstone Lesson 27: Eval Harness with Fixture Tasks)

> 编码智能体的质量,取决于你用来衡量它的任务套件──本课构建评估框架──Evaluation Harness:读取一个任务具──Fixture Task)目录,将每个任务交给候选智能体运行,以确定性验证器──Deterministic Verifier) 判断通过或失败,再汇总为 pass@1、pass@k、平均延迟和平均成本──框架提供实践依据,让你区分回归与重构──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡）、第 26 课（沙箱运行器），第 14 阶段第 30 课（评估驱动的智能体开发）、第 19 课（SWE-bench 与 GAIA 基准）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để xác định nhiệm vụ như mục tiêu, chuẩn bị các bước và chứng minh thành phần của ba bộ.
- Đối với mỗi nhiệm vụ, tính toán pass@1 和 pass@k。
- Việc trì hoãn và chi phí tổng thể là giá trị trung bình và chỉ số 95%.
- sẽ xác định tính xác nhận máy tính (File Difference, Returns, Returns) đóng gói thành hàm có thể sử dụng được.
- 输出回归 追踪脚本可读的结构化 JSON 报告――

## 问题(Vấn đề)

Không có khung đánh giá, các bài kiểm tra cơ sở thông minh sẽ bị ảnh hưởng bởi 3 loại mô hình thất bại.

Thứ nhất là thông qua chưa được chứng minh. Nhóm thông minh tuyên bố đã sửa lỗi, người xem xét một cái nhìn khác biệt để đặt tên bộ, sau 3 tuần quay lại kiểm tra phát hiện ra cùng một lỗi. Nhóm thông minh đưa ra một lý luận có vẻ hợp lý, thực tế không có gì sửa chữa.

Thứ hai là sự trở lại chưa được kiểm tra. Sự thay đổi làm cho các cơ thể thông minh tăng 4% trên nhiệm vụ được quan tâm, nhưng lại trở lại 14% trên nhiệm vụ không được quan tâm. Không có tập hợp thử nghiệm vàng.

Thứ ba là bộ tập hợp nhiệm vụ di chuyển. Đánh giá hàng trăm nhiệm vụ, chỉ có mười chín nhiệm vụ, vì ai đó đã đổi tên năm nhiệm vụ.

Các cơ quan sẽ chuyển các vấn đề này thành thực tế có thể xác minh: mỗi lần chạy theo thứ tự có thể xác minh được mỗi thiết bị, được trao qua kiểm tra xác định trả lại cho chứng minh thực hoặc sai.

## 概念(The Concept)

```mermaid
flowchart LR
  F1[fixtures/task_001/<br/>task.json + expected/] --> Harness
  F2[fixtures/task_002/<br/>...] --> Harness
  Harness[评估框架 Harness<br/>对每个任务：<br/>准备环境 / 运行智能体采样 k 次 /<br/>验证每次采样 /<br/>记录延迟与成本]
  Harness --> Report[EvalReport<br/>pass@1 / pass@k<br/>平均毫秒数 / p95 毫秒数<br/>平均成本]
```

`FixtureTask`Từ một tập tin JSON nhỏ và có thể chọn`expected/`目录组成──JSON 声明 `id``goal`(传给智能体的提示词)`setup`块(放入临时工作目录文件) và `verifier`块──验证器块指定框架验证器注册表中的函数名称,并提供参数──

Có 3 cấu trúc chứng minh có thể bao gồm hầu hết các nhiệm vụ có giá trị:

Thứ nhất là:`file_equals`Sau khi chạy, sẽ xác định tài liệu so với nội dung dự kiến, phù hợp với cách xác định này sửa chữa lỗi này.

Thứ hai là:`regex_match`: Để xác định nội dung của tệp phù hợp với biểu hiện chính thức, phù hợp với hàm phải tồn tại và trả lại các nhiệm vụ giải thích khác nhau như X.

Thứ ba là:`shell_exit_zero`Các chương trình này được phát hành bởi các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các nhà khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, các khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, khoa học, và các, khoa học, và các học, khoa học, khoa học, khoa học, khoa học, và các học, khoa học, khoa học, khoa học, khoa học, và khoa học học học học, và khoa học học học học, và khoa học học học học học học học học học học học học học, và khoa học học học học học,

框架将每个任务运行 `k`Thứ hai.`1 - (1 - p)^k`Trong đó, p là tỷ lệ thông qua kinh nghiệm; framework cũng báo cáo số lượng ban đầu, dễ dàng để phát hiện sự khác biệt.`1 - C(n - c, k) / C(n, k)`(đối với `n`Trong số các`c`Tiếp theo thông qua:                                                                                                                                                                                                                                        `n = k`Trong khi đó, miễn là có bất kỳ một lần nào được chọn qua, không có tính toán thiên vị bằng 1, toàn bộ không được chọn là 0, vì vậy nó chỉ có thể phản ánh xem có ít nhất một lần ── Nếu bạn muốn phát hành một thông qua chính thức, xin hãy rút ra `n > k`Tiêu chuẩn và sử dụng thiết bị ước tính của bài học 72 ∼::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

```figure
pass-at-k
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
  Harness[EvalHarness] -->|加载| Task[FixtureTask<br/>goal / setup / verifier]
  Harness --> Loop[对每个任务：<br/>根据 setup 准备临时工作目录<br/>对 range k 中每次采样：<br/>运行 candidate task, scratch_dir -> SampleResult<br/>验证 sample, task -> bool<br/>记录逐任务汇总]
  Loop --> TaskReport[TaskReport<br/>task_id / k / passes / pass_rate<br/>mean_latency / mean_cost]
  TaskReport -->|汇总| EvalReport[EvalReport<br/>任务总数 / pass@1 / pass@k / p95 延迟]
```

候选实现是可调用对象:`Callable[[FixtureTask, str], SampleResult]` Quản lý`tempfile.mkdtemp()`创建临时工作目录,将其路径作为普通字符串传入.框架不关心候选实现的工作方式:它可以是确定性的补丁应用器 (),适合框架自测 (),真实的大语言模型 (), Lớn ngôn ngữ mô hình (LLM)智能体 (),或模糊测试器 (), Fuzzer (),双方契约是 SampleResult──

## 构建内容(Những gì bạn sẽ xây dựng)

`main.py`提供:

1. `FixtureTask`数据类(Dataclass)
2. `SampleResult`数据类:success_self_reported、latency_ms、cost_units、edits。
3. 带 `to_dict()`của `TaskReport``EvalReport`Số liệu:
4. `VerifierRegistry`,将验证器名称映射到函数──内置验证器为file_equals、regex_match、shell_exit_zero──
5. `EvalHarness`类,将任务目录交给候选人实现运行并返回 EvalReport。
6. `tasks/`Trung附带五任务具:
   - `fizzbuzz`Trung的边界偏一错误(Off-by-One Error)
   - `factorial`中缺失返回语句
   - 错误消息中拼写错误
   - 空函数体
   - 链表遍历中的边界偏一错
7. 确定性的参考候选实现(`apply_known_fixes`), được sử dụng để biểu diễn pass@1  đạt 1.0 của kết quả thông qua hoàn chỉnh.
8. 印EvalReport JSON 并以退出码零结束的演示.

nhiệm vụ`tasks/`Trung  JSON 文件以及 `tasks/<id>/buggy/``tasks/<id>/expected/`Trong khi đó, các cơ quan quản lý của các công ty có thể kiểm tra các thông tin về việc làm của họ.

## Tại sao cần pass@k,而不只是 pass@1( Tại sao pass@k và không chỉ pass@1)

Thực tế LLM 智能体具有随机性──pass@1为0.6看起来像失败;pass@5为0.95 则表明智能体大多数情况下能够找到正确答案,只是早期采样选错了──改进方法是采样和排序,不一定总是增加训练──pass@k 让这种情况可见──

报告 pass@k 时也报告 pass@1,因为 pass@k 会掩盖真实失败:模型二十次才答对一次,并不意味智能体有用――框架同时展示两者――

## 与路线 A 的其他部分组合(Làm thế nào điều này kết hợp với phần còn lại của Đường A)

Chương 25  Khóa xây dựng 链, Chương 26  Khóa xây dựng  框, khung sẽ 框 được sử dụng cho tất cả `shell_exit_zero`验证器──第 28 课用 OpenTelemetry 追踪(OpenTelemetry Trace,OTel Trace) 包装每次框架运行──第 29 课针对附带具之一运行端到端演示,并断言参考候选实现满足 pass@1 = 1.0──

## 运行(Để chạy nó)

```bash
cd phases/19-capstone-projects/27-eval-harness-fixture-tasks
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示以 JSON 印印EvalReport,包含pass@1、pass@5、平均延迟及逐任务明细,退出码为零──测试覆盖验证器函数、pass@k 数学计算、具载,以及框架与附带参考候选实现的端到端运行──
