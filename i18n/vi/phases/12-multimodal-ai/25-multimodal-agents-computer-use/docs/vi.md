# 多模态智能体与计算机操作:综合项目(Multimodal Agents and Computer-Use (Capstone))

> Các sản phẩm hàng đầu năm 2026 có thể đọc đoạn văn, nhấp chuột vào nút, duyệt web giao diện, lấp đầy biểu đồ đơn并端到端 hoàn thành dòng công việc của nhiều mô hình thông minh.SeeClick 和 CogAgent(2024) đã xác nhận khả năng định vị của giao diện người dùng hình ảnh(GUI) này.

**Type:** Capstone
**Languages:** Python（标准库，动作模式 + 智能体循环骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 12 · 09（Qwen-VL JSON），阶段 14（智能体工程）
**Time:** ~240 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 设计多模态智能体循环:感知 → 推理 → 行动 → 观察 → 重复。
- 构建 VLM 可用 JSON 输出 GUI 定位模式(点击坐标、输入文本、滚动、拖动)
- So sánh chỉ chụp các loại hình thông minh, cây thông minh không có rào cản và các loại hình thông minh hỗn hợp.
- Lập thành nhiều mô hình cơ sở đánh giá thông minh trên các tập hợp nhỏ của VisualWebArena.

## 问题(Vấn đề)

Một dự đặt trang web 工作流:帮我找 4 月 15 日前往东京的航班,靠过道座位,价格低于800美元,并预订──

多模态智能体需要:

1. 获取浏览器截图──
2. 将截图 + URL + 目标解析成计划──
3. 输出结构化动作:点击(x,y 处) 、输入Tokyo(元素 E 处) 、向下滚动、选择(单选按) ✿
4. Trong trình duyệt trình duyệt
5. 观察新状态 (nơi mới)
6. 重复 Cho đến khi nhiệm vụ hoàn thành.

Mỗi bước là một lần nhiều mô hình VLM 调用。VLM 输出 phải là có thể phân tích JSON。 lỗi gặp nhau xuyên bước tích lũy, do đó phục hồi rất quan trọng。

## 概念(The Concept)

### GUI 定位:基本能力(GUI grounding  nguyên thủy)

GUI 定位是:给定截图和自然语言指令,输出要点击的 (x, y) 坐标(或其他动作)

SeeClick(arXiv:2401.10935) là kết quả mở rộng lớn đầu tiên: trong tổng hợp với dữ liệu GUI thực trên VLM, với từ văn bản thuần túy.

CogAgent(arXiv:2312.08914) cho các giao diện mật cộng thêm 1120x1120 mã số cao độ phân giải.

Ferret-UI(arXiv:2404.05719) chuyên về giao diện di động, với iOS 无障碍数据集成──

输出格式 thường là JSON:

```json
{"action": "click", "x": 384, "y": 220, "element_desc": "Search button"}
```

`element_desc`Giúp phục hồi: Nếu hai đoạn trong các vị trí được di chuyển, các ngữ义提示可帮助系统重新定位.

### 动作模式(Các kế hoạch hành động)

Mô hình động tác điển hình có 6-10 loại động tác:

- `click`:(x, y)
- `type`:(text, x?, y?)
- `scroll`:(nghĩa, số lượng)
- `drag`:(x0, y0, x1, y1)
- `select`:(option_index)
- `hover`:(x, y)
- `navigate`:(url)
- `wait`:(ms)
- `done`:(sự thành công, giải thích)

智能体每步输出一个动作──浏览器封装层执行并返回新状态──

### 仅截图与无障碍树(Chỉ chụp màn hình và cây tiếp cận)

两种输入模式:

- 仅截图: hình ảnh hoàn chỉnh, không có thông tin cấu trúc.
- 无障碍树(Accessibility tree): DOM / iOS 无障碍信息──定位可靠多;适用于能获得树的环境──
- 混合: 两者兼用,树为原子动作提供可靠定位,截图提供语义上下文──

生产智能体尽可能采用混合模式──浏览器自动化(Selenium + 无障碍) luôn có cây; 桌面应用有时有──

### 长时域记忆 (tức nhớ chân trời dài)

20 bước làm việc dòng chảy tạo ra 20 张截图──VLM 上下文快快填满──三种压缩策略:

- 摘要链(Summary-chain): Mỗi 5 bước tổng kết những gì đã xảy ra, bỏ qua đoạn kết cũ.
- 跳: giữ cho 首张、末张, cũng như mỗi 3 张的截图──
- 工具记录日志:执行动作,保留已执行内容的文本日志;不再查看旧截图──

Claude's computer operating API sử dụng 日志模式―― đơn giản hơn, đáng tin cậy hơn.

### 视觉工具使用(Viết thức sử dụng công cụ)

ChartAgent(arXiv:2510.04514)引入向图表理解的视觉工具的使用:剪剪,缩放,OCR调用外部检测──智能体可以输出剪区 (100, 200, 300, 400),然后调用OCR作为工具调用──工具回文本,VLM 继续推理──

Các mô hình có thể được quảng bá: 标记集合 (SET-of-mark) 提示、区域标记和外部检测工具都符合相同的输出工具调用,接收结构化响应模式

