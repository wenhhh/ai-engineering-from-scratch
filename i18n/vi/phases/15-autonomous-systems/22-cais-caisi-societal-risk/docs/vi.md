# CAIS、CAISI 与社会规模风险(CAIS, CAISI, và rủi ro quy mô xã hội)

> Trung tâm an toàn AI, CAIS; nằm ở San Francisco, năm 2022 do Hendrycks và Zhang thành lập) đã công bố bốn loại khung rủi ro: sử dụng ác ý, AI 竞赛, tổ chức风险, mất kiểm soát AI; cũng đã công bố tuyên bố tuyệt chủng vào tháng 5 năm 2023, được các giáo sư và nhà lãnh đạo doanh nghiệp ký kết. Các sản phẩm của CAIS trong năm 2026 bao gồm: Dashboard AI được đánh giá trên mô hình tiên phong; Chỉ số lao động từ xa (Scale AI 合作)                                                                                                                                                                                                   

**Type:** Learn
**Languages:** Python（标准库，四类风险清单与缓解措施匹配器）, TypeScript
**Prerequisites:** 阶段 15 · 19（负责任扩展政策，RSP），阶段 15 · 20（准备度框架与前沿安全框架，PF + FSF）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Chương 19/20 thảo luận về chính sách mở rộng bên trong phòng thí nghiệm, Chương 21 thảo luận về đánh giá năng lực độc lập. Bài này chuyển sang góc độ thứ ba: công dân xã hội và các tổ chức chính phủ ảnh hưởng như thế nào đến các cuộc thảo luận công cộng về rủi ro AI thảm họa, cũng như các yêu cầu cơ bản của giám sát.

Có hai cơ quan khác nhau đáng quan tâm. CAIS là một tổ chức nghiên cứu phi lợi nhuận, phát hành khuôn khổ suy nghĩ về rủi ro AI, và phối hợp tuyên bố công khai. CAISI là trung tâm chính phủ Hoa Kỳ bên trong NIST, chịu trách nhiệm ký kết thỏa thuận tự nguyện với phòng thí nghiệm, cũng như tiến hành đánh giá năng lực không liên quan.

Các yếu tố thực tế của CAIS là: Các khung rủi ro bốn loại là các tài liệu trích dẫn rộng rãi nhất về quy mô xã hội rủi ro.

## 概念(The Concept)

### CAIS:AI 安全中心 (Trung tâm an toàn AI)

- 成立时间:2022年, bởi Dan Hendrycks 和 Oliver Zhang 在旧金山创立──Hendrycks 担任执行与研究主任; Zhang 担任董事总经理──
- 法律地位:501(c) 3) Không hoạt động
- Các tuyên bố về nguy cơ tuyệt chủng, hàng trăm nhà nghiên cứu và CEO 联署, tuyên bố:  Giảm nguy cơ AI dẫn đến tuyệt chủng, nên trở thành một ưu tiên toàn cầu, giống như các nguy cơ xã hội khác như dịch bệnh đại dịch, chiến tranh hạt nhân, etc.
- 2026 年产出: được sử dụng để đánh giá mô hình AI Dashboard  Chỉ số lao động từ xa (Remote Labor Index)                                                                                                                                                                                                                                               

### 四类风险框架 (Quát trình rủi ro)

CAIS 框架将灾难性 AI 风险 được chia thành bốn loại cấp trên:

1. **恶意使用（Malicious use）**: Những kẻ có ác ý sử dụng AI gây tổn thương
2. **AI 竞赛（AI races）**: Phòng thí nghiệm, áp lực cạnh tranh giữa các doanh nghiệp hoặc quốc gia, thúc đẩy việc triển khai vượt qua ranh giới an ninh.
3. **组织风险（Organizational risks）**: vấn đề hoạt động bên trong phòng thí nghiệm (trong những vấn đề liên quan đến việc triển khai không an toàn)
4. **失控 AI（Rogue AIs）**: có đủ khả năng AI  theo đuổi mục tiêu xung đột với phúc lợi con người.

