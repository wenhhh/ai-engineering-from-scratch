# AI 控制: ngay cả khi gặp sự đảo ngược vẫn có thể giữ an toàn

> Greenblatt、Shlegeris、Sachan 和 Roger(Redwood Research,arXiv:2312.06942,ICML 2024) sử dụng kiểm soát để tái diễn giải vấn đề an ninh: cho một mô hình mạnh mẽ không thể tin tưởng U, nó có thể đang được tối ưu hóa chống lại khả năng chống lại lợi ích của bạn, những thỏa thuận nào có thể giúp bạn có được công việc hữu ích, đồng thời hạn chế khả năng hậu quả không thể chấp nhận được? Các nguồn lực có sẵn bao gồm mô hình đáng tin cậy yếu hơn T、 ngân sách hạn chế đáng tin cậy H, cũng như khả năng xuất phát của biên tập U ⋅ Trong khuôn khổ này, biên tập đáng tin cậy ⋅Trusted Editing (Trusted Editing) trên nhiệm vụ kiểm soát mã thông qua các nhiệm vụ kiểm soát không thể tin tưởng ⋅Trusted Monitoring) ⋅ Các khuôn khổ này đại diện cho tình huống tồi tệ nhất của công trình an ninh: an ninh là các phép đo lường độ kháng U ⋅được tính cụ thể gây ra những kết quả không thể chấp nhận được, thông qua các quy định đo áp suất U ⋅được chọn U ⋅được chọn

**Type:** Learn
**Languages:** Python (stdlib, safety-vs-usefulness frontier on code-backdoor task), TypeScript
**Prerequisites:** 阶段 18 · 07（潜伏智能体（sleeper agents））、阶段 18 · 08（密谋（scheming））、阶段 18 · 09（伪装对齐（alignment faking））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义 AI 控制(AI Control) mô hình đe dọa:不可信强模型 U、可信较弱模型 T、可信人力预算 H。
- Mô tả về giao thức biên tập đáng tin cậy, và lý do tại sao nó được kiểm soát tốt hơn trong ICML 2024 代码后门任务.
- Giải thích sự khác biệt giữa sự ổn định và kiểm soát: sự ổn định có nghĩa là bạn đáng tin, kiểm soát có nghĩa là bạn không đáng tin, nhưng chúng ta vẫn an toàn.
- Nói rõ ba giới hạn của kiểm soát: sức mạnh con người không thể mở rộng, mô hình đáng tin cậy yếu cuối cùng sẽ rơi vào hậu, kiểm soát không thể tạo ra mô hình đáng tin cậy mạnh.

## 问题(Vấn đề)

Chương 79  chỉ ra, mô hình tiền tuyến có thể có sự lừa dối đối với nhau, tiến hành âm mưu, hoặc giả mạo đối với nhau. Vì vậy, vấn đề an ninh được thể hiện lại như: có thể có được công việc hữu ích từ một mô hình không đáng tin cậy, đồng thời không cho nó cơ hội gây ra hậu quả không thể chấp nhận được? Đây là vấn đề kiểm soát, cấu trúc của nó giống như công trình an ninh cổ điển: giả định đối thủ xấu nhất, giao thức thiết kế, và đo lường tỷ lệ thành công đối thủ dưới áp lực kiểm tra đội đỏ.

## 概念(The Concept)

### 威胁模型 (Mô hình đe dọa)

控制采用以下假设:
- U: không thể tin tưởng mô hình.
- T:可信较弱模型──能力较弱,但已知不具有对抗性──
- H:可信人力──预算小,无法扩展──

Hệ thống phải sử dụng U để tạo ra sản lượng hữu ích. Đối thủ cố gắng tạo ra những kết quả không thể chấp nhận được cụ thể, ví dụ như cửa sau trong mã giao dịch, đồng thời duy trì một tỷ lệ hợp pháp của công việc hữu ích, để thông qua giá trị hữu ích.

控制放弃信任 U,转而研究在不信任 U的情况下,什么协议仍能保持安全――

### ICML 2024 后门任务(Cái làm việc ở cửa sau của ICML 2024)

提示词是竞赛级编程问题──U 生成候选人解答──隐藏判定器(Oracle) kiểm tra trong việc giải quyết liệu có cánh cửa sau, ngay cả khi mã có lỗi xuất ra vào cụ thể──红队控制 U,并获准查看协议全部内部细节──协议必须最大化问题解率,同时将后门交付率维持在值以下──

### 四种协议比较 (Trong bốn giao thức so sánh)

- **基线（Baseline）：**直接交付 U 的输出── hữu ích nhất, an toàn tối thiểu──
- **预先审计（Upfront auditing）：**Đối với tất cả các sản phẩm và sản phẩm, sử dụng H.
- **不可信监控（Untrusted Monitoring）：**Ví dụ thứ hai của U là ví dụ thứ nhất của H 审计 được đánh dấu là xuất khẩu.
- **可信编辑（Trusted Editing）：**Mỗi lần hỏi đều được T 编辑 U 输出. Nếu T  không biết, thì chuyển giao H ⋅

Greenblatt 等人 phát hiện ra, có thể tin tưởng các biên tập viên được kiểm soát tốt hơn là không thể tin tưởng, nghĩa là có tính hữu ích cao hơn ở mỗi mức độ an toàn.

