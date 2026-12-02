# 评估与协调基准(Thực điểm đánh giá và phối hợp)

> 5 lĩnh vực đánh giá nhiều năng lượng thông minh 2025-2026**MultiAgentBench / MARBLE**(ACL 2025,arXiv:2503.01935) sử dụng里程碑 KPI 评估星形 / 链形 / 树形 / 图拓;**图拓扑最适合研究**, quy hoạch nhận thức tăng khoảng 3% tỷ lệ đạt được thành tích.**COMMA**评估多模态非对称信息协调; bao gồm cả GPT-4o trong số các mô hình tiên tiến nhất đều khó đánh bại随机基线。**MedAgentBoard**(arXiv:2505.12371) bao gồm bốn loại nhiệm vụ y tế, thường thấy nhiều cơ thể thông minh không tốt hơn một LLM.**AgentArch**(arXiv:2509.10769) 评测结合工具使用、记忆和编排的企业智能体架构──**SWE-bench Pro**([arXiv:2509.16941](https://arxiv.org/abs/2509.16941)(với các ứng dụng thương mại, dịch vụ và công cụ của nhà phát triển, mô hình tiền tuyến trên Pro lên khoảng 23%, trên Verified lên hơn 70%, cung cấp thực tế kiểm tra cho ô nhiễm dữ liệu.**64.3%**(尚无人类 一手来源发布,应视为初步结果);Verdent(智能体支架) 在 Verified 上达到**76.1% pass@1**([Verdent 技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report)(■)**AAAI 2026 Bridge Program WMAC**(https://multiagents.org/2026/）是Khối tâm cộng đồng năm 2026 ⋅ 本课基于 MARBLE 指标,遍历拓与指标组合,并确立仅通过SWE-bench Verified 不构成泛化证证的原则

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）, Phase 16 · 23 失败模式（Failure Modes）
**Time:** ~75 分钟

## 问题(vấn đề)

Bài luận tuyên bố rằng hệ thống đa thông minh của chúng ta tốt hơn, nên hỏi: Bị ai tốt hơn, trong những nhiệm vụ nào, làm thế nào để đo lường?2023-2024 đánh giá đa thông minh rất hỗn loạn, mỗi người chọn chỉ số riêng, cơ sở và tập hợp nhiệm vụ.

Không có cơ sở chia sẻ, không thể so sánh một cách có ý nghĩa với hai hệ thống thông minh khác. Hơn nữa, không có cơ sở để lại, mô hình tiền tuyến có thể xảy ra ô nhiễm dữ liệu.

本课列举 2026 年五个典型基准, chỉ ra nội dung đo lường của riêng mình,并教你审慎阅读基准主张──

## 概念(Concept)

### MultiAgentBench ((MARBLE):ACL 2025

ArXiv:2503.01935── trong nghiên cứu, lập trình và quy hoạch nhiệm vụ đánh giá bốn loại phối hợp拓(hành hình, chuỗi hình, hình cây hình, hình)── dựa trên những bước ngoặt của KPI  theo dõi phần tiến bộ, không chỉ nhìn vào thành công cuối cùng──

测量结果:

- **图（Graph）**拓最适合研究场景, hỗ trợ bất cứ điểm nào giữa các điểm chỉ trích lẫn nhau.
- **链形（Chain）**Ưu hợp nhất với nhiệm vụ lập trình từng bước
- **星形（Star）**Ưu hợp nhất:
- Sau 4 cơ thể thông minh, sẽ xuất hiện**协调税（Coordination tax）**
- **认知规划（Cognitive planning）**Trong các lĩnh vực khác nhau tăng khoảng 3% tỷ lệ đạt được thành tích.

适用场景:希望在同等条件下比较协调拓──MARBLE 仓库https://github.com/ulab-uiuc/MARBLE）提供评估器。

### COMMA:多模态非对称信息 (nội dung thông tin đa phương thức không đối xứng)

覆盖智能体具有不同观察模式,必须在无法完整共享信息条件下协调任务――报告结果令人不安:包括GPT-4o在内的前沿模型,在COMMA的智能体间协作上难以战胜**随机基线（random baseline）** Điều này cho thấy sự thiếu tập luyện và đánh giá về các mô hình đa năng:

适用场景:系统涉及多模态或非对称信息协调──COMMA không có hiệu quả đáng kể kết quả nhắc nhở chúng tôi:

### MedAgentBoard: lĩnh vực压力测试 (đánh giá căng thẳng trong lĩnh vực)

ArXiv:2505.12371── 4 loại nhiệm vụ y tế: chẩn đoán, quy hoạch điều trị, tạo báo cáo, giao tiếp bệnh nhân.

发现:多智能体在大多数类别上不优于单个 LLM──其优势范围有限:子任务可以明确分离时,任务分解有帮助;;诊断 + 治疗;协调开销超过专业化收益时,则有害;;报告生成)──

适用场景: lĩnh vực của bạn có một cơ sở LLM rõ ràng. Nếu kinh nghiệm của MedAgentBoard có thể phổ biến, nhiều hệ thống đa thông minh được đề xuất là quá thiết kế.

### AgentArch: doanh nghiệp架构

ArXiv:2509.10769──将工具使用、记忆、编排层叠组合的企业场景──基准隔离各层贡献:增加工具帮助多少?增加记忆呢?增加多智能体编排呢?

适用场景: Bạn đang thiết kế công nghệ thông minh doanh nghiệp, cần chứng minh nhu cầu của từng cấp độ.

### SWE-bench Pro:现实检验 (trước kiểm tra thực tế)

ArXiv:2509.16941──41 个问题, bao gồm các ứng dụng thương mại, B2B 服务和开发者工具──针对较晚的培训截止时间,设计为**未受污染（uncontaminated）**前沿模型在 Pro上约为23%,在 Verified上是70%以上.

2026 年 4 月分数:
- Claude Opus 4.7 ở Pro 上:**64.3%**(Dựa trên báo cáo được áp dụng trong một nhóm người có thể thông minh nhất định;尚无人类 一手来源发布,应视为初步结果)
- Verdent(智能体支架) được xác minh trên:**76.1% pass@1**([技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report)(■)
- Không sử dụng bộ phận điện tử thông minh, mô hình tiền tuyến trên Pro có tỷ lệ đầu tiên khoảng 2335%[SWE-bench Pro 论文](https://arxiv.org/abs/2509.16941)(■)

启示:我们超越SWE-bench Verified不再构建能力证据──Pro là thử nghiệm nhập học hiện tại──智能体团队支架在 Pro 上带来可测量的收益 (khoảng 3040 个百分点差距), là một trong những chứng cứ thực tế mạnh mẽ nhất hỗ trợ phối hợp nhiều智能体 vào năm 2026──

### AAAI 2026 WMAC

Chương trình Cầu AAAI 2026:多智能体协调研讨会(Tác thảo về Hợp tác đa đại lý,https://multiagents.org/2026/）。这是2026 nhiều năm thông minh AI nghiên cứu cộng đồng tập trung. Nhận thức bài báo và tập tin bài luận là một trường hợp điển hình của đánh giá phương pháp mới; khi đưa ra quyết định sản xuất, so với arXiv 预印本, nên được ưu tiên tham khảo chủ đề WMAC 录取.

### 审慎阅读基准主张:2026年检查清单(Đọc các tuyên bố chuẩn bị nghi ngờ  danh sách kiểm tra năm 2026)

Người ta tuyên bố đạt được kết quả đa thông minh khi:

1. **哪个基准、哪个划分（Which benchmark, which split）？**SWE-bench Verified với Pro 差 rất lớn. Nếu số từ không đối ứng phân chia,便无价值.
2. **污染检查（Contamination check）。**基准是否在模型训练截止时间后发布?否则谨慎观察──
3. **基线比较（Baseline comparison）。**Với một LLM, có nhiều hệ thống thông minh, nhưng không so với phiên bản không được điều chỉnh của cùng một hệ thống.
4. **统计显著性（Statistical significance）。**N 次试验、p 值、置信区间──前沿模型方差较高,单次运行会误导──
5. **任务多样性（Task diversity）。**Một nhiệm vụ hay nhiều nhiệm vụ?
6. **成本披露（Cost disclosure）。**Mỗi nhiệm vụ chỉ số, thực tế thời gian, với 20 lần chi phí đạt được 90% của các giải pháp, là quyết định kinh doanh, không phải là khả năng.

### Những基准都未能充分测量的内容(Điều mà không có một điểm tham khảo nào đo tốt)

- **长程协调（Long-horizon coordination）。**Thực tế kéo dài vài ngày giao tiếp.
- **对抗韧性（Adversarial resilience）。**Một hành động hay bị tấn công của một người thông minh sẽ làm gì?
- **部署中的漂移（Drift under deployment）。**基准静态, sản xuất phân phối sẽ thay đổi.
- **成本归一化性能（Cost-normalized performance）。**Số lượng cơ sở báo cáo tỷ lệ chính xác nguyên thủy, chứ không phải tỷ lệ chính xác mỗi USD.

周围真正关心的维度, xây dựng cơ sở nội tâm của mình,往往是正确做法.

```figure
a5-bench-gap
```

## 动手构建(Xây dựng nó)

`code/main.py`Là một diễn thuyết không giao tiếp:

- Trong nhiệm vụ chơi game mô phỏng 3 hệ thống nhiều thông minh.
- 分別计算 MARBLE 风格的里程碑标标.
- Từ tập trung để lại nhiệm vụ, thực hiện kiểm tra ô nhiễm.
- 显式与随机基线相比较──
- 打印基准主张评分卡──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

 dự kiến xuất: Sản phẩm đánh giá hệ thống, bao gồm tỷ lệ xác thực ban đầu, tỷ lệ thành công, chi phí đơn nhiệm vụ, giá trị khác biệt so với các cơ sở hàng, cũng như thông tin kiểm tra ô nhiễm.

## 实际使用(Tận dụng nó)

`outputs/skill-benchmark-reader.md`阅读任何多智能体基准主张,并应用审查清单──输出:评级与限制说明──

## 交付上线(Ship It)

生产评估规范:

- **构建内部基准（Build an internal benchmark）**, phản ánh sự phân bố sản xuất thực tế.
- Mỗi lần so sánh**加入随机基线（Include a random baseline）**◊ phối hợp nhiệm vụ trong nếu không thể vượt qua đáng kể theo thời gian, nhiệm vụ có thể được định nghĩa không phù hợp.
- **报告准确率时同时报告成本（Report cost alongside accuracy）。**Đơn vị thành phần và thực tế tiêu thụ thời gian.
- **每季度重建基准（Rebuild the benchmark quarterly）。**Sự phân bố sản phẩm sẽ thay đổi;过时基准会误导――
- **避免对公开基准过拟合（Avoid published-benchmark overfitting）。**Nếu đội ngũ chuyên tối ưu hóa SWE-bench Pro phân số, sản xuất biểu diễn sẽ trở lại.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ Tìm ra hệ thống có giá trị tốt nhất trong ba hệ thống mô phỏng, mỗi thành tích.
2. 阅读 MultiAgentBench ((arXiv:2503.01935)  Đối với lĩnh vực nhiệm vụ của bạn, đánh giá MARBLE 会推四种拓中的哪种种──用论文结果说明理由──
3. 阅读 SWE-bench Pro 论文. cụ thể là gì để làm cho nó chống ô nhiễm?
4. 阅读 COMMA 关于多模态协调的发现―― thiết kế một nhiệm vụ đơn giản多模态协调 có thể được gia nhập vào cơ sở nội bộ――
5. Để áp dụng các bài kiểm tra chủ đề cơ bản cho một bài báo về nhiều năng lượng thông minh gần đây, bạn sẽ đánh giá chủ đề này như thế nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MARBLE | “MultiAgentBench” | ACL 2025；采用里程碑 KPI 的星形 / 链形 / 树形 / 图拓扑。 |
| COMMA | “多模态基准” | 多模态非对称信息协调；前沿模型难以超越随机。 |
| MedAgentBoard | “领域压力测试” | 四类医疗任务；常发现多智能体并不优于单 LLM。 |
| AgentArch | “企业基准” | 工具 + 记忆 + 编排层叠组合。 |
| SWE-bench Pro | “抗污染” | 1865 个问题、41 个仓库；约 23%，相较 Verified 的 70% 以上（污染信号）。 |
| 里程碑达成率（Milestone achievement） | “部分得分” | 奖励进展、而非仅奖励最终成功的基准。 |
| 污染（Contamination） | “基准泄漏进训练” | 发布后，基准逐渐进入训练语料，分数虚高。 |
| WMAC | “AAAI 2026 Bridge Program” | 多智能体协调研讨会；社区焦点。 |

## 延伸阅读(Vì tiếp tục đọc)

- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935): sử dụng KPI của nền tảng
- [MARBLE 仓库（repository）](https://github.com/ulab-uiuc/MARBLE): để thực hiện.
- [MedAgentBoard](https://arxiv.org/abs/2505.12371): lĩnh vực áp lực test;多智能体往往不占优──
- [AgentArch](https://arxiv.org/abs/2509.10769): doanh nghiệp trí tuệ cơ cấu
- [SWE-bench 排行榜（leaderboards）](https://www.swebench.com/): tiền biên mô hình của Verified và Pro 分数
- [AAAI 2026 WMAC](https://multiagents.org/2026/):2026 年社区焦点──
