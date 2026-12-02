# Qwen-VL 家族与动态率视频(Qwen-VL Gia đình và Dynamic-FPS Video)

> Qwen-VL gia đình bao gồm Qwen-VL(2023)、Qwen2-VL(2024)、Qwen2.5-VL(2025)、Qwen3-VL(2025), là hệ thống mô hình ngôn ngữ thị giác mở có ảnh hưởng nhất năm 2026 ⋅ mỗi thế hệ đã đưa ra một lựa chọn kiến trúc quyết định, các thành viên khác của open-violence trong vòng 12 tháng sau đó tiếp tục: thông qua M-RoPE ⋅ đạt được phân giải động thái gốc ⋅ thời gian tuyệt đối với tỷ lệ động thái ⋅ thời gian ⋅ thời gian quan tâm cửa sổ trong ViT, cũng như cấu trúc các mô hình đầu ra thông minh.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，M-RoPE 编码器 + 动态 FPS 采样器）
**Prerequisites:** 阶段 12 · 06（分块打包，Patch-n'-pack）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 计算 M-RoPE's three axis rotation ((时间、高度、宽度), giải thích tại sao
- Vì video chọn động thái tỷ lệ (Dynamic FPS)
- Theo thứ tự nói ra bốn thế hệ nâng cấp của Qwen-VL và khả năng của riêng mình.
- 接入 Qwen2.5 VL 式 JSON 智能体输出格式, từ VLM 回答中解析结构化工具调用──

## 问题(Vấn đề)

Qwen-VL 于 2023 年 8 月发布,直接回应 LLaVA-1.5 和 BLIP-2──Qwen 团队 nhắm vào ba lỗ hổng: phân giải, video, cấu trúc,

Độ phân giải:LLaVA-1.5  chạy trên 336x336, phù hợp với ảnh, nhưng không thể vượt qua được tiếng Trung phát phiếu hoặc biểu đồ điện tử dày đặc.

Video-LLaMA 堆叠逐编码器,再送进LLM── nó phù hợp với phim ngắn, nhưng không phù hợp với thời gian轴本身就是信号的多钟视频──Qwen 团队希望使用单个编码器理解时间──

结构化输出:LLaVA 输出自由文本,而智能体需要 JSON──Qwen-VL 使用显式 JSON 输出格式训练,包括作为文本的边界框坐标──

Qwen-VL Mỗi thế hệ đều mở rộng trong ba hướng này.

## 概念(The Concept)

### Qwen-VL(2023 年 8 月)

Đầu tiên sử dụng OpenCLIP ViT-bigG/14 编码器(2.5B 参数) 兼容 LLama của Q-Former(1 步、256 查询) và Qwen-7B 基座── đóng góp bao gồm:

- 448x448 độ phân giải, mức độ tiên tiến nhất trong VLM lúc đó.
- Theo关联: sử dụng带显式坐标词元输出图文对训练──猫位于 <box>(112, 204), (280, 344)</box>──
- Từ đầu bắt đầu sử dụng Trung văn + Anh đa ngôn ngữ đào tạo.

Khi đó, sự xuất hiện của cơ sở:英语可与 GPT-4V 竞争,中文领先──依据关联监督是真正亮点──

### Qwen2-VL(2024 年 9 月):M-RoPE 与原生分辨率(Qwen2-VL (Ngày 9 năm 2024)  M-RoPE và độ phân giải bản địa)

Qwen2-VL 用原生动态分辨率 ViT 编码器取代固分辨率 + Q-Former 系统──主要变化:

- Định nghĩa hình ảnh: H, W, H, W, H, H, W, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H,
- M-RoPE(多模态 RoPE) ・ mỗi từ元携带三维位置 (t, h, w),而非一维──图像 t=0,视频 t = frame_index──RoPE 按每轴频率旋转查询/键向量,无需位置嵌入表──
- MLP 投影器── bỏ qua Q-Former, đối với hợp并后的图像块词元使用两层 MLP──
- 动态 FPS 视频──默认按1-2 FPS 采样,但模型接受任意数──

Kết quả:Qwen2-VL-7B trong một số mô hình khác nhau đạt GPT-4o 水平, và DocVQA trên vượt qua nó(94.5 đối với 88.4)

### Qwen2.5-VL(2025 年 2 月):动态 FPS + 绝对时间(Qwen2.5-VL (Tháng 2 năm 2025)  động lực FPS + thời gian tuyệt đối)

Qwen2.5VL  chính chuyển đổi trong video.

- 位置 ID 中的绝对时间 (绝对时间)  无需索引 (无需索引)  0、1、2......),M-RoPE's time axis directly对应实际时间, do đó khoảng cách giữa hai  ID là đối với số giây cách nhau của chúng.
- 动态 FPS──缓慢画面使用 1 FPS,动作使用 4+ FPS──由用户或训练者选择,M-RoPE 随之适配──
- ViT  cửa sổ chú ý (View Window attention) 』空间注意力限制在窗内 (View Window attention) 』块内局部), để tăng lượng thụ phồng; mỗi隔几层执行全局注意力──
- 显式 JSON 输出格式──使用工具调用数据训练:{\"công cụ\": \"click\", \"coords\": [380, 220]}──开箱即可用于智能体──
- MRoPE-v2 缩放──位置随最大输入尺寸缩放,使 10 分钟视频不会超出频率范围──

基准方面:Qwen2.5-VL-72B 在多数视频基准上超过GPT-4o, 在文档上达到Gemini 2.0 水平,并创下开放模型GUI根据关联最佳水平(ScreenSpot 准确率 84%,GPT-4o 为 38%)

### Qwen3-VL(2025 年 11 月)

Qwen3-VL là tăng cường nâng cấp dựa trên sự tích hợp chứ không phải tái cấu trúc: mạng lưới LLM lớn hơn 骨干网络 ((Qwen3-72B)  mở rộng dữ liệu đào tạo  OCR tốt hơn, cũng như các lý thuyết mạnh mẽ hơn về mô hình suy nghĩ của Qwen3.

Kết luận của hệ thống này là: đến năm 2025, cấu trúc Qwen-VL đã ổn định.

### M-RoPE 的数学形式(M-RoPE toán học)

经典 RoPE 使用成对坐标,按位置 `m`Chuyển độ`d``q`- Có thể là:

```math
\begin{aligned}
q_{\text{rot}}[2i] &= q[2i] \cos(m \theta_i) - q[2i+1] \sin(m \theta_i) \\
q_{\text{rot}}[2i+1] &= q[2i] \sin(m \theta_i) + q[2i+1] \cos(m \theta_i) \\
\theta_i &= 10000^{-2i/d}
\end{aligned}
```

M-RoPE sẽ ẩn kích thước chia thành ba phần.`d = 96`, thời gian, chiều cao, chiều rộng phân chia 32 chiều, mỗi phần quay theo vị trí của trục của mình, vị trí (t=5, h=10, w=20) của các khối hình ảnh, ba phần khác nhau ứng dụng`R_t(5)``R_h(10)``R_w(20)`Chuyển

文本词元使用 `t = text_index, h = 0, w = 0`(或某种归一化选择) giữ兼容; video使用 `t = frame_time, h = row, w = col`;单张图像使用 `t = 0`

优势是相同位置编码无需分支代码或不同位置表,就能处理文本、图像和视频──

### 动态 FPS 采样逻辑(Dynamic-FPS sampling logic)

给定时长为 `T`秒的视频,以及目标词元预算 `B`- Có thể là:

1. 计算可承担最大FPS:`fps_max = B / (T * tokens_per_frame)`
2. Từ `{1, 2, 4, 8}`选择满足 `fps <= fps_max`Mục tiêu FPS:
3. Nếu vận động nhiều hơn (光流启发式或用户显式要求), chọn FPS cao hơn;运动较少则选择更低值──
4. Để xác định FPS 均采样, dựa trên thời gian mỗi 秒为单位设置 M-RoPE 时间 ID

Qwen2.5-VL trong tập luyện ẩn式 học ý nghĩa này; 推理时用户通过 `fps`参数控制──60秒动作片段,4 FPS, mỗi 81 词元 = 19440 词元,32k 上下文可以容纳──

### 结构化智能体输出(Output của đại lý cấu trúc)

Qwen2.5VL's Intelligent Body Training rõ ràng nhắm vào các công cụ cấu trúc:

```
{
  "tool": "mouse_click",
  "coords": [1024, 512],
  "button": "left",
  "modifier": null
}
```

解析是确定性的: đối với mô hình输出执行 JSON.parse。相比之下,自由文本点击 (1024, 512)需要正则表达式和歧义处理。

```figure
mm-mrope-axes
```

## 实际应用( Sử dụng nó)

`code/main.py`实现:

- Để hỗn hợp văn bản, hình ảnh và video, các bộ tựa khóa được tính toán tại vị trí M-RoPE.
- 动态 FPS 采样器:给定 (thời gian, ngân sách, động cơ_ cấp độ), chọn FPS 并输出时间──
- 玩具 Qwen2.5-VL JSON 输出解析器, xử lý带坐标字段的工具调用答案──

运行它,再把 5 分钟视频的固定FPS 换成动态FPS,体会差异──

## 交付成果(Ship It)

本课交付 `outputs/skill-qwen-vl-pipeline-designer.md`△ được định nghĩa video nhiệm vụ (监控,智能体,动作识别,无障碍), nó phát hành Qwen2.5VL 配置 (预算, FPS chiến lược, cửa sổ chú ý 标志,智能体输出模式) và trì hoãn ước tính (延迟估算).

## 练习(Các bài tập)

1. Đối với vị trí (t=3, h=5, w=7) khối hình ảnh, sử dụng ẩn kích thước 48( mỗi phần 16, cơ sở theta 为 10000) tính toán M-RoPE 旋转──给出每段前三对坐标的旋转角──

2. 10 phút video phòng thủ trong 1 FPS 下 tạo ra bao nhiêu? 384 phân giải ≠ 3 倍 池化, tổng số bao nhiêu từ? Qwen2.5-VL 默认 32k 上下文能容纳吗?

3. Để 30 giây 网球回合、30秒食谱演示、30秒 UI 智能体录像选择 FPS──根据动态 FPS 逻辑分别说明理由──

4. Qwen2.5VL  hoàn toàn loại bỏ Q-Former──为什么简单 MLP sẽ có hiệu lực vào năm 2025, còn không hoạt động vào năm 2023?

5. 将三份 Qwen2.5-VL JSON 工具调用输出解析为Python 字典.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| M-RoPE | “多模态 RoPE” | 三维旋转位置嵌入，在隐藏维度中划分时间、高度、宽度区段 |
| 动态 FPS（Dynamic FPS） | “智能采样” | 根据运动、时长和词元预算逐视频选择帧采样率 |
| 绝对时间编码（Absolute time encoding） | “时间对齐的 M-RoPE” | 根据每帧的时间戳设置时间位置 ID，让模型看到实际秒数而非帧索引，且不增加额外词元 |
| 窗口注意力（Window attention） | “局部注意力” | 将空间自注意力限制在小窗口以提速，定期加入全局注意力 |
| 结构化智能体输出（Structured agent output） | “JSON 模式” | 通过训练数据监督，让 VLM 输出包含坐标和工具名的可解析 JSON |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 逐请求控制参数，限制总像素数，从而限制词元数 |
| 依据关联（Grounding） | “指出它” | 将边界框坐标作为文本词元输出，从 Qwen-VL v1 起使用 |

## 延伸阅读(Vì tiếp tục đọc)

- [Bai 等人：Qwen-VL（arXiv:2308.12966）](https://arxiv.org/abs/2308.12966)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Qwen 团队：Qwen3-VL（arXiv:2511.21631）](https://arxiv.org/abs/2511.21631)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
