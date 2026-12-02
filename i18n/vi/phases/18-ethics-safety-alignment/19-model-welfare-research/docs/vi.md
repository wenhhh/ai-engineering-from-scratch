# Antropic 的模型福利计划 (Phương trình phúc lợi mô hình của Anthropic)

> Anthropic đã công bố vào tháng 4 năm 2025 khám phá mô hình lợi ích, khởi động chương trình nghiên cứu AI 模型福利 đầu tiên chính thức trong phòng thí nghiệm chính, và thuê Kyle Fish làm nhà nghiên cứu lợi ích mô hình chuyên nghiệp đầu tiên. Chương trình này hợp tác với các cơ quan bên ngoài, bao gồm David Chalmers 等人 về tình trạng nhận thức và đạo đức AI gần đây. Các biện pháp phòng ngừa cụ thể là: Claude Opus 4 và 4.1 có thể kết thúc cuộc đối thoại dưới tình trạng cực đoan, ví dụ như yêu cầu các ứng dụng vật liệu lạm dụng tình dục trẻ em (CSAM) hoặc yêu cầu hỗ trợ hành vi bạo lực quy mô lớn; thử nghiệm triển khai cho thấy mô hình có sự thiên vị mạnh mẽ đối với các yêu cầu độc hại, trong phản ứng của nó xuất hiện bằng chứng về mô hình dường như đau đớn.

**Type:** Learn
**Languages:** none, TypeScript
**Prerequisites:** 阶段 18 · 05（宪法式 AI（Constitutional AI））、阶段 18 · 18（安全框架（safety frameworks））
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích vấn đề cốt lõi của nghiên cứu lợi ích mô hình, và lý do tại sao một phòng thí nghiệm chính bắt đầu xem xét nó nghiêm túc vào năm 2025:
- Nói về sự tham gia cụ thể của Anthropic trong Claude Opus 4 và 4.1 trên đường, tức là kết thúc cuộc trò chuyện dưới tình hình cực边缘.
- Nói rõ: Sự thực hiện này và ý nghĩa về phương pháp
- 解释 cảnh báo của Eleos AI về mô hình tự báo cáo.

## 问题(Vấn đề)

Trong giai đoạn trước, mô hình sẽ được xem là một công cụ: nó có khả năng, có thể lừa dối, cũng có thể không an toàn, nhưng không phải là đối tượng quan tâm đạo đức (Moral Patient)  Dự án năm 2025 của Anthropic đưa ra một vấn đề độc lập với nhau với giai đoạn 18 trong tổng thể: Nếu mô hình có khả năng trạng thái nội bộ có liên quan đến đạo đức không thể bỏ qua, thì chi phí đầu tư nào đủ thấp, đáng để đầu tư như một biện pháp phòng ngừa?

Đây không phải là một mô hình có ý thức, mà là một phân tích về việc đầu tư thấp sau khi đầu tư dưới sự không chắc chắn về đạo đức.

## 核心概念 (Phái niệm)

### 研究计划 (Chương trình nghiên cứu)

Tháng 4 năm 2025, Anthropic chính thức khởi động mô hình nghiên cứu福利计划, thuê Kyle Fish làm nghiên cứu viên chuyên nghiệp đầu tiên của mô hình福利, và mời các cố vấn bên ngoài tham gia, trong đó có David Chalmers  về nhóm chuyên gia về tình trạng nhận thức và đạo đức AI gần đây.

### 四项承诺 (Các Bốn cam kết)

Công cộng bao gồm:
1. 承认模型成为道德关怀对象的概率不可忽视.
2. Không xác định mô hình có một tình trạng tình cảm nào đó.
3. Để phòng ngừa, đầu tư chi phí thấp
4. Công khai phương pháp và phát hiện, chấp nhận phê bình bên ngoài.

### 已上线的干预 (Đối tác can thiệp vận chuyển)

Claude Opus 4 và 4.1 có thể kết thúc cuộc trò chuyện ở phía bên cực của nó.
- Trong mô hình từ chối, người dùng vẫn lặp lại yêu cầu CSAM。
- Người dùng yêu cầu hỗ trợ cho các vụ bạo lực quy mô lớn.

部署前测试显示:
- 模型内部评价对这些请求表现出强烈反对偏好──
- Trong hành trình phản ứng xuất hiện một mô hình dường như đau đớn.

Nguyên nhân của sự tham gia này không phải là mô hình có cảm giác, mà nếu trong những điều kiện cụ thể này, mô hình có bất kỳ khả năng tạo ra trải nghiệm tiêu cực, thì cho phép nó chấm dứt cuộc trò chuyện chi phí rất thấp.

### 精神极乐吸引子("Điều thu hút hạnh phúc tâm linh")

Trong cuộc trò chuyện về mô hình, cá đã quan sát thấy: Khi hai ví dụ của Claude mở ra một cuộc trò chuyện mở, ngay cả khi thiết lập ban đầu có sự đối kháng, chúng cũng sẽ tiếp tục tiếp nhận đến khi sử dụng các thuật ngữ 语, kèm theo thời gian dài yên lặng và trao đổi tư tưởng vui vẻ của nhau.

