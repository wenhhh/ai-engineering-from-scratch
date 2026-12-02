# 生产服务:KV 卸载与缓存感知路由(Sản xuất phục vụ hàng đống  KV Thả và lưu trữ thông tin định tuyến)

> sản xuất dịch vụ sẽ kết nối các bộ bộ điều khiển, động cơ và khả quan quan sát cùng một bộ Kubernetes  triển khai, và xem KV 缓存 như có thể di chuyển các tài nguyên của GPU.KV 卸载(KV 卸载) sẽ KV 缓存 được lấy ra khỏi bộ nhớ trong GPU, dự trữ trước vào CPU DRAM, tái lưu trữ vào đĩa / Ceph, để khác nhau truy vấn và tái sử dụng động cơ.VLLM sản xuất-thống là tham khảo triển khai,LMCache là tải xuống cấp độ.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 KV 溢出模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 06（SGLang/RadixAttention）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 绘制 vLLM sản xuất-phát các tầng: đường bộ máy, động cơ, KV 卸载和可观测性
- 解释 KV Kloading Connector API ((v0.9.0+), cũng như 0.11.0 của cách khác biệt của cách ẩn tải về延迟。
- 量化 LMCache CPU-DRAM 何時有幫助 ((KV > HBM),何時只增加开销 ((KV 足够小,能放入HBM) ⋅
- 根据部署约束, trong vLLM nguyên sinh 卸载 CPU và LMCache 连接器之间做出选择.

## 问题(Vấn đề)

Bạn của vLLM  dịch vụ hiển thị HBM của GPU  đã chiếm đầy,并发一升就出现抢占事件──请求被驱逐、重新排队,导致同一个2K词元提示词在一分钟内被重新预充四次──GPU 计算耗在重复预充上,有效吞吐量(goodput)远低于原始吞吐量──

Tăng GPU sẽ làm tăng chi phí tuyến tính, tăng dung lượng HBM của GPU hiện có không được thực hiện. Nhưng CPU DRAM rất rẻ: một ổ đĩa có thể cung cấp bộ nhớ 512 GB trên, chậm mặc dù so với HBM cao hơn một số cấp số lượng, nhưng đủ để lưu trữ tạm thời để giữ nhiệt độ KV 缓存.

LMCache sẽ lấy KV 缓存 lên CPU DRAM, để yêu cầu bị cướp nhanh chóng phục hồi, và để các động cơ khác nhau tái tạo trước  chia sẻ bộ nhớ, không cần phải mỗi động cơ đều được tái sạc.

## 概念(The Concept)

### VLLM 生产服务(vLLM sản xuất-chống)

`github.com/vllm-project/production-stack` Reference Kubernetes 部署:

- **路由器（router）**Có khả năng nhận thức về tình trạng này
- **引擎（engines）**:vLLM 工作进程, mỗi khối GPU hoặc mỗi TP/PP 组 đối ứng một
- **KV 缓存卸载（KV cache offload）**:LMCache 部署 hoặc nguyên sinh kết nối器。
- **可观测性（observability）**: Prometheus 抓取、Grafana 仪表盘、OTel 链路追踪。
- **控制平面（control plane）**: dịch vụ phát hiện, cấu hình và rộn cập nhật.

以 Helm chart + hình thức giao dịch của nhà điều hành:

### KV 卸载连接器 API(The KV Offloading Connector API, v0.9.0+)

vLLM 0.9.0  giới thiệu Connector API, được sử dụng để cắm KV 缓存后端.

vLLM 0.11.0(2026 年 1 月) đã tăng các đường giải phóng khác nhau: giải phóng có thể được thực hiện ở sân sau, do đó thường không cản trở động cơ.

### 原生 CPU 卸载与 LMCache(Native CPU offload vs LMCache)

**原生 vLLM CPU 卸载（native vLLM CPU offload）**:作用于引擎本地,将KV块存入宿主机 RAM──实现快,不经网络跳转,但不能跨引擎共享──

**LMCache 连接器（LMCache connector）**:作用于集群,将块存入共享 LMCache 服务器(CPU DRAM + Ceph/S3 分层) ⋅ bất kỳ động cơ nào có thể truy cập vào các khối này。 đã có 16 khối H100 của công khai基准。

单机有HBM 压力时选择原生卸载――多机共享前时,例如使用共同系统提示词的RAG或共享模板的多租户服务,选择LMCache――

### 基准表现(Hành vi tiêu chuẩn)

测试使用分布在 4 个 a3-highgpu-4g 实例上的 16块 H100(80 GB HBM):

- KV chiếm dụng thấp,提示词短、并发低: mọi配置与基准相当,LMCache  tăng khoảng 35% 开销。
- 占用中等:LMCache  bắt đầu thông qua trên động cơ trước 复用带来收益。
- KV vượt quá HBM: CPU nguyên sinh 卸载 và LMCache đã tăng đáng kể lượng dung lượng; LMCache vì chia sẻ trên động cơ và thu nhập lớn hơn.

### LMCache 何時起决定性作用 ((Khi LMCache quyết định)

- 多租户服务中,不同租户共享系统提示词──
- Trong RAG,不同查询重复使用文档块──
- Như một mô hình cơ bản có các biến thể nhỏ (LoRA), thông qua mô hình cơ bản KV 复用减少重复工作。
- 频繁抢占工作负载: Từ CPU 恢复 hơn tái预充 便宜 hơn.

### 何时不应启用 (Khi không cho phép)

- HBM 压力小: chỉ có bán, không có lợi nhuận.
- 上下文短(<1K 词元): 传输时间超过重新预填时间──
- 单租户、单提示词工作负载: không có cơ hội tái sử dụng có thể sử dụng được.

### 与分离式服务集成 (Tích hợp với phân chia dịch vụ)

阶段 17 · 17 của phân chia dịch vụ với LMCache có thể được lắp đặt lợi ích: từ prefill池传输 đến giải mã池 KV, nếu tạm thời không sử dụng, hãy lưu trữ vào LMCache; sau đó truy vấn lại từ LMCache 获取;;

### 应记住的数字(Các con số bạn nên nhớ)

- vLLM 0.9.0: phát hành Connector API.
- vLLM 0.11.0(2026 年 1 月): Biến trình giải tháo; ảnh hưởng đến sự chậm trễ cuối đến cuối phụ thuộc vào tải trọng công việc, KV tỷ lệ sống và áp suất hệ thống,并非绝对保证──
- 16 khối H100 基准:KV chiếm hơn HBM 时,LMCache có ích.
- HBM 压力小时: tăng 35% 开销, nhưng không có lợi nhuận.

```figure
zero-sharding
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟频繁抢占工作负载, so với sử dụng và không sử dụng LMCache.

## 交付成果(Ship It)

本课产 出 `outputs/skill-vllm-stack-decider.md` Nó dựa trên hình thức tải trọng và vLLM 部署, quyết định sử dụng LM Cache, hoặc cả hai đều không cần thiết.

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ HBM sử dụng tỷ lệ đạt bao nhiêu thời gian, LMCache  bắt đầu lập kế hoạch?
2. 某租户每小时 200次查询共享一个 6K 词元系统提示词――计算 LMCache 预计能为每租户节省多少──
3. LMCache 服务器是单点故障;;设计高可用(HA) chiến lược, bao gồm副本和回归原生卸载;;
4. LMCache sẽ lưu trữ dữ liệu bằng cách sử dụng đĩa máy tính Ceph. Đối với 70B FP8 trên KV(500 MB của 4K  từ元), đọc thời gian và tái sạc tương đương như thế nào?
5. 论证 vLLM 0.11.0 的异步路径是否免费:开销藏在哪里?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Production-stack | “参考部署” | vLLM 的 Kubernetes Helm chart + operator |
| Connector API | “KV 后端接口” | vLLM 0.9.0+ 的可插拔 KV 存储接口 |
| 原生 CPU 卸载（Native CPU offload） | “引擎本地溢出” | 将 KV 存入同一引擎的宿主机 RAM |
| LMCache | “集群 KV 缓存” | 基于 CPU DRAM 与磁盘的跨引擎 KV 缓存服务器 |
| 0.11.0 异步路径（0.11.0 async） | “非阻塞卸载” | 将卸载隐藏在引擎执行流之后 |
| 抢占（Preemption） | “驱逐以腾出空间” | HBM 满时调整 KV 缓存存放位置 |
| 前缀复用（Prefix reuse） | “相同系统提示词” | 多个查询共享开头，从而命中缓存 |
| Ceph 层（Ceph tier） | “磁盘层” | 缓存层级中位于 DRAM 之下的持久化存储 |

## 延伸阅读(Vì tiếp tục đọc)

- [vLLM 博客：KV 卸载连接器（2026 年 1 月）](https://blog.vllm.ai/2026/01/08/kv-offloading-connector.html)
- [vLLM Production Stack 的 GitHub 仓库](https://github.com/vllm-project/production-stack):Helm chart + operator。
- [用于企业级 LLM 推理的 LMCache（arXiv:2510.09665）](https://arxiv.org/html/2510.09665v2)
- [LMCache 的 GitHub 仓库](https://github.com/LMCache/LMCache): kết nối thiết bị thực hiện.
- [vLLM 0.11.0 发布说明](https://github.com/vllm-project/vllm/releases):异步路径细节──
