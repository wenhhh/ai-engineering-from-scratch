# 多区域 LLM 服务与 KV 缓存局部性(Multi-Region LLM Serving và KV Cache Locality)

> 轮询负载均衡(Round-robin load balancing) sẽ trực tiếp gây thiệt hại có缓存 của LLM 推理。 yêu cầu không rơi đến các nút trước của nó, phải trả đầy đủ phí dự trữ: P50 của P50 提示词约800 ms,缓存中则约80 ms。2026 năm sản xuất mô hình là缓存感知路由器(Rust 实现的 VLLM Router、llm-d router), tiêu thụ KV 缓存事件,前哈希匹配路由。 nghiên cứu gần đây GORGO sẽ chuyển sang mạng lưới xuyên khu vực chậm trễ rõ ràng bằng các tuyến đường.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化前缀缓存感知路由模拟器)
**Prerequisites:** 阶段 17 · 04（vLLM 服务，vLLM Serving）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 轮询均衡为何破坏缓存推理,并量化 TTFT 代价──
- 绘制缓存感知路由器:输入 KV 缓存事件,算法为前哈希匹配,平局时按GPU利用率选择──
- Nói ra nguyên nhân gây ra 32% LLM  thảm họa thất bại, đó là thiếu phân từ tài liệu hoặc định lượng định vị,并列出三条灾难文件清单.
- 区分商业跨区域服务(Bedrock CRI、GKE Multi-Cluster Gateway) với KV 感知路由──

## 问题背景 (vấn đề)

服务运行至美国东部-1 美国西部-2 欧盟西部-1,前面放弃轮询 ALB――生产前缓存命中率降至8%,TTFT P50 增至三倍,vLLM 日志显示每请求都承担完整预填成本――

轮询适合无状态服务, nhưng LLM 推理天生有状态,KV 缓存编码了模型见过的内容――盲目路由就是路由到错误缓存――

Một vấn đề khác là kế hoạch dự phòng thảm họa. Đội ngũ sẽ chuyển tải trọng của mô hình qua khu vực dự trữ đến S3, sau khi khu vực cố cố gắng chuyển đổi, bản sao từ chối khởi động. Bạn quên tokenizer.json、 định lượng cấu hình và RoPE 缩放配置 trong một cái khác không đồng bộ.

Các dịch vụ LLM đa khu vực là vấn đề về sự hoàn chỉnh của dự phòng, đường dẫn và dự phòng thảm họa, chứ không chỉ là vấn đề về cân bằng tải trọng.

## 核心概念 (Phái niệm)

### 缓存感知路由(Cache-aware định tuyến)

带提示词的请求到达后,路由器对前,例如前512词元,计算哈希,并询问副本是否缓存该前──副本在分配、淘汰块时通过发布/订阅通道发布 KV 缓存事件──路由器选匹配副本;无人匹配则根据GPU利用率决定──

**vLLM Router**(Rust,2026 sản xuất-stack): 订阅 `kv.cache.block_added`事件,维护前哈希到副本的索引,以 $O(1)$查找路由;未命中则选择最短队列──

**llm-d router**: tương tự,Kubernetes nguyên sinh, thông qua ControlPlane API 发布事件──

**SGLang RadixAttention**(阶段 17 · 06) là cơ chế đối phó bên trong của bản thân,跨副本路由严格位于其上游──

### Số (năm)

H100 上 Llama 3.3 70B FP8,2K 词元提示词的 TTFT P50:
- 缓存命中,同副本且前驻留: khoảng 80 ms。
- 缓存未命中, lạnh trước: khoảng 800 ms。

相差 10 倍──跨副本前缓存命中率 60-80% 时,能以 N 副本容量接近单副本性能;只有10% 时,则接近朴素扩容──

### 跨区域的新约束:网络延迟(Trong khu vực có một hạn chế mới  độ trễ mạng)

区域间往返时间 (RTT):
- US-East-1  US-West-2: khoảng 65 ms。
- US-East-1  eu-West-1: khoảng 75 ms。
- US-East-1  ap-southeast-1: khoảng 220 ms。

Nếu sẽ có một khu vực đông-sô-đầu-đầu-đối-sô-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đối-đ`prefill_time + network_latency`, và không chỉ tối thiểu hóa quá trình lấp đầy trước.

### 商业跨区域推理无法解决这个问题(Tài khoản "tranh vùng" thương mại không giúp ích ở đây)

AWS Bedrock cross-region inference trong capacity紧张时自动将请求路由到其他区域, tối ưu hóa là khả dụng thay vì TTFT, sẽ được coi là hộp đen.

Ngay cả khi sử dụng các dịch vụ này, vẫn cần áp dụng các bộ xử lý cảm giác dự trữ.

### 灾备完整性: 32% 的缺文件问题(DR vệ sinh  32% vấn đề file bị mất)

