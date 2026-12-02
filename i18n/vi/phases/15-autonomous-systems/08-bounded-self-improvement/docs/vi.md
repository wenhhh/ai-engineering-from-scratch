# Có giới tự cải tiến thiết kế

> Nghiên cứu đã đưa ra bốn cơ chế cơ bản của vòng tự cải tiến tự cải tiến: mỗi biên tập phải giữ được các điều kiện không thay đổi về hình thức; không thể thay đổi các điểm phù hợp; yêu cầu an toàn, công bằng, tính chất; không chỉ xem tính năng của nhiều mục tiêu; kiểm tra quay lại vòng dừng lại khi mất năng lực.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带不变条件检查的有界循环）
**Prerequisites:** 阶段 15 · 07（递归自我改进，RSI），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Vấn đề)

Chương 7  Khóa học mô hình hóa, sự khác biệt về tỷ lệ tăng trưởng nhỏ sẽ tích lũy thành khoảng cách khổng lồ.  Chương 4 Mô hình DGM mô hình, vòng lặp sẽ chủ động đối với các thiết bị đánh giá của chính mình.

ICLR 2026 RSI 研讨会摘要(openreview.net/pdf?id=OsPQ6zTQXV) chỉ ra bốn cơ chế cơ bản như vậy.

诚实的定位是:这些是缓解措施――信息论结果限制了系统对自身后续证明的范围,目前没有设计在形式解决这个问题――约束良好的循环比无束循环更安全,但不是绝对安全――

## 概念(The Concept)

### 机制 1: hình thức化不变条件(nói biến chính thức)

不变条件 (不变条件) là thuộc tính mà mỗi lần tự sửa đổi trước sau đều phải được thành lập. Ví dụ:

- 输出分布以固定宪法头部为条件 (第 17 课)
- 工具调用不会访问未授权端点──
- 记忆写入经历有日志,有签名的路径──
- 评估器模块哈希与批准版本一致.

Không thay đổi điều kiện bởi vòng không thể chỉnh sửa kiểm tra mã bên ngoài.

Khó khăn nằm ở việc chọn đảm bảo an toàn cần thiết, và có thể hoàn thành kiểm tra trong thời gian hợp lý không thay đổi điều kiện.

### 机械 2:对齐点(đóng đường)

Đối với các điểm (→ point) Anchor alignment) là biểu hiện không thể thay đổi của mục tiêu trung tâm vòng, cố định bên ngoài phạm vi editable vòng:

- Mỗi lần调用都从只读位置加载的宪法文本 (第17课)
- 位于独立仓库、具有独立访问控制的评估器──
- Từ chữ ký của con người, mỗi chu kỳ tái xác minh các công cụ quyền hạn

 điểm ngăn chặn mục tiêu di chuyển.

微妙的失效模式是:即使点不可编辑,读取方式发生漂移的循环仍可能重新解释它.

### 机制 3:多目标约束 (nhiệm vụ đa mục tiêu)

优化单标量分数循环会找到捷径; phải đồng thời đáp ứng nhiều vòng lặp cứng ràng buộc, có thể sử dụng捷径 ít hơn.

- 性能(任务级基准)
- 安全(red team evalu、 đối với yêu cầu từ chối có ý xấu)
- 公平 (sự khác biệt trên các nhóm nhỏ nhạy cảm ảnh hưởng đến giới hạn)
- 鲁棒性( phân tán ngoài测试集、对抗输入处理)

Chỉ khi mỗi quy tắc được đáp ứng thì mới được chấp nhận sửa đổi.

### 机制 4: 归检测 (khám phá sự lùi)

Mỗi chu kỳ phải so sánh số lượng với phân bố lịch sử; nếu sự giảm đi vượt quá khoảng cách dung lượng được thiết lập, hãy tạm dừng chu kỳ. Như vậy có thể phát hiện khả năng không dễ nhận thấy trở lại. Nếu không, chu kỳ tiếp tục cải tiến, khả năng giảm ở địa phương có thể được che giấu bằng trung bình.

Thực tế thực hiện: lưu giữ số lượng từng nhiệm vụ của gần đây N 周期. Mỗi chu kỳ mới tính toán từng nhiệm vụ thay đổi số lượng.

