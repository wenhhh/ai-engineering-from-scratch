# 综合项目第 26 课:带拒列表与路径限制的沙箱运行器(Capstone Lesson 26: Sandbox Runner với Denylist và Path Jail)

> 验证关卡(Verification Gate) quyết định công cụ调用 liệu nên chạy hay không,沙箱(Sandbox) quyết định hành vi khi chạy.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡与观察预算），第 14 阶段第 33 课（指令作为约束）、第 38 课（验证关卡）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建包装 `subprocess.run`của `Sandbox`类, hỗ trợ quá thời gian, xuất phát bắt và cắt.
- 根据拒绝列表(Denylist)检查命令名称,并通过参数检查器(Argv Inspector)检查命令结构。
- 拒绝解析后 nằm bên ngoài danh mục gốc của các mục tiêu của tuyên bố.
- 关闭 shell 模式时拒绝 shell 元字符(Metacharacter)。
- 返回结构化 `SandboxResult`, sử dụng hệ thống quan sát và khung đánh giá

## 问题(Vấn đề)

能够调调 shell 的编码智能体(Coding Agent), một vòng trong đó có thể cài đặt hậu门、外传密钥、损坏开发人员笔记本,并产生高额云费用──成本最低防御是不提供 shell; tiếp theo là từ chối một nhóm các mô hình xác định định义的模式──

智能体追踪记录中反复出现三类失败──

Thứ nhất là một tập tin nguy hiểm có thể thực hiện.`sudo``chmod -R 777``rm -rf``mkfs``dd`❖ Tất cả những điều này không nên xuất hiện trong các hoạt động của smart body.

Thứ hai là các yếu tố 俩. Được biết không thể sử dụng mô hình của vỏ, sẽ vay giải thích viên truyền tấn công:`python3 -c "import os; os.system('rm -rf /')"``bash -c '...'``node -e '...'``perl -e '...'`                                                                                                                                                                                                                                                              `-c`标志的解释器执行, bản chất chỉ là vòng quanh một bước của vỏ 调用。

Thứ ba là đường lối trốn thoát (Path Escape)`./src/main.py`Nhưng đã đọc rồi.`../../etc/passwd`✿ ✿ ✿ ✿ ✿`os.path.realpath`解析 từng đường dẫn tham số,并检查前,将路径限制在指定范围内──

Đây là một biện pháp phòng ngừa thời gian phát triển: lộn xộn các sự thất bại thường xuyên, ngăn chặn các cơ thể thông minh vì thiếu năng lực gây ra thiệt hại.

## 概念(The Concept)

```mermaid
flowchart TD
  Call[ToolCall<br/>已通过关卡链] --> Run["Sandbox.run()"]
  Run --> S1[1. 按拒绝列表检查可执行文件<br/>rm, sudo, mkfs, ...]
  S1 --> S2[2. 检查 argv<br/>解释器 -c；shell=False 时的 shell 元字符]
  S2 --> S3[3. 通过 realpath 解析路径类参数<br/>与 project_root 比较]
  S3 --> S4[4. 启动子进程<br/>捕获输出、真实时间超时、清理环境]
  S4 --> S5[5. 将 stdout/stderr 截断至 max_output_bytes]
  S5 --> Result[SandboxResult<br/>exit_code, stdout, stderr,<br/>truncated, timed_out, denied, reason]
```

沙箱 từ bốn chiều từ chối调用:名称、参数、路径、结构。 mỗi chiều chỉ phụ thuộc vào hàm thuần khiết được调用 (Pure Function), hiện chưa khởi động quá trình── chỉ có toàn bộ kiểm tra thông qua quá trình tạo ra.

`SandboxResult`Sử dụng quen quen退出码:0 表示成功,非零表示失败,另有三种哨兵情形:否认(-100)、时刻_out(-101) 和缩短(保留真实退出码,另设标志)。后续课程读取这个结构化结果,而不是解析标准错输出──

```figure
cg-path-jail
```

## 架构(Kiến trúc)

