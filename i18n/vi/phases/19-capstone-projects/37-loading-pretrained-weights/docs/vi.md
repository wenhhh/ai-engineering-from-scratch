# 加载预训练权重(Loading Pretrained Weights)

> Từ 0 tập 1.24 tỷ mô hình tham số cần cân nhắc ngân sách, tải đã được phát hành kiểm tra điểm là hoạt động hàng ngày.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 36 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng `safetensors`Python 库读取 safetensors 文件,检查张量名称和形状──
- 将每个预训参数名称映射到第35 课 GPT 模型中的参数──
- 处理 đã được phát hành GPT-2 权重与本路线模型的两套不同命名约定:`wte/wpe/h.N.attn.c_attn/c_proj`和 `mlp.c_fc/c_proj`, đối với bản địa`tok_embed/pos_embed/blocks.N.attn.qkv/out_proj`和 `mlp.fc1/fc2`
- Trong bất kỳ quyền lực nào, trước khi xảy ra, kiểm tra và từ chối hình dạng không phù hợp, đưa ra một sai lầm rõ ràng.
- Sử dụng quyền tải lại tạo ra viết ngắn, xác nhận từ từ từ phân bố tải sau, chứ không phải phân bố bắt đầu tự nhiên.

## 问题(Vấn đề)

Các quyền được phát hành không phải là để xây dựng của bạn, chúng mang tên của thực hiện gốc.`(2304, 768)`của `transformer.h.0.attn.c_attn.weight`Và mô hình của anh cần hình dạng.`(2304, 768)`của `blocks.0.attn.qkv.weight`(một mô hình sử dụng các thiết kế khác nhau), hoặc mô hình sử dụng theo hình thức chuyển đổi của một mô hình lưu trữ`nn.Linear`◊ cùng một số liệu có ba loại thông tin nhận dạng khác nhau:名称、形状、字节布局, tải người phải phối hợp三者──

盲抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄抄`LoadReport`汇总命中、缺失和形状不匹配,让发生的事情可读──

## 概念(The Concept)

```mermaid
flowchart LR
  SF[safetensors 文件<br/>gpt2-stub.safetensors] --> R[读取器<br/>safe_open]
  R --> N[参数名称迭代器]
  N --> M[名称映射器<br/>预训练 -> 本地]
  M --> S[形状检查]
  S -- 匹配 --> A[赋值张量<br/>在 torch.no_grad 下]
  S -- 不匹配 --> E[记录不匹配<br/>不赋值]
  A --> RP[LoadReport]
  E --> RP
  RP --> G[generate<br/>健全性检查样本]
```

名称映射器只是字符串到字符串的函数──形状检查只需要一个 if──赋值在 `torch.no_grad()`Trong quá trình, tự động phân đoạn (Autograd) sẽ không theo dõi tải về.

### GPT-2 命名约定(Đối ước đặt tên GPT-2)

已发布 GPT-2 权重使用如下名称:

| 预训练名称 | 形状 | 含义 |
|-----------------|-------|---------|
| `wte.weight` | (50257, 768) | 词元嵌入（Token embedding） |
| `wpe.weight` | (1024, 768) | 位置嵌入（Position embedding） |
| `h.N.ln_1.weight` | (768,) | 块 N 的 LayerNorm 1 缩放 |
| `h.N.ln_1.bias` | (768,) | 块 N 的 LayerNorm 1 平移 |
| `h.N.attn.c_attn.weight` | (768, 2304) | 融合 QKV 线性权重 |
| `h.N.attn.c_attn.bias` | (2304,) | 融合 QKV 线性偏置 |
| `h.N.attn.c_proj.weight` | (768, 768) | 注意力输出投影（Attention output projection） |
| `h.N.attn.c_proj.bias` | (768,) | 注意力输出投影偏置 |
| `h.N.ln_2.weight` | (768,) | LayerNorm 2 缩放 |
| `h.N.ln_2.bias` | (768,) | LayerNorm 2 平移 |
| `h.N.mlp.c_fc.weight` | (768, 3072) | MLP fc1 权重 |
| `h.N.mlp.c_fc.bias` | (3072,) | MLP fc1 偏置 |
| `h.N.mlp.c_proj.weight` | (3072, 768) | MLP fc2 权重 |
| `h.N.mlp.c_proj.bias` | (768,) | MLP fc2 偏置 |
| `ln_f.weight` | (768,) | 最终 LayerNorm 缩放 |
| `ln_f.bias` | (768,) | 最终 LayerNorm 平移 |

