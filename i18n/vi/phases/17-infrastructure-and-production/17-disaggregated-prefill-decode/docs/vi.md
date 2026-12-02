# 预填充与解码分离(Dành phân tích Prefill/Decode):NVIDIA Dynamo 与 llm-d

> 预填(prefill) 受到计算能力限制,解码(decode) 受到内存限制. 基于同一块 GPU 上运行两块,将浪费其中一个资源. 分离架构将它们放入独立资源池,并通过NIXL, RDMA/InfiniBand,或回归TCP) 传输 KV 缓存. 预填) NVIDIA Dynamo 发布到 GTC 2025 已正式可用; 位于 vLLM/SGLang/TRT-LLM 之上,其规划师 Dynamo Red Dynamo + SLA 计划师会浪费其中一个资源. 分离架构将它们放入独立资源池,并通过NIXL, RDMA/InfiniBand,或回归TCP) 传输 KV 缓存. 预填. 预填. NVIDIA Dynamo 已正式可用; 位于 vLLM/SGLang/TRT-LLM 之上,其规划师 Dynamo Red Dynamo + SLA 计划师会自动加载密码的比例,以满足 SLONVIDIA 发布的吞吐效益,如 AWS:development.nvidia.nvidia 预览. 文章由 DeepSeek-R2EV 发布的Modecom 报告在2025 期内采用了 MoL72 模拟化产品, NVIDIA 模拟化, NVIDIA 模拟化, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 化, NVIDIA 模拟, NVIDIA 化, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 模拟, NVIDIA 化, NVIDIA 模拟, NVIDIA 模拟,模拟,模拟$2M 量级的推理支出节省 30–40%，即每年 $600800K.$2M→$600800K số字是内部综合结果,不是单个已发表案例,只应用作数量级参考,而不是引用依据――短提示词 (<512 词元,输出也短)

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的分离与混部对比模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 08（推理指标）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 tại sao dự trữ và giải mã mỗi cần phân phối GPU tốt nhất khác nhau, và định lượng các tổn thất gây ra trong quá trình phân phối.
- 绘制分离架构:预填充池、解码池、通过NIXL 传输 KV的链路,以及路由器──
- 指出分离架构不划算的条件,即短提示词和短输出──
- 区分 NVIDIA Dynamo (位于服务之上) với llm-d (Kubernetes 原生),并将两者匹配到适当运维环境──

## 问题(Vấn đề)

Bạn đang chạy trên 8 khối H100 Llama 3.3 70B. Đối với các hàm lượng kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp kết hợp với

Ảnh hưởng đến ngân sách là: 2040% CPU lãng phí thời gian trên các nguồn không phù hợp. Bạn mua khả năng tính toán H100 nhưng đang chạy với hạn chế bộ nhớ; hoặc mua HBM băng thông H100 nhưng đang chạy với hạn chế tính toán nhưng đang được lấp đầy trước.

Các cấu trúc phân chia sẽ được đặt sẵn và mã hóa trong hồ tài nguyên độc lập, tùy thuộc vào kích thước của mỗi chai.

## 概念(The Concept)

### Tại sao các nút thắt khác nhau)

**预填充（prefill）**Trong một lần chuyển tiếp, đối với toàn bộ dòng chuyển tiếp, các mô hình chuyển tiếp được sử dụng rộng rãi hơn, do đó có giới hạn khả năng tính toán. H100 FP8 có thể cung cấp khoảng 2000 TFLOPS.

**解码（decode）**Mỗi lần tạo ra một từ, mỗi lần 代 đều đọc toàn bộ trọng lượng. Vì vậy, được hạn chế trong bộ nhớ. HBM3 có thể cung cấp khoảng 3 TB/s. Chỉ khi phát triển cao, hiệu quả xử lý hàng là tốt, vì chi phí đọc trọng lượng có thể được phân chia cho toàn bộ hàng.

Để kết hợp hai phần, có nghĩa là mua đồng thời phù hợp với cả hai GPU. H100  cả hai khía cạnh đều không sai, nhưng bất kể được sử dụng ở đâu, giá cả đều giống nhau. Sau khi kích thước mở rộng, bạn sẽ muốn mua đệm sử dụng H100 等 tính năng mạnh配置, giải mã đệm sử dụng H200 等存储资源 mạnh配置, hoặc áp dụng tích lũy mạnh hơn.

