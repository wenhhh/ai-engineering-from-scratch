# 异步与Hogwild! 推理(Async và Hogwild!

> 推测解码,阶段 10 · 15) trong đơn序列内并行生成词元──多智能体框架(Multi-Agent Framework) xuyên toàn bộ序列并行, nhưng bắt buộc yêu cầu sự phối hợp rõ ràng, ví dụ như bỏ phiếu và chia nhỏ nhiệm vụ. Hogwild! Inference(Rodionov 等人,arXiv:2504.06261) sử dụng các cách khác nhau:让同一个大语言模型:让同一个大语言模型(Large Language,LLM) N个例例并行访问共享键缓存(Share Key-Value Cache) ――共享每个工作进程(Worker) ngay lập tức nhìn thấy các trình khác được tạo ra như các trình trình.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 12（推理优化）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 描述三种常见并行 LLM 拓(Topology): bỏ phiếu、子任务、Hogwild!, chỉ ra các vấn đề riêng rẽ.
- 陈述 Hogwild! 核心配置:多个工作进程、一个共享 KV 缓存,以及通过自提示(自促) 涌现的协调──
- 根据工作进程数 `N`、 nhiệm vụ cấp và tỷ lệ`p`和协调开销`c`, tính toán Hogwild! của thực tế mất thời gian tăng tốc hơn.
- Trong vấn đề đồ chơi thực hiện các quá trình làm việc kép, quan sát các nhiệm vụ phát triển

## 问题(Vấn đề)

现代 LLM 通过长推理链解决难题──5000 词元的逐步逻辑 rất phổ biến, vấn đề toán học sâu có thể cần hàng triệu từ──70B 模型以每秒 35 词元解码时,50k 词元需要24分钟,谈不上交互体验──

推测解码(阶段 10 · 15) thông qua đơn序列内并行带来35倍加速──之后, tự归解码的顺序依赖成为硬上限:每个新词元都依赖所有先前词元──

Vấn đề tự nhiên là: có thể vượt qua chuỗi và cùng hành động không? để nhiều bản sao của cùng mô hình xử lý cùng một vấn đề, hợp tác và chia sẻ công việc với nhau không?

Trước đây các phương pháp bao gồm tập hợp bỏ phiếu (Voting Ensemble,运行 N 个模型并选多数答案) 、思维树 (Thánh của tư tưởng,分支探索再合并推理路径) và nhiều cơ quan thông minh (多智能体框架) ⋅ mỗi cơ quan thông minh phân phối các nhiệm vụ, được điều chỉnh bởi người điều phối) ⋅ chúng có hiệu quả trong lĩnh vực nhiệm vụ cụ thể, nhưng cũng đưa ra cơ chế phối hợp rõ ràng: quy tắc bỏ phiếu 、分支剪枝逻辑、智能体间消息协议。

Hogwild! Inference 采用不同方法:N 个工作进程共享一个KV 缓存。 mỗi进程立即看到其他进程生成的词元,就像自己的上下文──无需训练或微调,它们就能自决分工──现代推理模型(QwQ、DeepSeek-R1、Claude 家族推理模式) 可读取共享缓存并表达:我看到工作进程 2 已处理基本情况,所以我来处理归纳步骤──

Đến tháng 4 năm 2026, hiệu quả tăng tốc vẫn phụ thuộc vào tải trọng công việc, và đang ở giai đoạn thử nghiệm.

## 概念(The Concept)

### 配置(Sự cài đặt)

Đổi đầu N 个工作进程,全部运行同一 LLM── không dành cho từng quá trình riêng biệt để giữ KV 缓存, mà là duy trì một bộ nhớ chia sẻ 缓存──工作进程`i`生成词元 `t_j`时,将其写入共享缓存的下一个位置──工作进程 `k`执行下一步时,读取当前缓存, trong đó chứa tất cả các quá trình N 个截至此时生成的内容──

Mỗi bước, quá trình làm việc cạnh tranh để viết vào từ: không có chỉ số vị trí độc lập của từng quá trình,缓存 là một chuỗi tăng trưởng liên tục, theo thứ tự từ viết vào đến thời gian quyết định.

