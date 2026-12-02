# 合规:SOC 2、HIPAA、GDPR、PCI-DSS、EU AI Act、ISO 42001(Compliance  SOC 2, HIPAA, GDPR, PCI-DSS, EU AI Act, ISO 42001)

> Nhiều khung bao phủ là cửa chính của giao dịch doanh nghiệp năm 2026:**欧盟人工智能法案（EU AI Act）**Từ ngày 1 tháng 8 năm 2024 có hiệu lực, đa số các yêu cầu cao风险 được thực hiện từ ngày 2 tháng 8 năm 2026. Phần phạt cho vi phạm các nghĩa vụ hệ thống cao风险 lên tới 15 triệu euro hoặc 3% doanh thu hàng năm toàn cầu (§ 99(4) 条); Phần phạt cho vi phạm cấm AI  thực hành lên đến 35 triệu euro hoặc 7% (§ 99(3) 条) 条)  miễn là dịch vụ cho người dùng EU, thì có thể áp dụng trên toàn cầu.**科罗拉多州人工智能法案（Colorado AI Act）**Vào ngày 30 tháng 6 năm 2026, SB25B-004 sẽ được đặt ra ngày trì hoãn vào tháng 2 năm 2026; yêu cầu hệ thống rủi ro cao được đánh giá tác động, và trao quyền nộp đơn xin cho quyết định AI.**SOC 2 Type II**Đó là yêu cầu thực tế của AI B2B; tài chính và công nghệ cần loại II, chứ không phải loại I.**GDPR**Số tiền phạt lớn nhất về AI được ghi nhận là cơ quan bảo vệ dữ liệu Hà Lan vào tháng 9 năm 2024 đối với Clearview AI với mức 30,5 triệu euro; Italy Garante vào tháng 12 năm 2024 đối với OpenAI với mức 15 triệu euro, sau đó bị hủy bỏ trong vụ kiện vào tháng 3 năm 2026 推理时实时 PII 脱敏是可辩护的标准,事后清理不够.**HIPAA**适用于医疗: không có BAA, không thể gửi PHI 发送给外部 AI 服务。**PCI-DSS**Các quy định và hợp đồng cần được áp dụng cho các tầng giao tiếp AI không được tự động.**ISO 42001**Đây là một trong những tiêu chuẩn quản lý AI mới nổi, với ISO 27001 một ngày trở nên yêu cầu mua sắm.

**Type:** Learn
**Languages:** （Python 可选；合规依靠策略与流程，而非代码）, TypeScript
**Prerequisites:** 阶段 17 · 25（安全），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出 7 khung liên quan đến sản phẩm LLM năm 2026 và sẽ đưa ra các khung đối phó với các nhóm khách hàng.
- 引用 EU AI Act 执行时间线:2024 年 8 月生效,2026 年 8 月执行高风险要求;说明两档罚款上限:高风险义务 15M / 3%,禁止性实践 35M / 7%。
- 解释 tại sao việc xử lý PII sau đó không đủ để đáp ứng các quy định GDPR có thể biện hộ, và chỉ ra rằng các cấp độ thực tế không nhạy cảm với tiêu chuẩn này:
- 描述跨框架控制映射, ví dụ: truy cập kiểm soát đối với ISO 27001 A.5.15-5.18 + GDPR Art. 32 + HIPAA §164.312 (a) ").

## 问题(Vấn đề)

企业客户采购要求 SOC 2 Type II、GDPR、HIPAA BAA、ISO 27001 和EU AI Act 合规声明──你的团队只有SOC 2 Type I,距离Type II还有六个月,连GDPR 第30条记录都没开始准备──

Nhiều khung bao gồm không phải là vấn đề riêng của LLM, mà là vấn đề của doanh nghiệp SaaS, đặt ra các yêu cầu đặc biệt của LLM.

## 概念(The Concept)

### 七个框架 (Những khung bảy)

| 框架 | 范围 | LLM 特有要求 |
|-----------|-------|--------------------------|
| SOC 2 Type II | B2B SaaS 基准 | 对持续运行 6–12 个月的流程控制进行审计 |
| HIPAA | 美国医疗 | 必须有 BAA；未签署协议时，PHI 不能离开基础设施 |
| GDPR | 欧盟用户 | 实时 PII 脱敏、数据主体权利、第 30 条记录 |
| PCI-DSS | 支付数据 | 涉及支付的 AI 需要配置与合同 |
| EU AI Act | 服务欧盟用户 | 风险分级；高风险系统需合格评定、文档、日志 |
| Colorado AI Act | 服务科罗拉多州居民 | 影响评估、申诉权 |
| ISO 42001 | AI 治理 | 新兴标准，与 ISO 27001 配套 |

