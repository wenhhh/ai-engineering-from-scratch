# AI 网关(AI Gateways):LiteLLM、Portkey、Kong AI Gateway、Bifrost

> 网关 nằm giữa ứng dụng và nhà cung cấp mô hình, chức năng cốt lõi bao gồm nhà cung cấp đường bộ, trở lại, thử lại, hạn chế dòng, trích dẫn khóa, khả quan và bảo vệ.**LiteLLM**Được sử dụng phần mềm nguồn mở được cấp phép MIT, hỗ trợ hơn 100 nhà cung cấp, khả năng mởAI, nhưng trong khoảng 2000 RPS  xảy ra sự cố, công khai cơ sở trong bộ nhớ chiếm 8 GB, và xảy ra sự cố cấp liên kết; phù hợp nhất với Python ≠ dưới 500 RPS ∞ phát triển và trường hợp nguyên mẫu ∞**Portkey**定位为控制平面,提供防护、PII 脱敏、越狱检查和审计轨迹;2026 年 3 月根据 Apache 2.0 开源,延迟开销为 2040ms,生产档位为每月 $49。**Kong AI Gateway** 基于 Kong Gateway，Kong 自身在相同 12 个 CPU 上的基准表明，它比 Portkey 快 228%，比 LiteLLM 快 859%；价格为每模型每月 $100,Plus 档位最多支持 5 mô hình; đã sử dụng doanh nghiệp của Kong thích hợp cho việc sử dụng.**Bifrost**(Maxim AI) hỗ trợ tự động tái thử, OpenAI  quay lại 429 时可以回归人类――**Cloudflare / Vercel AI Gateway**Các sản phẩm quản lý, không cần vận chuyển, cung cấp các thử nghiệm cơ bản.

**Type:** Learn
**Languages:** Python（标准库，简化的网关路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 16（模型路由）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出七个网关核心功能:路由、回退、重试、限流、密钥、可观测性和防护──
- Tới năm 2026 sẽ có 4 loại mạng lưới: LiteLLM, Portkey, Kong AI, Bifrost, và các trường hợp sử dụng và quy mô của nó.
- 引用 Kong 基准:相比 Portkey 快 228%,相比 LiteLLM 快 859%,并解释 tại sao điều này quan trọng đối với các trường hợp trên 500 RPS.
- 根据数据驻留要求和运维预算, lựa chọn giữa tự quản lý và quản lý được thực hiện.

## 问题(Vấn đề)

Các sản phẩm của bạn sử dụng OpenAI、Anthropic 和自托管 Llama── các nhà cung cấp SDK、错误模型、限流及认证机制 khác nhau── Bạn muốn thực hiện chuyển đổi cố định, ví dụ OpenAI 返回 429 时尝试 Anthropic, đồng thời sử dụng thống nhất lưu trữ dữ liệu、 thống nhất có thể quan sát được và theo dòng thuê.

Trong ứng dụng cấp lặp lại thực hiện những khả năng này, sẽ cho phép mỗi dịch vụ được kết hợp với mỗi nhà cung cấp.

## 概念(The Concept)

### 七项核心功能 (Trong phần 7 tính năng cơ bản)

1. **提供商路由（provider routing）**: sẽ OpenAI、Anthropic、Gemini、自托管模型等等等将 OpenAI、Anthropic、Gemini、自托管模型等等等等将将将一个API 后面──
2. **回退（fallback）**Khi gặp 429 ̊5xx hoặc质量失败, đổi một mục tiêu
3. **重试（retries）**: chỉ số từ chối,并限制尝试次数──
4. **限流（rate limits）**: theo thuê nhà, chìa khóa và mô hình giới hạn lưu lượng.
5. **密钥引用（secret references）**: vận hành khi lấy bằng chứng từ thư ký bảo hiểm, không được đặt trong ứng dụng.
6. **可观测性（observability）**:OTel + GenAI 属性(阶段 17 · 13) + 成本归因──
7. **防护（guardrails）**:PII 脱敏、越狱检测、允许主题过──

### LiteLLM:MIT 开源, sử dụng Python(LiteLLM  MIT OSS, Python)

- 支持100多供应商,兼容 OpenAI,提供路由器配置、回归和基本可观测性──
- Trong Kong 基准中, khoảng 2000 RPS 时出现故障;内存占用8 GB, liên tục tải lên xảy ra cấp联故障──
- Ứng dụng Python                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
- 费用: 开源版 $0;云端有免费档位──

### Portkey:控制平面定位(Portkey  định vị máy bay điều khiển)

- Từ tháng 3 năm 2026 bắt đầu theo Apache 2.0 开源, cung cấp bảo vệ, PII 脱敏、越狱检测和审计轨迹。
- Mỗi yêu cầu chậm bán là 2040ms.
- Với lưu trữ dữ liệu và SLA, mức sản xuất là 49 đô la mỗi tháng.
- Ưu tiên hợp nhất với ngành công nghiệp giám sát và bảo vệ.

### Kong AI Gateway:面向规模化(Kong AI Gateway  chơi quy mô)

- Dựa trên Kong Gateway, sau đây là API 网关产品 trưởng thành, sử dụng lua + OpenResty。
- Kong tự trong tương đương hiệu quả 12 CPU trên cơ sở cho thấy, nó so với Portkey 快 228%, so với LiteLLM 快 859%
- Giá: 100 đô la mỗi tháng, cộng với 5 mô hình.
- Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu: Ưu tiên: Ưu: Ưu tiên: Ưu độ: Ưu tiên:

