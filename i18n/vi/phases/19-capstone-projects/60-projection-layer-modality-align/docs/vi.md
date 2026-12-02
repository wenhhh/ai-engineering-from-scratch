# 模态对齐投影层(Tầng dự án cho sự sắp xếp độ dáng)

> 视觉编码器生成图像词元,文本解码器接收文本词元,两者处于不同的向量空间――一个小型两层多层感知机MLP) sẽ đưa từ hình ảnh vào văn bản, tái thông qua với các ký tự giữa các mô tả hình ảnh để đạt được sự mất mát (Cosine Alignment Loss), làm cho hai không gian đạt được sự thống nhất.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（方向 B 基础）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建两层 MLP 投影,将图像特征映射到文本嵌入空间──
- 构建模拟文本嵌入表(不使用预训练分词器,也不使用真实语料)
- 计算投影后图像词元与配对图像描述嵌入之间的余弦对齐损失──
- 结视觉编码器和文本表, chỉ tập chiếu

## 问题(Vấn đề)

Bạn đã có một bộ lập trình video (第 5859 课), tạo kích thước cho`vision_hidden = 768`Từ ngữ:                                                                                                                                                                                                                                                              `text_hidden = 512`Các từ trong các mô hình không phải là như vậy: chúng nằm trong một nhóm các từ học được trong quá trình đào tạo chuẩn bị trực quan, không liên quan đến khối lượng từ của các mô hình.

两层 MLP 投影(线性、GELU、线性) 连接这两个空间──它足够小(约`768 * 1024 + 1024 * 512 = 1.3M`个参数), có thể hoàn thành đào tạo trong vài phút trên GPU đơn, và là phần duy nhất cần học để chuẩn bị giai đoạn.

## 概念(The Concept)

```mermaid
flowchart LR
  Image[图像夹具] --> Enc[冻结的 ViT 编码器]
  Enc --> Tok[图像词元 B x N x 768]
  Tok --> Pool[CLS 池化]
  Pool --> Proj[两层 MLP 投影]
  Proj --> Img[图像嵌入 B x 512]
  Caption[配对图像描述 ID] --> Tab[冻结的文本表]
  Tab --> Txt[文本嵌入 B x 512]
  Img --> Loss[余弦对齐损失]
  Txt --> Loss
```

### 投影前先池化(Bơi trước khi chiếu)

视觉编码器输出 197 词,文本侧则只有一个描述级嵌入──应对两者,每个样本都需要一个图像级向量──CLS 池化最简单:取编码器的首个词并对其投影──对所有197 词做平均池化是另一种选择,也是SigLIP使用方式──两者都将197 个向量汇聚为一个──

### Tại sao là hai tầng thay vì một tầng (( Tại sao hai tầng và không phải một)

 Đường chiếu đơn có thể xoay và thu nhỏ, nhưng khi độ cong của hai không gian không phù hợp, không thể sửa đổi các nền tảng của chúng. GELU giữa hai tầng tuyến cung cấp một đường chiếu không dây, kinh nghiệm đủ để đưa các đặc điểm CLIP 风格 và mô hình ngôn ngữ được đặt vào cùng một.

| 层 | 形状 | 参数量 |
|-------|-------|------------|
| fc1 | `(vision_hidden, projection_hidden)` | `768 * 1024 + 1024` |
| 激活 | GELU | 0 |
| fc2 | `(projection_hidden, text_hidden)` | `1024 * 512 + 512` |

Một `768 -> 1024 -> 512`Có khoảng 130 triệu tham số.

### 余弦对齐损失 (trái lạc sự sắp xếp của hàng xóm)

