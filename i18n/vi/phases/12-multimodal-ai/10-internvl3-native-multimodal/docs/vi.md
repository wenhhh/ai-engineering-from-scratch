# InternVL3:原生多模态预训练(InternVL3: Native Multimodal Pretraining)

> Trước InternVL3, mỗi VLM mở đều theo cùng một chương trình ba bước: lấy một văn bản LLM được đào tạo trên hàng triệu tỷ từ văn bản từ ngữ, kết nối với bộ lập trình hình ảnh, tái định调 phần kết nối.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，训练语料混合器）
**Prerequisites:** 阶段 12 · 05、阶段 12 · 07（方案）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释事后 VLM 训练为何积累对齐债务,引用三种可测症状: thảm họa遗忘、回答漂移、视觉文本不一致──
- 描述 InternVL3 原生预训语料混合,以及文本: 交错: 描述比例的重要性──
- So sánh vị trí hình ảnh có thể biến đổi (V2PE) với M-RoPE của Qwen2-VL.
- Nói出视觉分辨率路由器(Visual Resolution Router,ViR) với视觉语言解(Discoupled Vision-Language,DvD)部署优化。

## 问题(Vấn đề)

Thực tế VLM 训练 là một định dạng. LVA, BLIP-2, Quyen-VL, Idefics đều lấy một LLM đã được đào tạo trước đây như sau:

1. 结 LLM + 结视觉编码器 + 可训练投影器, trong mô tả về việc đào tạo trên để phù hợp
2. 解 LLM,在指令数据(LLaVA-Instruct、ShareGPT4V) 上训练──
3. Ứng dụng:

Sẽ có 3 triệu chứng nợ đối齐:

- 灾难性遗忘 (kết thảm) 事件后 VLM 遗忘纯文体技能──GSM8K 分数下降 5-10 个百分点,Hellaswag 分数下降,纯文本智能体退化──
- 回答漂移(Answer drift) ―― cùng một vấn đề hình ảnh thay đổi từ ngữ một chút,就得到不同的答案──视觉编码器与LLM的连接弱于LLM 自身词元之间的绑定──
- 视觉文本不一致 (Visual text inconsistency)  VLM 能正确描述图像,随后回答问题却与自己的描述矛盾──视觉词元不像文本那样参与 LLM 内部一致性检查──

Những triệu chứng này được ghi nhận đầy đủ. MM1.5 Phần 4 đã được định lượng, LLaVA-OneVision 消融 cũng có ý kiến.

## 概念(The Concept)

### 原生多模态预训练(Tập trình chuẩn bị đa phương thức bản địa)

InternVL3 Từ zero bắt đầu tập luyện, ngôn ngữ từ bước đầu là nguyên sinh多模态──混合比例为:

- 40% 纯文本数据(FineWeb、Proof-Pile-2等)
- 35% 交错图文数据(OBELICS、MMC4 风格)
- 20% 配对图像描述数据
- 5% 视频文本数据

视觉词元、文本词元和跨模态交互 从阶段第一步起就参与同样损失──没有对齐预训,没有投影机结阶段,也没有需要恢复的灾难性遗忘──

Mô hình cơ bản sử dụng một giai đoạn đào tạo, sau đó thực hiện chỉ dẫn điều chỉnh, nhưng mô hình cơ bản đã xem từ hình ảnh như một loại nhập không thể hiểu.

### V2PE:可变视觉位置编码(V2PE (tự định vị hình ảnh biến đổi))

M-RoPE của Qwen2-VL sử dụng phân phối trục cố định。InternVL3  giới thiệu V2PE: vị trí编码按模态类型(文本、图像、视频) biến đổi,并具有可学习缩放──实践中:

- 文本词元使用一维位置(文本索引) 』
- 图像块使用二维位置(行、列) 』
- 视频使用三维位置(时间、行、列)

Người ta chia sẻ cùng một số cơ sở tần số RoPE, nhưng phân phối kích thước ẩn của từng phân đoạn là các tham số có thể học được, chứ không phải phân chia cố định.

V2PE của tiêu hủy tuyên bố là: cùng tính toán lượng, video基准比 M-RoPE 高 1-2 个百分点──不是革命,但更简洁──

### 视觉分辨率路由器(Visual Resolution Router,ViR)

Đây là một ứng dụng tối ưu hóa. Không phải tất cả các hình ảnh đều cần mã hóa độ phân giải đầy đủ. Một张 chỉ cần một đối tượng.

路由分三档:低分辨率(256 词元) 中等(576) 、高分辨率(2048+) ・・・ 60% trong số lượng sản xuất sử dụng truy vấn thấp hoặc trung档 đã đủ。

### 视觉语言解部署(Déploy Vision-Language (DvD)

Trong khi đó, các bộ xử lý hình ảnh được phân chia thành các GPU khác nhau, trong đó có các bộ nhớ GPU và bộ nhớ GPU.

