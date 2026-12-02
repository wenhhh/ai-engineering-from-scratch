# 端到端研究演示 ((End-to-End Research Demo)

>  trình bày yêu cầu mỗi bản hợp đồng bạn đã viết trước đó đều có thể được tập hợp lại. Nếu bất kỳ một trong số đó phát hiện ra một lỗ hổng, trình bày của bài học này sẽ phát hiện ra nó.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 端到端接通 tự động nghiên cứu vòng lặp: 初始假设、实验运行器、调度器、审核循环和论文撰写器──
- 通过普通 Python 导入, thay vì framework,组合方向 D 前四课中的基础组件──
- 让循环运行到自行终止,并输出一个列出每个阶段输出演示报告――
- 保持演示的确定性,使测试套件能够断定最终结构──
- Khi hiệp ước của giai đoạn 1 bị phá hủy, trình bày mô hình thất bại rõ ràng, ngăn chặn các bước tiếp tục hoạt động của giai đoạn 2 sử dụng các bước nhập bị phá hủy.

```figure
ch-research-pipeline
```

## Ở đây là những thành phần nào được tạo thành

```mermaid
flowchart LR
    Seed[初始假设] --> Sched[迭代调度器]
    Sched --> Exp[实验运行器]
    Exp --> Bus[结果总线]
    Bus --> Sched
    Bus --> Trig[论文触发器]
    Trig --> Pick[最佳结果选择器]
    Pick --> Critic[评审循环]
    Critic --> Writer[论文撰写器]
    Writer --> Report[演示报告]
```

共六个阶段──初始输入是包含三个假设的列表──调度器使用三个并行槽位,运行六个实验在这些假设上──总线报告一个或多篇论文触发事件──选择器挑选唯一最佳结果──评审循环在基于该结果构建的草稿上代──论文作者输出最终 LaTeX、BibTeX 和清单──

## Tại sao sao nhập chứ không phải sao chép)

Mỗi lớp trước đều cung cấp một loại dữ liệu và chức năng công khai.`main.py`◊演示通过调整 `sys.path`, dùng để chỉ vào danh mục phụ của mỗi lớp, để nhập các thành phần này. Đây không phải là một kết nối khung, mà là cách nhập tương tự như các tài liệu kiểm tra của lớp trước đó đã được sử dụng.

```mermaid
flowchart TB
    Demo[57: 端到端演示] --> A[54: PaperWriter]
    Demo --> B[55: CriticLoop]
    Demo --> C[56: IterationScheduler]
    Demo --> Inline[内联桩: 初始假设与运行器]
```

Trong nội dung của bài học 50 đến 53: một bộ tạo giả thuyết ban đầu nhỏ và một hàm thưởng đồng thời. Người dùng chỉ cần điều chỉnh hai phần nhập, để có thể thay thế nội dung thành các bộ phận cơ bản thực tế trong các bài học.

## 确定性保证 (Giảm bảo quyết định)

演示从构建上保证确定性――实验运行器使用设置种子的 numpy――审核循环的修订器按固定顺序遍历固定维度――论文作者使用第 54 课的模拟正文生成器――调度器的 UCB 选择器按代顺序处理平局,而不是随机选择――

给定相同种子,演示会输出相同报告――测试通过运行演示两次并比较清单,断言这一性质――

## 演示报告结构 (Phương thức báo cáo demo)

```mermaid
flowchart TB
    Rep[DemoReport 演示报告] --> Sch[scheduler_report 调度报告]
    Rep --> Pick[best_branch 与 best_reward]
    Rep --> Cri[critic_result 评审结果]
    Rep --> Pap[paper_manifest 论文清单]
    Rep --> Term[stop_reason 停止原因]
```

Mỗi đoạn đều xuất phát từ giai đoạn trên. Bài trình diễn không thay đổi bất kỳ kết quả nào, mà tập hợp chúng. Đó chính là nội dung của bài trình diễn.

## 失败模式处理 (Phác xử lý chế độ thất bại)

Mỗi giai đoạn phải thành công, hoặc loại bỏ một loại sai lầm rõ ràng.

```text
调度器 ........ 返回 SchedulerReport，其中 stop_reason
                属于 {queue_empty, max_experiments, deadline}
最佳结果选择 .. 若未触发任何论文事件，则抛出 NoTriggerError
评审循环 ...... 返回 LoopResult，状态为 converged 或 stopped
论文撰写器 .... 契约被破坏时抛出 PaperValidationError
```

任一阶段失败都会以明确类型的异常短路演示――测试固定了这一契约:`test_no_triggers_raises_typed_error`和 `test_best_picker_raises_when_no_triggers`断言, trong không có phân支触发事件, chọn máy ném ra `NoTriggerError`- `BestResultError`, và luôn luôn sẽ không sử dụng máy viết thư.

## 最佳结果选择器 (Đối ưu nhất)

调度器按分支输出论文触发事件──选择器 trong tất cả các sự kiện触发挑选平均奖励最高的分支──平局按分支 ID的字母顺序处理,使演示保持确定性──选择器是一个小纯函数(Pure Function);测试用固定的调度报告锁定其行为──

## 接入评审循环(Tây dây vòng phê bình)

Chương 55  Học tập`MiniPaper` trình bày 根据选中的分支构建 `MiniPaper`:将分支 ID 填入摘要,预置两个章节(引言 介绍 和结果结果),并根据分支平均奖励设置 `originality_tag`(`>= 0.8`时为 cao,`>= 0.6`时为 trung bình,否则为低)

随后修订器代草稿直到收,输出交给论文撰写器──

## 接入论文撰写器(Wireing nhà văn bài báo)

Chương 54                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `Paper`结构――演示通过 `mini_to_full_paper`升级已收的 `MiniPaper`: Để lựa chọn phân支附加一张图,并根据评审员建议的引用键并集构建一个小型合成参考文献――演示附加的每文献引用都会同时加入参考文献列表,因此能够通过校验――

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义了 `BestResultError``NoTriggerError``DemoReport``pick_best_branch``build_mini_paper``mini_to_full_paper`和 `run_demo` 顶部导入一次性调整 `sys.path`,并从对应课程引入 `PaperWriter``CriticLoop`和 `IterationScheduler`

`code/tests/test_e2e.py`覆盖: trình bày kết thúc kết thúc chạy và xuất ra năm đoạn đều đã được lấp đầy báo cáo, xác định giữa hai lần chạy, không có chi phí qua quá giá trị NoTriggerError trong thời gian, biên tập viên hợp đồng bị phá hủy trong thời gian, PaperValidationError trong thời gian, danh sách bài luận chứa các biểu đồ của các chi tiết được chọn, cũng như nguyên nhân của việc điều chỉnh máy dừng nằm trong một trong những giá trị dự kiến.

## 进一步探索(Điều hơn nữa)

Sau khi thử nghiệm trình bày được thông qua, đáng để kết nối ba bước mở rộng. Thứ nhất, trạng thái duy trì: kết quả của mỗi giai đoạn sẽ được viết vào kho lưu trữ JSON nhỏ, để khởi động lại sau khi có thể phục hồi, nhưng không cần phải thực hiện lại giai đoạn chi phí thấp hơn. thứ hai, bảng thiết bị: sẽ điều chỉnh và các sự kiện theo dõi của vòng đánh giá được vẽ trên cùng một dòng thời gian. thứ ba, thực tế mô hình điều chỉnh: sẽ được thay thế cho mô hình điều tra mô hình, tiếp tục thay đổi.

演示的任务是证明组合就是架构──五课──四次导入──一份报告──下一次添加阶段时,接线代码恰恰增加一行──