Không có nghĩa là`image_emb == text_emb`对齐 có nghĩa là trong không gian hợp nhất,`image_emb`Với`text_emb`指向同方向──余弦损失为`1 - cos_sim(image, text)`, phạm vi từ 0( hoàn toàn đối diện) đến 2 (( hướng đối nghịch)  đào tạo thúc đẩy giá trị này của mỗi mẫu xu hướng về phía 0;;

### 结编码器是关键(Công trình mã hóa đóng băng là thủ thuật)

视觉编码器 có 8600.000参数, văn bản bảng có vài triệu参数. Tất cả các参数 không thể thực hiện bằng mô phỏng ngôn ngữ. Sau khi kết thúc hai, chỉ có 1300.000参数 của dự đoán thay đổi, tập luyện trên dữ liệu kết hợp vài trăm bước để giảm tổn thất. Đây chính là cách hoạt động của VLM dựa trên các bộ điều chỉnh dựa trên các bộ điều chỉnh: phần trọng lượng giữ kết luận, khối lượng nhẹ kết nối chịu trách nhiệm tập luyện.

```figure
ch-projection-bridge
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `MLPProjector(in_dim, hidden_dim, out_dim)`Có GELU 激活的两层线性 MLP──
- `MockTextEmbedding(vocab_size, dim)`: dựa trên xác định của giống bắt đầu kết nối
- `make_pair(seed, vocab_size)`: sintet ein zusammenbestimmte von 图像、描述) 样本──描述是短 ID 序列;描述嵌入通过对词元嵌入做平均池化得到──
- `cosine_alignment_loss(image_emb, text_emb)`: từng đối với`1 - cos_sim`目标──
- Một vòng tập luyện: trong vòng tập luyện 32 bước chiếu trên mẫu tổng hợp, bộ chỉnh sửa hình ảnh và bảng văn bản giữ kết thúc, mỗi 25 bước in bị mất.

运行:

```bash
python3 code/main.py
```

输出: training report cho thấy, mất mát từ đầu tiên khoảng 1.07  giảm xuống còn 200 步内 khoảng 0.80, chỉ ra chỉ dựa vào dự án là có thể kéo hình ảnh từ từ sang không gian văn bản.

## 使用场景(Tận dụng nó)

Mô hình tương tự hiện diện trong các loại quyền mở trọng lượng VLM:

- **LLaVA 1.5。**两层 GELU MLP Từ CLIP-ViT-L 隐藏维度投影到LLaMA 嵌入维度──结视觉编码器、结大语言模型(LLM), chỉ tập luyện投影(随后在第二阶段解LLM)。
- **BLIP-2。**Q-Former 让 32 个可学习查询词元通过交叉注意力读取图像词元,再投影到 LLM 嵌入维度──Q-Former 最终的投影头对应本课的 MLP──
- **MiniGPT-4。**Sử dụng một lớp trực tuyến chiếu, sẽ BLIP-2 Q-Former 输出映射到Vicuna 嵌入维度──
- **Qwen-VL。**Sử dụng nhiều tầng giao lưu tập trung, nhưng phần cuối cùng vẫn là chiếu vào mô hình ngôn ngữ (LM) của độ nhúng.

结构 khác nhau, nhưng tác dụng là giống nhau: 池化图像词元、投影到文本嵌入维度、单独训练──

## 测试(Các thử nghiệm)

`code/test_main.py`覆盖:

- 投影器输出形状符合配置的 `out_dim`
- 结文嵌入表中,启动 `requires_grad`Số lượng các yếu tố là 0.
- Lỗ phí còn lại của tương đương đối tượng là 0, mất mát của đối tượng đối tượng là 2
- Một lần truyền ngược, độ có thể chảy qua máy chiếu
- Chuyển tập từ bước 0 đến bước 200 giảm thiệt hại

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Các bài tập)

1. Thay thế CLS là trung bình của 196 khối hình ảnh, so với mất mát cuối cùng sau 200 bước. trung bình của CLS thường được đào tạo nhanh hơn trên dữ liệu tổng hợp; CLS có hiệu quả mẫu cao hơn trên hình ảnh tự nhiên.

2. 为余弦损失添加可学习的标量温度(`cos / tau`), quan sát `tau`过小梯度噪音) hoặc quá lớn损失停留在较高平台) khi xảy ra gì.

3. Thay thế hai tầng MLP thành một tầng tuyến tính, chênh lệch mất tích định lượng. Không tuyến tính quan trọng hơn đối với các đặc điểm hình ảnh tự nhiên, ảnh hưởng đến các đặc điểm tổng hợp nhỏ hơn.

4. Để tăng trọng lượng của máy chiếu, hãy xem nó tương tác với các dây xích (trong đó, các dây xích có không thay đổi, do đó, hình phạt chính là thu hẹp không được sử dụng)

5. 持久化投影器权重,再将其与结结的视觉编码器一起重新加载,并没有执行反向传播的运行推理;验证投影器是你唯一需要交付的新产品 ((部署时视觉编码器仍需执行前向传播) ]]

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 模态对齐（Modality Alignment） | 使图像和文本嵌入能够在同一个共享空间中比较 |
| 投影头（Projection Head） | 将一个空间映射到另一个空间的小模块，通常是两层 MLP |
| 余弦相似度（Cosine Similarity） | 点积除以两个 L2 范数的乘积 |
| 冻结编码器（Frozen Encoder） | 视觉（或文本）模型的全部参数都设置为 `requires_grad=False` |
| 模拟语料（Mock Corpus） | 用于训练的合成配对数据，避免依赖数据集下载 |

## 延伸阅读(Vì tiếp tục đọc)

- LLaVA 论文,了解两阶段训练(先训练投影,再解语言模型)
- BLIP-2 论文, hiểu như là có thể học được các thay thế dự án chiếu
- Qwen-VL 技术报告, hiểu như là một bộ chuyển động tập trung tập trung vào đầu chiếu sâu hơn.
