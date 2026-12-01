# Autotúmenes de servicio: hacer que el motor se ajuste a la hardware y la escala

> El tipo de motor depende del hardware, tamaño y ecosistema, no de la clasificación.**llama.cpp**En el CPU más rápido, el modelo de soporte más amplio, puede controlar completamente la cantidad y el trayecto.**Ollama**适合开发笔记本,一条命令即可安装;由于 Go + CGo + HTTP 序列化,比 llama.cpp 慢约1530%,在类似生产的负载下吞吐量相差 3 倍──**TGI 于 2025 年 12 月 11 日进入维护模式**, después sólo se corrigió la carencia; la capacidad de producción original fue de aproximadamente un 10%, pero en la historia la observabilidad y la integración de HF en el estado de mantenimiento lo convirtieron en un riesgo más alto de la selección a largo plazo, el nuevo proyecto se ha convertido en un proyecto de SGLang o VLLM más estable.**vLLM**Es un sistema de producción de alta calidad de la tecnología de la tecnología de la información.**SGLang**专长是多轮智能体与大量前复用,生产使用超过 400,000 块 GPU,用户包括 xAI, LinkedIn, Cursor, Oracle, GCP, Azure, AWS, 硬件约束:CPU 优先 → llama.cpp;AMD, 或非 NVIDIA → vLLM 是支持最完善的路径,TRT-LLM 仅限于 NVIDIA.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，引擎决策树遍历器）
**Prerequisites:** 阶段 17 中所有涉及引擎的课程（04、06、07、09、18）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 根据硬件(CPU、AMD、NVIDIA Hopper、Blackwell) ̊规模(1、100、10,000 usuarios) y工作负载(通用聊天、智能体、长上下文) seleccionar el motor。
- 指出 2026 年 TGI 的维护模式状态,始于 2025 年 12 月 11 日,并解释为什么新项目应倾向于vLLM或SGLang──
- Descripción de la situación de la transformación de los sistemas de seguridad entre las fases de desarrollo, pre-emisión y producción de flujo de agua, incluidos los GGUF y los safetensores.
- 解释为什么CPU 优先指向 llama.cpp,而AMD 排除TRT-LLM──

## 问题(El problema)

团队 lanzó un nuevo proyecto de LLM de autosuficiencia ⋅ un ingeniero recomendó a Ollama, otro recomendó a VLLM, tercer pregunta ⋅ ¿TGI no es de uso inmediato? ⋅

2026 应根据决策树选择:先硬件,再规模,最后工作负载── un evento concreto del año 2025, es decir, TGI entró en el modo de mantenimiento el 11 de diciembre, cambió el modelo de mantenimiento de nuevos proyectos──

## 概念(El concepto)

### Los cinco motores)

| 引擎 | 最适合 | 说明 |
|--------|----------|-------|
| **llama.cpp** | CPU、边缘、最少依赖、最广模型支持 | CPU 上最快，完全控制 |
| **Ollama** | 开发笔记本、单用户、一条命令安装 | 比 llama.cpp 慢 15–30%，生产吞吐量相差 3 倍 |
| **TGI** | HF 生态、受监管行业 | **2025 年 12 月 11 日进入维护模式** |
| **vLLM** | 通用生产、100 以上用户 | 广泛适用的生产默认项；v0.15.1 于 2026 年 2 月发布 |
| **SGLang** | 多轮智能体、大量前缀复用 | 生产使用超过 400,000 块 GPU |

### Antes de la decisión de hardware

**CPU 优先**→ llama.cpp──Ollama también puede usar, pero más lento──otros motores en la CPU arriba no tienen competencia──

**AMD GPU**→ vLLM es el camino más perfecto, respalda AMD ROCm──SGLang también se puede usar──TRT-LLM 限定 NVIDIA, por lo tanto excluye──

**NVIDIA Hopper（H100 / H200）**→ vLLM、SGLang o TRT-LLM──三者都处于第一梯队──

**NVIDIA Blackwell（B200 / GB200）**→ TRT-LLM 吞吐量领先 (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés)

**Apple Silicon（M 系列）**→ llama.cpp(Metal) ――Ollama ha realizado un envase en su interior.

### • la decisión de segunda escala)

**1 名用户或本地开发**→ Ollama。一条命令,几秒内生成首词元。