### Bifrost ((Max AI)

- 支持自动重试和可配置退避──
- OpenAI  quay lại 429 时回归到人类, là một quy trình cấu hình điển hình.
- 较新商业产品──

### 托管边缘网关(Cloudflare AI Gateway / Vercel AI Gateway)

- 托管, không cần vận chuyển, cung cấp cơ bản thử nghiệm và có thể quan sát được.
- Ứng dụng JavaScript  ứng dụng Ứng dụng JavaScript Ứng dụng JavaScript Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng
- 防护与流量有限能力 Kong/Portkey có giới hạn

### 自托管与托管(Tự lưu trữ vs quản lý)

Các sản phẩm tiêu dùng thường được chọn tùy chọn tùy chọn tùy chọn, như LiteLLM, Portkey, Open Source Edition hoặc Kong.

### 延迟预算

- LiteLLM: điển hình mở bán 515ms.
- Khóa cổng: 2040ms
- Kong: Kế hoạch bán hàng 38ms.
- Cloudflare/Vercel:  3ms, được lợi ích cho biên giới triển khai.

网关延迟直接叠加到首词元延迟(TTFT)。若 SLA 要求 TTFT P99 <100ms,选择 Kong 或 Cloudflare;若 P99 <500ms,则任一种都可以──

### 限流语义很重要(Tỷ lệ giới hạn ngữ nghĩa vấn đề)

简单令牌桶(token-bucket) phù hợp với kích thước trung bình. 多租户需要滑动窗口.

### 网关、可观测性与路由可以组合(Gateway + observability + routing compose)

阶段 17 · 13(可观测性) 、16(模型路由) 和 19(网关) trong môi trường sản xuất thuộc về cùng một tầng.

### 应记住的数字(Các con số bạn nên nhớ)

- LiteLLM: Khoảng 2000 RPS 时出现故障,内存占占用8 GB.
- Portkey:开销 2040ms; từ năm 2026 年 3 月起使用Apache 2.0。
- Kong:比 Portkey 快 228%,比 LiteLLM 快 859%
- Kong 定价: mỗi mô hình mỗi tháng $100,Plus 档位最多 5 个.
- Cloudflare/Vercel: 边缘开销 13ms

```figure
mx-gateway-fallback
```

## 动手使用(Tận dụng nó)

`code/main.py`Trong khi nhập 429/5xx  lỗi, mô phỏng qua 3 nhà cung cấp các đường kết nối và quay lại, báo cáo chậm trễ, tỷ lệ thử lại và tỷ lệ quay lại.

## 交付成果(Ship It)

本课产 出 `outputs/skill-gateway-picker.md` Nó dựa trên quy mô, vận hành, yêu cầu và dự kiến ngân sách

## 练习(Các bài tập)

1. 运行 `code/main.py`, configure OpenAI→Anthropic→自托管的回退链──提供商错误率为5%
2. SLA của bạn  yêu cầu TTFT P99 <320ms, trong khi mô hình tự nó ở P99 dưới thực tế chậm trễ đã đạt đến 300ms.
3. 医疗客户要求自托管、PII 脱敏和审计──选择 Portkey 开源版或 Kong──
4. So sánh LiteLLM với Kong: Đội ngũ nên đạt được RPS lên hạn thời gian di chuyển?
5. Đối với nhiều thuê nhà SaaS  thiết kế chiến lược giới hạn, bao gồm freefile, thử nghiệmfile và thanh toánfile.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 网关（Gateway） | “API 代理” | 位于应用和提供商之间的进程 |
| LiteLLM | “MIT 许可的那个” | Python 开源产品，支持 100 多家提供商，2K RPS 时出现故障 |
| Portkey | “防护网关” | 控制平面与可观测性，Apache 2.0 |
| Kong AI Gateway | “适合大规模的那个” | 基于 Kong Gateway，在基准中领先 |
| Bifrost | “Maxim 的网关” | 重试及 Anthropic 回退方案 |
| Cloudflare AI Gateway | “边缘托管” | 部署在边缘的托管网关，无需运维 |
| PII 脱敏（PII redaction） | “数据清洗” | 发给模型前，用正则表达式与命名实体识别（NER）遮蔽信息 |
| 越狱检测（Jailbreak detection） | “提示词注入防护” | 对用户输入运行分类器 |
| 审计轨迹（Audit trail） | “合规日志” | 每次 LLM 调用的不可变记录 |
| 令牌桶（Token-bucket） | “简单限流” | 通过补充令牌控制速率 |
| 滑动窗口（Sliding-window） | “精确限流” | 基于时间窗口的限流器，公平性更好 |

## 延伸阅读(Vì tiếp tục đọc)

- [Kong AI Gateway 基准测试](https://konghq.com/blog/engineering/ai-gateway-benchmark-kong-ai-gateway-portkey-litellm)
- [TrueFoundry：2026 年 AI 网关对比](https://www.truefoundry.com/blog/a-definitive-guide-to-ai-gateways-in-2026-competitive-landscape-comparison)
- [Techsy：2026 年主流 LLM 网关工具](https://techsy.io/en/blog/best-llm-gateway-tools)
- [LiteLLM 的 GitHub 仓库](https://github.com/BerriAI/litellm)
- [Portkey 的 GitHub 仓库](https://github.com/Portkey-AI/gateway)
- [Kong AI Gateway 文档](https://docs.konghq.com/gateway/latest/ai-gateway/)
