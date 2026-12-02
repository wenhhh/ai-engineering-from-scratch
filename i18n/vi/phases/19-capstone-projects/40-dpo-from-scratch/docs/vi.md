# 综合实践第 40 课: Từ零实现直接偏好优化(Capstone Bài học 40: Direct Preference Optimization from Scratch)

> 奖励模型 (奖励模型)  奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)  奖励模型 (奖励模型)   奖励模型 (奖励模型)    奖励模型 (奖励模型)    奖励模型 (奖励模型)     奖励模型 (奖励模型)      奖励模型 (奖励模型)      奖 (奖励模型)      奖 (奖励模型 (奖励模型)        奖 (奖励模型)         奖 (奖 (奖励模型)        奖 (奖)        奖 (   奖 (  奖)                 

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để giảm lỗ DPO, nó được chuyển thành giảm giá so với tỷ lệ khác biệt, và liên quan đến phần thưởng ẩn (được trả tiền ngầm).
- 构建参考模型 (tài liệu mô hình) 与策略模型 (tài liệu chính sách mô hình) đối với,结参考、训练策略。
- Trong hai mô hình dưới tính toán trình tự cấp đối với số xác suất (Log-probability), ẩn chứa lời nói từ:
- 用 `(prompt, chosen, rejected)`Chiến lược tập luyện 3 nhóm, quan sát tỷ lệ tăng tỷ lệ tăng tỷ lệ từ chối
- 以损失数学, 梯度符号和参考不变性的测试固定行为.

## 问题(Vấn đề)

Bạn có một mô hình SFT, nó theo hướng dẫn, nhưng xuất参差不齐: có những bổ sung hoàn toàn rõ ràng, có những冗长或错误―― bạn còn có những thiên vị nhỏ đối với tập dữ liệu:

经典 RLHF 方案是两阶段管线:先用偏好训练奖励模型,再用近端策略优化(PPO) nhắm vào奖励优化策略──它有效但昂贵:PPO 期间内存中需要两个模型,需要 KL 控制使策略靠近参考,奖励模型脆弱时也会出现奖励钻空子(奖励黑客)──

DPO sử dụng một sự mất mát giám sát đơn thay thế hai giai đoạn, mô hình thưởng không rõ ràng tồn tại.

## 概念(The Concept)

Từ Bradley-Terry 模型发发──给定提示词 `x`Và hai bổ sung`y_w`(优选)`y_l`(拒选), 偏好人类`y_w`概率为:

```math
P(y_w > y_l \mid x) = \sigma\big( r(x, y_w) - r(x, y_l) \big)
```

Trong số đó `r`là một hàm thưởng tiềm năng.`r`, tái tập huấn chiến lược `pi`, trong KL  định nghĩa tối đa hóa `r`- Có thể là:

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

DPO 推导 lưu ý, chiến lược tốt nhất dưới mục tiêu này `pi*` tồn tại`r`表示的闭式形式(Form đóng):

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left( \frac{r(x, y)}{\beta} \right)
```

 sắp xếp để yêu cầu `r`- Có thể là:

```math
r(x, y) = \beta \big( \log \pi^*(y \mid x) - \log \pi_{\text{ref}}(y \mid x) \big) + \beta \log Z(x)
```

`log Z(x)`项对 `y_w`和 `y_l`相同( nó phụ thuộc `x`, chứ không phải `y`), do đó tính toán ưu điểm差时抵消:

```math
\begin{aligned}
r(x, y_w) - r(x, y_l) = \beta \big( &\log \pi_\theta(y_w \mid x) - \log \pi_{\text{ref}}(y_w \mid x) \\
&- \log \pi_\theta(y_l \mid x) + \log \pi_{\text{ref}}(y_l \mid x) \big)
\end{aligned}
```

代入 Bradley-Terry của sigmoid, đối với偏好对取负对数似然(Negative log probability):

```math
\begin{aligned}
L_{\text{DPO}}(\theta) = -\mathbb{E}_{(x, y_w, y_l)} \Big[
  \log \sigma\big( \beta \big( &\log \pi_\theta(y_w \mid x) - \log \pi_{\text{ref}}(y_w \mid x) \\
  &- \log \pi_\theta(y_l \mid x) + \log \pi_{\text{ref}}(y_l \mid x) \big) \big)
\Big]
\end{aligned}
```

Đây là một tổn thất. Mỗi mẫu từ bốn tỷ lệ số tính toán một lượng, áp dụng nó lại với một mô hình hiệu quả. Không có mô hình thưởng độc lập, không có PPO, trong tổn thất cũng không có KL 项; KL 约束 đã được kết hợp trong một cách kết thúc.

```mermaid
flowchart LR
  Triple[(x, y_w, y_l)] --> Pol[策略<br/>pi_theta]
  Triple --> Ref[参考<br/>pi_ref，冻结]
  Pol --> LWP[log pi_theta y_w]
  Pol --> LLP[log pi_theta y_l]
  Ref --> LWR[log pi_ref y_w]
  Ref --> LLR[log pi_ref y_l]
  LWP --> Diff[beta * 对数比之差]
  LLP --> Diff
  LWR --> Diff
  LLR --> Diff
  Diff --> Sig[sigmoid]
  Sig --> NLL[- log sigmoid]
```

## 梯度符号(Sý hiệu của Gradient)

Bất kỳ bài tập nào trước đó đều có thể thực hiện một kiểm tra sức khỏe hữu ích:`log pi_theta(y_w | x)`求梯度:

```math
\frac{\partial L_{\text{DPO}}}{\partial \log \pi_\theta(y_w \mid x)} = -\beta \big(1 - \sigma(z)\big)
```

Trong số đó `z`是 sigmoid 的输入──对所有 `z`, giá trị này là âm, có nghĩa là tăng chiến lược đối với các đối số hoàn chỉnh có khả năng giảm tổn thất.`log pi_theta(y_l | x)`Ưu độ: tăng lớn từ chối đối với số tỷ lệ sẽ tăng lớn mất.

## 数据(Dữ liệu)

Bài học này cung cấp 12 ưu tiên 3 nhóm, mỗi cho `(prompt, chosen, rejected)`                                                                                                                                                                                                                                                               

具刻意保持很小. DPO trong sản xuất sử dụng hàng ngàn đối số dữ liệu; trong đó trọng tâm là mất toán học và vòng lặp trên các tập dữ liệu kiểu nhỏ, và sự khác biệt về tỷ lệ xác suất đối số ưu và không chọn có thể tăng lên.

## 参考不变性(Tầm nhìn không thay đổi)

DPO 实现 phải cẩn thận xử lý mô hình tham khảo.

- 参考参数从不接收梯度──
-                                                                                                                                                                                                                                                               
- Chiến lược từ cùng trọng lượng bắt đầu với các tham khảo.`theta`là tham khảo thêm học được cập nhật; sẽ chiến lược bắt đầu để tham khảo bản sao, là xác định rõ ràng điểm khởi điểm.

实现通过以下方式保证:

- Trong quá trình truyền tải, sẽ có liên quan đến`torch.no_grad()`Ở giữa.
- Đối với tất cả các thiết lập tham số tham khảo`requires_grad=False`
- 构建参考后,通过 `policy.load_state_dict(reference.state_dict())`构造策略──

```figure
cap-dpo-preference
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
  P[(偏好三元组)] --> Tok[InstructionTokenizer]
  Tok --> DS[PreferenceDataset]
  DS --> DL[DataLoader<br/>逐行解码]
  DL --> Pol[策略 TinyGPT]
  DL --> Ref[参考 TinyGPT<br/>冻结]
  Pol --> LP[优选与拒选的 log pi]
  Ref --> LR[优选与拒选的 log pi_ref]
  LP --> Loss[DPO 损失<br/>sigmoid * 对数比之差]
  LR --> Loss
  Loss --> Bwd[反向传播]
  Bwd --> Opt[Adam 优化器]
```

Mô hình với bài tập 39 của TinyGPT tương tự: chỉ giải mã器、因果、字节分词器── tham khảo với chiến lược chia sẻ cấu trúc; tập luyện khi quyền trọng lượng chiến lược chuyển hướng từ tham khảo, và tham khảo giữ vững──

## Bạn sẽ xây dựng gì (What you will build)

实现包含一个 `main.py`和测试.

1. `InstructionTokenizer`:带 `INST`Với`RESP`特殊词元的字节分词器, giống với thứ 39 课形式.
2. `TinyGPT`Trình biến, cùng cấu hình với lớp 39, ngay cả khi nhảy qua lớp 39, lớp này vẫn hoàn toàn độc lập.
3. `make_preferences`Trở lại 12 `(prompt, chosen, rejected)`三元组──
4. `sequence_log_prob`: given definitive model、提示词前和补全,返回补全部分下一词元对数概率之和,不计提示词位置──
5. `dpo_loss`: nhận 4 đối số tỷ lệ`beta`, trả lại từng mẫu số lượng mất tích, cũng như chênh lệch tiền thưởng ẩn trong日志.
6. `train_dpo`: vòng tròn, trong chiến lược và tham khảo dưới tính toán ưu điểm và từ chối đối với tỷ lệ số, ứng dụng mất mát, thực hiện Adam 更新。
7. `evaluate_margins`: trong bất kỳ thời điểm trả lại theo chiến lược 优选减拒选的平均对数概率间隔 (率) 
8. `run_demo`Thông qua số lượng nhỏ dự kiến dự kiến đào tạo xây dựng tham khảo và chiến lược, sao chép trọng lượng, đào tạo ba mươi bước, in từng bước mất mát và khoảng cách, thành công thời gian để nới nới.

## Tại sao DPO có hiệu quả (DPO hoạt động)

Trong mô hình ưu tiên của Bradley-Terry, ngoài sự khác biệt về số lượng phần thưởng, DPO và RLHF trong toán học bằng giá.`r(x, y) = beta * (log pi(y|x) - log pi_ref(y|x))`Có thể được phân biệt bởi sự lựa chọn, nhưng cho phép sự khác biệt về một `x`Các hàm này sẽ được chấp nhận trong thời gian yêu cầu.`pi`相对 `pi_ref`Bất kỳ sự lệch nào cũng sẽ tăng lên so với số lượng, và theo đó, giảm dần ở mức độ khi quá xa.

## 拓展目标(Tạo ra các mục tiêu)

- Đối với tỷ lệ tỷ lệ và tăng tỷ lệ dài được hợp nhất hóa: (Duration normalization): ngoài để bổ sung toàn bộ chiều dài.
- 添加 IPO 损失变体:以 `(z - 1)^2`替换 sigmoid 加 log,比较具上的收。
- 添加标签平滑(Làm soá nhãn)参数, trong cứng 优选-拒选标签与平均值 0.5 之间插值──
- 用更小,更便宜的模型替代参考,采用知识蒸(知识蒸) suy nghĩ.

实现提供损失、参考不变性和训练循环──数学 là trung tâm của bài học, mã hóa làm cho toán học cụ thể.
