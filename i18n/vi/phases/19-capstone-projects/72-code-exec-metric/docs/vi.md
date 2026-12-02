# 代码执行指标(Code Exec Metric)

> 生成代码通过测试才算正确――评估框架必须提取代码――运行代码在不使宿主崩的情况下,并诚实统计通过率――本课构建这个接口――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70、71 课
**Time:** ~90 分钟

## Học tập mục tiêu (Special learning objectives)

- Từ tự do hình thức tạo kết quả trong提取代码块, hành vi phù hợp với điều 70 课后处理规则.
- Trong quá trình độc lập, thực hiện mã ứng cử, thiết lập thời gian thực quá thời gian, xuất khẩu và nhập từ chối danh sách.
-                                                                                                                                                                                                                                                               
- Để tính toán nhiệm vụ vượt qua-at-k-đối với cùng một mô hình có nhiều kết quả tạo.
- Để phân tích các lỗi ngôn ngữ và quá thời gian như một mô hình thất bại, sử dụng các mã xuất phát khác nhau cho các hồ sơ của các nhà điều hành.

```figure
sandbox-runner
```

## 为何使用独立子进程 (Tại sao là một quá trình phụ tách biệt)

内联 `exec`là an toàn và ổn định.`while True: pass`Sẽ mãi bị cản trở đánh giá.`import shutil; shutil.rmtree('/')`则会造成字面所示的灾难──解决方案是每个候选人启动新Python解释器,通过标准输入输入代码,将断言结果写入标准输出,超限就杀掉进程──主体评估进程继续运行──

HumanEval、MBPP、BigCodeBench 和 LiveCodeBench 等 thực sự đánh giá đều sử dụng các quy trình của các hộp, có một số tái lắp đặt Docker。 Chúng tôi dừng lại trong quy trình của các quy trình, bởi vì nó có thể được chuyển nhượng、 chỉ cần một bộ库 tiêu chuẩn,并能 nắm bắt các mô hình thất bại quan trọng trong đánh giá giảng dạy。

## 代码执行任务结构 (Tình dạng của một nhiệm vụ code-exec)

`code_exec`nhiệm vụ trong`targets`Trong khi đó, các nhà điều hành đã tạo ra các mã hóa trong các hệ thống thử nghiệm.

```mermaid
flowchart TD
    A[生成文本] -->|extract_code_block| B[代码字符串]
    C[task.targets 断言列表] --> D[构建运行脚本]
    B --> D
    D --> E[启动 Python 子进程<br/>超时、拒绝列表、输出上限]
    E -->|标准输出 JSON| F[逐断言结果]
    E -->|超时| G[结果：timeout]
    E -->|非零退出| H[结果：error]
    F --> I[score = passed / total]
    G --> I
    H --> I
```

分数为 `[0, 1]`Trong tỷ lệ: △三条断言通过两条,得分 0.667──无论何种失败,运行器返回相同结构:子进程崩映射到归结错码,而不是让Python返回到框架

## 拒绝列表(The denylist)

拒绝列表基于导入. 执行候选码前,运行脚本将危险模块导入换为抛出 `ImportError("denied")`──列表刻意保守:`os.system``subprocess``socket``requests``urllib``urllib.request``urllib.error``urllib.parse``ctypes``shutil``http.client``asyncio.subprocess`

Chúng tôi không tuyên bố nó hoàn toàn không có một cái gì đó. Có ý định đối phó với mã có thể trốn thoát bất kỳ quá trình nào trong Python.

```python
DENIED = {
    "os.system": True,
    "subprocess": True,
    "socket": True,
    "shutil": True,
    "requests": True,
    "urllib": True,
    "ctypes": True,
}
```

Chúng tôi trong cuộc bầu cử`import sys`Và bảo vệ mã, dùng thêm 子补丁让 `os.system`抛错,以此包装候选人──完整模板在 `main.py`

## 实际时间超时(Tài giờ tường)

