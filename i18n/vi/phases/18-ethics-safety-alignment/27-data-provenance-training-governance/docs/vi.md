# Data source with training数据治理(Data provenance and Training-Data Governance)

> 欧盟 AI Bill yêu cầu GPAI tuân thủ tiêu chuẩn rút khỏi được đọc máy tính trước tháng 8 năm 2025, điều này được yêu cầu thông qua EU Copyright Directive văn bản và khai thác dữ liệu TMD ngoại lệ. California AB 2013 ký vào năm 2024, yêu cầu tạo ra AI phát triển tập dữ liệu đào tạo công khai, bao gồm 12 đoạn bắt buộc. Năm 2025, cơ quan bảo vệ dữ liệu của GPA (DPA) theo xu hướng lợi ích hợp pháp: Ireland DAI vào ngày 5 tháng 21 tháng 5 năm 2025 sau khi nhận ý kiến của EDPB, Meta trong trường hợp có biện pháp bảo vệ, sử dụng các vấn đề về nội dung công khai của người dùng EU/Xuyên kinh tế châu Âu LLM; Tòa án Quận Clon không phải từ chối đơn cấm dữ liệu từ ngày 23 tháng 5 trở lại; Lâm hụt DPA (DPA) theo đuổi các quy trình khẩn cấp của chương trình bảo vệ dữ liệu của ICO vào ngày 9 tháng 20 năm 2025) Ứng dụng dữ liệu trong khuôn khổ của chương trình đào tạo kỹ thuật số liệu của LinkedIn đã được đưa ra; có thể chấp nhận các biện pháp bảo vệ dữ liệu công khai, mở rộng và mở rộng, mở rộng, mở rộng, mở rộng, mở rộng, mở rộng, mở rộng, mở rộng, và mở rộng, và có thể thực hiện được trong thời gian dài hơn;

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, 12-field California AB 2013 scaffolding generator)
**Prerequisites:** 阶段 18 · 24（监管（regulatory））、阶段 18 · 26（文档卡片（cards））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói rõ AB California 2013 là một tập luyện AI tạo ra 12 个字段 quy định minh bạch dữ liệu.
- 陈述 2025 DPA đối với các cơ sở để thực hiện đào tạo LLM dựa trên lợi ích hợp pháp, bao gồm DPC Ireland, ICO Anh, Hamburg và Köln.
- Giải thích vấn đề không thể đảo ngược: Tại sao GDPR  xóa quyền không có thực dụng trong các mạng lưới thần kinh đã được đào tạo để thực hiện ứng dụng.
- 陈述 DATA SOURCE 倡议 危机中的同意 发现

## 问题(Vấn đề)

训练数据管理是每个模型卡的第26课) 和每项监管义务的上游──20242025 年, khuôn khổ giám sát dần dần được hình thành theo 3 nguyên tắc: rút khỏi cơ sở hạ tầng, tiết lộ từng tập dữ liệu, và cung cấp không gian thích hợp cho dữ liệu có sẵn cho công chúng dựa trên lợi ích hợp pháp── nhà cung cấp nếu không tuân thủ quy định trong thời gian thu thập, thì không thể giải quyết được các vấn đề trên quy định.

## 核心概念 (Phái niệm)

### 加利福尼亚州 AB 2013(California AB 2013)

