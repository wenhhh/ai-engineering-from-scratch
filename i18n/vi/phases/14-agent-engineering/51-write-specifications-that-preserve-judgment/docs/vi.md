# 编写保留判断空间的规格(Tập ra các đặc điểm để giữ cho phán đoán)

> Có quy định hữu ích cố định không thay đổi với bằng chứng, đồng thời mở ra lựa chọn thực hiện ngược lại.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 课
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分成效、不变量、例、非目标与证明──
- Để đánh dấu quyết định được khóa, có giới hạn hoặc ủy quyền.
- Trong khi chọn chi phí thấp và có thể ngược lại thì giữ lại không gian phán đoán thông minh.
- Kết quả hoặc hành vi công khai thay đổi khi yêu cầu kiểm tra nhân tạo.

## 两个糟糕极端 ((Two Bad Extremes)

规范不足任务迫使智能体猜测系统的实际要求; quy định quá细任务则让它按照一个可能已经出错的设计实现.

Có một con đường trung gian có thể thực hiện:

| 方面 | 用途 |
|---|---|
| 成效（Outcome） | 可观察结果 |
| 不变量（Invariants） | 必须始终成立的条件 |
| 示例（Examples） | 揭示意图的具体案例 |
| 非目标（Non-goals） | 有意排除的相邻行为 |
| 决策政策（Decision Policy） | 哪些选择锁定、有界或委托 |
| 证明（Proof） | 完成前需要的证据 |

## 三种决策模式 (Ba phương thức quyết định)

- **锁定（Locked）：**智能体不得选择――用于 công khai兼容性、权限、安全、不可逆成本或产品承诺――
- **有界（Bounded）：**智能体可在明确限制内选择;;用于搜索预算、重试次数、允许依赖或已知接口家族。
- **委托（Delegated）：**智能体拥有选择权,并必须解释――用于本地结构、名称、可逆重构和实现细节――

```mermaid
flowchart LR
  D[决策] --> C{后果与可逆性}
  C -->|后果重大| L[锁定]
  C -->|已知安全范围| B[有界]
  C -->|成本低且可逆| A[委托]
  L --> H[人工检查点]
  B --> P[智能体在限制内提出方案]
  A --> I[智能体实现并证明]
```

## 通过示例规定行为(Tích định hành vi thông qua ví dụ)

Ví dụ hơn形容词更能缩意图──有助稳健生产就绪都不可执行──一小组正常、边界、失败与禁止案例,让构建者和验证者有具体的对象──

Example cannot substitute immutability. Một trường hợp thông qua không thể chứng minh các quy tắc an toàn phổ biến.

## 证明必须匹配主张(Cứng minh phải phù hợp với yêu cầu)

- 单元测试证明局部函数契约──
- 网络测试证明序列化与传输行为──
- 浏览器操作流程证明界面路径──
-                                                                                                                                                                                                                                                               
- 审计日志证明 quyền hạn giới hạn được tuân thủ.

Đừng chấp nhận chứng cứ cấp thấp để chứng minh chủ đề cấp cao.

## Có ý định giữ những điều chưa biết (There is a intention to keep unknowns)

Quy định có thể nói rằng:  thực hiện bất cứ lựa chọn nào có thể trả lại trong ngân sách thời gian.

Khi chứng cứ thay đổi, quy định cũng nên được tiến hành. Để giữ nguyên nhân của việc khóa và có giới hạn chọn sau, để đội sau không cần phải xem lại lịch sử để có thể sửa đổi.

## 动手实现(Construit It)

实验证契约的每方面,检查决策模式,并写入 `outputs/executable-specification.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Để giải thích tại sao giá trị này phù hợp với cấu trúc định nghĩa (Schema), nhưng vẫn không phù hợp với yêu cầu của sản phẩm đối với rủi ro).

## 练习(Các bài tập)

1. sẽ được chuyển đổi thành quy định trong 6 khía cạnh:
2. Sử dụng một không biến đổi với hai ví dụ thay thế ba điều hướng thực hiện.
3. Đánh dấu từng quyết định, và mô tả các cơ sở của mỗi khóa hoặc có giới hạn lựa chọn.
4. Vì mỗi không thay đổi thêm bằng chứng.
5. 移除一项没有证据或风险依据的约束──

## 延伸阅读(Vì tiếp tục đọc)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), thảo luận về các mục tiêu, xác định quy định, xác nhận, đồng thuận và mối quan hệ giữa các tiến trình.
- [Zave 与 Jackson：需求工程的四个暗角（Four Dark Corners of Requirements Engineering）](https://doi.org/10.1145/237432.237434), thảo luận phân biệt các giả định môi trường, nhu cầu và quy định.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), thảo luận về lý do tại sao nhu cầu duy trì tồn tại và nguồn gốc của nó.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/executable-specification.json`Nó trở thành hiệp ước chung giữa các bộ phận lập trình và các nhà kiểm tra nhân tạo.
