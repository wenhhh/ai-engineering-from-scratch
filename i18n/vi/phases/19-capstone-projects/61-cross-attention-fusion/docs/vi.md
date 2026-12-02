# 交叉注意力融合(Cross-Attention Fusion)

> Lớp chiếu (Projection layer) sẽ tạo ra một khối lượng hình ảnh với một khối lượng mô tả. Một thiết bị giải mã ngôn ngữ hình ảnh thực sự (Vision-language decoder) cần phải làm cho mỗi từ văn bản chú ý đến từng khối lượng hình ảnh, để mô hình có thể kết nối từng từ với vùng hình ảnh.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（路线 B 基础）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现多头交叉注意力(Multi-head cross-attention), queries flow từ văn bản,键/值流 từ视觉──
- 组合解码器块:因果自注意力 + 交叉注意力 + 前网络。
- Chính xác đặt hình dạng ẩn:自注意力使用因果掩码,交叉注意力不使用掩码──
- Sử dụng khối lượng văn bản từ và hình ảnh cố định từ từ.

## 问题(Vấn đề)

将图像词元与文本词元拼接成一序列是一种融合方案, đó là Chameleon 和 Emu3 采用早期融合 (早期融合) ⋅另一种是交叉注意力,即 Flamingo 引入、后续 Flamingo 类解码器沿用晚期融合 (晚期融合) ⋅ Trong quá trình late期融合,文本解码器 chỉ xử lý văn词元, và trong mỗi tầng thông qua交叉注意力访问图像流──

晚期融合有两方面的优势――首先, dòng văn bản giữ nguyên nguyên, mô hình giữ nguyên khả năng văn bản nguyên.

## 概念(The Concept)

```mermaid
flowchart TB
  Image[图像词元 B x Nv x D] --> Vis[冻结的视觉编码器]
  Vis --> Mem[记忆词元 B x Nv x D]
  Text[文本词元 ID] --> Emb[文本嵌入]
  Emb --> Self[带掩码的自注意力]
  Self --> Cross[交叉注意力 查询=文本 键/值=记忆]
  Cross --> FFN[前馈网络]
  FFN --> Out[下一词元 logits]
  Mem --> Cross
```

```mermaid
flowchart LR
  Q[文本 Q B x H x Nt x d] --> Scores[Q K^T / sqrt d]
  K[图像 K B x H x Nv x d] --> Scores
  Scores --> Soft[沿 Nv 计算 softmax]
  V[图像 V B x H x Nv x d] --> Out
  Soft --> Out[输出 B x H x Nt x d]
```

### 掩码形状( hình dạng mặt nạ)

Trong các khối giải mã, hai loại chú ý cần phải khác nhau:

| 注意力 | 查询长度 | 键长度 | 掩码 | 原因 |
|-----------|--------------|------------|------|-----|
| 自注意力（Self-attention） | `Nt`（文本） | `Nt`（文本） | 因果掩码：下三角 `(Nt, Nt)` | 自回归过程中，文本词元不能向前偷看 |
| 交叉注意力（Cross-attention） | `Nt`（文本） | `Nv`（视觉） | 无掩码 | 每个文本位置均可看到整张图像 |

Bài học này chứa một hàm xác minh hình dạng, để làm cho nhầm lẫn ẩn chứa được`ValueError`显现, thay vì 破坏损失曲线.

### 交叉注意力为何不使用掩码 (Tại sao không có mặt nạ khi tập trung vào sự chú ý)

Trong tạo bất kỳ văn bản nào trước, hình ảnh đã được quan sát hoàn toàn.`t`Có thể tập trung vào bất kỳ khối hình ảnh nào; khối hình ảnh không có thứ tự thời gian. Một số biến thể Flamingo trong giao lưu xử lý nhiều hình ảnh và đoạn văn bản sẽ tham gia vào mô hình ẩn hình theo mẫu, nhưng đối với một bức hình thêm một đoạn mô tả, sự tập trung có thể xem toàn bộ nội dung hình ảnh.

### 键/值缓存(Key/value caching)

图像的键和值在解码开始时计算一次并存进缓存――每一个新文本词元直接使用缓存,无需重新计算――这使得推理时图像描述生成更快:计算量大的ViT chỉ运行一次,交叉注意力在每一步重复其键和值――本课暴露该缓存并测试缓存命中路径――

### 块的组合(Sự tạo thành của khối)

解码器块依次执行:前置层归一化(pre-LN) -> 自注意力 -> 残差 -> pre-LN -> 交叉注意力 -> 残差 -> pre-LN -> 前网络 -> 残差──三个子层各有独立层Norm。Flamingo 论文 在交叉注意力上加入初始化为零可学习的 tanh门控,使结的语言模型在初始时保持不变、训练过程更稳定;这里采用的基线没有门控──

