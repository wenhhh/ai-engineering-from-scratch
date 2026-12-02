# 任意分辨率视觉:分块打包与 NaFlex(Any-Resolution Vision: Patch-n'-Pack và NaFlex)

> Hình thực không phải hình vuông 224x224. Đoạn được 1:3, hình ảnh được 16:9, chụp có thể 4096x4096, đoạn cắt trên điện thoại là 9:19.5. Trước năm 2024, VLM đã trả lời là thu nhỏ mọi thứ thành hình vuông cố định, điều này đã mất đi OCR, hiểu văn bản và phân tích hình ảnh độ phân giải cao cần thiết tín hiệu. Google,2023) cho thấy, có thể thông qua khối đối với góc ẩn chứa.

**Type:** Build
**Languages:** Python, TypeScript（标准库，图像块打包器 + 块对角掩码）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 12 · 05（LLaVA）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Đặt một loạt các khối hình ảnh có độ phân giải biến đổi vào một chuỗi, và xây dựng khối để ẩn sự chú ý đối với góc.
- 根据任务,在 AnyRes 分块(LLaVA-NeXT)、NaFlex(SigLIP 2) và M-RoPE(Qwen2-VL) giữa lựa chọn。
- Không thu nhỏ hình ảnh, tính OCR, biểu đồ và hình ảnh ảnh.
- Nói ra hình chữ tròn tròn có ba kiểu thất bại: chữ tròn, nội dung cắt, từ tiền lãng phí trên lấp đầy.

## 问题(Vấn đề)

变换器要求序列──批次是相同长度序列的堆积──如果图像为 224x224,每次都会得到 196图像块词元,无需填充,问题就解决──在 224上训练,在 224上推理,再也不需要考虑分辨率──

现实不配合──文档是版(8.5x11英寸,约 2:3);图表截图是横版(16:9);收据又高又窄(1:3);医学影像为2048x2048或更大;移动设备截图是1170x2532(0.46:1)。

3 lựa chọn trước năm 2024 và lý do tại sao họ thất bại:

1. 缩放为固定正方形(224x224或336x336)。挤压会扭曲文字和人脸,下采样会破坏图表标签与OCR 内容──直到LLaVA-1.5, đây vẫn là quy tắc.
2. 剪裁到固定宽高比── phần lớn hình ảnh bị bỏ rơi, và chọn cắt vị trí chính là một vấn đề về hình ảnh──
3. 按最长边填充──修复失真,但版图片有50%+的词汇浪费在填充,而且所有填充词汇都产生二次注意开销──

20242025 năm câu trả lời là: để biến đổi máy tính theo hình ảnh phân giải nguyên thủy nhận hình ảnh khối, nghiên cứu lại làm thế nào để tạo ra các lô khác nhau gói trong một chuỗi, tránh lãng phí tính toán.

## 概念(The Concept)

### NaViT 与分块打包(NaViT và patch-n'-pack)

