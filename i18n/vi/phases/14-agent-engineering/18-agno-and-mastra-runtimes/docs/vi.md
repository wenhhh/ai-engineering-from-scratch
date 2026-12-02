# 生产智能体运行时:快速实例化与类型化工作流(Tình thức vận hành của đại lý sản xuất  Tốc độ nhanh và dòng công việc được đánh dạng)

> Biết sinh thông minh khi vận hành tối ưu hóa khuôn khổ nguyên mẫu bỏ qua vấn đề: thực thi hóa chi phí, phân loại dòng chảy làm việc và kết nối dịch vụ có thể cung cấp trực tiếp. Hai lựa chọn năm 2026: Agno(Python) theo đuổi thực thi hóa và không trạng thái của các loại thông minh cấp độ nhỏ.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 13（LangGraph）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 识别 Agno's performance objective và các trường hợp ứng dụng
- 列出 Mastra's三种基本构件:智能体 (Tác nhân) 工具 (工具) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流 (Tác dụng) 工作流)
- 解释 tại sao Agno 推 trong sản xuất được áp dụng theo các cuộc họp tổ chức không trạng thái FastAPI 后端。
- 根据技术选择 Agno或 Mastra: dựa trên Python, hoặc dựa trên TypeScript.

## 问题(Vấn đề)

LangGraph、AutoGen、CrewAI phụ thuộc vào một khung hình nặng hơn. Trong thời gian vận hành của mình, chỉ khi một nhóm trong vòng tròn thông minh nhanh sẽ chọn Agno (Python) hoặc Mastra (TypeScript) ⋅Two đều từ bỏ một phần của khung tự mang thành phần để đổi lấy giá, thay đổi tốc độ thực hiện và phù hợp chặt chẽ hơn với công nghệ xung quanh.

## 概念(The Concept)

### Agno(Agno)

- Python 运行时,前身为 Phi-data
- Không có hình ảnh, không có chuỗi, chỉ có Python.
- 文档 cho thấy mục tiêu hiệu suất: Smart body thực tế hóa khoảng 2 微秒, mỗi smart body chiếm khoảng 3.75 KiB trong bộ nhớ, hỗ trợ khoảng 23 nhà cung cấp mô hình.
- 生产路径:按会话组织的无状态 FastAPI 后端――每个请求启动一个新智能体;会话状态存储在数据库――
- Bản gốc hỗ trợ nhiều mô hình (文本、图像、音频、视频、文件) 和智能体式检索增强生成 (Agentic RAG) ⋅

Khi có hàng ngàn cơ thể thông minh trong vòng đời ngắn mỗi giây, những mục tiêu tốc độ này chỉ quan trọng, chẳng hạn như yêu cầu hội tụ hoặc đánh giá dòng nước. Nếu một cơ thể thông minh chạy trong 10 phút, tầm quan trọng của chúng sẽ thấp hơn nhiều.

### Mastra

- TypeScript, dựa trên Vercel AI SDK.
- 三种基本构件:**智能体（Agents）****工具（Tools）**(由 Zod 定义类型)**工作流（Workflows）**
- 统一模型路由器(Unified Model Router): bao gồm 94 家提供商的 3,300 多个模型(2026 年 3 月) 👇
- 组合存储(Composite storage): ký ức、工作流和可观测性可用不同后端; quy mô lớn可观测性场景推 ClickHouse。
- Sử dụng Apache 2.0  giấy phép, nhưng `ee/`Hiện nay sử dụng mã nguồn có thể nhìn thấy của giấy phép doanh nghiệp.
- 提供 Express、Hono、Fastify、Koa 服务器适配器; đối với Next.js 和 Astro 提供一等集成支持──
- 提供用于调试的Mastra Studio(đồng chủ:4111)。
- 1.0  phiên bản phát hành thời gian(2026 年 1 月),GitHub 星标超过 22,000,npm 每周下载量超过 300,000──

### 定位(Tình dung)

两者都不打算成为 LangGraph.

- **语言适配（Language fit）。**Agno hướng tới nhóm chủ nhân Python; Master hướng tới nhóm chủ nhân TypeScript.
- **运行时易用性（Runtime ergonomics）。**Agno 追求接近零开销;Mastra 融入 Vercel 生态。
- **可观测性（Observability）。**两者都集成 Langfuse/Phoenix/Opik (第 24 课), nhưng Mastra Studio là công cụ tự带官方.