Có hai điểm cần xem xét trước:`c_attn``c_proj``c_fc`线性层的矩阵存储方式相对于 `nn.Linear.weight`预期形式是转置的,载体在赋值时转置.`wte`Đáng lẽ, tôi đã làm việc này.`wte`落位后, qua tên khác đặt mô hình đầu.

### 本地命名约定 (Đội nghị đặt tên địa phương)

本路线的模型使用描述性名称:

| 本地名称 | 含义 |
|------------|---------|
| `tok_embed.weight` | 词元嵌入 |
| `pos_embed.weight` | 位置嵌入 |
| `blocks.N.ln1.scale` | 块 N 的 LayerNorm 1 缩放 |
| `blocks.N.ln1.shift` | LayerNorm 1 平移 |
| `blocks.N.attn.qkv.weight` | 融合 QKV（Fused QKV） |
| `blocks.N.attn.qkv.bias` | 融合 QKV 偏置 |
| `blocks.N.attn.out_proj.weight` | 注意力输出投影 |
| `blocks.N.attn.out_proj.bias` | 输出投影偏置 |
| `blocks.N.ln2.scale` | LayerNorm 2 缩放 |
| `blocks.N.ln2.shift` | LayerNorm 2 平移 |
| `blocks.N.mlp.fc1.weight` | MLP fc1 |
| `blocks.N.mlp.fc1.bias` | MLP fc1 偏置 |
| `blocks.N.mlp.fc2.weight` | MLP fc2 |
| `blocks.N.mlp.fc2.bias` | MLP fc2 偏置 |
| `final_ln.scale` | 最终 LayerNorm 缩放 |
| `final_ln.shift` | 最终 LayerNorm 平移 |

映射是固定函数──本课以字典形式交付,供加载器代──

### 测试具(Điều cố định của cây)

Thực tế GPT-2 权重有0.5 GB──演示不下载它们,而是在第一次运行时生成小型安全传感器 测试具(Fixture): sử dụng hoàn toàn giống nhau GPT-2 命名约定,形状适配 12块、d_model为192而非768的模型──具具有正确结构,可覆盖载体所有代码路径──将具换成真文件,载体无需修改即可工作──

```figure
cc-weight-remap
```

## 动手实现(Construit It)

`code/main.py`实现:

- 第 35 课`GPTModel`n bài viết nhỏ, làm cho bài học độc lập hoàn chỉnh.
- `make_pretrained_to_local(num_layers)`:展开各层条目──
- `load_safetensors(model, path)`: 代名称、映射、检查形状、转置 conv1d 风格权重, và `torch.no_grad()`Đưa giá trị, trả lại `LoadReport`
- `make_stub_safetensors(path, cfg)`: tạo hoàn toàn sử dụng 具文件──
- 演示:首次运行创建 `outputs/gpt2-stub.safetensors`, xây dựng mô hình mới, ghi lại một đoạn phát triển và viết lại khi bắt đầu, tải lại các tài liệu, ghi lại một đoạn viết lại khác, in hai, và xác nhận sự khác biệt của nó, xác nhận tải thực sự đã thay đổi mô hình.

运行:

```bash
python3 code/main.py
```

输出包括具路径、逐名称加载日志、`LoadReport`汇总、加载前后的续写,以及向器注入一个故意构建的错误张量产生的形状不匹配,以覆盖失败路径──

## 技术(Stack)

- `safetensors`提供磁盘格式与流式读取器──
- `torch`提供模型与赋值数学──
- Không sử dụng `transformers``huggingface_hub`, không phát triển mạng调用──

## 实际生产模式(Phương pháp sản xuất trong tự nhiên)

Có 3 mô hình để máy tải có thể đối phó với trọng lượng mà bạn tự tạo ra.

