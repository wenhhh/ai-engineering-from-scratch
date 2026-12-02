# 无服务器 LLM 的冷启动缓解(Cold Start Mitigation for Serverless LLM)

> Trong trường hợp không có máy chủ, đây không phải là một sự cố nóng trước, mà là sự gián đoạn dịch vụ. Các biện pháp giảm thiểu tác động đến 5 tầng: dự phòng.`min_workers=1`(Bản phẩm:                   )                                                                                                                                                                                                                                         

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化冷启动路径模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 03（GPU 自动扩缩容，GPU Autoscaling）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出五层缓解,并 cho mỗi tầng nói ra một công cụ hoặc mô hình.
- Đối với mô hình 70B, theo các điểm tạo, tải trọng tải xuống, tải trọng vào HBM, khởi động động động cơ và tính toán thời gian khởi động toàn bộ.
- 解释在线迁移为何传输输入词元(KB) thay vì KV 缓存(GB),以及代价是重新计算──
- Nói rõ dự tính:为空 GPU 付费, hoặc chấp nhận lạnh khởi động尾延迟; chỉ ra phải thiết lập `min_workers > 0`của SLA  giá trị.

## 问题背景 (vấn đề)

无服务器 LLM 端点夜间缩容到零, sáng 8 点流量突增.

1. Karpenter  tạo ra GPU 节点:45-60s。
2. 容器拉取带权重的 30 GB 镜像:120-300s。
3.  động cơ sẽ được tải trọng vào HBM:45-120s, phụ thuộc vào mô hình và tốc độ lưu trữ.
4. vLLM hoặc TRT-LLM 初始化 CUDA 图、KV 缓存池、分词器:10-30s。