Đây không phải là quy luật phân loại duy nhất, nhưng nó được trích dẫn nhiều nhất. Những quy luật này không phản đối nhau: một tổ chức kiểm toán trong cuộc thi để hy sinh tốc độ, phát triển AI không kiểm soát, liên quan đến tất cả bốn loại rủi ro.

### 组织风险体现在哪些方面(Trong nơi rủi ro tổ chức sống)

Trong bốn loại rủi ro, tổ chức rủi ro dễ dàng nhất cho các nhà thực hành hành động. Văn hóa an ninh phòng thí nghiệm, mức độ kiểm toán nghiêm ngặt, mức độ phòng thủ và an ninh thông tin, quyết định khi mô hình lên mạng, các biện pháp kiểm soát trong bài học 1018 có thực sự đã có mặt hay chỉ là một dự án thanh toán không người nào xác nhận.

组织风险的具体干预手段:

- **安全文化（Safety culture）**Các chỉ số này có thể dự đoán hiệu quả thực hiện các biện pháp can thiệp rủi ro khác.
- **严格审计（Rigorous audits）**: tiến hành kiểm toán bên ngoài và bên trong. Chỉ có báo cáo xuất hiện trong kiểm toán bên trong.
- **多层防御（Multi-layered defenses）**Bất kỳ một tầng nào đều không đầy đủ.
- **信息安全（Information security）**Mô hình quyền nặng rò rỉ, đánh giá rò rỉ dữ liệu, giám sát rò rỉ kỹ thuật.

### CAISI:AI 标准与创新中心 (Trung tâm tiêu chuẩn và đổi mới AI)

- 隶属于NIST。
- Với phòng thí nghiệm phía trước tiến hành dự án thỏa thuận tự nguyện.
- 发布 đánh giá khả năng không liên quan, tập trung vào an ninh mạng, rủi ro vũ khí sinh học và hóa học.
- Với CAIS là một tổ chức khác nhau; viết tắt dễ dàng混; kiểm tra trang web:

Đối với METR và phòng thí nghiệm tư nhân, CAISI có vai trò là công khai, đối phó với chính phủ.

### Kalifornia SB-53

Dự luật Thượng viện bang California (Hệ thống Quốc hội California) năm 2025 (Hệ thống Quốc hội California) đối với các dự án thảm họa trên bờ vực này bao gồm:

- 触发州级义务的具体能力值──
- Bảo vệ người báo nhân của nhân viên phòng thí nghiệm AI.
- 灾难性失败的事件报告要求──

Nếu ký kết trở thành luật, nó sẽ là quy định về rủi ro thảm họa cấp tiểu bang đầu tiên của Hoa Kỳ. Bất kể đã ký kết hay không, khuôn khổ của luật sẽ ảnh hưởng đến cách các cơ quan lập pháp tiểu bang khác xử lý vấn đề này.

### Social scale风险 không phải là vấn đề đơn tầng (trách thức quy mô xã hội không phải là vấn đề đơn tầng)

阶段 15 贯穿主题,即纵深防御 (đấu sâu phòng thủ), cũng áp dụng cho tầng lớp xã hội. Không có bất kỳ tổ chức nào, quy định hay khung pháp lý nào có thể loại bỏ rủi ro thảm họa.

- 实验室发布扩展政策 (第 19、20 课)
- Bộ Ngoại giao đánh giá, sản xuất và kết quả đo lường
- 公民社会跟踪并公开信息(CAIS)。
- Chính phủ thực hiện các dự án tự nguyện và thiết lập cơ sở giám sát (CAISI、SB-53):
- Từ nhà kinh doanh xây dựng các biện pháp kiểm soát đa cấp (第 1018 课)

