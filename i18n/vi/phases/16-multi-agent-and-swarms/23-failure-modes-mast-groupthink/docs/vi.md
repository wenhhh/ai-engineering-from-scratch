# 失败模式:MAST、群体思维、单一化与级联错误(Phối loạn  MAST, Groupthink, Monoculture, Cascading Errors)

> Hệ thống phân loại tham khảo năm 2026 là:**MAST**(Cemri 等,NeurIPS 2025,arXiv:2503.13657)  Nó xuất phát từ 7 条 执行轨迹 của 7 条 发达开源多智能体系统(MAS)**41–86.7% 的失败率**❖ ba loại cơ bản:**规范问题（Specification Problems）**(41,77%), bao gồm:角色歧义、任务定义不清;**协调失败（Coordination Failures）**(36,94%), bao gồm tình trạng mất điện;**验证缺口（Verification Gaps）**(21.30%), bao gồm thiếu chứng nhận, thiếu kiểm tra chất lượng.**群体思维（Groupthink）**Family(arXiv:2508.05687) thêm bao gồm: đơn nhất hóa塌(同样的基础模型 → 相关失败)                                                                                                                                                                                                                                                **STRATUS**(NeurIPS 2025) báo cáo, sử dụng đặc biệt kiểm tra / chẩn đoán / xác minh các thiết bị thông minh, có thể tăng tỷ lệ thành công giảm xuống còn 1,5 lần.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 13 共享记忆（Shared Memory）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）, Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）
**Time:** ~75 分钟

## 问题(vấn đề)

Nhiều hệ thống thông minh thất bại trong nhiệm vụ thực là 4186.7% (Cemri 等 vào năm 2025 đối với 7 个开源 MAS 测得)  Không thể dựa vào việc thêm một số hệ thống thông minh 调试解决―― thất bại có nguyên nhân cấu trúc――MAST 分类体系提供类类―― 本课将各类映射到具体检查,诊断和缓解模式,让这些数字不再显得任意――

Thực tế sản xuất năm 2026 là để đưa mô hình thất bại như một mục nhập thiết kế.

## 概念(Concept)

### MAST 类别(MAST các loại)

**规范问题（Specification Problems，占失败的 41.77%）。**智能体任务定义不够严格―― ví dụ:

- 角色歧义: Hai người thông minh đều tự coi mình là một nhà kiểm tra.
- 任务规则不足: chỉ nói 总结这个,而用户想要特定角度──
- Kiểm chuẩn thành công: Nhất trí không thể đánh giá mình thành công hay không.

缓解措施:
- 编写 rõ ràng vai trò của mỗi cơ thể thông minh chỉ dẫn nó làm gì, cũng như không làm gì.
- Để mỗi nhiệm vụ được thực hiện, hãy trình bày X──
- 执行前规范检查:调度前,由独立智能体审查任务定义──

**协调失败（Coordination Failures，36.94%）。**通信或状态故障──

Ví dụ:
- Hai cơ thể thông minh chưa đồng bộ trên trạng thái chia sẻ mới.
- 智能体之间消息丢失(队列失败、超时)
- 状态漂移:智能体 A 认为任务完成,智能体 B 仍在执行──

缓解措施:
- 具有乐观并发控制的版本化共享状态──
- 关键消息采用显式确认(持续重试,直到收到确认)
- 定期进行状态同步检查点,提前检测漂移──

**验证缺口（Verification Gaps，21.30%）。**Không có kiểm tra độc lập đối với xuất khẩu.

Ví dụ:
- Một người thông minh tuyên bố thành công, nhưng không có chứng minh.
- 智能体链中的每环都信任前一环的输出──
- 涌现的组合行为缺少测试覆盖──

缓解措施:
- 独立验证智能体 (第 13 课) ∼只读、独立访问来源──
- 显式交接契约:B 开始前,A 的输出必须通过检查器 C。
- Kết quả ghi lại, để điều đó được phân tích sau.

### 群体思维家族(Groupthink Family,arXiv:2508.05687)

Khi các cơ thể thông minh được đồng hóa hoặc bắt chước nhau, có 5 loại thất bại liên quan:

**单一化坍塌（Monoculture collapse）。**Hình thức cơ bản hoặc dữ liệu đào tạo →  liên quan sai lầm.

**从众偏差（Conformity bias）。**智能体向声音最大或最自信的同伴靠, ngay cả khi đối phương là sai 

**心智理论不足（Deficient ToM）。**智能体不能为彼此信仰建模,协调瓦解 (第 18 课)

