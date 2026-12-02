# 托管 LLM 平台(Chủ sở hữu các nền tảng LLM):Bedrock、Vertex AI、Azure OpenAI

> 三家超大型云服务商 (Hyperscaler) áp dụng ba chiến lược. AWS Bedrock là thị trường mô hình, thông qua cùng một API 提供Claude、Llama、Titan、Stability 和 Cohere.Azure OpenAI 通过OpenAI 独家合作,以及提供专用容量预配吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞吞

**Type:** Learn
**Languages:** Python, TypeScript (标准库，成本与延迟的简化比较器)
**Prerequisites:** 阶段 11（LLM 工程，LLM Engineering）、阶段 13（工具与协议，Tools & Protocols）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra 3 loại chiến lược nền tảng (模型市场,独家合作, Gemini 优先), và cho mỗi loại chiến lược phù hợp với các sản phẩm sử dụng.
- 解释 Azure OpenAI's dự đoán dung lượng đơn vị (PTU) mang lại điều gì, và tại sao ở quy mô 405B, theo yêu cầu, sự chậm trễ thực hiện của Bedrock thường chậm khoảng 25 ms.
- 绘制各平台的FinOps 归因能力图:Bedrock Application Inference Profiles、Vertex 每团队一个项目、Azure 作用域加PTU 预留──
-  viết ra chiến lược của ít nhất hai nhà cung cấp dịch vụ, giải thích tại sao vào năm 2026, khóa một nhà cung cấp sẽ trả giá cao.

## 问题背景 (vấn đề)

Bạn đã chọn sản phẩm Claude 3.7 Sonnet, bây giờ cần cung cấp dịch vụ ntrông. Bạn có thể trực tiếp điều chỉnh API Anthropic, cũng có thể thông qua AWS Bedrock hoặc điều chỉnh mạng.

Một vấn đề sâu sắc hơn là danh sách mô hình. Nếu cùng một sản phẩm cần Claude、Llama 和 Gemini, bạn sẽ không thể mua tất cả các mô hình từ cùng một nơi, trừ khi đầu vào này đồng thời tích hợp Bedrock、Vertex và Azure OpenAI. Các nhà dịch vụ đám mây siêu lớn không thể thay thế lẫn nhau: họ đặt cược khác nhau đối với những người sẽ nắm giữ các mô hình.

Chương trình này có 3 loại cược, cũng như sự khác biệt về sự chậm trễ, sự khác biệt về các nhà cung cấp và các nhà cung cấp.

## 核心概念 (Phái niệm)

### 三种策略 (Ba chiến lược)

**AWS Bedrock**Đây là một hệ thống phân phối và phân phối các mô hình, cung cấp Claude, Llama, Meta, Titan, Stability, và các mô hình khác nhau.

**Azure OpenAI**采用独家合作策略──你可以在Azure 数据中心使用GPT-4 / 4o / 5 / o-series、DALL·E、Whisper,以及OpenAI 模型微调(Fine-tuning)──Azure OpenAI Service目录不包含非OpenAI 模型;这些模型属于独立产品Azure AI Foundry──Azure's judgment is:OpenAI sẽ duy trì vị trí hàng đầu, trong khi khách hàng muốn có được quản lý cấp doanh nghiệp trong mối quan hệ hợp tác cụ thể này──

**Vertex AI**Để đặt Gemini  ở vị trí đầu tiên, các mô hình khác tiếp theo. Nó cung cấp Gemini 1.5 / 2.0 / 2.5 Flash 和 Pro, cũng như mô hình thứ ba của mô hình danh sách Model Garden.

### 规模化部署的延迟差距 (khác biệt độ trễ ở quy mô)

Phân tích nhân tạo tiếp tục tiến hành thử nghiệm chuẩn mực. Trong hiệu quả tương đương Llama 3.1 405B  triển khai,Azure sử dụng PTU đầu từ 延迟(Time to First Token,TTFT) số lượng trung bình khoảng 50 ms,Bedrock trong mô hình chia sẻ theo yêu cầu khoảng 75 ms.