Luật này được ký vào năm 2024. Đối với hệ thống được phát hành vào ngày 1 tháng 1 và sau đó năm 2022, phải không muộn hơn ngày 1 tháng 1 năm 2026 công bố tài liệu.
1. Nguồn hoặc chủ sở hữu của tập dữ liệu:
2. Nói cách nào tập hợp dữ liệu thúc đẩy AI 系统预期目的实现.
3. Số điểm dữ liệu trong tập dữ liệu, có thể sử dụng phạm vi lớn, tập dữ liệu động có thể sử dụng giá trị ước tính.
4. Nói rõ kiểu điểm dữ liệu: đã đánh dấu dữ liệu tập hợp mô tả kiểu thẻ, chưa đánh dấu dữ liệu tập hợp mô tả đặc điểm chung:.
5. Liệu bộ dữ liệu có chứa dữ liệu được bảo vệ bằng quyền tác giả, nhãn hiệu hoặc bằng sáng chế hay hoàn toàn thuộc lĩnh vực công cộng không?
6. Số liệu có được mua hay được cấp phép không?
7. Số liệu có chứa thông tin cá nhân, theo California California State Civil Code (CCC) 1798.140 (v) 条)
8. Số liệu có chứa thông tin của tổng số người tiêu dùng, theo quy định của California State Civil Code (CCC) 1798.140 (b) 条。
9.  Việc xử lý hoặc sửa đổi khác của nhà phát triển, cũng như mục đích dự kiến của nó.
10. Thời gian thu thập dữ liệu; nếu vẫn đang được thu thập liên tục, cần phải nêu rõ:
11. Ngày sử dụng đầu tiên trong quá trình phát triển dữ liệu.
12. 系统 có sử dụng hoặc tiếp tục sử dụng tạo dữ liệu tổng hợp không?

So với bản ghi tập dữ liệu năm 2018 của Gebruary  et al., thứ 12 项 tổng hợp dữ liệu là nội dung mới.

### 欧盟人工智能法案(第 24 课) Với TDM 退出(TDM Opt-Out)

欧盟版权指令文本和数据挖掘例外允许使用公开可用内容培训,除非权利人选择退出. 欧盟人工智能法案GPAI 实践守则的版权章节要求GPAI 提供者尊重机器可读的退出信号,例如 robots.txt、C2PA的No AI Training声明等.

### 2025 DPA trong xu hướng lợi ích hợp pháp (DPA Convergence on Legitimate Interest)

 DPC Ireland ngày 21 tháng 5 năm 2025, sau khi nhận ý kiến của EDPB, chấp nhận Meta trong trường hợp có biện pháp phòng ngừa, sử dụng kế hoạch đào tạo nội dung công khai đầu tiên của người dùng người lớn của EU / Khu kinh tế châu Âu.  Tòa án Quận Cao Cologne ngày 23 tháng 5 đã bác bỏ đơn cấm Meta, cho rằng cơ chế rút tiền đã đủ.

趋同原则 là: trong trường hợp cung cấp cơ chế rút tiền, lợi ích hợp pháp (Legitimate Interest) có thể trở thành cơ sở để sử dụng các bài tập nội dung công khai đầu tiên, không cần được nhận sự đồng ý.

### 巴西 ANPD(2024 年 7 月)

Cơ quan này vì thiếu minh bạch thông tin, tạm dừng Meta  xử lý dữ liệu người dùng Brazil được sử dụng để đào tạo AI. Kết quả của nó không giống với EU DPA: ANPD sẽ đặt minh bạch vào lợi ích hợp pháp như một cơ sở cho trước đây.

### Không thể đảo ngược được (The Irreversibility Problem)

Cookie đồng ý cơ chế được thiết kế để theo dõi thời gian thực ̇ có thể ngược lại ̇ dữ liệu đào tạo khác nhau: một khi bước vào trọng lượng mô hình, bạn không thể xác định loại bỏ ̇ từ đầu tái đào tạo là cách hoàn chỉnh duy nhất, nhưng chi phí khó chịu ̇

部分补救方式包括:
- **机器遗忘（Unlearning）。**近似移除,通过 MIA 测量 (MIA)
- **基于影响函数的定位（Influence Function-Based Localization）。**Tìm ra những ảnh hưởng lớn nhất đến dữ liệu này, tái chọn tính mới.
- **微调抑制（Fine-Tune-Suppression）。**Mô hình đào tạo từ chối tạo ra nguồn gốc của dữ liệu này.

Không có một cách nào có thể giải quyết hoàn toàn vấn đề.

### 数据来源倡议 (Động thái về nguồn gốc dữ liệu)

