# CLIP với đối chiếu视觉语言预训练(CLIP và đối kháng thị giác ngôn ngữ Pretraining)

> OpenAI CLIP(2021) chứng minh một ý tưởng đủ để hỗ trợ tiếp theo 5 năm phát triển: chỉ sử dụng ảnh trang web có tiếng ồn để mô tả đối với và đối với tổn thất (Contrastive loss), có thể đối với bộ lập hình ảnh và bộ lập văn bản trong không gian cùng một khối lượng không gian không có nhãn giám sát, tổng cộng 400M đối với dữ liệu.

**Type:** Build
**Languages:** Python, TypeScript（标准库，InfoNCE + sigmoid 损失实现）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ互信息(Tương hỗ thông tin)推导 InfoNCE 损失,实现数值稳定的向量化版本──
- 解释 tại sao sigmoid 成对损失 (SigLIP) có thể mở rộng đến 32768+ khối lượng lớn, không cần phải mềmmax
- 通过构造文本模板`a photo of a {class}`)并对余弦相似度取 argmax,执行 ImageNet 零样本分类──
- Nói ra CLIP / SigLIP 预训练 cung cấp bốn phương tiện điều chỉnh: lượng lớn, nhiệt độ, gợi ý từ mô hình, dữ liệu chất lượng.

## 问题(Vấn đề)

CLIP  trước đây video sử dụng giám sát học tập. thu thập dữ liệu của thẻ. ImageNet: 1.2M 张图像、1000 个类别), đào tạo CNN, sau đó giao tiếp.

网络图像描述数据免费提供超过10亿个对宽松标签的样本. 图片的图片,替代文字是我的狗 Max 在公园里,就带着监督信号:文本描述图像.

Câu trả lời của CLIP là để mô tả hình ảnh về nhiệm vụ xem như phù hợp. Được cung cấp với các tập hợp mô tả N 张图像和 N 条, học để cho mỗi hình ảnh phù hợp trong các dự án gây nhiễu N-1.

 được nhúng không gian có thể hoàn thành vượt quá CLIP  đào tạo mục tiêu. ImageNet 零样本分类之所以有效, là bởi vì  một bức ảnh của một con mèo của nhúng gần những hình ảnh của một con mèo chưa bao giờ được đánh dấu rõ ràng.

## 概念(The Concept)

### 双编码器 (Tài mã mã kép)

CLIP có hai tòa tháp:

- 图像编码器 `f`:ViT hoặc ResNet, cho mỗi bức ảnh xuất một D 维向量。
- 文本编码器 `g`:小型变换器,为每条描述输出一个 D 维向量──

两座塔都将输出归纳为单位长度.`cos(f(x), g(y)) = f(x)^T g(y)`

Đối với$N$个(图像、描述) đối với các lô, cấu trúc hình dạng`(N, N)`của sự tương đồng`S`- Có thể là:

```math
S[i, j] = \cos(f(x_i), g(y_j)) / \tau
```

Trong số đó `tau`Là có thể học nhiệt độ, CLIP khởi nghiệp là 0.07, trong đối số không gian học)

### InfoNCE 损失(InfoNCE mất mát)

CLIP đối với行和列使用对称交叉(Cross-entropy):

```
loss_i2t = CE(S, labels=identity)     # each image's positive is its own caption
loss_t2i = CE(S^T, labels=identity)   # each caption's positive is its own image
loss = (loss_i2t + loss_t2i) / 2
```

Đây là InfoNCE. trong giao thông. 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强制 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强 强

### 温度(nhiệt độ)

`tau`控制softmax 的尖程度──低 $\tau$→ 分布尖,产生难负样本挖掘(Hard negative mining) 效果──高$\tau$→ 分布平缓, tất cả các mẫu đều đóng góp tín hiệu.$\log(1/\tau)$,并进行截断以防塌──SigLIP 2 固始 $\tau$, chuyển và sử dụng có thể học cách đặt.

### Tại sao sigmoid 扩展得更好 (Sao sigmoid cân bằng tốt hơn, SigLIP)

Softmax 需要同步完整的相似度矩阵――在分布式训练中,必须将每个嵌入全部收集到每个副本,然后计算软max――通信量对进程总数 (世界规模)呈二次增长――

