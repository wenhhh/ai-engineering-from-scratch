# 端到端评估运行器(End-to-End Eval Runner)

> 五课铺设组件,一课将它们连接――运行器读取第70课任务规范,通过适配器调用模型,使用第71、72课评分,附上第73课校准报告,输出第74课排列榜――演示自行结束――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70 至 74 课
**Time:** ~90 分钟

## Học tập mục tiêu (Special learning objectives)

- 定义 `ModelAdapter`接口, make any model (模拟、本地、API) đều có thể thông qua ít phương pháp để đáp ứng yêu cầu.
- Trong các tập tin JSONL cố định, đánh giá, thông qua các công việc và thực hiện nhiệm vụ.
- Một vòng xử lý组合 chỉ mục cấp độ chính xác F1 BLEU-4 ROUGE-L
- 输出 từng mô hình `EvalRun`记录, trực tiếp giao cho tập hợp danh sách
- Đồng thời xuất JSON  báo cáo và biểu tượng Markdown; hoạt động bình thường tự động để zero xuất, xác minh hoặc không zero xuất khi hoạt động thất bại.

```figure
eval-grid
```

## 流水线(Đường ống)

```mermaid
flowchart TD
    A[第 70 课 tasks.jsonl] --> B[验证]
    B --> C[渲染提示词]
    C --> D[模型适配器生成]
    D --> E[post_process]
    E --> F{metric_name}
    F -->|exact_match/f1/bleu_4/rouge_l/accuracy| G[第 71 课 score]
    F -->|code_exec| H[第 72 课 run_candidate]
    G --> R[EvalRun 记录]
    H --> R
    D --> S[置信度与逐词元 nll]
    S --> T[第 73 课 CalibrationReport]
    R --> U[第 74 课 aggregate]
    T --> V[逐模型校准块]
    U --> W[排行榜 JSON + Markdown]
    V --> W
```

Các trình điều hành là điểm tập hợp.

## 适配器接口(Cộng đồng bộ chuyển đổi)

适配器连接运行器与任意模型,接口刻意保持小──

```python
class ModelAdapter:
    model_id: str

    def generate(self, prompt: str, task: TaskSpec) -> Generation: ...
```

`Generation`là dữ liệu, bao gồm:

- `text`:模型的自由形式输出──
- `confidence`- Có thể là:`[0, 1]`Trong quan điểm, biểu hiện tỷ lệ trả lời của mô hình tự báo cáo.
- `token_nll`:可选的生成词元负对数似然之和──
- `token_count`:可选的生成词元数──

运行器提供三种模拟适配器:`RuleBasedAdapter`(确定性, gần như hoàn hảo)`NoisyAdapter`(过度自信、经常错误)`BiasedAdapter`(擅长一类、另一类极差) 演示在第70课固定集上运行三者

## 并行执行(Hành động song song)

运行器使用 `concurrent.futures.ThreadPoolExecutor`Đối với mỗi mô hình cùng chạy các nhiệm vụ. Số lượng các tuyến làm việc mặc định được 8 trong số số các nhiệm vụ nhỏ hơn.

Để đảm bảo xác định của các thử nghiệm, vận hành viên được phơi bày`run_eval(adapters, tasks, parallel=False)`,让测试 cố định thực hiện顺序――

## 单轮评分循环 (lòng ghi điểm một lần)

Đối với mỗi nhiệm vụ:

1. 染提示词(少样本前加正文)
2. 调用适配器并计时――
3. 按任务规则后处理生成结果──
4. Đưa đến cấp chỉ số.
5.  cấu trúc chứa số và chỉ số dữ liệu`EvalRun`记录──
6. sẽ`(confidence, correct)`Đối với các khu vực tham gia

对于完全匹配类指标`exact_match``accuracy``code_exec`),`correct`信号为 `score >= 1.0`;分级指标为 `score >= 0.5`值位于 `_correct_from_score`,运行器不暴露公开覆盖选项──

## 聚合(Tổ hợp)

Mỗi nhiệm vụ đều có kết quả, sau đó, máy vận chuyển được điều chỉnh theo bài học thứ 74.`aggregate``pairwise_diffs`, và thứ 73 课`CalibrationReport.from_predictions`△输出是单一 JSON 信封:

```json
{
  "leaderboard": [...],
  "pairwise": [...],
  "calibration": {
    "model_id_a": {"ece": 0.04, "brier": 0.10, "populated_bins": 8, ...},
    ...
  },
  "summary": {
    "tasks": 10,
    "models": 3,
    "wall_seconds": 1.2
  }
}
```

运行器 cũng sẽ đánh dấu biểu biểu viết đến tiêu chuẩn xuất, thuận tiện cho người dùng đăng nhập PR 评审.

## 自行结束的演示(Demo tự kết thúc)

演示在第70 课十固定任务上运行三个模拟适配器――实际使用时间应少于十秒――正常运行的退出码为零――

Điều kiện hoạt động thường xuyên là:

- Mỗi nhiệm vụ đều qua bài học thứ 70.
- Mỗi nhiệm vụ được đánh giá bởi số 71,72 课评分.
- 校准报告通过第73 课无误聚聚合――
- 排行榜 基于规则的适配器严格高于随机适配器──

任一条件失败,运行器以非零退出, và JSON 信封中返回结构化错误──

## 本课不做什么(Điều bài học này không làm)

Không sử dụng mô hình thực tế, không thực hiện API 密钥流程或限流处理, không thực hiện流式或部分生成(适配器每次返回一个完整生成结果), cũng không làm重试或缓存──这些属于适配器层;运行器不依赖具体指标和服务商──

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`负责集成,通过相对路径定位的小型 `_load_sibling`辅助函数导入另外五课模块──数据类 `Generation``EvalReport``ModelAdapter`Trong bản địa,模拟适配器 nằm ở dưới cùng của tài liệu.

Từ trên xuống đọc `main.py`✿略看导入,再看 ✿`run_eval``_score_one`和适配器──末尾演示是入口──

`code/tests/test_runner.py`固定适配器接口、单轮循环、并行与串行等价性、校准缓冲区和JSON 信封结构。

## 进一步探索(Điều hơn nữa)

本运行器是基础――生产评估系统 cũng sẽ được thêm vào:`(task_id, model_id, model_version)`Các kết quả chính là lưu trữ, theo dõi mỗi lần vận hành USD và từ tiêu thụ chi phí, hạn chế thời gian tránh các lớp thử nghiệm nặng, vượt qua-k  chiến lược lấy nhiệm vụ, cũng như các bộ dài dòng sản xuất định dạng.

模拟组件可用后,再为真实服务商添加适配器──选择有免费额度的服务商,写三十行连接代码,观察排行榜开始工作──然后连接第二家,让框架完成其余工作──
