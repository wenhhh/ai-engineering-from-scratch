# ∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆∆

> DP-SGD vẫn là phương pháp tiêu chuẩn: inject noise in gradient update, provide formalized (epsilon, delta) 保证── nó có chi phí khá lớn về tính toán, bộ nhớ và hiệu quả; các yếu tố khác biệt riêng tư hiệu quả cao, đó là LoRA + DP-SGD, là cấu hình phổ biến trong năm 2025 (ACM 2025)── hai loại chứng cứ dường như mâu thuẫn: dựa trên các mô hình thành viên của Kim Kardashian: Canary-Based Membership Inference, Duan, v.v. 2024) báo cáo, đối với mô hình ngôn ngữ có thành công hạn; đào tạo dữ liệu chống lại việc khai thác dữ liệu, đó là Google Tralini, v.v.,2021;Nasr v.v. 25) nhưng đã phục hồi một lượng lớn các thông tin riêng tư được xác định trong năm 2025.[11]

**Type:** Build
**Languages:** Python, TypeScript (stdlib, DP-SGD noise-injection and ε-δ accountant demonstration)
**Prerequisites:** 阶段 01 · 09（信息论（information theory））、阶段 10 · 01（大模型训练（large-model training））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义 (epsilon, delta) -差分隐私,并陈述 DP-SGD 的操作步骤──
- 解释 20242025 năm chứng cứ mâu thuẫn: Kim丝雀 MIA và đào tạo dữ liệu提取呈现不同图景──
- Nói rõ PMixED, và tại sao dự đoán bảo mật trong thời gian được đưa ra có thể thay thế cho DP  đào tạo.
- Nói thông qua LLM phản逆转差分隐私的攻击──

## 问题(Vấn đề)

LLM 会记忆数据――Carlini 等人 năm 2021 cho thấy, mô hình ngôn ngữ sản xuất có thể dựa trên yêu cầu từng chữ tái hiện bài tập văn bản――差分隐私(DP) là phương pháp phòng thủ hình thức hóa: thông qua bài tập, để cho sự không nhạy cảm của các mô hình đào tạo đơn lẻ được chứng minh――20242025 năm bằng chứng cho thấy, DP-SGD có nhu cầu, nhưng ε 值 được triển khai có thể không phù hợp với mô hình đe dọa.

## 核心概念 (Phái niệm)

### (ε, δ) -差分隐私 (khác biệt về quyền riêng tư)

Nếu đối với bất kỳ sự khác biệt chỉ có một mẫu hai tập hợp dữ liệu, và bất kỳ sự kiện $S$, tự nhiên hóa toán học$M$均满足下式,则称其为 $(\varepsilon, \delta)$- DP:

```math
P(M(D) \in S) \le e^{\varepsilon} \cdot P(M(D') \in S) + \delta.
```

Ý nghĩa của nó là: Output phân bố đủ gần, mức độ gần bằng ε 参数化, do đó loại bỏ xác suất là ngoại lệ của δ, không thể xác định đáng tin cậy bất kỳ đóng góp của một cá nhân nào.

### DP-SGD

Abadi 等人 năm 2016 đã đưa ra các bước tiêu chuẩn:
1. 采样一个小批次 (Mini-Batch)
2. 计算逐样本梯度 (Phần số mỗi ví dụ)
3. Cắt từng mô hình từ độ C đến giá trị C.
4. Đối với các bước cắt giảm và sau đó, và gia nhập các tiêu chuẩn khác nhau.$\sigma \cdot C$ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng
5. Sử dụng 带噪音的和更新参数──

 chi phí bảo mật do nhân viên kế toán) theo dõi, ví dụ như nhân viên kế toán (Moments Accountant) hoặc Rényi DP 记账器。 Trong tài liệu LLM  báo cáo ε  giá trị thay đổi rõ ràng theo mô hình đe dọa, độ nhạy dữ liệu và mục tiêu hiệu quả; không có mặc định chung  an toàn  của ε。 Một số ví dụ công khai của trường hợp đào tạo LLM                                                                                                                                                                                                               

### LoRA + DP-SGD

Đối với việc thực hiện đầy đủ mô hình tiền tuyến DP-SGD, chi phí khó chịu. LoRA (Hu 等,2022) sẽ hạn chế độ nâng cấp trong các bộ điều chỉnh nhỏ, do đó giảm nhu cầu lưu trữ theo từng mô hình). LoRA + DP-SGD là quy định phổ biến năm 2025.

### 20242025 年的证据矛盾(The 2024-2025 Spin)

两条证据路线 là:

- **金丝雀 MIA（Canary MIA，Duan 等，2024）。**Nhóm nghiên cứu nghiên cứu về thành công trong mô hình ngôn ngữ dường như cho thấy MIA rất khó.
- **训练数据提取（Training-Data Extraction，Carlini，2021；Nasr 等，2025）。**Sử dụng mô hình gợi ý trước, đo lường nó có thể phục hồi theo từng từ không.

Giải thích của 3 tháng 3 năm 2025: ArXiv:2503.06808) chỉ ra, hai phép đo là những điều khác nhau. MIA  nhắm vào các mẫu kim côn được thấm vào hỏi  mẫu e có trong D? 提取则 hỏi  tôi có thể phục hồi nội dung D? đối với sự riêng tư thực sự quan trọng là  dễ dàng nhất để lấy  mẫu; Kim côn không nhắm vào khả năng thấm vào để tối ưu hóa, do đó đánh giá thấp nguy cơ này.