### 协调为何涌现 (Tại sao có sự phối hợp)

工作进程共享提示词(Prompt), thường giống như:你是共同解决这个问题的 N 个实例之一──每个实例都读取共享内存,能看到其他实例写下的内容──避免重复工作──提示词加共享缓存就已足够──推理模型读取缓存, chú ý đến những phần đã được thử nghiệm,并经常转向未探索的部分,但并非总能如此──

Hogwild! 论文(Rodionov 等人,2025) báo cáo các quan sát sau:

- 工作进程制定计划, thông qua缓存 truyền cho các quá trình khác.
- 工作进程发现并指出其他进程推理中的错误――
- 计划失败时,工作进程调整并提出替代方案──
- 提示其检查冗余时,工作进程能识别重复并转向其他工作──

Những điều này không cần phải được điều chỉnh, hành vi hiện tại xuất phát từ khả năng suy đoán đã có của mô hình.

### 命名来源(The naming)

论文名称借用了Hogwild! 随机梯度下降(Stochastic Gradient Descent,SGD)(Recht 等人,2011), một loại khác biệt更新优化器──类比在于:SGD 的异步工作进程写入共享参数量,Hogwild!

### RoPE 让方案可行(RoPE làm cho điều này dễ dàng xử lý)

旋转位置嵌入(Rotary Position Embedding,RoPE,Su 等,2021) thông qua quay Q、K 向量编码位置.`i_q``i_k`开始的块, truy vấn theo khoảng cách tương đối `i_q - i_k`Các quy trình làm việc chính xác là bằng cách này theo thứ tự của riêng mình đọc chia sẻ lưu trữ khối.

Trong mô hình có thể học được hoặc hoàn toàn, Hogwild! Mỗi lần xuất bản viết đều cần phải làm cho bộ nhớ không hiệu quả.

### Thực tế mất thời gian tính toán

设 `T_serial`Để giải quyết vấn đề độc lập trong một quá trình làm việc,`p`Đối với các nhiệm vụ có thể thực hiện tỷ lệ,`c`Để phối hợp việc bán hàng, bao gồm đọc mở rộng lưu trữ và quyết định viết nội dung.

单工作进程时间:`T_serial`
Nếu phối hợp miễn phí,N  tiến trình Hogwild!  thời gian为 `T_serial * ((1 - p) + p / N)`,即经典阿姆达尔定律 (Đạo luật của Amdahl)
计入协调开销:`T_serial * ((1 - p) + p / N) + c * steps_per_worker`

工作进程 để hiệu quả,`c`必须相对每步解码时间较小. 对于生成5k以上词元的推理模型,即使付出数百个词元协调开销,仍可获益. 短聊天任务则由协调开销主导,Hogwild! 比串行更差.

### 具体示例 (ví dụ cụ thể)

推理问题需要10k 词元思维链(Chain of Thought,CoT)`p = 0.7`Ví dụ: các chiến lược chứng minh khác nhau và các cuộc thảo luận, mỗi quá trình phối hợp và phát triển`c = 200`词元──采用 `N = 4`个进程时:

- 串行时间:10000 个解码步.
- Hogwild! 时间:10000 * (0.3 + 0.7 / 4) + 200 * 4 = 10000 * 0.475 + 800 = 5550 个解码步──
- 加速比:10000 / 5550 = 1,8x.

Nhưng trong vấn đề suy luận 50k từ dài hơn, chi phí phối hợp được giảm, tăng tốc có thể gần 2.53 lần.

### 何時選擇 Hogwild!

- Một số từ có thể được tìm hiểu trong các câu hỏi.
-  đã được đào tạo để suy nghĩ về mô hình suy nghĩ từng bước, mô hình không suy nghĩ không giỏi tự phối hợp.
- 单节点部署,显存(Video RAM,VRAM) đủ để chứa chia sẻ缓存和 N 个工作进程──缓存共享, nhưng mỗi quá trình có bộ nhớ kích hoạt độc lập (Activation Memory)──

