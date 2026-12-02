# 批处理 API(Batch API): 5折已成为行业标准

> Mỗi nhà cung cấp dịch vụ chính đều cung cấp API xử lý hàng loạt khác nhau, giảm 50%,周转约 24 小时. OpenAI, Anthropic, Google và đa số các nền tảng đề xuất, bao gồm pháo hoa 批处理档,Trong cùng 批处理, tất cả đều sử dụng cùng một mô hình. Sau khi lưu trữ, chi phí dòng chảy ban đêm giảm xuống còn khoảng 10% của không lưu trữ đồng bộ. Quy tắc rất trực tiếp: nếu có thể chịu đựng sự chậm trễ vài giờ, nên sử dụng xử lý hàng loạt.

**Type:** Learn
**Languages:** Python (标准库，简化批处理与同步成本模拟器)
**Prerequisites:** 阶段 17 · 14（提示词与语义缓存，Prompt & Semantic Caching）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói về OpenAI, Google, Google, 3 loại API xử lý hàng, cùng với 50% giảm giá và 24h 周转保证.
- 计算夜间分类负载叠加批处理与缓存输入的成本,与同步无缓存基线相比――
- Để phân tích tải về giao tiếp, bán giao tiếp, xử lý hàng và giải thích lý do.
- Nhận ra hai rào cản: người dùng mong đợi giao tiếp nhanh hơn 24h, và các giao dịch khác nhau trong các định dạng tệp của các nhà cung cấp dịch vụ dẫn đến sự khác biệt trong mô hình xuất.

## 问题背景 (vấn đề)

团队交付夜间报告生成流水线:50,000 文档,逐一总结、聚类摘要、起草管理层简报──同步运行耗时4小时,每晚2000美元──你听说批处理API──

批处理提供五折,再为全部50k 调用共享的系统提示词启用缓存,账单降至每晚180$,约为基线9%──同流水线,只改三处配置──

批处理 là phương tiện rẻ nhất trong LLM                                                                                                                                                                                                                                                          

## 核心概念 (Phái niệm)

### 三种批处理 API (Tri loại API)

**OpenAI Batch API**Trên truyền tải bao gồm các yêu cầu danh sách JSONL 文件, cam kết 24 giờ trong hoàn thành, thực hành thường khoảng 2-8 giờ.`/v1/batches`❖ đáp ứng các điều kiện lưu trữ nhập khẩu có thể được lắp đặt lưu trữ nhập khẩu định giá.

**Anthropic Message Batches**: 上传 JSONL,24 小时周转,五折――支持 `cache_control`, hiển nhiên viết thư ký, phần trong tự động đọc

**Google Vertex AI Batch Prediction**:输入为 BigQuery hoặc GCS,Gemini 同样约五折,与 Vertex 流水线集成──

### 语义是异步,而非慢(Tầm nghĩa: không đồng bộ, không chậm)

批处理 nghĩa là  đảm bảo 24 giờ trong 24 giờ, không phải  nhất định chi phí 24 giờ. 🏼 điển hình P50 là 2-6 giờ, các nhà cung cấp dịch vụ tại GPU 库存利用率 thiếu hụt cửa sổ thấp nhất điều chỉnh批次.

### 叠加缓存(Số với cache)

50k 文档摘要使用相同的4K 词元系统提示词:

- Đồng步无缓存: 50000 × ($input × 4000 + $sản lượng × 200), theo tỷ lệ hoàn chỉnh.
- Đồng thời có lưu trữ: lần đầu tiên viết sau lưu trữ hệ thống lời khuyên từ, còn lại 49999 lần nhập giá rẻ 10 lần.
- 批处理有缓存: trên cơ sở trên, đọc取和写入再打五折──

批处理 + 缓存约占同步无缓存账单的10%──夜间运行和共享系统提示词的负载都应采用──

### 工作负载分流(Tổ phân tải lao động)

**交互式（Interactive）**: user waiting for response,TTFT 重要,使用同步调用加提示词缓存,不能批处理──

**半交互式（Semi-interactive）**: user submit task, vài phút sau quay lại xem.

