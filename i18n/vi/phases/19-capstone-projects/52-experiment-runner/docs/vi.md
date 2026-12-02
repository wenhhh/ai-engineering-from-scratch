# 实验运行器(Experiment Runner)

> 循环是否可信, phụ thuộc vào đo liệu có đáng tin cậy.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 A 第 20–29 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 将实验编码为带类型规范(Spec),供运行器序列化并传给子进程.
-  khởi động với quá trình thực tế thời gian cứng và mềm trong bộ nhớ, sẽ được phơi bày cho điều kiện kết thúc.
- Để thu thập các tiêu chuẩn xuất khẩu, tiêu chuẩn sai lầm và chỉ số cấu trúc vào một bản ghi kết quả đơn lẻ.
- 构建消融表 (năm hình) dựa trên quy tắc cơ bản cố định mỗi lần quét một quy trình quy định.
- 给定种子时保持结果确定性,让评估器跨运行看到相同数值──

## Tại sao dùng子进程 ( Tại sao là một quá trình phụ)

Nghiên cứu vòng lặp vận hành không thể tin được. Ước tính từ máy lấy mẫu, văn bản thử nghiệm cũng đến từ cùng một con đường; để xem任一 như an toàn và vận hành trong quá trình, đó là bắt đầu sụp đổ.

Trong đây, các bộ điều khiển không thực hiện toàn bộ hộp số (sandboxing) ⋅ không có cgroup ⋅ seccomp 过 hoặc đặt tên không gian tái chiếu; có một vòng lặp truy vấn thực tế về thời gian siêu thời gian ⋅ giám sát sự tăng trưởng trong bộ nhớ, cũng như các đường dẫn để kết thúc quá trình trong một siêu thời hạn ⋅ đây là một quá trình phức tạp hơn trong quá trình mở rộng hộp số.

## 实验规范结构 (The ExperimentSpec hình dạng)

```text
ExperimentSpec
  spec_id        : str            （稳定 ID，"exp_001"）
  hypothesis_id  : int            （关联第 50 课队列）
  script_path    : str            （待运行 Python 脚本路径）
  config         : dict           （作为一个 JSON 参数传给脚本）
  seed           : int            （实验的确定性种子）
  wall_timeout_s : float          （硬超时，超出即终止）
  memory_cap_mb  : int            （软上限，轮询检测，超出即终止）
  metric_keys    : list[str]      （评估器读取的字段）
```

脚本 nằm trên đĩa; trình điều khiển đặt cấu hình để viết vào tài liệu tạm thời, được đọc bởi脚本.`metric_keys`其他标准输出也捕获, nhưng chỉ số phân tích器忽略

```figure
cg-runner-limits
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
    A[ExperimentSpec] --> B[将配置序列化到临时文件]
    B --> C[启动子进程]
    C --> D[stdout / stderr 管道]
    C --> E[实际时间计时器]
    C --> F[内存轮询器]
    E -- 超限 --> K[终止进程]
    F -- 超限 --> K
    D --> P[解析最终 JSON 行]
    K --> R[结果含 terminal=timeout 或 oom]
    P --> R[结果含指标]
    R --> O[ExperimentResult]
```

运行器 là một loại  một phương pháp chính  轮询器 là một chuỗi nhỏ, mỗi vòng hỏi được tạo ra một lần; có thể đọc từ các hệ thống file tương đương với các quy trình của nó `psutil`Thông tin, nền tảng không cung cấp thời gian quay lại vô hiệu.

## Tại sao là mềm内存上限( Tại sao một nắp bộ nhớ mềm)

硬内存上限需要 `resource.setrlimit`, chỉ trong POSIX 工作──本课采用可移植方法:从平台轮询驻留集大小(Resident set size,RSS), vượt quá giới hạn trên và kết thúc quá trình──因为 vòng hỏi không phải là 0, quá trình có thể vượt qua giới hạn trên và quay lại trong hai vòng hỏi, vì vậy là phần mềm giới hạn──运营 viên ghi chép quan sát đến RSS lớn nhất, đánh giá viên có thể nhìn thấy khoảng cách hoạt động trên giới hạn gần như.

系统不支持进程检查时,轮询器记录一次警告并禁用自身──实际时间超时仍生效,测试覆盖两条路径──

## 捕获标准输出和标准错误(Tình bắt stdout và stderr)

运行器在完成时排空并读取两条管道──逐行扫描标准输出, cuối cùng có thể phân giải thành JSON 且含全部必需 `metric_keys`                                                                                                                                                                                                                                                              `intermediate_metrics`n trong kết quả, để đánh giá máy vẽ đường học.

标准错误原样捕获──非零退出码不会 khiến cho vận hành viên bỏ qua bất thường, mà ghi lại đến kết quả── ngay cả khi văn bản in dấu chỉ, bất kỳ non-零退出 nào vẫn được đánh dấu như vậy.`"crash"`,让评估器默认将未完整运行视为失败.

## 消融表(Thếch giải thích)

```python
def ablate(base: ExperimentSpec, knob: str, values: list[Any]) -> list[ExperimentSpec]:
    ...
```

给定基础规范与配置项名称, phụ trợ hàm cho mỗi giá trị trở lại một bao phủ `config[knob]`                                                                                                                                                                                                                                                              `spec_id`(`f"{base.spec_id}_{knob}_{value}"`() 本课 `AblationRunner`按顺序运行, quay lại để định giá mục cho khóa `AblationTable`

Tại sao mỗi lần chỉ động một phần? toàn yếu tố quét (full factor sweep) sẽ tăng chỉ số, kết quả khó giải thích.

## 确定性(Determinism)

Mỗi quy định với hạt giống.`config["__seed"] = spec.seed`- Chuyện gì vậy?`code/experiments/`模拟实验遵守种子,跨运行产生相同标志.

## 模拟实验脚本(Sự kịch bản thí nghiệm giả)

本课提供实验脚本 `code/experiments/sparsity_experiment.py`▽It's a real script, read config files, use numpy 随机计算模拟小型训练, print JSON 指标──支持 ▽`sleep_s`配置测试超时,`allocate_mb`测试内存轮询器──

模拟没有训练真实模型,只是数值计算模仿训练循环形式:损失曲线、最终困惑度、实际耗时──重点是运行器,而不是模拟──真实实实验脚本会导入模型──

## 结果结构(Phương thức kết quả)

```text
ExperimentResult
  spec_id              : str
  hypothesis_id        : int
  exit_code            : int
  terminal             : "ok" | "timeout" | "oom" | "crash"
  wall_time_s          : float
  peak_rss_mb          : float | None
  metrics              : dict
  intermediate_metrics : list[dict]
  stdout_tail          : str
  stderr_tail          : str
```

评估器先读 `metrics`和 `terminal`❖ Kết thúc tình trạng không `"ok"`Ngay cả khi thất bại trong hoạt động, tự động đưa ra phán quyết; nếu không sẽ chỉ số được gửi vào kiểm tra quan trọng (significance test)

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义 `ExperimentSpec``ExperimentResult``ExperimentRunner``AblationRunner`Với xác định tính trình bày.

`code/experiments/sparsity_experiment.py`là thử nghiệm dùng mô phỏng thử nghiệm, từ argv 读取配置路径, hoàn thành khi输出单行 JSON 指标──

`code/tests/test_runner.py`覆盖成功、超时、崩、消融表,以及两次运行间确定性检查──

## Trong quá trình này, vị trí của bạn là ở đâu.

Chương 50 课生成假设,第 51 课过文献已解决的内容,第 52 课运行剩余假设的实验──第 53 课读取结果、运行显著性检查并判定,编排器按假设 ID存储──