2026 năm được trích dẫn rộng rãi thống kê là: 32 phần trăm LLM 灾备失败, xuất phát từ đội dự trữ quyền trọng lượng quên:

- `tokenizer.json`Hoặc`tokenizer.model`
- 量化配置:`quantize_config.json`、AWQ 缩放因子、GPTQ 零点。
- 模型专用配置:RoPE 缩放、注意力掩码、聊天模板──
- 引擎配置:`vllm_config.yaml`、采样默认值、LoRA 适配器清单──

修复是至少包含三项的灾备文件清单:

1. HF 模型仓库全部文件:权重、配置、分词器──
2. 引擎专用服务配置──
3. 部署清单:K8s YAML、Dockerfile、依赖锁文件──

Ngoài ra, mỗi mùa tiến hành các cuộc tập trận dự phòng. JPMorgan 2024 năm 11 tháng 1 Mỹ-thái - 1 cuộc tập trận sẽ phục hồi trong 22 phút, vì các thủ công đã tập trận.

### 数据驻留是独立约束 (Dữ liệu cư trú là orthogonal)

欧盟客户受保护健康信息 (PHI) không thể rời khỏi EU. Nếu bộ nhớ cảm giác được chuyển giao để phù hợp, sẽ gửi yêu cầu đến phía đông Mỹ-1, bất kể TTFT  cải thiện nhiều như thế nào, đều vi phạm GDPR.

### 应记住的数值(Các con số bạn nên nhớ)

- 2K 提示词缓存命中与未命中的 TTFT 差距约10倍:80 ms与800 ms──
- 美国与欧盟区域间 RTT: khoảng 75 ms。
- 32% 灾备失败缺少分词器或量化配置──
- JPMorgan 2024 年 11 月 us-east-1 故障转移:22 分钟,SLA 为 30 分钟.

```figure
cache-aware-router
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong nhiều khu vực tải về mô phỏng quét vòng, cảm giác lưu trữ trong khu vực, cảm giác lưu trữ toàn diện, báo cáo tỷ lệ dự định, TTFT P50/P99 và tính toán xuyên khu vực.

## 交付成果(Ship It)

本课产 出 `outputs/skill-multi-region-router.md` Theo khu vực  quy định cư trú và SLA   quy trình thiết kế

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ RTT là 75 ms 时,提示词多长,跨区域路由才优于仅本地路由?
2. Tỷ lệ trung bình tồn tại giảm từ 70% xuống còn 12%, chẩn đoán ba nguyên nhân có thể, và đưa ra danh sách xác nhận các nguyên nhân khác nhau.
3. Để vLLM 上带 5 个 LoRA 适配器的 70B AWQ 模型设计灾备清单,列出每个文件和配置──
4. Đối với TTFT SLO  nghiêm ngặt các dịch vụ tài chính và công nghệ, liệu việc đưa ra các biện pháp cho các khu vực có đủ không?
5. Paris yêu cầu phù hợp với chúng ta-thương-1 前, có phải đường từ quá khứ?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 缓存感知路由（Cache-aware routing） | “智能负载均衡” | 按前缀哈希匹配，路由到持有 KV 缓存的副本 |
| KV 缓存事件（KV-cache events） | “缓存发布订阅” | 副本发布块增加/淘汰事件，路由器建立索引 |
| 前缀哈希（Prefix hash） | “缓存键” | 前 N 词元的哈希，供路由器查找 |
| GORGO | “跨区域路由研究” | arXiv 2602.11688，将网络延迟显式纳入目标 |
| 跨区域推理（Cross-region inference） | “Bedrock CRI” | AWS 产品，处理可用性故障转移，不感知 TTFT |
| 灾备清单（DR manifest） | “备份列表” | 恢复所需全部文件，而不只是权重 |
| 数据驻留（Data residency） | “GDPR 边界” | 哪些区域可看到用户数据的法律约束 |
| 往返时间（RTT） | “来回耗时” | 网络延迟，美国至欧盟 75 ms，至亚太 220 ms |
| LLM 感知负载均衡（LLM-aware LB） | “缓存命中负载均衡” | 作为产品类别的缓存感知路由器 |

## 延伸阅读(Vì tiếp tục đọc)

- [BentoML：多云与跨区域推理](https://bentoml.com/llm/infrastructure-and-operations/multi-cloud-and-cross-region-inference)
- [arXiv：GORGO 论文（2602.11688）](https://arxiv.org/html/2602.11688v1):包含网络延迟项的跨区域 KV 缓存复用──
- [TianPan：多区域 LLM 服务的缓存局部性](https://tianpan.co/blog/2026-04-17-multi-region-llm-serving-data-residency-routing)
- [AWS Bedrock 跨区域推理](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html): có thể sử dụng tình trạng cố định chuyển lưu tài liệu.
- [vLLM Production Stack 路由器](https://github.com/vllm-project/production-stack):缓存感知路由源码──
