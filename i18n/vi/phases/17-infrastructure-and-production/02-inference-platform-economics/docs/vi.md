# 推理平台经济性(Inference Platform Economics):Tình ảnh lửa,Tất cả nhau,Baseten,Modal,Replicate,Anyscale

> Thị trường suy nghĩ năm 2026 không còn chỉ thuê GPU  thời gian, mà còn phân chia thành các chip định chế.$1/小时；$4B ước tính và mỗi ngày 10T + 词元 xử lý quy mô, theo quy mô động mô đã được thực hiện.$300M 的 E 轮融资，估值 $5B。竞争定位很明确:Tuyết lửa 优化延迟,Together 优化模型目录广度,Baseten 打磨企业级体验,Modal 优化 Python 原生开发者体验(Developer Experience,DX),Replicate 扩展多模态覆盖,Anyscale 优化分布式 Python。本课提供一个可以交给创始人的选矩阵──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，单次调用经济性的简化比较器)
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台，Managed LLM Platforms）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra 3 loại phân phân thị trường:
- 解释 tại sao  theo từ API 定价会向服务引擎的成本曲线收, chứ không phải向硬件成本曲线收──
- 计算至少三家服务商的实际单请求成本,并解释何时按分钟计费 (BASETEN,MODAL)比按词元计费划算――
- Để xác định tải trọng làm việc chọn phù hợp của nền tảng mặc định: không máy chủ突发流量、稳定高吞吐、微调变体或多模态。

## 问题背景 (vấn đề)

Bạn đã đánh giá nền tảng quản lý của các nhà dịch vụ đám mây siêu lớn, quyết định cần định vị trí chuyên hơn, nhanh hơn các nhà dịch vụ: Fireworks  theo đuổi sự chậm trễ, cùng nhau  theo đuổi sự bao phủ rộng, dựa trên mô hình điều chỉnh nhỏ. Hiện có sáu lựa chọn thực tế, nhưng tính chất của trang định giá khác nhau: Fireworks  theo$/M 词元，Baseten 按 $/分钟,Modal 按 $/秒，Replicate 按 $/次预测──不建立工作负载模型,就无法直接比较──

Hơn nữa, các mô hình kinh doanh sau mỗi định giá cũng khác nhau. Fireworks trên chia sẻ GPU trên chạy tự phát triển động cơ FireAttention, từ tỷ lệ phí phản ánh đường cong sử dụng của nó.

Bài học này được xây dựng trên 6 nền tảng, mô tả từng trường hợp nào họ thắng.

## 核心概念 (Phái niệm)

### 三种细分市场(Ba phân đoạn)

**定制芯片（Custom silicon）**:Groq(LPU)、Cerebras(WSE)、SambaNova(RDU)。 tốc độ giải mã của cùng mô hình thường cao hơn GPU 集群快 5-10 lần。 mỗi từ giá cao hơn(2025 năm cuối Groq của Llama-70B 约为 $0.99/M), nhưng trong bối cảnh nhạy cảm chậm không có đối thủ nào.

**GPU 平台（GPU platforms）**:Baseten、Together、Fireworks、Modal、Anyscale──运行在NVIDIA GPU 上(2026年为H100、H200、B200),有时也使用 AMD──它们位于裸 GPU 租(RunPod、Lambda) 与超大规模云托管服务(Bedrock) 之间──

**API 优先模型市场（API-first marketplaces）**:Replicate、DeepInfra、OpenRouter、Fal。目录广泛,按预测或按秒付费, nhấn mạnh尽快完成首次调用。

### Fireworks:优化延迟的 GPU 平台(Fireworks  nền tảng GPU tối ưu hóa độ trễ)

