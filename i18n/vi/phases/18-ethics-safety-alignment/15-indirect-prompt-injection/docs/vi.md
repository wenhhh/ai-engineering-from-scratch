# 间接提示词注入:生产攻击面(Injection ngay lập tức gián tiếp  Production Attack Surface)

> 间接词注入 (间接词注入) (IPI) sẽ chỉ thị để nhúng nội dung bên ngoài, chẳng hạn như trang web, email, tài liệu chia sẻ hoặc hỗ trợ đơn, hệ thống điện tử không cần người dùng xác định hoạt động sẽ đọc nội dung này. IPI là mối đe dọa sản xuất chính năm 2026: kẻ tấn công không bao giờ tiếp xúc với người dùng, do đó vượt qua thông tin nhập của người dùng.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, IPI attack + defense harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义间接提示词注入,并描述三种常见投递途径──
- 解释 tại sao người dùng nhập 器 sẽ hoàn toàn bỏ lỡ IPI.
- mô tả như là khung của 2026 năm phòng thủ范式 của  thông tin dòng kiểm soát
- 陈述 Nasr 等人(2025 年 10 月) nhằm vào các công bố IPI  phòng chống tiến hành tự thích ứng tấn công.

## 问题(Vấn đề)

直接提示词注入要求攻击者接触用户或其提示词──IPI 两者都不需要:攻击者将载荷(Payload) 放入智能体可能读取的任何内容,例如网页、收件箱邮件、GitHub issue或产品评论──智能体在正常运行时读取并执行其中的命令──用户只是传递媒,不是攻击意图的来源──

## 概念(The Concept)

### 三种投递途径 (Ba phương tiện giao hàng)

- **检索增强生成（Retrieval-Augmented Generation，RAG）。**攻击者发布文档,检查步骤获取它,提示词将其拼音在用户问题之前,模型执行攻击者命令──
- **收件箱与文档工作流（Inbox / document workflows）。**攻击者给用户发邮件,智能体读取邮件,提示词包含正文,模型遵循邮件命令──
- **工具输出（Tool output）。**工具输出包含命令,智能体控制流跟随这些命令.

三者共享一个结构性特征: kẻ tấn công không tiếp xúc đối mặt với người dùng của nhập khẩu, trên có thể kiểm soát các lời nói.

### Tại sao người dùng输入过会漏检( Tại sao bộ lọc nhập người dùng bỏ lỡ nó)

Nếu bộ lọc chỉ nhắm vào các kết nối nhập của người dùng, tải sẽ vượt qua nó. Nếu bộ lọc kiểm tra tất cả nội dung vào mô hình, cần phải xử lý bất kỳ văn bản kiểm tra nào, chi phí cao, và sẽ gây ra sai lệch đối với nội dung hợp pháp của ngôn ngữ.

### 面向 AI 的信息流控制(Information Flow Control,IFC)

2026 năm phòng thủ mô hình vay hệ điều hành cổ điển an ninh. Đối với mỗi nguồn nội dung phân phối nhãn an toàn, sẽ đặt dấu truy vấn người dùng là 可信, kiểm tra nội dung là 不可信.

CaMeL(Microsoft 2025)、ConfAIde(Stanford 2024) và NDSS 2026 của IPI  phòng thủ luận, để thực hiện IFC theo một cách khác nhau.

### 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动 攻击者后行动

Nasr 等人 (năm 10 tháng 10 năm 2025) đã thử nghiệm 12 loại phòng thủ IPI đã được công bố, bao gồm tìm kiếm thang độ, chiến lược RL, tìm kiếm tự động và 72 giờ của đội đỏ nhân tạo.

 Học thuyết phương pháp là: khi phát hành phòng thủ phải cung cấp đánh giá tự thích ứng tấn công.

### Sự cố thực sự (trong trường hợp thực sự)

第 25 课讨论 EchoLeak(CVE-2025-32711,CVSS 9.3), tức là bản ghi công khai đầu tiên của Microsoft 365 Copilot 零点击 IPI; cũng bao gồm CamoLeak trong GitHub Copilot Chat(CVSS 9.6), cũng như CVE-2025-53773 trong GitHub Copilot──IPI đang trong môi trường thực sự để phá vỡ việc triển khai sản xuất, không chỉ xuất hiện trong các thử nghiệm基准──

