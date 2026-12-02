# 安全:密钥、API 密钥轮换、审计日志与防护(Tự an  Bí mật, API Key Rotation, Quý nhật ký kiểm toán, Guardrails)

> Sử dụng tập trung bảo hiểm khoai khoai, chẳng hạn như HashiCorp Vault、AWS Secrets Manager、Azure Key Vault, loại bỏ chia sẻ chia sẻ. Không cần phải đặt chứng chỉ vào các tập tin cấu hình, các bản kiểm soát trong các tập tin môi trường hoặc bảng điện tử. Sử dụng ưu tiên IAM 角色而非静态密钥,CI/CD sử dụng OIDC。AI 网关模式 là giải pháp năm 2026: ứng dụng → 网关 → 模型提供商,网关在运行时从保险库获取证据. 在保险库中,在几分钟内, tất cả các ứng dụng đều có thể có được giá trị mới, không cần tái triển khai, cũng không cần phải có 问谁有新密钥.`api.openai.com``api.anthropic.com`Như vậy, ngăn chặn tất cả các lưu lượng các nhà máy khác. Sự kiện cảnh báo năm 2026 là cuộc tấn công chuỗi cung ứng của Vercel: kẻ tấn công đã sử dụng tài liệu CI / CD bị tấn công, ăn cắp hàng ngàn biến đổi môi trường của các khách hàng.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 PII 清洗器与审计日志写入器）
**Prerequisites:** 阶段 17 · 19（AI 网关），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出四种密钥管理反模式: phiên bản kiểm soát trong các tệp định cấu hình, mã hóa môi trường biến đổi, bảng điện tử, khóa tĩnh, và chỉ ra các thay thế.
- 解释 AI 网关 từ bảo hiểm thư viện lấy bằng chứng của mô hình, vì sao là 2026 năm sản xuất tiêu chuẩn.
- 实现一致性令牌化的 PII 清洗器, cùng giá trị được映射为同占位符, để giữ ngữ义──
- 指出 2026 năm Vercel  chuỗi cung ứng sự kiện, cũng như những lời khuyên của nó đối với CI / CD 凭据安全管理.

## 问题(Vấn đề)

实习生提交含有API 密钥的 `.env`, sau đó nhanh chóng xóa đi. Nhưng chìa khóa đã vào Git  lịch sử, GitGuardian 扫描 phát hiện ra nó.

Mặt khác, user提示词包含我的社会安全号码(SSN) là 123-45-6789,并被发送到OpenAI──你签订了业务合作协议──BAA,但内部策略要求转发前遮蔽PII,你却没有做到──

Mặt khác, các chương trình LLM Pod trong nhóm EKS có thể truy cập bất kỳ máy chủ Internet nào.

LLM  dịch vụ an ninh phải xử lý ba hướng này và sau khi xảy ra chứng minh: chứng minh hỗ trợ bảo hiểm kệ  PII  tẩy rửa 网络出站过, cũng như như như chứng minh chuỗi kiểm toán nhật ký.

## 概念(The Concept)

### 集中式保险库与 IAM 角色获取(Centralised vault + IAM-role pull)

**保险库（vault）**: HashiCorp Vault、AWS Secrets Manager、Azure Key Vault、GCP Secret Manager, như một nguồn tin duy nhất.

**IAM 角色（IAM role）**: ứng dụng hoặc mạng关 thông qua bản IAM nhận dạng, chứ không phải là khóa tĩnh.

**AI 网关模式（AI-gateway pattern）**: 网关在请求时从保险库获取 `OPENAI_API_KEY` Trong bảo hiểm kho lưu chuyển, lần sau yêu cầu được lấy chìa khóa mới, không cần tái triển khai

### 轮换周期 ≤90 天(Chính sách quay ≤ 90 ngày)

适用于 tất cả các API 密钥、保险库根令牌和CI/CD 凭证──尽可能自动轮换; chuyển động thủ công phải ghi lại và theo dõi──

### 密钥扫描(làm quét bí mật)

- **TruffleHog**: đối với việc nộp đơn sử dụng biểu hiện chính thức
- **GitGuardian**: sản phẩm thương mại, tỷ lệ xác định cao
- **Gitleaks**: Open Source, trong CI hoạt động

Mỗi lần gửi đều chạy.

### 零信任安全安排 (nước không tin tưởng)

- 所有账户要求多因素认证 (MFA)
- 通过 SAML/OIDC 实现单点登录(SSO) 』
- Sử dụng RBAC dựa trên vai trò hoặc dựa trên thuộc tính ABAC, thực hiện kiểm soát truy cập chi tiết.
- Sử dụng lệnh ngắn hạn, theo giờ và không theo giờ.
- Chuẩn bị thiết bị an toàn, chỉ cho phép kích hoạt thiết bị của công ty.

### PII / PHI 清洗(PII / PHI rửa)

提示词 rời khỏi cơ sở hạ tầng前:

1. 执行实体识别,可用空间NER、Presidio或商业产品──
2. 遮蔽匹配实体:`"My SSN is 123-45-6789"`→ `"My SSN is [SSN_TOKEN_A3F]"`,即将号码替换为占位符.
3. Một致性令牌化(Mesh 方法): cùng giá trị映射为同一占位符,让 LLM 保留关系──
4. 可选地对 LLM 响应执行反向映射──