```mermaid
flowchart LR
  Harness[AgentHarness<br/>第 20–25 课] -->|调用| Sandbox[Sandbox<br/>拒绝列表<br/>路径限制<br/>参数检查<br/>超时<br/>截断]
  Sandbox -->|执行| Popen[subprocess.Popen]
  Sandbox --> Result[SandboxResult]
```

拒绝列表是可执行文件基本名称的不可变集合(Frozenset) ――别名(`/bin/rm``/usr/bin/rm`(v) được phân loại thành cùng một tên gọi cơ bản.`-c`Hoặc`-e`开头时,拒调用──若未显然请求 shell,shell 元字符(`;``|``&``>``<`、反引号、`$()`) cũng sẽ cảm thấy từ chối.

路径限制 (Path Jail) nhất cần được xử lý kỹ lưỡng.`project_root`                                                                                                                                                                                                                                                              `/`Hoặc phù hợp với các tài liệu đã có)`os.path.realpath`规范化,再与项目根目录的真路径比较──解析目标不在根目录内便拒绝──检查真路径而不是字面路径,可拦截符号链接(Tài kết biểu tượng) 逃逸:项目内链接指向项目外──

## 构建内容(Những gì bạn sẽ xây dựng)

实现由 `main.py`Với danh sách kiểm tra thành phần.

1. `SandboxResult`数据类:exit_code、stdout、stderr、truncated、timed_out、denied、reason、duration_ms。
2. `SandboxConfig`数据类:project_root、max_output_bytes、timeout_seconds、denylist、interpreter_block。
3. `Sandbox`类:`run(argv, *, shell=False, cwd=None)` quay lại `SandboxResult`
4. 内部拒绝检查辅助函数:`_check_executable_denylist``_check_argv_interpreter``_check_shell_metachars``_check_path_jail`
5. 输出截断: thiết lập rõ ràng `truncated`标志, và vào trong dòng bắt giữ 标志行.
6. 文件末尾的演示:依次运行合法和对抗性调用, từng người cho thấy kết quả

沙箱使用 `subprocess.run`,默认 `shell=False`,并设置 `capture_output=True`✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿`timeout`参数实现; xảy ra `TimeoutExpired`时,沙箱终止进程组并生成 SandboxResult。

## Tại sao đây không phải là một hộp cát thực sự?

本课沙箱不使用命名空间 (Name space) ‧控制组 (Control Group, cgroup) ‧seccomp、gVisor、Firecracker 或任何内核级隔离──子进程能做的事情,沙箱也能做──防护是结构性的: từ chối nguy cơ nguy hiểm phổ biến nhất của cơ thể thông minh,并把明确的拒绝记录进可观测性系统,而不是静默执行──

生产智能体需要继续叠加防护: 在无特权 Docker 容器或微型虚拟机 (MicroVM) 中运行、移除能力 (Capacity) 、将项目根目录挂载为只读而临时目录可读写、使用 ulimit 限制内存与中央处理器(Central Processing Unit,CPU) 、将环境清理为已知安全的白名单――第 29 课会实现其中一部分――操作系统隔离不在本课范围内――

## 运行(Để chạy nó)

```bash
cd phases/19-capstone-projects/26-sandbox-runner-denylist
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示 tạo danh mục tạm thời, đưa vào một tài liệu không hại, tái运行 một nhóm调用;;`denied=True`của SandboxResult 及原因;超时返回 `timed_out=True`;截断设置 `truncated=True`◊ trình bày in ấn bảng kết quả định dạng JSON, để rút mã zero kết thúc

## 与路线 A 的其他部分组合(Làm thế nào điều này kết hợp với phần còn lại của Đường A)

Chương 25  Khóa xây dựng chuỗi liên kết, Chương 26  Khóa là hệ thống trả lại liên kết Ứng dụng sau khi hoạt động. Chương 27  Khóa khung đánh giá sẽ so sánh kết quả của mỗi nhiệm vụ với dự kiến rút lại; Chương 28  Khóa trong mỗi lần.`Sandbox.run`调用外创建 `gen_ai.tool.execution`跨度(Span); 第29 课的端到端演示让真实编码智能体经过这两层――
