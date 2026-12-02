# 视觉 Transformer 编码器(Vision Transformer Encoder)

> Chỉ có một khối hình ảnh mà không thể hiểu được hình ảnh. Một nhóm có 12 đầu tập trung vào 12 tầng trước đó của một nhóm hình ảnh.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（方向 B 基础）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现包含多头自注意力(Multi-head Self-attention) và 子层的前置层归结变压器块──
- 堆叠 12 个具有 12 个注意头的块, xây dựng ViT-Base 编码器──
- Đưa hình ảnh của lớp 58 vào bộ lập trình và chạy một lần trước và truyền đi.
- 验证 CLS 词元会聚聚每个图像块的信息──

## 问题(Vấn đề)

图像块嵌入生成 197 từ, mỗi từ là một không hiểu chiều dài của các khối hình khác. Đối với một bức ảnh của một con mèo, mỗi khối hình cần biết những hình ảnh có chứa 胡须, những hình ảnh có chứa bối cảnh, những hình ảnh có chứa mắt. Transformer chính là một cơ chế liên kết liên kết này. Không có nó, đầu của khối hình ảnh chỉ là một thiết kế thông minh nhưng không có khả năng hiểu.

标准方案是 12 块深、12 头宽, sử dụng 预置层归结、GELU 激活和 4 倍前扩展──这个方案构成 CLIP ViT-L、SigLIP、DINOv2、Qwen-VL 系列、InternVL,以及20252026年的其他开放权重视觉编码器的主干──方案已经足够稳定,阅读这些论文时,除非它们明确说明不同处,否则可以假定采用这种块结构──

## 概念(The Concept)

```mermaid
flowchart TB
  Input[词元序列 B x 197 x 768] --> B1[块 1]
  B1 --> B2[块 2]
  B2 --> Dots[...]
  Dots --> B12[块 12]
  B12 --> LN[最终层归一化]
  LN --> Out[上下文化词元 B x 197 x 768]
```

```mermaid
flowchart LR
  Token[词元 x] --> N1[层归一化]
  N1 --> Attn[多头自注意力]
  Attn --> R1[+ 残差]
  R1 --> N2[层归一化]
  N2 --> MLP[FFN: 线性 -> GELU -> 线性]
  MLP --> R2[+ 残差]
  R2 --> Out[词元 x']
```

### 前置与后置层归一化(Pre-LN vs post-LN)

LayerNorm là phiên bản được sử dụng cho mô hình ngôn ngữ hình ảnh hiện đại, vì nó không cần học tốc độ dự kiến để có thể tập luyện ổn định. Sự khác biệt chỉ là một dòng mã trong quá trình truyền tải, nhưng trong 12 tầng và các mạng sâu hơn, độ lưu lượng biểu hiện khác biệt rất lớn.

### 多头自注意力 ((Multi-head self-attention)

Mỗi đầu sẽ đưa ra một tập hợp 3 tập hợp.`(query, key, value)`,维度为`head_dim = hidden / num_heads``hidden = 768`且 `heads = 12`时, mỗi đầu có `dim = 64`◊ 12 đầu và đi tính toán chú ý, sẽ lại xuất phát phát phát phát phát phát phát phát phát phát phát phát phát chiếu, và đi qua xuất phát phát phát phát phát chiếu.

### Tại sao sử dụng 4 倍前扩展 (( Tại sao mở rộng 4x feed-forward)

前网络(FFN) thực hiện `hidden -> 4 * hidden -> hidden`, trung gian sử dụng GELU──系数 4 từ kinh nghiệm, kể từ năm 2017 đã được sử dụng trong ngôn ngữ và hình ảnh Transformer── trong ngân sách dữ liệu cố định, hơn nhỏ hơn 2 lần sẽ không phù hợp, hơn lớn hơn 8 lần sẽ quá phù hợp── đa tầng cảm nhận máy (MLP) lưu trữ hầu hết các sự kiện được học trong mô hình, trong khi những sự kiện này nằm trong tầng trung gian rộng hơn──

| 组件 | ViT-Base 规模下的参数量 |
|-----------|------------------------------|
| 每块的 qkv 投影 | `3 * 768 * 768 = 1.77M` |
| 每块的输出投影 | `768 * 768 = 590K` |
| 每块的 FFN（4 倍扩展） | `2 * 768 * 4 * 768 = 4.72M` |
| 每块的层归一化 | `4 * 768 = 3K` |
| 每块合计 | 约 710 万 |
| 12 个块 | 约 8500 万 |
| 加上前端 | 总计约 8600 万 |

ViT-Base là một bộ lập trình có 86 triệu tham số. Theo tiêu chuẩn năm 2026, quy mô này nhỏ hơn: SigLIP-So400M là 4 tỷ, ViT của Qwen-VL là 6,75 tỷ, nhưng ngoại trừ chiều rộng và độ sâu, cấu trúc hoàn toàn giống nhau.

### Có cần phải 因果掩码 (nỗi mặt nạ gây ra hay không?)