共享按需容量会与其他所有客户的流量竞争,专用容量不会. Nếu thỏa thuận cấp độ dịch vụ sản phẩm (SLA) yêu cầu TTFT của P99 < 100 ms, bạn phải mua Azure PTU hoặc Bedrock Provided Throughput, hoặc chấp nhận biến động dưới dung lượng cố định.

### 预配吞吐量的经济性 (Tương ứng kinh tế thông qua thông qua)

Azure PTU là một bộ tính toán dự phòng. Đối với tải trọng công việc dự đoán, có thể tiết kiệm được khoảng 70% so với mô hình nhu cầu áp suất.

Giá của Bedrock Provided Throughput là mỗi giờ $21-$50, phụ thuộc vào mô hình và khu vực.

Vertex  theo Gemini SKU  bán tải dự định, giá theo mô hình và thay đổi khu vực, công khai tiết lộ ít hơn.

### FinOps 能力: thực sự khác biệt ở đâu

**Bedrock Application Inference Profiles**提供模型市场中最直接归因方式――为一个配置档案添加 `team``product``feature`标签, để tất cả các mô hình được điều chỉnh đều đi qua hồ sơ; CloudWatch có thể phân chia chi phí theo hồ sơ, không cần xử lý sau đó.

**Vertex**Cách phân bổ là mỗi nhóm một dự án, và cho tất cả các tài nguyên thêm thẻ. Bạn sẽ xây dựng nhóm để GCP  dự án, cho mỗi tài nguyên đánh dấu, sử dụng lại BigQuery Billing Export + DataStudio 汇总.

**Azure**Tùy thuộc vào đăng ký hoặc nhóm tài nguyên đóng vai trò được đặt nhãn, và sẽ đặt PTU  dự trữ như một đối tượng chi phí thứ nhất.

总体模式是:Bedrock 原生能力最直接,Vertex 借助BigQuery 最灵活;Azure Nếu không có điểm chôn,成本最不透明──

### 供应商锁定是 2026 年的风险(Lock-in là rủi ro năm 2026)

Khi một mô hình chiếm ưu thế, cam kết chỉ sử dụng một nhà dịch vụ đám mây không có gì khó khăn. Năm 2026, mô hình tiền tuyến hàng tháng đang thay đổi: quý này là Claude 3.7, quý tiếp theo là Gemini 2.5, quý tiếp theo là GPT-5.

Mô hình sử dụng của nhóm thực tế là: sản phẩm quan trọng LLM 调用 ít nhất hai nhà cung cấp dịch vụ.

### Số liệu cư trú, BAA và ngành quản lý dữ liệu (data residency, BAA, và ngành công nghiệp được quy định)

Bedrock: hầu hết các khu vực cung cấp BAA、VPC 端点和防护机制 (các cơ chế bảo vệ), là lựa chọn được chọn thường xuyên trong ngành công nghệ tài chính.
Azure OpenAI: cung cấp HIPAA, SOC 2, ISO 27001 và EU dữ liệu lưu trú, là lựa chọn mặc định của các doanh nghiệp được quản lý.
Vertex: cung cấp HIPAA, GDPR, lưu trữ dữ liệu theo khu vực, cũng như hệ thống quy định của Google Cloud.

三者都满足基本合规清单. 区别在于数据保留策略,日志处理方式,以及滥用监控 (监控滥用监控)

### 应记住的数值(Các con số bạn nên nhớ)

- Azure OpenAI trong tương đương với Llama 3.1 405B, TTFT trung bình là khoảng 50 ms (tận dụng PTU)
- TTFT trung bình của Bedrock 按需模式 là khoảng 75 ms.
- Tấm thông qua được cung cấp trên giường: mỗi đơn vị $21-$50/小时.
- Azure PTU  điểm cân bằng: tỷ lệ sử dụng liên tục khoảng 40-60%。
- Tỷ lệ sử dụng cao trong PTU so với mô hình nhu cầu theo trọng lượng tiết kiệm 70%:

```figure
i4-platform-lanes
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong tổng hợp tải trọng làm việc so sánh ba nền tảng, xây dựng theo nhu cầu và kinh tế của PTU, TTFT 波动 và tỷ lệ chi phí chính xác.

## 交付成果(Ship It)

本课产 出 `outputs/skill-managed-platform-picker.md` nhập vào các mô hình tải trọng, bao gồm các mô hình cần thiết  TTFT SLA  Quá trình sử dụng hàng ngày và yêu cầu quy định, nó sẽ đề xuất nền tảng chính  nền tảng dự trữ, cũng như các chương trình 埋点  FinOps 

## 练习(Các bài tập)

1. 运行 `code/main.py`Đối với mô hình cấp 70B, tỷ lệ sử dụng liên tục đạt được bao nhiêu khi Azure PTU rẻ hơn so với mô hình theo nhu cầu?
2. 产品需要Claude 3.7 Sonnet 和 GPT-4o。设计双服务商部署:各模型部署到哪个云服务商,前端使用什么网关,故障转移策略是什么?
3. Một khách hàng y tế được quản lý yêu cầu BAA, Mỹ-Thương số liệu ở lại, cũng như dưới 100ms P99 TTFT.
4. Bạn thấy trong tháng này Bedrock 账单 tăng lên 4 lần, trong khi lưu lượng không thay đổi. Không sử dụng Profile Inference Application 时, làm thế nào để tìm ra lý do? sử dụng hồ sơ cấu hình cần nhiều thời gian?
5. 阅读Anthropic API 和 Bedrock 定价页面──对于每月100M 词元的Claude 工作负载,直接Anthropic API、Bedrock 按需模式和Bedrock Provided Throughput 哪个更便宜?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Bedrock | “AWS 的 LLM 服务” | 覆盖 Claude、Llama、Titan、Mistral、Cohere 的模型市场 |
| Azure OpenAI | “Azure 的 ChatGPT” | 在 Azure 数据中心提供专属 OpenAI 模型，附带企业级管控 |
| Vertex AI | “Google 的 LLM” | 以 Gemini 为先，并通过 Model Garden 提供第三方模型的平台 |
| 预配吞吐量单位（PTU） | “专用容量” | Provisioned Throughput Unit，预留推理 GPU，按小时计费 |
| Application Inference Profile | “Bedrock 打标签” | 按产品记录成本和用量的带标签配置档案，由 CloudWatch 原生支持 |
| Model Garden | “Vertex 模型目录” | Vertex AI 的第三方模型区域，与 Gemini 分开 |
| 至少两家服务商（Two-provider minimum） | “LLM 冗余” | 每条关键 LLM 路径跨 ≥2 家超大规模云服务商运行的策略 |
| 业务伙伴协议（BAA） | “HIPAA 文书” | Business Associate Agreement，处理受保护健康信息（PHI）所必需，三家均提供 |
| 滥用监控（Abuse monitoring） | “日志监视器” | 服务商对提示词和输出执行安全扫描，企业客户可以退出 |

## 延伸阅读(Vì tiếp tục đọc)

- [AWS Bedrock 定价](https://aws.amazon.com/bedrock/pricing/): quyền lực tỷ lệ表及 Tiêu chuẩn thông qua 定价──
- [Azure OpenAI Service 定价](https://azure.microsoft.com/en-us/pricing/details/azure-openai/):PTU 经济性及费率表
- [Vertex AI 生成式 AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing):Gemini 档位及 Model Garden 附加费用──
- [Artificial Analysis LLM 排行榜](https://artificialanalysis.ai/):跨服务商持续开展延迟与吞吐量基准测试──
- [The AI Journal：AWS Bedrock 与 Azure OpenAI 的 2026 年 CTO 指南](https://theaijournal.co/2026/03/aws-bedrock-vs-azure-openai/): Quản lý quyết định doanh nghiệp
- [Finout：Bedrock、Vertex 与 Azure 的 FinOps 对比](https://www.finout.io/blog/bedrock-vs.-vertex-vs.-azure-cognitive-a-finops-comparison-for-ai-spend):并排比较成本归因机制──