**批处理（Batch）**: người dùng muốn 明早或当天结束前拿结果,包括内容流水线、大规模分类、离线分析──始终批处理,并叠加缓存──

常见错误是因为流水线 được sử dụng để sản xuất,就把所有任务归归交互式――生产不是延迟规范,SLA 才是――

### 部分交互性陷(Thạm bẫy tương tác một phần)

Một số chức năng trông giống như giao tiếp, nhưng có thể chờ 5-10 phút. Ví dụ: mang theo báo cáo sức khỏe khách hàng ban đêm, sau khi người dùng nhấp chuột, 10 phút, nhóm cũng có thể làm theo cùng một bước.

应问: 24小时对用户意味着什么?  Nếu câu trả lời là 不会注意到,就批处理

### 输出模式陷(The output-schema trap)

服务商批文件格式不同:

- OpenAI: JSONL, mỗi lần một yêu cầu
- Nhân văn:JSONL, mỗi行一条消息,内嵌响应格式──
- Vertex:BigQuery 表,或含 TFRecord 的 GCS 前──

跨服务商编写一个批处理客户端,需要各服务商适应代码;;宣传多服务商批处理的网关,如Portkey、LiteLLM 某些档位,也只是对原始形式做薄封装;;

### 应记住的数值(Các con số bạn nên nhớ)

- 服务商批处理折扣:输入、输出统一五折。
- 周转 SLA:保证 24 小时,典型P50 为 2-6 小时──
- 批处理加缓存输入:同步无缓存成本约10%
- 分流规则:可接受 24h 延迟时,始终批处理──

```figure
batch-lane-triage
```

## 实际应用( Sử dụng nó)

`code/main.py`计算 50k 文件载荷同步、同步加缓存、批处理、批处理加缓存成本, báo cáo USD và %比省

## 交付成果(Ship It)

本课产 出 `outputs/skill-batch-triager.md` Theo đặc điểm tải, phân chia giao tiếp式、半交互式、批处理并估算节省──

## 练习(Các bài tập)

1. 运行 `code/main.py`◦100k 文档流水线、3K 词元系统提示词、500 词元输出,计算批处理加缓存相对同步基线的节省──
2. Từ những sản phẩm thực tế quen thuộc, chọn ba chức năng, phân biệt tiến hành ba loại phân khúc:
3. Người dùng phàn nàn báo cáo đã mất 3 giờ, đó là phân phối sai lầm hàng loạt, hay thực sự là nhu cầu giao dịch?
4. 批处理回归 SLA 24h, P99 20h, làm thế nào để người dùng giải thích?
5. 计算共享前多长时,批处理加缓存比夜间运行自备备备 GPU 更多便宜.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 批处理 API（Batch API） | “异步折扣” | 五折，24h 周转 |
| JSONL | “批处理格式” | 每行一个 JSON 请求，OpenAI/Anthropic 标准 |
| Message Batches | “Anthropic 批处理” | Anthropic 批处理 API 产品名 |
| Batch prediction | “Vertex 批处理” | Vertex AI 批处理 API 产品 |
| 周转 SLA（Turnaround SLA） | “24h 承诺” | 是保证而非典型值，典型为 2-6h |
| 工作负载分流（Workload triage） | “交互性决策” | 交互式、半交互式、批处理路由决策 |
| 输出模式（Output schema） | “响应格式” | 各服务商 JSONL 布局不同，不可直接移植 |
| 叠加折扣（Stacked discount） | “批处理加缓存” | 两者同时适用时，约为无缓存同步账单 10% |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI Batch API 文档](https://platform.openai.com/docs/guides/batch):JSONL 格式与 `/v1/batches`语义──
- [Anthropic Message Batches 文档](https://docs.anthropic.com/en/docs/build-with-claude/batch-processing):批格式与 `cache_control`交互──
- [Vertex AI Batch Prediction 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/batch-prediction-gemini):Gemini 批处理语义。
- [Finout：2026 年 OpenAI 与 Anthropic API 定价对比](https://www.finout.io/blog/openai-vs-anthropic-api-pricing-comparison)
- [Zen Van Riel：2026 年 LLM API 成本比较](https://zenvanriel.com/ai-engineer-blog/llm-api-cost-comparison-2026/)