SigLIP dùng từng yếu tố sigmoid  thay thế softmax: đối với mỗi đối tượng `(i, j)`, mất mát đối với  liệu chúng có phù hợp với  của 2 phân loại.

```math
L = -\frac{1}{N} \sum_{(i, j)} \Big[ y_{ij} \log \mathop{\mathrm{sigmoid}}(S[i,j]) + (1-y_{ij}) \log \mathop{\mathrm{sigmoid}}(-S[i,j]) \Big]
```

Nếu`i == j`,则 `y_ij = 1`, nếu không thì là 0── mỗi đối tượng của mẫu mất tích độc lập với nhau── không cần toàn bộ thu thập, mỗi GPU tính toán khối lượng địa phương và tìm kiếm và tìm kiếm──SigLIP 2 có thể chi phí thấp mở rộng đến 32k-512k 批量, trong khi CLIP  cần tăng tỷ lệ giao thông──

### 零样本分类(Tân loại không bắn)

给定 N 个类别名称,为每类构建一个文本模板:

```
"一张{class}的照片"
```

Sử dụng mã hóa văn bản để đặt vào mỗi mô hình, sử dụng mã hóa hình ảnh để đặt vào hình ảnh.

提示词模板 rất quan trọng. CLIP Các bài viết ban đầu sử dụng 80 mô hình cho mỗi loại (普通、艺术、照片、绘画等), và sử dụng trung bình để tạo ra ImageNet biểu hiện tăng lên 3 个百分点.

### 线性探测与微调(Sự thăm dò tuyến tính và điều chỉnh tinh tế)

零样本是基线――线性探测(Linear probe, tức là trên CLIP đặc điểm kết thúc để mục tiêu lớp đào tạo một lớp线性) trong nhiệm vụ trong lĩnh vực tốt hơn 零样本―― toàn bộ số lượng nhỏ trong lĩnh vực tốt hơn 线性探测, nhưng có thể gây tổn hại cho zero样本迁移――三种方式应应对三种权衡――

### SigLIP 2: NaFlex 与密集特征(SigLIP 2: NaFlex và đặc điểm dày đặc)

SigLIP 2(2025) 新增:
- NaFlex: đơn mô hình xử lý có thể biến rộng cao và độ phân giải.
- Các đặc điểm phân chia và định giá sâu hơn, hướng tới sử dụng trong VLM như một mạng lưới xương kết nối.
- 多语言: sử dụng 100+ 种语言训练, còn CLIP chỉ sử dụng英语──
- Sản lượng tham số đạt 1B, và CLIP tối đa là 400M.

Trong năm 2026 mở cửa trong VLM, SigLIP 2 SO400m/14 là một hệ thống hình ảnh mặc định.

### 模型家族: ALIGN、BASIC、OpenCLIP、EVA-CLIP(ALIGN, BASIC, OpenCLIP, EVA-CLIP)

ALIGN(Google,2021): Một ý tưởng tương tự như CLIP, có kích thước 1,8B đối với dữ liệu, 90% 带噪音, chứng minh dữ liệu tiếng ồn có thể mở rộng.

### 零样本上限 (The zero shot ceiling)

ImageNet 零样本表现上限为76% (CCLIP-G、OpenCLIP-G)  Để nâng cao hơn nữa, cần nhiều dữ liệu hơn nữa (CCLIP 2  đạt 80%+) hoặc thay đổi cấu trúc (CCLIP) 监督输出头、更多参数) 该基准正在和; giá trị thực sự là cung cấp dung lượng nhúng của VLM sử dụng

```figure
multimodal-fusion
```

## 实际应用( Sử dụng nó)

`code/main.py`实现:

1. 玩具双编码器(基于哈希的图像特征、文本字符特征),让你不用 numpy 就能观察InfoNCE的形态──
2. 纯 Python InfoNCE 损失(通过 log-sum-exp 保证数值稳定)
3. Sử dụng đối với đối số của sigmoid thành đối với mất mát.
4. 零样本分类流程:计算与一组文本提示词的余弦相似度,通过 argmax 得到预测──

运行它并观察损失曲线──绝对数值来自玩具示例, nhưng hình dạng曲线 phù hợp với đầu ra của thực CLIP 训练器──

## 交付成果(Ship It)

