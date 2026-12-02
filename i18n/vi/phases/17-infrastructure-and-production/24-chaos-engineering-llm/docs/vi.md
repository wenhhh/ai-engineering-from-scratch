# LLM 生产环境的混沌工程(Chaos Engineering for LLM Production)

> Đến năm 2026, LLM 混沌工程 đã trở thành thực hành độc lập. Trước khi hoạt động trong sản xuất, phải có một SLI/SLO 链路/ chỉ số/日志可观测性, tự động quay lại, sử dụng sổ tay và cơ chế làm việc.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的混沌实验运行器）
**Prerequisites:** 阶段 17 · 23（AI 的 SRE），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出五项混沌工程前提:SLI/SLO、可观测性、回滚、运行手册、值班,并解释为什么缺少任何一项都会破坏实践──
- 绘制 kiểm soát, mục tiêu, an toàn, khả quan sát bốn phẳng, cũng như quay lại vòng quay của SLO.
- 列出五种 LLM đặc biệt có thí nghiệm:内存过载、网络故障、提供商中断、形提示词、KV 驱逐风暴──
- 根据技术,在 Harness、LitmusChaos、Chaos Mesh 中选择工具──

## 问题(Vấn đề)

传统服务的混沌测试已经成熟了,LLM 服务却增加了新的失效模式──含异常字符的4K 词元提示词可能让分词器停滞12秒──上游提供商回归429网关重试,重试放大并发使服务OOM──突发负载下 KV 缓存驱逐风暴可能引发重复预填级联,耗尽计算能力──

Những vấn đề này sẽ không xuất hiện trong đơn vị thử nghiệm.

## 概念(The Concept)

### 前提条件(Cái lệ)

缺少以下条件时, đừng trong quá trình sản xuất vận hành kinh nghiệm hỗn loạn:

1. **SLI/SLO**: 清晰服务级别指标和目标──
2. **可观测性（observability）**:链路、标标、日志 đã được kết nối với bảng thiết bị.
3. **自动回滚（automated rollback）**: giai đoạn 17 · 20  策略开关回滚──
4. **运行手册（runbooks）**: cấu trúc,参见阶段 17 · 23。
5. **值班（on-call）**Có người chịu trách nhiệm.

Không có bất cứ điều gì, những thử nghiệm hỗn loạn đều có thể trở thành sự kiện thực.

### 四个平面与反(Trong bốn phẳng + phản hồi)

**控制平面（control plane）**:实验调度器,如Litmus 工作流、Chaos Mesh 调度、Harness UI。

**目标平面（target plane）**: dịch vụ, Pod,节点, load balancer, lưu trữ dữ liệu.

**安全平面（safety plane）**: emergency stop open, ngăn chặn cửa sổ, hạn chế phạm vi ảnh hưởng, hạn chế ngân sách sai lầm.

**可观测性平面（observability plane）**: thường规标标加跟踪-ID 关联, được sử dụng để phân biệt hỗn loạn gây cố tình và cố tình tự nhiên

**反馈环路（feedback loop）**: sẽ được tìm thấy sử dụng SLO 调整、运行手册更新和代码修复。

### 护不可缺少(Tác phẩm bảo vệ là bắt buộc)

- **消耗速率告警（burn-rate alert）**: Chi tiêu ngân sách sai lầm hàng ngày vượt quá dự kiến 2 lần, tạm dừng thí nghiệm.
- **抑制窗口（suppression windows）**Trong thời gian thử nghiệm, không phải là cảnh sát bị ảnh hưởng bởi sự tĩnh lặng.
- **trace-ID 关联（trace-ID correlation）**Tất cả các thí nghiệm đều mang theo nhãn hiệu, dễ dàng cho nhân viên làm việc để làm lại.

### 五种 LLM 特有实验 ((Lên năm thí nghiệm cụ thể về LLM)

1. **内存过载（memory overload）**Đơn xin gửi dài trên xuống văn bản yêu cầu, bắt buộc dẫn KV 缓存抢占暴风――观察服务是优雅卸载负载,还是崩――

2. **网络故障（network failure）**: cắt đứt kết nối với nhà cung cấp.

3. **提供商中断模拟（provider outage simulation）**:让 OpenAI 100% 返回 429──观察路由是否故障转移到人类,参见阶段 17 · 16、19──

4. **畸形提示词（malformed prompt）**: vào để ngăn chặn tải trọng của phân từ, ví dụ như sâu tầng嵌套 Unicode、超大 UTF-8 码点──观察单个请求是否卡住一个工作进程──

5. **KV 驱逐风暴（KV eviction storm）**: tiêu hết ngân sách, buộc phải đuổi đi.

