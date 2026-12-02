# Autotúbal Serviço Seleção:让引擎匹配硬件与规模(Self-Hosted Serving Selection  Correspondência do motor com o hardware e escala)

> O tipo de motor depende do hardware, tamanho e ambiente, e não da classificação.**llama.cpp**Em CPU, mais rápido, modelo de suporte mais amplo, total controle de quantização e de linha.**Ollama**适合开发笔记本,一条命令即可安装;由于 Go + CGo + HTTP 序列化, em comparação com llama.cpp 慢约1530%, em comparação com produção de carga, a diferença de 3 倍.**TGI 于 2025 年 12 月 11 日进入维护模式**, depois apenas corrigir a falha; a capacidade de produção original é de cerca de 10% mais lenta do que a VLLM, mas a observabilidade e o estado de conservação do HF são os principais na história.**vLLM**É comum a produção em linha, v0.15.1 ((2026 年 2 月) aumentar PyTorch 2.10、RTX Blackwell SM120 和 H200 优化──**SGLang**专长是多轮智能体与大量前复用,生产使用超过400,000块 GPU,用户包括 xAI、LinkedIn、Cursor、Oracle、GCP、Azure、AWS。硬件约束:CPU 优先 → llama.cpp;AMD 或非 NVIDIA → vLLM 是支持最完善的路径,TRT-LLM 仅限NVIDIA。2026年流水线模式为开发 Ollama,预发用 llama.cpp,生产用 vLLM 或 SGLang。 motores aceita diferentes potência formato:llama.cpp

**Type:** Learn
**Languages:** Python, TypeScript（标准库，引擎决策树遍历器）
**Prerequisites:** 阶段 17 中所有涉及引擎的课程（04、06、07、09、18）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- 根据硬件(CPU、AMD、NVIDIA Hopper、Blackwell) ̊规模(1、100、10,000用户) 和工作负载(通用聊天、智能体、长上下文) 选择引擎──
- 指出 2026 年 TGI 的维护模式状态,始始于 2025 年 12 月 11 日,并解释为什么新项目应倾向于vLLM或SGLang──
- Descrição do desenvolvimento, pré-emissão, produção e fluxo de água, incluindo a posição de transformação entre as fases GGUF até os safetensores.
- Explicação de por que a CPU é a prioridade para a llama.cpp, e a AMD exclui a TRT-LLM.

## 问题(O problema)

团队 lançou um novo projeto de LLM autônomo.  Um engenheiro recomenda Ollama, outro recomenda VLLM, terceiro pergunta  TGI não é de uso imediato?                                                                                                                                                                                                                                                                           

2026 应根据决策树选择:先硬件,再规模,最后工作负载──2025                                                                                                                                                                                                                                                   

## 概念(O conceito)

### Os cinco motores)

| 引擎 | 最适合 | 说明 |
|--------|----------|-------|
| **llama.cpp** | CPU、边缘、最少依赖、最广模型支持 | CPU 上最快，完全控制 |
| **Ollama** | 开发笔记本、单用户、一条命令安装 | 比 llama.cpp 慢 15–30%，生产吞吐量相差 3 倍 |
| **TGI** | HF 生态、受监管行业 | **2025 年 12 月 11 日进入维护模式** |
| **vLLM** | 通用生产、100 以上用户 | 广泛适用的生产默认项；v0.15.1 于 2026 年 2 月发布 |
| **SGLang** | 多轮智能体、大量前缀复用 | 生产使用超过 400,000 块 GPU |

### Antes de decidirem sobre hardware (decisão inicial)

**CPU 优先**→ llama.cpp──Ollama também pode usar, mas mais lentamente── outros motores na CPU acima não têm competência──

**AMD GPU**→ vLLM é o caminho mais perfeito, apoiando AMD ROCm。SGLang também disponível。TRT-LLM 限定 NVIDIA, portanto excluído。

**NVIDIA Hopper（H100 / H200）**→ vLLM、SGLang OR TRT-LLM──三者都处于第一梯队──

**NVIDIA Blackwell（B200 / GB200）**→ TRT-LLM 吞吐量领先(阶段 17 · 07),vLLM 和 SGLang 紧随其后。

**Apple Silicon（M 系列）**→ llama.cpp(Metal) ・ Ollama foi fechada sobre ele

### • "Desejos de segunda escala"

**1 名用户或本地开发**→ Ollama。一条命令,几秒内生成首词元。

**10–100 名用户或小团队**→ 单 GPU vLLM。

**100–10k 名用户或生产环境**→ vLLM produção-stack ((阶段 17 · 18)

**10k 以上用户或企业环境**→ VLLM produção-pilha + 分离式服务(阶段 17 · 17) + LMCache(阶段 17 · 18)。

### Última decisão de trabalho (Third decision)

**通用聊天或问答**→ vLLM 作为广泛适用默认项胜出──

**多轮智能体，包括工具、规划、记忆**→ SGLang 的 RadixAttention(阶段 17 · 06)占优──

**大量前缀复用的 RAG**→ SGLang。

**代码生成**→ VLLM 足足好,SGLang 在缓存方面略优──

**长上下文（128K+）**→ vLLM 加分块预填充,或 SGLang 加分层 KV──

### TGI 维护模式陷(A armadilha de manutenção TGI)

Hugging Face TGI entrou em 2025 em 12 de janeiro de 11 dias em um modelo de manutenção, depois apenas reparou as falhas.

O novo projeto de 2026 não deve ser um projecto de TGI.

### 流水线模式(O padrão do oleoduto)

开发(Ollama)→ 预发布(llama.cpp)→ 生产(vLLM)。 cada motor aceita diferentes权重格式:llama.cpp Família com GGUF, GPU  motores com HF safetensores, portanto, entre fases pode ser necessário formato de conversão。

### Ollama's注意事项(Ollama aviso)

Ollama  muito adequado para desenvolvimento, mas não adequado para produção compartilhada: Go HTTP 序列化增加开销,并发管理比 vLLM 简单,OpenTelemetry 支持也落后──应在它擅长的单用户、一条命令场景使用它,共享服务则转换为 vLLM──

### Autotestamento e gestão é outra decisão (auto-hosting vs. managed é uma decisão separada)

阶段 17 · 01(托管超大规模云) 和 · 02(推理平台)介绍托管。本课假设你已经决定自托管──理由包括数据留留、自定义微调、规模化后的总拥有成本,以及托管服务没有需要领域模型──

### 应记住的数字 (números que você deve lembrar)

- TGI 维护模式:2025 年 12 月 11 日。
- VLLM v0.15.1:2026 年 2 月,PyTorch 2.10, suportar Blackwell SM120。
- SGLang Produção de tamanho: mais de 400.000 blocos de GPU.
- Ollama e llama.cpp: lenta 1530%, produção carga baixo相相差 3 倍──

```figure
data-parallel
```

## 动手使用(Use It)

`code/main.py`É um processo de decisão: dado hardware, tamanho e carga de trabalho, seleção de motores e explicação de razões.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-engine-picker.md`                                                                                                                                                                                                                                                              

## 练习(Exercícios)

1. Com o teu hardware, tamanho, carga de trabalho`code/main.py`O que é que o produto é?
2. Infraestrutura tem 12 blocos H100 e 8 blocos AMD MI300X, que motor é que se deve escolher?
3. 团队因为我们熟悉它而想在2026年使用TGI──论证迁移的理由──
4. De Ollama  desenvolvimento migração para vLLM Produção, quantização, configuração e observabilidade que mudança?
5. RAG productos P99  前長度为8K,跨租户复用率高──选择引擎,并与阶段 17 · 11 和 18 组合──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [AI Made Tools：2026 年 vLLM、Ollama、llama.cpp、TGI 对比](https://www.aimadetools.com/blog/vllm-vs-ollama-vs-llamacpp-vs-tgi/)
- [Morph：2026 年 llama.cpp 与 Ollama 对比](https://www.morphllm.com/comparisons/llama-cpp-vs-ollama)
- [n1n.ai：LLM 推理引擎全面对比](https://explore.n1n.ai/blog/llm-inference-engine-comparison-vllm-tgi-tensorrt-sglang-2026-03-13)
- [PremAI：2026 年十大 vLLM 替代方案](https://blog.premai.io/10-best-vllm-alternatives-for-llm-inference-in-production-2026/)
- [TGI 维护公告](https://github.com/huggingface/text-generation-inference): publicação de notas:
- [vLLM v0.15.1 发布说明](https://github.com/vllm-project/vllm/releases)
