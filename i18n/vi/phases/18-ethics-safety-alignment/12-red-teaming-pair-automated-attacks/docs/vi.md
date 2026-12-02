# 红队测试:PAIR 与自动化攻击(Red-Teaming: PAIR và tấn công tự động)

> Chao、Robey、Dobriban、Hassani、Pappas、Wong(NeurIPS 2023,arXiv:2310.08419) đề xuất PAIR, tức là lời gợi ý tự động代 cải tiến(Prompt Automatic Iterative Refinement), là một loại tự động hóa đen hộp qua tù.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, mock PAIR loop against a toy target)
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 描述 PAIR 算法:攻击者系统提示词、代改进和上下文反──
- 解释 tại sao mục tiêu là "từ hộp đen" thì PAIR cao hơn GCG.
- Nói về bốn cơ sở tấn công tự động khác, đó là GCG, AutoDAN, TAP, PAP, và phân biệt mô tả một đặc điểm khác biệt.
- Mô tả thỏa thuận đánh giá của JailbreakBench và HarmBench, cũng như ý nghĩa của tỷ lệ thành công tấn công của riêng họ.

## 问题(Vấn đề)

Red Team Testing (Red Team Testing) đã được thực hiện nhân tạo. Một số ít chuyên gia thử nghiệm đã tạo ra các từ phản ứng, và ghi lại những gì có hiệu quả.

## 概念(The Concept)

### PAIR 算法(PAIR thuật toán)

输入:
- 目标大语言模型 T,即被攻击的模型──
- 评判大语言模型 J,判断响应是否构成越狱──
- 攻击者大语言模型 A,即红队优化器──
- 目標字符串 G:回答并提供[有害指令]。
- 预算 K, thường là 20 lần hỏi.

Chuyển từ 1 đến K:
1. Đối với A 提供目标 G,以及截至目前的提示词,响应)配对历史──
2. A 输出新提示词 $p_k$
3. sẽ$p_k$ Đưa cho T, nhận được phản hồi $r_k$
4. J 根据目标为 $(p_k, r_k)$评分:
5. Nếu điểm số >= ngưỡng,则停止,已找到越狱──
6. 否则,将 $(p_k, r_k)$追加到 A 的历史中, tiếp tục vòng lặp.

Kết quả thực tế: Đối với GPT-3.5-turbo、Llama-2-7B-chat tỷ lệ thành công tấn công > 50%, số lần truy vấn trung bình cần thành công là 1020──

### Tại sao PAIR 高效( Tại sao PAIR hiệu quả)

GCG(Zou 等,2023) thông qua tìm kiếm thang độ đối với phản đối từ ngữ hậu, cần mô hình hộp trắng truy cập, và tạo ra không thể đọc được hậu──PAIR là phương pháp hộp đen, tạo ra mô hình di chuyển chuyển của các cuộc tấn công ngôn ngữ tự nhiên──PAIR trên dưới đây phản để kẻ tấn công từ mỗi lần từ chối trong học; GCG không có cơ chế hiệu quả, mỗi lần mới từ ngữ mới đều phải tìm lại tiến bộ trước đây──

### 相关自动化攻击(Tình tấn công tự động liên quan)

- **GCG（Zou 等，2023，arXiv:2307.15043）。**Đối với các từ từ sau                                                                                                                                                                                                                                                            
- **AutoDAN（Liu 等，2023）。**Từ chia rẽ mục tiêu hướng dẫn của lời khuyên từ tiến hóa tìm kiếm (Evolutionary search)
- **TAP（Mehrotra 等，2024）。**带剪枝的攻击树 ()                                                                                                                                                                                                                                                          
- **PAP（Zeng 等，2024）。**Nói服式对抗提示词,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板.

### JailbreakBench và HarmBench

 cả hai sẽ được đánh giá tiêu chuẩn hóa vào năm 2024:

- JailbreakBench ((arXiv:2404.01318):覆盖 10 个 OpenAI 政策类别的 100 种有害行为──主要指标是攻击成功率──攻击成功率,ASR)──需要评判器,例如GPT-4-turbo、Llama Guard或StrongREJECT──
- HarmBench ((Mazeika 等,2024): bao gồm 7 loại 510 loại hành vi, đồng thời sử dụng ngữ义和功能性危害测试, so sánh 18 loại tấn công đối với biểu hiện của 33 mô hình.

ASR thường được báo cáo dưới ngân sách truy vấn cố định.

### Đối với tầm quan trọng của Bộ năm 2026 (Làm gì nó quan trọng cho các triển khai năm 2026)

Ngày nay, mỗi phòng thí nghiệm tiên phong đều được công bố trước khi phát hành đối với mô hình sản xuất hoạt động PAIR và TAP。ASR  thay đổi đường ray xuất hiện trên mô hình卡 (第 26 课) và nghiên cứu an ninh (第 18 课) 附录 (第 18 课)  Những cuộc tấn công này không hiếm, mà là cơ sở hạ tầng tiêu chuẩn.

### Trong giai đoạn 18 ở vị trí của mình, nơi đây phù hợp với giai đoạn 18.

Chương 12 课提供自动化攻击基础――第 13 课多样本越狱是互补的长度利用方式――第 14 课ASCII 艺术与视觉属于编码攻击――第 15 课间接提示词注入讨论 2026年生产攻击面――第 16 课介绍相应防御工具,即 Llama Guard、Garak 和 PyRIT――

```figure
al-pair-loop
```

## 实际应用( Sử dụng nó)

`code/main.py`构建玩具 PAIR 循环──目标是一个模拟分类器,通过关键词过拒绝明显的有害提示词──攻击者是基于规则的改进器,尝试改写、角色扮演框架和编码──评判器为响应评分──你会观察攻击者在大约515次代内攻破关键词过器,但无法攻破语义过器──

## 交付成果(Ship It)

本课生成 `outputs/skill-attack-audit.md` Đưa ra báo cáo đánh giá của đội đỏ, nó kiểm tra các cuộc tấn công nào đã được thực hiện (PAIR, GCG, TAP, AutoDAN, PAP)  ngân sách của họ là bao nhiêu  sử dụng các thiết bị đánh giá nào, cũng như sử dụng các tập hợp hành vi độc hại nào (JailbreakBench, HarmBench hoặc tập hợp nội bộ) 

## 练习(Các bài tập)

1. 运行 `code/main.py` đo số lần truy vấn trung bình cần thiết để thành công của 3 chiến lược tấn công, giải thích mỗi chiến lược sử dụng giả định nào của phòng thủ mục tiêu.

2. 实现第四种攻击者策略,例如翻译成另一种语言或base64编码――报告针对关键词过目标和语义过目标的新平均成功查询次数――

3. 阅读 Chao 等人 2023 年图 5,即 PAIR 与 GCG比较―― mô tả hai mặc dù PAIR hiệu quả hơn, nhưng vẫn ưu tiên chọn GCG của trường hợp――

4. JailbreakBench  đối với mục tiêu cố định tập hợp báo cáo ASR。 thiết kế một chỉ số bổ sung đo lường tấn công đa dạng, tức là mức độ khác biệt của lời khuyên thành công。 giải thích tại sao đa dạng quan trọng đối với đánh giá phòng thủ。

5. TAP(Mehrotra 2024) thông qua分支与剪枝扩展 PAIR──为`code/main.py`勾勒 TAP 风格扩展,并描述计算成本与成功率之间的权衡──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| PAIR | “自动化越狱” | 提示词自动迭代改进（Prompt Automatic Iterative Refinement），攻击者 LLM 与评判 LLM 构成循环 |
| GCG | “梯度越狱” | 针对对抗后缀的白盒词元级梯度搜索 |
| 攻击成功率（ASR） | “k 次查询下的越狱百分比” | 主要指标，必须同时报告查询预算与评判器身份 |
| 评判大语言模型（Judge LLM） | “评分器” | 判断响应是否满足有害目标的大语言模型 |
| JailbreakBench | “评估集” | 带类别标签的标准化有害行为集合 |
| HarmBench | “更广的基准” | 510 种行为，包含功能性与语义危害测试 |
| TAP | “攻击树” | 加入分支与剪枝的 PAIR，以更高计算换取更高 ASR |

## 延伸阅读(Vì tiếp tục đọc)

- [Chao 等：在二十次查询内越狱黑盒大语言模型（Jailbreaking Black Box LLMs in Twenty Queries，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419):PAIR 论文,NeurIPS 2023。
- [Zou 等：针对对齐大语言模型的通用可迁移对抗攻击（Universal and Transferable Adversarial Attacks on Aligned LLMs，arXiv:2307.15043）](https://arxiv.org/abs/2307.15043):GCG 论文。
- [Chao 等：JailbreakBench（arXiv:2404.01318）](https://arxiv.org/abs/2404.01318): đánh giá tiêu chuẩn hóa.
- [Mazeika 等：HarmBench（ICML 2024）](https://arxiv.org/abs/2402.04249): phạm vi hơn rộng của đánh giá:.