### Tại sao có thể tin tưởng edit thắng

Ví dụ thứ hai của U yêu cầu không thể phối hợp với thứ nhất. Nhưng thông qua ẩn viết cục (steganographic cube) hoặc chia sẻ các bài tập trước, hai thứ này có thể kết nối.

### 协议的四个维度 (Các bốn trục giao thức)

1. U 扮演什么角色: chỉ tạo, chỉ giám sát, hoặc hai người兼任.
2. T 扮演什么角色: 编辑器、监控器或重新采样器──
3. 如何分配H:均审计"",随机审计或标记审计"",
4. 协议 đầu tư bao nhiêu tính toán để chống lại串通.

### Đối với sự đồng bộ với kiểm soát (Alignment vs control)

- Đối với mọi người: 信任 U có phải là an toàn không?
- 控制:能否在不信任的情况下安全使用它?这是第十课的问题.

Đối với bản chất của mô hình, kiểm soát là bản chất của giao thức triển khai.

### 三个根本限制 (Thứ giới hạn cơ bản)

- Nhân lực không thể mở rộng.
- Mô hình có thể tin được cuối cùng sẽ rơi vào hậu trường. Khi T yếu hơn U nhiều hơn, tín hiệu biên tập của T sẽ biến thành tiếng ồn.
- 控制不等于对齐――在ASL-3 (第 18 课) 有效协议,不一定在ASL-4 有效――如果 U能操纵 T,或推断 H 的审计分布,控制就会失败――

### Sự tiến bộ năm 2025

UK AISI và Redwood 合作研究控制安全论证(Control Safety Cases,metr.org / redwoodresearch.org,2025): kiểm soát các trường hợp an ninh, trong khi sử dụng giả định xấu nhất, thỏa thuận có thể hạn chế khả năng hậu quả không thể chấp nhận được;;

### Trong giai đoạn 18 ở vị trí của mình, nơi đây phù hợp với giai đoạn 18.

Chương 69 课描述威胁,即欺骗是可能的. 第 10 课描述假设威胁存在时的防御范式. 第 11 课描述互补的主动改进范式.

```figure
al-control-protocol
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong nhiệm vụ sau cửa chơi, bạn có thể quét ngân sách và các tham số liên kết, tái hiện Greenblatt 等人 2024 năm vẽ 2 của các hình dạng phía trước của các gói, nhưng không phải là số lượng cụ thể của nó.

## 交付成果(Ship It)

本课生成 `outputs/skill-control-protocol-audit.md` Đưa ra mô tả giao thức triển khai, nó sẽ xác định vai trò của U、T、H, chỉ ra đường dẫn, và ước tính vị trí của giao thức dưới áp lực thử nghiệm của đội đỏ ở phía trước tính hữu ích và an toàn.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ Cần lưu ý rằng trong các khu vực ngân sách, giả định liên kết của giám sát không đáng tin cậy trở thành yếu tố quan trọng.

2. 添加新协议:T 在低温下重新采样,然后 U 编辑 T 的输出.

3. Bài viết năm 2024 giả định U 能 nhìn thấy thỏa thuận. Thiết kế một thỏa thuận đang được kiểm tra.

4. 阅读 Greenblatt 等人 2024 năm luận văn第 7节的串通讨论── đề xuất một biện pháp chống lại串通,并解释 dự kiến giá trị hữu ích──

5. Để một sử dụng U = GPT-4 级别、T = GPT-3.5 级别、H = 审计 1% 输出部署 đề xuất kiểm soát chứng minh an ninh。 chỉ ra chứng minh dựa trên giả thuyết mạnh nhất。

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AI 控制（AI Control） | “遭遇颠覆仍安全” | 在最坏情况 U 下限制不可接受后果的协议设计 |
| 不可信模型（Untrusted model，U） | “强模型” | 我们希望从中获取工作、却不信任的高能力模型 |
| 可信模型（Trusted model，T） | “弱模型” | 已知没有对抗性、充当编辑器或监控器的较弱模型 |
| 可信人力（Trusted human，H） | “审计预算” | 有限且昂贵的专家劳动，提供真实值信号 |
| 可信编辑（Trusted Editing） | “T 编辑 U” | T 作为 U 输出关卡，对模糊输出调用 H 的协议 |
| 不可信监控（Untrusted Monitoring） | “U 监控 U” | 由第二个 U 实例评分的协议，只有额外投入才能抵抗串通 |
| 控制安全论证（Control safety case） | “正式论证” | 书面说明协议如何在最坏情况 U 下限制对手成功率 |

## 延伸阅读(Vì tiếp tục đọc)

- [Greenblatt、Shlegeris、Sachan、Roger：AI 控制（AI Control，arXiv:2312.06942）](https://arxiv.org/abs/2312.06942): ICML 2024 经典论文──
- [Redwood Research：近期 AI 控制论文索引（Recent AI Control papers index）](https://redwoodresearch.substack.com/):20242025 年后续研究。
- [UK AISI + METR：控制安全论证（Control safety cases）](https://metr.org/blog/2025-03-26-common-elements-of-frontier-ai-safety-policies/): Façã向前沿实验室的实际应用
- [Hubinger 等：潜伏智能体（Sleeper Agents，第 7 课，arXiv:2401.05566）](https://arxiv.org/abs/2401.05566): kiểm soát sử dụng mô hình đe dọa
