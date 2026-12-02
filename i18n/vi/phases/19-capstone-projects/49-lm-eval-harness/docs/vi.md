# 语言模型评估运行框架(Lời mô hình đánh giá Harness)

> Nếu các nhiệm vụ không thể được định nghĩa, mô hình trên nó cũng chỉ là ngẫu nhiên.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng JSONL 文件定义任务, mỗi mẫu chứa `prompt``targets``metric`及可选 `extras`
- 实现五项指标:完全匹配 (完全匹配) 红色-l F1 可执行检查,选择题和子串包含──
- 构建按任务组批样本、分派给可替换模型适配器 (nói đổi mô hình) 运行器──
- 输出带带逐任务分数、延迟及可复现总体平均值排行榜 JSON。

## 问题(Vấn đề)

Mỗi tuần có một mô hình ngôn ngữ mới được phát hành, tiếp thị tuyên bố nó hoạt động tốt. Vấn đề thực sự là: ở đâu có người giỏi?

仓库 không có khung đánh giá, bạn chỉ có thể so sánh mô hình cảm giác; nếu có nó, bạn có thể so sánh phân số trên tập hợp nhiệm vụ cố định và chỉ số cố định, và thực hiện kiểm tra khác biệt đối với JSON 输出.

陷是框架过度适应单个模型―― giải pháp là sẽ tất cả các lựa chọn liên quan đến mô hình cụ thể đều nằm ngoài khung: framework小到十五分钟可读,任务小到可随仓库交付, chỉ số từ零编写到同事审计, chỉ có适应器包含模型专用代码――换适应器,排行榜变化;换任务,排行榜变化;其他内容不应变――

## 概念(The Concept)

```mermaid
flowchart TD
  tasks[任务 JSONL：prompt, targets, metric, extras] --> loader[load_all_tasks]
  loader --> runner[run_leaderboard]
  runner --> adapter[ModelAdapter.generate 批次]
  adapter --> metrics[METRIC_FNS 按名称分派]
  metrics --> scores[逐样本分数]
  scores --> board[排行榜：逐任务 + 总体]
  board --> out[leaderboard.json]
```

### 任务规范(Tác vụ quy định)

Mỗi mẫu chiếm một dòng JSONL:

```json
{"id": "arith-00", "prompt": "compute: 2 + 2", "targets": ["4"], "metric": "exact_match"}
```

需要评分辅助数据的标志,使用 `extras`携带附加载:

```json
{
  "id": "code-00",
  "prompt": "python: write a function f that doubles its input",
  "targets": ["ok"],
  "metric": "code_exec",
  "extras": {"io_pairs": [[1, 2], [3, 6]]}
}
```

nhiệm vụ là`outputs/tasks/`下的 `.jsonl`文件,文件名就是任务名.

### 五个具任务 ((Lên 5 nhiệm vụ cố định)

| 任务 | 指标 | 测试内容 |
|------|--------|---------------|
| arithmetic（算术） | exact_match（完全匹配） | 确定性答案的词元级正确性 |
| summary（摘要） | rouge_l | 与单行参考摘要比较的最长公共子序列 F1 |
| code-exec（代码执行） | code_exec | 可执行测试：预测函数必须满足输入输出对列表 |
| multiple-choice（选择题） | multiple_choice | 预测首字母必须匹配允许字母 |
| generation（生成） | substring_contains（子串包含） | 自由文本必须包含至少一个目标子串 |

### 指标契约(Mức hợp đồng metric)

Mỗi chỉ số đều là`(prediction, targets, extras) -> float in [0.0, 1.0]`函数──框架平均样本分数得到任务分数,再平均任务分数得到总分──指标函数很小:

- `exact_match`:转小写、合并空白、比较相等──
- `substring_contains`: cũng quy định hóa, rồi test子串──
- `multiple_choice`:将首字符转大写──
- `rouge_l`: Longest public sub sequence (LCS) độ dài trừ độ dài dự đoán và tham chiếu, tính toán tỷ lệ xác thực và tỷ lệ triệu hồi F1。
- `code_exec`: trong trong không gian đặt tên thực hiện dự đoán, đối với tất cả các nhập khẩu, xuất khẩu, điều chỉnh`f(x)`, thống kê phù hợp.

code_exec 在删减内置名称的命名空间运行预测──本课测试断言 `import os`失败,因为命名空间没有 `os`;代码预测无法访问文件系统──

### 模型适配器 (Mẫu chuyển đổi máy)

```python
class ModelAdapter(Protocol):
    def generate(self, prompts: Sequence[str]) -> List[str]: ...
    @property
    def name(self) -> str: ...
```

适配器是替换边界――本课提供 `ToyAdapter`, định tính mô hình phù hợp, cho mỗi lời khuyên của 5 nhiệm vụ 具返回正确答案──真实适配器调用模型并返回输出,框架无需区分──

### 运行器(Đội chạy)

`run_task`Mỗi lần sẽ`batch_size`个提示词组批,分派到指标函数──`run_leaderboard`遍历所有任务并求平均──`write_leaderboard`输出带模式字符串(Schema string) của JSON,让未来形式变化不至于静默破坏看板──