视觉 Transformer  chỉ có bộ lập trình, và là hai chiều: đối với bất kỳ từ nào đối với, từ `i`Tất cả đều có thể quan tâm đến từ ngữ.`j`△ không sử dụng ẩn dụ. ◦ Bài học 61 课解码器中的文本自注意力会使用因果掩码.

### CLS 词元学到了什么(Những gì token CLS học được)

CLS 词元 ban đầu là một tham số có thể học được, tự nó không có nội dung của khối hình ảnh, và thông qua mỗi khối tập trung thông tin. Đến cuối cùng, CLS 行 trở thành tổng thể mô hình của mô hình.

```figure
ch-cls-funnel
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `MultiHeadSelfAttention`:包含 `qkv`和输出投影、缩放点积注意力(Scaled Dot-product Attention) tính toán,以及形状断言──
- `FeedForward`: sử dụng 4 lần mở rộng GELU MLP
- `Block`Thông qua sự khác biệt kết nối tập hợp tập trung chú ý với các khối của lớp trước.
- `ViT`: 堆叠 12 个块, và cuối cùng thực hiện lớp归一化.
- `VisionEncoder`:将第 58 课的`VisionFrontEnd`接入 `ViT`堆, cung cấp trở lại trên và dưới văn hóa chuỗi và tích lũy CLS hướng số lượng `forward()`
- Một mô tả: sẽ được tổng hợp 224x224 hình ảnh được gửi vào bộ lập trình viên hoàn chỉnh, in in hình dạng, in out hình dạng, số lượng, cũng như CLS 范 số của mỗi tầng.

运行:

```bash
python3 code/main.py
```

输出: 具被编码为 `(1, 197, 768)`张量── theo từng tầng, CLS 范 số lên thay đổi, sau đó ở cuối cùng các tầng kết hợp được ổn định── tổng số các yếu tố của báo cáo là khoảng 86000000──

## 使用场景(Tận dụng nó)

Ngoài chiều rộng và chiều sâu, các bộ lập trình được định nghĩa ở đây giống với các mô hình ngôn ngữ mở quyền trọng thể trong VLM trong năm 2025-2026:

- **宽度与深度。**ViT-Large 为 `hidden=1024, depth=24, heads=16`SigLIP So400M 为`hidden=1152, depth=27, heads=16`块 giống nhau
- **池化头。**CLS 池化(本课) 平均池化(SigLIP) hoặc chú ý池化(后续 VLM) ⋅
- **位置处理。**固定正弦位置 (第 58 课) 、可学习一维位置、ALiBi 或二维旋转位置嵌入(2D RoPE) ・块的数学计算不变──
- **寄存器词元（Register Tokens）。**DINOv2 前置 4 个额外可学习词元, chỉ cần một dòng代码.

Đây là nền tảng của nó.

## 测试(Các thử nghiệm)

`code/test_main.py`覆盖:

- Một khối duy trì hình dạng, và tính chất này không theo nhập khẩu số lượng thay đổi lớn
- chú ý phần tử số dọc theo các trọng tâm và cho một(mối mềm  hợp lý kiểm tra)
- Rõ ràng là đã kết nối (không có kết nối)
- 4 tầng tích tụ trước hướng truyền hình tạo ra hình dạng chính xác
- 梯度能够从 CLS 输出流向图像块投影

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Các bài tập)

1. 添加寄存器词元(CLS 后前置 4 个可学习向量)并重新运行──通过最后层软max 分布的,比较注意力图的平滑程度──

2. Để phân loại lớp trước, hãy phân loại lớp sau, hãy tập luyện trên các thiết bị phân loại hình dạng tổng hợp.

3. Để kết quả được thực hiện`attn_mask`参数, để cùng một khối có thể được sử dụng lại để giải mã khối.`(seq, seq)`, là                                                                                                                                                                                                                            

4. 用 `torch.profiler`Trong số đó, 1/864 lần phân tích một lần tiến về phía trước truyền tải MLP cấp chủ yếu là thời gian thực tế, chứ không phải là mức độ chú ý.

5. Để thay thế một cái đầu chú ý của một cái đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 前置层归一化（Pre-LN） | 在每个子层之前而非之后执行 LayerNorm |
| 自注意力（Self-attention） | 每个词元关注同一序列中的所有其他词元 |
| 多头（Multi-head） | 隐藏维度分配给 `H` 个独立注意力头 |
| 前馈扩展（FFN Expansion） | 前馈层先扩展到 `4 * hidden`，再收缩 |
| CLS 池化（CLS Pooling） | 使用首个词元的最终隐藏状态作为图像摘要 |

## 延伸阅读(Vì tiếp tục đọc)

- 一张图像相当于16x16个词(Một hình ảnh có giá trị 16x16 từ,ViT,2021), hiểu编码器方案。
- DINOv2(2023), hiểu寄存器词元和自监督预训练目标──
- SigLIP(2023), hiểu được sự biến đổi trung bình của khối lượng, cũng như việc sử dụng sigmoid đối với tỷ lệ mất tích.
