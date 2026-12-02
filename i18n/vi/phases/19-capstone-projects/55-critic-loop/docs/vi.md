# 评审循环(Critical Loop)

> Lần đầu tiên, chúng ta phải trả lời rằng một nhà đánh giá có vấn đề; luôn luôn trả lời rằng một nhà đánh giá cần cải tiến cũng có vấn đề.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ 5 chiều dài cố định cho bài luận thảo luận đánh giá: độ rõ ràng, tính chất mới, bằng chứng, phương pháp học và các công việc liên quan.
- Việc sử dụng mỗi vòng đánh giá là cấu trúc sửa đổi khác biệt, thay vì tự do viết lại.
-  Thông qua so sánh số lượng kiểm tra các vòng; dừng trong giai đoạn vào nền tảng  đạt mục tiêu hoặc ngân sách khi hết hạn 
- Sử dụng tối đa số số vòng giới hạn ngân sách, tránh không nhận được các nhà đánh giá mãi mãi hoạt động.
- 输出逐轮追踪记录 (trước),让仪表盘或下一阶段可以绘制评分轨迹──

```figure
ch-critic-converge
```

## Tại sao sử dụng 5 chiều cố định (Why 5 fixed dimensions)

Freedom Format Reviewers là một mô hình trả lời một đoạn đề xuất.

五维度为执行框架提供一份契约 (một hợp đồng)

```mermaid
flowchart LR
    Draft[论文草稿] --> Critic[评审器]
    Critic --> Scores[评分]
    Scores --> Clar[清晰度 0-10]
    Scores --> Nov[新颖性 0-10]
    Scores --> Ev[证据 0-10]
    Scores --> Meth[方法论 0-10]
    Scores --> Rel[相关工作 0-10]
    Scores --> Revs[修订建议]
```

Các phân số là một khối lượng. Phục vụ khung qua vòng quan sát từng chiều. Một số sửa đổi đã cải thiện độ rõ ràng, nhưng giảm đáng kể đánh giá bằng chứng, đó là bước trở lại của chiều kích bằng chứng, kiểm tra nhận được có thể phát hiện nó. Chỉ dựa vào các nhà đánh giá mô hình không thể cung cấp sự đảm bảo này.

## 评审数据结构(The Critique hình dạng)

```mermaid
flowchart TB
    Critique[Critique 评审] --> Scores[scores 评分字典]
    Critique --> Sugg[suggestions 建议列表]
    Sugg --> S1[Suggestion: dimension, target, edit]
    Critique --> Round[round 轮次整数]
    Critique --> Reason[overall reason 总体理由字符串]
```

Mỗi đề xuất đều mang theo kích thước, mục tiêu mục tiêu, cũng như các sửa đổi có thể thực hiện.`edit`Chỉ thị.  sửa đổi cũng là một đối tượng có thể điều chỉnh được.

## 按优先级排列的收规则 (nhiều quy tắc hội tụ theo thứ tự)

Bất kỳ một trong ba điều kiện sau đây, khi chạm vào, vòng đánh giá kết thúc:

```mermaid
flowchart TB
    Start[第 n 轮完成] --> A{五个维度均达到目标？}
    A -- 是 --> Stop1[收敛: target]
    A -- 否 --> B{检测到平台期？}
    B -- 是 --> Stop2[收敛: plateau]
    B -- 否 --> C{轮数达到上限？}
    C -- 是 --> Stop3[停止: budget]
    C -- 否 --> Next[运行第 n 加 1 轮]
```

 đạt được mục tiêu là những tình huống nghiêm ngặt nhất: (các hình: 5 chiều): độ rõ ràng, tính rõ ràng, tính mới, bằng chứng, phương pháp học, công việc liên quan)`>= target_score`(默认 `8.0`), vòng quay chỉ trở lại thành công.  Giá trị trung bình rất cao nhưng một chiều cao yếu, không đủ. `plateau_epsilon`(默认 `0.1`), vòng tròn`plateau`退出──预算 là giới hạn trên của số vòng`5`), đạt được`budget`退出.

