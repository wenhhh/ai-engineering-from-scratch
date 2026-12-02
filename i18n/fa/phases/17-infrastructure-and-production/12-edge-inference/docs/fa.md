# 边缘推理(Edge Inference): موتور عصبی اپل٬ کوالکم هکساگون٬ وب جی پی یو/ویب ایل ایم٬ جتسون

> 边缘的核心约束是内存带宽,而非计算. DRAM متحرک为 50-90 GB/s,数据中心 HBM3 超过 2-3 TB/s,相差 30-50 倍. 解码受内存带宽限制,因此差具有决定性. 截图2026年格局分为四类: اپل M4/A18 عصب محرک 峰值 38 TOPS,统一内存免于 CPUNPU 拷贝; Qualcomm Snapdragon Xunder Elite / 8 Gen 4 Hexagon 达到 45 TOLL; WebGPU + WebM در M3 Max 运行 Llama 3.1 8B Q4 约 41 توک/s,为原生有70-80%,为 17.6k GitHub 星标 约 兼容 API 约 70-75% 移动覆盖 AG; 超级JetV NFP NFP NFP N N N N N N N N N N N N N N N N N  N                                                                                                                           

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化带宽受限解码模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 09（生产量化，Production Quantization）
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- 解释移动 LLM 推理为何受内存带宽限制,计算能力为何其次――
- 列出四类边缘目标:Apple ANE、Qualcomm Hexagon、WebGPU/WebLLM、NVIDIA Jetson, مطابق با موارد مورد استفاده خود
- 指出 2026 سال WebGPU 覆盖缺口:فایرفاکس اندروید 仍在追赶,以及萨фари iOS 26 已落地──
- برای هر هدف انتخاب شکل:ANE از هسته ML INT4 + FP16 √ Hexagon از QNN INT8/INT4 √ براؤزر WebGPU Q4 √ Jetson Thor از NVFP4 √

## 问题背景 (مشکل)

客户要一个端侧聊天机器人:语音优先、默认保护隐私、支持离线。 در MacBook Pro M3 Max 上,Llama 3.1 8B Q4 约 55 توک/س, قابل قبول;iPhone 16 Pro 上同型号仅3 توک/س,无法接受;Snapdragon 8 Gen 3 中端 Android 上为7 توک/s;Chrome Android v121+ در وبگپ یو مرورگر,根据设备为4-8 توک/س.

 تفاوت تخلیه­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­ی­

## 核心概念 (تصوری)

### 带宽才是真正上限 (بندباید سقف واقعی است)

解码每生成一个词元,都读取完整权重──7B Q4 模型为3.5GB,以50GB/s 读取需要70 ms,理论上限约14tok/s;高端移动DRAM 90GB/s 时,上限约25tok/s──在这个限制下,增加计算能力也无济于事──

مرکز داده HBM3 以 3 TB/s 读取 同样 3.5 GB فقط نیاز به 1.2 ms,上限 830 tok/s──模型与权重相同,内存子系统不同──

### موتور عصبی اپل ((M4 / A18)

