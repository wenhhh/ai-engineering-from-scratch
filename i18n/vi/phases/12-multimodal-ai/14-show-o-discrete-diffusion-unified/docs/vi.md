# Show-o 与离散扩散统一模型 (Mô hình Show-o và Di tản phân phối đơn nhất)

> Sự pha trộn 混合连续与离散表示──Show-o(Xie 等人,2024 年 8 月)走另一条路:文本词元采用因果下一词元预测,图像词元采用 MaskGIT 式掩码离散散散散散散;;Mái đậy phân tán)──两者位于同一变换器内,使用混合注意力掩码──结果是在一个骨干网络、每模态一个分词器、一种损失形式(将下一词元扩展为掩码) 下统一 VQA、文图、图像补充混合模态生成──本课和理 Show-o 设计,解释为什么掩码离散散散散散可以并行、少步生成图像,并与融合、E3对照──

**Type:** Learn
**Languages:** Python, TypeScript（标准库，掩码离散扩散采样器）
**Prerequisites:** 阶段 12 · 13（Transfusion）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释掩码离散扩散:均遮蔽词元,再要求变换器恢复它们的调度──
- Từ tốc độ so sánh với chất lượng并行图像解码(Show-o、MaskGIT) và tự quay lại图像解码(Chameleon、Emu3)。
- Nói ra Show-o sử dụng cùng một kiểm tra điểm xử lý bốn nhiệm vụ: văn bản tạo, VQA, văn bản hình ảnh, sửa đổi hình ảnh.
- 选择掩码调度 (弦,线性,截断), suy luận tác động của nó đối với chất lượng mẫu.

## 问题(Vấn đề)

Chuyển truyền 双损失训练有效,但动态更难处理: 连续扩散损失与离散 NTP 损失的数值尺度不同――平衡损失权重需要超参数搜索――架构有效,却复杂――

Câu trả lời của show-o là giữ hai mô hình phân tán giống như Chameleon, nhưng sử dụng ẩn ẩn phân tán và phát triển để tạo ra hình ảnh, chứ không phải tạo ra thứ tự. Mục tiêu tập luyện trở thành một ẩn từ dự đoán, tự nhiên quảng bá.

## 概念(The Concept)

### 掩码离散扩散(Mái hóa phân tán phân biệt,MaskGIT)

Chang 等人(2022) Original MaskGIT 技巧 rất đơn giản. Từ hình ảnh được che phủ hoàn toàn bắt đầu, mỗi từ là đặc biệt.`<MASK>`ID── từng bước đi dự đoán tất cả các từ phủ kín, giữ lại sự tin tưởng cao nhất của top-K 预测, số dư lại phủ kín── khoảng 8-16 lần代后, tất cả các từ phủ kín được lấp đầy── từng bước gỡ bỏ số lượng phủ kín cần điều chỉnh,余弦调度效果好──

训练简单: Từ [0, 1] 均采样遮蔽比例, áp dụng cho hình ảnh VQ 词元上, 训练变换器恢复被遮蔽部分──这是BERT đối với văn bản làm gì, mở rộng đến hình ảnh tạo──

### Show-o: một biến đổi器,混合掩码(Show-o: một biến thể, mặt nạ lai)

Show-o sẽ MaskGIT 放入因果语言模型变换器──注意力掩码为:

- 文本词元:因果,标准 LLM 方式──
- 图像词元: cùng hình ảnh khu vực hoàn toàn hai chiều, để làm cho các từ ẩn trong dự đoán xem tất cả các từ hình ảnh khác.
- 文本与图像之间:文本关注前置图像,图像关注前置文本──

训练交替 tiến hành:
1. 文本序列上的标准 NTP──
2. T2I 样本:文本 → 图像,遮蔽图像词元,采用掩码词元预测损失──
3. VQA 样本:图像 → 文本,遮蔽文本词元, thực tế là NTP。

统一损失是 `<MASK>`词元上的交叉,同时覆盖文本 NTP(只遮蔽最后一个词元) 和图像掩码扩散(随机子集被遮蔽)

### 并行采样(Phác nghiệm song song)

Cho thấy khoảng 16 bước tạo ra một hình ảnh, thay vì khoảng 1000 bước (trong mỗi từ từ từ tự trở lại) hoặc khoảng 20 bước (trong mỗi từ từ từ tự phát triển)

So sánh:
- Chameleon / Emu3: đối với từ tự quay trở lại, cần N_tokens 次前向传播, mỗi图通常1024-4096 次。
- Thuốc truyền:连续扩散, khoảng 20 bước, mỗi bước một lần hoàn chỉnh biến đổi器前向传播──
- Show-o:掩码离散扩散, khoảng 16 bước, mỗi bước một lần hoàn toàn biến đổi器前向传播──

Giống như trên, Show-o 快于Chameleon, bước số gần như gần với Transfusion, nhưng chi phí mỗi bước thấp hơn

### 同一检查点中的任务(Tác vụ ở một điểm kiểm soát)

Show-o 推理支持四项任务,由提示词格式选择:

- 文本生成:标准自归文本输出。
- VQA:输入图像,输出文本.
- T2I:输入文本,通过掩码离散扩散输出图像──
- 图像修补(Inpainting):输入部分词元被遮蔽的图像,填补缺失部分──

图像修复能力自然来自掩码预测训练──遮蔽 VQ 词元网格的一个区块,输入其余部分及文本提示词,预测被遮蔽词元──

### 掩码调度(Mặt hước mặt nạ)

Mỗi bước được dỡ bỏ bao nhiêu từ của sự che đậy sẽ ảnh hưởng đến chất lượng.

```math
\text{mask\_ratio}(t) = \cos\left(\frac{\pi t}{2T}\right) \qquad t = 0, \ldots, T
```

第 0 步全部遮蔽, tỷ lệ là 1.0;第 $T$步无任何遮蔽──余弦将分布质量集中在预测最有信息量的中间比例──线性调度也有效,但更快进入平台期──

### Show-o2

Show-o2(2025 年后续版本,arXiv 2506.15564)扩展 Show-o:更大 LLM 基座、更好分词器、改进掩码调度──架构模式相同──

### Show-o's Position ((Trong chỗ Show-o ngồi)

Các phân loại năm 2026:

- 离散词元 + NTP:Chameleon、Emu3──简单,但推理慢──
- 离散词元 + 掩码扩散:Show-o、MaskGIT、LlamaGen、Muse。并行采样, vẫn受分词器有损性限制──
- 连续 + 扩散:Tâm truyền,MMDiT,DiT,质量最高,训练更复杂,
- VLM 中的连续表示 + 流匹配:JanusFlow、InternVL-U──最新路线──

按任务选择: cần một mô hình mở với tốc độ hợp lý hoàn thành T2I + sửa chữa + VQA, chọn Show-o;质量至上且能承担双损失连接复杂度, chọn Transfusion。

```figure
masked-diffusion-unmask
```

## 实际应用( Sử dụng nó)

`code/main.py`模拟 Show-o 采样:

- Một chứa 16 từ VQ 元 của đồ chơi.
- Một模拟变换器,根据提示词和当前未遮蔽词元预测未归归化分数(Logits)。
- 按余弦调度执行 8 步并行掩码采样.
- 打印中间状态 (phát âm)

运行它,观察遮蔽 làm thế nào dần dần biến mất.

## 交付成果(Ship It)

本课交付 `outputs/skill-unified-gen-model-picker.md`△给定需要同时理解 (VQA、描述) với sản xuất (T2I、修补),且要求开权重的产品, nó trong Show-o 家族、Transfusion/MMDiT 家族、Emu3 / Chameleon 家族之间选择,并给出具体权衡──

## 练习(Các bài tập)

1. 掩码离散散散散约16步采样. Tại sao không 1步?

2. 掩码扩散天然支持修补―― đề xuất một thực tế hoặc giả định sản phẩm sử dụng, làm cho Show-o 修补 có lợi thế hơn so với mô hình chuyên dụng――

3. 余弦与线性调度: theo dõi T=8 时每步未遮蔽词元数──哪个更平衡?

4. Một张 512x512 Show-o 图像包含 1024 词元──词表 $K=16384$时,模型输出 $1024 \cdot \log_2(16384) = 14{,}336$位数据(约 1.75 KiB) ・Stable Diffusion 输出 512*512*24 = 6,291,456 位原始像素(约 768 KiB) ・ tỷ lệ nén là bao nhiêu, đổi lại chất lượng gì?

5. 阅读 LlamaGen(arXiv:2406.06525) ―― Các điều kiện tự quay lại mô hình ảnh của LlamaGen có gì khác với phương pháp Show-o 掩码?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 掩码离散扩散（Masked discrete diffusion） | “MaskGIT 风格” | 训练时预测被遮蔽词元，推理时迭代解除最有置信度预测的遮蔽 |
| 余弦调度（Cosine schedule） | “解除遮蔽调度” | 遮蔽比例随推理步骤衰减，将置信度增长集中在中间范围 |
| 并行解码（Parallel decoding） | “一次所有词元” | 每步用一次前向传播预测整个被遮蔽词元序列，再确定 top-K |
| 混合注意力（Hybrid attention） | “因果 + 双向” | 文本词元之间因果、图像区域内部双向的掩码 |
| 图像修补（Inpainting） | “填补生成” | 以部分词元被遮蔽的图像为条件，预测缺失词元，天然来自训练目标 |
| 确定速率（Commitment rate） | “每步 top-K” | 每次迭代声明为“完成”的词元数量，控制推理成本与质量权衡 |

## 延伸阅读(Vì tiếp tục đọc)

- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
- [Show-o2（arXiv:2506.15564）](https://arxiv.org/abs/2506.15564)
- [Chang 等人：MaskGIT（arXiv:2202.04200）](https://arxiv.org/abs/2202.04200)
- [Sun 等人：LlamaGen（arXiv:2406.06525）](https://arxiv.org/abs/2406.06525)
- [Chang 等人：Muse（arXiv:2301.00704）](https://arxiv.org/abs/2301.00704)