静态正则过器识别基本模式,NER 能识别更多,应组合使用──

### 输入与输出防护(Input + output guardrails)

输入: ngăn chặn đã biết越狱和禁止主题, theo giới hạn người dùng.

输出: sử dụng các khóa phơi bày chính thức, ví dụ như API 密钥模式、拒答上下文中的电子邮件模式, tái sử dụng phân loại器检查策略违规──

### 网络出站允许列表(Quảng cáo xuất mạng)

LLM 服务位于专用子网:
- 允许列表:`api.openai.com``api.anthropic.com`、向量数据库端点、保险库端点──
- 其他所有目标: bỏ rơi
- Sử dụng DNS chỉ cho phép phân tích tên trong danh sách, tránh DNS 道外传──

### 审计日志(Log kiểm toán)

Đối với mỗi LLM 调用保留不可变日志, bao gồm:
- Thời gian.
- Người dùng và người thuê:
- 提示词哈希, vì sự riêng tư không ghi lại 提示词.
- 模型与版本──
- 词元数量──
- 成本.
- 响应哈希.
- Bất cứ tình huống nào.

按监管要求保留:SOC 2 为 1 năm,HIPAA 为 6 năm.

### 2026 年 Vercel 事件(Vụ vụ Vercel năm 2026)

供应链攻击利用被侵攻的CI/CD凭证,窃取数千客户部署的环境变量──教训是:CI/CD凭证应根据生产凭证待待,存入保险库,严格限制权限范围,并频繁轮换──

### 应记住的数字(Các con số bạn nên nhớ)

- Chuyển đổi chu kỳ:≤90 天。
- Mỗi lần gửi: TruffleHog / GitGuardian / Gitleaks
- Vercel 2026:CI/CD 凭据被攻破 → Số ngàn khách hàng của môi trường biến đổi rò rỉ.
- 审计日志保留:SOC 2 = 1 năm,HIPAA = 6 năm.

```figure
i4-vault-rotation
```

## 动手使用(Tận dụng nó)

`code/main.py`实现带一致性令牌化简化 PII 清洗器, cũng như chỉ thêm 审计日志.

## 交付成果(Ship It)

本课产 出 `outputs/skill-llm-security-plan.md` Nó dựa trên phạm vi giám sát và tình trạng hiện tại, quy hoạch chuyển dịch bộ bảo hiểm, máy rửa, chiến lược và nhật ký kiểm toán.

## 练习(Các bài tập)

1. 运行 `code/main.py`, gửi hai trích dẫn cùng một SSN của lời khuyên, xác nhận hai nhận được cùng một vị trí.
2. Để triển khai chiến lược thiết kế mạng phát triển của EKS trên vLLM, nó cần phải sử dụng OpenAI、Anthropic 和 Weaviate.
3. Bạn đã tìm thấy chìa khóa trong lịch sử hai năm trước.
4. 审计日志 mỗi ngày tăng trưởng 10 GB。 thiết kế giữ giữ phân tầng: nhiệt层 30 天、温层 12 个月、 lạnh层 6 năm。
5. 论证反向令牌化,即将真实值替换回 LLM 响应,相比保留可见占位符,是否值得增加复杂性──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 保险库（Vault） | “密钥存储” | 集中式凭据管理服务 |
| IAM 角色（IAM role） | “基于身份认证” | 应用承担的角色，返回短期凭据 |
| CI/CD 的 OIDC（OIDC for CI/CD） | “云签发令牌” | CI 中不用静态密钥，通过 OIDC 建立身份 |
| TruffleHog / GitGuardian / Gitleaks | “密钥扫描器” | 提交时检测密钥 |
| RBAC / ABAC | “访问控制” | 基于角色与基于属性的控制 |
| PII 清洗（PII scrubbing） | “数据遮蔽” | 移除敏感实体或将其令牌化 |
| 一致性令牌化（Consistent tokenization） | “稳定占位符” | 同一值每次映射为同一令牌 |
| Mesh 方法（Mesh approach） | “Mesh 令牌化” | 保留语义的令牌化模式 |
| 出站允许列表（Egress whitelist） | “出站白名单” | 仅可访问获准域名 |
| 审计日志（Audit log） | “不可变历史” | 用于合规的仅追加记录 |

## 延伸阅读(Vì tiếp tục đọc)

- [Doppler：高级 LLM 安全](https://www.doppler.com/blog/advanced-llm-security)
- [Portkey：通过密钥引用管理 LLM API 密钥](https://portkey.ai/blog/secret-references-ai-api-key-management/)
- [Datadog：LLM 防护最佳实践](https://www.datadoghq.com/blog/llm-guardrails-best-practices/)
- [JumpServer：2026 年密钥管理最佳实践](https://www.jumpserver.com/blog/secret-management-best-practices-2026)
- [Microsoft Presidio](https://github.com/microsoft/presidio):PII 检测和匿名化。
- [HashiCorp Vault 文档](https://developer.hashicorp.com/vault/docs)
