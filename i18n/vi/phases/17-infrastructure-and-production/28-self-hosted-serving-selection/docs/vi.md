# tự托管服务选型:让引擎匹配硬件与规模(Sự lưu trữ lựa chọn dịch vụ  Đơn vị phù hợp với phần cứng và quy mô)

> 引擎选择型取决于硬件、规模和生态,而不是看排行榜──2026 年,llama.cpp、Ollama、vLLM、SGLang 四种引擎主导自托管推理,TGI 则进入维护模式而落后──**llama.cpp**Trong CPU nhanh nhất, mô hình hỗ trợ rộng nhất, có thể kiểm soát hoàn toàn quy mô và đường dây.**Ollama**适合开发笔记本,一条命令即可安装;由于 Go + CGo + HTTP 序列化,比 llama.cpp 慢约1530%,在类似生产的负载下吞吐量相差 3倍──**TGI 于 2025 年 12 月 11 日进入维护模式**, sau đó chỉ sửa chữa thiếu sót; dung lượng ban đầu chậm hơn vLLM khoảng 10%, nhưng trong lịch sử khả quan và HF sinh thái tích hợp dẫn đầu.**vLLM**Đây là sản phẩm tiêu chuẩn phổ biến, v0.15.1(2026 年 2 月) tăng PyTorch 2.10、RTX Blackwell SM120 和 H200 优化──**SGLang**专长是多轮智能体与大量前复用,生产使用超过400,000块 GPU,用户包括xAI,LinkedIn,Cursor,Oracle,GCP,Azure,AWS,硬件约束:CPU 优先 → llama.cpp;AMD,GPU 支持最完善的路径,TRT-LLM 限 NVIDIA.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，引擎决策树遍历器）
**Prerequisites:** 阶段 17 中所有涉及引擎的课程（04、06、07、09、18）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 根据硬件(CPU、AMD、NVIDIA Hopper、Blackwell) 、规模(1、100、10,000用户) và工作负载(通用聊天、智能体、长上下文) chọn引擎。
- 指出 2026 năm TGI's维护模式状态,始于2025年12月11日,并解释为什么新项目应倾向于vLLM或SGLang。
- Mô tả: phát triển, dự xuất, sản xuất dòng nước, bao gồm các giai đoạn giữa GGUF đến các máy cảm biến an toàn
- 解释 tại sao CPU  ưu tiên  hướng tới llama.cpp, còn AMD  loại trừ TRT-LLM。

## 问题(Vấn đề)

团队 bắt đầu một dự án LLM tự quản mới ⋅ một kỹ sư đề nghị Ollama, một khác đề nghị vLLM, một thứ ba hỏi TGI không phải là một hộp ngay lập tức?

2026 年应按决策树选择:先硬件,再规模,最后工作负载── Một sự kiện cụ thể của năm 2025, tức là TGI vào ngày 11 tháng 12 vào mô hình bảo trì, đã thay đổi các tùy chọn tiêu chuẩn cho các dự án mới──

## 概念(The Concept)

### 5 động cơ)

| 引擎 | 最适合 | 说明 |
|--------|----------|-------|
| **llama.cpp** | CPU、边缘、最少依赖、最广模型支持 | CPU 上最快，完全控制 |
| **Ollama** | 开发笔记本、单用户、一条命令安装 | 比 llama.cpp 慢 15–30%，生产吞吐量相差 3 倍 |
| **TGI** | HF 生态、受监管行业 | **2025 年 12 月 11 日进入维护模式** |
| **vLLM** | 通用生产、100 以上用户 | 广泛适用的生产默认项；v0.15.1 于 2026 年 2 月发布 |
| **SGLang** | 多轮智能体、大量前缀复用 | 生产使用超过 400,000 块 GPU |

### 先按硬件决策 (Phán quyết đầu tiên về phần cứng)

**CPU 优先**→ llama.cpp。Ollama cũng có thể sử dụng, nhưng chậm hơn。 các động cơ khác trên CPU đều không có sức cạnh tranh。

**AMD GPU**→ vLLM là hỗ trợ đường bộ hoàn hảo nhất, hỗ trợ AMD ROCm。SGLang cũng có thể sử dụng。TRT-LLM 限定 NVIDIA, do đó loại trừ。

**NVIDIA Hopper（H100 / H200）**→ vLLM、SGLang hoặc TRT-LLM──三者都处于第一梯队──

**NVIDIA Blackwell（B200 / GB200）**→ TRT-LLM 吞吐量领先(阶段 17 · 07),vLLM 和 SGLang 紧随其后。

**Apple Silicon（M 系列）**→ llama.cpp(Metal) ・ Ollama đối với nó đã được đóng gói。

### Định quyết định quy mô lần thứ hai

**1 名用户或本地开发**→ Ollama。一条命令,几秒内生成首词元。

**10–100 名用户或小团队**→ 单 GPU vLLM。

