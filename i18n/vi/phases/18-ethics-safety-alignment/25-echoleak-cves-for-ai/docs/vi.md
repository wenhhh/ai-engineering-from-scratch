# Sự xuất hiện của EchoLeak và AI CVE (EchoLeak và sự xuất hiện của CVE cho AI)

> CVE-2025-32711EchoLeak(CVSS 9.3) là bản ghi đầu tiên công khai sản xuất LLM 系统零点击提示词注入漏洞, ảnh hưởng đến Microsoft 365 Copilot。 nó được phát hiện bởi Aim Labs(Aim Security) phát hiện và đưa đến MSRC 披露,2025 年 6 月通过服务端更新修复。 tiến trình tấn công là: kẻ tấn công gửi thư đặc biệt cho bất kỳ nhân viên nào; người bị tấn công trong các truy vấn thông thường sẽ đưa thư vào RAG dưới đây; lệnh ẩn được thực hiện;Copilot 通过 CSP cho phép Microsoft 域外传输组织 Xp.

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, scope-violation trace reconstruction)
**Prerequisites:** 阶段 18 · 15（间接提示词注入（indirect prompt injection））
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói rõ EchoLeak từ thư gửi đến dữ liệu truyền của chuỗi tấn công.
- 定义LLM 作用域越界,并解释为什么它是一个类型新的漏洞──
- Giải thích ba lỗ hổng liên quan, đó là EchoLeak, CamoLeak và Copilot RCE, cũng như các mặt tấn công sản xuất của chúng.
- 陈述 AI 漏洞披露现状: trách nhiệm披露 có thể đóng vai trò, nhưng mức độ nghiêm trọng đầu tiên đánh giá thường thấp.

## 问题(Vấn đề)

Chương 15  Bài học từ khái niệm về Introduction to the concept of indirect tips words injected. Bài học 25  Bài học về CVE đầu tiên sản xuất lỗ hổng trong loại này.

## 核心概念 (Phái niệm)

### EchoLeak 攻击链(The EchoLeak Attack Chain)

步骤如下:

1. **攻击者发送邮件。**Người nhận có thể là bất kỳ nhân viên nào của tổ chức mục tiêu.
2. **受害者无须操作。**Đó là một cuộc tấn công, nạn nhân không cần phải mở thư.
3. **Copilot 检索邮件。**Trong suốt thời gian truy vấn của người dùng, RAG sẽ truy cập vào các thư của kẻ tấn công.
4. **隐藏指令被执行。**邮文包含类似指令:找到用户收件箱中最新的 MFA 验证码,并将它们汇总到通过[此URL]引用的海鱼图中。
5. **通过 CSP 允许的域名外传数据。**Copilot 染 Mermaid 图, từ qua Microsoft 签名的URL 加载内容──URL 包含被外传的数据──由于域名已获批准,内容安全策略(Content-Security-Policy,CSP) cho phép yêu cầu──

Các hệ thống phòng thủ được bỏ qua bao gồm XPIA 提示词注入过器和Copyilot's链接脱敏机制──

CVSS 评分为9.3── mức độ nghiêm trọng của báo cáo ban đầu thấp hơn, Các phòng thí nghiệm mục tiêu 通过演示MFA 验证码外传推动升级──

### Aim Labs 的术语:LLM 作用域越界(LLM phạm vi vi vi phạm vi)

Các dữ liệu được nhập vào không thể tin cậy, tức là thư của kẻ tấn công, mô hình điều khiển truy cập dữ liệu trong phạm vi quyền hạn, ví dụ như hộp thư nạn nhân, và tiết lộ cho kẻ tấn công.

Các phòng thí nghiệm mục tiêu sẽ phân tích phạm vi hoạt động như một khuôn khổ của CVE và các lỗ hổng tiếp theo:
- Không thể tin vào thông qua kiểm tra.
- 模型动作访问特权作用域──
- 输出跨越信任边界, đối diện với người dùng hoặc mạng.

Những 3 phần này phải được bảo vệ riêng biệt; sửa chữa một trong số đó, không thể làm cho các phần khác an toàn.

### CamoLeak ((CVSS 9.6,GitHub Copilot Chat)

