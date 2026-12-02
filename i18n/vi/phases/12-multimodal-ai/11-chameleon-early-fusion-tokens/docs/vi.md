# Chameleon 与早期融合的纯词元多模态模型(Chameleon và Early-Fusion Token-Only Multimodal Models)

> Cho đến nay, mỗi VLM đã phân biệt hình ảnh với văn bản. Từ hình ảnh từ bộ lập trình viên, qua máy chiếu, lại gặp gỡ văn bản. Trong LLM, từ hình ảnh và văn bản không chồng lên nhau.

**Type:** Build
**Languages:** Python, TypeScript（标准库，VQ-VAE 分词器 + 交错解码器）
**Prerequisites:** 阶段 12 · 05、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释为何共享词表 + 单一损失会改变模型的能力──
- 描述 VQ-VAE 如何将图像分词为兼容变换器 下一词元目标的离散序列──
- Nói ra bài tập của Chameleon: QK-Norm、随机失活(Dropout) vị trí、LayerNorm 顺序。
- So sánh phương pháp Q-Former của Chameleon với BLIP-2, mô tả tình huống ứng dụng riêng của họ.

## 问题(Vấn đề)

基于适配器的VLM(LLaVA、BLIP-2、Qwen-VL) sẽ xem văn bản và hình ảnh như những thứ khác nhau.`embed(text_token)`, hình ảnh qua `visual_encoder(image) → projector → ... pseudo_tokens` mô hình có hai lối vào, giữa đường cùng

Điều này mang lại ba kết quả:

1. LLM chỉ có thể nhận hình ảnh, không thể xuất hình ảnh.
2. 混合模态文档 (ví dụ: 文章中交替出现的段落和图像) xử lý không dễ dàng, phải được phân tích nhiều mô hình nhập bên ngoài mô hình, hoặc liên kết nhiều lần tạo.
3. phân chia không phù hợp. Từ hình ảnh và từ văn bản nằm trong các khu vực khác nhau của không gian ẩn, tạo ra các vấn đề nhỏ.

Chameleon  từ chối giả định này: hình ảnh là chuỗi từ phân tán trong biểu đồ chia sẻ.

## 概念(The Concept)

### 作为图像分词器的 VQ-VAE(VQ-VAE như là mã hóa hình ảnh)

分词器是向量量化变分自编码器(Vector-quantized variational autoencoder)

- 编码器:CNN + ViT, sẽ hình ảnh được chiếu cho các đặc điểm không gian, ví dụ: 32x32 个 256 维特征――
- 码本(Codebook): chứa K 个向量的可学习词表(Chameleon 使用 8192), cũng như为 256维──
- 量化(Quantization): đối với mỗi đặc điểm không gian, theo L2 距离查找最近码本条目, dùng chỉ số toàn bộ để thay thế các đặc điểm liên tục.
- 解码器: 将量化特征转换回像素的CNN.

训练采用 VAE 重建损失 + 承诺损失(Commitment loss) + 码本损失──码本索引构成图像的离散字母表──

Trong Chameleon, một张图像变为 32*32 = 1024 个词元, lấy từ大小为 8192 个词表.

### 共享词表(Tổ dụng từ vựng chung)

Chameleon 词表结合文本词元、图像词元和模态分隔符── mỗi từ có ID duy nhất──输入嵌层将每个 ID 映射到 D 维隐藏向量;输出投影将隐藏向量映射回词表的未归化分数(Logits)──Softmax 选择下一词元,不论模态──

分隔符 rất quan trọng:`<image>`Với`</image>`标签包围图像词元序列──生成时,如果模型输出 `<image>`, Download Software đã biết sau đó 1024 个词元 là VQ 索引, nên được gửi đến giải mã máy 染像素.

### 混合模态生成(Sản xuất phương thức hỗn hợp)

推理就是共享词表中的下一词元预测──提示词示例:画一只猫并描述它──Chameleon 输出:

```
<image> 4821 1029 2891 ...（1024 个图像词元）</image>
猫是橘色的，坐在窗台上……
```

Mô hình tự chọn thứ tự: có thể trước hình ảnh hậu văn bản, trước văn bản hậu hình ảnh, hoặc交错输出.

So với đó, bộ điều chỉnh VLM chỉ có thể tạo văn bản.

### 训练稳定性:QK-Norm、随机失活、LayerNorm 顺序(Trình độ ổn định QK-Norm, bỏ ra, LayerNorm đặt hàng)

Các bài tập về sự kết hợp sớm không ổn định.

- QK-Norm:  在注意力内部、点积之前,对查询和键投影应用层归化 ()                                                                                                                                                                                                                                                
- 随时失活位置──每次残差相加后都应用随时失活,而不仅仅关注和MLP 之后──图像词元梯度可能占主导地位时,需要更强正则化──
- LayerNorm 顺序──残差分支采用标准的 Pre-LN, và tăng thêm LN trên các kết nối nhảy cuối cùng của khối, ổn định dòng cấp độ cuối cùng──

Không có những kỹ năng này,34B 参数 Chameleon 训练曾经在多检查点发散;加入后才收──训练方案与架构也是贡献的重要组成部分──

### 分词器重建上限 (Đường thượng tái tạo của tokeniser)

VQ-VAE là có tổn thất. 8192 条目、每张 512x512 图像 1024 词元时,重建峰值信噪比 (PSNR) 限约为26-28 dB.

