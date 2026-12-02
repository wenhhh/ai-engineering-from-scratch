# 边缘推理(Edge Inference):Apple Neural Engine、Qualcomm Hexagon、WebGPU/WebLLM、Jetson

> 边缘的核心约束是内存带宽,而非计算. Mobil DRAM为 50-90 GB/s,数据中心 HBM3 超过 2-3 TB/s,相差为 30-50 倍. 解码受内存带宽限制,因此差具有决定性. 2026年格局分为四类:Apple M4/A18 Neural Engine 峰值 38 TOPS,统一内存免于 CPUNPU 拷贝; Qualcomm Snapdragon Xunder Elite / 8 Gen 4 Hexagon 达到 45 TOLL; WebGPU + WebB块M M3 Max 上运行 Llama 3.1 8B Q4 约41 tok/s,原生 için 70-80%, GitHub 星标 约 17.6k 兼容 API 约 70-75% 移动 AG 覆盖; SuperJetT NFP NFP NFP N N N N N N N N N N N N  N                                                                                                                                      

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化带宽受限解码模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 09（生产量化，Production Quantization）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 解释移动 LLM 推理为何受内存带宽限制,计算能力为何其次──
- 列出四类边缘目标:Apple ANE、Qualcomm Hexagon、WebGPU/WebLLM、NVIDIA Jetson,各自用例匹配──
- 指出 2026 yıl WebGPU 覆盖缺口:Firefox Android 仍在追赶,以及 Safari iOS 26 已落地──
- Ardından, bu konudaki tüm hedefler, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelişe, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir araya geleceğeceği, bir gün, bir gün olacak.

## 问题背景 (Problem)

客户要一个端侧聊天机器人:语音优先、默认保护隐私、支持离线── MacBook Pro M3 Max 上,Llama 3.1 8B Q4 约55 tok/s,可接受;iPhone 16 Pro 上同模型仅3 tok/s,可接受;Snapdragon 8 Gen 3 中端 Android 上为7 tok/s;Chrome Android v121+ 网页浏览器中,设备依据为4-8 tok/s──

吞吐量差异 (TNT) nakli sorun değil, genişlik farkı, ölçüm biçimi ve kullanıcı alanı NPU'yu ziyaret edemezliği 共同作用──2026 yılının kenarında düşünülmesi dört farklı sorundur, dört farklı çözüm gerektirir──

## 核心概念(Köncept)

### 带宽才是真正上限 (Bandwidth gerçek tavan)

解码每生成一个词元,都读取完整权重──7B Q4 模型为3.5 GB,以50 GB/s 读取需要70 ms,理论上限约14 tok/s;高端移动DRAM 90 GB/s 时,上限约25 tok/s──在这个限制下,增加计算能力也无济于事──

HBM3 以 3 TB/s 读取 同样 3.5 GB sadece 1.2 ms, 限830 tok/s──模型与权重相同,内存子系统不同──

### Apple Sinir Motoru ((M4 / A18)

- Maksimum 38 TOPS,统一内存(Yönlü bellek) CPU'yu ANE ile birlikte kullanın, hiç kopyası yok.
- 通過Core ML与编译后的 `.mlmodel`模型访问,或通过 PyTorch 使用金属性能 shaders(MPS) 』
- llama.cpp Metal 后端 MPS kullanmak,而非直接使用 ANE;原生 ANE 需要 Core ML 转换。
- 2026 yıl iOS 应用最佳实践路径:Core ML,INT4 权重 + FP16 激活──

### Qualcomm Hexagon(Snapdragon X Elite / 8 Gen 4)

- En yüksek 45 TOPS, SoC'de CPU 、 GPU                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
- QNN(Qualcomm Neural Network)SDK ve AI Hub 提供 PyTorch/ONNX 转换──
- AI Hub, ilk sınıf teslimat olarak Llama 3.2'yi sağlayacak.

### Intel / AMD NPU(Lunar Lake、Ryzen AI 300)

- 40-50 TOPS── software落后于Apple/Qualcomm,OpenVINO在改进中,但仍小众──
- En uygun Windows ARM  yardımcı yardımcı uygulama, ayrıca AMD / Intel  desktop original yaşamında kendi öncelikli deneyimleri sağlayabilir.

### WebGPU + WebLLM

- WebGPU ile  hesaplama  色器在浏览器运行模型,无需安装──
- M3 Max 上 Llama 3.1 8B Q4 yaklaşık 41 tok/s, aynı son doğuştan olan enerjinin yaklaşık %70-80%-i.
- WebLLM 17.6k GitHub 星标, OpenAI 兼容 JS API, Apache 2.0 kullanıyor
- 2026 yıl kapsamı:Chrome Android v121+、 resmi olarak kullanılabilir Safari iOS 26,Firefox Android  halen takip edilmektedir; genel mobil kapsamı yaklaşık 70-75%。