### 架构(Khảo trúc)

```
            ┌──────────────┐
  请求 →    │    路由器    │ ───────────────────────┐
            └──────┬───────┘                        │
                   │                                │
                   ▼（仅提示词）                    │
            ┌──────────────┐    KV 缓存     ┌───────▼──────┐
            │   预填充池   │ ─── NIXL ────► │    解码池    │
            │ （计算密集） │                │ （内存密集） │
            └──────────────┘                └──────┬───────┘
                                                   │ 词元
                                                   ▼
                                                 客户端
```

NIXL là một cơ chế truyền tải giữa các thiết bị của NVIDIA. Có RDMA/InfiniBand 时 sử dụng chúng, nếu không quay lại TCP. Lễ chuyển tải không thể bỏ qua: đối với 70B FP8 模型,4K 词元提示词的 KV 缓存, thường cần 2080ms.

### Dynamo vs llm-d(Dynamo vs llm-d)

**NVIDIA Dynamo**(GTC 2025 发布,1.0 正式可用):
- 作为编排器运行在 vLLM、SGLang 和 TRT-LLM 之上──
- Planner Profiiler 测量工作负载,SLA Planner tự động cấu hình dự kiến lấp đầy và giải mã tỷ lệ
- 核心使用 Rust,并支持 Python 扩展──
- 吞吐量增益:NVIDIA 报告 DeepSeek-R1 MoE 在 GB200 NVL72 + Dynamo 上、中等延迟区间内提升 6 倍(developer.nvidia.com,2025-06);社区关于完整 Blackwell + Dynamo + DeepSeek-R1 服务最高30 倍报告缺少单一手来源,应视为趋势性描述;;
- GB300 NVL72 + Dynamo: theo Dynamo 产品页面(developer.nvidia.com,未注明期),MoE 吞吐量相比 Hopper 最高提升 50 倍。

**llm-d**(Red Hat + AWS,Kubernetes 原生):
- 预填充、解码和路由器分别作为独立 Kubernetes Service──
- 按角色配置 HPA,预填充使用队列深度信号,解码使用 KV利用率信号──
- `topologyConstraint packDomain: rack`Chuyển tập hợp các ví dụ dự kiến và giải mã được đặt trên cùng một trạm, để đạt được truyền tải KV băng thông cao.
- llm-d 0.5(2026):分层 KV 卸载、缓存感知 LoRA 路由、UCCL 网络、缩容到零──

Nếu bạn muốn sử dụng các máy sắp xếp quản lý trên dịch vụ, hãy chọn Dynamo. Nếu bạn muốn sử dụng năng lực cơ sở sinh hoạt nguyên thủy của Kubernetes,并已 quyết định đầu tư vào hệ thống sinh hoạt CNCF, hãy chọn llm-d。

### 经济性 (Thiết học)

Kết quả tổng thể nội bộ, không phải là một trường hợp đã được xuất bản, chỉ là một số lượng tham khảo:

- 混部服务每年推算支出为2M$.
- 切换为使用 Dynamo 的分离式服务──
- Xin số lượng không thay đổi, P99 延迟 SLA 不变──
- 报告节省为每年 $600K–$800K, giảm 30%40%
- Không có bộ máy mới.

Số liệu này được đưa ra bởi nhiều khách hàng thông tin tổng thể, không phải là một trường hợp duy nhất có thể trích dẫn. Điểm dữ liệu công khai gần nhất là: Baseten sử dụng Dynamo KV 路由后,TTFT tăng gấp 2 lần; lượng thông qua tăng 61% (baseten.co,2025-10); VAST + CoreWeave dự đoán, trong KV tỷ lệ dự định là 4060% , số lượng từ có thể thu được mỗi USD tăng 60130% (vastdata.com,2025-12)  Phần từ các tỉnh khác nhau để phân phối nguồn lực tích hợp hợp.

### 何时不应分离 (Khi không phân chia)

