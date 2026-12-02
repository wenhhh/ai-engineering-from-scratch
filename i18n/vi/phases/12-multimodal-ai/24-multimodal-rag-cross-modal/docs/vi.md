# 多模态检索增强生成与跨模态检索(Multimodal RAG và Cross-Modal Retrieval)

> 视觉原生文档检索增强生成(RAG) chỉ là một phần. 制作多模态 RAG 更广,跨文本、图像、音频和视频检索,支持旅行规划. 帮我找到一个安静的,有自然光的纯素早餐店) 医疗分诊.  图片和这些笔记对应哪种伤害) 电商.  找自拍的穿搭相似且有我的尺寸的服装) 和现场服务.  结合这段动机声音诊断和零件照片) 等工作流.

**Type:** Build
**Languages:** Python（标准库，带融合的跨模态检索器 + 有据生成器）, TypeScript
**Prerequisites:** 阶段 12 · 23（ColPali），阶段 11（RAG 基础）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 设计跨模态检索:文本 → 图像、图像 → 文本、音频 → 视频等──
- Bước 3: phân số kết hợp, dựa trên sự tập trung kết hợp, hỗn hợp chuyên gia,
- 解释生成依关联:当来源混合多种模态时,引用来源是什么样子.
- 列出 2025 年三篇经典多模态 RAG 综述及其子问题分类──

## 问题(Vấn đề)

单模态 RAG 已是成熟模式:嵌入查询、嵌入分块、检索、填入大语言模型(LLM) ――多模态 RAG 需要:

1. Nhiều kiểm tra đầu tư (mỗi mô hình đều cần được đặt trong không gian兼容)
2. Kết quả tìm kiếm của kết hợp khác nhau
3. 跨模态引用来源的生成依据关联──
4. 覆盖跨模态信号的评估指标――

Năm 2025 tổng thể đều đạt được phân loại tương tự.

## 概念(The Concept)

### 跨模态检索(Tái lấy qua phương tiện)

给定模态 A 的查询,检索模态 B 的文档──有三种模式:

1. 共享嵌入空间──CLIP 和 CLAP 在共享空间产生文本 + 图像 / 文本 + 音频嵌入──跨模态余弦相似度可直接使用──仅限 CLIP 训练过的配对──

2. 逐模态编码器 + 转换──文本编码器 + 图像编码器 + 在空间之间映射的小型转换模块──包括 Gupta 等人的 Sen2Sen 和其他 2024 年设计──灵活,但增加复杂性──

3. 将视觉语言模型(VLM) như một bộ lập trình. Sử dụng VLM 隐藏状态 như một biểu hiện kiểm tra.

选择:文本 + 图像 dùng CLIP / SigLIP 2;文本 + 音频 dùng CLAP; pursuit前沿跨模态质量时用 VLM 隐藏状态。

### 融合策略(Các chiến lược sáp nhập)

检索到了 10 个结果:5 张图像、3 段文本、2 个音频片段──如何合并?

分数融合 (最便宜) ⋅ Mỗi mô hình có bộ kiểm tra riêng, mỗi mô hình trả lại số分―― trước trong mô hình, tái tìm và―― đơn giản, thường有效――

基于注意力融合──拼接所有检索项,让小型注意力网络赋权──需要训练──

MoE 融合──门控网络路由到模态专属专家── khác nhau loại truy vấn sử dụng các tuyến khác nhau; vấn đề hình ảnh cho hình ảnh có trọng lượng cao hơn──

Thực hành tiêu chuẩn: phân số kết hợp,略偏向查询的主导模态──如果A/B 测试显示在你的领域有明确收益,再升级到MoE──

### 生成依据关联(Generation grounding)

LLM 应引用支每主张的检索项── đối với nhiều mô hình:

- 文本来源: tiêu chuẩn引用 `[1]`
- 图像来源:`[img 3]`, với một lời giải thích ngắn gọn.
- 音频:`[audio 2 at 0:34]`

Sử dụng dựa trên kết nối của các máy tạo dữ liệu: mỗi chủ đề trong các mục tiêu đào tạo đều được đánh dấu là nguồn chỉ dẫn.

### 2025 年综述(Các cuộc khảo sát năm 2025)

Abootorabi 等人(arXiv:2502.08826,以任意模态提问(Ask in Any Modality) ):多模态 RAG 分类──覆盖检索、融合、生成──覆盖面最广──

Mei 等人(arXiv:2504.08748,多模态 RAG 综述(A Survey of Multimodal RAG) ):侧重子任务基准和故障模式──对评估设计有用──

Zhao 等人(arXiv:2503.18016):面向视觉的综述──对 ColPali 系列工作介绍较强──

阅读三者可了解截至2025年春季的最佳技术水平──多数子问题仍未解决──

