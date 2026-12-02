# 基准测试:WebArena 与 OSWorld(Thêm chuẩn: WebArena và OSWorld)

> WebArena 通过四个自托管应用测试网页智能体能力──OSWorld 跨 Ubuntu、Windows 和 macOS 测试桌面智能体能力──发布时间(20232024年), cả hai đều cho thấy sự khác biệt rõ ràng giữa các cơ thể thông minh và con người── khoảng cách đang giảm đi, mô hình mất hiệu quả không thay đổi──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 19（SWE-bench、GAIA）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Mô tả bốn ứng dụng tự quản lý của WebArena, và lý do tại sao đánh giá dựa trên thực hiện là quan trọng.
- 解释 OSWorld tại sao sử dụng hệ điều hành thực tế截图, chứ không phải không có rào cản API.
- 列出 OSWorld's two main failure mode: hình dạng giao diện định vị (GUI grounding) và kiến thức hoạt động (operational knowledge)
- 概述 OSWorld-G và OSWorld-Human trên cơ sở cơ sở đã tăng lên gì.

## 问题(Vấn đề)

Nhưng chúng có thể điều khiển trình duyệt không? Nhấp vào 20 lần, hoàn thành việc mua hàng?

## 概念(The Concept)

### WebArena(Zhou 等,ICLR 2024)

- 812 nhiệm vụ dài chu kỳ, bao gồm bốn ứng dụng tự quản lý: mua sắm website, diễn đàn, như GitLab và các công cụ quản lý nội dung doanh nghiệp.
- 其他有地图,计算器和草稿板等辅助工具──
- Thông qua gym API  thực hiện đánh giá dựa trên thực hiện: Order có xuống 问题 có đóng  CMS 页面 có được cập nhật không?
- 发布时: GPT-4 智能体 thành công tốt nhất là 14,41%, người là 78,24%。

Định vị tự quản là rất quan trọng: phiên bản ứng dụng mục tiêu được cố định và có thể thực hiện, do đó, cơ sở sẽ không bị thay đổi bởi ứng dụng bên ngoài không ổn định.

### 扩展(Tăng tiến)

- **VisualWebArena**: cần quan điểm định vị của nhiệm vụ, thành công phụ thuộc vào hình ảnh hiểu,截图被作为一等观测──
- **TheAgentCompany**(2024 年 12 月): tăng kết thúc với mã hóa, gần hơn với thực tế môi trường làm việc từ xa hơn.

### OSWorld(Xie等,NeurIPS 2024)

- 369 个真实计算机任务,跨 Ubuntu、Windows 和 macOS──
- Tự do sử dụng bàn phím và chuột kiểm soát thực tế ứng dụng.
- 以 1920×1080 截图作为观测──
- 发布时: mô hình tốt nhất là 12,24%, người là 72,36%.

### 主要失效模式 (Phương thức thất bại chính)

1. **图形界面定位（GUI grounding）。**像素到元素的映射──模型难以在 1920×1080 画面中可靠定位 UI 元素──
2. **操作知识（Operational knowledge）。**设置在哪个菜单,应使用哪个快捷键,哪个偏好设置板――人类通过多年积累获得这种长尾知识――

### 后续工作(Tuyên tiếp)

- **OSWorld-G**Có 564 mẫu thiết lập thiết bị và tập hợp huấn luyện Jedi.
- **OSWorld-Human**: Artificial Organizing of Gold Movement轨迹(Gold Action Trajectories) ⋅ Nó cho thấy, các bước sử dụng các loại điện tử thông minh hàng đầu là 1.42.7 lần các bước cần thiết, tức là khoảng cách hiệu quả của quỹ đạo ⋅

### Tại sao điều này quan trọng)

Claude sử dụng máy tính, OpenAI CUA, Gemini 2.5 Sử dụng máy tính, tất cả đều sử dụng WebArena và OSWorld để tạo ra tập luyện tải trọng làm việc.

### 基准测试的误区(Trong khi đánh giá so sánh sai)