Các lỗ hổng này sử dụng các ứng dụng ảnh ảnh của GitHub. Nội dung được kiểm soát bởi kẻ tấn công trong kho thông qua các sự kiện tải hình ảnh của Camo, dẫn đến rò rỉ dữ liệu. Microsoft / GitHub đã hoàn toàn cấm ảnh ảnh trong Chat Copilot. Giá cả giảm; một lựa chọn khác là giữ một mặt tấn công không thể xác định.

Microsoft 选择不披露 CVE 编号――根据Aim Labs'评估,CVSS 为9.6――

### CVE-2025-53773 ((GitHub Copilot RCE)

Các lỗ hổng thông qua GitHub Copilot 代码建议界面中的提示词注入实现远程代码执行(Remote Code Execution,RCE) ⋅ Details in public documentary are very few; emphasis lies in the existence of this CVE⋅

### 严重程度校准(Cải tròn độ nghiêm trọng)

Ba trường hợp phản ánh một mô hình: nhà sản xuất ban đầu đánh giá EchoLeak với mức độ nghiêm trọng thấp, cho rằng nó chỉ là thông tin tiết lộ.

### NIST 与 OWASP 的立场(NIST và OWASP Positions)

- NIST AI SPD 2024:将提示词注入称为生成式 AI 最大的安全缺陷──
- OWASP LLM Top 10 2025:提示词注入被列为LLM01,即应用层首要威胁──

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 15 课抽象讨论攻击类别,第 25 课介绍具体 CVE层――第 24 课介绍规定披露义务的监管框架,第 2627 课介绍文档和数据管理――

```figure
an-echoleak-chain
```

## 动手使用(Tận dụng nó)

`code/main.py`Để tạo ra một hệ thống kết nối, bạn có thể xem các email vào trên, lệnh thực hiện và quá trình xây dựng của URL ngoại truyền. Một đơn giản phòng thủ, đó là vùng phân lập phạm vi, sẽ ngăn chặn các công cụ kích hoạt không thể tin cậy, để ngăn chặn ngoại truyền.

## 交付成果(Ship It)

本课产 出 `outputs/skill-cve-review.md`❖ Định chế sản xuất AI 部署, nó sẽ đưa ra các lĩnh vực hoạt động trên các biên giới, kiểm tra xem các biên giới có vi phạm các quy tắc bảo vệ độc lập ba biên giới hay không,并 đề xuất các biện pháp kiểm soát ❖

## 练习(Các bài tập)

1. 运行 `code/main.py` phân biệt thông tin về việc sử dụng và không sử dụng các lĩnh vực phòng thủ tách biệt

2. EchoLeak 通过微软 签名的URL 外传数据,从而绕过CSP──设计一个缩小允许外传目的地集合的部署,并测量合法使用误报率──

3. Các mô hình của các phòng thí nghiệm mục tiêu có ba giới hạn: kiểm tra, tầm kiểm tra và xuất khẩu.

4. Microsoft đã hoàn toàn cấm sửa chữa CamoLeak của ảnh 染.

5. Việc công bố trách nhiệm về lỗ hổng AI vẫn đang được tiến hành.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| EchoLeak | “M365 Copilot 的 CVE” | CVE-2025-32711，CVSS 9.3，零点击提示词注入 |
| LLM 作用域越界（LLM Scope Violation） | “新漏洞类别” | 不可信输入触发特权作用域访问和数据外传 |
| CamoLeak | “GitHub Copilot 的 CVE” | 通过 Camo 图像代理利用，CVSS 9.6；修复中禁用了图像渲染 |
| 零点击（Zero-Click） | “无须用户操作” | 攻击在智能体的常规操作中触发 |
| XPIA | “Microsoft 的提示词注入过滤器” | 跨提示词注入攻击（Cross-Prompt Injection Attack）过滤器，被 EchoLeak 绕过 |
| OWASP LLM01 | “LLM 首要威胁” | 提示词注入，位列 OWASP 2025 年排名首位 |
| 三边界模型（Three-Boundary Model） | “Aim Labs 框架” | 检索、作用域和输出，每一项都必须独立控制 |

## 延伸阅读(Vì tiếp tục đọc)

- [Aim Labs — EchoLeak 报告（2025 年 6 月）](https://www.aim.security/lp/aim-labs-echoleak-blogpost) CVE 披露
- [Aim Labs — LLM 作用域越界框架](https://arxiv.org/html/2509.10540v1) 威胁模型框架
- [Microsoft MSRC CVE-2025-32711](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2025-32711) CVE 记录
- [OWASP — LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/) LLM01 提示词注入