### EU AI Act 时间线(EU AI Act thời gian)

- 2024 年 8 月 1 日:生效──
- 2025 年 2 月 2 日: thực hiện cấm AI  thực hành quy định.
- 2026 年 8 月 2 日:执行高风险系统要求, bao gồm phê chuẩn合格, văn bản,日志.
- 2027 年 8 月: áp dụng cho phối hợp pháp luật

风险等级为不可接受 (禁止) ✓高风险 (合格评定与日志) ✓有限风险 (透明度) ✓最低风险 (无约束) ✓ Hầu hết các công ty B2B LLM SaaS thuộc về các lĩnh vực hạn chế (限风险);

罚款 (第 99 条): vi phạm nghĩa vụ hệ thống rủi ro cao, lên đến 15 triệu euro hoặc 3% tổng doanh thu toàn cầu (第 99 条); vi phạm thực hành AI cấm, lên đến 35 triệu euro hoặc 7% (第 99 条);适用较高者──

### GDPR:实时脱敏是标准(GDPR  biên tập thời gian thực là tiêu chuẩn)

Việc giải quyết sau, tức là LLM đã nhìn thấy dữ liệu sau khi bị mất nhạy PII, không thể tạo ra một sắp xếp có thể biện hộ, vì mô hình đã tiếp xúc với dữ liệu.

- LLM 调用前进行实体识别──
- Một致性令牌化(Mesh 方法) giữ ngữ义──
- 仅存脱敏提示词,以及用户同意主动选择保留的原文──

Gần đây thực hiện: Cơ quan bảo vệ dữ liệu Hà Lan vào tháng 9 năm 2024 phạt € 30,5M đối với Clearview AI, là phạt GDPR lớn nhất trong lĩnh vực AI được ghi nhận đến nay; Italy Garante vào tháng 12 năm 2024 phạt € 15M đối với OpenAI, là phạt lớn nhất trong lĩnh vực LLM, nhưng đã bị hủy bỏ trong đơn kiện vào tháng 3 năm 2026, quyết định vẫn đang được xem xét hơn nữa.

### HIPAA:BAA 不是可选项(HIPAA  BAA không phải là tùy chọn)

Không ký hợp đồng đối tác kinh doanh (BUSINESS ASSOCIATE Agreement),就不能将 PHI 发送给外部 AI 服务──三家超大规模云的 LLM 平台 Bedrock、Azure OpenAI、Vertex 都提供 BAA──OpenAI 直连 API 和人类直连 API 也提供 BAA──发送 PHI 前必须确认──

### SOC 2 Type II 的要求(SOC 2 Type II)

Loại I: kiểm soát đã thiết kế và hình thành tài liệu.
Loại II: kiểm soát trong 612 个月有效运行.

2026 năm B2B 采购默认要求 Type II。Type I là khởi điểm,Type II 才是门──

常见审计关注点包括访问日志(谁看到了什么) 变更管理(如何部署) 季度风险评估,以及事件响应是否经过测试――阶段 17 · 25 审计日志可以直接复用――

### 跨框架映射(Tình bản đồ xuyên khung)

Một chiến lược kiểm soát truy cập có thể đáp ứng nhiều khung kiểm soát:

| 控制 | 框架 |
|---------|-----------|
| 访问日志 | ISO 27001 A.5.15-5.18、GDPR Art. 32、HIPAA §164.312(a) |
| 变更管理 | ISO 27001 A.8.32、PCI DSS Req. 6、HIPAA 泄露通知范围 |
| 传输中加密 | ISO 27001 A.8.24、GDPR Art. 32、HIPAA §164.312(e) |
| 密钥管理 | ISO 27001 A.8.19、PCI DSS Req. 8、SOC 2 CC6.1 |

Dòng dây, Vanta, Secureframe và các công cụ có thể tự động hoàn thành việc hiển thị.

### ISO 42001: 新兴标准(ISO 42001  xuất hiện)

