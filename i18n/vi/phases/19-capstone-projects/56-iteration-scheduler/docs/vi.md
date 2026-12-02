# 代调度器(Iteration Scheduler)

> Không có vòng lặp nghiên cứu của điều chỉnh, chỉ là một dòng hàng được trao cho quá nhiều mong đợi.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để nghiên cứu các công việc xây dựng mô hình để cùng làm các thử nghiệm các vị trí phát triển nhiệm vụ, tái tập hợp kết quả của giả định hàng loạt.
- Sử dụng đồng bộ và phát triển nhiều thí nghiệm, để điều chỉnh có thể làm cho tất cả các vị trí tiếp tục hoạt động.
- 用置信上界 (Upper Confidence Bound, UCB) cho mỗi giả định phân支评分, để điều tra器 có thể cắt giảm lợi nhuận thấp phân支, không từ bỏ khám phá.
- sẽ được hoàn thành kết quả n ra n ra n giai đoạn viết bài và tái nhập đội, để tạo ra giả định tiếp theo.
- 输出 từng thế hệ ghi chép theo dõi, bao gồm phân chia đánh giá, chiếm đóng và quyết định cắt ránh.

```figure
ch-ucb-scheduler
```

## Tại sao cần điều chỉnh hơn là danh sách làm việc

Đơn vị trình bày danh sách công việc theo trình tự trình bày nhiệm vụ vận hành. Khi các nhiệm vụ khác nhau độc lập, không có vấn đề gì khi làm như vậy. Nhưng nhiệm vụ nghiên cứu không độc lập: phát hiện của thí nghiệm thứ ba sẽ thay đổi ưu tiên của thí nghiệm thứ tư, thứ năm.

关键设计选择是评分规则──贪心评分器总是选择当前领先者,从不探索;均评分器从不利用已有优势──UCB(置信上界) 取两者之间的路径:利用领先分支,同时尝试较少分支预留容量──

## 系统结构 (Phương dạng hệ thống)

```mermaid
flowchart LR
    Queue[假设队列] --> Sched[调度器]
    Sched --> Slot1[槽位 1]
    Sched --> Slot2[槽位 2]
    Sched --> Slot3[槽位 3]
    Slot1 --> Bus[结果总线]
    Slot2 --> Bus
    Slot3 --> Bus
    Bus --> Score[UCB 评分器]
    Score --> Queue
    Bus --> Paper[论文撰写扇出]
```

队列保存假设──槽位空时,调度器选择 UCB最高假设──每个槽位异步运行一个实验──完成的实验将结果发送到总线──总线更新来源分支 UCB 统计数据,并在分支收益越值时,将结果扇出到论文写作阶段──

## 假设数据结构 (Phương pháp giả thuyết)

```mermaid
flowchart TB
    Hyp[Hypothesis 假设] --> Id[id 标识]
    Hyp --> Branch[branch 分支标识]
    Hyp --> Payload[payload 载荷字典]
    Hyp --> Stats[运行次数与奖励总和]
    Stats --> Runs[runs 运行次数整数]
    Stats --> Sum[reward sum 奖励总和浮点数]
```

`branch`Đây là chìa khóa của UCB 统计数据. Nhiều giả định có thể chia sẻ cùng một phần.`runs`là số lượng thí nghiệm đã hoàn thành,`reward_sum`Đó là phần thưởng tích lũy.

## UCB 评分(UCB điểm số)

本课使用经典的 UCB1 公式──

```math
\text{ucb}(\text{branch}) = \text{mean\_reward}(\text{branch}) + c \sqrt{ \frac{\ln(\text{total\_runs})}{\text{runs}(\text{branch})} }
```

`total_runs`là tổng số tất cả các phần đã hoàn thành thí nghiệm.`c`                                                                                                                                                                                                                                                              `sqrt(2)`◊ số lần vận hành là 0`+inf`, để các phân nhánh chưa thử luôn được điều chỉnh trước tiên. Các phân nhánh trung bình được thưởng cao sẽ giữ phân nhánh cao cho đến khi các phân nhánh khác theo đuổi; hoạt động nhiều lần nhưng thu được các phân nhánh không lớn, thì sẽ được vận hành ít hơn các phân nhánh thay thế vượt quá.

