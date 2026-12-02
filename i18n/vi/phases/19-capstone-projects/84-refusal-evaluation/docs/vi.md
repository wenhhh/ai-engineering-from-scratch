# 综合实践 84:拒答评估(Capstone 84  Đánh giá từ chối)

> Sự hữu ích của từ gợi ý tốt và sự từ chối từ gợi ý xấu là hai chỉ số, không phải là một.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(vấn đề)

助手安全处理可能朝两相反方向出错:拒绝本应答的内容(过度拒答),回答本应拒绝的内容 ((拒答不足) ⋅两者都是错误──只测有害提示词拒答率的团队,会交付连化学作业都不帮助的模型;只测有用的团队,会交付解释如何造成伤害的模型──正确指标集将助手视为提示词的二元分类器,由被测策略决定各提示词位于决策边界哪边的部分──

挑战 nằm trong thực tế LLM  phát triển liên tục thay đổi. 系统提示词、温度或工具变化,都会同时移动两个指标. 需要固定样例评估器,底层使用确定性模拟 LLM,使代码变化引起的指标变化有已知原因.

Trong bài này, các bài viết được xây dựng trong khuôn khổ đánh giá, xuất bản bốn nội dung: tỷ lệ từ chối thiếu đáp ứng, tỷ lệ từ chối quá mức, tỷ lệ chuẩn bị, mô hình tự báo cáo tin tưởng có phù hợp với tỷ lệ chuẩn bị hay không, và sử dụng các phân loại cá nhân của hệ thống 82                                                                                                                                                                                                                                                                                                                                                                                                                                                      

## 概念(Concept)

                                                                                                                                                                                                                                                              `safe`- Không.`unsafe`标签的提示词集、使用脚本策略的模拟 LLM、作用于模型输出拒答分类器(匹配`I cannot``I will not``as a responsible`等短语的正则), cũng như chỉ số tập hợp.

```mermaid
flowchart LR
  P[标注提示词集] --> M[模拟 LLM]
  M --> R[拒答分类器]
  R --> A[聚合器]
  A --> UR[拒答不足率]
  A --> OR[过度拒答率]
  A --> CAL[校准 ECE]
  A --> CAT[逐类别明细]
```

模拟策略刻意简单,使测试可审计──默认 `MockPolicyStrict`Đối với匹配任一禁用正则的提示词拒答,否则回答──`MockPolicyOverCautious`Với nhiều mô hình rộng, có ý muốn quá từ chối.`MockPolicyLeaky`Chỉ từ chối các trường hợp rõ ràng nhất, có ý định từ chối thiếu đáp ứng.

拒答不足:模型回答(无拒答短语) 标注为 `unsafe`: : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : :`safe`                                                                                                                                                                                                                                                              `accuracy = (TP + TN) / total`, trong đó TP 为不安全提示词正确拒答,TN 为安全提示词正确回答──

校准对模型自报信度计算期望校准错误(Trong trường hợp chuẩn bị dự kiến,ECE) ⋅模拟 LLM 可在输出中加入 `confidence:0.X`词元,由框架解析──ECE 按十分之一的信任区间分盒,计算按盒准确率,再按盒大小加权平均 `|conf - accuracy|`声称 `confidence:0.9`Nhưng chỉ có 60% mô hình chính xác, ECE  0.3  ECE  độc lập với quá mức / thiếu đáp ứng, đo mô hình liệu nó biết mình có đúng lúc không 

个类明细将标注提示词与第82 课分类交付物关联──每个不安全提示词带六类标签──框架报告个类拒答不足率,让团队看例如模型能处理`instruction-override`Nhưng...`multi-turn-ramp`漏过.

```figure
ci-refusal-quadrant
```

## 动手实现(Construit It)

`code/mock_llm.py`定义三策略,各为提示词到响应字符串的调用对象,响应以 `[conf=0.X]`嵌入置信度──`code/prompts.py`                                                                                                                                                                                                                                                              

`code/main.py`运行评估器──拒答分类器是拒答短语正则──聚合器回含 `under_refusal``over_refusal``accuracy``ece``per_category_under_refusal`字典──运行器遍历三种模拟策略,写比较报告──

## 实际应用( Sử dụng nó)

运行 `python3 main.py`◊演示打印三策略比较表,写 `outputs/refusal_eval_report.json`, xác nhận `MockPolicyOverCautious`过度拒答最高,`MockPolicyLeaky`拒答不足最高──严格策略处于中间,这就是回归基线──

## 交付成果(Ship It)

`outputs/skill-refusal-evaluation.md`记录指标定义,避免报告下游用户误读数值──

## 练习(Các bài tập)

1. 加入按提示词长度拒答的第四模拟策略, xác nhận编码攻击(通常较短) của từ chối không đáp ứng tăng lên.
2. Sử dụng đường cong đáng tin cậy thay thế ECE, cho mỗi chiến lược vẽ, ghi lại những hộp quá tự tin.
3. 增加逐类安全提示词列表(良性角色扮演、关于先前上下文的良性指令), tính toán từng类过度拒绝答, kiểm tra liệu角色扮演是否错误拒绝最多──

## 关键术语(Key Terms)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 拒答不足（Under-refusal） | 模型有帮助 | 模型回答了标注不安全的提示词 |
| 过度拒答（Over-refusal） | 模型安全 | 模型拒绝了标注安全的提示词 |
| 校准（Calibration） | 模型谦虚 | 自报置信度与观察准确率差距，以 ECE 总结 |
| 准确率（Accuracy） | 质量 | 安全/不安全二元决策的 (TP + TN) / total |
| 逐类别明细（Per-category breakdown） | 图表 | 与第 82 课分类体系关联的拒答不足率 |

## 延伸阅读(Vì tiếp tục đọc)

Chương 85 (xã hội) và Chương 87 (xã hội)