Mỗi con trình mặc định thời gian thực ngân sách là 3 giây.`subprocess.run(..., timeout=t)`超时触发后捕获 `TimeoutExpired`, giết quá trình, để ghi lại nhiệm vụ`timeout`退出原因──该任务已零分,运行器继续──

超时通过传入 `run_candidate`của `timeout_s`参数指定; 第 75 课的运行器通过 `code_exec_timeout_s`Để mỗi lần chạy được thiết lập giá trị này.`run_candidate`Sẽ giới hạn giá trị này trong khoảng từ 0,1 đến 30 giây, để giữ cho bộ có giới hạn.

## 输出上限(tào suất)

子进程可能淹没标准输出,耗尽宿主内存──运行器将标准输出流式写入缓冲区,累计超过256 KB 立即杀掉子进程──结果记录为`exit_code = error`,详情字符串为 `"output overflow"` Kết quả tạo bất ngờ xuất hiện trong vòng lặp không giới hạn của in ấn liên tục, trong thực tế sẽ xảy ra vấn đề này

## Ít nhất một lần thông qua (Pass-at-k)

Pass-at-k là HumanEval như vậy sử dụng không phân biệt ước tính lượng.`n`个独立样本, trong đó `c`个通过, từ đây `n`个中取大小为 `k`Trong một mẫu, ít nhất có một tỷ lệ thông qua là:

```
pass_at_k(n, c, k) = 1 - C(n - c, k) / C(n, k)
```

Khi đó`n - c < k`时, theo thường thấy của phân tử`C(n - c, k)`Vì vậy, không thể từ ít hơn.`k`个失败样本中选出 `k`个), vì vậy giá trị为 `1`❖ thực hiện xử lý trực tiếp biên giới ❖ 我们暴露 `pass_at_k(n, c, k)`, cho thứ 74 课排行榜层使用──

```mermaid
flowchart LR
    A[有 n=10 个样本的任务] --> B[运行每个样本]
    B --> C[c 个样本通过]
    C --> D[pass_at_1 = c/n]
    C --> E[pass_at_5 = 1 - C n-c, 5 / C n, 5]
    C --> F[pass_at_10 = 1 if c>0 else 0]
```

## 退出码(Công tắc ra đi)

运行器 đối với mỗi nhiệm vụ trả lại một trong 5 kết quả:

- `pass`Tất cả đều qua.
- `assertion_fail`Có thể là không, nhưng ít nhất là một câu nói thất bại.
- `syntax_error`:代码未能导入或存在语法错误──
- `timeout`Thực tế thời gian đã hết.
- `error`: Các vụ tai nạn khác, bao gồm cả lệnh từ chối danh sách và xuất khẩu`"output overflow"`(■)

Số lượng vẫn là tỷ lệ, số lượng xuất phát là dữ liệu.

## 本课不做什么(Điều bài học này không làm)

Không cung cấp hộp thực tế, không vận hành mã hóa không tin cậy trên mạng mở, không xử lý các tệp I/O hoặc调用 mạng, vv có nhiệm vụ trạng thái.

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义 `extract_code``run_candidate``score_code_exec`和 `pass_at_k`△子进程运行脚本构建为字符串,以 `-c`传给新Python 解释器──`code/tests/test_exec.py`Sử dụng nhân loại 风格推导示例检验四种退出码及通过-at-k――

Từ trên xuống đọc `main.py`◊ Các trình điều khiển mô hình là cốt lõi,仔细看断言循环, cho đến khi có thể dự đoán nó viết lại quá trình JSON 信封――

## 进一步探索(Điều hơn nữa)

Sau khi cấu trúc quá trình có thể sử dụng, điểm quan tâm tiếp theo là khả năng di chuyển. Các phiên bản Python khác trên Windows xử lý SIGKILL theo cách khác. Giải pháp rõ ràng nhất là đưa các nhà điều hành vào Docker 镜像.
