# A/B Testing LLM 功能的 A/B 测试:GrowthBook、Statsig 与凭感觉决策问题(A/B Testing LLM Features  GrowthBook, Statsig, and the Vibes Problem)

> 传统A/B测试并不是为不确定性 LLM 设计的. 关键区别在于:评测(evals) trả lời模型能完成任务吗?,A/B测试回答用户意意吗?──两者都需要,不能再凭感觉检查就发布. 2026年应试内容包括提示词工程 (提示词工程) 措辞) 模型选择.  GPT-4、GPT-3.5 与开源模型;准确率、成本与延迟) 以及生成参数. 温度、顶峰p)  实际案例: 聊天机器人的奖励模型变体使长度增加70%;留存提高30%; 下一篇 邮件主题实验在改进奖励函数后提高击点率.  CTR Academy; 1%  Khanmigo 围绕平台进行数学与延迟率:**Statsig**Vào tháng 9 năm 2025, OpenAI đã mua lại với giá 1,1 tỷ USD, cung cấp các chức năng kiểm tra và kết hợp.**GrowthBook**Open Source、 Data Warehouse nguyên sinh, cung cấp các nguồn, tần suất học tập và hệ thống engine, cũng như CUPED、SRM  kiểm tra, Benjamin-Hochberg và Bonferroni 校正── loại lựa chọn phụ thuộc vào sự ưa thích của nhóm đối với SQL kho dữ liệu, cũng như  đã được OpenAI mua lại  có ảnh hưởng đến quyết định tổ chức 

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的序贯检验模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 20（渐进式部署）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分评测(模型能完成任务吗) 与 A/B 测试(用户在意吗)
- 列出三个可测试维度:提示词、模型、参数,并为各维度选择指标──
- 解释 CUPED、序贯检验和 Benjamini-Hochberg 多重比较校正──
- Dựa trên cách sử dụng kho dữ liệu SQL và thái độ mua lại doanh nghiệp, chọn trong Statsig và GrowthBook.

## 问题(Vấn đề)

Bạn đã tự điều chỉnh các lời khuyên của hệ thống, cảm thấy tốt hơn, được phát hành. Thay đổi tỷ lệ chuyển đổi chỉ là tiếng ồn, bạn đổ lỗi cho các chỉ số. Hoặc, bạn phát hành mô hình mới sau khi tỷ lệ chuyển đổi không thay đổi: mô hình đã trở lại, hoặc thay đổi quá nhỏ và không thể kiểm tra được? Bạn không biết, vì không có A / B thử nghiệm khi phát hành.

评测 trả lời mô hình có thể hoàn thành nhiệm vụ trên tập hợp đánh dấu, nhưng không thể trả lời liệu người dùng có thích hơn khi xuất. Chỉ có một thí nghiệm trực tuyến được kiểm soát để trả lời người sau, và thí nghiệm phải có đủ hiệu quả thống kê, kiểm soát không chắc chắn, và xác định nhiều lần so sánh.

## 概念(The Concept)

### 评测与 A/B 测试(Evals vs A/B tests)

**评测（evals）**:离线、标注集、评判者(评分标准、LLM 评判或人工) ⋅ trả lời: Trong phân bố cố định này,输出 có đúng 、有帮助 、安全?

**A/B 测试（A/B test）**:在线、真实用户、随机分配──答:新变体 đã thay đổi chỉ số cấp độ người dùng quan trọng không?

两者缺一不可──评测 在暴露给用户前发现退化,A/B 在确认后产品影响──

### 测试什么(Để kiểm tra gì)

1. **提示词工程（prompt engineering）**:措辞、系统提示词结构、示例──标标为任务成功率、用户留存、每请求成本──
2. **模型选择（model selection）**GPT-4、GPT-3.5-Turbo và Llama-OSS── chỉ số cho tỷ lệ xác định nhiệm vụ、 mỗi yêu cầu chi phí và chậm P99, là nhiều mục tiêu vấn đề──
3. **生成参数（generation parameters）**: nhiệt độ, top-p, max_tokens. Chỉ số phụ thuộc vào nhiệm vụ, ví dụ như đầu ra đa dạng và xác định.

### CUPED:降低方差 ((CUPED  giảm biến số)

CUPED được gọi là CUPED toàn gọi là CUPED được kiểm soát bằng cách sử dụng dữ liệu trước thí nghiệm (CUPED)

实现方面,Statsig 和 GrowthBook 都支持──

### 序贯检验(Phác nghiệm theo trình)

经典 A/B 假设样本量固定──序序检允许查看后决定, trong trường hợp反复查看结果控制假阳性率──始终有效的序序序序序序序序, ví dụ như mSPRT 和 Howard's置信序列, có thể dừng lại trong thời gian trước 

### 多重比较校正(Phác chỉnh so sánh nhiều lần)

Với 95%  độ tin cậy hoạt động 20 A / B 测试, sẽ do ngẫu nhiên tạo ra một giả tích cực. Bonferroni 校正收紧每项检测的 α;Benjamini-Hochberg 控制错误发现率(false-discovery rate)  GrowthBook 两者都支持──

### SRM:样本比例失配(SRM  tỷ lệ mẫu không phù hợp)