### 2026 年基准 (Các điểm chuẩn năm 2026)

- ScreenSpot-Pro── trên khoảng 1k 张网页截图进行 GUI 定位──开放模型最佳水平 Qwen2.5-VL-72B 约85%,前沿约90%──
- VisualWebArena──端到端网页任务(购物、论坛、分类信息)──开放模型最佳水平约 20%,Gemini 3 Pro约 27%──
- AgentVista(arXiv:2602.23166)。Khiên chuẩn khó nhất năm 2026。
- WebArena / WebShop──được chuẩn bị cũ hơn, mô hình tiền tuyến đã xu hướng 和──

### Tại sao vẫn khó khăn (Why it's still hard)

智能体性能瓶:

1. 精细尺度视觉定位──在移动分辨率下, 点击小 X经常失败──
2. 长时域规划──10 个动作后,智能体偏离目标──
3. 错误恢复──点击失败(按错误) 时检测与恢复很少出现在训练数据中──
4. 跨页上下文──在标签页或长表单之间跳转会失踪状态──

Nghiên cứu hướng: bộ nhớ cấu trúc, hình thức tái lập kế hoạch, nhiều mô hình kiểm tra

### 综合项目实践(Công trình xây dựng đáy cốt)

综合项目任务: xây dựng một máy tính hoạt động có khả năng:

1. 阅读模拟预订网站页面的HTML与截图──
2. 规划多步序列:搜索 → 选择 → 填表 → 提交。
3. 输出 phù hợp với mô hình động tác JSON 动作。
4. Trong 10 nhiệm vụ được xác định được đánh giá trên tập hợp.

Bài học này cung cấp dễ dàng mở rộng đến các mã cấu trúc của trình duyệt thực tế.

```figure
mm-agent-loop
```

## 动手使用(Tận dụng nó)

`code/main.py`Đó là cấu trúc dự án tổng thể:

- 动作模式 JSON 定义(10 种动作:上述九种外加 `screenshot_region`, một loại cắt cắt + 缩放工具)
- 以字典表示的模拟浏览器状态──
- 智能体循环骨架: nhận trạng thái,输出动作,执行,循环.
- 10 任务微型基准(合成页面),测量端到端成功率──
- 动作失败时的错误恢复 子──

## 交付成果(Ship It)

本课产 出 `outputs/skill-multimodal-agent-designer.md` Định dạng các sản phẩm hoạt động máy tính (Phần: ), thiết kế vòng tròn toàn bộ của cơ thể thông minh, chiến lược nhớ, định vị và dự đoán

## 练习(Các bài tập)

1. Ứng dụng của mã hóa được thêm vào trong 9 hoạt động cốt lõi`screenshot_region`工具(裁剪 + 缩放) ◊ những nhiệm vụ nào được hưởng lợi?

2. 阅读 AgentVista(arXiv:2602.23166)。 mô tả các loại nhiệm vụ khó khăn nhất, cũng như lý do tại sao mô hình phía trước vẫn thất bại。

3. 长时域记忆压缩: 设计摘要链,保持活跃的截图 ≤4 张,日志数量不限──

4. 构建错误恢复子:动作失败(找不到按) Sau đó,智能体下一步做什么?

5. Trong 10 nhiệm vụ trên trang web, so sánh chỉ trích Claude 4.7 với kết hợp cắt giảm + 无障碍树 Qwen2.5-VL.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GUI 定位（GUI grounding） | “点击坐标” | 模型为截图中指令的目标输出 (x,y) |
| 动作模式（Action schema） | “工具定义” | 合法动作（点击、输入、滚动、拖动）的 JSON 描述 |
| 无障碍树（Accessibility tree） | “结构化 DOM” | 由浏览器/iOS API 提供的机器可读界面层次结构 |
| 混合智能体（Hybrid agent） | “截图 + 树” | 同时使用图像和结构信息；比单用任一种更可靠 |
| 视觉工具使用（Visual tool use） | “缩放/裁剪/检测” | 智能体在计划执行中调用外部视觉工具（OCR、检测） |
| 摘要链（Summary-chain） | “记忆压缩” | 定期用文本摘要替换较长截图历史 |
| VisualWebArena | “端到端网页基准” | 2024 年端到端网页任务基准 |
| AgentVista | “2026 年困难基准” | 12 领域真实工作流；即使 Gemini 3 Pro 也只有约 30% |

## 延伸阅读(Vì tiếp tục đọc)

- [Cheng 等人：SeeClick（arXiv:2401.10935）](https://arxiv.org/abs/2401.10935)
- [Hong 等人：CogAgent（arXiv:2312.08914）](https://arxiv.org/abs/2312.08914)
- [You 等人：Ferret-UI（arXiv:2404.05719）](https://arxiv.org/abs/2404.05719)
- [ChartAgent（arXiv:2510.04514）](https://arxiv.org/abs/2510.04514)
- [Koh 等人：VisualWebArena（arXiv:2401.13649）](https://arxiv.org/abs/2401.13649)
- [AgentVista（arXiv:2602.23166）](https://arxiv.org/abs/2602.23166)
