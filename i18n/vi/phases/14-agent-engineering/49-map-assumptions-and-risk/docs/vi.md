# 绘制假设地图,先解决风险最高的一项(Khả định bản đồ và giải quyết rủi ro nhất trước)

> 路线图把不确定性藏在功能里. giả định bản đồ tiết lộ: những điều kiện nào phải được thiết lập, những chức năng này chỉ đáng để tồn tại.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 48 课
**Time:** 约 65 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sẽ được chuyển đổi thành một giả định rõ ràng.
- 分别 đánh giá tác động, không chắc chắn và không thể đảo ngược.
- 根据风险而非热情选择下一项实验──
- Sử dụng chứng cứ với quyết định thay thế đã thử giả thuyết:.

## Mỗi xây dựng đều chứa cược

事故工具可能依赖以下条件全部成立:

- 告警上下文有足够信息识别服务;
- 工程师信任并非自导的建议;
- 期望响应时间在运维上有意义;
- 无需不安全权限即可访问所需数据;
- 工作流发生频率足以证明维护投入合理──

Những điều này không phải là thực hiện nhiệm vụ, mà xây dựng các điều kiện có giá trị, khả dụng, khả thi và an toàn.

## 假设类别(Thông thức giả định)

| 类别 | 问题 |
|---|---|
| 价值（Value） | 成效是否足够重要？ |
| 可用性（Usability） | 用户能否理解并据此行动？ |
| 技术可行性（Feasibility） | 系统能否在现有数据与约束下产出它？ |
| 运营可持续性（Viability） | 组织能否承担成本、责任与运营？ |
| 安全性（Safety） | 失败时能否避免不可接受的后果？ |

Hãy viết giả thuyết thành có thể chứng minh giả thuyết 陈述──功能有用无法测试──十名值班工程师中有八名,只读结果能更快识别正确服务则可以──

## 风险不是单个数字 (Risk không phải là một con số)

实验使用三个 1 至 5 分维度:

- **影响（Impact）：**假设为假时的损害──
- **不确定性（Uncertainty）：**Cảm giác yếu kém của chứng cứ trước đây:
- **不可逆性（Irreversibility）：**已投入实施, mới phát hiện ra chi phí cần phải trả cho tình huống mới.

Các mô hình sẽ ảnh hưởng đến sự không chắc chắn, tăng lên tính không thể đảo ngược.

```mermaid
flowchart LR
  A[假设] --> S[风险评分]
  S --> H[最高未解风险]
  H --> X[最便宜的决定性实验]
  X --> E{证据}
  E -->|支持| B[有边界的构建]
  E -->|否定| R[重新界定或停止]
```

## 设计实验,而非确认仪式 (Phân tích một thí nghiệm, không phải một nghi lễ xác nhận)

Có thiết bị thử nghiệm hữu ích:

- Có thể vì chủ đề giả;
- Nhân dân hoặc thực tế;
- Kết quả quan sát;
- 看到结果前决定的值;
- Để quyết định bước tiếp theo được thiết lập để vượt qua thất bại và chứng minh mờ nhạt.

避免 chỉ thể hiện nhóm có thể đưa ra những ý tưởng làm ra các bài kiểm tra.

## 可逆性改变顺序(Tình trạng thay đổi đảo ngược)

Kết quả của việc lựa chọn quan trọng và không thể đảo ngược cần được chứng minh sớm hơn. Chỉ cần đọc và phát hành trước khi sản xuất tích hợp, điều chỉnh tạm thời trước khi chuyển dữ liệu, đề xuất phê duyệt nhân tạo trước khi tự động hành động.

Làm thế nào để sắp xếp xây dựng công việc, nên phụ thuộc vào sự không chắc chắn của việc đang chờ giải quyết.

## 动手实现(Construit It)

实验对假设排序,区分已测试与未解决主张,选择最高未解风险,并写入 `outputs/assumption-map.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

改变最高风险假设的证据,观察下一项实验如何变化──

## 练习(Các bài tập)

1. Để xây dựng chức năng viết năm giả thuyết:
2. 添加功能清单遗漏 Một giả định an toàn:
3. 定义 một sẽ dẫn đến ngừng xây dựng  giá trị.
4. Sử dụng thử nghiệm quyết định rẻ hơn để thay thế cho một thí nghiệm lớn.
5. So sánh xếp hạng rủi ro với các ưu tiên đường, giải thích không phù hợp.

## 延伸阅读(Vì tiếp tục đọc)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), thảo luận trước khi tham gia sâu hơn giải quyết vòng lặp phát triển không chắc chắn.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), thảo luận về mục tiêu, đồng thời tiết lộ những trở ngại và ràng buộc.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/assumption-map.json` 下一课 Sử dụng nó chọn để tạo ra các mảnh nhỏ nhất của chứng cứ quyết định.