Được phát hành vào cuối năm 2023, nó đã trở thành yêu cầu mua hàng ngày càng phổ biến với ISO 27001. Nó là khuôn khổ quản lý AI, bao gồm quản lý rủi ro, chất lượng dữ liệu, minh bạch và giám sát nhân tạo.

### OpenAI (OpenAI)

OpenAI  duy trì SOC 2 Type 2 ISO/IEC 27001:2022 ISO/IEC 27701:2019 GDPR/CCPA/HIPAA(BAA) /FERPA, cũng như bao gồm PCI-DSS của các thành phần thanh toán ChatGPT .

### 应记住的数字(Các con số bạn nên nhớ)

- Luật AI của EU 罚款:高风险义务最高15M € / 3% ((Art. 99(4)); cấm thực hành có thể lên đến 35M € / 7% ((Art. 99(3))
- EU AI Act 高风险要求执行:2026 年 8 月 2 日──
- Có ghi nhận lớn nhất AI 专项 GDPR  phạt:Clearview AI,€30.5M, Cơ quan bảo vệ dữ liệu Hà Lan, 2024 年 9 月。
- Maximum LLM 专项 GDPR 罚款:OpenAI,€15M,Itali Garante,2024 年 12 月;2026 年 3 月上诉撤销──
- SOC 2 Type II 时间窗口:控制运行 612 个月。
- Luật AI Colorado 生效日期:2026 年 6 月 30 日, bởi SB25B-004 từ 2026 年 2 月推迟.

```figure
i4-control-matrix
```

## 动手使用(Tận dụng nó)

`code/main.py`là sử dụng Python 实现合规映射表:给定一项控制,列出它满足的框架.

## 交付成果(Ship It)

本课产 出 `outputs/skill-compliance-matrix.md` Nó dựa trên khách hàng và khu vực, xác định các khung và kiểm soát cần thiết.

## 练习(Các bài tập)

1. 首个企业客户要求 SOC 2 Type II, HIPAA BAA và EU AI Act tuyên bố.
2. Theo EU AI Act 风险级 đối với ba giả định LLM 产品类.
3. Bạn không ngờ sẽ gửi PHI 给没有BAA的提供者── từng bước说明事件响应流程──
4. 论证 ISO 42001 đối với các nhà cung cấp AI thị trường trung bình, liệu  vào năm 2026 là điều cần thiết không?
5. 将 LLM 审计日志字段(阶段 17 · 25) được mô tả cho ít nhất ba khung kiểm soát.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SOC 2 Type II | “经审计的控制” | 控制运行 6–12 个月，并经独立鉴证 |
| HIPAA BAA | “医疗合同” | 业务伙伴协议，处理 PHI 所必需 |
| GDPR | “欧盟隐私” | 实时 PII 脱敏是 2026 年可辩护的标准 |
| EU AI Act | “欧盟 AI 规则” | 2026 年 8 月执行高风险要求；高风险义务 €15M / 3%，禁止性实践 €35M / 7% |
| Colorado AI Act | “美国州级 AI 法” | 2026 年 6 月 30 日生效，由 SB25B-004 推迟，要求影响评估 |
| ISO 42001 | “AI 治理” | AI 风险与透明度的新兴框架 |
| ISO 27001 | “安全 ISMS” | 信息安全管理体系基准 |
| 合格评定（Conformity assessment） | “欧盟 AI 文档包” | 高风险要求：文档、测试、日志 |
| 跨框架映射（Cross-framework mapping） | “一项控制，多个框架” | 一项策略满足多个框架控制 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI 安全与隐私](https://openai.com/security-and-privacy/): Reference合规概况。
- [GuardionAI：2026 年 LLM 合规，ISO 42001、EU AI Act、SOC 2、GDPR](https://guardion.ai/blog/llm-compliance-guide-iso-42001-eu-ai-act-soc2-gdpr-2026)
- [Dsalta：2026 年 SOC 2 Type 2 审计指南，10 项 AI 控制](https://www.dsalta.com/resources/ai-compliance/soc-2-type-2-audit-guide-2026-10-ai-powered-controls-every-saas-team-needs)
- [EU AI Act 官方文本](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)Một tay xuất phát.
- [Colorado AI Act 法案文本](https://leg.colorado.gov/bills/sb24-205)Một tay xuất phát.
- [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html):AI 管理体系标准。