**任何赋值前都先验证文件（Always validate the file before any assignment）。** mở tài liệu, liệt kê tên, kiểu dữ liệu và hình dạng của mỗi khối lượng, thực hiện tổng thể bản đồ và kiểm tra hình dạng, tất cả chỉ bắt đầu được đánh giá chỉ sau khi thành công.

**每次赋值都记录源名称和目标名称（Log every assignment with the source name and the destination name）。**Khi xuất hiện bất thường, nhật ký cho bạn biết lượng lượng rơi vào đâu; nếu không bạn chỉ có thể đọc 16 trong quá trình chuyển lưu.`LoadReport`Số liệu theo dõi`loaded``missing``unexpected`和 `shape_mismatch`列表, và cuối cùng in汇总.

**语言模型头是权重绑定别名，而非独立副本（The LM head is a weight tying alias, not a separate copy）。**Lên`tok_embed`后设置 `model.lm_head.weight = model.tok_embed.weight`Đó là một mô hình tiêu chuẩn.`lm_head.weight`参数, sẽ phá vỡ,并使参数 số lượng gấp đôi.

## 实际应用( Sử dụng nó)

- 加载器适用于任何采用预训命名约定的安全传感器 文件──真实 GPT-2 文件(small / medium / large / xl) Không cần sửa đổi mã, chỉ cần điều chỉnh mô hình配置──
- 更新名称映射后, cùng mô hình có thể mở rộng đến LLaMA、Mistral、Qwen 权重──形状检查和报告保持不变──
- Việc tạo ra tính chất lành mạnh sau khi tải là nhanh chóng: Nếu mẫu sau khi tải trông giống như trước khi tải, tải là không thay đổi mô hình, có nghĩa là mô hình chụp lặng lẽ đã bỏ qua tất cả các khối lượng.

## 练习(Các bài tập)

1. 为了加载器 `dtype`参数, trong thời gian gán sẽ chuyển mỗi 张量 thành mục tiêu dữ liệu loại`bfloat16``float16``float32`❖ xác nhận `float32`Mô hình có thể giảm độ chính xác`bfloat16`Và vẫn có thể tạo ra.
2. 添加 `expected_layers`参数, từ chối tải `h.N`索引与模型 `num_layers`Không được kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm kiểm tra điểm
3. Để kết nối bộ tải vào hàm tạo thứ 35, và tạo ra hai mẫu:随机初始化一个、 tải具后一个。
4. 添加导出路径: sử dụng预训命名约定,将当前模型状态写入新安全传感器文件──往返加载,确认报告中形状不匹配数为零──
5. 扩展 `NAME_MAP`, xử lý LLaMA 命名约定(无偏置、RMSNorm、融合 qkv 布局), bạn tạo ra LLaMA 具上重新运行加载器──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 名称映射（Name map） | “键重映射（Key remapping）” | 从预训练张量名称到本地参数名称的函数；通常是字典字面量，通过循环按层索引展开条目 |
| 形状不匹配（Shape mismatch） | “错误形状（Bad shape）” | 映射名称下存在预训练张量，但维度与本地参数不符；加载器拒绝赋值并记录二者 |
| 加载时转置（Transpose-on-load） | “Conv1d 布局（Conv1d layout）” | 已发布 GPT-2 的注意力与 MLP 投影按 nn.Linear 所需形式的转置存储；加载器赋值时转置 |
| 权重绑定别名（Weight tying alias） | “共享模型头（Shared LM head）” | 设置 model.lm_head.weight = model.tok_embed.weight，让模型头与嵌入共享存储；因此文件中没有模型头 |
| 加载报告（Load report） | “覆盖汇总（Coverage summary）” | 跟踪 loaded、missing、unexpected 和 shape_mismatch 列表的小型数据类；打印它可以判断加载是否成功 |

## 延伸阅读(Vì tiếp tục đọc)

- 阶段 19 第 35 课: nhận quyền trọng cấu trúc
- 阶段 19 第 36 课: tạo ra vòng tập luyện của điểm kiểm tra cấu trúc giống nhau.
- 阶段 10 第 11 课(量化):内存紧张时如何处理已加载权重──
- 阶段 10 第 13 课 构建完整 LLM管线: xung quanh toàn bộ vòng đời của tải trọng và tính toán.