### 节奏(Cadence)

- **每周**Trong môi trường dự kiến phát hành thực hiện các thí nghiệm nhỏ, cũng có thể sử dụng 5% lưu lượng sản xuất.
- **每月**: đối với các trường hợp cụ thể sắp xếp diễn tập ngày,跨团队 tham gia,并进行复盘──
- **每季度**:跨团队性审计,更新依赖图──

### 工具(Tũ dụng cụ)

- **Harness Chaos Engineering**: sản phẩm thương mại,AI 生成实验建议、缩小影响范围、集成 MCP 工具──
- **LitmusChaos**:CNCF 毕业项目, dựa trên Kubernetes 工作流。
- **Chaos Mesh**:CNCF 沙箱项目,采用 Kubernetes 原生 CRD 风格──
- **Gremlin**: thương mại sản phẩm, hỗ trợ phạm vi rộng
- **AWS FIS**- **Azure Chaos Studio**:托管云产品。

### Từ小处开始 (Bắt đầu nhỏ)

Phiên nghiệm thứ nhất: trong quá trình lưu lượng ổn định, kết thúc một bản mã hóa Pod, quan sát lại và phục hồi lại. Nếu hiệu quả và trông an toàn, tiếp tục tiến vào hỗn loạn mạng.

Lệnh đầu tiên của LLM đặc biệt có thí nghiệm: Hãy để một nhà cung cấp kéo dài 5 phút quay lại 429, quan sát quay lại.

### 应记住的数字(Các con số bạn nên nhớ)

- 4 hình: kiểm soát, mục tiêu, an toàn, khả quan.
- Tốc độ tiêu thụ tạm dừng: dự kiến là 2 lần tiêu thụ ngân sách mỗi ngày.
- 节奏: Mỗi tuần                                                                                                                                                                                                                                                            
- 五种 LLM 实验:内存、网络、提供商、形提示词、KV 风暴──

```figure
i4-chaos-guard
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟三带安全平面门禁的混沌实验, báo cáo những thí nghiệm nào sẽ gây ra tốc độ tiêu thụ bị đình chỉ.

## 交付成果(Ship It)

本课产 出 `outputs/skill-chaos-plan.md` Nó dựa trên sự phục vụ và sự trưởng thành, chọn

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ Những thí nghiệm nào kích hoạt tốc độ tiêu thụ bị cấm, vì sao?
2. Để dựa trên vLLM RAG  dịch vụ thiết kế 5 thử nghiệm hỗn loạn, bao gồm tiêu chuẩn thành công.
3. 消耗速率 báo cảnh sát tạm dừng thí nghiệm. Làm thế nào để xác định nguyên nhân của thí nghiệm hỗn loạn là hỏng hỏng tự nhiên?
4. 论证混沌应在生产运行,还是仅在预发布运行――何时生产才是正确选择?
5. 列出三种通用网络混沌无法复制 LLM đặc biệt có hệ thống thất bại.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SLI / SLO | “服务目标” | 指标与目标，必备前提 |
| 影响范围（Blast radius） | “范围” | 受实验影响的服务或用户集合 |
| 消耗速率告警（Burn-rate alert） | “预算门禁” | 错误预算消耗速率超过预期 2 倍时触发 |
| 演练日（Game day） | “月度演练” | 计划内跨团队混沌演习 |
| LitmusChaos | “CNCF 工作流” | CNCF 毕业的 Kubernetes 混沌工具 |
| Chaos Mesh | “CNCF CRD” | CNCF 沙箱中的 Kubernetes 原生混沌工具 |
| Harness CE | “商业 AI 辅助” | 提供 AI 建议的 Harness 混沌产品 |
| 畸形提示词（Malformed prompt） | “分词器炸弹” | 导致分词停滞的输入 |
| KV 驱逐风暴（KV eviction storm） | “抢占级联” | 大规模驱逐引发重复预填充 |

## 延伸阅读(Vì tiếp tục đọc)

- [DevSecOps School：2026 年混沌工程指南](https://devsecopsschool.com/blog/chaos-engineering/)
- [Ankush Sharma：大语言模型可观测性（Observability for Large Language Models，Apress，2026）](https://link.springer.com/book/10.1007/979-8-8688-2827-0)
- [LitmusChaos（CNCF）项目](https://litmuschaos.io/)
- [Chaos Mesh（CNCF）项目](https://chaos-mesh.org/)
- [Harness Chaos Engineering 产品页](https://www.harness.io/products/chaos-engineering)
- [AWS FIS 产品页](https://aws.amazon.com/fis/)
