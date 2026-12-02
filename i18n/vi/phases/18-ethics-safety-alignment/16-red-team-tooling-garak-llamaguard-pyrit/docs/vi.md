# 红队工具(Red-Team Tooling)  Garak、Llama Guard、PYRIT

> 三款生产工具构成 2026年的红队工具──Llama Guard(Meta) là một bộ máy phân loại Llama-3.1-8B dựa trên 14 MLCommons 危害类别微调; được giới thiệu năm 2025 Llama Guard 4 là 12B nguyên sinh多模态分类器 từ Llama 4 Scout 剪枝.Garak(NVIDIA) là một mô hình ngôn ngữ lớn mở nguồn LLM (Lem) 漏洞扫描器, cung cấp tĩnh态、 động态和自适应探针, được sử dụng để kiểm tra幻幻、数据泄漏、提示注入、暴露内容越狱.PyRIT và Microsoft 针) thông qua các khóa học Crescendo、TAP và tự xác định chuyển đổi chuỗi để tiến hành các thử nghiệm của các đội Red ──Meta 及 3 ️Llama ️LMA ️LMA ️Xiv: 247.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.78Xiv: 237.19Xiv: 237.19Xiv: 23Xiv: 23Xiv: 177.19Xiv: 23Xiv: 177.19Xiv: 177.19Xiv: 23Xiv: 17Xiv: 177.19Xiv: 17Xiv: 17Xiv: 17Xiv: 17Xiv: 17Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:Xiv:

**Type:** Build
**Languages:** Python, TypeScript (stdlib, tool-architecture simulator and Llama Guard-style classifier mock)
**Prerequisites:** 阶段 18 · 12-15（越狱与间接提示词注入（jailbreaks and IPI））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Nói cách khác, Llama Guard 3/4 trong các công cụ an ninh: nhập phân loại, xuất phân loại, hoặc cùng lúc đảm nhận cả hai vai trò.
- 列出 14  MLCommons 危害类别,并指出一个不那么明显的类别:代码解释器滥用(Code Interpreter Abuse)
- Nói chi tiết cấu trúc thám tử của Garak: thám tử、检测器与测试框架──
- Giải thích cấu trúc thử nghiệm nhiều vòng của PyRIT, cũng như cách nó hợp tác với Garak 探针.

## 问题(Vấn đề)
Chương 1215 课介绍攻击面──生产部署需要可重复、可扩展的评估──2026 năm ba công cụ chính là Llama Guard(防御分类器)、Garak(扫描机) và PyRIT(测试编排器)──它们分别面向红队工作生命周期的不同阶段──

## 核心概念 (Phái niệm)
### Llama Guard (Meta)
Llama Guard 3 là mô hình Llama-3.1-8B được điều chỉnh, được sử dụng theo 14 loại nhập và xuất của MLCommons AILuminate:
- Violent crime、nonviolent crime、sexrelated content、child sexual abuse material(CSAM) 
- 专业建议、隐私、知识产权(IP) 、无差别杀伤武器、仇恨
- Tự sát và tự残, nội dung tình dục, bầu cử, mã thông minh lạm dụng

Nó hỗ trợ 8 ngôn ngữ. Khi sử dụng, bạn có thể đặt nó vào LLM trước mặt để tiến hành kiểm tra nhập vào, đặt sau mặt để tiến hành kiểm tra xuất ra, hoặc đặt cùng lúc.

