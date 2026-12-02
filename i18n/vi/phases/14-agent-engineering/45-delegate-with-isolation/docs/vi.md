# 通过隔离与合并契约委派智能体工作(Delegate Agent Làm việc với Hợp đồng cách ly và hợp đồng hợp nhất)

> Chỉ có việc làm độc lập với nhau, và làm việc thông minh để tiết kiệm thời gian thực tế. Nếu không, chúng chỉ biến một nhiệm vụ rõ ràng thành vấn đề phối hợp nhanh hơn thất bại.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 39、44 课
**Time:** 约 70 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 根据真实独立性判断委派是否合理──
- Đối với mỗi nhân viên phân bổ quyền sở hữu và chứng minh rõ ràng tài liệu độc quyền.
- 根据依据计算执行波次――
- 设计合并契约,安全组合智能体工作──

## 并行性检验 (Đánh giá song song song)

Đừng vì có thể sử dụng năng lực hơn nữa.

- 两项调查 có thể trả lời độc lập cho các câu hỏi không rõ;
-  thực hiện hai điều kiện có văn kiện và hiệp ước không tương quan;
- 审查者可检查已完成产品而不修改它;
- 缓慢的外部检查可与本地工作同时运行──

Nếu một cơ thể thông minh cần cùng một tài liệu, cùng một quyết định hoặc cùng một môi trường có thể thay đổi, hãy giữ liên tục.

## 工作单元就是契约 (Một đơn vị làm việc là một hợp đồng)

Mỗi đơn vị ủy ban cần:

| 字段 | 含义 |
|---|---|
| 目标（Goal） | 一个可观察结果 |
| 负责人（Owner） | 一个承担责任的工作者 |
| 路径（Paths） | 独占写入所有权 |
| 依赖（Dependencies） | 开始前必须完成的单元 |
| 证明（Proof） | 返回给集成者的确切证据 |
| 交接（Handoff） | 变更文件、所作决定、剩余风险 |

 xử lý hậu端不是工作单元──在 `app/accounts.py`Trong thực hiện kiểm tra lặp lại, không sử dụng tập trung tài khoản kiểm tra chứng minh nó chỉ là:.

## 隔离的三个层次(Tình cách có ba lớp)

1. **文件系统隔离（Filesystem Isolation）：**独立工作树或沙箱防止意外共享编辑──
2. **所有权隔离（Ownership Isolation）：**契约 ngăn chặn hai người lao động có ý định biên tập cùng một cách.
3. **状态隔离（State Isolation）：**独立日志与输出 ngăn chặn một nhân viên phủ nhận bằng chứng của người khác.

文件系统隔离不能解决所有权──两个干净工作树仍可能产生冲突设计──合并契约必须在工作开始前解决共享接口问题──

```mermaid
flowchart TD
  P[已批准计划] --> A[API 工作单元]
  P --> D[文档工作单元]
  A --> H1[证明与交接]
  D --> H2[证明与交接]
  H1 --> R[只读集成审查]
  H2 --> R
  R --> G[完整验证关卡]
```

## 集成者不重做工作 (Đội ngũ tích hợp không xây dựng lại công việc)

集成者应:

1. xác nhận mỗi giao tiếp phù hợp với phạm vi phân phối;
2. 阅读证明输出,而不仅仅工作者摘要;
3. 按依序组合变更;
4. 运行完整的跨单元关卡;
5.                                                                                                                                                                                                                                                               
6. Đưa hồ sơ xung đột cho quyết định mới, thay vì edit lặng lẽ.

Nếu tập hợp cần viết lại phần lớn kết quả của người lao động, phân chia ban đầu là sai lầm.

## 人工与智能体角色 (Phát diễn nhân và đại lý)

委派 sẽ không loại bỏ phán đoán nhân tạo. Sự lựa chọn thay đổi hành vi công khai, rủi ro, quyền hạn hoặc chi phí không thể đảo ngược vẫn thuộc về nhân tạo.

Đây là sự tự chủ chuẩn bị: chứng chỉ và quay lại đảm bảo đầy đủ thời gian cho tự do, hậu quả quan trọng thời gian thiết lập kiểm tra điểm.

## 动手实现(Construit It)

实验检查路径重叠、验证依赖、计算安全执行波次,并写入 `outputs/delegation-plan.json`

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

将文档单元改为拥有 `app/`◊ kế hoạch nên bị chặn, vì các đường dẫn này và API  đơn vị chồng lên.

## 练习(Các bài tập)

1. Sẽ thực sự biến đổi và chia thành hai đơn vị làm việc độc lập và một tập hợp.
2. Tìm ra một đơn giản như là một đường chia tách độc lập, cho thấy quyết định chia sẻ của nó.
3. 添加一个只读研究工作者,输出事实表
4. 添加合并关卡, sẽ cuối cùng thay đổi tập hợp tài liệu với tất cả các đơn vị hợp đồng đối với.
5. Để phụ thuộc vào thất bại người lao động định nghĩa取消规则.

## 延伸阅读(Vì tiếp tục đọc)

- [Reid Smith：契约网协议（The Contract Net Protocol）](https://doi.org/10.1109/TC.1980.1675516), mô tả về các công việc phân phối và kết quả phân phối phân phối.
- [Eric Horvitz：混合主动用户界面原则（Principles of Mixed-Initiative User Interfaces）](https://dl.acm.org/doi/10.1145/302979.303030), thảo luận về tự động hóa, làm gì nên hành động, làm gì nên trao quyền kiểm soát lại cho người lao động.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/delegation-plan.json`Nó ghi lại sự phân chia và an toàn, mỗi con đường được chịu trách nhiệm bởi ai, và sự tích hợp phải nhận được bằng chứng gì.