```mermaid
flowchart LR
  examples[N 个样本] --> batches[大小为 B 的批次]
  batches --> adapter[adapter.generate]
  adapter --> per[逐样本分数 0..1]
  per --> avg[任务分数]
  avg --> over[overall = 任务分数均值]
```

```figure
eval-harness-matrix
```

## 动手实现(Construit It)

`code/main.py`Đó là một giao dịch.

### 第 1 步:初始化具任务(Bước 1: nhiệm vụ gắn hạt giống)

`seed_fixture_tasks(target_dir)` viết ra năm `.jsonl`文件──`main.py`首次运行且目录为空时初始化它们──

### 第 2 步:加载任务(Bước 2: tải nhiệm vụ)

`load_all_tasks(task_dir)`读取 mỗi người `.jsonl`, quay lại nhiệm vụ`Example`记录列表的字典──跳过以`#`开头的注释行和空行, thuận tiện cho người đóng góp cho tài liệu thêm注释.

### 第 3 步:实现指标(Bước 3: thực hiện các métrics)

Mỗi chỉ số là một hàm nhỏ của một thử nghiệm đơn vị.

### 第 4 步:编写运行器(Bước 4: viết người chạy)

`run_task`代批次,生成含分数、正确数、总数和延迟的 `TaskResult``run_leaderboard`遍历 tất cả các nhiệm vụ, tạo với tổng giá trị trung bình `Leaderboard`

### 第 5 步:输出 JSON(Step 5: phát ra JSON)

`write_leaderboard`序列化排行榜──`--include-per-example`导出样本记录,分数变化时可与上次运行比较预测──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

脚本首次运行初始化具,用玩具适配器评分(它答对全部具),写入 `outputs/leaderboard.json`❖ Toysitting Adapter tổng分 là 1.0;`test_main.py` 适配器测试显示适配器无法回答时, cùng khung được 0.0──

## 实际应用( Sử dụng nó)

接入真实模型只需写适配器,形式如下:

```python
class HttpAdapter:
    name = "vendor.v1"

    def __init__(self, endpoint, api_key):
        self.endpoint = endpoint
        self.api_key = api_key

    def generate(self, prompts):
        out = []
        for prompt in prompts:
            response = http_post(self.endpoint, prompt, self.api_key)
            out.append(response["text"])
        return out
```

Trong `main()`顶部将 `ToyAdapter`换成 `HttpAdapter` khung, nhiệm vụ, chỉ số và xếp hạng không thay đổi.

Trong khuôn khổ giao dịch dự án thực tế, nên bắt buộc ba mô hình:

- **固定任务文件（Pin the task files）。**leaderboard.json phải hoặc mang nội dung nhiệm vụ cố định, phải hoặc mang JSONL; nếu không thì biến đổi tệp nhiệm vụ sẽ làm cho số lượng thay đổi, không thể phân biệt lý do:
- **比较预测，而非仅分数（Diff predictions, not just scores）。** `--include-per-example`Để em xem số lượng giảm xuống ngày đó mô hình nói gì.
- **限制批量大小（Cap the batch size）。**Thực tế phù hợp máy giới hạn dòng, nhỏ lượng để làm khung giao dịch

## 交付成果(Ship It)

`outputs/skill-lm-eval-harness.md`提供方案:JSONL 任务规范、五个指标、可替换适配器、批量运行器、带模式字符串的排行榜 JSON。`outputs/tasks/`n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n

## 练习(Các bài tập)

1. Thêm nhiệm vụ thứ sáu, sử dụng chỉ số tự định từ zero viết giống như BLEU, như chỉ số tham khảo của BLEURT, hoặc bất kỳ chỉ số nào được xác định rõ ràng)
2. 扩展 `code_exec`, bắt standard output, chấp nhận dự kiến tiêu chuẩn xuất khẩu danh sách như mục tiêu.
3. 添加排行榜差异命令:给定两个 `leaderboard.json`, in những nhiệm vụ thay đổi  thay đổi bao nhiêu 
4. 限制每样本延迟.`timeouts`列──
5. Sử dụng các mục tiêu cố định trong danh sách, để cho người đọc xác nhận rằng họ cũng có cùng một số nhiệm vụ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任务规范（Task spec） | “评估格式” | 每样本含 prompt、targets、metric、可选 extras 的 JSONL 文件 |
| 指标（Metric） | “如何评分” | 从 (prediction, targets, extras) 到 [0, 1] 浮点数的函数 |
| 适配器（Adapter） | “模型客户端” | 有 generate(prompts) -> list[str] 方法的对象，是唯一模型专用代码 |
| 排行榜（Leaderboard） | “记分板” | 包含逐任务分数、总数、延迟和总体均值的 JSON |
| 代码执行指标（Code exec metric） | “运行再检查” | 在受限命名空间执行预测，与输入输出对比较 |

## 延伸阅读(Vì tiếp tục đọc)

- Bản gốc: Lm-học định-nhận dụng: sản xuất tham khảo, quy mô lớn hơn nhưng hình thức giống nhau.
- Tâm trang của HuggingFace: Một sự thực hiện khác của cùng một hiệp ước.
- 阶段 19 第 46 课: 本框架所评训练使用的梯度累积模式──
- 阶段 19 第 47 课: đánh giá các điểm kiểm tra sử dụng hình thức,应在排行榜固定检查点哈希──
- 阶段 19 第 48 课:产生被测模型的分布式训练──
