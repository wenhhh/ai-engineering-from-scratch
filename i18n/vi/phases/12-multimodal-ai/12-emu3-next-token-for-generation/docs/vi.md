# Emu3:用于图像与视频生成的下一词元预测(Emu3: Dự đoán tiếp theo cho việc tạo hình ảnh và video)

> BAAI's Emu3(Wang 等人,2024 年 9 月) là kết quả năm 2024 của cuộc tranh luận tự trở lại và phát triển. Một Llama 式 đơn giản là giải mã biến đổi, trên bảng chữ cái thống nhất + VQ 图像词元 + 三维 VQ 视频词表, chỉ sử dụng các từ sau tiên đoán.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，3D视频分词器数学 + 自回归采样器框架）
**Prerequisites:** 阶段 12 · 11（Chameleon）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释为什么Emu3的单损失下一词元目标有效, mặc dù từ lâu người ta cho rằng chất lượng hình ảnh phải phụ thuộc vào sự phổ biến.
- 描述三维视频分词器:时空 VQ码本是什么样子,为什么图像块跨越时间──
- Từ đào tạo tính toán lượng, tính toán chi phí, chất lượng so với Emu3 với Stable Diffusion XL.
- Nói ra cùng một Emu3 模型的三个角色:Emu3-Gen(图像生成)、Emu3-Chat(感知)、Emu3-Stage2(视频生成)。

## 问题(Vấn đề)

Cho đến năm 2024, quan điểm truyền thống vẫn cho rằng hình ảnh tạo nên cần phải được phổ biến.

Emu3 正面挑战论文──其主张是: Better视觉分词器 + 足够规模 + 下一词元损失 = 超越扩散的图像生成,而且同一模型还能感知──

发表时,这一判断有争议――两年后,开放源码统一生成家族 (Emu3、Show-o、Janus-Pro、Transfusion) đã trở thành một phương pháp nghiên cứu được chấp nhận; sản xuất tiền tuyến mô hình dường như cũng áp dụng một số biến thể――

## 概念(The Concept)

### Emu3 分词器(The Emu3 tokenizer)

关键是视觉分词器──Emu3 训练定制 IBQ 类分词器(逆瓶量化器, Inverse Bottleneck Quantizer, thuộc SBER-MoVQGAN 家族), mỗi từ元将分辨率缩减 8x8──512×512 图像变成64x64 = 4096 词元,码本大小为 32768──

Đây là một hình ảnh 512x512  K=8192 时的1024 词元在两个维度上都更大: 词元数达到4倍,码本规模也达到4倍.

视频方面,三维 VQ 分词器将一个时空图像块(4  x 8 x 8 像素)编码为一个整数──4s、8 FPS 片段有 32 ;256x256、空间缩减 8 倍、时间缩减 4 倍时,词元数为 (256/8) * (256/8) * (32/4) = 32 * 32 * 8 = 8,192──

分词器质量决定上限──Emu3's contribution part lies in 我们训练了非常好的分词器──

### 单损失训练(tren luyện thua lỗ đơn)

Emu3 sử dụng một mục tiêu: trong lang văn từ元、二维图像词元、三维视频词元的共享词表中预测下一词元── luyện tập nhân mô hình trọng lượng cụ thể để cân bằng đóng góp, nhưng hàm mất mát giống nhau──

训练混合:
- 图像生成:`<text caption> <image> image_tokens </image>`
- 图像感知:`<image> image_tokens </image> <question> text_tokens`
- 视频生成:`<text caption> <video> video_tokens </video>`
- 视频感知: giống như...
- 纯文本:标准下一词元预测(NTP)。

模型 từ dữ liệu phân bố học How time to output image word元、 How time to output text word元── trong `<image>`标签后预测图像词元, đã tạo ra khả năng tạo ra.

### 无分类器引导与温度 (không có trình phân loại hướng dẫn và nhiệt độ)

推理时使用无分类器引导(CFG), tự归归图像生成会好很多──Emu3 采用它:生成两次,一次使用完整描述,一次使用空描述,再通过引导权重混合未归归化分数(Logits,典型 3.0-7.0)──这是扩散使用的相同 CFG技巧,被借用到自归场景──

温度( nhiệt độ) rất quan trọng: quá cao để tạo ra bóng giả, quá thấp để dẫn đến mô hình sập.

### 三个角色,一个模型(Ba vai, một mô hình)

Emu3 cung cấp ba chức năng khác nhau API, nhưng tầng dưới cùng là một bộ quyền trọng:

- Emu3-Gen: hình ảnh tạo,输入文本,输出图像词元──
- Emu3-Chat:VQA 和描述,输入图像词元,输出文本──
- Emu3-Phase2: Video tạo và video VQA,输入文本或视频,输出文本或视频.

Không có nhiệm vụ nào cụ thể, chỉ cần chỉ ra một số điểm khác nhau.

### 基准(Thông điểm)

根据 Emu3 论文(2024 年 9 月):