- حداکثر 38 توپس،统一内存(یگانه حافظه) اجازه دهید CPU با ANE با اشتراک استفاده, بدون کپی
- 通过 Core ML و 编译后的`.mlmodel`模型访问, یا از طریق PyTorch استفاده از Shaders عملکرد فلزی ((MPS) 』
- llama.cpp Metal 后端 استفاده از MPS،而非 استفاده مستقیم از ANE;原生 ANE 需要 Core ML 转换。
- 2026 سال iOS 应用最佳实践路径:Core ML,INT4 权重 + FP16 激活──

### کوالکم هکسگون ((اسنپ دراگون ایکس ایلیت / 8 جن 4)

- حداکثر 45 تاپس، با CPU ٬ GPU ٬ در سوسیو، اما از قلمرو حافظه مستقل٬
- QNN(Qualcomm Neural Network)SDK و AI Hub 提供 PyTorch/ONNX 转换。
- AI Hub خواهد گفت وگو مدل Llama 3.2 Phi 3 به عنوان اولین تحویل ارائه شده است

### اینتل / AMD NPU ((لunar lake、Ryzen AI 300)

- 40-50 TOPS── نرم افزارها در Apple/Qualcomm، OpenVINO در حال بهبود هستند، اما هنوز هم تعداد کمی دارد──
- بهترین مناسب برای ویندوز ARM  کمک کننده اپلیکیشن، همچنین می تواند در AMD / Intel 桌面原生 ارائه تجربیات اولویت خود را

### WebGPU + WebLLM

- 通过 WebGPU 计算着色器在浏览器运行模型,无需安装──
- M3 Max 上 Llama 3.1 8B Q4 约 41 توک/س، حدود 70-80% از نفس نوع اصلی زندگی است.
- WebLLM دارای 17.6k GitHub 星标, ارائه OpenAI 兼容 JS API, با استفاده از Apache 2.0
- 2026 سال پوشش:Chrome Android v121+、 رسمی در دسترس Safari iOS 26,Firefox Android  هنوز در پی است؛ کل پوشش موبایل حدود 70-75%。

### خانواده NVIDIA Jetson

- Orin Nano Super 8GB قابل گنجانشی Llama 3.2 3B、Phi-3,词元速度良好。
- AGX Orin 通过 vLLM 运行 gpt-oss-20b، حدود 40 توک/س
- Thor / T4000(JetPack 7.1) عملکرد برای AGX Orin دو برابر است، پشتیبانی از EAGLE-3 و NVFP4。
- TensorRT Edge-LLM(2026) پشتیبانی از EAGLE-3 推测解码、NVFP4 权重、分块预填充,将数据中心优化转到边缘──

### انتخاب اندازه گیری هر هدف)

| 目标 | 格式 | 说明 |
|--------|--------|-------|
| Apple ANE | INT4 权重 + FP16 激活 | Core ML 转换路径 |
| Qualcomm Hexagon | QNN INT8 / INT4 | AI Hub 转换器 |
| WebGPU / WebLLM | Q4 MLC (q4f16_1) | 使用 `mlc_llm convert_weight` 加编译后的 `.wasm`，不支持 GGUF |
| Jetson Orin Nano | Q4 GGUF 或 TRT-LLM INT4 | 受内存带宽限制 |
| Jetson AGX / Thor | NVFP4 + FP8 KV | Edge-LLM 路径 |

### 边缘长上下文陷(فنگ طولانی در کناره)

128K از Llama 3.1 بالا و پایین زیر این بخش در مرکز داده ها است. 8 GB RAM در دستگاه های موبایل، 4 GB مدل، 32K کلمات 2 GB KV ذخیره سازی، سیستم عامل افتتاح و اضافه شده در ذخیره سازی کمبود.

### 语音是最具吸引力的应用 (تصاویر)

语音智能体对延迟敏感,首词元要求 <500 ms。本地推理完全消除网络延迟,结合语音转文字,例如能在边缘运行的语音轮变体,就形成生产质量的语音循环。

### 应记住的数值 (عدد هایی که باید به یاد داشته باشید)

- اپل M4 / A18 ANE:38 TOPS
- کوالکم هکسگون اس دی ایکس الیت:45 توپس
- WebLLM M3 Max:لاما 3.1 8B Q4 约41 توک/س
- AGX Orin: از طریق vLLM 运行 gpt-oss-20b 约40 توک/س
- فاصله بین مرکز داده و مرز: 30-50 برابر
- WebGPU 移动覆盖约 70-75%,Firefox Android 落后──

```figure
edge-bandwidth-pipe
```

## 实际应用(استفاده کنید)

`code/main.py`بر اساس فورمول محدودیت های برد، در مقایسه با محدودیت های اصلی، مشخص می شود که کدام یک از آنها برد و نه شکل گیری های ساختاری است.

## 交付成果(باده اش)

本课产 出 `outputs/skill-edge-target-picker.md` بر اساس سیستم عامل (iOS/Android/浏览器/Jetson) 模型及延迟和内存预算,选择量化格式与转换流水线──

## تمرینات

1. 运行 `code/main.py`✿Snapdragon 8 Gen 3 带宽约77GB/s,计算 7B Q4 解码上限,与实测 6-8 توک/s比较,运行时效率如何?
2. اندروید وب جی پی یو  نیاز به کروم v121+。 برای طراحی مجدد برنامه قدیمی مرورگر، با استفاده از همان OpenAI 兼容 API 服务端。
3. iOS  اپلیکیشن نیاز به 4K  上下文流式响应. کدام مدل/格式组合 می تواند باعث شود که حافظه فعال آیفون 16 کمتر از 4 GB باشد؟
4. Jetson AGX Orin 运行 gpt-oss-20b 为40 توک/س، Jetson Nano فقط می تواند 3B٬ محصولات را همزمان پشتیبانی کند، چگونه یکپارچه سازی را انجام دهد؟
5. 论证WebLLM در سال 2026 آیا تولید就绪,引用覆盖率、性能与Firefox Android 缺口

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ANE | “Apple 神经网络引擎” | M 系列、A 系列端侧 NPU，统一内存 |
| Hexagon | “Qualcomm NPU” | Snapdragon NPU，通过 QNN SDK 访问 |
| WebGPU | “浏览器 GPU” | W3C 标准化浏览器 GPU API，2026 年 Chrome/Safari 支持 |
| WebLLM | “浏览器 LLM 运行时” | MLC-LLM 项目，Apache 2.0，OpenAI 兼容 JS |
| Jetson | “NVIDIA 边缘平台” | Orin Nano / AGX / Thor / T4000 家族 |
| TRT Edge-LLM | “边缘 TensorRT” | 2026 年 TensorRT-LLM 边缘移植，EAGLE-3 + NVFP4 |
| 统一内存（Unified memory） | “共享池” | CPU 与 NPU 看到同一 RAM，没有拷贝开销 |
| 带宽受限（Bandwidth-bound） | “内存限制” | 解码受权重读取字节/秒限制 |
| Core ML | “Apple 转换框架” | Apple 的 ANE 原生模型框架 |
| QNN | “Qualcomm 技术栈” | Qualcomm Neural Network SDK |

## 延伸阅读( ادامه مطلب)

- [2026 年端侧 LLM 现状](https://v-chandra.github.io/on-device-llms/): طرح و پایه
- [NVIDIA Jetson 边缘 AI](https://developer.nvidia.com/blog/getting-started-with-edge-ai-on-nvidia-jetson-llms-vlms-and-foundation-models-for-robotics/): اورين / AGX / تور
- [NVIDIA TensorRT Edge-LLM 介绍](https://developer.nvidia.com/blog/accelerating-llm-and-vlm-inference-for-automotive-and-robotics-with-nvidia-tensorrt-edge-llm/):2026 سال کناره گیری
- [WebLLM 论文（arXiv:2412.15803）](https://arxiv.org/html/2412.15803v2)طراحی و پایه
- [Apple Core ML 文档](https://developer.apple.com/documentation/coreml):ANE 原生转换――
- [Qualcomm AI Hub 模型平台](https://aihub.qualcomm.com/):为 شش قاشق 预转换的模型。
