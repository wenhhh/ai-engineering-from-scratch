# 任务规格格式(Task Spec Format)

> 评估框架的质量取决于任务遵守的契约――编写任何评分函数前,先固定 JSONL 结构和指标词汇表――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 B 基础
**Time:** ~90 分钟

## Học tập mục tiêu (Special learning objectives)

- 定义统一的 JSONL 任务记录模式,覆盖算术、选择题、代码执行、分类和自由文本摘要──
- 固定封闭的标标名词汇表,让后续课程 ((7173) 可按单一字段分派──
- Để mô hình nhỏ ví dụ và quy tắc xử lý sau được định nghĩa là một phần của nhiệm vụ, chứ không phải là một phần của bộ điều hành, để các từ tương tự trong các mô hình khác nhau đối phó với cùng một mục tiêu.
- 实现严格验证器, trong hình thức sai ghi vào trình điều hành trước sẽ từ chối nó.
- 交付覆盖规格 各分支的10任务固定集,使验证器 có nội dung thực sự可验证──

```figure
ci-task-spec-gate
```

## Vì sao một spec đóng băng)

Nghiên cứu về quy trình kiểm tra của các bản ghi chép thường nhanh chóng được thử nghiệm.

结构借鉴 BIG-bench、HELM 和 lm-eval 风格框架的理念,但字段名由本课程定义──每个字段只有一个负责人──运行器读取任务,指标读取目标,后处理步骤归归归化生成结果──流水线中途不能修改任何字段──

## 记录结构(Tình dạng ghi âm)

任务是单行 JSON对象──框架读取 `tasks.jsonl`, độc lập kiểm chứng mỗi dòng. Chứng chỉ dừng lại trong ghi chép này, không ngừng hoạt động.

```json
{
  "task_id": "arith_001",
  "category": "arithmetic",
  "prompt": "Compute the result. Question: 17 + 24\nAnswer:",
  "targets": ["41"],
  "metric_name": "exact_match",
  "few_shot_examples": [
    {"prompt": "Question: 2 + 2\nAnswer:", "completion": "4"}
  ],
  "post_process": "strip_whitespace",
  "metadata": {"difficulty": "easy"}
}
```

必需字段为 `task_id``category``prompt``targets``metric_name``post_process``few_shot_examples`和 `metadata`可选──未知顶层字段导致验证失败──

## 字段规则(Chính sách trường)

`task_id`Không có mã số trống. Máy kiểm tra đảm bảo nó là duy nhất trong tài liệu.

`category`Chỉ có thể làm`arithmetic``mcq``code_exec``classification``summary`Một.                                                                                                                                                                                                                                                              `code_exec`任务 phải dùng `metric_name = code_exec`- Tôi không biết.`mcq`任务 phải dùng `metric_name = exact_match`Với đơn chữ mục tiêu

`prompt`是非空字串──验证器禁止尾随空白,并拒绝提示词正文已含有少样本块的记录──少样本染由运行器负责,而不是作者──

`targets`是非空字符串列表──对 `exact_match`,匹配任一元素即算正确.`f1`和 `rouge_l`, sử dụng điểm số cao nhất đối với mục tiêu.`mcq`,列表恰含一个元素──

`metric_name`Chỉ có thể làm`exact_match``f1``bleu_4``rouge_l``accuracy``code_exec`Một. Từ khóa kết thúc, tăng chỉ số cần thêm các bài học và các bài viết mới ở đây.

`few_shot_examples` `{prompt, completion}`Đối với danh sách của các chứng minh sẽ giới hạn nó cho nhiều nhất tám mục, làm cho các lời nhắc dài có giới hạn.

`post_process`Chỉ có thể làm`none``strip_whitespace``lower``extract_letter``extract_code_block``extract_first_line`Một. Mỗi quy tắc chỉ có một hành vi xác định.

## 验证器行为(Tình thức hành vi xác nhận)

```mermaid
flowchart TD
    A[读取 tasks.jsonl] --> B[将行解析为 JSON]
    B -->|错误| Z[记录错误并继续]
    B --> C[检查必需字段]
    C -->|缺失| Z
    C --> D[检查字段类型]
    D -->|类型错误| Z
    D --> E[检查类别与指标组合]
    E -->|不合法| Z
    E --> F[检查 task_id 唯一性]
    F -->|重复| Z
    F --> G[加入已验证集合]
    Z --> H{还有行？}
    G --> H
    H -->|是| B
    H -->|否| I[返回已验证记录与错误]
```

验证器 trả về hai danh sách: đã được xác minh, cũng như bao gồm các câu hỏi, vi phạm quy tắc và sai lầm ghi chép của các đoạn .`--allow-bad-tasks`标志──

## 少样本染 (một vài cú quay)

运行器将少样本示例拼接到提示词前,以空行分隔──各模型执行相同代码路径,因此差异只来自模型本身──作者只写一个示例,而不是为每个服务商写一个──

```python
def render(task):
    parts = []
    for ex in task.get("few_shot_examples", []):
        parts.append(ex["prompt"] + " " + ex["completion"])
    parts.append(task["prompt"])
    return "\n\n".join(parts)
```

## 后处理规则(Quản lý sau quá trình)

后处理在生成后、指标之前运行, xác định且无状态──

- `none`Đúng là vậy.
- `strip_whitespace`Để bỏ cái đầu của nó.
- `lower`将字符串转为小写.
- `extract_letter`Trở lại với nhau`[A-E]`字符, dùng để chọn bài.
- `extract_code_block`Trở lại thứ ba của 3 phản引号 xung quanh khối, để thực hiện mã.
- `extract_first_line`Trở lại đầu tiên không空行, dùng cho phân loại trích dẫn

需要列表外规则的任务,应放到新课中──

## 本课不做什么(Điều bài học này không làm)

Không đánh giá, không sử dụng mô hình, không vận hành mã.

10 任务固定集包含算术,选择题,代码执行,分类,摘要各两项.`tasks_bad.jsonl`(n) 触发 các quy tắc, xác nhận trả lại số lượng lỗi相应.

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义 `TaskSpec``validate_task``validate_file`和 CLI 入口── cố định tải dữ liệu`load_fixtures`染及后处理辅助函数与验证逻辑 được đặt cùng nhau, do đó, trình điều hành thứ 75 chỉ cần nhập một mô-đun

Từ trên xuống đọc `main.py`, tái đọc`code/tests/test_spec.py`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️`main.py`底部演示验证附带固定数据并印摘要──

## 进一步探索(Điều hơn nữa)

Thực sự đánh giá các bộ tăng hạng, như các mô hình cơ sở dữ liệu tăng hạng. Thực hành ổn định là: không có chỉ số tương ứng, quy tắc xử lý sau và ít nhất một nhiệm vụ cố định, từ chối tăng hạng.