Dataprovenance.org──Longpre、Mahari、Lee và người khác 危机中的同意(7月2024年) đã tiến hành một cuộc kiểm toán quy mô lớn đối với AI 训练数据公地── nghiên cứu phát hiện ra, nhà phát hành đang tăng tốc độ tăng robots.txt 限制, có thể mở rộng cho đào tạo 数据公地 đang giảm nhanh chóng── Từ năm 2023 đến 2024, khoảng 25% nguồn đào tạo chính đã tăng một số hạn chế── điều này có nghĩa là khả năng tiếp cận dữ liệu đào tạo trong tương lai phụ thuộc vào các mô hình mới, ví dụ như giấy phép, sản xuất tổng hợp và khuyến khích tham gia──

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 26 课讨论模型级文档,第 27 课讨论数据集级治理, hai người cùng xác định mức độ minh bạch.

```figure
an-provenance-oneway
```

## 动手使用(Tận dụng nó)

`code/main.py`Để tạo bộ dữ liệu đồ chơi phù hợp với 12 字段摘要骨架 AB California State 2013 . Bạn có thể điền vào các đoạn, và xem những đoạn nào sẽ kích hoạt các nghĩa vụ bảo mật hoặc quyền tác giả tiếp theo.

## 交付成果(Ship It)

本课产 出 `outputs/skill-provenance-check.md` Đồ sơ được sử dụng cho đào tạo, nó sẽ kiểm tra AB 2013 12 字段覆盖, thoát cơ sở hạ tầng tuân thủ, phù hợp với DPA, cũng như đánh giá rủi ro không thể đảo ngược.

## 练习(Các bài tập)

1. 运行 `code/main.py` tạo tập dữ liệu đồ chơi 12 字段摘要,并指出哪些字段说明不足──

2. 欧盟版权指令的TDM 退出信号是机器可读的──提出了一个标准格式,并将其与 robots.txt 和 C2PANo AI Training比较──

3. 阅读数据来源倡议的危机中同意(2024 年 7 月)  描述限制增加最快的三个内容类别,并论证一种经济后果

4. DPA  xu hướng trong năm 2025 được chấp nhận lợi ích hợp pháp được sử dụng để đào tạo nội dung công cộng  xây dựng một lợi ích hợp pháp không đủ để làm cơ sở cho tình huống, và chỉ ra rằng nhà cung cấp cần thay đổi những gì dựa trên pháp luật 

5. 勾勒一个训练数据来源清单,使 nó có liên quan đến AB 2013 字段及各数据集经 C2PA 签名的来源链组合――指出一项技术障碍和一项法律障碍――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AB 2013 | “加利福尼亚州法律” | 生成式 AI 训练数据透明度要求，含 12 个强制字段 |
| TDM 例外（TDM Exception） | “文本与数据挖掘” | 欧盟《版权指令》中带退出机制的训练数据例外 |
| 合法利益（Legitimate Interest） | “欧盟法律依据” | GDPR 第 6 条规定的依据，可能支持公开内容训练 |
| 退出信号（Opt-Out Signal） | “机器可读的禁止训练” | robots.txt、C2PA“No AI Training”、TDM.Reservation |
| 不可逆性（Irreversibility） | “无法撤销训练” | 模型权重中的数据无法被精确移除 |
| 机器遗忘（Unlearning） | “近似移除” | 训练后的干预，减少模型对特定数据的依赖 |
| 《危机中的同意》（Consent in Crisis） | “DPI 审计” | 2024 年 7 月发现 robots.txt 限制正加速增加的研究 |

## 延伸阅读(Vì tiếp tục đọc)

- [加利福尼亚州 AB 2013](https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202320240AB2013) 生成式 AI 训练数据透明度法律
- [欧盟《人工智能法案》与《GPAI 实践守则》（第 24 课）](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) 版权章节
- [Longpre、Mahari、Lee 等 —《危机中的同意》（dataprovenance.org，2024 年 7 月）](https://www.dataprovenance.org/consent-in-crisis-paper) DPI 审计
- [IAPP — 欧盟《数字综合方案》的 GDPR 修订（2025）](https://iapp.org/news/a/eu-digital-omnibus-amendments-to-gdpr-to-facilitate-ai-training-miss-the-mark) 监管背景