```python
class DecoderBlock:
  def forward(self, text_tokens, image_tokens, text_mask, cross_mask):
      text_tokens = text_tokens + self.self_attn(self.ln1(text_tokens),
                                                 mask=text_mask)
      text_tokens = text_tokens + self.cross_attn(self.ln2(text_tokens),
                                                  image_tokens,
                                                  mask=cross_mask)
      text_tokens = text_tokens + self.ffn(self.ln3(text_tokens))
      return text_tokens
```

```figure
ch-crossattn-fan
```

## 动手实现(Construit It)

`code/main.py`实现:

- `CrossAttention(hidden, heads)`:具有独立 `q`和 `kv`投影的多头交叉注意力──
- `CausalSelfAttention(hidden, heads)`: 标准解码器中的带掩码自注意力──
- `DecoderBlock`: thông qua trước LN còn lại差组合三个子层。
- `VisionLanguageDecoder`: 4 tầng giải mã, nhập nhập cho mô hình hình ảnh biên mã và văn bản nhỏ nhúng bảng.
- `causal_mask(length)`: trở lại hình dạng`(length, length)`Ước gì tôi có thể làm được điều đó.
- 演示: nhập một loạt hai dòng văn bản dài 10 và bộ nhớ hình ảnh dài 197, in ra hình dạng, tự chú ý ẩn hình dạng và các vị trí giao lưu chú ý xuất số.

运行:

```bash
python3 code/main.py
```

输出: giải码器产生形状为 `(2, 10, text_vocab)`张量──掩码形状为 `(10, 10)` Key value缓存(KV cache) tái sử dụng kiểm tra xác nhận, sử dụng缓存和不使用缓存的路径产生相同的 logits。

## 实际应用( Sử dụng nó)

Sự chú ý giao lưu xuất hiện trong hai loại mô hình sản xuất:

- **Flamingo 和 IDEFICS。**结语言模型(LM), mỗi隔 K 个语言模型块插入一个交叉注意力子层──视觉语言适配器由交叉注意力块及其门控组成──
- **BLIP-2。**Q-Trước đây sử dụng cố định 32 từ khóa, thông qua giao lưu chú ý truy cập vào các đặc điểm hình ảnh, tái định hướng truy vấn vào không gian đặt của mô hình ngôn ngữ.

Các quy tắc ẩn chứa là giống nhau: tự tập trung sử dụng ẩn chứa nguyên nhân, giao lưu tập trung không sử dụng ẩn chứa.

## 测试(Các thử nghiệm)

`code/test_main.py`覆盖:

- Vì vậy, nó có thể được sử dụng để tạo ra một hình dạng phù hợp với dự kiến.
- Bất kể chiều dài của các thiết bị, giao thông tập trung vào các thiết bị.`(B, Nt, hidden)`
- 缓存路径与非缓存路径在浮点容量差内一致.
- 文流与图像流形状不匹配时抛出明确的 `ValueError`
- 完整解码器前向传播产生正确批次和序列形状──

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Các bài tập)

1. Trong giao lưu tập trung để học tập, bạn có thể tập luyện từ 0 đến 0; mô hình trước tiên phục hồi hành vi văn bản thuần túy, tái nhúng vào dòng hình ảnh.

2. 实现交错注意力,让同一个解码器处理多张图像和多文片段――构建个样本交叉注意力掩码,阻止文片段 2 关注图像 1――

3. Trong `Nt=64, Nv=576`(trong độ phân giải cao hơn 24x24 网格) khi so sánh phân tích tập trung chú ý với hiệu suất của lớp tập trung chú ý riêng `Nt * Nv`, ở độ phân giải hình ảnh cao chiếm ưu thế.

4. Trong phần truy vấn của giao thông chú ý biểu đồ, bạn có thể tìm hiểu về các mô hình khác nhau trong các mô hình:

5. Để thay thế lớp chú ý giao giao tiếp với khối chú ý kiểu Q-Former, hãy cố định 32 từ trong mỗi lớp để chú ý đến một đặc điểm hình ảnh.

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 晚期融合（Late fusion） | 文本与视觉保持独立的流；交叉注意力在每个块连接两者 |
| 交叉注意力（Cross-attention） | Q 来自一个流，K 和 V 来自另一个流 |
| 因果掩码（Causal mask） | 防止自回归过程向前偷看的下三角布尔掩码 |
| 键值缓存（KV cache） | 图像键和值存储一次，并在每个解码步骤中复用 |
| 记忆词元（Memory tokens） | 解码器所访问的冻结图像词元 |

## 延伸阅读(Vì tiếp tục đọc)

- Flamingo (tiếng Anh: Flamingo) (2022): sử dụng tiêu chuẩn về kết hợp
- BLIP-2(2023):介绍 Q-Former, nó là một khối tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung
- IDEFICS (năm 2023):Flamingo 方案的开放权重复现