- 图像生成:MJHQ-30K FID  vượt quá SDXL(5.4 đối với 5.6),GenEval 总体(0.54 đối với 0.55,统计上持平),Deep-Eval 综合指标相当──
- 图像感知: ở VQAv2(75.1 đối với 81.8) và MMMU(31.6 đối với 35.1) trên落后于 LLaVA-1.6, nhưng ở SEED-Bench、OCRBench 和 ChartQA 上胜出──
- Video tạo: 4 秒片段 trong FVD 上可与 Sora 时期 公开测试的模型竞争──

Những con số này không phải là những điểm dẫn đầu, chúng có những lợi ích trên các dự án khác nhau; nhưng 下一词元预测 là tất cả những chủ đề cần thiết, có những lý do đáng biện hộ trên các mô hình khác nhau.

### 计算成本 (kết phí tính toán)

Emu3 là một mô hình 8B 参数. 论文未公布 GPU 小时总数; như là quy mô tham khảo, Llama-2-7B 预训练使用了约184k A100 GPU 小时,约合21 GPU 年.

推理时,Emu3 每图慢于SDXL:4096 个图像词元、30 tok/s, tạo ra một张 512x512 图像约需要2分钟,而SDXL为2-5秒──推测解码(Speculative decoding) và KV 缓存优化能缩小、却无法消除差距──自归图像生成计算密集,这是持续存在的权衡──

### 重要性 (Tại sao nó quan trọng)

Đó là một cách thức để tạo ra hình ảnh, và nếu dự đoán có thể mở rộng đến hình ảnh tương tự như hình ảnh, thì một phương pháp thống nhất là một dạng mất mát, một mạng lưới xương, một mô hình tùy ý, là khả thi.

Show-o、Janus-Pro 和 InternVL-U 都在延续或挑战这一论点──直到2025年,中国实验室(BAAI、DeepSeek) 发表在这个方向上比美国实验室更积极──

```figure
l5-emu3-next-token
```

## 实际应用( Sử dụng nó)

`code/main.py` xây dựng hai bộ phận đồ chơi:

- 二维与三维 VQ 分词器 số lượng máy tính toán:给定 (định giải, vá, clip_length, FPS),计算图像与视频词元数──
- 带无分类器引导、按温度采样自归图像词元采样器──

CFG thực hiện theo các chương trình Emu3, bằng cách hướng dẫn quyền trọng lượng hỗn hợp có điều kiện và không điều kiện không được phân tích.

## 交付成果(Ship It)

本课交付 `outputs/skill-token-gen-cost-analyzer.md`△ được định tạo sản phẩm quy mô, hình ảnh hoặc video, mục tiêu phân giải, chất lượng, ngân sách chậm), nó tính toán số lượng từ, tính toán chi phí, và chọn Emu3 gia đình hoặc phổ biến.

## 练习(Các bài tập)

1. Emu3 trong 8x8  giảm xuống, mỗi张 512x512 图像生成 4096 词元──计算 1024x1024 和 2048x2048 的对应值──推理延迟会如何变化?

2. 阅读 Emu3 第 3.3 节的视频分词器内容──描述三维 VQ 图像块形,以及为什么它跨越4  x 8x8 像素,而不是单──

3. 无分类器引导权重 5.0 và 3.0 Có gì khác biệt về hình ảnh? theo dõi `code/main.py`Trung học Phương pháp toán học

4. 计算 Emu3(8B) trên giả thuyết 300B 词元 trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung trên tập trung

5. Emu3 trên FID vượt quá SDXL, nhưng VQAv2 không giống như VLM chuyên dụng.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 下一词元预测（Next-token prediction） | “NTP” | 标准自回归损失：给定 token[0..i] 预测 token[i+1]；分词后适用于每种模态 |
| IBQ 分词器（IBQ tokenizer） | “逆瓶颈量化器” | 一类码本更大（32768+）、重建优于 Chameleon 的 VQ-VAE |
| 三维 VQ（3D VQ） | “时空量化器” | 按时间、行、列索引的码本；一个词元覆盖 4 帧 x 8x8 像素 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 用 gamma 权重混合有条件与无条件的未归一化分数，提升推理图像质量 |
| 统一词表（Unified vocabulary） | “共享词元” | 文本 + 图像 + 视频都来自同一整数空间，模型预测接下来任意模态的词元 |
| MJHQ-30K | “图像生成基准” | 包含 30k 提示词的 Midjourney 质量基准，Emu3 在此报告 FID |

## 延伸阅读(Vì tiếp tục đọc)

- [Wang 等人：《Emu3：下一词元预测就是全部所需（Next-Token Prediction is All You Need）》（arXiv:2409.18869）](https://arxiv.org/abs/2409.18869)
- [Sun 等人：《Emu：多模态生成式预训练（Generative Pretraining in Multimodality）》（arXiv:2307.05222）](https://arxiv.org/abs/2307.05222)
- [Liu 等人：LWM（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Yu 等人：MAGVIT-v2（arXiv:2310.05737）](https://arxiv.org/abs/2310.05737)
- [Tian 等人：VAR（arXiv:2404.02905）](https://arxiv.org/abs/2404.02905)
