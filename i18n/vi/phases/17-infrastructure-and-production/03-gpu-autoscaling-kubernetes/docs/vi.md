# Kubernetes GPU tự động mở rộng容量(GPU Autoscaling trên Kubernetes):Karpenter、KAI Scheduler 与成组调度

> Khai máy tính tự động mở rộng có ba tầng, thay vì một tầng. Khép cốt 动态 tạo các nút, mất thời gian không đến một phút, so với Cluster Autoscaler 快 40%. Khai Scheduler  chịu trách nhiệm về điều chỉnh nhóm (Gang scheduling) 拓 cảm nhận (Topology awareness) và phân cấp hàng ngũ hàng ngũ hàng ngũ hàng ngũ hàng ngũ hàng ngũ), ngăn chặn sự phân phối của phần 8 缺 1: bảy đoạn chờ đợi sự thiếu hụt của một khối GPU, nhưng tiếp tục tạo ra chi phí. Ứng dụng cấp độ mở rộng容器 (NVIDIA Dynamo Planner, llm-d Workload Variant Autoscaler) dựa trên độ sâu hàng ngũ hàng ngũ  KV 缓存 sử dụng tỷ lệ mở rộng tín hiệu, thay vì DCGM                                                                                                                                                               `DCGM_FI_DEV_GPU_UTIL` đo là chiếm không gian: 100% 既可能对应 10 个请求,也可能对应 100 个.`WhenEmptyOrUnderutilized`Chiến lược đang trong quá trình kết thúc GPU

