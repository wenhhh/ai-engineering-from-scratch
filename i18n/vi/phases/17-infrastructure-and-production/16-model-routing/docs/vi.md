# 将模型路由用作降本基础能力 (Mô hình định tuyến như một nguyên thủy giảm chi phí)

> 动态代理会评估 từng yêu cầu về loại nhiệm vụ, từ dài, tương tự và độ tin tưởng, sẽ gửi các truy vấn đơn giản đến mô hình chi phí thấp, sẽ nâng cấp các truy vấn phức tạp đến mô hình tiền tuyến. Đây cũng được gọi là mô hình cấp độ (model cascading)  Các trường hợp của các bộ phận sản xuất ở Mỹ, Anh và EU cho thấy, trong cùng chất lượng có thể giảm chi phí 2060%; đối với SaaS lưu lượng cao, hiệu quả đường bộ tăng 30% có thể mang lại tiết kiệm sáu chữ số mỗi năm.$20/M 降至约 $0.40/M (khoảng 1/50): giảm chủ yếu từ dịch vụ hiệu quả hơn (Phase 17 · 0409), chứ không phải là phần cứng. Đường dẫn giá giảm có thể chuyển thành tăng lãi suất, đồng thời tránh sản phẩm trở lại.

**Type:** Learn
**Languages:** Python（标准库，简化的级联路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 19（AI 网关）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释模型级联:先使用低成本模型并检查置信度,在置信度低时升级──
- 列出四种路由信号:任务分类、提示词长度、与已知高难度集合的嵌入式相似性、首次生成的自信度──
- 根据目标路由比例和可容忍质量损失,计算预期混合成本──
- 指出能够发现低成本模型使用范围然扩大的漂移监控指标,即在线质量门禁 (线质量门禁)

## 问题(Vấn đề)

Các dịch vụ của bạn chi tiêu 80k USD mỗi tháng trên GPT-5. Kết quả phân tích cho thấy, 70% các truy vấn rất đơn giản, ví dụ:

Nếu 70% đường đến mô hình chi phí thấp, 30% đường đến mô hình đắt tiền, thì có thể giữ chất lượng sản phẩm đồng thời sẽ giảm chi phí khoảng 65%.

## 概念(The Concept)

### 四种路由信号 (Trong bốn tín hiệu định tuyến)

1. **任务分类（task classification）**: đơn giản, phức tạp, tạo mã, toán học, trò chuyện, có thể sử dụng các mô hình cấp độ Haiku dựa trên quy tắc, mô hình nhỏ của LLM (Haku) có giá 0,25 USD/M, hoặc tương tự như các mô hình được đánh dấu.

2. **提示词长度（prompt length）**: Từ hơn 4K 词元 提示词往往需要前沿模型来保持连贯性── ít hơn 500 词元 提示词通常不需要──

3. **与已知高难度集合的嵌入相似度（embedding similarity to known-hard set）**Nếu truy vấn gần với các loại độ khó cao đã biết (± 0,88), hãy trực tiếp nâng cấp lên mô hình phía trước.

4. **首次生成的自置信度（self-confidence from first-pass）**: trước giao cho mô hình chi phí thấp; nếu mô hình đối số tỷ lệ tương đối của số lượng thử nghiệm (log-probs) cho thấy độ tin cậy thấp, hoặc mô hình từ chối trả lời, hoặc xuất khẩu từ ngữ có chứa giữ, hãy thử lại mô hình tiền tuyến. Điều này sẽ tăng khoảng 10% sự chậm trễ của lưu lượng P95, nhưng có thể tiết kiệm được 50% chi phí trên cho phần còn lại của 90%.

### 三种模式(Ba mô hình)

**预路由（pre-route）**:先运行分类器, tăng khoảng 510ms 延迟; toàn bộ tốc độ nhanh nhất.

**级联（cascade）**: trước sử dụng mô hình chi phí thấp,置信度低时升级;中位延迟约为1.2倍(低成本模型运行加验证), yêu cầu nâng cấp约为2倍──质量下限最好──

**集成路由（ensemble route）**Đối với các yêu cầu rút mẫu và chạy các mô hình chi phí thấp và mô hình tiền tuyến, chọn lại mô hình thưởng.

### 实现(Việc thực hiện)

AI 网关(阶段 17 · 19) cung cấp đường由功能──LiteLLM 的 `router`配置支持回退和成本路由──Portkey 支持防护与路由──Kong AI Gateway 支持插件基于的路由──OpenRouter's模型市场提供推 API──

开源选择包括 RouteLLM(LMSYS)、Prompt Mule; thương mại sản phẩm bao gồm Không Diamond。

### 2026 年的价格曲线(The 2026 giá đường cong)