Tổng số 220-510s, khoảng 3-8 phút,才 quay lại một từ, còn SLA là 2s──部署预热池(`min_workers=1`Sau đó, vấn đề dường như biến mất, nhưng bạn bây giờ phải trả toàn thời gian cho một khối trống GPU 付费.

Mục tiêu của việc giảm tốc độ khởi động lạnh là giữ cho tính kinh tế của máy chủ, đồng thời gần với sự chậm trễ của dịch vụ mở thường xuyên.

## 核心概念 (Phái niệm)

### 第 1 层:预置节点镜像(Layer 1  hình ảnh nút được gieo trước, Bottlerocket)

AWS Bottlerocket 双卷架构将操作系统与数据分开.`EC2NodeClass`Trung引用快照 ID──新节点启动时权重已在本地 NVMe,第2步和第3步的一部分消失──它原生兼容Karpenter,大模型每次冷启动通常节省 2-4 分钟──

GCP đối phó với các giải pháp là tự định nghĩa VM 镜像 của lớp chứa sẵn, Azure 则 sử dụng cùng một mô hình quản lý đĩa.

### 第 2 层:模型流式加载(Layer 2  mô hình streaming,Run:ai Model Streamer)

Không cần phải tải toàn bộ file sau khi đáp ứng yêu cầu đầu tiên, mà thay vào đó từng tầng sẽ chuyển tải vào GPU 显存, đầu tiên Transformer 块 ở lại sau khi có thể xử lý. NVIDIA Run:ai Model Streamer trong vLLM năm 2026 中原生提供, hỗ trợ S3、GCS、本地 NVMe── thông qua quá tải I/O và tính toán chuẩn bị, thời gian tải trọng mô hình lớn giảm khoảng một nửa.

### 第 3 层:GPU 显存快照(Layer 3  GPU memory snapshots,Modal)

Modal trong lần đầu tiên tải lên sau khi GPU  trạng thái sản xuất điểm kiểm tra, bao gồm trọng lượng, CUDA 图、KV 缓存区域──后续重启直接反序列化到HBM,比重启动快 10 倍,最接近2秒启动预热 GPU──代价是快照绑定 GPU 拓, nếu Karpenter 迁移到另一个 SKU, cần phải tái sản xuất điểm kiểm tra──

### 第 4 层:预热池(Lớp 4  hồ bơi ấm,min_workers=1)

Giải pháp đơn giản nhất là luôn giữ một bản sẵn sàng, chi phí cho một khối GPU toàn thời tiết.$0.85-$1.50/小时避免30s Cold start;大模型更划算:花4 $4/小时避免5分冷启动──通常70B+ 模型要求 TTFT P99 <60s,就必须有预热池──

### 第 5 层:分层加载(Lớp 5  tải cấp,ServerlessLLM)

ServerlessLLM sẽ lưu trữ phân tầng:NVMe 快且容量大,DRAM 中等并承担中间层,HBM 小但访问即时――权重预载到DRAM,再按需载入HBM──论文报告,相比简单磁盘到HBM加载,冷载延迟降低10-200倍──生产采用仍在早期,但已有vLLM 集成──

### 第 6 层: 在线迁移,额外模式(Lớp 6  di cư trực tiếp, mô hình tiền thưởng)

节点 vì thí dụ giá cả trả lại hoặc排空而不可用时,传统模式是冷启动另副本,并排空请求队列──在线迁移(Live migration) sẽ输入词元, chỉ số KB, chuyển đến mục tiêu节点 của mô hình đã tải,再在那里重算 KV 缓存──重算通过网络传输数 GB 的 KV 缓存便宜,适用于分离部署──

### 预热池计算(Khán giả hồ nước ấm)

Đối với dịch vụ P99 TTFT SLA 为 2s, vấn đề không phải là liệu cần dự phòng nhiệt đới hay không, mà là số lượng dự phòng nhiệt đới được phân bổ cho các tuyến đường nào.

- High value交互路径, ví dụ như:`min_workers=1-2`
- 后台批处理路径,如夜间分类:允许缩至零,可接受 5-10 分钟冷启动──
- 高级付费档位: mỗi thuê户设置 `min_workers`, sử dụng dung lượng chuyên dụng

### 先测量再优化 (Phân tích trước khi tối ưu hóa)

Nó được sử dụng để giải phóng các hệ thống điện tử.

| 阶段 | 时间 | 缓解措施 |
|-------|------|-----------|
| 节点创建 | 50s | Bottlerocket + 预置镜像、预热池 |
| 镜像拉取 | 180s | 预置数据卷，可消除 |
| 权重载入 HBM | 75s | 模型流式加载减半；GPU 快照消除 |
| 引擎初始化 | 20s | 持久化 CUDA 图缓存 |
| 首次前向 | 3s | 固有延迟下限 |
| **原始冷启动总计** | **328s** | |
| **缓解后总计** | **~15s** | 降低 22 倍 |

### 应记住的数值(Các con số bạn nên nhớ)

- Modal Coldboot: 2-4s, sử dụng GPU 快照──
- Baseten 默认冷启动:5-10s,预热后低于一秒.
- Bắt đầu lạnh: 3-8 phút.
- Run:ai Model Streamer:权重加载约加速 2倍──
- ServerlessLLM 分层加载:延迟降低 10-200 倍,为论文数值──

```figure
cold-start-pipeline
```

## 实际应用( Sử dụng nó)

`code/main.py`Để giảm các biện pháp giảm thiểu, xây dựng các tuyến đường khởi động lạnh khi mở và đóng, báo cáo tổng thời gian sử dụng, chi phí bể nhiệt dự kiến, cũng như tỷ lệ yêu cầu cân bằng lỗ về chi phí thu hồi của bể nhiệt dự kiến sau đó.

## 交付成果(Ship It)

本课产 出 `outputs/skill-cold-start-planner.md` Tùy thuộc vào SLA, quy mô mô và hình thức lưu lượng, chọn những biện pháp giảm nhẹ nào được áp dụng.

## 练习(Các bài tập)

1. 运行 `code/main.py` Khi tỷ lệ yêu cầu tính toán đạt được bao nhiêu, dự phòng nóng hơn là khởi động lạnh dẫn đến việc mất yêu cầu SLO bổ sung 
2. 部署 13B 模型,P99 TTFT SLA 为 3s──选择能达到目标──层数最小的缓解组合──
3. Bottlerocket 预置消除镜像拉取, nhưng trọng lượng vẫn cần từ nhanh照载入HBM──快照后端 NVMe 读取为7GB/s 时,计算70B 模型实际耗时──
4. 无服务器服务商 Modal 提供 GPU 快照,团队以快照泄露个人身份信息(PII) 为由拒绝;;论证
5. 设计分档预热池策略:付费用户、试用用户、批处理负载各需要多少预热副本?展示计算──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 冷启动（Cold start） | “长时间停顿” | 新副本从请求到首词元的时间 |
| 预热池（Warm pool） | “最少常开实例” | `min_workers >= 1`，至少一个副本就绪 |
| 预置镜像（Pre-seeded image） | “预制 AMI” | 容器权重预先驻留的节点镜像 |
| Bottlerocket | “AWS 节点系统” | AWS 面向容器优化的操作系统，支持双卷快照 |
| 模型流式加载器（Model streamer） | “流式加载” | 重叠权重 I/O 与计算准备 |
| GPU 快照（GPU snapshot） | “恢复检查点到 HBM” | 序列化加载后 GPU 状态，重启时反序列化 |
| 分层加载（Tiered loading） | “NVMe + DRAM + HBM” | 存储层级结构，按需加载 |
| 在线迁移（Live migration） | “移动词元” | 传输 KB 级输入，在目标重算 KV |
| `min_workers` | “预热副本数” | 无服务器最少保活数量 |
| 缩容到零（Scale-to-zero） | “完全无服务器” | 空闲不收费，但承担完整冷启动代价 |

## 延伸阅读(Vì tiếp tục đọc)

- [Modal：冷启动性能](https://modal.com/docs/guide/cold-start): công khai cơ sở và kiểm tra điểm cấu trúc
- [AWS Bottlerocket 仓库](https://github.com/bottlerocket-os/bottlerocket):预置数据卷快照模式──
- [NVIDIA Run:ai Model Streamer 仓库](https://github.com/run-ai/runai-model-streamer): 重叠权重载与计算准备。
- [Baseten — 冷启动（Cold starts）](https://docs.baseten.co/deployment/autoscaling/cold-starts) 预热操作指南。
- [ServerlessLLM 论文（USENIX OSDI'24）](https://www.usenix.org/conference/osdi24/presentation/fu):分层加载设计──
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/): phân chia式部署的在线迁移──
