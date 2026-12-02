# Trâm truyền: một biến đổi trong một biến đổi trong một biến thể)

> Chameleon và Emu3 全面押注离散词元──它们有效,但量化瓶可见:图像质量在低于连续空间扩散模型的水平进入平台期──Transfusion(Meta,Zhou 等人,2024 年 8 月) đưa ra lựa chọn ngược: giữ图像连续, hoàn toàn loại bỏ VQ-VAE, sử dụng hai loại lỗ hổng đào tạo một biến đổi器──文本词元采用下一词元预测,图像采用流匹配(Flow matching) /扩散损失── hai mục tiêu tối ưu hóa cùng bộ trọng lượng──Stable Diffusion 3 tầng cấu trúc MMDiT là gần gũi của nó──本阅读 论点 转移, xây dựng đồ chơi mất mát huấn luyện viên,并追踪让同一器执行变量任务的两种隐藏码──

**Type:** Build
**Languages:** Python, TypeScript（标准库，MNIST 规模玩具问题上的双损失训练器）
**Prerequisites:** 阶段 12 · 11（Chameleon）、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

-  Liên kết trên một mạng xương có hai loại biến đổi mất: NTP của văn bản từ và sự chênh lệch về tỷ lệ phân tán của khối hình ảnh (MSE)
- 解释 tại sao hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh giữa các khối hình ảnh và các khối hình ảnh giữa các các các các các các nhóm hình ảnh giữa các nhóm hình ảnh giữa các nhóm hình ảnh và các nhóm hình ảnh.
- Từ tính toán, chất lượng, phức tạp mã so sánh Transfusion hình ảnh liên tục với mất tích phát triển, cũng như Chameleon hình ảnh phân tán với NTP.
- Nói ra đóng góp của MMDiT: mỗi khối sử dụng mô hình đặc biệt trọng lượng, tập trung vào các dòng dư thừa.

## 问题(Vấn đề)

离散与连续图像词元的争论比 LLM 更早──连续表示(原始像素、VAE 潜在表示)保留细节;离散词元(VQ索引) phù hợp với变换器原生词表, nhưng trong định lượng hóa bị mất细节。

Chameleon / Emu3 选择离散: một loại mất mát, một loại cấu trúc, nhưng hình ảnh bảo mật chịu分词器质量限制──

扩散模型选择连续:图像质量出色, nhưng với LLM là mô hình độc lập, cần phức tạp âm thanh điều chỉnh工程, cũng không thể thành công 整合文本生成──

Phân truyền 问:能否兼得? giữ hình ảnh连续, vẫn chỉ tập một mô hình, sẽ hai loại mất mát kết hợp đến cùng một bước.

## 概念(The Concept)

### 双损失架构 (Tổng kiến trúc hai lỗ)

单单单解码器变换器处理的序列包含:

- 文本词元:离散, từ BPE 词表。
- 图像块:连续的16x16 像素块,通过线性嵌入投影到隐藏维度,与ViT 编码器输入相同──
- `<image>`和 `</image>`标签,标记连续图像块所在位置──

前向传播执行一次,损失按词元选择两个输出头之一:

- 文本词元:在词表未归归一化分数(Logits)头上计算标准交叉──
- 图像块: trong liên tục hình ảnh khối tính toán mất tích gia tăng, dự đoán mỗi khối được thêm vào tiếng ồn.

梯度流过共享变换器主体,两种损失同时改进共享权重──

### 注意力掩码:因果文本与双向图像(Mặt ngắm: văn bản nguyên nhân + hình ảnh hai chiều)

文本词元必须保持因果性,不能关注未来文本,否则老师强制 (老师强制) sẽ失效;;图像块则代表一个快照,应在同一图像区域内相互双向关注;;

掩码如下:

```
M[i, j] = 1 if:
  (i is text and j is text and j <= i)   # causal for text
  OR (i is image and j is image and same_image_block(i, j))   # bidirectional within image
  OR (i is text and j is image and j < i)   # text attends to images that closed before it
  OR (i is image and j is text and j < i_image_start)   # image attends to preceding text
```

训练与推理时实现为块三角掩码 (trình nạ hình ba khối)

### 变换器内部的扩散损失(Khối mất phân tán bên trong biến thể)

扩散损失是标准做法:给图像块加噪音,要求模型预测噪音(或等价地预测干净图像块) ――Tổ biến của sự pha trộn sử dụng流匹配,预测 từ带噪到干净的速度场 (tạm dịch: 带噪到干净的速度场) ―Tạm dịch:

训练时:
1. Đối với mỗi khối hình ảnh$x_0$, theo thời gian .$t$
2. 采样噪音 $\epsilon$,计算 $x_t = (1-t) \cdot x_0 + t \cdot \epsilon$, tức là dòng phù hợp của giá trị nhập đường.
3. 变换器预测 $v_\theta(x_t, t)$-$\text{loss} = \mathop{\mathrm{MSE}}(v_\theta(x_t, t), \epsilon - x_0)$
4. Với văn bản của cùng chuỗi NTP  mất mát cùng ngược lại truyền tải.

推理时生成方式为:
- 文本词元: tiêu chuẩn tự归采样──
- 图像块: trước面的文本词元为条件,执行扩散采样循环,典型为10-30步──

### MMDiT:Stable Diffusion 3 的变体(MMDiT: Stable Diffusion 3's variant)