**10–100 名用户或小团队**→ 单 GPU vLLM。

**100–10k 名用户或生产环境**→ vLLM producción-estaca (阶段 17 · 18) o SGLang。

**10k 以上用户或企业环境**→ VLLM producción-estaca + 分离式服务(阶段 17 · 17) + LMCache(阶段 17 · 18)。

### Última decisión según la carga de trabajo (Third decision)

**通用聊天或问答**→ vLLM 作为广泛适用的默认项胜出──

**多轮智能体，包括工具、规划、记忆**→ SGLang 的 RadixAttention(阶段 17 · 06)占优──

**大量前缀复用的 RAG**→ SGLang。

**代码生成**→ VLLM 足足好,SGLang 在缓存方面略优──

**长上下文（128K+）**→ vLLM 加分块预填充, o SGLang 加分层 KV──

### TGI 维护模式陷(La trampa de mantenimiento de TGI)

Hugging Face TGI entró en el modelo de mantenimiento el 11 de diciembre de 2025, después de sólo reparar las carencias.

El nuevo proyecto de 2026 no debería ser elegido como opción TGI.

### 流水线模式(El patrón de la tubería)

开发(Ollama)→ 预发布(llama.cpp)→ 生产(vLLM)。 cada motor acepta diferentes derechos de peso formato:llama.cpp Familia utiliza GGUF, GPU  motores con HF safetensores, por lo tanto, entre etapas puede necesitar un formato de cambio.

### Ollama's注意事项 (Cuidado de Ollama)

Ollama  muy adecuado para el desarrollo, pero no para la producción compartida: Go HTTP 序列化增加开销,并发管理比 vLLM 简单,OpenTelemetry 支持也落后──应在它擅长的单用户、一条命令场景使用它,共享服务则转换为 vLLM──

### Autotestado y administrado es una decisión separada)

阶段 17 · 01(托管超大规模云) 和 · 02(推理平台)介绍托管。本课假设你已经决定自托管──理由包括数据留留、自定义微调、规模化后的总拥有成本,以及托管服务没有需要领域模型──

### 应记住的数字(Números que debes recordar)

- TGI 维护模式:2025 年 12 月 11 日。
- VLLM v0.15.1:2026 年 2 月,PyTorch 2.10, apoyar Blackwell SM120。
- SGLang Producción de tamaño: más de 400.000 bloques de GPU.
- Ollama y llama.cpp: lenta 1530%, producción carga bajo la diferencia de 3 倍──

```figure
data-parallel
```

## 动手使用(Use It)

`code/main.py`Es el factor de decisión: para determinar el hardware, la escala y la carga de trabajo, seleccionar el motor y explicar las razones.

## 交付成果(Envío)

本课产 出  `outputs/skill-engine-picker.md`                                                                                                                                                                                                                                                              

## 练习(Ejercicios)

1. Con tu hardware, tamaño, carga de trabajo y trabajo`code/main.py`¿La salida está en línea?
2. ¿Qué motor debería elegir? ¿Por qué no elegir TRT-LLM?
3. 团队 porque                                                                                                                                                                                                                                                             
4. ¿Qué cambios han ocurrido en la producción, la calificación, la configuración y la observabilidad de Ollama?
5. RAG 产品的P99 前长度为8K,跨租户复用率高──选择引擎,并与阶段 17 · 11 和 18组合──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [AI Made Tools：2026 年 vLLM、Ollama、llama.cpp、TGI 对比](https://www.aimadetools.com/blog/vllm-vs-ollama-vs-llamacpp-vs-tgi/)
- [Morph：2026 年 llama.cpp 与 Ollama 对比](https://www.morphllm.com/comparisons/llama-cpp-vs-ollama)
- [n1n.ai：LLM 推理引擎全面对比](https://explore.n1n.ai/blog/llm-inference-engine-comparison-vllm-tgi-tensorrt-sglang-2026-03-13)
- [PremAI：2026 年十大 vLLM 替代方案](https://blog.premai.io/10-best-vllm-alternatives-for-llm-inference-in-production-2026/)
- [TGI 维护公告](https://github.com/huggingface/text-generation-inference): publicación de la información.
- [vLLM v0.15.1 发布说明](https://github.com/vllm-project/vllm/releases)
