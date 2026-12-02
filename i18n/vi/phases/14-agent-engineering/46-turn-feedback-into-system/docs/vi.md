# 将每次智能体纠正转为系统改进 (Tui đổi mỗi sự sửa đổi của đại lý thành một cải tiến hệ thống)

> Chỉ để trong trò chuyện sửa chữa, chỉ sửa chữa một lần chạy;; nâng cao để kiểm tra, biên giới, ví dụ hoặc sửa chữa của công cụ, sẽ cải thiện sau mỗi lần chạy;;

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 37 至 41 课
**Time:** 约 65 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Việc sửa chữa cơ thể thông minh sẽ được chuyển thành biện pháp kiểm soát lâu dài.
- Để kiểm soát mọi thứ để có thể ngăn chặn tái phát ở giai đoạn đầu tiên.
- Sử dụng dấu vân tay cố định để lặp lại kinh nghiệm để lặp lại.
- 停止使用已停止防范实际风险的控制措施──

## 纠正就是证据 (Tình sửa là bằng chứng)

Nói với các tài liệu thông minh đừng chỉnh sửa, bạn thấy phạm vi biên giới không thể thực hiện. Nói với các tài liệu thông minh khi bạn thấy thiếu ví dụ hoặc thử nghiệm.

Hãy nhìn đúng như quan sát về hệ thống làm việc, chứ không phải là lời khuyên từ văn bản thất bại.

## 提升到最早有效层 (Tăng lên lớp hiệu quả sớm nhất)

按以下顺序处理:

| 反复失败 | 持久化归宿 |
|---|---|
| 错误结果或回归 | 测试或评估 |
| 范围外或不安全操作 | 范围或权限政策 |
| 反复发生的环境准备或命令错误 | 自动化或工具 |
| 反复发生的输出格式错误 | 规范示例加验证器 |
| 含糊的本地惯例 | 带场景检查的指令 |
| 产品分歧 | 人工决策记录 |

越早的控制成本越低――阻止无效状态类型,比事后发现它的审查评论更强――聚焦测试,比一段要求智能体记住的说明更强――

```mermaid
flowchart LR
  O[观察到的纠正] --> C[寻找根因]
  C --> T{最早责任层}
  T --> E[示例或类型]
  T --> V[测试或评估]
  T --> S[范围或政策]
  T --> A[自动化]
  T --> H[人工决定]
  E --> N[下次运行从更强基础开始]
  V --> N
  S --> N
  A --> N
  H --> N
```

## 棘轮记录 (The Ratchet Record)

记录:

- 症状;
- 根因;
- 后果;
- Số lần phát hành;
-             
- 控制的验证方式;
-  trách nhiệm;
- 复查或退役日期──

Không cần phải cố định từng sự ưu tiên tạm thời. Chỉ có khi tần suất tái phát hoặc hậu quả của vấn đề có thể gây ra sự phức tạp thêm trong hệ thống trong thời gian dài, thì sẽ có thể sửa chữa sự cố định này như một biện pháp kiểm soát.

## 区分原因与症状 (Bản lý nguyên nhân và triệu chứng)

智能体编辑了 README是症状──可能原因包括:

- 任务允许修改仓库根目录;
- 文档被隐含视为安全;
- 计划把实现和文档捆绑;
- 两个工作者所有权重叠──

Mỗi nguyên nhân đối phó với các kiểm soát khác nhau. Chỉ là quy tắc lặp lại các triệu chứng, sẽ thất bại trong trường hợp khác nhau trong trường hợp tiếp theo.

## 控制也会退化(Controls cũng bị phân hủy)

Các biện pháp kiểm soát cũ có thể xung đột với nhau, chiếm quá nhiều trên văn bản sau, hoặc tiếp tục sử dụng hệ thống trước đây không còn có tiền đề.

- Thay đổi cấu trúc tầng dưới;
- Hơn mạnh có thể thực hiện kiểm soát đã thay thế nó;
- Trong một nghĩa quan sát cửa sổ trong không tái phát;
-  lực cản gây ra kiểm soát vượt quá sức mạnh của phòng thủ.

目标 không phải là tài liệu chỉ thị dài nhất, mà là hệ thống ít nhất có khả năng phán đoán.

## 动手实现(Construit It)

实验对纠正分类,将其升级为控制,使用指纹识别重复项,并写入 `outputs/feedback-ratchet.json`

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加两条措辞不同但原因相同的纠正──改进规范化,直到它们合并为一个控制,同时不合并无关失败──

## 练习(Các bài tập)

1. Từ gần đây, chương trình đã được sửa chữa 5 lần, phân loại trách nhiệm thực sự của nó.
2. 用可执行测试替换一条文字规则──
3. Thêm sức nặng hậu quả, để vấn đề nghiêm trọng lần đầu tiên xuất hiện có thể ngay lập tức nâng cao để kiểm soát.
4. Để thử nghiệm xuất khẩu thêm người chịu trách nhiệm và退役日期
5. 审查 một lệnh có thể thông minh hiện có, chỉ chứng minh có kiểm soát mạnh hơn sau khi xóa nó.

## 延伸阅读(Vì tiếp tục đọc)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), thảo luận sẽ chuyển thành vấn đề và các phép đo có thể vận hành.
- [Shinn 等：Reflexion](https://arxiv.org/abs/2303.11366), discuss不改变模型权重,利用反轨迹改善后续决策──
- [Madaan 等：自我改进（Self-Refine）](https://arxiv.org/abs/2303.17651), thảo luận trong vòng lặp nhiệm vụ trong các thế hệ phản  với sửa đổi.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/feedback-ratchet.json` Đó là một phần của sự trợ giúp của một cơ thể thông minh.