**Type:** Learn
**Languages:** Python, TypeScript (标准库，队列深度扩缩容器的简化模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 绘制扩缩容三层结构(节点创建、成组调度、应用层),指明各层工具──
- 解释为何`DCGM_FI_DEV_GPU_UTIL`Không thích hợp với HPA 信号 của vLLM,并 nói ra hai tín hiệu thay thế: quãng đường độ và KV 缓存利用率。
- Mô tả thành phần điều chỉnh, cũng như KAI Scheduler 防止部分分配故障: 8 khối GPU có 7 khối空等等.
- Chỉ định sẽ chấm dứt hoạt động trong GPU 作业的Karpenter 整合策略(`WhenEmptyOrUnderutilized`),并说明 2026 年的安全替代设置──

## 问题背景 (vấn đề)

团队 tại Kubernetes 上交付 LLM 服务,配置 HPA 以 `DCGM_FI_DEV_GPU_UTIL`Vì tín hiệu. Thời gian làm việc tỷ lệ sử dụng vẫn là 100%, HPA từ không mở rộng, bởi vì nó đã cho rằng tài nguyên đang tràn đầy.

Một vấn đề khác là dùng Cluster Autoscaler.

Một vấn đề khác: bạn cần triển khai qua 2 node sử dụng 8 block GPU của 70B 模型──集群 có 7 block trống GPU phân tán trên 3 node, cũng cần thêm 1 block── Cluster Autoscaler vì thiếu 1 block GPU  tạo một node── Kubernetes  khởi động cuối cùng một block GPU 时, đó là 7 block đã được dự trữ GPU 空转等 4 phút,持续花钱──

3 tầng đối phó với 3 kiểu cố định. Năm 2026 GPU cảm nhận mở rộng không phải là mở HPA, mà là kết hợp các nút tạo ra, điều chỉnh thành phần và mở rộng dựa trên tín hiệu ứng dụng.

## 核心概念 (Phái niệm)

### 第 1 层:节点创建(Lớp 1  node provisioning,Karpenter)

Karpenter 监视等待中的 Pod, trong khoảng 45-60 giây tạo ra các nút; Cluster Autoscaler  tạo ra các nút GPU  thường mất 90-120 giây.`NodePool`约束动态选择实例类型── Nếu Pod 需要8块 H100,而集群没有匹配节点,Karpenter sẽ trực tiếp tạo ra một, thay vì mở rộng có một组节──

**整合陷阱（The consolidation trap）**: Carpenter 默认的 `consolidationPolicy: WhenEmptyOrUnderutilized`Đối với GPU 池 rất nguy hiểm. Nó sẽ chấm dứt hoạt động của các GPU 节, sẽ chuyển Pod sang một ví dụ rẻ hơn, quy định phù hợp hơn. Đối với các tải trọng công việc suy luận, điều này có nghĩa là yêu cầu trong hoạt động bị đẩy lùi, và các mô hình 70B được tải lại tại các node mới, mất tích dung lượng vài phút và dẫn đến yêu cầu thất bại.

Cài đặt an toàn của GPU:

```yaml
disruption:
  consolidationPolicy: WhenEmpty
  consolidateAfter: 1h
```

Nó cho phép Karpenter trong một giờ sau đó tích hợp các nút thực sự空, nhưng sẽ không đẩy lùi các hoạt động trong hành trình.

### 第 2 层:成组调度(Lớp 2  Định lịch băng đảng,KAI Định lịch)

KAI Scheduler (最初名为Karp,后更名) xử lý默认 kube-scheduler Không có khả năng:

**成组调度（Gang scheduling）**:                                                                                                                                                                                                                                                               

**拓扑感知（Topology awareness）**: Identify which GPUs are in the same frame, which are in the same frame, which are in the same frame, which are in the same frame, which are in the same frame, which are in the same frame.

**分层队列（Hierarchical queues）**: Nhiều đội cạnh tranh theo ưu tiên và số lượng cùng GPU 池── chỉ khi quy tắc ưu tiên cho phép, các hoạt động đào tạo của đội B có thể chiếm lấy nguồn sản xuất của đội A 紧张──

KAI 作为辅助调调器与 kube-scheduler 并列部署,通过工作负载注解选择使用它──Ray与vLLM生产堆都提供集成──

### 第 3 层: ứng dụng级信号(Lớp 3  tín hiệu cấp ứng dụng)

**HPA 陷阱（The HPA trap）**- Có thể là:`DCGM_FI_DEV_GPU_UTIL`Trong khi đó, các GPU có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng các ứng dụng khác nhau, như là các ứng dụng có thể sử dụng của các ứng dụng khác nhau, như các ứng dụng có thể sử dụng của các ứng dụng khác nhau, như các ứng dụng có thể sử dụng của các ứng dụng khác.

Tệ hơn, VLLM và các động cơ sẽ phân phối KV 缓存显存, 限上 `--gpu-memory-utilization`quyết định: Ngay cả khi chỉ có một yêu cầu, lượng lưu trữ cũng giữ ở khoảng 90%, dựa trên HPA lưu trữ sẽ không bao giờ giảm.

**2026 年的替代信号（2026 replacement signals）**- Có thể là:

- 队列深度(Lòng sâu): chờ đợi预填充(Prefill) của yêu cầu số lượng。
- KV 缓存利用率(KV cache sử dụng): phân bổ cho khối lượng của chuỗi hoạt động.
- Mỗi lần làm việc, chúng tôi sẽ phải làm việc.
- Có hiệu quả dung lượng: mỗi giây đáp ứng tất cả các dịch vụ cấp mục tiêu:

NVIDIA Dynamo Planner 和 llm-d Workload Variant Autoscaler sử dụng những tín hiệu này, trong LLM  dịch vụ hoàn toàn thay thế HPA。

### 何時使用哪种工具 ((Khi nào sử dụng gì)

| 扩缩容决策 | 工具 |
|----------------|------|
| 增删节点 | Karpenter |
| 调度多 GPU 作业 | KAI Scheduler |
| 增删副本 | Dynamo Planner / llm-d WVA，或基于队列深度的自定义 HPA |
| 选择 GPU 类型 | Karpenter NodePool |
| 抢占低优先级资源 | KAI Scheduler 队列 |

### 预填充与解码分离会增加复杂性(Dải phân tích prefill/decode làm phức tạp mọi thứ)

Nếu sử dụng dự trữ và giải mã phân chia (Phase 17 · 17), sẽ có hai loại Pod và các tín hiệu kích hoạt khác nhau: dự trữ Pod theo quy mô mở rộng của hàng, giải mã Pod theo quy mô KV 缓存压缩容量――llm-d sẽ phơi bày chúng độc lập.`Services`, theo vai trò sắp xếp HPA. Không cố gắng sử dụng cùng một HPA quản lý hai người.

### Cold start cũng quan trọng ở đây.

节点创建耗时会在冷启动缓解(阶段 17 · 10) 中变成用户可感知延迟──Karpenter 需要45-60秒预热,再加上加载20GB 模型和初始化引擎,从零启动的请求需要2-5分钟──对SLO 关键路径保留预热池(`min_workers=1`), hoặc trong ứng dụng sử dụng cơ chế kiểm tra điểm tương tự Modal

### 应记住的数值(Các con số bạn nên nhớ)

- GPU 节点创建:Karpenter 约 45-60s, Cluster Autoscaler 约 90-120s。
- KAI lập kế hoạch 防止部分分配浪费,即8 缺1陷──
- `DCGM_FI_DEV_GPU_UTIL`Không thích hợp với HPA 信号, nên sử dụng độ sâu hàng hoặc tỷ lệ sử dụng KV.
- Thợ làm gỗ `WhenEmptyOrUnderutilized`会终止运行中的 GPU 作业。推理应使用 `WhenEmpty + consolidateAfter: 1h`

```figure
autoscaling
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong GPU  tải công việc trên mô phỏng 3 tầng mở rộng容器, so sánh đơn giản HPA(占空比) 、 hàng dãy độ sâu HPA 和 KAI 成组调度 mở rộng容量, báo cáo không đáp ứng số yêu cầu、空 GPU 分钟数和综合分分分──

## 交付成果(Ship It)

本课产 出 `outputs/skill-gpu-autoscaler-plan.md`❖ Theo quy mô và SLO của tập hợp công việc, thiết kế 3 tầng tự động mở rộng dung lượng.

## 练习(Các bài tập)

1. 运行 `code/main.py`◊突发负载下, đơn giản chiếm không gian hơn HPA bị bỏ rơi, và hàng lồng độ HPA có thể xử lý yêu cầu có bao nhiêu?
2. Đối với H100 SXM5 上运行 Llama 3.3 70B FP8 集群设计 Karpenter NodePool──指定 `capacity-type``disruption.consolidationPolicy``consolidateAfter`, cũng như ngăn chặn các tải trọng không phải GPU xâm nhập vào các điểm này.
3. 团队报告部署卡在等待, vì có GPU có sẵn, nhưng Pod không thể điều chỉnh.
4. Để phân chia các bộ phận của Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ phận Bộ Bộ Bộ Bộ phận Bộ phận Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ Bộ
5. Một dịch vụ sinh sản 24x7 trung bình xảy ra 60 lần yêu cầu bị mất mỗi ngày, P99 TTFT > 10s 计算`WhenEmptyOrUnderutilized`整合陷带来的成本──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Karpenter | “节点创建器” | Kubernetes 节点扩缩容器，创建耗时不到一分钟 |
| Cluster Autoscaler | “旧扩缩容器” | 较早的 Kubernetes 节点扩缩容器，按组扩容且较慢 |
| KAI Scheduler | “GPU 调度器” | 提供成组调度、拓扑和队列的辅助调度器 |
| 成组调度（Gang scheduling） | “全有或全无” | 原子调度 N 个 Pod，或全部延后 |
| 拓扑感知（Topology awareness） | “机架感知” | 依据 NVLink、IB 和机架位置放置 Pod |
| `DCGM_FI_DEV_GPU_UTIL` | “GPU 利用率” | 占空比指标，不适合作为 LLM 扩缩容信号 |
| 队列深度（Queue depth） | “等待的请求” | 预填充受限扩缩容的正确 HPA 信号 |
| KV 缓存利用率（KV cache utilization） | “显存压力” | 解码受限扩缩容的正确 HPA 信号 |
| 节点整合（Consolidation） | “Karpenter 整合” | 终止节点，迁往更便宜的实例类型 |
| `WhenEmpty + 1h` | “安全整合” | 不驱逐运行中 GPU 作业的策略 |

## 延伸阅读(Vì tiếp tục đọc)

- [KAI Scheduler GitHub 仓库](https://github.com/kai-scheduler/KAI-Scheduler): thiết kế tài liệu và cấu hình ví dụ:
- [Karpenter 中断控制](https://karpenter.sh/docs/concepts/disruption/):整合策略语义和 GPU 安全默认配置。
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/):Dynamo Planner 扩缩容信号。
- [Ray 文档：RayClusters 的 KAI Scheduler](https://docs.ray.io/en/latest/cluster/kubernetes/k8s-ecosystem/kai-scheduler.html)Ray 集成模式――
- [AWS EKS 计算与扩缩容最佳实践](https://docs.aws.amazon.com/eks/latest/best-practices/aiml-compute.html):托管 Kubernetes 专项指南。
- [llm-d GitHub 仓库](https://github.com/llm-d/llm-d):Tổn tải Variant Autoscaler 设计。