| 模型级别 | 2022 年末 | 2026 年 | 变化 |
|-------------|-----------|------|--------|
| GPT-4 级别质量 | ~$20/M | ~$0.40/M | 成本降至 1/50 |
| 前沿模型（GPT-5、Claude 4） | — | ~$3-10/M | 新增档位 |

Phần lớn cải thiện từ hiệu quả dịch vụ: giai đoạn 17 · 0409 nội dung cốt lõi chuyển thành chi phí bên nhà cung cấp giảm đi.

### 漂移才是真正的风险 (Điều hướng là rủi ro thực sự)

路由将 40% yêu cầu được gửi đến mô hình chi phí thấp. Sau 6 tháng, phân phối nhiệm vụ thay đổi: người dùng sử dụng sâu hơn, các câu hỏi được đưa ra cũng dài hơn. 路由器 không nhận ra, vì phân loại của nó là với đào tạo dữ liệu trong quý I.

Used online chất lượng chỉ số quy tắc:

- Mỗi条路由的用户点赞与点踩──
- Mỗi条路由保留的抽样请求 (5%) trên tự động LLM 评判 (LLM- thẩm phán)
- 升级率(sự leo thang): Nếu yêu cầu của cấp liên kết trên 30% cần nâng cấp, cho thấy mô hình chi phí thấp đã nhận quá nhiều yêu cầu.
- Mỗi đường dẫn của tỷ lệ từ chối.

### 应记住的数字(Các con số bạn nên nhớ)

- 2026 năm đồng chất lượng dưới đường 节省: trường hợp nghiên cứu là 2060%
- Đồng bằng năng lực cấp thấp giá LLM giảm: mỗi năm giảm xuống còn 1/10 nguyên thủy a16z LLMflation  ước tính); từ năm 2022 đến năm 2026, GPT-4 档位总计约为原始的1/50。
- Giá GPT-4 级别, năm 2022 và năm 2026相比:~$20/M → ~$0,40/M:
- 级联对延迟的影响:中位数约1.2倍,升级请求约2倍 (约占流量的10%)

```figure
model-cascade-router
```

## 动手使用(Tận dụng nó)

`code/main.py`Trong tải trọng công việc hỗn hợp, mô phỏng các tuyến dự kiến, cấp liên kết và đường tích hợp, và báo cáo các tuyến hỗn hợp, tỷ lệ mất chất lượng và nâng cấp.

## 交付成果(Ship It)

本课产 出 `outputs/skill-router-plan.md`❖ Nó dựa trên tải trọng công việc và ngân sách chất lượng, chọn đường dẫn mô hình và tín hiệu.

## 练习(Các bài tập)

1. 运行 `code/main.py` Trong mức độ xác thực thấp hơn, cấp độ cao hơn đường dự kiến?
2. 30% người dùng của bạn là người dùng doanh nghiệp, 70% là người dùng miễn phí, tỷ lệ thiết kế, và giải thích những gì bạn sử dụng.
3. 某条路由让质量下降2%,但节省40% 成本──应该上线吗?
4. Sử dụng OpenAI / Anthropic API logprobs 实现信任检查――你会从什么值开始?
5. Trong vòng 6 tháng, tỷ lệ nâng cấp từ 8% lên 22%.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 模型路由（Model routing） | “成本代理” | 为每个请求动态选择模型 |
| 模型级联（Model cascade） | “先用便宜的，再升级” | 先运行低成本模型，置信度低时转交前沿模型 |
| 预路由（Pre-route） | “先分类” | 先运行分类器，不重复执行请求 |
| 集成路由（Ensemble route） | “并行择优” | 运行多个模型，由奖励模型选出最佳结果 |
| 升级率（Escalation rate） | “向上路由的百分比” | 级联请求中发生升级的比例 |
| RouteLLM | “LMSYS 路由器” | 开源路由库 |
| Not Diamond | “商业路由器” | SaaS 模型路由产品 |
| 漂移（Drift） | “低成本模型使用范围悄然扩大” | 分布发生变化，路由器却没有察觉 |
| 在线质量门禁（Online quality gate） | “实时检查” | 使用自动 LLM 评判抽查线上流量 |

## 延伸阅读(Vì tiếp tục đọc)

- [AbhyashSuchi：2026 年 LLM 模型路由最佳实践](https://web.archive.org/web/20260413143335/https://abhyashsuchi.in/model-routing-llm-2026-best-practices/)
- [Lukas Brunner：2026 年推理优化的兴起](https://dev.to/lukas_brunner/the-rise-of-inference-optimization-the-real-llm-infra-trend-shaping-2026-4e4o)
- [RouteLLM 论文与代码](https://github.com/lm-sys/RouteLLM)
- [Not Diamond：模型路由](https://www.notdiamond.ai/)
- [OpenRouter](https://openrouter.ai/): cung cấp các phương tiện cơ bản khả năng đa mô hình.