### 何时不使用(Khi không được)

- 短交互聊天,协调开销主导──
- Nhiệm vụ không thể thực hiện, ví dụ như đơn条线性证明 hoặc đơn次编译, tối đa chỉ có thể N=1──
- Không có mô hình, không thể xuất hiện phối hợp.
- 多节点部署―― chia sẻ缓存 cần quá nhanh quá trình跨工作进程同步,节点内可行,跨节点则延迟过高――

### 实验状态 (Phát nghiệm trạng thái)

截至 2026 年 4 月, Hogwild! là một phương pháp nghiên cứu có nguồn mở để thực hiện PyTorch, chưa được đưa vào sản xuất và sử dụng.

1. 并发进程间管理共享 KV 缓存需要复杂工程──
2. 涌现协调依赖任务,基准仍在建设――
3. So với các dự án giải mã đã có lợi ích, tốc độ của nó là hạn chế; hai thứ này có thể được kết hợp, nhưng công trình kết hợp lại tăng thêm một lớp phức tạp.

Đáng hiểu, đáng thử nghiệm, nhưng cũng không phù hợp để sản phẩm phụ thuộc vào nó.

```figure
continuous-batching
```

## 动手实现(Construit It)

`code/main.py`实现玩具 Hogwild! 模拟器:

- 两个工作进程,各为确定性的LLM,按已知概率生成几类词元:工作词元(Work-Token) 、观察词元(Observe-Token) 、协调词元(Coordinate-Token) ⋅
- 共享缓存就是词元列表, hai quá trình đều có thể đọc được.
- 简单协调逻辑: Nếu một quá trình nhìn thấy một quá trình khác đã tạo ra đủ từ trong một loại, bạn chọn một loại khác.

模拟器在固定步数预算下运行, báo cáo:

- 生成工作词元总数──
- 总实际耗时,即工作进程步数.
- So với hiệu quả tăng tốc của một quá trình.
- 哪个进程写入哪个词元的轨迹(Trace)

### 步骤 1:共享缓存(Step 1: bộ nhớ cache được chia sẻ)

两个工作进程向同一列表添加内容──真实实现使用简单锁,例如Python `threading.Lock`; đây dùng máy tính模拟

### 步骤 2:工作进程循环(Step 2: vòng lặp người lao động)

Mỗi bước trong quá trình làm việc:

- 读取当前共享缓存。
- 根据已有内容决定写入哪类词元──
- 写入一个词元――

### 步骤 3: coordinar启发式(Step 3: bộ phận phối hợp)

Nếu trong lưu trữ lớp X 已有 K 个词元, trong khi quá trình bản gốc đã viết X, hãy chuyển sang Y. Đây là một mô hình giả thuyết  tìm thấy đã có bao phủ, thay thế hành vi đơn giản hóa để làm những điều khác.

### 步骤 4:实测加速(Step 4: đo tốc độ lên)

Trong cùng số lượng tổng số ngân sách, phân biệt với N=1 và N=2 运行模拟器,统计工作词元――由于协调驱动的任务分工,N=2 应产生约1.51.8倍工作词元――

### 步骤 5:检验协调极限(Bước 5: nhấn mạnh sự phối hợp)

降低协调启动式的敏感度,再运行――观察缺少良好协调时,N=2 重复生成相同词元,加速比降至以下一――

## 使用方法( Sử dụng nó)

截至 2026 年 4 月, Hoogwild! vẫn còn thuộc nghiên cứu cấp.

务实的采用路径:

1. 分析推理任务负载,测量探索性词元(多策略、分类讨论、搜索) với tỷ lệ từ tính
2. Nếu tìm kiếm chủ yếu, tiến hành hai quá trình làm việc Hogwild!
3. Nếu cải thiện thấp hơn 1,3 lần, chỉ ra sự phối hợp và phát triển, trở lại quy trình đơn lẻ.
4. Nếu cải thiện hơn 1,5 lần, tăng lên N=4 tái đo¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