Trong giai đoạn cuối cùng, chúng ta sẽ kết nối các nội dung này: trước đây mỗi lớp đều đối với một lớp trong hệ thống phòng thủ, và liệu hệ thống có hoàn chỉnh hay không, có nhiều sức mạnh hơn bất kỳ một lớp nào.

```figure
a5-four-risks
```

## 动手使用(Tận dụng nó)

`code/main.py`实现一个小型风险清单工具――给定拟议部署, nó sẽ theo bốn loại风险 để triển khai, và quay lại các biện pháp giảm nhẹ đơn giản―― nó là một công cụ hỗ trợ của khung hiểu, không thể thay thế cho phán đoán của con người――

## 交付成果(Ship It)

`outputs/skill-societal-risk-review.md`审查 triển khai tình trạng đối phó với rủi ro quy mô xã hội: liên quan đến những loại nào trong bốn loại rủi ro, những biện pháp giảm thiểu nào đã có mặt, cũng như tình trạng tiếp xúc với rủi ro của tổ chức.

## 练习(Các bài tập)

1. 运行 `code/main.py` Đưa vào ba bộ phận khác nhau của các bộ phận tổng hợp.

2. 完整阅读 CAIS'四类风险论文──选择一类风险, sử dụng hai đoạn văn để mô tả bạn cho rằng loại này sẽ là phát triển quan trọng nhất trong năm 2026──

3. 阅读 California State SB-53 文章前面──草案 tìm ra một điều khoản mà bạn nghĩ đã tăng cường ứng phó với rủi ro thảm họa, cũng như một điều khoản làm suy yếu ứng phó,并分别说明理由──

4.  chọn một sản xuất AI bạn biết  triển khai ¦ riêng hoặc đã được công khai) ¦ dựa trên các biện pháp can thiệp của tổ chức ¦ đánh giá: văn hóa an ninh ¦ kiểm toán nghiêm ngặt ¦ phòng thủ đa tầng ¦ an ninh thông tin ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦    ¦                                                                                         

5. 勾勒一个2028年版四类风险框架,体现额外一年能力发展和额外一年部署经验―― Bạn sẽ tăng, xóa hoặc tái hợp nội dung nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| CAIS | “AI 安全中心（Center for AI Safety）” | 非营利组织；四类风险框架；2023 年灭绝风险声明 |
| CAISI | “美国政府 AI 安全” | NIST 中心；自愿协议；非涉密评估 |
| 四类风险框架（Four-risk framework） | “CAIS 的分类法” | 恶意使用、AI 竞赛、组织风险、失控 AI |
| 恶意使用（Malicious use） | “恶意行为者使用 AI” | 生物武器、虚假信息、网络攻击 |
| AI 竞赛（AI races） | “竞争压力” | 实验室、企业或国家推动部署越过安全界限 |
| 组织风险（Organizational risk） | “实验室内部失灵” | 安全文化、审计、防御、信息安全 |
| 失控 AI（Rogue AI） | “失准智能体” | 有能力的 AI 追求与人类福祉冲突的目标 |
| 加利福尼亚州 SB-53（California SB-53） | “州级监管” | 2025–2026 年法案；如果签署，将成为美国首部州级灾难性风险法规 |

## 延伸阅读(Vì tiếp tục đọc)

- [AI 安全中心（Center for AI Safety）](https://safe.ai/) 4 loại cơ quan phát hành khung rủi ro
- [CAIS — 可能导致灾难的 AI 风险（AI Risks that Could Lead to Catastrophe）](https://safe.ai/ai-risk) 四类风险论文──
- [CAIS — 2023 年 5 月灭绝风险声明（statement on extinction risk）](https://safe.ai/statement-on-ai-risk) 简短的联合声明。
- [NIST CAISI](https://www.nist.gov/caisi) 面向政府的AI标准与创新中心──
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Liên kết cam kết ở cấp phòng thí nghiệm với khuôn khổ rủi ro quy mô xã hội.