**100–10k 名用户或生产环境**→ vLLM sản xuất-phép ((阶段 17 · 18) hoặc SGLang。

**10k 以上用户或企业环境**→ vLLM sản xuất-phép + 分离式服务(阶段 17 · 17) + LMCache(阶段 17 · 18)。

### Cuối cùng theo số lượng quyết định

**通用聊天或问答**→ vLLM 作为广泛适用的默认项胜出──

**多轮智能体，包括工具、规划、记忆**→ SGLang 的 RadixAttention(阶段 17 · 06)占优──

**大量前缀复用的 RAG**→ SGLang。

**代码生成**→ vLLM 足够好,SGLang trong缓存方面略优──

**长上下文（128K+）**→ vLLM 加分块预填充, hoặc SGLang 加分层 KV。

### TGI 维护模式陷(Tạmạm phục vụ TGI)

Hugging Face TGI vào năm 2025 vào mô hình bảo trì, sau đó chỉ sửa chữa các thiếu sót.

Các dự án mới của năm 2026 không nên được chọn lựa TGI.

### 流水线模式(Mô hình đường ống)

开发(Ollama)→ 预发布(llama.cpp)→ 生产(vLLM)。 mọi động cơ chấp nhận khác biệt权重格式:llama.cpp Gia đình sử dụng GGUF,GPU  động cơ sử dụng HF an toàn, do đó giai đoạn giữa có thể cần chuyển đổi格式──

### Ollama's注意事项(Ollama cảnh báo)

Ollama  rất thích hợp để phát triển, nhưng không thích hợp để chia sẻ sản xuất:Go HTTP 序列化增加开销,并发管理比 vLLM 简单,OpenTelemetry 支持也落后──应在它擅长的单用户、一条命令场景使用它,共享服务则转换为 vLLM──

### 自托管与托管是另一项决策(Tự quản lý vs tự quản lý là một quyết định riêng biệt)

阶段 17 · 01(托管超大规模云) 和 · 02(推理平台)介绍托管。本课假设你已经决定自托管──理由包括数据留留、自定义微调、规模化后的总拥有成本,以及托管服务没有需要领域模型──

### 应记住的数字(Các con số bạn nên nhớ)

- TGI 维护模式:2025 年 12 月 11 日。
- VLLM v0.15.1:2026 年 2 月,PyTorch 2.10, hỗ trợ Blackwell SM120。
- SGLang 生产规模: hơn 400.000 khối GPU.
- Hỗn độ phân tích của Ollama với llama.cpp:慢 1530%, sản xuất tải xuống相差 3 倍。

```figure
data-parallel
```

## 动手使用(Tận dụng nó)

`code/main.py`                                                                                                                                                                                                                                                              

## 交付成果(Ship It)

本课产 出 `outputs/skill-engine-picker.md` Nó dựa trên một hệ thống lựa chọn,并编写 kế hoạch di chuyển

## 练习(Các bài tập)

1. Sử dụng phần cứng của bạn, kích thước, tải trọng vận hành`code/main.py`◊ Xuất khẩu phù hợp với trực giác?
2. Cơ sở hạ tầng có 12 khối H100 và 8 khối AMD MI300X, nên chọn động cơ nào? Tại sao không chọn TRT-LLM?
3. 团队 vì chúng ta quen thuộc với nó và nghĩ rằng trong năm 2026 sử dụng TGI.
4. Từ Ollama  phát triển chuyển đến vLLM khi sản xuất, định lượng, cấu hình và khả quan có những thay đổi gì?
5. Các sản phẩm của RAG P99 trước độ dài là 8K, tỷ lệ tái sử dụng trên thuê nhà cao.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| llama.cpp | “CPU 上的那个” | 模型支持最广，CPU 上最快 |
| Ollama | “笔记本上的那个” | 一条命令安装，开发级吞吐量 |
| TGI | “HF 的服务引擎” | 自 2025 年 12 月起进入维护模式 |
| vLLM | “默认项” | 2026 年广泛适用的生产基准 |
| SGLang | “智能体专用的那个” | 大量前缀复用、RadixAttention |
| TRT-LLM | “限定 NVIDIA” | Blackwell 吞吐量领先，仅支持 NVIDIA |
| GGUF | “llama.cpp 格式” | 打包的 K-quant 变体 |
| Production-stack | “vLLM K8s” | 阶段 17 · 18 的参考部署 |
| 流水线模式（Pipeline pattern） | “开发→预发布→生产” | Ollama → llama.cpp → vLLM，各引擎权重格式不同 |

## 延伸阅读(Vì tiếp tục đọc)

- [AI Made Tools：2026 年 vLLM、Ollama、llama.cpp、TGI 对比](https://www.aimadetools.com/blog/vllm-vs-ollama-vs-llamacpp-vs-tgi/)
- [Morph：2026 年 llama.cpp 与 Ollama 对比](https://www.morphllm.com/comparisons/llama-cpp-vs-ollama)
- [n1n.ai：LLM 推理引擎全面对比](https://explore.n1n.ai/blog/llm-inference-engine-comparison-vllm-tgi-tensorrt-sglang-2026-03-13)
- [PremAI：2026 年十大 vLLM 替代方案](https://blog.premai.io/10-best-vllm-alternatives-for-llm-inference-in-production-2026/)
- [TGI 维护公告](https://github.com/huggingface/text-generation-inference): phát hành thông báo:
- [vLLM v0.15.1 发布说明](https://github.com/vllm-project/vllm/releases)