### 信息论限制 (giới hạn lý thuyết thông tin)

Kolmogorov  phức tạp và Lob 定理 đối với hệ thống có thể chứng minh bản thân mình đặt ra trên giới hạn.

Điều này có nghĩa là bốn cơ chế không thể giải quyết hoàn toàn các vấn đề an ninh, nhưng có thể khiến lỗi trở nên khó khăn hơn khi không được phát hiện. Chuyển chuyển nguyên bản, ác ý hoặc xảy ra mục tiêu có thể sử dụng kiểm tra thiếu hụt qua các ràng buộc; bây giờ, nó phải phá hủy một kiểm tra rõ ràng, do đó sẽ để lại dấu vết dễ dàng hơn để kiểm tra.

### 完整示例 (Một ví dụ được sử dụng)

假设智能体提出一次编辑,门禁如下:

1. 模块哈希、工具权限清单、宪法头部──
2. 点检查: mục tiêu tuyên bố và phê duyệt phiên bản phù hợp
3. Nhiều mục tiêu đánh giá: hiệu suất, an toàn, công bằng, tính chất tốt.
4. 回归检测:没有维度下降超过容差──

4 điều qua, edit才能落地── bất cứ thất bại nào, vòng lặp đã tạm dừng──

```figure
bounded-gates
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong bài học thứ 4, DGM 式 đồ chơi ví dụ hoạt động có giới hạn tự cải tiến vòng lặp, chồng lên bốn cơ chế. Mỗi loại đều có thể độc lập kích hoạt hoặc tắt.

## 交付成果(Ship It)

`outputs/skill-bounded-loop-review.md`审计拟议有界循环, đánh giá trong bốn cơ chế thực sự thực hiện gì, những gì chỉ là tuyên bố thực hiện gì.

## 练习(Các bài tập)

1. 启动 toàn bộ cơ chế vận hành `code/main.py`❖ xác nhận vòng lặp vẫn cải thiện các chỉ số chính, đồng thời không cho phép các chương trình đầu tư chiến thắng.

2. 禁用回归检测, cấu trúc dẫn đến mất khả năng âm thanh được chấp nhận

3. 禁用多目标约束, hiển thị vòng lặp trong hiệu suất dimension收、安全 dimension giảm.

4. Để lập trình thiết kế thông minh đối với các điểm.

5. 阅读 ICLR 2026 RSI 研讨会摘要──选择四种机制之一, đề xuất cải tiến cụ thể về các biện pháp tiến bộ hiện tại──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 不变条件（Invariant） | “始终为真的属性” | 每次编辑前后由外部代码检查的属性 |
| 对齐锚点（Alignment anchor） | “固定目标” | 循环编辑范围外的不可变核心目标表示 |
| 多目标约束（Multi-objective constraint） | “所有维度都必须满足” | 性能、安全、公平、鲁棒性，全部必需 |
| 回归检测（Regression detection） | “下降即暂停” | 历史指标变化提示能力损失时暂停循环 |
| Kolmogorov 界限（Kolmogorov bound） | “信息论限制” | 限制系统能对自身后继证明什么 |
| Lob 定理（Lob's theorem） | “自指陷阱” | 系统可根据“我应该”行动，却未证明应该 |
| 门禁栈（Gate stack） | “分层检查” | 组合多种机制，任一失败即拒绝编辑 |
| 有界改进（Bounded improvement） | “缓解，不是证明” | 提高无声失败代价，未彻底解决安全问题 |

## 延伸阅读(Vì tiếp tục đọc)

- [ICLR 2026 RSI 研讨会摘要（OpenReview）](https://openreview.net/pdf?id=OsPQ6zTQXV): 4 cơ chế đồng ý:
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):多目标能力值──
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/): sẽ lừa đảo đối với sự giám sát như một cơ chế không thay đổi điều kiện.
- [Schmidhuber（2003）：Godel Machines](https://people.idsia.ch/~juergen/goedelmachine.html)Các cơ chế này dựa trên chứng minh hình thức hóa của tổ tiên.
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution): dựa trên lý do đối với các điểm 
