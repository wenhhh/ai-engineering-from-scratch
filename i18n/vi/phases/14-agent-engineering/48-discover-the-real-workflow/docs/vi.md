# 发现人们实际执行的工作流 (Xem hiểu những người thực sự thực hiện công việc)

> 需求 không được thu thập trong các cuộc họp.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47 课
**Time:** 约 70 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- sẽ có những hoạt động có tính tự động trong quá trình xây dựng hiện tại.
- 区分直接观察与转述或推断的行为──
- 定位阻力、交接、权限与隐藏状态──
- 保持不确定主张可见, không biến chúng trực tiếp thành nhu cầu.

## Từ 当前系统开始(Bắt đầu với Hệ thống hiện tại)

Đừng hỏi trước những người muốn làm gì.

Mỗi bước ghi lại:

| 字段 | 示例 |
|---|---|
| 行动者（Actor） | 值班工程师 |
| 触发（Trigger） | 生产告警到达 |
| 动作（Action） | 打开告警，然后搜索仪表盘 |
| 输入（Input） | 告警载荷与部署记录 |
| 输出（Output） | 候选服务与负责人 |
| 阻力（Friction） | 在三个工具间切换上下文 |
| 权限（Authority） | 事故指挥者批准写入 |
| 证据（Evidence） | 屏幕录制、事故日志、操作手册 |

工作流不止屏见. Nó bao gồm chờ đợi, sao chép dán, tiếp tục phê duyệt, sửa lỗi, cũng như những bước mà người ta không còn chú ý nữa.

## 证据有强弱 (Cách chứng có sức mạnh)

Sử dụng đơn giản của chứng chỉ:

1. **直接行为（Direct Behavior）：**观察, theo dõi, ghi lại hoặc hệ thống sự kiện.
2. **产物（Artifact）：**工单,操作手册,日志,表单或完成的输出.
3. **转述行为（Reported Behavior）：**某人描述自己怎么做──
4. **推断（Inference）：**团队推测 概率 đã xảy ra gì...

Có thể hữu ích. Chỉ có hai loại chứng minh trực tiếp hành vi hiện tại.

```mermaid
flowchart TD
  T[触发] --> A1[行动者动作]
  A1 --> H[交接]
  H --> A2[下一位行动者动作]
  A2 --> O[成效]
  E1[直接证据] -.支持.-> A1
  E2[产物] -.支持.-> H
  E3[转述行为] -.支持.-> A2
```

## 寻找四类信息(Mục tìm bốn điều)

- **阻力（Friction）：**重复劳动、延迟、重复录入或恢复──
- **隐藏状态（Hidden State）：**Giữ ký ức 聊天 hoặc thực tế trong ghi chép cá nhân.
- **权限（Authority）：**được phép thực hiện những thay đổi lớn về người hoặc hệ thống.
- **异常（Exceptions）：**Chuyển động công việc bình thường không còn bình thường nữa.

Các chức năng AI thường gặp thất bại khi giao tiếp với các bất thường, vì trong thiết kế chỉ xem xét các đường lối bình thường.

## Đừng dùng trung bình抹去分歧 (Đừng đánh giá trung bình sự bất đồng)

两名用户可能因合理原因执行不同工作流. 在理解差异代表什么之前,保留各变体:

- Không giống nhau;
- Không khác với cấp độ rủi ro;
- 旧流程与现行流程;
-  khác biệt về năng lực chuyên môn;
- Sự phân biệt chính sách thực sự.

平均后的工作流可能不符合任何人.

## 动手实现(Construit It)

实验在每工作流步骤存储证据,验证顺序与信任度,计算直接证据比例,并写入 `outputs/workflow-evidence.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加部署记录缺失的异常路径──保持主序不变,记录分支从何处开始──

## 练习(Các bài tập)

1. Không phỏng vấn bất cứ ai, chỉ theo日志还原一个工作流――
2. 访谈用户,并标记 vẫn thiếu bằng chứng trực tiếp về mỗi đề xuất.
3. Thêm một giới hạn quyền hạn với một bước phục hồi thất bại.
4. Đối với hai dòng chảy làm việc khác nhau, không hợp tác với chúng.
5. Tìm ra một chức năng đề xuất: nó đã di chuyển các bước có thể nhìn thấy, nhưng không thay đổi các công việc ẩn.

## 延伸阅读(Vì tiếp tục đọc)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), đặc biệt quan tâm đến nhu cầu được xem như giải thích, xây dựng và chứng minh, chứ không phải là thu thập đơn giản.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), thảo luận về những khó khăn trong việc duy trì nhu cầu và mối quan hệ nguồn gốc của nó.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/workflow-evidence.json`❖ Bài tiếp theo sẽ được quan sát được sự cản trở và không chắc chắn chuyển thành hình ảnh giả định.