分组哈希将用户随机 phân phối đến các biến thể. Nếu kế hoạch là 50/50, thực tế là 47/53, thì bạn sẽ thấy một vấn đề xuất hiện ở đâu đó.

### Statsig và GrowthBook

**Statsig**- Có thể là:
- Vào tháng 9 năm 2025, OpenAI đã mua lại, quản lý và quản lý SaaS với giá trị 1,1 tỷ USD.
- 提供序贯检测、CUPED 和保留用户群──
- Sự kết hợp cung cấp chức năng mở, thử nghiệm và quan sát.
- Ưu tiên sử dụng các sản phẩm tích hợp, và không quan tâm đến OpenAI sở hữu quyền của nhóm.

**GrowthBook**- Có thể là:
- 开源(MIT), dữ liệu kho原生,可直接读取 Snowflake/BigQuery/Redshift。
- Nhiều loại động cơ: 贝叶斯, tần suất học,
- 支持 CUPED、SRM、Bonferroni 和 BH 校正──
- 可自托管或使用托管云.
- Ưu tiên thích hợp với SQL như một kho dữ liệu trung tâm, được kiểm soát bởi nhóm dữ liệu chỉ số cấp độ và muốn sử dụng phần mềm nguồn mở.

### Không xác định làm cho tính năng thống kê phức tạp hơn (Non-determinism complicates power)

相同提示词会产生不同输出──传统功效计算假设观测独立与分布(IID)──LLM 存在不确定性,有效样本量低于名义样本量──应将所需样本量乘以约1.31.5倍,作为安全余量──

### Kết quả thực tế (trả lời thực tế)

- 聊天机器人奖励模型变体: thời gian nói chuyện tăng 70%, lưu trữ tăng 30%──
- Nextdoor 邮件主题行: cải tiến phần thưởng hàm sau, CTR tăng 1%──
- Khan Academy Khanmigo:代权衡延迟与数学准确率

### 反模式:凭感觉发布(The anti-pattern: vận chuyển trên vibes)

Mỗi kỹ sư có tài chính đều có thể đưa ra bởi vì cảm thấy tốt hơn và không thông qua A/B về các chức năng phát hành. Hầu hết các chức năng này làm cho các chỉ số sản phẩm quay lại, nhưng nhóm đã không tìm thấy trong vài tháng.

### 应记住的数字(Các con số bạn nên nhớ)

- Statsig 被 OpenAI 收购: $1.1B,2025 年 9 月。
- GrowthBook:MIT 开源,贝叶斯,频率学派和序贯引擎
- CUPED 方差降幅: 30 70%
- LLM không xác định → 样本量增加3050% 余量──

```figure
mx-sequential-test
```

## 动手使用(Tận dụng nó)

`code/main.py`Sử dụng biên giới cố định và biên giới trôi qua mô phỏng A/B 测试, trình bày cách thức trôi qua để cho phép 提前停止──

## 交付成果(Ship It)

本课产 出 `outputs/skill-ab-plan.md` Nó dựa trên chức năng thay đổi  tải trọng và chuẩn bị, chọn nền tảng  cấm và lượng mẫu 

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ Tỷ lệ chuyển đổi cơ bản là 3% Ước tính tăng lên 5% khi đạt 80% Ước tính hiệu quả, cần bao nhiêu mẫu?
2. Để được giám sát y tế của NDLR khách hàng chọn Statsig hoặc GrowthBook
3. 设计 A/B 测试, theo mỗi张已解决工单的成本比较 GPT-4 与 GPT-3.5──主要指标、护指标和次要指标分别是什么?
4. Nhưng A/B  chỉ ra tỷ lệ chuyển đổi giảm 1,2%.
5. 应用 CUPED, sử dụng một能解释 60% 实验后方差的实验前协变量(平方相关系数为0.6);;计算有效样本量提升──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 评测（Eval） | “离线测试” | 在标注集上评估模型能力 |
| A/B 测试（A/B test） | “实验” | 面向真实用户的在线随机比较 |
| CUPED | “降低方差” | 通过实验前数据回归降低方差 |
| 序贯检验（Sequential test） | “可以中途查看的检验” | 允许提前停止且始终有效的程序 |
| 多重比较（Multiple comparison） | “检验族错误” | 同时运行多个检验会增加假阳性 |
| Bonferroni | “严格校正” | 将 α 除以检验数量 |
| Benjamini-Hochberg | “BH FDR” | 控制错误发现率，较不保守 |
| SRM | “分流不对” | 样本比例失配，可能是分组错误 |
| Statsig | “OpenAI 旗下” | 商业一体化平台，2025 年被收购 |
| GrowthBook | “开源的那个” | MIT 许可的数据仓库原生平台 |
| mSPRT | “序贯概率比检验” | 经典序贯程序 |

## 延伸阅读(Vì tiếp tục đọc)

- [GrowthBook：如何对 AI 进行 A/B 测试](https://blog.growthbook.io/how-to-a-b-test-ai-a-practical-guide/)
- [Statsig：超越提示词，以数据驱动 LLM 优化](https://www.statsig.com/blog/llm-optimization-online-experimentation)
- [Statsig 与 GrowthBook 对比](https://www.statsig.com/perspectives/ab-testing-feature-flags-comparison-tools)
- [Deng 等：CUPED](https://www.exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf)
- [Howard：置信序列](https://arxiv.org/abs/1810.08240)