- 提示词少于512词元,且输出少于200词元:传输开销超过收益.
- 小型集群 ((<4块 GPU): không thể tạo ra đủ số lượng nguồn lực.
- Đội không thể vận hành hai bộ phận tự do mở rộng GPU có trợ giúp, nhưng không dễ dàng để đưa.
- Không có RDMA 网络:TCP 的传输开销更高──

### 路由器与阶段 17 · 11 的集成(Đường bộ di chuyển tích hợp với giai đoạn 17 · 11)

Các bộ phận phân chia có khả năng cảm nhận KV 缓存 (Phase 17 · 11)  yêu cầu sẽ rơi vào hồ giải mã trước của mình; nếu không phù hợp, thì đi theo các tuyến đường dự phòng → 解码运行──缓存命中率和分离架构的收益可叠加: bộ phận cảm nhận dự trữ quyết định liệu cần phải tái dự trữ 

### Blackwell 上的 MoE 才能体现显著收益(MoE trên Blackwell là nơi mà các con số thực là)

GB300 NVL72 + Dynamo tương đương với Hopper基准, cho thấy dung lượng MoE 50 lần hơn.

### 应记住的数字(Các con số bạn nên nhớ)

基准数字会变化,NVIDIA 和推理服务 mỗi quý đều sẽ phát hành kết quả cập nhật.

- GB200 NVL72 + Dynamo 上的 DeepSeek-R1:中等延迟区间内,相比基准吞吐量约提升6倍(developer.nvidia.com,2025-06);社区对完整Blackwell + Dynamo 服务最高30倍的说法是趋势性汇总,缺少单一手来源──
- GB300 NVL72 + Dynamo:相比Hopper,MoE 吞吐量最高提升 50 倍(developer.nvidia.com,未注明期)
- 省值, nội bộ tổng kết kết quả chứ không phải đơn trường hợp: trong trường hợp SLA không thay đổi, từ mỗi năm $2M 支出中节省 $600 800K.
- 分离值:提示词 >512 词元,且输出 >200 词元。
- Thông qua NIXL 传输 KV:70B FP8 模型上,4K 提示词的 KV 传输需要 2080ms──

```figure
prefill-decode-split
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟混部与分离式服务, báo cáo吞吐量、每请求成本,以及提示词长度达到什么值分离时更有利――

## 交付成果(Ship It)

本课产 出 `outputs/skill-disaggregation-decider.md` Nó dựa trên tải trọng và tập đoàn làm việc, quyết định liệu có áp dụng cấu trúc tách biệt không

## 练习(Các bài tập)

1. 运行 `code/main.py`                                                                                                                                                                                                                                                              
2. Đối với P99    dài 8K 输出 300 词元 RAG 服务设计预填池和码池──
3. Đối với việc sử dụng hoàn toàn Kubernetes ∼ đối với Python  không có đội bóng thích hợp khi chạy, trong Dynamo và llm-d chọn một ⋅
4. 计算 KV 传输成本:70B FP8 上的4K 预充充 = 约500 MB KV──RDMA 100 GB/s 下,传输 = 5ms;TCP 10 GB/s 下 = 50ms──哪个会影响你的SLA?
5. Nếu MoE cho mỗi từ kích hoạt các chuyên gia khác nhau, phân biệt cấu trúc sẽ biểu hiện như thế nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 为两个阶段使用独立 GPU 池 |
| NIXL | “NVIDIA 传输” | Dynamo 的节点间 KV 传输机制（RDMA/TCP） |
| NVIDIA Dynamo | “编排器” | 位于 vLLM/SGLang/TRT-LLM 之上的协调器 |
| llm-d | “Kubernetes 原生” | Red Hat + AWS 的 K8s 分离式服务栈 |
| Planner Profiler | “Dynamo 自动配置” | 测量工作负载，配置资源池比例 |
| SLA Planner | “Dynamo 策略” | 自动匹配预填充与解码速率，以满足 SLO |
| `packDomain: rack` | “llm-d 拓扑” | 将预填充与解码放在同一机架，以加快 KV 传输 |
| UCCL | “统一集合通信” | llm-d 0.5 中支持缩容到零的网络层 |
| MoE 专家路由（MoE expert routing） | “逐词元选择专家” | DeepSeek-V3 的模式，分离架构有助于优化 |

## 延伸阅读(Vì tiếp tục đọc)

- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/)
- [NVIDIA：在 Kubernetes 上部署分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)
- [TensorRT-LLM 分离式服务博客](https://nvidia.github.io/TensorRT-LLM/blogs/tech_blog/blog5_Disaggregated_Serving_in_TensorRT-LLM.html)
- [llm-d 的 GitHub 仓库](https://github.com/llm-d/llm-d)
- [llm-d 0.5 发布说明](https://github.com/llm-d/llm-d/releases)