Thiết kế mới của Kim Cơn đã giúp mô hình bóng không cần thiết (Shadow Models) cũng có thể thực hiện MIA dựa trên tổn thất, và lần đầu tiên LLM được chứng minh bằng DP thực hiện đã hoàn thành kiểm toán DP phi thường.

### DP 训练的替代方案 (Phác thảo cho đào tạo DP)

- **PMixED（arXiv:2403.15638）。**Trong khi suy luận, nó sử dụng các chuyên gia hỗn hợp trên phân bố các từ sau; mỗi chuyên gia chỉ nhìn thấy một phần dữ liệu đào tạo, tập hợp khi gia nhập tiếng ồn để thực hiện DP.
- **DP 合成数据生成（DP Synthetic Data Generation，Google Research，2024）。**Trước tiên sử dụng DP-SGD để thực hiện LoRA 微调, tái lấy dữ liệu tổng hợp, cuối cùng sử dụng dữ liệu tổng hợp để đào tạo.

Cả hai đều tránh được chi phí hiệu quả của việc đào tạo DP hoàn chỉnh, nhưng tương ứng đã sử dụng mô hình đe dọa khác nhau.

### 通过 LLM 反逆转差分隐私(Differential Privacy Reversal thông qua LLM Feedback)

Đây là một cuộc tấn công mới xuất hiện vào năm 2025: số lượng tín nhiệm của mô hình đào tạo DP sẽ được trải qua như một giao diện truy vấn, được sử dụng để xác định lại cá nhân.

防守方式是:不暴露信度,或在暴露前进行截断或量化──这是除 (ε, δ) -DP 训练之外的额外要求──

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 2021  Bài thảo luận về sự phân biệt và công bằng, Bài 22  Bài thảo luận về quyền riêng tư, Bài 23  Bài thảo luận về việc thực hiện nguồn gốc theo dõi thông qua nước, Bài 27  Bài thảo luận về quản lý nguồn dữ liệu ở cấp độ quản lý.

```figure
an-dp-clip-noise
```

## 动手使用(Tận dụng nó)

`code/main.py`Trong tập dữ liệu phân loại hai của đồ chơi mô phỏng DP-SGD. Bạn có thể quét số âm thanh nhân s và cắt số c, theo dõi (ε, δ)  ngân sách và tỷ lệ xác định giá.

## 交付成果(Ship It)

本课产 出 `outputs/skill-dp-audit.md` Định nghĩa ngôn ngữ mô hình triển khai DP tuyên bố, nó sẽ kiểm tra (ε, δ) số giá trị, sử dụng ghi bàn, MIA đánh giá quy trình, cũng như xem liệu nó đã đánh giá các đường tấn công của sự phơi bày niềm tin.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖扫描$\sigma \in \lbrace 0.5, 1.0, 2.0 \rbrace$, báo cáo (ε, δ) với tỷ lệ thực hiện,并 chỉ ra hiệu quả ở bất cứ điểm nào của sự sụp đổ.

2. 实现金丝雀样本插入和对数损失测试――测量 $\sigma = 1.0$时,DP-SGD 前后的检出率──

3. 阅读 Nasr 等人 2025 về nghiên cứu về đào tạo dữ liệu thu thập. Tại sao ở trung bình ε, tỷ lệ thành công trong thu thập không giảm? Điều này có nghĩa là gì đối với việc đánh giá sử dụng MIA?

4. Sử dụng PMixED ((arXiv:2403.15638) thiết kế một bộ phận hoàn toàn trong quá trình xử lý.

5. 概述通过 LLM 反逆转 DP的攻击――设计一种限制信分数泄露的对策,并估计其部署成本――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| DP | “(ε, δ)-差分隐私” | 形式化隐私：相邻数据集发生变化时，输出分布仍接近 |
| DP-SGD | “注入噪声的 SGD” | 梯度裁剪加高斯噪声，是标准 DP 训练方法 |
| LoRA + DP-SGD | “高效隐私微调” | 对低秩适配器执行 DP-SGD，是 2025 年的标准配置 |
| 成员推断攻击（MIA） | “成员推断” | 判断某个样本是否出现在训练数据中的攻击 |
| 金丝雀样本（Canary） | “插入的水印样本” | 用于测量 DP 泄露的独特训练样本 |
| PMixED | “隐私推理混合方案” | 通过下一词元分布上的混合专家实现推理时 DP |
| DP 逆转（DP Reversal） | “置信度泄露攻击” | 将模型置信度作为查询接口进行重新识别的攻击 |

## 延伸阅读(Vì tiếp tục đọc)

- [Abadi 等 — DP-SGD（arXiv:1607.00133）](https://arxiv.org/abs/1607.00133) 标准 DP 训练算法
- [Carlini 等 —《提取训练数据》（arXiv:2012.07805）](https://arxiv.org/abs/2012.07805) 经典提取论文
- [Duan 等 — LLM 上的金丝雀 MIA（arXiv:2402.07841，2024）](https://arxiv.org/abs/2402.07841) Thành công hạn chế của MIA
- [Kowalczyk 等 — 审计 LLM 的 DP（arXiv:2503.06808，2025 年 3 月）](https://arxiv.org/abs/2503.06808) 解释证据矛盾
- [PMixED（arXiv:2403.15638）](https://arxiv.org/abs/2403.15638) 推理时隐私预测