- **仅截图评估（Screenshot-only evals）。**OSWorld được điều khiển bởi các thiết bị chụp; sử dụng nó để đánh giá sử dụng DOM hoặc không có rào cản API của các thiết bị thông minh, sẽ bỏ lỡ vị trí thách thức.
- **忽略轨迹长度（Ignoring trajectory length）。**Chỉ tính tỷ lệ thành công, sẽ bỏ qua OSWorld-Human  tiết lộ 1.42.7 lần các bước kém hiệu quả vấn đề.
- **陈旧的自托管应用（Stale self-hosted apps）。**Ứng dụng của WebArena được cố định trong phiên bản cụ thể; nâng cấp sau khi không sắp xếp lại nhiệm vụ, sẽ phá hủy tính khả thi.

```figure
ae-agent-human-gap
```

## 动手实现(Construit It)

`code/main.py`实现一个用于实验的网页智能体执行框架 (Hành động):

- Ứng dụng mua sắm  trạng thái: danh sách_lưu ý, thêm_to_cart, thanh toán 
- 3 nhiệm vụ của Gold Trails:
- 尝试每个任务的脚本化智能体――
- 基于执行的评估器 () 状态检查 () 和轨迹效率指标 () 步数对黄金轨迹) 

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: tỷ lệ thành công và hiệu quả của mỗi nhiệm vụ, đối phó với phương pháp OSWorld-Human

## 实际应用( Sử dụng nó)

- **WebArena Verified**: trong nội bộ tập thể tự quản, tiếp tục đánh giá.
- **OSWorld**: trong tập thể máy ảo đánh giá bàn mặt thông minh.
- **计算机使用智能体（Computer-use agents）**(第 21 课):Claude、OpenAI CUA、Gemini đều trong quá trình tập luyện trên một khối lượng tương tự.
- **自己的产品流程**: Để sử dụng thường xuyên nhất 20 nhiệm vụ ghi lại quỹ đạo vàng, hàng tuần để cho các cơ thể thông minh thực hiện và đối chiếu.

## 交付成果(Ship It)

`outputs/skill-web-desktop-harness.md`构建网页或桌面智能体执行框架 (Hành động), cung cấp dựa trên đánh giá và chỉ số hiệu quả đường mòn được thực hiện.

## 练习(Các bài tập)

1. Để thực hiện các hoạt động của mình, hãy sử dụng các phương pháp này để tăng thêm ứng dụng:
2. 添加逐任务轨迹效率报告―― Trong thí nghiệm của bạn, số bước của cơ thể thông minh là 1 lần, 2 lần hay 3 lần của quỹ đạo vàng?
3. 实现一个干扰工具,即黄金轨迹从未使用的工具── 脚本化智能体会受到诱惑吗?
4. 阅读 OSWorld-G. Bạn sẽ phân biệt điểm thất bại định vị và thất bại lập kế hoạch trong đánh giá của mình như thế nào?
5. 阅读 WebArena's Application README. 升级某固定的版本的应用程序时,什么会被破坏?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| WebArena | “网页智能体基准” | 跨 4 个自托管应用的 812 个任务，采用 gym 式评估 |
| VisualWebArena | “视觉版 WebArena” | 需要视觉定位的 WebArena，以截图作为观测 |
| OSWorld | “桌面智能体基准” | 在真实 Ubuntu/Windows/macOS 上执行 369 个任务 |
| 图形界面定位（GUI grounding） | “像素到元素的映射” | 模型在 1920x1080 画面中定位 UI 元素 |
| 操作知识（Operational knowledge） | “操作系统使用知识” | 使用哪个菜单、快捷键和偏好设置面板 |
| OSWorld-G | “定位套件” | 564 个仅测定位的样本，加上训练集 |
| OSWorld-Human | “黄金轨迹” | 人工专家动作序列，用于衡量效率 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类最少步骤数 |

## 延伸阅读(Vì tiếp tục đọc)

- [Zhou 等，WebArena（arXiv:2307.13854）](https://arxiv.org/abs/2307.13854): 4 ứng dụng
- [Xie 等，OSWorld（arXiv:2404.07972）](https://arxiv.org/abs/2404.07972):跨操作系统桌面基准
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use):受基准塑造的Claude 能力
- [OpenAI，Computer-Using Agent](https://openai.com/index/computer-using-agent/):OSWorld và WebArena số字