Đối với mô hình của bộ lập trình 8B + 400M, dung lượng của một nút DVD là gấp đôi so với việc triển khai cùng.

### 单阶段与多阶段质量(Tất lượng một giai đoạn so với nhiều giai đoạn)

InternVL3  chính chuẩn bị:78B 参数 khi đạt Gemini 2.5 Pro của MMMU-Pro 水平;38B 时 đạt GPT-4o;8B 时领跑开放 8B 榜单──全部使用单阶段预训 + 指令微调方案──

Đối với giả định nợ có thể đo lường: mỗi đơn vị nhận được tăng điểm, InternVL3-8B 损失的文本基准分数(MMLU、GSM8K) ít hơn Qwen2.5-VL-7B。 mô hình phổ biến hơn, vì đào tạo là một bộ phận, chứ không phải chia thành hai phần。

### InternVL3.5 và InternVL-U

InternVL3.5(2025 年 8 月) mở rộng chương trình này.

InternVL-U(2026)加入统一生成:在同一骨干网络之上通过MMDiT 输出头生成图像──U代表理解 + 生成(理解 + 世代),追求转移式统一模型(第 12.13 课)──同一原生预训骨干网络支持理解头与生成头──

### 原生预训练的权衡 (Tân dịch của việc đào tạo trước bản địa)

Đào tạo sinh học không phải là không có giá:

- 計算── 从零训练新VLM的成本与训练文本 LLM tương tự, cần hàng triệu GPU 小时──事后适应复复用既有LLM 权重,节省大部分成本──
- Số liệu: │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │
- 基础 LLM 复用──原生预训放弃后直接替换新 LLM的选项──事后方式只需重新训练适配器,就能将 Llama-3.1 换成 Llama-4──

InternVL3 phán quyết là: đối với nợ có giá cao hơn so với mất tái sử dụng.

```figure
l5-native-pretrain
```

## 实际应用( Sử dụng nó)

`code/main.py`                                                                                                                                                                                                                                                              

- 接收目标语料比例 ((文本%、交错%、描述%、视频%), tính toán số bước dự kiến của mỗi kiểu hình thức
- Đối với một loạt các truy vấn, phân phối: 50% 低细节、30% 中等、20% 高细节), báo cáo trung bình từ số.
- 根据编码器与LLM 浮点运算量报告 DvD 吞吐量估算──
- Các yếu tố, tính toán, dữ liệu và dự đoán của các triệu chứng nợ nần sau khi so sánh với các yếu tố dự kiến trước cuộc sống ban đầu.

## 交付成果(Ship It)

本课交付 `outputs/skill-native-vs-posthoc-auditor.md` Đề xuất kế hoạch đào tạo VLM, nó kiểm tra nên chọn cách sống hoặc sau, đánh dấu rủi ro nợ,并 đề xuất tỷ lệ phần trăm;

## 练习(Các bài tập)

1. Ước tính số lượng khác nhau của InternVL3-8B (từ LLaVA-OneVision-7B) với GPU 小时比大约是多少?

2. InternVL3  báo cáo 40%  văn bản / 35% 交错 / 20% 描述 / 5% 视频――若目标任务以视频为主,提出新比例,并论证为何基础模型仍需要大量文本和描述数据――

3. 阅读 MM1.5 第4节 Về nội dung quên lãng.

4. ViR sẽ chuyển 60% lưu lượng từ đường dẫn đến mã hóa phân giải thấp.

5. DVD sẽ phân chia video với LLM thành GPU khác nhau.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 原生多模态预训练（Native multimodal pretraining） | “一起从零训练” | 文本 + 图像 + 视频词元从第 1 步起参与损失，而非事后添加 |
| 对齐债务（Alignment debt） | “事后代价” | 向冻结 LLM 添加视觉导致的、可测量的文本技能与回答一致性退化 |
| V2PE | “可变视觉位置编码” | 按模态学习位置编码分配，是 InternVL3 对 M-RoPE 的后继方案 |
| ViR | “分辨率路由器” | 编码前逐查询选择最低所需分辨率的小分类器，节省推理词元 |
| DvD | “解耦部署” | 视觉编码器在一个 GPU，LLM 在另一个，通过流交接；大型 VLM 吞吐量翻倍 |
| InternVL-U | “统一理解 + 生成” | 2026 年后续模型，为原生预训练骨干网络增加图像生成头 |
| 交错语料（Interleaved corpus） | “OBELICS / MMC4” | 按自然阅读顺序包含文本和图像的文档，是原生预训练原料 |

## 延伸阅读(Vì tiếp tục đọc)

- [Chen 等人：InternVL 1（arXiv:2312.14238）](https://arxiv.org/abs/2312.14238)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
- [InternVL3.5（arXiv:2508.18265）](https://arxiv.org/abs/2508.18265)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Zhang 等人：MM1.5（arXiv:2409.20566）](https://arxiv.org/abs/2409.20566)