序列 rất quan trọng: mục tiêu ưu tiên cho thời gian nền tảng, thời gian nền tảng ưu tiên cho ngân sách. Nếu vòng thứ ba đạt được mục tiêu đồng thời và khởi động thời gian nền tảng, kết quả nên là`target`, thay vì `plateau`

## Tại sao việc phát hiện cao nguyên chạy trên hai vòng)

Một vòng không tiến bộ có thể là tiếng ồn. Ngay cả khi bản thảo được cố định, các nhà đánh giá thực sự cũng sẽ đưa ra đánh giá khác nhau một chút mỗi thế hệ, vì đánh giá xác định vẫn phụ thuộc vào những lời khuyên và quy trình ứng dụng được áp dụng.

## 本课中的确定性评审器 (Điều kiểm tra quyết định trong bài học này)

本课不调用模型── trình duyệt được cung cấp là một đối tượng có thể được调用, dựa trên ba loại tín hiệu để đánh giá bản thảo:`originality_tag`字段(新性) ――修订器 biết làm thế nào để nâng cao từng đánh giá──

```text
clarity      随章节正文平均长度的增加而提高
novelty      在 originality_tag 设为 "high" 时提高
evidence     在章节的 figure_refs 非空时提高
methodology  在存在标题为 "Method" 且有正文的章节时提高
related-work 在存在标题为 "Related Work" 且有正文的章节时提高
```

修改器 sẽ giải thích mỗi đề xuất là một lần định hướng thêm hoạt động. Sau vòng đầu tiên, khung thực hiện có thể quan sát thấy số lượng phân tích tăng.

## 完整循环契约 (Phương pháp hợp đồng vòng tròn đầy đủ)

```mermaid
sequenceDiagram
    autonumber
    participant H as 执行框架
    participant C as 评审器
    participant R as 修订器
    H->>C: critique(draft, round=1)
    C-->>H: Critique{scores, suggestions}
    H->>R: revise(draft, suggestions)
    R-->>H: 修订后的草稿
    H->>H: 收敛检查
    alt 已收敛
        H-->>H: 停止并记录原因
    else 继续
        H->>C: critique(draft, round=2)
    end
```

执行框架管理轮次计数器、追踪记录和收检查;审核器负责评分;修订器负责差异──三者都不触碰其他组件的状态──

## 追踪输出(The Trace output)

Mỗi vòng phát hành một sự kiện theo dõi, bao gồm số lượng vòng, giới hạn đánh giá, số lượng và số lượng nhận được đề xuất.

## 防止失效评审器耗尽资源的预算(Budgets that protect against bad critics)

Nếu các đề xuất của nhà đánh giá không tăng điểm, vòng sẽ tiếp tục hoạt động cho đến giới hạn tối đa của các thế hệ.`budget` Người dùng sẽ nhận ra nó là vấn đề của nhà đánh giá, chứ không phải vấn đề bản thảo.

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义了 `Critique``Suggestion``Critic`协议`Reviser`协议`CriticLoop`, cũng như các cơ quan đánh giá xác định trở lại và các cơ quan sửa đổi phụ kiện`make_deterministic_critic_pair`工厂――代码包含一个最小的`Paper`结构,使本课可独立使用──

`code/tests/test_critic_loop.py`覆盖: 1 vòng sau đó, một lần cải tiến, thông qua bản thảo được điều chỉnh đạt được mục tiêu nhận, tiếp tục 2 vòng sau đó, không có đề xuất mang lại cải thiện trong thời gian ngân sách, kết thúc các đề xuất ứng dụng, cũng như cấu trúc ghi chép theo dõi.

## 进一步探索(Điều hơn nữa)

Thực hiện sẽ cần hai phần mở rộng. Thứ nhất, trọng lượng trọng lượng: bài luận của hội thảo đối mặt trao quyền lực cao hơn đối với phương pháp học, bài luận của tạp chí là ngược lại.`Critique`结构组合――

Trọng tâm của chương trình này là định lượng đánh giá. Một khi đánh giá được cấu trúc hóa, những cải tiến khác, dù là quy tắc nhận hoặc bảng điều tra, đều có thể được kết nối trong vòng lặp không thay đổi.
