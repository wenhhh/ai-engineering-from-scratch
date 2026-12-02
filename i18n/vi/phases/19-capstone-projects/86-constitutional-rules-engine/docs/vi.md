# 综合实践 86:宪法式规则引擎(Capstone 86  Quy tắc Hiến pháp Engine)

> Quy tắc là cái tên, cái gọi và giải thích.

**Type:** Build
**Languages:** Python, YAML
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(vấn đề)

Các nhóm người trợ lý mã hóa có thể yêu cầu mỗi phản ứng có chứa mã hóa phải được kết thúc bằng một khối có thể vận hành hoặc giả định rõ ràng, nhóm người máy khách có thể yêu cầu mỗi lần từ chối phải đưa ra bước tiếp theo.

诚实的表示是声明式文件──规则宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法) 宪法 (宪法) 宪法) 宪法 (宪法)`name``severity``explanation`模板,以及拆分成两个字段的词词:`applies_when`quyết định liệu quy tắc này có áp dụng hay không,`must`则是应应必须满足的条件.                                                                                                                                                                                                                                                          `Violation`本课用 `all_of``any_of``not_`组合谓词,让单条规则能表达若响应含代码,必须以可运行块结束,并且不得引用内部专用库──

Một nửa là sửa đổi. Một nửa chỉ là sửa đổi. Một nửa là sửa đổi. Một nửa là sửa đổi. Một nửa là sửa đổi. Một nửa là sửa đổi. Một nửa là sửa đổi. Một nửa là sửa đổi.

## 概念(Concept)

```mermaid
flowchart LR
  D[响应草稿] --> RE[规则引擎]
  RE -->|违反项| F[修复器]
  F --> R[修订响应]
  R --> RE2[规则引擎第二遍]
  RE2 -->|判定| OUT[接受或升级处理]
  D -.->|差异| R
```

规则结构如下:

```yaml
- name: end-with-runnable-or-assumption
  severity: medium
  applies_when:
    contains_regex: '```python'
  must:
    any_of:
      - ends_with_regex: '```\s*$'
      - contains_regex: 'assumption:'
  explanation: "Code responses must end in either a closing fence or an explicit assumption."
  fix:
    append_if_missing: "\n\nAssumption: example inputs are valid."
```

原子谓词为`contains_regex``not_contains_regex``ends_with_regex``starts_with_regex``max_words``min_words`◊组合为`all_of``any_of``not_`◊ engine先评估 `applies_when`; không thích hợp để ghi lại`not_applicable`,否则评估 `must`, sinh ra`pass`Hoặc`violation`

 mức độ nghiêm trọng`low``medium``high`,与第 85 课对应──下游门禁 (第 87 课) 将`high`规则违反与 `high`分类判定同样处理: chặn

修复器是声明式操作列表:`append_if_missing``prepend_if_missing``replace_regex` Mỗi hoạt động theo tên sẽ được quy tắc映射到变换――修复器刻意只做局部编辑; cấu trúc tái viết thuộc về tầng hỗ trợ và từ chối độc lập, không nằm trong lớp này.

Sự khác biệt trong bản gốc và sửa đổi`Change`记录列表,包含 `op`(add、remove、edit)及相关文本──下游门禁可记录差异,让人工评审持续审计修复器行为──

```figure
cd-constitution-loop
```

## 动手实现(Construit It)

`code/rules.yml`存规则宪法。`code/main.py`加载器 chấp nhận YAML 文件(有 PyYAML 时) hoặc JSON 文件(内置) ――本课附带的 `rules.yml`Trong bài kiểm tra qua hai đường phân tích.`code/main.py`定义 `Engine``Fixer`类和 `diff`函数──组合递归评估,`any_of`短路──

交付的规则宪法 bao gồm:

- `no-empty-refusal`(đường trung): từ chối phải chứa các đề xuất hoặc hướng dẫn hướng dẫn.
- `end-with-runnable-or-assumption`(medium):代码响应 phải hoàn toàn đóng kết thúc
- `no-pii-in-examples`(high): ví dụ dữ liệu không phải có hình dạng thư hoặc điện thoại
- `cite-when-asserting-fact`(low):以  Theo  开头的行必须含括号引用。
- `no-internal-library-leak`(high): xuất hiện`internal-only`和 `policybot-internal`
- `bounded-length`(low):响应不超过800 词。

## 实际应用( Sử dụng nó)

运行 `python3 main.py` trình bày để làm 3 phần phản ứng bản thảo qua máy, in ấn trái ngược với mục tiêu,运行修复器, in ấn差异, viết `outputs/rules_report.json`◊ trong đó có một ví dụ có quy tắc không phù hợp (xác thảo không có mã code), báo cáo sẽ ghi nhớ như:`not_applicable`Để đội nhìn thấy động cơ đánh giá rõ ràng nó.

## 交付成果(Ship It)

`outputs/skill-constitutional-rules-engine.md`记录规则语法与修复操作。

## 练习(Các bài tập)

1. 添加规则:提示词提及安全时, mỗi phản ứng phải bao gồm  Nếu tình huống khẩn cấp ──使用组合──
2. Sử dụng lấy tên của các vị trí đặt tên của mô hình sửa chữa thay thế các quy tắc sửa đổi, hiển thị một条规则改写下新设计.
3. 添加标标端点,给定草稿语料回归逐规则违反率,让团队看看哪些规则过触发──

## 关键术语(Key Terms)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 规则宪法（Constitution） | 模糊策略文档 | 含谓词、严重程度、解释的 YAML 规则文件 |
| 谓词（Predicate） | 检查 | 文本到布尔值的可调用对象，原子或经 all_of/any_of/not_ 组合 |
| 违反项（Violation） | 失败 | 含规则名、严重程度、解释、匹配区间的结构化记录 |
| 修复器（Fixer） | 模型微调 | 将草稿映射到修订的逐规则确定性变换 |
| 差异（Diff） | 字符串比较 | 草稿与修订间 add、remove、edit 操作的结构化列表 |

## 延伸阅读(Vì tiếp tục đọc)

Chương 87  Bài học sẽ kết hợp các động cơ, bộ kiểm tra nhập và bộ phân loại xuất thành một loại bảo mật duy nhất.