Stable Diffusion 3 (Esser 等人,2024 年 3 月) với Transfusion 前后相近地推出多模态扩散变换器 (Multimodal Diffusion Transformer, MMDiT) ⋅两种架构是近亲──

MMDiT 主要区别:

- Mỗi khối mô hình có trọng lượng cụ thể. Mỗi khối chuyển đổi được đặt riêng cho các từ văn bản và các khối hình ảnh.
- 整流流(Tập dòng) 训练──一种具体流匹配变体,采样方法明确,数学比DDPM 简单──
- Scale:MMDiT là mạng lưới xương của SD3, có 2B và 8B 参数 phiên bản; Transfusion 论文 mở rộng đến 7B:

两者都倾向于同一核心思想: một biến đổi器在文本上运行NTP,在连续图像表示上运行扩散──

### Tại sao nó lại tốt hơn Chameleon 风格

连续扩散与离散 NTP 在图像生成上的质量差可测量──Transfusion 论文报告:

- 7B 参数时,FID so với kích thước của Chameleon 式模型好 3-5 点──
- 无需训练分词器,图像编码器更简单:线性投影到隐藏维度,与ViT 输入层相同──
- 推理可并行去噪图片块,而自归图像词元不行──

缺点是输血为双损失模型,训练动态更难控制;; mất trọng lượng cần điều chỉnh; NTP không phù hợp với điều chỉnh của sự lan rộng, có thể dẫn đến một đầu đầu đầu đầu đầu đầu đầu.

### 后续发展(Điều nằm xuống dòng)

Janus-Pro (第 12.15 课) thông qua giải thích hiểu biết và tạo ra bộ viết để cải thiện ý tưởng của Transfusion: một sử dụng SigLIP, một khác sử dụng VQ, chia sẻ biến đổi chủ thể.

Mô hình sản xuất nguồn đóng của hình ảnh có thể được sử dụng theo một số kế hoạch sau của gia đình này, nhưng cấu trúc của nó không được công bố, vì vậy bất kỳ lời nói nào như vậy chỉ là phỏng đoán.

```figure
cfg-guidance-scale
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong các vấn đề của MNIST, xây dựng đồ chơi Phong trào:

- 文本描述是描述数字 0-9 的短整数序列──
- 图像是4x4 字节网格──
- Một đối tác chia sẻ quyền tải trực tuyến chiếu tải như biến đổi máy thay thế; văn bản sử dụng NTP 损失,带噪图像块 sử dụng MSE 损失──
-  tập trung vòng tròn tính toán hai loại lỗ, chú ý ẩn chứa rõ ràng cho ra đi.
- Một trình bày ẩn chứa sẽ được tạo thành văn bản, hình ảnh, văn bản, dòng chữ, in khối trí góc.

变换器 là đồ chơi, thực sự giao hàng là hai cách kết nối mất mát, chú ý ẩn chứa cấu trúc và vòng tròn suy luận.

## 交付成果(Ship It)

本课交付 `outputs/skill-two-loss-trainer-designer.md`◊ Đặt một nhiệm vụ đào tạo nhiều hình thức mới (文本 + 图像、文本 + 音频、文本 + 视频), nó thiết kế hai mất mát: mất trọng lượng, ẩn hình, chia sẻ với mô hình một khối cụ thể, và đánh dấu để thực hiện风险。

## 练习(Các bài tập)

1. Trong số dữ liệu đào tạo mô hình truyền 70% là từ văn bản, 30% là khối hình ảnh.

2. 为序列 `[T, T, <image>, P, P, P, P, </image>, T]`实现块三角掩码, sẽ mỗi mục tiêu là 0 hoặc 1

3. MMDiT 具有模态特定QKV 权重──相对于输血 完全共享的变换器,这增加多少参数?

4. 生成时,给定文本提示词,模型先运行 NTP 生成 50 词元,遇到 `<image>`Sau đó, đối với 256 khối hình ảnh vận hành 20 bước đi tiếng ồn.

5. 阅读 SD3 论文第 3 节──描述整流流,以及为什么它比DDPM 用更少推理步骤收──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 双损失训练（Two-loss training） | “NTP + 扩散” | 同一变换器在同一梯度步骤中优化文本词元交叉熵和连续图像块 MSE |
| 流匹配（Flow matching） | “整流流” | 预测从噪声到干净数据速度场的扩散变体，数学比 DDPM 简单 |
| MMDiT | “多模态 DiT” | Stable Diffusion 3 架构：联合注意力、模态特定 MLP 与归一化 |
| 块三角掩码（Block-triangular mask） | “因果文本 + 双向图像” | 文本之间保持因果性、图像区域内部双向的注意力掩码 |
| 连续图像表示（Continuous image representation） | “无 VQ” | 图像块表示为实值向量，而非整数码本索引 |
| 速度预测（Velocity prediction） | “v 参数化” | 网络输出噪声与数据之间的速度场，而非噪声本身 |

## 延伸阅读(Vì tiếp tục đọc)

- [Zhou 等人：Transfusion（arXiv:2408.11039）](https://arxiv.org/abs/2408.11039)
- [Esser 等人：Stable Diffusion 3 / MMDiT（arXiv:2403.03206）](https://arxiv.org/abs/2403.03206)
- [Peebles 与 Xie：DiT（arXiv:2212.09748）](https://arxiv.org/abs/2212.09748)
- [Zhao 等人：MonoFormer（arXiv:2409.16280）](https://arxiv.org/abs/2409.16280)
- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