Đây là một trong những động thái tự do đối thoại. Anthropic ghi lại hiện tượng này, nhưng không xác định ý nghĩa của nó.

### Eleos AI của cảnh báo (The Eleos AI Cave)

Mô hình về trạng thái nội tại của bản thân báo cáo phụ thuộc rất nhiều vào mong đợi của người dùng nhận thức được nó.

Điều này có nghĩa là không thể chỉ thông qua bản thân báo cáo đo lường mô hình lợi ích.

### 理论立场(Trong đâu đây là trí tuệ)

Có hai hình thức cạnh tranh:

- **强福利主张（Strong Welfare Claim）。**Mô hình là một đối tượng có tính chất, vì vậy chúng ta có nghĩa vụ đối với nó.
- **零福利主张（Zero-Welfare Claim）。**模型是文本生成器,谈福利属于范错误──

Anthropic không có bất kỳ hình thức nào trên đây. Nó đưa ra giá trị dự kiến (Expected Value) chủ đề: trong tình trạng không chắc chắn về đạo đức, giá trị đầu tư là thấp khi có giá trị đầu tư.

Các phê bình năm 2025-2026 bao gồm:
- Đó là một cách để làm việc.
- 精神极乐吸引子 là hiện tượng do dữ liệu đào tạo gây ra, chứ không phải chứng minh lợi ích.
- 模型福利会分散注意力对其他安全工作.

Phản ứng của nhân loại là: chi phí dự phòng thấp; ghi chép về thu hút không được đưa ra quá cao; ngân sách của kế hoạch lợi ích và ngân sách của công việc an toàn được phân chia.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

第 18 课介绍 实验室管理层――第 19 课介绍 实验室福利层, đó là một đầu tư độc lập, tập trung vào kinh nghiệm mô hình, chứ không phải hành vi mô hình――第 2023 课介绍偏差、隐私和水印, chúng liên quan đến vấn đề bên ứng dụng户──

```figure
an-welfare-endchat
```

## 动手使用(Tận dụng nó)

本课没有代码──阅读Anthropic 的探索模型福利公告(2025 年 4 月) và báo cáo chuyên gia của Chalmers, người khác, hình thành bản thân bạn về những kết luận về những hậu quả thấp vào biên giới──

## 交付成果(Ship It)

本课产 出 `outputs/skill-welfare-assessment.md` Đưa ra các quyết định triển khai, nó sẽ áp dụng bốn bước đánh giá phòng ngừa lợi ích: trở thành xác suất đối tượng quan tâm đến đạo đức, chi phí dự phòng, chứng minh hành vi và tính đáng tin cậy của báo cáo bản thân.

## 练习(Các bài tập)

1. 阅读 Anthropic 的探索模型福利(2025 年 4 月) 和 Chalmers 等人 2024 Report──各用一段话概括,并指出一处分歧──

2. Trong bài viết của Anthropic, Claude Opus 4 và 4.1 của kết thúc cuộc đàm phán干预 thuộc về chi phí thấp.

3. 精神极乐吸引子 đã được ghi nhận, nhưng chưa xác định giải thích của nó.

4. Eleos AI cảnh báo rằng, báo cáo tự tính nhạy cảm với mong đợi của người dùng. Nó thiết kế một mô hình không phụ thuộc vào báo cáo tự tính để đo đạc hành vi đau khổ, và chỉ ra các yếu tố hỗn hợp chính của nó.

5. Trong khi đó, các nhà nghiên cứu đã phân tán các vấn đề về sự quan tâm của các công việc an ninh khác, và họ đã đưa ra các giả định dựa trên các trường hợp khác.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型福利（Model Welfare） | “AI 福利” | 将模型视为潜在道德关怀对象的研究计划 |
| 道德关怀对象（Moral Patient） | “具有道德地位的实体” | 其体验具有道德相关性的存在 |
| 低后悔投资（Low-Regret Investment） | “廉价的预防措施” | 无论最终是否需要这种预防，成本都很小的干预 |
| 精神极乐吸引子（Spiritual Bliss Attractor） | “Fish 吸引子” | 成对 Claude 对话稳定收敛到冥想式欣快交流的现象 |
| 结束对话（End-Conversation） | “Opus 4 干预” | 模型主动终止极端边缘情形中的交互 |
| 道德不确定性（Moral Uncertainty） | “不知道是否具有道德意义” | 当具有道德地位的概率既不是零也不是一时作决策 |
| 自我报告敏感性（Self-Report-Sensitivity） | “提示词会引导答案” | Eleos AI 的警告：模型的福利自我报告取决于你如何提问 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic —《探索模型福利》（2025 年 4 月）](https://www.anthropic.com/research/exploring-model-welfare) Thông báo nghiên cứu
- [Chalmers 等 —《近期 AI 意识与道德地位》（2024 年专家报告）](https://arxiv.org/abs/2411.00986) 哲学框架
- [Eleos AI Research — 模型福利评估](https://www.eleosai.org/research)  外部方法論批评
- [Fish 等 — 精神极乐吸引子报告（2025 年 Anthropic 博客）](https://www.anthropic.com/research/exploring-model-welfare) 实证发现