### NVIDIA Jetson ailesi

- Orin Nano Super 8GB 可容纳 Llama 3.2 3B、Phi-3,词元速度良好──
- AGX Orin  通过 vLLM 运行 gpt-oss-20b,约40 tok/s
- Thor / T4000(JetPack 7.1) performansı AGX Orin'in iki katı, EAGLE-3 ve NVFP4'i destekler.
- TensorRT Edge-LLM(2026) EAGLE-3'yi destekler 推测解码、NVFP4 权重、分块预填充,将数据中心优化移至边缘──

### Her hedef için ölçüm seçimi)

| 目标 | 格式 | 说明 |
|--------|--------|-------|
| Apple ANE | INT4 权重 + FP16 激活 | Core ML 转换路径 |
| Qualcomm Hexagon | QNN INT8 / INT4 | AI Hub 转换器 |
| WebGPU / WebLLM | Q4 MLC (q4f16_1) | 使用 `mlc_llm convert_weight` 加编译后的 `.wasm`，不支持 GGUF |
| Jetson Orin Nano | Q4 GGUF 或 TRT-LLM INT4 | 受内存带宽限制 |
| Jetson AGX / Thor | NVFP4 + FP8 KV | Edge-LLM 路径 |

### 边缘长上下文陷(Konuçta uzun bağlamlı tuzak)

Llama 3.1'in 128K'sı, 8 GB RAM'ın telefon üzerinde 4 GB modelinin 32K's sözleşmesinin 2 GB KV'si, depolama ve işletim sistemi açılışında bulunmaktadır.

### 语音是最具吸引力的应用(Ses katil uygulamadır)

语音智能体对延迟敏感,首词元要求 <500 ms。本地推理完全消除网络延迟,结合语音转文字,例如能在边缘运行的 Whisper Turbo 变体,就形成生产质量的语音循环──

### 应记住的数值 (Hatırlamalısın)

- Apple M4 / A18 ANE:38 TOPS
- Qualcomm Hexagon SD X Elite:45 TOPS
- WebLLM M3 Max:Llama 3.1 8B Q4 约41 tok/s──
- AGX Orin: VLLM 运行 gpt-oss-20b 约40 tok/s
- Veri merkezi ve kenar genişlik farkı: 30-50 倍
- WebGPU 移动覆盖率約70-75%,Firefox Android 落后──

```figure
edge-bandwidth-pipe
```

## 实际应用(Use It)

`code/main.py`BANED limit formülü ile gerçek test tabanı ile karşılaştırıldığında, her kenarın hedeflerinin teorik çözümü ile birlikte, hangi kısımların genişliğe göre değil, hesaplama şeklinde yapılandırıldığını belirtir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-edge-target-picker.md` Platformlara göre  iOS/Android/Browser/Jetson)  Model及延迟和内存预算,  Seçim biçimi ve dönüşüm 流水线

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊Snapdragon 8 Gen 3 带宽约77GB/s,计算 7B Q4 解码上限,与实测 6-8 tok/s比较,运行时效率如何?
2. Android WebGPU  Chrome v121+ gerektirir. Eski tarayıcı tasarım geri dönüş programı için, aynı OpenAI 兼容 API'nin servis端ünü kullanın.
3. iOS uygulaması 4K gerektirir. Hangi model/format birleştirme iPhone 16'nun 4 GB'dan daha düşük akıcı belleğini sağlayabilir?
4. Jetson AGX Orin 运行 gpt-oss-20b 为40 tok/s,Jetson Nano sadece 3B 产品同时支持两者,如何统一推理?
5. 论证WebLLM  2026 yılında üretimi ,引用覆盖率、性能与Firefox Android 缺口──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [2026 年端侧 LLM 现状](https://v-chandra.github.io/on-device-llms/)Şekil ve temel
- [NVIDIA Jetson 边缘 AI](https://developer.nvidia.com/blog/getting-started-with-edge-ai-on-nvidia-jetson-llms-vlms-and-foundation-models-for-robotics/):Orin / AGX / Thor。
- [NVIDIA TensorRT Edge-LLM 介绍](https://developer.nvidia.com/blog/accelerating-llm-and-vlm-inference-for-automotive-and-robotics-with-nvidia-tensorrt-edge-llm/):2026 边缘移植公告──
- [WebLLM 论文（arXiv:2412.15803）](https://arxiv.org/html/2412.15803v2): tasarım与基准──
- [Apple Core ML 文档](https://developer.apple.com/documentation/coreml)Yeni hayatı değiştirmek için.
- [Qualcomm AI Hub 模型平台](https://aihub.qualcomm.com/):为 Hexagon 预转换的模型──
