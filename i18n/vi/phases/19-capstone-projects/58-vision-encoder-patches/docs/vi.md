# 视觉编码器图像块(Vision Encoder Patches)

> 读取像素的视觉模型需要一个像素分词器(Tokenizer) ――图像块嵌入 (图像块嵌入)  Patch Embedding)就是这个分词器:将图像切成方块网格,展平每个方块,通过一层线性投影,再加入二维位置信号,让变压器 知道每个方块在原图中的位置──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（方向 B 基础）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để hình ảnh phân từ thành chuỗi các khối hình ảnh có chiều dài cố định.
- 实现 dựa trên `Conv2d`Các hình ảnh của khối chiếu, làm cho nó phù hợp với các tính toán toán của sự thay đổi đường lại trước đó.
- 构建确定性的二维正弦位置嵌入(2D Sinusoidal Position Embedding),让词元顺序编码空间位置──
- Trong tổng hợp  thiết bị xác minh số lượng khối hình ảnh  hình dạng nhúng, cũng như `Conv2d`Với giá cả của hoạt động mở

## 问题(Vấn đề)

Transformer 接收向量序列,图像则是三通道网格──将每个像素作为一个词元(Token)读取会使序列长度暴:一张 224x224 RGB 图像含有150,528 词元,12层 Transformer 无法承受应对的注意力计算开销──把整张图像作为一个巨大的展平局,又会丢失部局性(Locality),注意力层无法恢复它──编码器前端任务,是将像素网格压缩成几百个词元,每个词元概括一个方形区域.

图像块嵌入通过一次线性投影解决这个问题──将 224x224 图像切成16x16 图像块,将得到14x14 网格,共 196 图像块──每个图像块从 图像块`(3, 16, 16) = 768`个像素值展平为一个向量,再由线性层映射到模型隐藏维度.`hidden`(thường là 768) từ, thêm một CLS từ.

## 概念(The Concept)

```mermaid
flowchart LR
  Image[224x224x3 图像] --> Cut[切成 16x16 图像块]
  Cut --> Grid[14x14 图像块网格]
  Grid --> Flatten[展平每个图像块]
  Flatten --> Proj[线性投影]
  Proj --> Tokens[196 个 hidden 维词元]
  Tokens --> Pos[添加二维正弦位置]
  Pos --> Out[最终词元序列]
```

### Tại sao sử dụng hình ảnh khối thay vì hình ảnh素( Tại sao các bản vá, không phải pixel)

chú ý tính toán chi phí và tỷ lệ chính xác của chiều dài chuỗi.`196 * 196 = 38,416`个注意力分数;150,528 个词元的序列需要 `150,528 * 150,528 = 22.6 billion` Một khối hình ảnh sẽ giảm lượng tính toán chú ý khoảng 590.000 lần, trong khi một khu vực 16x16 đã chứa đủ để hỗ trợ các nhiệm vụ trực quan cấp cao.  Giá trị là mất chi tiết không gian phân tích nhỏ của một khối hình ảnh bên trong, do đó, hệ thống đa dạng thường chạy trong phân đoạn phân giải cao thứ hai khi quan trọng ở vị trí xác định.

### Tại sao một lớp trực tuyến chiếu là đủ (Why a linear projection is enough)

Mỗi hình ảnh được xem là một khối lượng độc lập.`768 * 768 = 589,824`个参数), training也快──更深的卷积前端确实存在 (即混合式ViT,Hybrid ViT), nhưng đơn giản là các dự án tiêu chuẩn, hầu hết các thiết bị lập trình tự do hiện đại đều sử dụng cấu trúc này.

### 卷积技巧(The `Conv2d`(trách thủ thuật)

Không có đầy `Conv2d(in_channels=3, out_channels=hidden, kernel_size=patch_size, stride=patch_size)`Với sự thay đổi tái tuyến tính đầu tiên, nó sẽ tạo ra cùng một kết quả số lượng, bởi vì mỗi vị trí đầu ra sẽ làm điểm điểm của một hình ảnh khối với một 波器.

### 位置嵌入(Tài đặt nhúng)

投影输出词元不携带顺序信息──二维正弦嵌入为每个词元提供固定信号,编码其`(row, col)`位置──嵌入维度的一半使用多频率 sin/cos 编码行位置,另一半编码列位置──编码是确定性的,因此可以无需重新训练就换分辨率,也能顺地插值到模型训练时从未见过的网格──

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 图像块投影（`Conv2d`） | `(hidden, 3, patch, patch)` | `3 * P * P * hidden + hidden` |
| 位置嵌入（固定） | `(num_patches, hidden)` | 0（计算得到，不学习） |
| CLS 词元（可学习） | `(1, hidden)` | `hidden` |

