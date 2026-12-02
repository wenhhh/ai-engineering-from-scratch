# 视觉语言预训练(Vision-Language Pretraining)

> 编码器、投影层和解码器已经连接好──现在将它们一起训练──学习由两个目标驱动:图像文本对损失的图像 (图像文本对损失的图像) 信息NCE) 在联合嵌入空间中近匹配;语言建模损失要求解码器为每张图像生成描述──二者结合,让网络既能为描述找到正确图像,也能为图像写出描述──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（路线 B 基础）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong một loạt hình ảnh mô tả về việc thực hiện InfoNCE đối với tổn thất tương đối (Contrastive loss)
- Phân tích so sánh tổn thất với tự trở lại ngôn ngữ xây dựng mô hình tổn thất
- 合成 chứa 200 hình ảnh mô tả ngôn ngữ, không cần phải tải về tập dữ liệu thực sự.
- 运行 50 步演示训练循环,观察两项损失下降──

## 问题(Vấn đề)

视觉语言模型需要两种能力──一是排序(排序): được mô tả, tìm thấy đúng hình ảnh trong nhiều张图像──二是生成(Generation): được mô tả, viết mô tả── chỉ có một năng lực trong đó,就能得到半系统──CLIP 擅长排序,却无法生成描述──GPT-4V 能生成描述, nhưng sử dụng các phân tích độc lập để thực hiện排序──多目标预训能在一轮训练中获得两种能力──

InfoNCE  trách nhiệm sắp xếp. Đối với một loạt các mẫu, mô hình sẽ N 个 phù hợp với như một ví dụ chính thức, sẽ `N^2 - N`个不匹配对作为负例,然后在得到的`(N, N)`Lâm tính toán trên các mô hình tương tự: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính toán: Lâm tính tính tính toán: Lâm tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính tính

## 概念(The Concept)

```mermaid
flowchart TB
  Batch[N 对图像描述样本组成的批次] --> Enc[视觉编码器]
  Batch --> Tok[对描述分词]
  Enc --> Pool[CLS 池化 + 投影]
  Tok --> TxtEnc[文本编码器均值池化]
  Pool --> ImgEmb[图像嵌入 N x D]
  TxtEnc --> TxtEmb[文本嵌入 N x D]
  ImgEmb --> Sim[相似度矩阵 N x N]
  TxtEmb --> Sim
  Sim --> CL[双向 InfoNCE]
  Enc --> Dec[交叉注意力解码器]
  Tok --> Dec
  Dec --> LM[语言建模交叉熵]
  CL --> Total[对比损失 + LM 损失]
  LM --> Total
```

### 一段话理解 InfoNCE(InfoNCE trong một đoạn)

Để N 个图像嵌入按行堆叠,再将 N 个文本嵌入按行堆叠――两者都做 L2 归结――计算`N x N`矩阵 `S = I T^T / tau`, trong số đó `tau`là có thể học nhiệt độ. đối với các yếu tố góc là phù hợp, không đối với các yếu tố góc là tiêu cực.`argmax`沿对角线排列:第 `i`Điểm lớn nhất của hành trình nên nằm ở`i`列──对列对称地执行同样操作──总损失为两者的平均值──这是用八行代码实现的CLIP 损失──

### 温度的重要性 (Làm tính nhiệt độ)

