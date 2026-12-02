# 选择能够改变决定的最小切片(Cọn chọn mảnh nhỏ nhất có thể thay đổi quyết định)

> Sự thu hẹp chỉ có giá trị khi có thể chứng minh những điều quan trọng. Một sự thực hiện rất nhỏ nếu không thể thay đổi quyết định bước tiếp theo, chỉ là một sự thực hiện không hoàn chỉnh.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 49 课
**Time:** 约 65 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 根据切片证明的假设定义它──
- Bình衡 hiệu quả giá trị, không chắc chắn giảm, đầu tư và hậu quả.
- Ưu tiên nhận bằng chứng có thể chống lại, tránh đầu tư quá sớm vào sản xuất.
- 拒绝遗漏工作流风险部分的片段──

## 垂直 nghĩa là端到端证据(Vertical Means Evidence End to End)

Các đoạn có thể được sử dụng để quan sát kết quả của các quy trình thực tế tối thiểu cần thiết. Nó có thể hạn chế phạm vi người dùng, lượng dữ liệu, thời gian và khả năng, nhưng không thể để thu hẹp phạm vi, loại bỏ sự không chắc chắn của việc kiểm tra.

Ví dụ:

- Đối với 10 vụ tai nạn thực sự chỉ được xem lại, test service identi identification et opérateur confiance.
- Sử dụng dữ liệu tổng hợp, các thiết bị có thể kiểm tra hiểu biết, nhưng không thể kiểm tra khả năng dữ liệu.
- 生产自动修复器 Một lần kiểm tra toàn bộ nội dung, hậu quả là không thể chấp nhận được.

## 先定义必需证明 (định nghĩa chứng minh cần thiết trước tiên)

Để chuyển đổi các giả định chưa được giải quyết cao nhất thành tập hợp chứng minh cần thiết.

Sau đó so sánh các mảnh được phê chuẩn:

| 维度 | 方向 |
|---|---|
| 成效价值（Outcome Value） | 越多越好 |
| 降低的不确定性（Uncertainty Reduced） | 越多越好 |
| 投入（Effort） | 越少越好 |
| 后果（Consequence） | 越小越好 |
| 可逆性（Reversibility） | 越高越好 |

实验评分刻意保持简单――资格关卡比算术更重要――

```mermaid
flowchart TD
  R[必需证明] --> C1[候选切片 1]
  R --> C2[候选切片 2]
  R --> C3[候选切片 3]
  C1 --> G{覆盖全部证明?}
  C2 --> G
  C3 --> G
  G -->|否| X[拒绝]
  G -->|是| S[比较每个候选切片：单位投入与风险获得的证据]
  S --> B[构建一个切片]
```

## 常见的伪最小方案(Công dụng Phản tối thiểu)

- **仅 UI 的最小方案：**移除数据与运营不确定性──
- **仅基础设施的最小方案：**证明技术可能性, nhưng không có giá trị người dùng.
- **仅正常路径的最小方案：**遗漏 tạo ra phần lớn các rủi ro khác thường.
- **演示型最小方案：**产出有说服力的产品, nhưng không có phép đo lặp lại.
- **平台型最小方案：** Không có một hệ thống công việc chứng minh tính hợp lý, hãy xây dựng cơ chế có thể sử dụng lại.

## 添加停止规则(T thêm một quy tắc dừng lại)

实现前写明切片失败时怎么办:

-  bỏ hiệu ứng này;
-  thay đổi mục tiêu người dùng hoặc tình huống;
- 测试不同机制;
- 收集更好证据;
-  Khá hạn hạn chế hơn nữa

Nếu mọi kết quả đều hướng tới tiếp tục xây dựng, thì việc cắt không phải là thử nghiệm.

## 动手实现(Construit It)

实验根据必需证明 选选选选选,对合格切片评分,并写入 `outputs/slice-decision.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Thêm một cái rẻ hơn, nhưng chỉ chứng minh một cái giả định cần thiết của ứng cử viên.

## 练习(Các bài tập)

1. Đối với cùng hiệu quả thiết kế ba loại cắt khác nhau sau đó.
2. 评分前说明 cần chứng minh tập hợp
3. 移除一项能力, đồng thời giữ lại chứng cứ quyết định.
4. Để thất bại, cố gắng thêm quy tắc dừng lại.
5. Tìm ra một bộ phận nền tảng có thể sử dụng được để xây dựng lại sau khi hoàn thành.

## 延伸阅读(Vì tiếp tục đọc)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), thảo luận để mỗi chu kỳ phát triển phù hợp nó phải giải quyết các rủi ro.
- [Lenarduzzi 与 Taibi：MVP 释义，最小可行产品定义的系统映射研究（MVP Explained: A Systematic Mapping Study on the Definitions of Minimal Viable Product）](https://arxiv.org/abs/1609.07592), thảo luận về những khác biệt trong thực tế của các sản phẩm phần mềm.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/slice-decision.json`Nó ghi lại tại sao đoạn này là một phần nhỏ nhất có thể thay đổi quyết định.
