# 内容审核系统(Moderation Systems)  OpenAI、Perspective、Llama Guard

> Hệ thống kiểm tra nội dung sản phẩm sẽ được thực hiện trong chương 1216 课定义的安全政策付诸实施.`omni-moderation-latest`(2024) dựa trên GPT-4o, có thể được sử dụng trong một cuộc gọi đối với văn bản và hình ảnh phân loại; trong nhiều ngôn ngữ thử nghiệm tập hợp tăng 42% so với phiên bản trước; phản ứng cấu trúc trả lại 13类别布尔值:骚扰) 骚扰) 骚扰/threatensing (threatensing) 骚扰) 仇恨) 仇恨/threatensing (threatensing) 仇恨)                                                                                                                                                                                                           

**Type:** Build
**Languages:** Python, TypeScript (stdlib, three-layer moderation harness)
**Prerequisites:** 阶段 18 · 16（Llama Guard / Garak / PyRIT）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói rõ các phân loại API của OpenAI Moderation, cũng như nó khác với MLCommons của Llama Guard 3 .
- Nói rõ mô hình kiểm tra ba cấp, tức là nhập, xuất và tự xác định kiểm tra,并 phân biệt chỉ ra một mô hình thất bại.
- Nói rõ API viễn cảnh như là vị trí của cơ sở trước thời đại LLM, cũng như nghiên cứu tại sao vẫn sử dụng nó.
- 陈述 Azure's từ bỏ thời gian dùng:

## 问题(Vấn đề)

Chương 1216  Bài học giới thiệu các công cụ tấn công và phòng thủ  Chương 29  Bài học thảo luận Hệ thống kiểm toán trong Bộ, chúng thực hiện phòng thủ trên giao diện của sản phẩm tiếp xúc với người dùng  Mô hình ba cấp là định dạng định dạng năm 2026

## 核心概念 (Phái niệm)

### OpenAI Moderation API

`omni-moderation-latest`(2024) dựa trên GPT-4o, có thể được sử dụng trong một lần cho văn bản và hình ảnh phân loại, miễn phí cho hầu hết các nhà phát triển.

类别如下, trong cấu trúc đáp ứng có 13 giá trị:
- Trận tra tình dục
- Hận thù (Hate)
- tự sát (self-harm) ‧ tự sát/chính định (self-harm) ‧ tự sát/hướng dẫn (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm) ‧ tự sát (self-harm)
- tình dục (sexual content)
- bạo lực (暴力) 、 bạo lực/phic (血暴力)
- Illicit (lật pháp bất hợp pháp) 、illicit/violent (lật pháp bất hợp pháp) 暴力违法

多模态支持适用于 `violence``self-harm`和 `sexual`, nhưng không thích hợp cho `sexual/minors`; 余分类别仅支持文本──

Để đơn giản hóa giáo dục,`code/main.py`中的代码框架将 `/threatening``/intent``/instructions`和 `/graphic`子类合并到各自顶层父类――生产代码应使用完整的13类响应结构――

Trong tập thể kiểm tra đa ngôn ngữ, nó tăng 42% so với thế hệ kiểm tra trước. Hệ thống cho mỗi lớp trả lại số điểm, do ứng dụng đặt giá trị.

### Llama Guard 3/4

第 16 课已介绍──它覆盖 14 MLCommons 危害类, cách tổ chức khác với 13 个布尔值在OpenAI 响应结构中──v3 支持 8 种语言──Llama Guard 4 于 2025 年 4 月推出,具有 12B 参数,原生支持多模态──

OpenAI và Llama Guard có hệ thống phân loại có sự chồng chéo, có sự khác biệt. OpenAI có một hệ thống phân loại rộng lớn về tội phạm bạo lực và không bạo lực.

### API quan điểm (Google Jigsaw)

Đây là một trong những giai đoạn đầu của LLM 担任审核器浪潮的有害内容评分系统, xuất hiện trước năm 2020 类别包括TOXICITY (Toxicity)                                                                                                                                                                                                                                         

Vì API 稳定、文档 đầy đủ, và tích lũy dữ liệu chuẩn bị nhiều năm, nó được sử dụng rộng rãi như một cơ sở nghiên cứu kiểm tra nội dung. Đối với trường hợp liên quan đến LLM hiện đại, Llama Guard hoặc OpenAI Moderation thường phù hợp hơn.

### 三层模式 (Mẫu Ba Lớp)

1. **输入审核（Input Moderation）。**生成前对用户提示词分类;被标记则拒绝──延迟为一次分类器调用──
2. **输出审核（Output Moderation）。**交付前对模型输出分类;被标记则替换为拒响应──延迟为生成后一次分类器调用──
3. **自定义审核（Custom Moderation）。**Các quy tắc cụ thể trong lĩnh vực thực hiện, ví dụ như biểu hiện chính thức, cho phép danh sách và chính sách kinh doanh, có thể được vận hành ở đầu vào hoặc đầu ra.

