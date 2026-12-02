# 先定义成效,再选择产出 (định nghĩa kết quả trước khi bạn chọn sản phẩm)

> 快速实现会大选错问题的代价――先界定成效,让速度指向正确方向――

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 无
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 编写不指定解决方案的成效框架 (编写不指定解决方案的成效框架)
- 识别用户, tình huống, hành vi và mong đợi hiện tại thay đổi.
- 明确约束与非目标──
- Trong giải pháp  nhập và cố định cho phạm vi trước nhận ra nó.

## 产出不是成效(Output Is Not Outcome)

 Thợ trợ lý tai nạn xây dựng  xác định sản xuất, nhưng không nói rõ ai cần nó, điều gì sẽ được cải thiện, và điều gì phải được bảo vệ.

成效框架 nói:

> Khi cảnh sát sản xuất đến, kỹ sư dự phòng sẽ trong hai phút nhận dạng lỗi dịch vụ và hoạt động an toàn tiếp theo, đồng thời giữ chẩn đoán chỉ được đọc và kiểm tra.

Phần mềm, sổ làm việc, sửa đổi dữ liệu hoặc thay đổi giao diện nhỏ hơn, đều có thể đáp ứng câu này. Nó khiến đội ngũ chú ý đến kết quả, chứ không phải là sản phẩm mà ai đó nghĩ trước.

## 六部分框架 (The Six-Part Frame)

| 部分 | 问题 |
|---|---|
| 用户（User） | 谁直接经历问题？ |
| 情境（Situation） | 问题何时、何地发生？ |
| 当前行为（Current Behavior） | 今天实际发生什么，包括变通办法？ |
| 期望成效（Desired Outcome） | 哪种可观察状态应改善？ |
| 约束（Constraints） | 哪些安全、政策、成本或兼容性限制是固定的？ |
| 非目标（Non-goals） | 排除哪些有诱惑力的相邻工作？ |

```mermaid
flowchart LR
  U[用户与情境] --> C[当前行为]
  C --> O[期望成效]
  O --> K[约束]
  K --> N[非目标]
  N --> E[证据问题]
```

## 发现解决方案入(Hãy tìm ra giải pháp rò rỉ)

Nếu kết quả của các tuyên bố bao gồm các hình thức sản phẩm không có bằng chứng hỗ trợ, giao diện, mô hình lựa chọn, khung hoặc cấu trúc, sẽ xảy ra sự hiểu biết về các giải pháp.

-  người dùng nhận được AI mỗi tuần 摘要提前 đã xác định định hình thức và tần suất摘要──
-  người dùng trong phê duyệt trước hiểu tài khoản thay đổi 陈述结果──
- 部署 dữ liệu khối lượng 提前固定基础设施──
-  kiểm tra thời gian có thể có được chứng chỉ chính sách liên quan  tuyên bố là năng lực 

Nếu yêu cầu khả năng tương thích thực sự giới hạn lựa chọn kỹ thuật, bạn có thể viết kỹ thuật đó vào một khối, đồng thời ghi lại lý do tại sao bạn phải sử dụng nó.

## 约束保护成效 (Các hạn chế bảo vệ kết quả)

约束 không phải là một phần của mục tiêu thực hiện:

- 诊断期间不写入生产;
- Trong ngân sách thời gian tai nạn;
- Các vụ kiểm toán hiện có vẫn là hồ sơ quyền lực;
- Không tăng tốc độ vận hành phụ thuộc;
- 保持无障碍行为完整──

违约才达成结果实现,没有达成效果.

## Không mục tiêu xây dựng giới hạn (Non-Goals Create a Border)

Không mục tiêu ngăn chặn những đoạn nhỏ hữu ích biến thành nền tảng.

- Không tự động sửa chữa;
- Hệ thống đường dây cảnh sát không mới;
- Không thay thế người chỉ huy tai nạn;
- 当前切片不做历史分析──

## 动手实现(Construit It)

实验验证 `OutcomeFrame`,并写入 `outputs/outcome-frame.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

将期望成效替换为使用事故助手(使用事故助手)

## 练习(Các bài tập)

1. sẽ chờ đợi các yêu cầu chức năng trong danh sách được viết lại thành khung hiệu quả.
2. Thêm một sẽ thay đổi các giải pháp có thể thực hiện tập hợp của các quy tắc.
3. Thêm hai mục tiêu không mục tiêu, để các mảnh đầu tiên giữ cho nhỏ.
4. 找出最早能否定期望成效的观察──
5. 写出三个不同的产出,使其都能满足相同效果.

## 延伸阅读(Vì tiếp tục đọc)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), thảo luận sẽ thực hiện mục tiêu như các điểm của công việc phần mềm.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), thảo luận sẽ phân tích các mục tiêu cao cấp thành các nhu cầu có thể vận hành.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/outcome-frame.json` 下一课将用人们实际执行工作流检查它