本课交付 `outputs/skill-clip-zero-shot.md` Đưa ra một nhóm hình ảnh (để thông qua đường dẫn) và danh sách mục tiêu, nó sử dụng CLIP 模板 xây dựng văn bản提示词, sử dụng các điểm kiểm tra của tuyên bố (ví dụ:`openai/clip-vit-large-patch14`(văn) được đặt vào hai bên,并 trở lại với số điểm tương đồng trên 1 / trên 5 预测――

## 练习(Các bài tập)

1. Hình toán có chứa 4 phần tử của mẫu InfoNCE。 xây dựng 4x4 tương tự mô hình, tính toán softmax, lấy ra đối với góc, tính toán交叉── dùng tay tính kết quả xác minh Python 实现──

2. SigLIP Ngoài nhiệt độ ngoài cũng sử dụng các tham số định vị `b`- Có thể là:`S'[i,j] = S[i,j]/tau + b`◊ Khi các phân loại nghiêm trọng không cân bằng (trong mỗi phân loại có nhiều hơn một phân loại chính xác)`b`起什么作用?阅读 SigLIP 第 3 节(arXiv:2303.15343)

3. 构建猫狗零样本分类器──尝试两个提示词模板:`a photo of a {class}`和 `a picture of a {class}`◊ tỷ lệ đo chính xác trên 100 张试图图片.

4. 计算 512 个 GPU 批量 32k 时软max InfoNCE và sigmoid 成对损失通信成本──$O(N)$扩展,哪种按 $O(N^2)$扩展?引用 SigLIP 第 4 节.

5. 阅读 OpenCLIP 缩放定律论文(arXiv:2212.07143,Cherti 等人) ⋅ Theo hình ảnh phản hồi kết luận缩放 dữ liệu:

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| InfoNCE | “对比损失” | 对批次相似度矩阵计算交叉熵；每项的正样本是其配对项，其余全部是负样本 |
| Sigmoid 损失（Sigmoid loss） | “SigLIP 损失” | 逐对二元交叉熵；无需 softmax 或全收集，在分布式训练中可低成本扩展 |
| 温度（Temperature） | “tau” | 在 softmax/sigmoid 前缩放未归一化分数（Logits）的标量；控制分布的尖锐程度 |
| 零样本（Zero-shot） | “无需微调的分类” | 使用文本提示词构建类别嵌入，按余弦相似度分类；不对目标类别训练 |
| 提示词模板（Prompt template） | “一张……的照片” | 包围类别名称的文本框架；影响零样本准确率 1-5 个百分点 |
| 双编码器（Dual encoder） | “双塔” | 一个图像编码器 + 一个文本编码器，输出位于共享 D 维空间 |
| 难负样本（Hard negative） | “难以区分的干扰项” | 与正样本足够相似、模型必须努力才能分开的负样本 |
| 线性探测（Linear probe） | “冻结 + 一层” | 只在冻结特征之上训练线性分类器；衡量特征质量 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 不经缩放就接收任意宽高比和分辨率图像的能力 |
| 温度缩放（Temperature scaling） | “对数参数化的 tau” | CLIP 将 `log(1/tau)` 参数化以改善梯度行为；通过截断防止坍塌到接近零的 tau |

## 延伸阅读(Vì tiếp tục đọc)

- [Radford 等人：《从自然语言监督中学习可迁移的视觉模型（Learning Transferable Visual Models From Natural Language Supervision）》（arXiv:2103.00020）](https://arxiv.org/abs/2103.00020):CLIP 论文。
- [Zhai 等人：《语言图像预训练的 Sigmoid 损失（Sigmoid Loss for Language Image Pre-Training）》（arXiv:2303.15343）](https://arxiv.org/abs/2303.15343)- Đúng rồi.
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786):多语言 + NaFlex。
- [Jia 等人：ALIGN（arXiv:2102.05918）](https://arxiv.org/abs/2102.05918): Sử dụng mở rộng dữ liệu mạng của tiếng ồn.
- [Cherti 等人：《对比式语言图像学习的可复现缩放定律（Reproducible scaling laws for contrastive language-image learning）》（arXiv:2212.07143）](https://arxiv.org/abs/2212.07143): OpenCLIP 缩放定律──