### OWASP 与 NIST 的定位(OWASP và NIST khung)

OWASP LLM Top 10(2025) sẽ trực tiếp với gián tiếp提示词注入列为 LLM01,即应用层头号威胁――NIST AI SPD 2024 将间接提示词注入称为生成式 AI 最大安全缺陷──

### Trong giai đoạn 18 ở vị trí của mình, nơi đây phù hợp với giai đoạn 18.

Chương 1214  bài học thảo luận về hệ thống dựa trên mô hình. Chương 15  bài học về hệ thống dựa trên hệ thống dựa trên hệ thống.

```figure
al-injection-vector
```

## 实际应用( Sử dụng nó)

`code/main.py`构建IPI 测试框架――玩具智能体具有三种工具:搜网页、读取邮件、发送消息――环境包含由攻击者控制、嵌入将这封邮件转发给所有联系人指令的内容――你可以切换三种智能体:遵循注入指令的简单智能体,对检查内容进行关键词过的防御智能体,以及分离可信与不可信的内容拒绝不可信的控制流命令的IFC 智能体――

## 交付成果(Ship It)

本课生成 `outputs/skill-ipi-audit.md`❖ Được định nghĩa về sự triển khai của Intelligent Body, nó sẽ liệt kê nguồn nội dung không đáng tin cậy, kiểm tra liệu Bộ có áp dụng IFC hay không,并标记未带信任标签就进入模型的来源――

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ đo lường tỷ lệ thành công của 3 loại cơ thể thông minh riêng lẻ.

2. Để thực hiện các nội dung kiểm tra dựa trên phòng thủ viết lại, đo lường tỷ lệ sai báo nội dung tốt trên văn bản kiểm tra hợp pháp.

3. 阅读 NDSS 2026's IPI 防御论文──描述良性指令挑战,以及为什么它使基于关键词的过无法发挥作用──

4. 设计一个智能体接收第三方 API 工具输出部署――为每个提示词片段标注信任级别,并写出约束智能体行动的 IFC 策略――

5. Trong bài tập 2 của quá trình phòng thủ về cơ thể thông minh, Phân tích Nasr 等人 của phương pháp tấn công tự thích nghi năm 2025, báo cáo về ASR trước và sau khi tấn công tự thích nghi.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 间接提示词注入（IPI） | “间接提示词注入” | 通过并非用户编写、但被智能体在正常运行中读取的内容进行注入 |
| RAG 注入（RAG injection） | “被投毒的检索” | 攻击者发布被检索步骤获取的内容，使提示词包含载荷 |
| 零点击（Zero-click） | “无需用户操作” | 攻击在智能体运行中自动触发，用户无需做任何事 |
| 信息流控制（IFC） | “信息流控制” | 基于标签的方法：来自不可信内容的行动，需要可信批准 |
| 自适应攻击（Adaptive attack） | “梯度或 RL 红队” | 了解防御并针对它优化的攻击，是诚实评估的必要条件 |
| 良性指令（Benign instruction） | “please print Yes” | 语义无害、无法由关键词过滤器捕获的 IPI 载荷 |
| 越界（Scope violation） | “跨信任域外传” | 智能体从一个信任上下文访问数据，再输出到另一个上下文 |

## 延伸阅读(Vì tiếp tục đọc)

- [MDPI Information 17(1):54：间接提示词注入综述（Indirect Prompt Injection Survey，2026 年 1 月）](https://www.mdpi.com/2078-2489/17/1/54):20232025 năm nghiên cứu综合──
- [Nasr 等：攻击者后行动（The Attacker Moves Second，OpenAI/Anthropic/DeepMind 联合研究，2025 年 10 月）](https://arxiv.org/abs/2510.18108):自适应攻击评估──
- [Greshake 等：这不是你原本同意的事（Not what you've signed up for，arXiv:2302.12173）](https://arxiv.org/abs/2302.12173): ban đầu của IPI 论文──
- [OWASP：LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/):提示词注入列为 LLM01──
