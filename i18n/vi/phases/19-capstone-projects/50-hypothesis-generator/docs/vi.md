# 假设生成器(Tạo máy giả thuyết)

> Nghiên cứu thông minh (Research Agent) đã đưa ra cùng một vấn đề hai lần, là lãng phí từ ngữ.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 A 第 20–29 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Từ các biểu tượng từ các biểu tượng, sẽ được chuyển thành các biểu tượng kiểu như các biểu tượng.
- Mỗi lần nâng nhiệt độ, hãy làm cho một bản thảo sau đó hơn một bản thảo trước đó.
- Sử dụng mô hình nhỏ được nhúng (Embedding model) với khoảng cách 值过近重复──
- Sử dụng kết hợp tính năng mới, cụ thể và kiểm tra tính năng đánh giá hàm thứ tự giữ gìn các mục.
- 保持每步确定性,使 giống giống nhau luôn tạo ra cùng một hàng.

## Tại sao ông thành tái过( Tại sao tạo, sau đó lọc)

规划器 chỉ hỏi một mô hình một lần, chúng ta có được một giả thuyết. Trong các thí dụ giảng dạy, không có vấn đề gì, trong vòng nghiên cứu nhưng không phù hợp.

两个思路结合产生队列──第一是温度增加(温度升级): mỗi vòng采样提高一点温度,鼓励后续草稿探索不同方向──第二是新性过(新性过(新性过: sau khi mỗi bản thảo được tạo ra, đo khoảng cách nhúng của nó với tất cả các dự trữ trước đây, từ chối rơi vào nội dung đã có──

Bài học này cung cấp mô hình ngôn ngữ, về các từ cố định để trả lại các từ dự định lập trình.

## 假设结构 (Phương pháp giả thuyết)

```text
Hypothesis
  id             : int           （单次运行内单调递增）
  text           : str           （主张）
  variables      : list[str]     （条件之间变化的因素）
  metric         : str           （运行器测量的指标）
  baseline_ref   : str | None    （比较引用的论文或运行）
  draft_pass     : int           （产生该草稿的采样轮次）
  temperature    : float         （起草时的采样设置）
  novelty_score  : float         （与此前保留项的距离，0..1）
  rank_score     : float         （排序使用的加权和）
```

`variables`和 `metric`Không phải tự do văn bản. 解析器从带标签回复中提取它们.

`baseline_ref`Các thiết bị đánh giá cần so sánh các cơ sở; giả định không được cung cấp, quay lại các hoạt động trước cùng một chỉ số.

```figure
cg-novelty-ramp
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
    A[种子提示词] --> B[温度递增]
    B --> C[模拟语言模型草稿]
    C --> D[解析带标签回复]
    D --> E{新颖性过滤}
    E -- 重复 --> F[丢弃]
    E -- 新颖 --> G[追加到保留项]
    G --> H{达到轮次预算？}
    H -- 否 --> B
    H -- 是 --> I[排序保留项]
    I --> J[假设队列]
```

Chuyện này rất trực tiếp, có ý nghĩa là mỗi khung có một kết hợp cứng.

## 温度递增(Tâm nhiệt)

Từ `t_min`开始, trong `t_max`结束,步长为 `(t_max - t_min) / (n_passes - 1)`❖ mỗi vòng `GeneratorConfig.schedule()` tạo ra `n_passes`个等间隔值──模拟模型根据 `(prompt, temp_bucket)`Trong số lượng nhỏ dự kiến, các thiết bị lấy mẫu là mô hình thực tế, truyền vào`temperature=t`

默认调度为从 `0.2`Đến`1.2`Trong khi đó, các nhà sản xuất đã được giới thiệu về các loại hình sản phẩm có thể được sử dụng trong các ngành khác.`0.2`,模型复述种子;高于 `1.2`,回复往往偏题并解析失败──

## 新性过(Nói lọc)

Mỗi bản thảo được phân tích, máy tạo được đặt trong văn bản, so với mỗi giả thuyết đã được chấp nhận so sánh.`1 - dot(a, b)`◊ Bản thảo đến khoảng cách tối thiểu của bất kỳ dự trữ trước đây`novelty_threshold`时通过,默认值为 `0.25`

哈希嵌入不复杂,确定性、零依赖,足以捕捉明显情况:

## 排序分数(Tỷ số hạng)

```text
rank_score = w_novelty * novelty_score
           + w_specificity * specificity_score
           + w_testability * testability_score
```

3 phần tử.`novelty_score`là khoảng cách nhúng tối thiểu của các phần còn lại cho đến nay.`specificity_score`là giả định trong số lượng biến thể cụ thể trừ số mục tiêu.`testability_score`Trong khi chỉ số được xác định và chỉ số được xác định là 1, chỉ số được xác định là 1/2, nếu không thì là 0.

默认权重为 `0.4``0.3``0.3`, tồn tại trong cấu hình máy phát, các khóa học có thể điều chỉnh mà không cần phải sao chép mã chia sẻ.

## 模拟语言模型(Mô hình ngôn ngữ giả mạo)

```python
class MockLLM:
    def sample(self, prompt: str, temperature: float, seed: int) -> str:
        ...
```

给定 `(prompt, temperature, seed)`三元组,采样器是确定性的──模拟模型保存以 `(prompt_signature, temperature_bucket)`Vì vậy, không có một bài kiểm tra nào được thực hiện.

种子会混进回复, làm giống nhau `(prompt, temperature)`配合不同种子产生不同草稿──测试固定种子保证可复现, thực sự triển khai của种子 có thể từ hệ thống đồng hồ hoặc máy tính──

## 输出队列(trung lượng đầu ra)

输出为按 `rank_score`降序排序 của `Hypothesis`记录列表. 第52 课运行器弹出队首,执行实验, 第53 课评估器回写判定.

队列有限──为空时,编排器可扩展种子提示词、重新生成,也可停止并报告预算耗尽──

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义 `Hypothesis``MockLLM``HypothesisGenerator`Và xác định tính biểu diễn.`run(seed_prompt)`方法, quay lại排序队列;轮次数 từ `GeneratorConfig.n_passes`读取, không như các tham số传入──嵌入是哈希词元袋,新性过和排序评分各一个函数──不依赖 `numpy`, đặt vào thư viện chuẩn toán học, giữ được chuyển

`code/tests/test_generator.py`覆盖正常流程、重复拒绝、解析失败、温度增加边界与排序──

## Trong quá trình này, vị trí của bạn là ở đâu.

Chương 50 课产生队列――第 51 课取队首,搜索文献以确认或反驳――第 52 课取同一队首执行真实实验――第 53 课读取两者输出并作判断――四课组成无人参与的研究循环,但人可在任意边界介入――