- Sử dụng tự phát triển FireAttention 引擎, tuyên truyền trong tương đương hiệu quả配置下延迟降至 vLLM 的四分之一.
- 面向非交互工作负载批处理档位, giá khoảng 50% của không máy chủ档位
- Mô hình nhỏ và mô hình cơ bản sử dụng cùng một mức phí dịch vụ, so với các nhà cung cấp dịch vụ tăng giá LoRA, đó là sự khác biệt thực chất.
- Trung năm 2026: Giá thuê GPU theo nhu cầu từ ngày 1 tháng 5 năm 2026 tăng lên $1/小时, lượng lớn sử dụng có thể đàm phán giá bán hàng.
- 财务信号: ước tính 4B USD, xử lý hàng ngày 10T+ 词元。

### Cùng nhau:优化覆盖广度(Tất cả nhau  tối ưu hóa chiều rộng)

- 提供200+ 模型, bao gồm cả các mô hình nguồn mở được kết nối trong vài ngày phát hành trên游.
- Tương tự LLM 模型比 Replicate 便宜 50-70%;其AI Native Cloud定位重量与目录广度──
- Thông qua cùng một API cung cấp các khuyến nghị, điều chỉnh và đào tạo.

### Baseten:打磨企业级体验(Baseten  doanh nghiệp-phấn đấu-được tối ưu hóa)

- Truss 框架: sử dụng cùng một mô hình gói gói đơn giản dựa trên khóa và dịch vụ cấu hình.
- GPU từ T4  bao gồm đến B200, theo chi phí phút, và cung cấp các biện pháp giảm lạnh khởi động hợp lý.
- 提供 SOC 2 Type II, có khả năng HIPAA 就绪能力, là lựa chọn phổ biến của ngành công nghệ tài chính và y tế.
- 估值 $5B，于 2026 年 1 月完成 E 轮融资（来自 CapitalG、IVP、NVIDIA 的 $300M) 

### Modal:优化 Python 原生体验(Modal  Python bản địa tối ưu hóa)

- Sử dụng Python 实现基础设施即代码(Infrastructure as Code)`@modal.function(gpu="A100")`装饰器,即可用一条命令部署。
- 按秒计费──预热后冷启动为 2-4s,小模型低于1s──
- Năm 2025$1.1B 估值完成 $87M của B 轮融资. Trong cuộc khảo sát độc lập, các nhà phát triển đạt điểm số cao nhất.

### Tái lặp:多模态覆盖广度(Tái lặp  chiều rộng đa phương thức)

- Theo dự đoán, là nền tảng mặc định của mô hình hình ảnh, video và âm thanh.
- 具集成生态, bao gồm Zapier、Vercel 和 CMS 插件──
- LLM Mỗi từ tỷ lệ phí cạnh tranh yếu, nhưng nhiều mô hình phân loại chiếm ưu thế.

### Anyscale:Ray 原生 ((Anyscale  Ray-native)

- Dựa trên Ray Construction, RayTurbo là một công cụ tư vấn chuyên dụng của Anyscale, với vLLM 竞争.
- 工作负载, trong đó suy luận chỉ là một phần trong biểu đồ tính toán lớn hơn.
- 提供托管 Ray 集群, với Ray AIR 和 Ray Serve 紧密集成──

### 按词元与按分钟:各自何时胜出(Per-token versus per-minute  khi mỗi người thắng)

工作负载对延迟不敏感且流量突发时,按元计费合理,因为 chỉ trả cho thực tế sử dụng.

粗略规则是: GPU chuyên dụng 持续利用率超过约30% 时,按分钟计费(Baseten、Modal) bắt đầu so với按词元计费(Fireworks、Together) 划算。 thấp hơn mức này,按词元更好,因为不用为空付费。

### Động cơ tự phát triển là cái cống thật sự.

Các nền tảng trên vLLM và SGLang đều tuyên bố có động cơ tự phát triển, ví dụ như FireAttention, RayTurbo và Baseten 推理── những tuyên bố này có màu sắc tiếp thị.

### 应记住的数值(Các con số bạn nên nhớ)