### MuRAG:奠基论文 ((MuRAG  bài báo cơ bản)

MuRAG(Chen 等人,2022) là một trong những RAG đa dạng đầu tiên. Từ nhiều mô hình kiến thức库(KB) kiểm tra hình ảnh và văn bản, tái tạo câu trả lời.

### 生产旅行规划器示例 (Một ví dụ về kế hoạch hành trình sản xuất)

Help me find a quiet, there's a natural light of pure-素早餐店. 

流水线:

1. 分解查询──安静 → 音频/评论关键词;纯素早餐 → 菜单项;自然光 → 图像特征──
2. 逐模态检索:
   - Trong bình luận thực hiện bài viết kiểm tra:
   - Trong ảnh của nhà hàng, hãy tìm kiếm hình ảnh:
   - Trong đoạn phim âm thanh môi trường, âm thanh: 低分贝,无音乐──
3. 融合分数── mỗi nhà hàng có tổng số分数──
4. 前 k 家餐厅 → 带全部证据的 VLM 生成器 → 带引用的答案──

Đây là một số thông tin khác về các mô hình khác nhau.

### 智能体式多模态 RAG(Agentic multimodal RAG)

多跳: Nếu lần đầu tiên kiểm tra không trả lại đáp ứng high confidence, LLM sẽ sửa đổi viết truy vấn并 tái kiểm tra.

- 检索初始前 10 个结果 → LLM 提出太了,选 <40 dB → 再次检索──
- 检索图像 → LLM 发现一张含菜单 → 检索菜单文本 → 回答──

Nó làm tăng sự phức tạp, nhưng có thể xử lý các truy vấn đơn lẻ không thể xử lý.

### 评估(Học xét)

跨模态评估 vẫn chưa trưởng thành.

- Mỗi kiểu hình thức của Recall@k。
- 融合后前 k 个结果的准确率──
- Nhân công đánh giá kết thúc kết thúc thỏa mãn.
- 任务专属指标(完成的预订、发生的购买)

Không có tiêu chuẩn về quy mô, quy trình và quy trình của các bài viết được đánh giá trên các bài viết chuyên ngành.

```figure
contrastive-matrix
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 三模拟检索器 (文本、图像、音频), được sử dụng trên các trang web của các nhà hàng.
- Sử dụng có thể cấu hình quyền lực tập hợp
- 输出带引用最终答案的生成器──
- 置信度较低时改写查询的简单智能体循环──

## 交付成果(Ship It)

本课产 出 `outputs/skill-multimodal-rag-designer.md` Đưa ra các quy định sản phẩm của quá trình tìm kiếm đa dạng, thiết kế tìm kiếm, kết hợp, sản xuất và đánh giá

## 练习(Các bài tập)

1. 提出医疗分诊多模态 RAG:查询 = 伤处照片 + 文本症状──

2. Sự kết hợp số là một sự tăng cường quyền lực đơn giản.

3. 阅读 Aboutorabi 等人的分类(第 3 节) ・・・三种经典子问题是什么? Làm thế nào để映射到你选择的产品?

4. Vì vậy, các nhà hoạch định du lịch nhiều mô hình RAG thiết kế đánh giá quy định.

5. Mỗi lần quay trở lại của RAG có sự chậm trễ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 跨模态检索（Cross-modal retrieval） | “用一种模态查询，检索另一种” | 文本查询检索图像；图像查询检索文本；需要共享空间或转换器 |
| 分数融合（Score fusion） | “合并分数” | 对逐模态检索分数加权求和；最简单的融合 |
| MoE 融合（MoE fusion） | “按模态路由的专家” | 门控网络为每个查询选择信任哪种模态的分数 |
| 有据生成（Grounded generation） | “引用来源” | 答案中的每个主张都标注来源索引 |
| MuRAG | “首个多模态 RAG” | 奠定多模态 RAG 模式的 2022 年论文 |
| 智能体式多跳（Agentic multi-hop） | “改写并重试” | 首轮置信度较低时，LLM 重新查询检索器 |

## 延伸阅读(Vì tiếp tục đọc)

- [Abootorabi 等人：以任意模态提问（Ask in Any Modality，arXiv:2502.08826）](https://arxiv.org/abs/2502.08826)
- [Mei 等人：多模态 RAG 综述（A Survey of Multimodal RAG，arXiv:2504.08748）](https://arxiv.org/abs/2504.08748)
- [Zhao 等人：视觉 RAG 综述（Vision RAG Survey，arXiv:2503.18016）](https://arxiv.org/abs/2503.18016)
- [Chen 等人：MuRAG（arXiv:2210.02928）](https://arxiv.org/abs/2210.02928)
- [Liu 等人：REACT（arXiv:2301.10382）](https://arxiv.org/abs/2301.10382)