###                                                                                                                                                                                                                                                               

- **Agno**:Python 后端、大量短生命周期智能体、严格性能要求、采用FastAPI的团队──
- **Mastra**:TypeScript 后端、Next.js / Vercel 部署、统一的多供应商模型路由、Zod 类型化工具──
- **LangGraph**(第 13 课): Thời gian dài và hình ảnh hiển nhiên quan trọng hơn tốc độ đơn giản.
- **OpenAI / Claude Agent SDK**:希望采用供应商产品化框架时 ((第 1617 课)

### 模式的失效点 ((Khi mô hình này sai)

- **为性能而性能（Perf-for-perf's-sake）。**Mỗi yêu cầu chỉ có một lần làm việc chậm, nhưng vì 2 giây nghe có vẻ không sai và chọn Agno.
- **生态锁定（Ecosystem lock-in）。**Mastra  hướng về Vercel  tập hợp ở Vercel  trên là ưu điểm, trong môi trường khác là thiếu điểm.
- **企业许可证混淆（Enterprise license confusion）。**Mastra của `ee/`Hiện nay chỉ có nguồn gốc có thể nhìn thấy, không phải Apache 2.0.

```figure
wb-runtime-spawn
```

## 动手实现(Construit It)

Bài học này dựa trên sự so sánh, một sản phẩm mã hóa đơn lẻ không thể thể thể hiện đầy đủ hai khung.`code/main.py`Trung ương 并排实验: cùng một bộ quy trình tối thiểu 运行智能体、流式输出、持久化会话实现两次,一次采用Agno 式结构,一次采用Mastra 式结构──

运行:

```
python3 code/main.py
```

Có thể theo dõi hai cấu trúc khác nhau nhưng chức năng tương đương.

## 实际应用( Sử dụng nó)

- **Agno**: cần tốc độ và FastAPI  cấu trúc Python 后端──
- **Mastra**: cần nhiều nhà cung cấp và dòng công việc cấu trúc cơ bản của TypeScript  hậu端.
- 两者都提供官方可观测性子, cũng đều tập hợp Langfuse。

## 交付成果(Ship It)

`outputs/skill-runtime-picker.md`根据技术、延迟预算和运维形态, giữa Agno、Mastra、LangGraph hoặc nhà cung cấp SDK được lựa chọn.

## 练习(Các bài tập)

1. 阅读 Agno 文档――将标准库 ReAct 循环(第01 课) được chuyển đến Agno──
2. 阅读 Mastra 文档――将同一个循环移植到Mastra―― định nghĩa loại công cụ có gì khác biệt: sử dụng Zod và không định nghĩa loại có gì khác biệt?
3. 基准测试: Trong kỹ thuật của bạn中测量智能体实例化延迟── Agno's 2 microsecond có quan trọng đối với tải trọng công việc của bạn không?
4. 设计迁移: Nếu trong khi đó đang hoạt động trong Python CrewAI, chuyển đến Agno sẽ phá hủy gì?
5. 阅读 Mastra của `ee/`许可条款── Những hạn chế nào sẽ ảnh hưởng đến phiên bản mở nguồn分支?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Agno | “快速 Python 智能体” | 按会话组织的无状态智能体运行时 |
| Mastra | “Vercel AI SDK 上的 TypeScript 智能体” | 智能体 + 工具 + 工作流 + 模型路由器 |
| 统一模型路由器（Unified Model Router） | “多提供商访问” | 通过单个客户端访问 94 家提供商的 3,300 多个模型 |
| 组合存储（Composite storage） | “多个后端” | 记忆、工作流、可观测性分别写入不同存储 |
| Mastra Studio | “本地调试器” | 在 localhost:4111 提供用于检查智能体内部状态的界面 |
| 源码可见（Source-available） | “不是开源软件” | 许可证允许阅读源码，但限制商业使用 |

## 延伸阅读(Vì tiếp tục đọc)

- [Agno Agent Framework 文档](https://www.agno.com/agent-framework): performanceobjective、FastAPI 集成
- [Mastra 文档](https://mastra.ai/docs): cơ bản cấu thành, máy chủ, bộ chuyển động
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview)Có một chương trình thay thế
- [Comet Opik](https://www.comet.com/site/products/opik/):Mastra 集成所引用的可观测性比较