分词器是瓶──更好的分词器(MAGVIT-v2、IBQ、SBER-MoVQGAN) nâng lên giới hạn──Emu3(第 12.12 课) Chỉ qua better分词器,就达到 SDXL质量生成──

### Chameleon vs BLIP-2 / LLaVA

Chameleon (早期融合,共享词表):
- Một cái lỗ, một cái giải mã.
- 生成混合模态输出:
- 分词器 quyết định chất lượng lên giới hạn.
- 成本高: Mỗi bức ảnh được tạo ra trên đường dẫn tính toán đều cần VQ-VAE 解码器.

BLIP-2 / LLaVA(晚期融合,独立双塔):
- 输入视觉, chỉ输出文本.
- 复用预训练 LLM。
- Nghĩ nhiệm vụ không bị giới hạn.
- 成本低:单次前向传播──

按任务选择──需要图像生成时,选择Chameleon 家族;只需理解时,适配器 VLM 更简单,也复用更多预训计算──

### Fuyu 与 AnyGPT(Fuyu và AnyGPT)

Fuyu(Adept,2023) là phương pháp liên quan: hoàn toàn nhảy qua bộ phận lập trình lập trình, đưa các khối hình ảnh nguyên thủy thành từ, qua LLM 输入投影送入, không sử dụng分词器――比 Chameleon 简单, nhưng đã mất khả năng sinh ra của các biểu tượng chia sẻ.

AnyGPT(Zhan 等人,2024) sẽ mở rộng Chameleon thành bốn mô hình: văn bản、图像、语音、音乐── mỗi mô hình sử dụng cùng một kỹ năng VQ-VAE, chia sẻ biến đổi, thực hiện bất cứ gì đến bất kỳ sản xuất nào.

```figure
vq-codebook
```

## 实际应用( Sử dụng nó)

`code/main.py`构建玩具端到端早期融合模型:

- 微型 VQ-VAE 式量化器,将 8x8 图像块映射为码本索引(K=16)。
- 共享词表:文本 ID 0..31 + 图像 ID 32..47 + 分隔符 48、49。
- 玩具自归归解码器 (玩具自归解码器) ), trong mô tả tổng hợp
- 采样循环,根据提示词交替输出文本与图像词元──

代码有意把变换器保持很小(使用二元组), để bạn có thể theo dõi tín hiệu từ đầu đến cuối.

## 交付成果(Ship It)

本课交付 `outputs/skill-tokenizer-vs-adapter-picker.md` Giữ định sản phẩm quy mô (( chỉ hiểu, hoặc hiểu + 生成)  cần hình ảnh chất lượng và chi phí ngân sách, nó được lựa chọn giữa Chameleon gia đình ((早期融合) và LLaVA gia đình ((晚期融合) ,并使用量量经验规则说明理由。

## 练习(Các bài tập)

1. Chameleon sử dụng K=8192 个码本条目, mỗi张 512x512 图像 1024 词元── ước tính so với 24 bit RGB 图像的压缩率──有损吗?损失多少?

2. 4K 图像(3840x2160) trong cùng một độ mật độ VQ-VAE  tạo ra bao nhiêu hình ảnh từ? mô hình hình Cameleon có thể tạo ra hình ảnh 4K trong một lần suy luận?

3. Sử dụng Python  thực hiện QK-Norm 给定 64 维查询和键, hiển thị LayerNorm 前后的点积 为什么深层幅度控制很重要?

4. 阅读 Chameleon 第 2.3 节 训练稳定性内容――描述论文 在 34B 没有QK-Norma 时观察到的具体失败模式――范数爆炸的特征是什么?

5. 扩展玩具解码器, dựa trên đơn thuần văn bản提示词生成混合模态回答── 在训练数据 60% trước văn bản、40% trước hình ảnh phân bố, đo mô hình chọn trước hình ảnh và trước văn bản 频率──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 早期融合（Early fusion） | “统一词元” | 从第一步起，图像转换为与变换器共享词表的离散词元 |
| VQ-VAE | “图像分词器” | CNN + ViT + 码本，将图像映射为变换器可以预测的整数索引 |
| 共享词表（Shared vocabulary） | “一本词典” | 覆盖文本 + 图像 + 模态分隔符的统一词元 ID 空间 |
| QK-Norm | “注意力稳定器” | 在查询和键点积前应用 LayerNorm，防止范数爆炸 |
| 混合模态生成（Mixed-modality generation） | “文本 + 图像输出” | 在一次过程中自主生成交错文本和图像词元的推理 |
| 码本大小（Codebook size） | “K 个条目” | VQ-VAE 可量化到的离散向量数量，权衡压缩与保真度 |
| 分词器上限（Tokenizer ceiling） | “重建极限” | 解码 VQ 词元能达到的最佳 PSNR，限制模型图像质量 |

## 延伸阅读(Vì tiếp tục đọc)

- [Chameleon 团队：《Chameleon：混合模态早期融合基础模型（Mixed-Modal Early-Fusion Foundation Models）》（arXiv:2405.09818）](https://arxiv.org/abs/2405.09818)
- [Aghajanyan 等人：CM3（arXiv:2201.07520）](https://arxiv.org/abs/2201.07520)
- [Yu 等人：CM3Leon（arXiv:2309.02591）](https://arxiv.org/abs/2309.02591)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Adept：Fuyu-8B 博客（adept.ai）](https://www.adept.ai/blog/fuyu-8b)
