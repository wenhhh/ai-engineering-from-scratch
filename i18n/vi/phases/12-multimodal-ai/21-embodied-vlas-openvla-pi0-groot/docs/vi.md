# 具身视觉语言动作模型:RT-2、OpenVLA、π0、GR00T(VLA có thể hiện: RT-2, OpenVLA, π0, GR00T)

> Lần đầu tiên để mô hình được thực hiện trên máy tính để làm ăn là RT-2 ((Google DeepMind, tháng 7 năm 2023) ⋅RT-2 sẽ phân tách động tác thành từ văn bản, sử dụng dữ liệu mạng và động cơ động dữ liệu联合微调视觉语言模型 (VLM), chứng minh kiến thức ngôn ngữ trực quan quy mô mạng có thể di chuyển sang kiểm soát máy tính.OpenVLA (mùa 6 năm 2024) đã đưa ra mô hình tham chiếu 7B mở.

**Type:** Learn
**Languages:** Python（标准库，动作分词器 + VLA 推理骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 15（自主系统，作为参考）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 描述动作词元化:离散分箱编码(RT-2) 、FAST 高效动作词元、连续流匹配动作(π0)。
- Giải thích tại sao các mô hình kết hợp trên dữ liệu mạng và cơ quan có thể giữ lại khả năng chuyển đổi kiến thức chung sang nhiệm vụ mới.
- Trong cùng một nhiệm vụ máy tính so sánh OpenVLA(Open 7B Llama+VLM) 、π0(流匹配) và GR00T N1(双系统) ⋅
- 介绍 Open X-Embodiment 数据集, cũng như nó như RT-X 训练语料的作用──

## 问题(Vấn đề)

Từ những năm 1970, có thể dựa trên chỉ thị ngôn ngữ tự nhiên làm việc trong nhà là mục tiêu nghiên cứu.

Những thách thức đặc biệt của VLA:

1. 动作空间连续(关节角度、力) 且高维(7 自由度机械臂 + 3 自由度爪 = 以 30 Hz 输出 10 维空间) ⋅
2. 机器人专属训练数据稀缺――Open X-Embodyment 约有1M 条轨迹;网络图文数据有5B+──
3. Control frequency rất quan trọng. 30 Hz Control loop có nghĩa là mỗi động tác chỉ có 33ms.
4. Bảo an. Phản ứng sai lầm sẽ làm hỏng phần cứng.

## 概念(The Concept)

### 动作词元化(Tokenization hành động (RT-2))

Kỹ thuật của RT-2: 将每个关节目标表示为一个量化文本词元――将归结的 [-1, 1] 范围离散为 256 分盒,每个分盒映射为一个词表 ID――每个控制步的10自由度动作变化为10 个词元――

Trong dữ liệu hỗn hợp trên PaLM-X VLM:

- 网络图文对(描述生成、VQA)
- 机器人示范,以词元表示动作──

模型看拿起红色方块(语言)→ 图像(视觉)→ 10 词元动作序列(离散关节目标)。网络预训练保留通用知识迁移: ngay cả khi trong dữ liệu đào tạo không có 快速移动,RT-2 cũng có thể theo dõi 朝快速移动的物体移动──

RT-2 论文中的推理频率 là 3-5 Hz, giới hạn ở VLM 自归解码.

### OpenVLA:开放的 7B 参考模型(OpenVLA  mở 7B tham chiếu)

OpenVLA(Kim 等人,2024 年 6 月) là một chương trình RT-2 được mở rộng.

Trong Open X-Embodiment 上训练(覆盖 22 种机器人 970k 条轨迹) ・・・提供低秩适配(LoRA)

Ưu điểm: lượng hóa sau khi lên A100 đạt 4-5 Hz.

### FAST 分词器:更快的动作解码(FAST tokenizer  nhanh hơn hành động giải mã)

Pertsch 等人(2024) cho thấy sự phân tán từ trong hộp biến đổi hiệu quả thấp: đa số động tác tập trung trong một khối nhỏ của không gian trong hộp phân phối.

30 bước chuyển động đường cong thay đổi khoảng 10 个 FAST 词元, thay vì 300 个分散箱词元── 推理加速 3-5x,且不损质量──

### π0 với dòng phù hợp với động tác

Phương pháp thông minh vật lý của π0(Black 等人,2024 年 10 月) dùng流匹配动作专家替代离散动作词元:

- 小型动作变换器读取 VLM 隐藏状态,通过整流流(Tích chỉnh dòng chảy)输出连续 50 步动作序列。
- 动作头使用流匹配损失训练;VLM 预训练保持不变──
- 推理: khoảng 5 bước để tạo ra toàn bộ động cơ, thực tế thực hiện 50 Hz 控制.

π0 的主张: trong các nhiệm vụ hoạt động rộng lớn vượt quá OpenVLA và Octo.

π0.5 và π0-FAST là tăng trưởng tăng trưởng.

### GR00T N1:面向人形机器人的双系统(GR00T N1  hệ thống kép cho người hình)

NVIDIA's GR00T N1(2025 年 3 月)面向人形机器人构建(>30自由度,全身):

- Hệ thống 2: VLM lớn 读取场景和指示,以约1 Hz 产生高层子目标──
- Hệ thống 1: động cơ nhỏ thay đổi đầu, với mục tiêu tạo ra các điều kiện thấp 50-100 Hz 关节 chỉ thị

Sự chia rẽ này đối với Kahneman's Quick Slow Thinking: System 2 规划, System 1 行动── lợi ích là: VLM 规模的慢速规划不会阻塞快速控制; System 1 保持小规模以后降低延迟──

GR00T N1.7 ((2025 年末) cải tiến quy mô dữ liệu mở rộng.

### Khám X mở (Open X-Body)

Đây là dữ liệu đào tạo. RT-X (tiếng Anh: RT-X) năm 2023 (tiếng Anh: RT-X) đã tập hợp 22 tập dữ liệu, bao gồm bao gồm 22 loại cơ quan.

- ALOHA / Bridge V2 / Droid / RT-2 Kitchen / Language Table。
- Mỗi mẫu: ((机器人状态,摄像头视图,命令,动作序列)
- 训练数据规范:统一动作空间、归一化关节范围、调整摄像头图像尺寸──

OpenVLA và π0 trên Open X-Embodiment trên đào tạo.

### 联合微调与仅机器人训练(Co-fine-tuning vs robot-only)

联合微调将网络 VQA 数据与机器人轨迹混合──比例很重要: VQA 太多,模型会忘动作;机器人数据太多,模型会失去通用知识──

Tỷ lệ RT-2 là khoảng 1:1. Tỷ lệ dữ liệu mạng và máy tính của OpenVLA là khoảng 0.5:1.

Chỉ có máy tính được đào tạo tạo để tạo ra mô hình đặc biệt nhiệm vụ, không thể đối phó với các lệnh phân tán ngoài.

### 安全与动作限制 (An toàn và giới hạn hành động)

Mỗi thành phố sản xuất VLA được trang bị:

- 硬性关节限制 (力矩不能超过规格)
- 速度限制 (tự động)
- 工作空间边界(末端执行器 không thể rời khỏi bàn)。
- Để thực hiện nhiệm vụ mới của con người trong vòng phê duyệt.

Những kiểm tra như kiểm tra cấp kiểm soát tồn tại trong VLA bên ngoài.

```figure
mm-action-tokens
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 实现 256 分箱动作词元化与反词元化──
- 勾勒 dựa trên DCT + 量化的 FAST 分词器──
- So sánh số lượng từ trong mỗi động tác.
- 打印 RT-2 → OpenVLA → π0 → GR00T 的演进概览──

## 交付成果(Ship It)

本课产 出 `outputs/skill-vla-action-format-picker.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                            

## 练习(Các bài tập)

1. 10 tự do cánh tay máy tính với 30 Hz  kiểm soát.

2. FAST 词元化 sẽ làm giảm 30 bước trên đường cong xuống còn khoảng 10 từ. Nếu đường cong có thể hoạt động cao, người dùng sẽ mất gì?

3. Chuyển độ của π0 là khoảng 5 bước hoàn thành âm thanh.

4. GR00T's system 1 / 系统 2 拆分对应 Kahneman── đề xuất một cách có thể giúp phân chia khác nhau trong hai bước đi.

5. 阅读 Open X-Embodiment 第4节 Về nội dung sắp xếp tập dữ liệu.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| VLA | “视觉-语言-动作” | 接收图像与指令、输出动作命令的模型 |
| 动作词元化（Action tokenization） | “离散分箱” | 将连续关节目标在每维量化为 256 个分箱，每个对应一个词表 ID |
| FAST 分词器（FAST tokenizer） | “频域动作词元” | DCT + 量化，将 30 步轨迹压缩为约 10 个词元 |
| 联合微调（Co-fine-tune） | “混合网络与机器人数据” | 同时在网络 VQA 数据和机器人示范上训练，以保留通用知识 |
| 流匹配动作头（Flow-matching action head） | “π0 连续输出” | 通过整流流输出 50 步动作序列的小型变换器 |
| 系统 1 / 系统 2（System 1 / System 2） | “双系统控制” | 大型 VLM 慢速规划，小型动作头快速行动；GR00T 模式 |
| Open X-Embodiment | “RT-X 数据集” | 包含 1M 条轨迹的跨机器人数据集，作为训练语料 |

## 延伸阅读(Vì tiếp tục đọc)

- [Brohan 等人：RT-2（arXiv:2307.15818）](https://arxiv.org/abs/2307.15818)
- [Kim 等人：OpenVLA（arXiv:2406.09246）](https://arxiv.org/abs/2406.09246)
- [Black 等人：π0（arXiv:2410.24164）](https://arxiv.org/abs/2410.24164)
- [NVIDIA：GR00T N1（arXiv:2503.14734）](https://arxiv.org/abs/2503.14734)
- [Open X-Embodiment 合作组：RT-X（arXiv:2310.08864）](https://arxiv.org/abs/2310.08864)