**混合动机动态（Mixed-motive dynamics）。** phần kích thích đối với xu hướng chuyển hướng trung tâm kết quả, nhưng không thể đáp ứng bất kỳ bên nào.

**级联可靠性失败（Cascading reliability failures）。**Một bộ phận có mô hình sai lầm kích hoạt một bộ phận phụ thuộc vào mô hình sai lầm.

### 级联案例:重试风暴(Cascading example  the retry storm)

典型的2026年事故模式:

```
支付服务有 10% 的请求失败
   ↓
订单智能体重试支付（采用指数退避，但做法简单）
   ↓
每次重试都进行新的订单库存检查
   ↓
库存服务承受正常值 2 倍的负载
   ↓
库存服务开始超时
   ↓
每个订单都重试库存检查
   ↓
库存服务承受正常值 10 倍的负载
   ↓
集群宕机
```

修复方式很经典:**熔断器（circuit breakers）** Khi tỷ lệ lỗi vượt quá giá trị, thông qua lưu trữ hoặc kết quả mặc định ngắn hạn trở lại.

断器 là một trong số ít các biện pháp giảm thất bại đa năng có thể được sử dụng trực tiếp từ hệ thống phân tán, không cần phải sửa đổi.

### 再谈记忆投毒(Memory poisoning, được truy cập lại)

Nhớ lại thứ 13 课: Một ảo giác của một thể thông minh trở thành một thực tế trong ký ức chung, 下游智能体 dựa trên các lý thuyết của thực tế bị ô nhiễm.

Các triệu chứng là tỷ lệ xác thực dần giảm. Không bị sụp đổ, nhưng xuất hiện khó khăn để xác định nguyên nhân của sự chậm trễ.

缓解措施: chỉ thêm日志、来源追踪、不可被写的验证者──第 13 课已介绍──

### STRATUS:用于失败检测的专门智能体 (được sử dụng để phát hiện lỗi)

STRATUS(NeurIPS 2025) báo cáo, triển khai các vai trò sau đây có thể làm tăng tỷ lệ thành công缓解 lên 1,5 lần:

- **检测智能体（Detection agent）。**观察症状模式(高分歧、重试突增、准确率漂移)
- **诊断智能体（Diagnosis agent）。**根据症状,从 MAST 分类体系推断可能根因──
- **验证智能体（Validation agent）。** Thực hiện các biện pháp giảm bớt, có có bị loại bỏ các triệu chứng kiểm tra không?

Đây là một trong những vai trò của SRE 风格 应应应用于智能体系统.

### 失败模式审计 (Phần kiểm toán không thành công)

Một trong những thực hành tốt nhất của năm 2026 là mỗi quý (và mỗi phiên bản lớn được phát hành) thực hiện kiểm toán mô hình thất bại:

1. **轨迹样本（Trace sample）。**收集约1000条真实执行轨迹──
2. **分类（Categorize）。**Để phân tích các thành công trong mỗi quỹ đạo của bạn, bạn sẽ có thể xem xét các thành công trong các lĩnh vực khác nhau.
3. **计算分类失败率（Compute failure-by-category rate）。**Những thứ gì đang dẫn dắt hệ thống của bạn?
4. **排序缓解措施（Rank mitigations）。**Phong trào nào có thể loại bỏ nhiều thất bại nhất?
5. **选择 2–3 项缓解措施（Pick 2-3 mitigations）。**实施, và trong giai đoạn tiếp theo tái kiểm tra.

持续执行这一规范, quan trọng hơn sự lựa chọn cụ thể. Không kiểm toán, thất bại sẽ mê hoặc tiếng ồn, luôn không phải đến xử lý hệ thống.

### 系统静默失败时 (Khi hệ thống thất bại lặng lẽ)

Loại thất bại nguy hiểm nhất là sự thất bại chính xác tĩnh lặng. Hệ thống có thể được giám sát. Có hệ thống xuất hiện có vẻ hợp lý nhưng sai lầm, không thể vượt qua kiểm tra nhật ký bất thường.

应投入:
- 基于抽样的人工审查――
- 黄金数据集回归测试──
- Chuyến kiểm tra giao thông thông thông minh cho các sản phẩm quan trọng.

### 失败与缓慢失败 (Phá vỡ với thất bại chậm)

Một số thất bại xảy ra ngay lập tức, một số khác xảy ra chậm rãi.

Phương pháp kỹ thuật năm 2026: để giảm điểm thất bại của các chỉ số đại lý, trong漂移 trở thành hình ảnh sai lầm trước khi nắm bắt nó; tỷ lệ phù hợp; tỷ lệ thử nghiệm lại; tỷ lệ phân bố dung lượng; khoảng cách biên tập giữa các phiên bản của các bộ phận thông minh lân cận, đều là chỉ số đại lý hữu ích.

