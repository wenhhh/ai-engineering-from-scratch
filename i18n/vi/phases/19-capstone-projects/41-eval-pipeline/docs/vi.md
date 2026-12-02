# 综合实践第 41 课:完整评估管线(Capstone Lesson 41: Đường ống đánh giá đầy đủ)

>  tập thể qua kiểm soát đường cong mất tích, đánh giá nhưng cần thiết kế đặc biệt.  tập thể xây dựng một ống đánh giá, nhận mô hình ngôn ngữ tốt, chạy bốn loại đánh giá khác nhau,汇总为任务报告,并提供本地模拟的大语言模型裁判,使循环无需网络即可运行.

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong một biến thể nhỏ, người dùng có thể tìm thấy một số thông tin về sự biến đổi.
- Đối với thực tế ngắn gọn lời nói运行 hoàn toàn phù hợp
- 规范化预测与参考字符串,计算词元级 F1(Token-level F1)。
- 构建本地模拟 大语言模型裁判 (LLM-as-judge), theo 15 分评价模型输出──
- Phân tích đánh giá bốn phần trong một báo cáo bổ sung quyền lực, và cung cấp từng nhiệm vụ chi tiết.

## 问题(Vấn đề)

单指标无法描述语言模型――困惑度反映模型对语言分布的适应程度,却不说明它能否答题――完全匹配检查是否输出标准字符串,却惩罚正确的改述――词元 F1 允许改述,却会被内容错误但词汇重叠的答案欺骗――大语言模型裁判能捕捉定性维度,但成本高且具有随机性――

Các quy trình thực tế cần bao gồm tất cả bốn yếu tố. Mỗi đánh giá bao gồm các quy mô khác của các thiếu sót, chạy trên các bộ dữ liệu khác nhau để lại cho thiết kế chỉ số.

Bài học này sử dụng một file từ đầu đến cuối để xây dựng đường ống này.

## 概念(The Concept)

```mermaid
flowchart LR
  Model[已训练模型] --> PPL[困惑度评估<br/>留出语言建模数据]
  Model --> EM[完全匹配评估<br/>事实性短答案]
  Model --> F1[词元 F1 评估<br/>开放式答案]
  Model --> J[模拟裁判<br/>1–5 分]
  PPL --> R[报告]
  EM --> R
  F1 --> R
  J --> R
  R --> A[(汇总分数)]
```

Mỗi bài đánh giá đều là`(model, dataset) -> EvalResult`Kết quả mang theo giá trị chỉ số, chi tiết từng mẫu của kiểm tra, cũng như tên gọi của tổng số.

## 正确统计困惑度 (Đáng hiểu lầm, đếm đúng)

困惑度 là `exp(mean negative log-likelihood per token)`❖ thực hiện có hai rẫy:

- 平均值 phải được tính theo vị trí thực tế của từ, chứ không phải theo khối lượng của chuỗi dài.
- 模型预测下一词元, vì vậy vị trí `i`                                                                                                                                                                                                                                                              `i+1`Từ ngữ:                                                                                                                                                                                                                                                              

 đánh giá từng lô gia tăng không lấp đầy vị trí `-log p(token)`Và số lượng từ trong số đó là lớn hơn so với số lượng trung bình, và trung bình mỗi nhóm sẽ được trao cùng trọng lượng cho mỗi nhóm, do đó trọng lượng của từng từ trong nhóm ngắn sẽ cao hơn khối lượng dài.

## 带规范化的完全匹配 (đúng phù hợp với chuẩn hóa)

评估运行框架 (Hành động)

- 转小写――
- Để bỏ cái đầu của nó.
- Sẽ có một khoảng trống bên trong.
- Nếu hai bên chỉ có điểm khác nhau, bỏ đi cuối cùng kết thúc điểm khác nhau`.``!``?`(■)

规范化让完全匹配具有实用价值──模型回答 `"Paris"`Đúng vậy,`"Paris."`Cũng đúng,`"  paris  "`Cũng đúng. Chỉ số vẫn yêu cầu quy định.

## 正确计算词元 F1(Token F1, đúng hướng)

词元 F1 là dựa trên 词元袋 (Thùng mã thông báo) tính toán tỷ lệ chính xác và tỷ lệ triệu hồi, bước là như sau:

1. 规范化预测与参考,规则与完全匹配相同.
2. 将两者各自分成词元列表 (按空白分词)
3. 统计多重集交集(Multiset giao lộ)。
4. 精确率 = `intersection_count / len(pred_tokens)`◊召回率 = `intersection_count / len(ref_tokens)`F1 为调和平均数

预测和参考都为空时,F1为1(空匹配); chỉ một bên trong空时,F1为0──

## 本地模拟大语言模型裁判 (Tình phán)

Trọng tài thực sự là thông qua API  truy cập mô hình phía trước. Trọng tài này phải hoạt động trực tuyến, vì vậy, Trọng tài mô hình là định tính đánh giá: nhận lệnh, mô hình dự đoán và tham khảo, trả về.`{1, 2, 3, 4, 5}`Trung ương số phân số và một dòng lý do:

- 规范化预测等于规范化参考时为 5。
- 预测与参考词元 F1 ít nhất là 0,8 时为 4。
- 词元 F1 在 `[0.5, 0.8)`时为3
- 词元 F1 在 `[0.2, 0.5)`时为 2:
- 其他情况为 1──

Đây không phải là một phiên bản thực, nhưng kết nối là đúng. Sau đó chỉ cần thay đổi một hàm để chuyển thành mô hình thực, đường ống không cần quan tâm.

```mermaid
flowchart LR
  Inst[指令] --> Judge[模拟裁判]
  Pred[预测] --> Judge
  Ref[参考] --> Judge
  Judge --> Score[1–5 分]
  Judge --> Why[理由]
```

## 汇总(Tổ hợp)

总分是规范化评估分数的加权平均―― Mỗi đánh giá báo cáo riêng `[0, 1]`范围分数:

- 困惑度:按 `1 / (1 + log(perplexity))`归一化──困惑度 1 映射为 1,无穷映射为 0──
- 完全匹配: đã có`[0, 1]`≈ ≈
- 词元 F1: đã ở `[0, 1]`≈ ≈
- Trọng tài: trừ 5

权重可配置,默认组合为困惑度 0.2、完全匹配 0.3、词元 F1 0.3、裁判 0.2──权重选择是产品决策,本课提供调节项供您实验──

```figure
cg-eval-quadrant
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
  Data[(留出夹具<br/>LM / EM / F1 / Judge)] --> Suite[EvalSuite]
  Model[已训练模型] --> Suite
  Suite --> PE[perplexity_eval]
  Suite --> EE[exact_match_eval]
  Suite --> FE[token_f1_eval]
  Suite --> JE[judge_eval]
  PE --> Agg[汇总器]
  EE --> Agg
  FE --> Agg
  JE --> Agg
  Agg --> R[FinalReport<br/>逐任务 + 汇总]
  R --> JSON[(report.json)]
  R --> Pretty[标准输出表格]
```

`EvalSuite`là một bộ sắp xếp đơn giản. Mỗi đánh giá là một hàm độc lập, nhận`(model, tokenizer, dataset, config)`, quay lại`EvalResult``Aggregator`收集结果并生成最终报告――演示印表格,再写入 JSON副本,供下游持续集成(CI)读取──

## Bạn sẽ xây dựng gì (What you will build)

实现包含一个 `main.py`和测试.

1. `TinyGPT`Chương 3840: Các cấu trúc giải mã độc lập được sử dụng trong các lớp học, bao gồm trong đó để đảm bảo độc lập của khóa học.
2. `InstructionTokenizer`:带 INST / RESP / PAD 特殊词元的字节分词器──
3. Có 4 bộ: ngôn ngữ xây dựng, ngôn ngữ kết hợp, tập hợp hoàn toàn, tập hợp và tập hợp thẩm phán, mỗi tập hợp có 20 mẫu xác định.
4. `perplexity_eval`: trở lại có sự bối rối với sự mất mát của từng từ`EvalResult`
5. `exact_match_eval`: trả lại trung bình hoàn toàn phù hợp và từng mẫu ghi lại.
6. `token_f1_eval`: trả lại trung bình từ F1 和逐样本记录──
7. `mock_judge`Với`judge_eval`: từng mẫu số và lý do, cũng như toàn bộ tập trung số trung bình
8. `Aggregator.normalise`:逐评估归一化规则──
9. `Aggregator.aggregate`: tăng cường trung bình và kết hợp
10. `run_demo`: ngắn hạn đào tạo mô hình mô hình, thực hiện bốn đánh giá, in báo cáo biểu mẫu, viết vào JSON, thành công khi 0 xuất

## 阅读报告(Đọc báo cáo)

报告分三层:顶部是总分,其下是四项评估数值,再下是诊断用单样子明细――失败的CI运行通常需要总分,而追查回归问题的评审需要单样子明细,查看模型答错了哪些输入――

JSON 导出 sử dụng stable key, làm cho CI 看板可跨版本绘制趋势线──格式化表格则供训练后查看终端的人阅读──

## 拓展目标(Tạo ra các mục tiêu)

- 添加校准(Calibration) đánh giá: mô hình mềmmax 概率与准确率是否匹配?
- 添加鲁棒性(Robustness) đánh giá: cho mỗi mẫu chỉ số 扰动(错字、改述、干扰项), báo cáo các loại 扰动下 chỉ số 降量。
- 将模拟裁判替换为通过HTTP调用真实模型,函数签名不变──
- 添加逐任务权重学习: không sử dụng trọng lượng cố định, mà là phù hợp với trọng lượng, làm cho các mô hình xếp hạng phù hợp với mục tiêu và thứ tự ưu tiên.

Thực hiện cung cấp bốn đánh giá, tổng kết và báo cáo.