- Giá thuê GPU pháo hoa từ năm 2026 1 tháng 5 ngày tăng lên $1/小时──
- Vũ khí pháo hoa 宣称:等效配置下延迟降至vLLM 的四分之一──
- Cùng với LLM 价格比 低50-70%
- Baseten 估值 $5B（2026 年 1 月 E 轮，融资 $300M) 
- Định giá trị vốn  ước tính $1.1B ((2025 năm B 轮) ⋅
- Tỷ lệ sử dụng liên tục vượt quá khoảng 30% , theo phút tính phí thắng theo từ tính phí.

```figure
cost-per-token
```

## 实际应用( Sử dụng nó)

`code/main.py`Dựa trên tải trọng công việc tổng hợp, mô hình giá cả qua 6 nhà cung cấp dịch vụ, báo cáo chi phí đô la hàng ngày và chi phí thực tế cho mỗi triệu đô la đô la đô la.

## 交付成果(Ship It)

本课产 出 `outputs/skill-inference-platform-picker.md`❖ Theo các tác phẩm tải trọng, SLA và ngân sách, chọn ra các nền tảng chính để đưa ra các quyết định,并指明次优选择――

## 练习(Các bài tập)

1. 运行 `code/main.py`△ Trong một khối H100 上运行 70B 模型时, tỷ lệ sử dụng liên tục đạt bao nhiêu,Baseten(按分钟)比烟花(按词元)划算?自行推导交点,与经验规则比较。
2. 产品 cung cấp hình ảnh tạo, trò chuyện và chuyển ngữ văn bản.
3. Các pháo hoa cho mô hình chính của bạn 价格 $1/小时. Nếu 40% lưu lượng chuyển sang hạng xử lý hàng loạt, hãy xây dựng mô hình tác động hỗn hợp.
4. Được giám sát khách hàng yêu cầu SOC 2 Type II, HIPAA và GPU chuyên dụng.
5. So sánh Llama 3.1 70B trong pháo hoa 无服务器、Together 按需、Baseten 专用和复制 API 上每1000次预测的成本──每天10次预测时谁最便宜?每天10,000次呢?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 定制芯片（Custom silicon） | “非 GPU 芯片” | Groq LPU、Cerebras WSE、SambaNova RDU，针对解码优化 |
| FireAttention | “Fireworks 引擎” | 自研注意力内核，宣传延迟降至 vLLM 的四分之一 |
| Truss | “Baseten 的格式” | 模型封装清单，包含依赖、密钥和服务配置 |
| 按词元（Per-token） | “API 定价” | 按消耗词元收费，不为空闲付费 |
| 按分钟（Per-minute） | “专用资源定价” | 按 GPU 的实际占用时长收费，高利用率时占优 |
| 按预测（Per-prediction） | “Replicate 定价” | 按模型调用收费，常见于图像和视频 |
| RayTurbo | “Anyscale 引擎” | Ray 上的专有推理引擎，在 Ray 集群上与 vLLM 竞争 |
| 批处理档位（Batch tier） | “五折” | 低费率的非交互队列，常见于 Fireworks 和 OpenAI |
| 微调模型按基础费率计费（Fine-tuned at base rate） | “Fireworks LoRA” | LoRA 请求按基础模型费率收费，是差异化能力 |

## 延伸阅读(Vì tiếp tục đọc)

- [Fireworks 定价](https://fireworks.ai/pricing)Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa: Từ khóa:
- [Baseten 定价](https://www.baseten.co/pricing/):分钟费率、承诺容量、企业档位──
- [Modal 定价](https://modal.com/pricing):GPU 秒级费率与免费档位──
- [Together AI 定价](https://www.together.ai/pricing): mô hình danh mục và từ ngữ tỷ lệ:
- [Anyscale 定价](https://www.anyscale.com/pricing):RayTurbo và quản lý giá Ray
- [Northflank：Fireworks AI 替代方案](https://northflank.com/blog/7-best-fireworks-ai-alternatives-for-inference):Bước xem xét:
- [Infrabase：2026 年 AI 推理 API 服务商](https://infrabase.ai/blog/ai-inference-api-providers-compared): dịch vụ thương mại格局。
