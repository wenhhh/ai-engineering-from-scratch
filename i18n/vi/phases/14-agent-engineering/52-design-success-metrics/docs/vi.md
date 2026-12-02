# Trong kết quả xuất hiện trước thiết kế thành công chỉ số (Designing Success Metrics Before the Result Exists)

> 测量应回答决策问题,而不是装饰仪表盘――从目标发发,推导问题,再选择能回答问题的最小指标集合――

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47、51 课
**Time:** 约 70 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ mục tiêu thành công, thắc mắc và chỉ số:
- 观察结果前定义值、窗口、来源与方向──
- Để kết quả chỉ số và bảo vệ                                                                                                                                                                                                                                                           
- 让评估证据匹配建设必须支持的决定──

## 目标、问题、度量(Mục tiêu, Câu hỏi, Métric)

Từ một mục tiêu bắt đầu:

> 缩短 thời gian của dịch vụ bị ảnh hưởng, đồng thời không tăng không an toàn.

推导问题:

- 多快能识别正确服务?
- 识别出服务有多大比例正确?
- 诊断是否保持只读?
- 工作流 có làm tăng trách nhiệm về việc bỏ qua cảnh sát hay người điều hành không?

Sau đó chọn để chuyển các vấn đề này thành chỉ số đo lường có thể vận hành.

```mermaid
flowchart LR
  G[目标] --> Q1[成效问题]
  G --> Q2[风险问题]
  Q1 --> M1[成效指标]
  Q2 --> M2[护栏指标]
  M1 --> D[决策规则]
  M2 --> D
```

## Chỉ số cần một hợp đồng)

Mỗi chỉ số cần:

| 字段 | 示例 |
|---|---|
| 名称（Name） | `median_identification_seconds` |
| 方向（Direction） | 至多 |
| 阈值（Threshold） | 120 |
| 窗口（Window） | 十次事故回放 |
| 来源（Source） | 回放事件日志 |
| 人群（Population） | 试点中的值班工程师 |
| 类型（Kind） | 成效或护栏 |

Không có nguồn gốc và cửa sổ, số không thể tái hiện; không có giá trị, số không thể thúc đẩy quyết định.

## 成效、护与反向指标( Kết quả, Guardrail, và Counter-Metric)

- **成效指标（Outcome Metric）：**期望 tình trạng có cải thiện không?
- **护栏（Guardrail）：**固定约束是否仍存在?
- **反向指标（Counter-metric）：**Việc cải thiện địa phương có chuyển chi phí hoặc thiệt hại sang nơi khác không?

Đối với dòng công việc tai nạn, chỉ có tốc độ không đủ; chính xác; sản xuất; ghi chép; số lượng công việc của người vận hành và báo cáo bị mất, đồng thời phòng ngừa kết quả nhanh chóng nhưng không an toàn.

## 离线与在线证据(Dữ liệu ngoại tuyến và trực tuyến)

离线回放 giúp cho khả năng lặp lại và phủ sóng biên giới. Có thử nghiệm biên giới giúp quan sát hành vi thực tế, tin tưởng và ảnh hưởng của dòng chảy công việc.

Sử dụng khả năng trả lời các câu hỏi của quyết định hiện tại  nhận bằng chứng chi phí thấp nhất  không chỉ vì việc thực hiện đã được hoàn thành, hãy để người dùng thực sự chịu trách nhiệm thử nghiệm 

## 先决定,再测量 (Tự quyết trước khi đo lường)

Trong khi nhìn thấy kết quả trước, viết kết quả rõ ràng thông qua ≠ thất bại hoặc không rõ ràng làm thế nào để xử lý riêng mình. Nếu không, nhóm có thể để giữ được đã thực hiện và điều chỉnh  giá trị.

Ví dụ:

- 通过: dịch vụ nhận dạng chính xác tỷ lệ ít nhất 0,9, thời gian trung bình lên đến 120 giây;
- 失败: xảy ra bất kỳ sản xuất nào, hoặc tỷ lệ chính xác thấp hơn 0,75;
- 模糊: cải thiện nhỏ và lớn hơn, cần nhiều hơn

## 动手实现(Construit It)

实验证测量计划, đánh giá bao gồm giá trị biên giới, ghi lại giá trị thiếu hụt,并写入 `outputs/measurement-report.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

                                                                                                                                                                                                                                                              

## 练习(Các bài tập)

1. Từ một mục tiêu đạt được, đưa ra ba vấn đề:
2. Thêm một chỉ số ngược chiều có thể phát hiện chi phí chuyển sang một vai trò khác.
3. Đối với mỗi chỉ số được định nghĩa là nguồn, nhóm người và cửa sổ.
4. 生成数值前写好通过、失败与模糊决定──
5. Tìm ra một chỉ số dễ dàng để thu thập nhưng không thể thay đổi quyết định, di chuyển nó.

## 延伸阅读(Vì tiếp tục đọc)

- [Basili：软件建模与测量，目标／问题／度量范式（Software Modeling and Measurement: The Goal/Question/Metric Paradigm）](https://drum.lib.umd.edu/items/8119803a-362b-42ec-b6ce-2311713e7236), thảo luận từ mục tiêu rõ ràng để đưa ra các phép đo có thể vận hành.
- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), thảo luận sẽ sử dụng phương pháp này như một phản và cải tiến hệ thống.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/measurement-report.json` Nó xác định nguyên nhân, thử nghiệm hoặc giai đoạn sản xuất.