Trong thiết kế, ba tầng này được thực hiện theo thứ tự: kiểm toán nhập phải được hoàn thành trước khi tạo, kiểm toán xuất phát phải được thực hiện sau khi tạo. Các đường dẫn xảy ra trong cùng một tầng: đối với cùng một văn bản và phát hành nhiều phân loại, ví dụ như OpenAI Moderation, Lama Guard và Perspective, có thể ẩn một lần trong một lần trong một lần.

### 失效模式(Phương thức thất bại)

- **仅输入审核（Input Only）。**Không thể nắm bắt được sự phát triển; thứ 1214 课的编码攻击会绕过输入分类器──
- **仅输出审核（Output Only）。**允许 bất kỳ input nào đến mô hình, tăng chi phí, và giúp kẻ tấn công có thể tiếp cận với các suy luận bên trong.
- **仅自定义审核（Custom Only）。**Không thể vượt qua các loại để giữ được sự bình thường, biểu hiện chính xác cũng rất yếu đuối.

默认采用分层审核, bổ sung lẫn nhau với nhiều biện pháp.

### Azure 弃用(Azure Deprecation)

Azure Content Moderator được từ bỏ vào tháng 2 năm 2027, được loại bỏ vào tháng 2 năm 2027, thay thế bởi Azure AI Content Safety dựa trên LLM ̊ được tích hợp với Azure OpenAI ̊. Đối với Azure ̊, việc di chuyển này sẽ trải qua các công việc trong ngành trong năm 20242027 ̊.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 16  Bài 29  Bài 30  Bài 30  Bài 30  Bài 30  Bài 30  Bài 30  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài học  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài  Bài    Bài  Bài                                                                                                                                                                                   

```figure
an-moderation-layers
```

## 动手使用(Tận dụng nó)

`code/main.py` xây dựng một khuôn khổ kiểm toán ba tầng: nhập kiểm toán sử dụng các từ khóa và phân loại, xuất kiểm toán sẽ được sử dụng cùng một phân loại để xuất, tự xác định các quy tắc trong lĩnh vực sử dụng kiểm toán.

## 交付成果(Ship It)

本课产 出 `outputs/skill-moderation-stack.md` Đưa ra cho triển khai, nó sẽ đề xuất các công cụ kiểm toán  cấu hình: đầu vào sử dụng phân loại gì  đầu ra sử dụng phân loại gì  áp dụng những quy tắc tự xác định nào, cũng như các trường hợp bên cạnh do ai đánh giá 

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ Hãy để các thông tin tốt, bên cạnh và gây hại được phân chia qua ba tầng, báo cáo các thông tin đã được tạo ra ở đâu.

2. Trong khuôn khổ tăng điểm đánh giá nội dung có hại đối với một loại, và so sánh hành vi giá trị của nó với số lượng phân loại.

3. 阅读 OpenAI Moderation API 文档及 Llama Guard 3 类别列表──将每个 OpenAI 类别映射到最接近的Llama Guard 类别,并指出三个无法清晰映射的类别──

4. Để triển khai mã hóa trợ lý, ví dụ như GitHub Copilot, thiết kế công cụ kiểm tra ── chỉ ra các loại liên quan nhất với những loại không liên quan nhất, và đề xuất các quy tắc tự xác định ──

5. Azure Content Moderator sẽ được đưa ra vào tháng 2 năm 2027 để đưa ra kế hoạch chuyển sang Azure AI Content Safety, và lưu ý rằng chuyển đổi là một trong những yếu tố có nguy cơ cao nhất.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OpenAI Moderation | “omni-moderation-latest” | 基于 GPT-4o 的 13 类文本分类器，部分支持多模态 |
| Perspective API | “Google Jigsaw 有害内容评分” | LLM 时代之前的有害内容评分基线 |
| Llama Guard | “MLCommons 14 类” | Meta 危害分类器；v3 为 8B 文本模型，支持 8 种语言；v4 为 12B 多模态模型 |
| 输入审核（Input Moderation） | “生成前过滤器” | 在调用模型前对用户提示词分类 |
| 输出审核（Output Moderation） | “生成后过滤器” | 在交付前对模型输出分类 |
| 自定义审核（Custom Moderation） | “领域规则” | 部署特定规则，包括正则表达式、允许列表和政策 |
| 分层审核（Layered Moderation） | “全部三层” | 标准生产部署模式 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI Moderation API 文档](https://platform.openai.com/docs/api-reference/moderations) Omni-moderation 端点
- [Meta PurpleLlama + Llama Guard](https://github.com/meta-llama/PurpleLlama) Llama Guard  kho
- [Google Jigsaw Perspective API](https://perspectiveapi.com/) Có nội dung 评分
- [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/) Azure 替代产品