NaViT ((Dehghani 等人,2023) chứng minh rằng kế hoạch này có hiệu quả trên quy mô lớn.

1. Đối với mỗi hình ảnh trong các tập, để chọn hình ảnh khối lớn (ví dụ 14) tính toán hình ảnh gốc khối lưới.
2. Phân bố từng hình ảnh trong từng chuỗi chuyển đổi của riêng mình.
3. Để tất cả các hình ảnh của các hình ảnh khối được kết hợp với một chuỗi dài của toàn bộ lô.
4. 构建块对角注意掩码,使图像A的图像块只能关注图像A内部──
5. 携带每个图像块的位置信息(二维 RoPE 或分数位置嵌入)。

包含 336x336(576 词元)、224x224(256 词元) và 448x336(768 词元) 三张图像的批次,变成一个 1600 词元序列,配有 1600x1600块对角掩码──无需填充,没有浪费的计算,变换器可以处理任意宽高比──

NaViT cũng đưa ra các bài tập về tỷ lệ bỏ các khối hình ảnh: trong toàn bộ loạt, tự bỏ 50% các khối hình ảnh, đồng thời thực hiện chỉnh sửa và tăng tốc đào tạo.

### AnyRes(LLaVA-Next)

AnyRes của LLaVA-NeXT là một thay thế thực tế.

1. Từ định nghĩa trước tập hợp chọn phù hợp nhất với hình ảnh rộng cao比 của trang web bố cục, ví dụ (1x1) ↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓
2. Để hình ảnh hoàn chỉnh được cắt vào mạng, mỗi khối sẽ được cắt một bức tranh 336x336
3. 另外生成缩略图:将整张图像缩放为336x336,作为全局上下文词元──
4. 用结的 336 编码器编码每块,拼接各块词元与缩略图词元──

对于采用2x2 网格加缩略图的672x672 图像:4 * 576 + 576 = 2880 个视觉词元──开销大但有效,LLM 同时看局部细节与全局上下文──

编码器结且只支持单一分辨率时,AnyRes là phương pháp lựa chọn đầu tiên. 图像大图会导致词数暴:1344x1344 图像采用4x4 网格时,产生9216 + 576 ≈ 9800 词元,在任何文本到来之前就超过8k LLM 上下文。

### M-RoPE(Qwen2-VL)

Qwen2-VL  giới thiệu nhiều mô hình quay vị trí 嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模态旋转位置嵌入式多模式多模态旋转位置嵌入式多模态旋转式多模式多模式多模式旋转位置嵌入式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式多模式

M-RoPE 无需重新训练就提供原生动态分辨率──推理时输入任意 HxW 图像,图像块嵌入器生成 H/14 x W/14 个词元,每个词元获得 (t=0, r=row, c=col) 位置,RoPE sử dụng đúng tần số quay chú ý,即可完成──Qwen2.5-VL 和 Qwen3-VL 延续这一方法──V2PE của InternVL3 采用相同思路,为不同模拟使用可变编码──

Không giống như AnyRes, M-RoPE được tạo ra dưới độ phân giải của sinh vật nguyên thủy.$O(H \times W / P^2)$个词元, không có phân khối bán hàng. Không giống với NaViT, nó vẫn yêu cầu mỗi lần chuyển tiếp truyền tải chỉ xử lý một bức ảnh.

### NaFlex(SigLIP 2)

NaFlex là mô hình hoạt động tự nhiên của điểm kiểm tra SigLIP 2. Một mô hình duy nhất trong quá trình suy luận hỗ trợ nhiều thứ tự dài hơn.

语义任务 (语义任务) 分类、检索) sử dụng 256 词元, OCR hoặc biểu đồ hiểu sử dụng 1024 词元──无需重新训练──

### 打包掩码 (Mặt nạ đóng gói)

块对角掩码 là nơi hầu hết các thực hiện dễ dàng xuất hiện sai.`N_total`、 bao gồm hình ảnh `i=0..B-1`、đối với nhau`n_i`                                                                                                                                                                                                                                                              `(N_total, N_total)``M`Trong hai chỉ số đặt vào cùng một hình ảnh khối区间时取 1,否则取 0―― có thể xây dựng danh sách tích lũy độ dài:

```
offsets = [0, n_0, n_0+n_1, ..., N_total]
M[i, j] = 1 iff there exists b where offsets[b] <= i < offsets[b+1] and offsets[b] <= j < offsets[b+1]
```

PyTorch 中用 `torch.block_diag`Hoặc có thể thực hiện một đường dài của FlashAttention`cu_seqlens`) hoàn toàn nhảy qua ẩn码, trực tiếp sử dụng tích lũy độ dài 张量在序列内部计算注意力; điển hình lần lên so với 密掩码快约10倍.

### 词元预算(Token ngân sách)

按任务选择策略:

- OCR / 文档:1024-4096 词元──使用 1024 词元的 SigLIP 2 NaFlex,或 AnyRes 3x3 + 缩略图──
- 图表和 UI: 在原生 384-448 分辨率下使用 729-1024 词元──采用带最大像素上限的Qwen2.5-VL 动态分辨率──
- Naturfoto:256-576 词元足够, 下游 LLM 已能看到足够信息── 在内容密度高的地方付出词元成本──
- 视频:空间池化后每 64-128 词元,2-8 FPS──第 12.17 课讨论此项──

Quy tắc sản xuất năm 2026: theo nhiệm vụ chọn xác định giới hạn hình ảnh tối đa, trong không vượt quá giới hạn trên thời gian theo bản gốc rộng cao hơn mã,打包批次,并跳过填充;;`min_pixels`和 `max_pixels`Chính là phương tiện điều chỉnh này.

