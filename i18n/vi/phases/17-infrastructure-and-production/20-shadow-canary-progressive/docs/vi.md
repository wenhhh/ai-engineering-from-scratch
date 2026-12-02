# Các chương trình này được phát hành bởi các nhà nghiên cứu chuyên ngành về ngành công nghiệp và các ngành công nghiệp.

> LLM đã tập hợp các phần khó khăn nhất trong triển khai phần mềm: không có đơn vị thử nghiệm, không hiệu quả phân tán, tín hiệu bị trì hoãn. Phương trình là: 1) chế độ bóng, sao chép yêu cầu sản xuất cho mô hình ứng cử, ghi chép và so sánh kết quả, không ảnh hưởng đến người dùng; nó có thể phát hiện ra các vấn đề phân phối rõ ràng, nhưng không đảm bảo chất lượng.

**Type:** Learn
**Languages:** Python（标准库，简化的金丝雀推进模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 21（A/B 测试）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分影子模式 (không ảnh hưởng đến người dùng)                                                                                                                                                                                                                                                        
- 列出五项 LLM đặc biệt:延迟、每请求成本、错误与拒答、输出长度分布、用户反──
- 解释 tại sao sự không chắc chắn của LLM ((tối đa 15%) đã thay đổi ý nghĩa của việc phát hành  ổn định
- Thiết kế hoàn thành đường vòng quay trong vài giây, tức là chiến lược chuyển đổi, thay vì mất vài giờ để tái triển khai.

## 问题(Vấn đề)

Bạn đã đăng một mô hình mới. Các đánh giá trực tuyến cho thấy tỷ lệ xác thực tăng 3%, được thực hiện trực tiếp trong sản xuất. Trong 24 giờ, chi phí tăng 40%, người dùng tăng 8%, 3 张客户工单报告.

Những tình huống này có thể tránh được. Mô hình bóng có thể tăng 40% chi phí trước khi bất kỳ người dùng nào nhìn thấy mô hình mới; Kim C雀 phát hành có thể dừng lại 10% khi thay đổi tỷ lệ bước chân tại điểm; thông qua chiến lược mở khóa quay lại chỉ mất 30 giây.

## 概念(The Concept)

### 影子模式(Phương thức bóng)

候选模型收到与生产模型相同的请求;输出只记录,不返回用户,因此不影响用户──记录以下内容:

- 输出内容, so với sản xuất xuất so sánh khác biệt.
- 词元数量, được sử dụng để tính toán sự khác biệt chi phí.
- 延迟.
- 拒答与错误――

Nó có thể phát hiện chi phí tăng, độ giảm, sự thay đổi phản ứng rõ ràng và sai lầm hoạt động rõ ràng, nhưng không thể phát hiện ra sự khác biệt chất lượng mà người dùng có thể nhận thức được.

### 金丝雀发布(Canary rollout)

Trong khi đó, các công ty đã có nhiều công nghệ khác nhau, trong đó có các công nghệ khác nhau, như:

1. **延迟分位数（latency percentiles）**P50、P95、P99。 Vi phạm điều kiện:
2. **每请求成本（cost per request）**: hỗn hợp USD cost;; điều kiện vi phạm:高于基准 20%以上;;
3. **错误与拒答率（error / refusal rate）**5xx 加显然拒答──违规条件: đạt được基准 2 倍──
4. **输出长度分布（output length distribution）**Giá trị trung bình và P99;; điều kiện vi phạm: phân phối xảy ra chuyển động;;
5. **用户反馈率（user-feedback rate）**Đơn vị: Đăng bằng với đơn công trình nộp đơn.

### Không xác định tính mang lại một波动 mới (Non-determinism là sự khác biệt mới)

Các nguyên nhân tương tự nhập sẽ xảy ra các xuất nhập khác nhau bao gồm:

- GPU 浮点运算不满足结合律, các lô của浮点归约顺序 khác nhau.
- 批大小变化, cùng một lời khuyên có thể nằm trong 128 请求 hoặc 16 请求的批次中.
- 采样, nhiệt độ >0:

Kết quả đo lường cho thấy, trong cùng một tập hợp đánh giá, tỷ lệ xác thực thay đổi giữa các hoạt động khác nhau lên đến 15%.

### 成本是变量(Cost là một biến)

模型效果好 20%, mỗi lần调用却可能贵 3倍. 模型效果好 20%, mỗi lần调用却可能贵 3倍. 模型效果好 20%, mỗi lần调用却可能贵 3倍. 模型效果好 20%,每次调用却可能贵 3倍.

### 回滚是关键手段 (Rollback là vũ khí)

- 策略开关(功能开关系统): % trong số các thay đổi cấu hình, vài giây即可完成。
- 模型固定(注册表摘要): mô hình cố định sẽ không tự động nâng cấp.
- 回滚 = 恢复开关 + 将固定摘要设回上一版本──应花几秒,而不是几小时──

Nếu dịch vụ của bạn phải được triển khai lại để quay lại, bạn nên sửa chữa nó trước, bắt đầu phát hành lại.

### 工具(Tũ dụng cụ)

**Argo Rollouts**- **Flagger**Kubernetes 渐进式交付控制器, có thể được tập hợp với Istio/Linkerd

**Istio 加权路由（Istio weighted routing）**: trong dịch vụ mạng lưới phân chia lưu lượng.

**KServe / Seldon Core**:内置金丝雀能力的模型服务──

**功能开关（feature flags）**Thả: Đen Đen, Đánh cờ, Thả ra, không cần phải tái triển khai.

### 指标检查频率(Tỷ lệ đo lường)

Theo quy mô lưu lượng, mỗi 515 phút kiểm tra một lần                                                                                                                                                                                                                                                        

### A/B 步骤可选(Bước A/B là tùy chọn)

Nếu mô hình mới khác rõ ràng, ví dụ như hành vi, cong cong chi phí hoặc thay đổi tiếng nói, nên tiến hành A/B test với 50% lưu lượng sau khi được thông qua. Nếu chỉ là phiên bản cải tiến hành vi tương tự, thì việc cải tiến có thể được tiến hành trực tiếp lên 100%.

### 应记住的数字(Các con số bạn nên nhớ)

- 金丝雀推进: 1% → 10% → 25% → 50% → 75% → 100%
- Không xác định giới hạn trên: cùng đầu vào trong các hoạt động khác nhau có nhiều nhất 15% thay đổi.
- 五项金丝雀指标:延迟、成本、错误与拒答、输出长度、用户反──
- 成本门禁:比基准高20%以上即违规.
- Tròn vài giây, không phải vài giờ.

```figure
i4-canary-ramp
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟注入退退后金丝雀发布, báo cáo phát hành tại giai đoạn nào ngừng, cũng như kích hoạt bất hợp pháp nào.

## 交付成果(Ship It)

本课产 出 `outputs/skill-rollout-runbook.md`❖ Nó dựa trên mô hình ứng cử, chuẩn mực và dung nạp rủi ro, thiết kế bóng → 金丝雀 → 100% của chương trình.

## 练习(Các bài tập)

1. 运行 `code/main.py`, Thu nhập 25% chi phí hoàn lại.
2. Tỷ lệ xác thực mới của mô hình đã tăng 3%, nhưng chi phí cho mỗi yêu cầu tăng 18%.
3. 设计端到端 60秒的回滚, liệt kê các cơ sở hạ tầng cần thiết.
4. Các đánh giá của bạn cho thấy không chắc chắn là ±7%... làm thế nào để đặt Golden Fleece để tránh báo cáo sai lầm? Sử dụng tỷ lệ nhân số nào?
5. 影子模式在进入金丝雀前发现40% 成本激增──编写影子阶段触发的告警规则──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 影子模式（Shadow mode） | “复制给新版本” | 将请求发给候选版本用于记录，不影响用户 |
| 金丝雀（Canary） | “渐进流量” | 在门禁约束下逐步向用户发布 |
| 门禁（Gates） | “发布检查” | 阻止继续推进的指标阈值 |
| 非确定性（Non-determinism） | “LLM 波动” | 无法彻底消除的跨运行差异 |
| 策略开关（Policy flag） | “切开关回滚” | 配置层回滚，耗时几秒而非几小时 |
| 模型固定（Model pin） | “注册表摘要” | 对模型版本的不可变引用 |
| Argo Rollouts | “K8s 渐进发布” | Kubernetes 原生金丝雀与回滚控制器 |
| KServe | “推理 K8s” | 提供金丝雀基础能力的模型服务 |
| Istio 加权路由（Istio weighted） | “网格分流” | 服务网格流量拆分器 |

## 延伸阅读(Vì tiếp tục đọc)

- [TianPan：在不破坏生产环境的前提下发布 AI 功能](https://tianpan.co/blog/2026-04-09-llm-gradual-rollout-shadow-canary-ab-testing)
- [MarkTechPost：安全部署机器学习模型](https://www.marktechpost.com/2026/03/21/safely-deploying-ml-models-to-production-four-controlled-strategies-a-b-canary-interleaved-shadow-testing/)
- [APXML：高级 LLM 部署模式](https://apxml.com/courses/mlops-for-large-models-llmops/chapter-4-llm-deployment-serving-optimization/advanced-llm-deployment-patterns)
- [Argo Rollouts 文档](https://argo-rollouts.readthedocs.io/)
- [Flagger 文档](https://docs.flagger.app/)