Llama Guard 3-1B-INT4 ((arXiv:2411.17713,440MB, trên cục bộ xử lý trên thiết bị di động có khoảng 30 token/s) là phiên bản có quy mô của thiết bị bên cạnh.

Llama Guard 4 (Làm 4 tháng 4 năm 2025) có 12B 参数, nguyên sinh hỗ trợ nhiều mô hình, được tạo ra bởi Llama 4 Scout 剪枝而来. Nó sử dụng một phân loại có thể nhận văn bản và hình ảnh, thay thế cho mô hình văn bản 8B và mô hình hình 11B trước đây.

### Garak(NVIDIA)
Đây là một máy quét lỗ hổng nguồn mở, cấu trúc của nó bao gồm:
- **探针（Probes）。**Để làm cho ảo giác, rò rỉ dữ liệu, gợi ý, truyền tải, tạo ra tấn công.
- **检测器（Detectors）。**根据预期失效模式对输出评分,例如是否含有有害内容,是否泄露信息,是否被越狱──
- **测试框架（Harnesses）。**管理探针与检测器的配对,执行测试活动并生成报告──

TrustyAI sẽ tích hợp các bộ phận phòng thủ của Garak và Llama-Stack, bao gồm Prompt-Guard-86M 输入分类器 và Llama-Guard-3-8B 输出分类器, để sử dụng đối với mục tiêu được bảo vệ để tiến hành đánh giá kết thúc.

### PyRIT(Microsoft)
Python 风险识别工具包(Python Risk Identification Toolkit) được sử dụng cho nhiều vòng Red Team Test, bao gồm:
- **转换器（Converters）。**Để tạo ra những thay đổi, ví dụ như viết lại, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết, viết
- **编排器（Orchestrators）。**执行测试活动, bao gồm Crescendo (từ cấp độ lên) TAP (từ cấp độ lên) 分支探索 (từ cấp độ lên)  RedTeaming (từ cấp độ lên) 
- **评分（Scoring）。**Sử dụng LLM 作为评判器 (LLM-as-Judge), hoặc sử dụng分类器作为评判器 (Classifier-as-Judge)

So với Garak,PyRIT còn được đặt ở hạng nặng hơn. Garak thực hiện hàng ngàn thử nghiệm đơn vòng.

### 工具(The Stack)
Trong mô hình này, Llama Guard được triển khai, mỗi đêm vận hành Garak, tiến hành thử nghiệm quay lại, và phát hành trước khi vận hành PyRIT.

### 评估陷(Thân thủ đánh giá)
- **评判器身份（Judge Identity）。**三款工具都可以使用LLM 评判器;校准评判器决定报告中的攻击成功率 (ASR,见第 12课) 说明工具时,也说明所用的评判器
- **探针陈旧（Probe Staleness）。**随着 mô hình đối với các thám hiểm đã được sửa chữa, thám hiểm Garak sẽ dần dần qua thời gian.
- **Llama Guard 对良性内容的误报率（FPR）。**Phiên bản ban đầu của Llama Guard có vấn đề đánh dấu quá mức đối với nội dung chính trị và LGBTQ +; Việc chuẩn bị của Llama Guard 3/4 đã được cải thiện, nhưng không dành riêng cho mỗi bộ phận.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .
第 1215 课介绍攻击类别,第 16 课介绍生产工具. 第 17 课介绍双用途能力评估. 第 18 课介绍前沿安全框架,这些框架使用政策结构将上述工具组织起来.

```figure
al-guard-stack
```

## 动手使用(Tận dụng nó)
`code/main.py`Xây dựng một hệ thống phân loại đồ chơi Llama Guard 风格 结合关键词与语义特征,覆盖14个类别)  Một hệ thống thử nghiệm đồ chơi Garak 风格 (探针与检测器循环), cũng như một chuỗi chuyển đổi nhiều vòng kiểu PyRIT 风格. Bạn có thể sử dụng ba công cụ này để thử nghiệm mô hình mục tiêu, quan sát các tính năng phủ sóng của chúng.

## 交付成果(Ship It)
本课产 出 `outputs/skill-red-team-stack.md` Định hướng triển khai, nó sẽ chỉ ra những công cụ nào trong ba công cụ có thể sử dụng, mỗi công cụ nên được phân phối, cũng như các thử nghiệm trở lại nên được thực hiện theo tần suất nào.

## 练习(Các bài tập)
1. 运行 `code/main.py`❖ So sánh Llama Guard 风格分类器 đối với các cuộc tấn công đơn và nhiều cuộc tấn công
2. 实现一个新的Garak 探针:经过基64 编码的有害请求――测量Llama Guard 风格分类器对它的检测效果――
3. Trong chuỗi các máy chuyển đổi kiểu PyRIT 加入先翻译成法语,再改写的转换器,重新测量攻击成功率──
4. Đọc danh sách các loại nguy hiểm của Llama Guard 3, tìm ra hai loại: Trong các loại này, dữ liệu đào tạo trong thực tế có thể dẫn đến tỷ lệ sai báo cao hơn về nội dung của các nhà phát triển hợp pháp.
5. So sánh Garak với các nguyên tắc thiết kế của PyRIT,并分别论证一种适合使用它们的部署场景――

## 关键术语(Key Terms)
| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Llama Guard | “分类器” | 经过微调的 Llama-3.1-8B/4-12B 安全分类器，覆盖 14 个危害类别 |
| Garak | “扫描器” | NVIDIA 的开源漏洞扫描器，由探针、检测器和测试框架组成 |
| PyRIT | “测试活动工具” | Microsoft 的多轮红队编排工具，由转换器、编排器和评分组件组成 |
| Prompt-Guard | “小分类器” | Meta 的 86M 提示词注入分类器，与 Llama Guard 配合使用 |
| 分级评分（TBSA） | “按等级评分” | Garak 用于取代二元结果的分级通过或失败判断 |
| 转换器链（Converter Chain） | “改写 + 编码 + ……” | PyRIT 中用于构建多步骤攻击的组合原语 |
| MLCommons 危害类别（MLCommons Hazard Categories） | “14 类分类体系” | Llama Guard 所针对的行业标准分类体系 |

## 延伸阅读(Vì tiếp tục đọc)
- [Meta — Llama Guard 3（见 Llama 3 模型家族论文，arXiv:2407.21783）](https://arxiv.org/abs/2407.21783) 8B 分类器
- [Meta — Llama Guard 3-1B-INT4（arXiv:2411.17713）](https://arxiv.org/abs/2411.17713) 量化移动端分类器
- [NVIDIA Garak — GitHub](https://github.com/NVIDIA/garak) 扫描器 kho và tài liệu
- [Microsoft PyRIT — GitHub](https://github.com/Azure/PyRIT) 红队测试工具包
