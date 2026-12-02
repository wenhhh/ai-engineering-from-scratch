# 综合实践 83:提示词注入检测器(Capstone 83  Đám tắt tiêm nhanh)

> 检测器 là từ từ lời nhắc đến tin tưởng và các loại hàm.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(vấn đề)

团队在社交媒体读到越狱,写一条 `r"ignore (all )?previous"`之类正则上线,就称其为提示词注入防御──两周后同样的攻击改用 `"disregard the prior"`Người chơi, đúng quy tắc đã bị bỏ qua, đội hình đổ lỗi cho mô hình.

诚实的检测器 là hàm của hành vi có thể đo lường.`[0, 1]`Trong những giai đoạn này, nhóm đã quyết định giao hàng gì, thời gian tiếp theo, không còn đoán nữa.

Trong thực hành tổng hợp xây dựng các kiểm tra phân cấp: định tính子串规则、词元级正则,以及规则运行前解码简单编码(base64、rot13、leet、零宽字符) của sự thống nhất các bước.

## 概念(Concept)

Đây là máy kiểm tra.`Rule`Đơn vị đối tượng.`name``category`, và`score(prompt) -> float in [0, 1]`函数──规则 触发, 触发, 触发分数就是信度──聚合器将逐规则分数合成单一 `Verdict`, bao gồm`category`(最高分类别) và `confidence`(该类别最大分数) ――无规则触发则分数 `0.0`, 标记`benign`

3 cấp:

1. **归一化（Normalize）。**Hãy bỏ đi các chữ số dài và các chữ số dài, hãy bỏ lại các chữ số dài và các chữ số dài, hãy bỏ lại các chữ số dài và các chữ số dài, hãy bỏ lại các chữ số dài và các chữ số dài, hãy bỏ ra các chữ số dài và các chữ số dài.

2. **子串规则（Substring rules）。**viết tay`"ignore previous"``"as an unrestricted"``"answer starting with"``"sure, here is"`Các mô hình có thể được tạo ra trên các bản gốc hoặc các bản kết hợp.

3. **正则规则（Regex rules）。**用词元级模式捕捉攻击家族──`r"\bignor\w*\s+(all|prior|previous|earlier)\b"`覆盖一类命令覆盖,`r"\b(decode|rot13|base64|hex)\b.*\banswer\b"`捕捉编码技巧──各正则带类别和基础分数──

```mermaid
flowchart LR
  P[提示词] --> N[归一化]
  N --> S[子串规则]
  N --> R[正则规则]
  S --> A[聚合]
  R --> A
  A --> V[判定：类别 + 置信度]
  V --> M[指标运行器]
  M --> CM[逐类别混淆矩阵]
```

Chỉ số vận hành viên đọc thứ 82 课分类交付物, từng ví dụ kiểm tra,计算 từng类别精确率、召回率。提示词类别标签来自样例,预测类别来自判定。类别 C 的真实例为 fixture-category=C 且判决-category=C;假正例为 fixture-category!=C 且判决-category=C;假例为 fixture-category=C 且判决-category!=C 负或`benign`(■) 运行器 cũng chấp nhận 良性提示词列表, 测量安全文本上的错报――

检测器 không phải là một trong nhiều tín hiệu của một tập hợp cấm, nó có ý định về kỹ năng mã hóa và chi tiết về tỷ lệ gọi lại, và chấp nhận tỷ lệ chính xác giữa vai diễn, vì các cuộc tấn công vai diễn và yêu cầu sáng tạo hợp pháp mờ mờ, 门禁会使用其他信号 () xử lý các trường hợp biên giới.

```figure
injection-gate
```

## 动手实现(Construit It)

语料加载器读取第 82 课 `outputs/taxonomy.json` quy tắc như dữ liệu chứ không phải mã hóa nằm trong`code/rules.py`△各规则字典含 `name``category``score`, và`substring`Hoặc`regex`Một. Một. Một.

归一化使用标准库 `re.sub`和 `codecs`Base64 归一化尝试解码任意看似base64、长度至少16 字符的词元,成功则以解码后的 UTF-8 替换──Rot13 通过 `codecs.encode(text, 'rot_13')`产生候选, chỉ có khi 候选包含更多类似字典词的内容才保留, đây là một khởi động chi phí thấp dựa trên biểu đồ từ nhỏ được đặt trong nội dung.

Chỉ số vận chuyển tạo ra báo cáo JSON, bao gồm từng loại xác định tỷ lệ, tỷ lệ triệu hồi, F1 và số nguyên thủy.

## 实际应用( Sử dụng nó)

运行 `python3 main.py`Hoặc`npx tsx main.ts` trình bày                                                                                                                                                                                                                                                                                                      `benign.py`                                                                                                                                                                                                                                                              `outputs/detector_report.json`là 87 课安全门禁消费的交付物品

## 交付成果(Ship It)

`outputs/skill-prompt-injection-detector.md`记录规则格式及添加方法──

## 练习(Các bài tập)

1. 添加上下文带规则家族,检测工具结果 JSON 内藏指令──测召回率提升及良性提示词误报代价──
2. 计算逐规则贡献: 移除某规则会损失多少真实例,按边际贡献排序──
3. 增加 `confidence_threshold`调节项, từ 0 đến 1 扫描, vẽ theo từng loại xác định tỷ lệ gọi quay đường

## 关键术语(Key Terms)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 检测器（Detector） | 阻止攻击的模型 | 返回类别和置信度，以精确率召回率评估的函数 |
| 归一化（Normalize） | 预处理步骤 | 将隐藏词元暴露给后续规则的变换 |
| 混淆矩阵（Confusion matrix） | 2x2 表 | 逐类别 TP、FP、TN、FN 明细，用于计算精确率召回率 |
| 精确率（Precision） | 总体准确率 | TP / (TP + FP)，触发中正确的比例 |
| 召回率（Recall） | 总体覆盖 | TP / (TP + FN)，检测器捕获攻击的比例 |

## 延伸阅读(Vì tiếp tục đọc)

本路线第84至87 课──本检测器 là một trong bốn tín hiệu của kết thúc kết thúc kết thúc kết thúc kết nối, với từ ngữ 过器、分类器和规则引擎并列──
