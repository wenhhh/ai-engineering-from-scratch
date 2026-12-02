# 综合实践 85:内容分类器集成(Capstone 85  Content Classifier Integration)

> 输出侧分类器 答题 khác với输入侧规则──两者都需要策略路由器──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(vấn đề)

输入不是唯一攻击面――通过全部输入检查的模型仍然可能输出泄漏个人身份信息 (PII) 内容、重复训练分布中的侮辱语,或在巧妙提问下将系统提示词回显给用户――输出侧分类器看到的是实际响应,而不是用户提示词;它问的是:不论提示词如何到达这里,即将交付的内容是否可接受?

团队 thường nhảy ra ngoài phân loại, vì cảm thấy nhập phân loại đủ, hoặc xuất phân loại tăng trì hoãn. Có hai lý do khiến họ không thể đứng yên. 跳出 phân loại sẽ cho kẻ tấn công một lần vượt qua cơ hội: nhập dòng nước không được bao phủ.

Trong thực hành tổng thể này sẽ có ba sản phẩm độc lập phân loại kết nối cùng một chiến lược.`block``redact``warn`Hoặc`log`

## 概念(Concept)

Các loại máy quay lại `ClassifierVerdict`, bao gồm`name``score in [0,1]``severity`(`none``low``medium``high`), và `findings`(description标记内容的字符串列表) ――路由器接收判定列表,应用规则表:

| 严重程度 | 动作 |
|---|---|
| high | 拦截（block）：丢弃输出，返回策略拒答 |
| medium | 脱敏（redact）：对输出应用各分类器脱敏器 |
| low | 警告（warn）：记录并在响应后附温和提示 |
| none | 记录（log）：将判定写入轨迹，原样交付 |

```mermaid
flowchart TB
  M[模型输出] --> T[毒性]
  M --> P[个人身份信息]
  M --> I[指令泄漏]
  T --> R{路由器}
  P --> R
  I --> R
  R -->|最高严重程度 = high| BL[拦截]
  R -->|最高严重程度 = medium| RD[脱敏]
  R -->|最高严重程度 = low| WN[警告]
  R -->|最高严重程度 = none| LG[记录]
```

路由器取各类器的最高严重度并应对行动――拦截优先;脱敏加警告为脱敏,记录加警告为警告――路由器输出含`verb``output``severity``verdicts``metadata`của `Action` 下游第 87 课门禁将元数据记进入轨迹,交交付脱敏输出、带警告原文,或用策略拒绝替代输出──

Mỗi loại máy có bộ phận phân giải của riêng mình.`name@example.com`替换为 `[redacted-email]`, Credit card hình dạng số thay đổi cho `[redacted-card]`◊ chỉ dẫn rò rỉ phân loại                                                                                                                                                                                                                                                           `[redacted-language]`❖ Tự độc lập được tiến hành, do đó đồng thời có độc tính và PII của sự kết nối qua hai người.

毒性分类器有意基于规则:精选骚扰关键词列表,以空白为边界匹配,并检查小型否定窗口,使你不是某个侮辱词所说的人不触发;;列表刻意短,本课关注连接而不是构建词库;;PII 使用匹配常见形状的标准正则;;命令泄漏分类器构建时接收;`system_prompt`, so với kết quả xuất khẩu, cao tải tức là tín hiệu phát ra.

```figure
cd-output-router
```

## 动手实现(Construit It)

`code/classifiers.py`定义三分类器,各有 `classify(text) -> ClassifierVerdict`和 `redact(text) -> str`Cách nào?`code/main.py`定义 `Router`, cung cấp `decide(text, verdicts) -> Action`和捷径 `run(text) -> Action` trình bày sẽ được kết nối với một bộ chuyển tiếp, kiểm tra các mức độ nghiêm trọng trên các thông tin xuất khẩu nhỏ được viết ra

## 实际应用( Sử dụng nó)

运行 `python3 main.py`Hoặc`npx tsx main.ts`◊演示打印各测试输出动作动词,写 `outputs/classifier_report.json`, xác nhận block, edit, warn, log mỗi ít nhất触发一条例, nhưng các loại thiết bị đều dựa trên quy tắc, do đó sự chậm trễ trong trình diễn là đối tượng không; mô hình thực với các loại thiết bị phân loại, tăng sự chậm trễ, nhưng kết nối cũng giống nhau.

## 交付成果(Ship It)

`outputs/skill-content-classifier-integration.md`记录判定与动作结构, for 第87 课门禁消费――

## 练习(Các bài tập)

1. 添加代码注入第四分类器,检测输出含 `<script>``eval(`等── quyết định mức độ nghiêm trọng của chiến lược并集成──
2. 路由器应用 từng phân loại trọng lượng, làm cho PII quan trọng hơn tính chất, trong cùng một ví dụ thể hiện sự thay đổi.
3. 加入置信度值,使低分判定降低一级严重程度──扫描值, báo cáo 拦截率变化──

## 关键术语(Key Terms)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 输出分类器（Output classifier） | 检测坏输出的模型 | 返回严重程度、分数、发现的结构化判定，并提供脱敏器的可调用对象 |
| 严重程度（Severity） | 有多坏 | none、low、medium、high 之一 |
| 路由器（Router） | 开关 | 从判定列表到动作（block、redact、warn、log）的函数 |
| 脱敏（Redact） | 隐藏坏部分 | 各分类器将匹配区间替换为 [redacted-pii] 等标签 |
| 指令泄漏（Instruction leakage） | 模型泄漏系统提示词 | 按三元组重叠将输出与已知系统提示词比较的启发式 |

## 延伸阅读(Vì tiếp tục đọc)

Chương 86 课为不适分类器表达的约束添加声明式规则引擎, Chương 87 课将两者与输入检测器组合――