温度(nhiệt độ)`tau`控制软max 的尖程度──温度过小(例如 `tau = 0.01`(c) khi, độ cao chỉ từ trường hợp khó khăn nhất, tiếng ồn tập rất lớn.`tau`Như một bài học toán học; đây cũng là một bài thuyết trình.

### 语言建模损失(Người mất mô hình ngôn ngữ)

解码器通过交叉注意力读取图像记忆词元,并在每个位置预测下一个文本词元――损失是后一个位置为目标的标准交叉──填充位置不计入损失──

### 组合损失(Tích hợp các tổn thất)

`total = contrastive + lm_weight * lm`, trong số đó `lm_weight`là mô hình (đường là 1.0);; hai thang của mất đều hướng đến các lớp lập trình và chiếu; giải trình chỉ nhận được thang của mất LM . Đây là một chương trình đa nhiệm được sử dụng bởi CoCa và BLIP, chỉ có trọng lượng khác nhau; SigLIP chỉ giữ đối với các phần mất, và sẽ thay thế softmax thành sigmoid thành đối với mất.

| 组件 | 损失面 | 影响对象 |
|-----------|--------------|---------|
| InfoNCE | 联合空间中的样本对排序 | 编码器 + 投影层 + 文本头 |
| LM | 以图像为条件的词元预测 | 编码器 + 投影层 + 解码器 |
| 组合 | 多任务 | 整个模型栈 |

### 为何演示 chỉ cần 50 bước (( Tại sao 50 bước là đủ cho một bản demo)

模拟语料 được tạo thành bởi 200 hình ảnh tự động và ID tự động mô tả  cấu thành cho mẫu tổng hợp. Bước lớn là 16, thực hiện 50 bước tự động giảm thang độ. Sau đó, hai lỗ sẽ giảm rõ ràng, ngay cả khi giá trị tuyệt đối vẫn cao hơn mức mà mô hình dữ liệu thực tế có thể đạt được.

```figure
ch-infonce-diagonal
```

## 动手实现(Construit It)

`code/main.py`实现:

- `MultimodalModel`Bộ:组合小型 ViT 编码器、MLP 投影器、小型文本侧编码器 (((对嵌入后 ID做做平均值池化),以及第61 课的交叉注意力解码器──
- `info_nce_loss(image_emb, text_emb, temperature)`: 2 chiều CLIP 风格对比损失──
- `lm_loss(logits, target_ids, padding_id)`:带掩码的下一词元交叉──
- `make_mock_corpus(seed, n_pairs)`: trả lại 200 đối với xác định của hình ảnh, mô tả ID) mẫu.
-  tập vòng vận hành 50 bước, số lượng là 16, sử dụng Adam 优化器和可学习的对数温度参数── mỗi 5 bước in 2损失──

运行:

```bash
python3 code/main.py
```

输出: đối với tổn thất từ khoảng`ln(16) = 2.77`降至2.4 左右;LM 损失从随机均基线 `ln(512) ≈ 6.24`降至约 4.7──两者降证明梯度连接正确──真实模型会训练数百万步,但动态规律相同──

## 实际应用( Sử dụng nó)

Các mô hình sau đây sử dụng cùng một chương trình mất mát:

- **CLIP（2021）。**Chỉ sử dụng hình ảnh văn bản đối với mất mát,并带有独立的结结编码器描述探针
- **CoCa（2022）。**Trong một mô hình, tập hợp hình ảnh văn bản đối với tổn thất mô tả hình ảnh LM  tổn thất, chính là mô hình xây dựng của bài học này.
- **BLIP（2022）和 BLIP-2。**Đối với lỗ + LM  lỗ + 图像文本匹配头,共组合三项损失.
- **SigLIP（2023）。**Sử dụng mô hình sigmoid đối với lỗ thay thế InfoNCE; chịu cùng một tác dụng đối với, nhưng các hàm hình thức khác nhau.
- **LLaVA 系列。**两阶段训练:第一阶段为对齐(结 LM 上的余弦目标),第二阶段解 LM 并加入 LM 损失──第60课对应第一阶段,本课对应第二阶段──

## 测试(Các thử nghiệm)

`code/test_main.py`覆盖:

- InfoNCE 损失对图像/文本行具有对称性──
- Khi mô hình tương tự được tạo thành bởi số chính xác lớn, thông tin mất mát trở lại 0.
- LM 损失正确屏蔽填充位置──
- 模型前向传播可无误地产生两项损失──
- 5 bước tập trung vòng giảm hợp chất mất tích

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Các bài tập)

1. Sử dụng SigLIP 风格的 sigmoid 样本对损失替换 InfoNCE, đối với tình hình thu nhập trên các mô hình ngôn ngữ

2. 添加难负例挖掘(Hard-negative mining) bước: mỗi lần, trong số các lần trên, chọn các mẫu không đối nghịch khó nhất đối nghịch với việc thêm vào.

3. Trong kết hợp嵌入上添加图像文本匹配二分类头(真/假:两者匹配吗?), như thứ ba mất mát, tái hiện BLIP của 三头配置.

4. Để thay thế các mô hình ngôn ngữ từ chuỗi Markov để mô tả ID chuỗi, chuỗi chuyển động của chuỗi này được điều kiện bởi hình ảnh.

5. 分別用 `lm_weight = 0`和 `lm_weight = 1`训练相同模型──比较对比损失;LM 损失不应使排序目标退化──

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 噪声对比估计（InfoNCE） | 在相似度矩阵上计算交叉熵 |
| 温度（Temperature） | 控制对比 softmax 尖锐程度的标量 |
| 难负例（Hard negative） | 让模型感到混淆的非对角线样本对，可用于采样 |
| 语言模型损失（LM loss） | 描述生成侧的标准下一词元交叉熵 |
| 联合嵌入空间（Joint embedding space） | 图像和文本向量投影后所在的共享空间 |

## 延伸阅读(Vì tiếp tục đọc)

- CLIP 论文:原始对比学习方案
- CoCa 论文: Trong một mô hình kết hợp đối với học tập và mô tả tạo.
- SigLIP 论文:sigmoid 样本对损失变体及其扩展性更好的原因.