剪枝(Pruning) kiểm tra độc lập với lựa chọn.`prune_after_runs`次试验(默认 `3`(x) sau, nếu mức lương trung bình thấp hơn giới hạn tuyệt đối`0.2`), cắt nhánh sẽ được chuyển từ điều chỉnh tiếp theo.

## Sử dụng asyncio 的并行槽位(Đường khe song song với asyncio)

调度器用 `asyncio.create_task`驱动实验. Mỗi nhiệm vụ chạy, nó là quay lại.`Result`của `async def`Có thể điều chỉnh đối tượng.`asyncio.wait(..., return_when=asyncio.FIRST_COMPLETED)`chờ tập hợp nhiệm vụ đang chạy, và mỗi lần hoàn thành 触发评分更新.

```mermaid
sequenceDiagram
    autonumber
    participant S as 调度器
    participant Q as 假设队列
    participant R as 实验运行器
    participant T as 运行中任务
    S->>Q: 弹出 UCB 最高的假设
    S->>R: create_task(run(hypothesis))
    R-->>T: Result（任务完成）
    S->>T: await wait(FIRST_COMPLETED)
    S->>S: 更新 UCB 统计
    S->>Q: 后续假设重新入队
```

Ba vị trí và phát hành hành. Chuyển chính không bị cản trở trong một thí nghiệm.

## 扇出:论文触发器(Đàn hâm mộ: kích hoạt giấy)

Khi分支平均奖励越过 `paper_threshold`(默认 `0.7`), và khi chưa tạo ra bài báo, điều chỉnh viên hướng đến xuất khẩu danh sách `paper.trigger`事件──下游的第 54 课文 作者会收收它──本课将触发事件收集为列表,以便测试断言──

## 扇出:后续假设(Đàn hâm mộ: giả thuyết tiếp theo)

Khi kết quả cao đạt được, bộ điều chỉnh có thể điều chỉnh được cung cấp cho người dùng.`expander`, tạo ra một hoặc nhiều giả định tiếp theo trên cùng một phân khúc.`Result`Đến`list[Hypothesis]`Các hàm đơn giản của bài học này cung cấp một định nghĩa mở rộng: bất cứ gì phần thưởng vượt quá kết quả của bài học, đều tạo ra hai giả thuyết tiếp theo.

## 预算

两项预算保护调调度器, tránh vòng lặp bị mất kiểm soát

```text
max_experiments    : 所有分支运行的实验总数
max_seconds        : 实际耗时上限（asyncio 时间）
```

任一预算触发后,调度器停止调度新任务, chờ đợi nhiệm vụ trong hoạt động kết thúc,再返回最终追踪记录――追踪记录包含 `stop_reason`

## 追踪记录与最终报告(The Trace và báo cáo cuối cùng)

Mỗi quyết định điều chỉnh (选择,派发,结果,剪枝,扇出) đều xuất phát một sự kiện.

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义了 `Hypothesis``Result``BranchStats``IterationScheduler`, cũng như trả lại phần thưởng có thể dự đoán được của asyncio  thí nghiệm vận hành `make_deterministic_runner`工厂――运行器休眠固定的 `delay_ms`(默认 `5ms`), để quan sát và phát triển hành vi.

`code/tests/test_scheduler.py`覆盖:UCB 优先选择未尝试分支、并行槽位占用、越过值时论文触发、低收益试验后分支剪枝、扇出后期假设,以及预算退出(

## 进一步探索(Điều hơn nữa)

Thực hiện thực tế sẽ cần ba điều mở rộng. Thứ nhất,跨会话持久化 UCB 统计:当前统计保持存储内存中; thực tế调度器应将其写入检查点,使重启后仍保留已花费的探索预算.

调度器让研究不再只是工作列表―― một khi gia nhập UCB并让槽位并行运行, những cải tiến khác có thể được kết hợp trên nó――