```figure
a5-retry-cascade
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `FailureTaxonomy`:将模拟事故归归 MAST + 群体思维类别──
- `CircuitBreaker`: Classic Mode; error rate vượt quá  giá trị khi mở cửa.
- `RetryStormSimulator`: trình bày级联失败;可开启 / 关闭断器。
- `DetectionAgent`: 风格症状匹配器──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 无断器的重试风暴:库存错误暴增(模拟)
- Có một máy: trong giá trị ở 封顶, cung cấp độ thấp mô hình đáp ứng.
- 检测智能体标记该模式,并指出 MAST 类别──

## 实际使用(Tận dụng nó)

`outputs/skill-mast-auditor.md`Đối với nhiều hệ thống thông minh thực hiện MAST 风格失败模式审计──轨迹 → 分类 → 缓解措施排序──

## 交付上线(Ship It)

Quy tắc của mô hình thất bại trong môi trường sản xuất:

- **每季度进行 MAST 审计（MAST audit per quarter）。**Đừng chỉ làm kiểm toán hàng năm. Khi hệ thống phát triển, phân bố phân loại sẽ thay đổi.
- **处处部署熔断器（Circuit breakers everywhere）。**Mỗi nhà phát hành phụ thuộc dịch vụ phải có một số.
- **黄金数据集（Golden datasets）。**Kiểu, chất lượng cao, kiểm tra nhân tạo.
- **STRATUS 三角色（STRATUS trio）。**检测 + 诊断 + 验证智能体监控生产―― Từ khi bắt đầu kiểm tra智能体; triệu chứng ồn ào nhiều hơn tăng khi chẩn đoán――
- **失败预算（Failure budget）。**Để phân loại tỷ lệ thất bại xác định đặt SLO.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ xác nhận 断器限制了重试风暴――改变失败值并观察权衡――
2. 实现一个**缓慢失败代理指标（slow-failure proxy）**: 3 cùng đi cùng tỷ lệ đồng nhất của cơ thể thông minh.
3. 阅读 Cemri 等(arXiv:2503.13657) ―― chọn một trong 7 个 MAS 系统,映射前三大失败类别──这些与 MAST的预测相比如何?
4. 阅读群体思维论文(arXiv:2508.05687)  chỉ ra trong năm mô hình, loại nào khó khăn nhất trong kiểm tra môi trường sản xuất  đề xuất một chỉ số đại diện 
5. Để bạn hiểu một hệ thống đa thông minh thiết kế STRATUS 风格检查,诊断,验证三角色――检查关注哪些症状?检查推缓解措施?验证如何确认它们有效?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MAST | “2026 年分类体系” | Cemri 2025；3 个根本类别 + 14 种失败子类型。 |
| 规范问题（Specification Problem） | “角色歧义” | 任务或角色定义不足，智能体不知道该做什么。 |
| 协调失败（Coordination Failure） | “状态漂移” | 智能体之间通信或同步故障。 |
| 验证缺口（Verification Gap） | “无人检查” | 未经独立验证就接受输出。 |
| 群体思维家族（Groupthink family） | “同质化失败” | 单一化、从众、ToM 不足、混合动机、级联。 |
| 单一化坍塌（Monoculture collapse） | “相同模型，相同幻觉” | 共享基础模型或训练数据导致的相关错误。 |
| 重试风暴（Retry storm） | “级联错误放大” | 一次失败触发重试，放大下游负载。 |
| 熔断器（Circuit breaker） | “按错误率快速失败” | 错误率超过阈值时断开，以默认结果短路返回。 |
| STRATUS | “事故响应三角色” | 检测 + 诊断 + 验证智能体。缓解成功率提高到 1.5 倍。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 共享记忆事实被污染，下游智能体据此推理。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Cemri 等：多智能体 LLM 系统为何失败？（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657):MAST 分类体系, NeurIPS 2025
- [多智能体 LLM 中的群体思维失败（Groupthink failures in multi-agent LLMs）](https://arxiv.org/abs/2508.05687): đơn hóa, từ nhiều và năm loại phân loại hệ thống.
- [STRATUS：用于 MAS 事故响应的专门智能体（specialized agents for MAS incident response）](https://neurips.cc/): NeurIPS 2025 论文集条目(检测 + 诊断 + 验证)
- [Release It!：稳定性模式（stability patterns，Nygard）](https://pragprog.com/titles/mnee2/release-it-second-edition/): 断器参考资料──
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):生产失败模式笔记──