Trong 224 phân giải, ViT-Base/16 dự án chứa 590.592 tham số, CLS 词元 chứa 768 tham số, vị trí chân dây được đặt không chứa tham số.

### 用等价性做合理性检查 (Tương đương như kiểm tra tâm lý)

图像块步骤 có hai cách viết:`Conv2d`投影,以及显然的先发的再线性变化―― dưới cùng trọng lượng, cả hai phải tạo ra cùng một đầu ra――否则, các toán học tính toán được mở ra có lỗi, phần tiếp theo của bộ lập trình cũng thiếu cơ sở đáng tin cậy――本课试会检验这种等价性――

```figure
ch-patch-tokenizer
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `PatchEmbed`:封装 `Conv2d`以执行图像块投影的 `nn.Module`
- `sinusoidal_2d(grid_h, grid_w, dim)`: cấu trúc không trạng thái hàm của biểu đồ vị trí hai chiều.
- `VisionFrontEnd`: trong một lần trước hướng truyền trong bộ sưu tập hình ảnh khối嵌入、前置 CLS 和位置相加。
- `synthesize_image(seed)`辅助函数: thông qua `numpy.random`具的构建确定性的 224x224x3 具──
- Một trình bày: để một张具图像经过前端, in 印输出形状、CLS 词元范数和位置嵌入的一行──

运行:

```bash
python3 code/main.py
```

输出:224x224 具被分词为形状 `(1, 197, 768)`Các chuỗi. Từ đầu tiên là CLS, sau là 196 个 là hình ảnh khối.

## 使用场景(Tận dụng nó)

Các mô hình tương tự đã xuất hiện trong các mô hình ngôn ngữ hiện đại: CLIP ViT-L/14、SigLIP、DINOv2、Qwen-VL 系列和InternVL 系统,都从`Conv2d`图像块投影加位置信号开始──各系列的差异位于下游(CLS 与无 CLS 池化、寄存器词元 Register Tokens、14 和 16 的不同图像块尺寸,以及通过位置插值实现的动态分辨率)──本课的前端是这些模型共同的基础──

## 测试(Các thử nghiệm)

`code/test_main.py`覆盖:

- Số lượng hình ảnh phù hợp`(image_size / patch_size) ** 2`
- 输出形状符合 `(batch, num_patches + 1, hidden)`
- Trên những đồ nhỏ,`Conv2d`投影等于手工先展开再线性变化
- Chữ vị trí của các âm đạo được sử dụng nhiều lần có tính xác định
- CLS 词元跨批次度广播, và không xảy ra rò rỉ

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Các bài tập)

1. 将正弦位置换为可学习的 `nn.Parameter`,并比较 một mô hình nhỏ của các nhiệm vụ phân loại kết hợp đầu tiên thất bại.

2. sẽ`Conv2d`替换为显式的 `nn.Unfold`加 `nn.Linear`, phát biểu xuất phát trong sự khác biệt trong các điểm.

3. Thêm hỗ trợ cho kích thước khối hình ảnh không hình chữ nhật (ví dụ: dùng cho bước nhập rộng 32x16), và xác nhận vị trí biểu hiện có thể xử lý hình dạng không hình chữ nhật.

4. Trong số lượng lớn là 1, 8, 64 时 phân tích hiệu suất của các bước hình ảnh.

5. Trong tập dữ liệu bao gồm hình tròn, hình hình hình hình hình hình, hình hình hình hình hình, hình hình hình hình hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thành hình thức hình thành hình thành hình thức hình thành hình thành hình thức hình thành hình thành hình thức hình thành hình thức hình thành hình thức hình thức hình thành hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình thức hình

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 图像块（Patch） | 图像中的方形子区域，通常为 14x14 或 16x16 |
| 图像块嵌入（Patch Embedding） | 将一个展平图像块线性投影到隐藏维度 |
| 序列长度（Sequence Length） | 图像块分词后的词元数量，通常还包含 CLS |
| 正弦位置（Sinusoidal Position） | 编码二维网格坐标的固定 sin/cos 信号 |
| CLS 词元（CLS Token） | 前置于序列的可学习向量，用作池化头 |

## 延伸阅读(Vì tiếp tục đọc)

- 一张图像相当于16x16个词(Một hình ảnh có giá trị 16x16 từ,ViT,2021), hiểu các hình ảnh đầu tiên được đặt trong khung hình.
-  chú ý là tất cả những gì bạn cần (Cơ quan là tất cả những gì bạn cần,2017), hiểu đây mở rộng đến các hình thức của 2 chiều của các vị trí chân chính ︎
- DINOv2 论文,了解寄存器词元,可将其作为第六项练习添加──