```figure
mm-patch-n-pack
```

## 实际应用( Sử dụng nó)

`code/main.py`Đối với các hình ảnh có số lượng toàn bộ được đặt tại các hình ảnh khác nhau,

- 接收图像尺寸 (H, W) 列表──
- 计算图像块大小为 14 时每张图像的序列长度──
- Để đóng gói cho tổng chiều dài `sum(n_i)`của một chuỗi đơn lẻ.
- 构建块对角注意力掩码 (密形式)
- So sánh gói với hình chữ nhật thu nhỏ, bất kỳ chi phí phân khối nào.
- Để hỗn hợp các tập hợp (): thu nhập, biểu đồ, cắt tỉa, ảnh)

Số liệu được sử dụng giải thích tại sao mỗi năm 2026 VLM đều sử dụng các khối gói.

## 交付成果(Ship It)

本课交付 `outputs/skill-resolution-budget-planner.md` Đưa ra hỗn hợp rộng cao hơn tải trọng công việc (OCR, biểu đồ, ảnh, video) và tổng từ khóa ngân sách, nó chọn chiến lược thích hợp (NaFlex, AnyRes, M-RoPE hoặc hình chữ nhật cố định), và sản xuất theo yêu cầu配置.

## 练习(Các bài tập)

1. 收据尺寸为600x1500(1:2.5)。 hình ảnh khối lớn là 14 时, phân giải nguyên sinh tạo ra bao nhiêu từ? hình chữ nhật thu nhỏ thành 336 后是多少? thực tế có những loại mất mát nào nhiều hơn OCR 准确率?

2. Đối với bốn bức ảnh xây dựng khối đối với góc ẩn, chiều dài chuỗi của nó là 256,576、729、1024。 xác định tập hợp tập trung là 2585x2585, và không có nguyên tố chính xác là`256^2 + 576^2 + 729^2 + 1024^2`个──

3. Đối với 1792x896 图像、图像块 14,比较:(a) hình chữ nhật được thu nhỏ thành 336 tái mã hóa;(b) Bất kỳ hình ảnh 2x1 + 缩略图 nào;(c) bản gốc M-RoPE──哪种词元最小?哪种保留细节最多?

4. 实现按比例丢弃图像块:给定打包序列,均随机丢弃 50% 词元,并相应更新块对角掩码──测掩码稀疏度变化──

5. 阅读 Qwen2-VL 论文(arXiv:2409.12191) 第 3.2 节──用两句话描述 `min_pixels`和 `max_pixels`控制什么,以及为什么上下界都重要――

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 分块打包（Patch-n'-pack） | “NaViT 式打包” | 将不同图像的变长图像块序列拼接到一个批次维度 |
| 块对角掩码（Block-diagonal mask） | “打包掩码” | 将每张图像的图像块限制为只关注自身，而不关注打包序列中的相邻图像 |
| AnyRes | “LLaVA-NeXT 分块” | 将高分辨率图像切成固定大小的网格块，加上全局缩略图；用固定编码器编码每块 |
| NaFlex | “SigLIP 2 原生灵活模式” | 单个 SigLIP 2 检查点，无需重新训练就能在推理时服务 256/729/1024 词元预算 |
| M-RoPE | “多模态 RoPE” | 三维旋转位置编码（时间、行、列），无需位置表即可处理任意 H、W、T |
| cu_seqlens | “FlashAttention 打包” | FlashAttention 变长路径用于替代稠密块对角掩码的累积长度张量 |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 的逐请求调节参数，约束极小或极大输入的词元数量 |
| 视觉词元预算（Visual token budget） | “每张图像有多少词元” | 每图输出图像块词元的粗略数量，决定 LLM 提示词预算和注意力成本 |

## 延伸阅读(Vì tiếp tục đọc)

- [Dehghani 等人：《分块打包（Patch n' Pack）：NaViT》（arXiv:2307.06304）](https://arxiv.org/abs/2307.06304)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Laurençon 等人：《构建视觉语言模型时，什么最重要？（What matters when building vision-language models?）》（Idefics2，arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Qwen2.5-VL Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
