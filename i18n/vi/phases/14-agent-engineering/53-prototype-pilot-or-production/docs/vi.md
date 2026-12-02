# 有意选择原型、试点或生产(Cái chọn nguyên mẫu, thí điểm, hoặc sản xuất cố ý)

> Những giai đoạn này được sử dụng để nhận thức trong các điều kiện khác nhau, sự khác biệt không phải là sản phẩm được làm nét hơn rất chi tiết.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 至 52 课
**Time:** 约 70 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 根据未知项目的,受众的数据,后果与现象的选择构建阶段──
- 定义 các giai đoạn kiểm soát và thoát tiêu chuẩn.
- 防止原型变成生产系统──
- Trong khi chứng cứ và vận hành đủ để hỗ trợ,

## 三个不同问题 (Ba câu hỏi khác nhau)

| 阶段 | 主要问题 |
|---|---|
| 原型（Prototype） | 该机制是否有可能产生所需证据？ |
| 试点（Pilot） | 在有边界的真实受众和真实条件下，能否安全工作？ |
| 生产（Production） | 能否以承诺的可靠性与风险水平持续承担责任？ |

Mặc dù hoàn thiện kỹ thuật, vẫn có thể bị loại bỏ bất cứ lúc nào.

## 原型(Mô hình)

Không biết không cần người dùng thực hoặc dữ liệu thực khi có thể trả lời, sử dụng nguyên mẫu.

- Có thể bị bỏ rơi;
- 隔离;
- 行为范围狭;
- Học vấn rõ ràng;
- Không làm gì để bảo đảm vận hành giả mạo.

机制 chưa chứng minh giá trị bước vào giai đoạn sau, không cần tối ưu hóa cấu trúc.

## 试点(Pilot)

Những điều chưa biết cần hành vi thực tế, gần với dữ liệu thực tế hoặc dòng công việc thực tế, nhưng hậu quả hoặc sẵn sàng cũng không phù hợp khi phát hành rộng rãi, sử dụng thử điểm.

试点需要:

- 明确受众;
- Nhân công chịu trách nhiệm;
- Có giới hạn thời gian và quyền hạn;
- 审计与回滚;
- 成效和护值;
- 扩大、修订或停止的退出标准──

## 生产(Sản xuất)

生产不止部署, còn cần:

- 服务等级目标 (Tầm quan trọng về dịch vụ);
- 值班与事故责任 thuộc về;
- Kiểm tra an ninh và quyền riêng tư;
- Thành phần và kiểm soát dung lượng;
- Chuyển lại;
- 持续监控;
- 退役路径。

```mermaid
flowchart LR
  U[未知项] --> R{需要真实用户或数据?}
  R -->|否| P[原型]
  R -->|是| C{后果有界且运营就绪?}
  C -->|否| L[试点]
  C -->|是| D[生产]
```

## 阶段漂移(Stage Drift)

Các mã nguyên mẫu có được người dùng, dữ liệu hoặc quyền, nhưng không đồng thời có được trách nhiệm thuộc về, sẽ trở nên nguy hiểm.

阶段应能从系统本身观察到──

## 动手实现(Construit It)

实验根据决策上下文选择阶段, quay lại kiểm soát cần thiết,并写入 `outputs/stage-decisions.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Để biến thí dụ thử nghiệm thành kết quả thấp hơn và hoạt động sẵn sàng.

## 练习(Các bài tập)

1. 按学习阶段而非部署状态给三个当前项目分类──
2. 写出包含停止决定的试点退出标准──
3. 添加技术控制, ngăn chặn các loại tiếp xúc đầu tiên sản xuất dữ liệu.
4. Tìm ra trách nhiệm vận hành đầu tiên để xây dựng thành sản xuất.
5. Vì có một thử nghiệm thiết kế vòng quay bằng chứng.

## 延伸阅读(Vì tiếp tục đọc)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), thảo luận để phù hợp với mức độ đầu tư của mỗi thế hệ đã được giải quyết风险.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), thảo luận về các điều kiện tổ chức và kỹ thuật cần thiết để tiếp tục thực hiện các thí nghiệm.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/stage-decisions.json`Nó ghi lại những gì mỗi giai đoạn là hợp lý, cũng như những điều kiểm soát trước khi bước vào giai đoạn tiếp theo.