Với các kết quả kết quả kết quả: mỗi Hogwild! 工作进程都可独立使用推测解码──两种加速近似相乘,3倍推测解码与1.8倍 Hogwild! 组合,相比简单单进程解码有效加速约5.4倍──

## 交付成果(Ship It)

本课产 出 `outputs/skill-parallel-inference-router.md` Đưa ra các lý thuyết về tải trọng概况 ((词元预算、任务并行特征、模型家族、部署目标), nó được chọn trong bỏ phiếu、思维树、多智能体、Hogwild! 和推测解码之间选择策略──

## 练习(Các bài tập)

1. 使用默认配置运行 `code/main.py`, xác nhận trong thời gian thực tế tương tự, N=2 Hogwild!

2. 降低协调启发式强度, thiết lập `coordination_weight=0.1`, tái vận hành, hiển thị tăng tốc hiệu quả sụp đổ.

3. Đối với 50k từ ¢ để thực hiện nhiệm vụ,`p=0.8, c=500`、N=4, tính toán dự kiến tăng tốc比──再对 1k 词元聊天任务,`p=0.3, c=200`N=4, làm như vậy tính toán. Tại sao một lợi nhuận, một lỗ khác?

4. 阅读Hogwild! 论文第4节初步评估, tìm ra hai mô hình thất bại của tác giả báo cáo.

5. Trong bộ sưu tập trong phiên bản đồ chơi Hogwild! và suy đoán giải mã, mỗi quá trình trong đó sử dụng 2 từ suy đoán giải mã.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Hogwild! | “并行进程，共享缓存” | 同一 LLM 的 N 个实例并发使用一个共享 KV 缓存，通过自提示涌现协调 |
| 共享 KV 缓存（Shared KV Cache） | “协调媒介” | 所有进程读写的单个增长型 KV 缓冲区，使词元立即跨进程可见 |
| 涌现协调（Emergent Coordination） | “无需训练” | 具备推理能力的 LLM 无需微调或显式协议，就能读共享缓存并分工 |
| 协调开销 c（Coordination Overhead） | “用于了解情况的词元” | 每进程读取扩展缓存并决定行动的成本，必须远小于总解码时间 |
| 可并行比例 p（Parallelizable Fraction） | “哪些可并行” | 任务级并行性，即总工作中并非天然顺序执行的比例 |
| RoPE 支持 Hogwild!（RoPE Enables Hogwild!） | “旋转位置具平移不变性” | 位置通过旋转表示，写共享缓存无需重新计算先前词元 |
| 投票集成（Voting Ensemble） | “运行 N 个，选多数” | 最简单的并行推理拓扑，适合分类，较不适合长篇推理 |
| 思维树（Tree of Thought） | “分支与剪枝” | 探索多个分支并剪枝的推理策略，需要显式协调逻辑 |
| 多智能体框架（Multi-Agent Framework） | “分配子任务” | 每个智能体承担角色，由协调者编排，协议开销较大 |

## 延伸阅读(Vì tiếp tục đọc)

- [Rodionov 等人：Hogwild! 推理，通过并发注意力并行生成 LLM 输出（arXiv:2504.06261）](https://arxiv.org/abs/2504.06261):Hogwild! 论文及 QwQ、DeepSeek-R1 初步评估。
- [Recht、Re、Wright、Niu：Hogwild!，并行随机梯度下降的无锁方法（arXiv:1106.5730，NeurIPS 2011）](https://arxiv.org/abs/1106.5730):原始 Hogwild!,名称来源:
- [Su 等人：RoFormer，通过旋转位置嵌入增强 Transformer（arXiv:2104.09864）](https://arxiv.org/abs/2104.09864): RoPE 及使共享缓存推理可行的性质──
- [Yao 等人：思维树，用大语言模型审慎解决问题（arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)Chuyện này đã xảy ra với Hogwild.
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192):可与霍格威尔德! 组合的序列内并行方法──
- [Hogwild! 的 PyTorch 参考实现](https://github.com/eqimp/hogwild_llm): bài luận: Nguồn duy nhất của thực hiện
