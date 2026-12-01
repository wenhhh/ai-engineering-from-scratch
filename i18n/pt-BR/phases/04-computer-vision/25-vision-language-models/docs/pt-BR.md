# 视觉语言模型:ViT-MLP-LLM 模式(Modelos de Língua de Visão  O padrão ViT-MLP-LLM)

> O projetor irá mapeá-lo para um grande modelo de linguagem, o modelo de linguagem completará seu resto de trabalho.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- descrição da estrutura ViT-MLP-LLM, explicação dos três componentes
- Os resultados da comparação entre Qwen3-VL、InternVL3.5、LLaVA-Next e GLM-4.6V
- Explicar DeepStack: Por que várias camadas de ViT características são mais eficazes para melhorar o gráfico em conjunto do que apenas usar a última camada
- Utilize跨模态错误率(Cross-Modal Error Rate,CMER) medir VLM 幻觉, em produção,并据此采取行动

## 问题(O problema)

CLIP (fase 4 课) fornece espaço de inserção compartilhado para imagens e texto, suficiente para suportar zero tipos de categorias e pesquisas.

视觉语言模型 (Vision-Language Models, VLM) como Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V, vai levar o código de imagens da família CLIP a um modelo de linguagem completo.

Três componentes (ViT, Projector, LLM) constituem um padrão de modelo. Diferentes modelos diferem em relação ao ViT, Projector, LLM, Training Data e a programação.

## 核心概念 (O conceito)

### ViT-MLP-LLM 架构(A arquitetura ViT-MLP-LLM)

```mermaid
flowchart LR
    IMG["图像<br/>(H x W x 3)"] --> ViT["视觉编码器<br/>(ViT, CLIP-L,<br/>SigLIP, DINOv3)"]
    ViT --> FEATS["图像词元<br/>(N, d_vit)"]
    FEATS --> PROJ["投影器<br/>（2–4 层 MLP<br/>或 Q-former）"]
    PROJ --> VTOK["LLM 空间中的<br/>图像词元<br/>(N, d_llm)"]
    TXT["文本提示"] --> TOK["LLM 词元化器"]
    TOK --> TTOK["文本词元<br/>(M, d_llm)"]
    VTOK --> CONCAT["交错排列<br/>或拼接"]
    TTOK --> CONCAT
    CONCAT --> LLM["解码器 LLM<br/>（Qwen3、LLaMA 等）"]
    LLM --> OUT["文本答案"]

    style ViT fill:#dbeafe,stroke:#2563eb
    style PROJ fill:#fef3c7,stroke:#d97706
    style LLM fill:#dcfce7,stroke:#16a34a
```

1. **视觉编码器（Vision Encoder）**: Pre-training ViT, por exemplo CLIP-L/14、SigLIP、DINOv3 或微调变体, gerar imagem blocks词元──
2. **投影器（Projector）**Modulos pequenos, geralmente formados por 24 camadas MLP ou Q-former, vão ser visualizados em uma dimensão de LLM. A maior parte das pequenas modificações ocorrem aqui.
3. **大语言模型（LLM）**O que é um modelo de linguagem que pode ser usado para criar um visual visual?

Os três componentes acima são praticamente treinos. Na prática, os projetores de treinamento geralmente mantêm um visual editor e a maior parte do LLM combinada, utilizando a informação fornecida por bilhões de parâmetros a um custo mais baixo.

### "DeepStack" (Página de fundo)

Normal projeção apenas usando ViT 最后一层──DeepStack(Qwen3-VL) de ViT 多个深度提取并堆叠特征──深层携带高级语义,浅层携带精细空间与纹理信息──将两者都输入 LLM,能弥合图像包含什么语义) 与具体在哪里空间定位)

### 三个训练阶段(Três fases de treinamento)

现代 VLM 分阶段训练:

1. **对齐（Alignment）**O programa de visão e de aprendizagem de vídeo é um programa de visão e aprendizagem de vídeo.
2. **预训练（Pre-training）**O que é o que é o "conhecimento visual" do modelo?
3. **指令微调（Instruction Tuning）**O processo de desenvolvimento de um modelo de linguagem visual-sensível será transformado em um assistente disponível.

Grande parte do nível de baixa posição Adaptação de baixo nível (LoRA)

### 模型家族比较:2026 年初(Modelo comparativo de família (iniço de 2026))

| 模型 | 参数量 | 视觉编码器 | LLM | 上下文 | 优势 |
|-------|--------|----------------|-----|---------|-----------|
| Qwen3-VL-235B-A22B（混合专家（Mixture of Experts，MoE）） | 2350 亿（激活 220 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 通用最先进水平（State of the Art，SOTA）、图形用户界面（Graphical User Interface，GUI）智能体 |
| Qwen3-VL-30B-A3B（MoE） | 300 亿（激活 30 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 较小的 MoE 替代方案 |
| Qwen3-VL-8B（稠密） | 80 亿 | 自定义 ViT | Qwen3 | 128K | 生产默认稠密模型 |
| InternVL3.5-38B | 380 亿 | InternViT-6B | Qwen3 + GPT-OSS | 128K | MMBench / MMVet 表现强 |
| InternVL3.5-241B-A28B | 2410 亿（激活 280 亿） | InternViT-6B | Qwen3 | 128K | 可与 GPT-4o 竞争 |
| LLaVA-Next 72B | 720 亿 | SigLIP | Llama-3 | 32K | 开放、易于微调 |
| GLM-4.6V | 约 700 亿 | 自定义 | GLM | 64K | 开源、光学字符识别（Optical Character Recognition，OCR）能力强 |
| MiniCPM-V-2.6 | 80 亿 | SigLIP | MiniCPM | 32K | 适合边缘部署 |

### 视觉智能体(Agentes visuais)

Qwen3-VL-235B alcançou o desempenho líder global no OSWorld.**视觉智能体（Visual Agents）** Modelo observado, de modo a perceber a interface e a saída de cliques, de entrada, de rolagem, etc.

### 智能体能力与 RoPE 变体(Capacidades agênticas + variantes do RoPE)

VLM 需要知道视频位于**哪个时间点**△Qwen3-VL de tempo de rotação posição embutida**基于文本的时间对齐（Text-based Time Alignment）**, está chegando o momento de definir o tempo de translação do texto em vídeo.`<timestamp 00:32>`- Não, não. - Não, não.

### 对齐问题 (o problema do alinhamento)

Uma crawling datacenter, 12% dos gráficos contém descrições não totalmente baseadas em imagens.

Skywork.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**Para acompanhar esta questão:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

CER superior mostra o modelo confiantemente apresentar imagens incompatíveis com o conteúdo. Em sua implementação, monitorar o CMER não o considera como um indicador de desempenho fundamental de produção, o que reduz a taxa de visão em cerca de 35%.

### Utilize LoRA / QLoRA 微调(Fine-tuning com LoRA / QLoRA)

O número de equipes não é suficiente para reduzir a quantidade total de 700 mil milhões de parâmetros VLM;; para a camada de atenção e o projeto de uso de LoRA(Riga em 1664), ou para a adoção de 4 pistas de base de peso de quantização em baixo ranking adaptado(Quantizada Adaptação de baixo nível,QLoRA), pode ser concluído em um único A100 / H100.

### O raciocínio espacial ainda é fraco)

O VLM em geral tem um valor inferior ao humano. As tarefas de espaço são substituídas por VLM: um modelo de avaliação de pontos-chave ou de posições de profundidade, ou um modelo de teste de geometria de quadros de fronteira.

```figure
v4-vlm-projector
```

## 动手构建(Construir)

### 第 1 步:投影器(Passo 1: O projetor)

Esta é a parte mais comum do treinamento: usar o MLP de 24 camadas de alta diferença de linha.

```python
import torch
import torch.nn as nn


class Projector(nn.Module):
    def __init__(self, vit_dim=768, llm_dim=4096, hidden=4096):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(vit_dim, hidden),
            nn.GELU(),
            nn.Linear(hidden, llm_dim),
        )

    def forward(self, x):
        return self.net(x)
```

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`❖LLM vai cada saída de um texto como um simples.

### 第 2 步:端到端组装 ViT-MLP-LLM(Passo 2: Assemble ViT-MLP-LLM de ponta a ponta)

Abaixo está a estrutura mais simples do VLM.`transformers`, aqui mostra conceitos estruturação.

```python
class MinimalVLM(nn.Module):
    def __init__(self, vit, projector, llm, image_token_id):
        super().__init__()
        self.vit = vit
        self.projector = projector
        self.llm = llm
        self.image_token_id = image_token_id  # placeholder token in text prompt

    def forward(self, image, input_ids, attention_mask):
        # 1. vision features
        vision_tokens = self.vit(image)                     # (B, N_patches, d_vit)
        vision_embeds = self.projector(vision_tokens)       # (B, N_patches, d_llm)

        # 2. text embeddings
        text_embeds = self.llm.get_input_embeddings()(input_ids)  # (B, M, d_llm)

        # 3. replace image placeholder tokens with vision embeds
        merged = self._merge(text_embeds, vision_embeds, input_ids)

        # 4. run LLM
        return self.llm(inputs_embeds=merged, attention_mask=attention_mask)

    def _merge(self, text_embeds, vision_embeds, input_ids):
        out = text_embeds.clone()
        expected = vision_embeds.size(1)
        for b in range(input_ids.size(0)):
            positions = (input_ids[b] == self.image_token_id).nonzero(as_tuple=True)[0]
            if len(positions) != expected:
                raise ValueError(
                    f"batch item {b} has {len(positions)} image tokens but vision_embeds has {expected} patches."
                    " Every sample in the batch must be pre-padded to the same number of image placeholder tokens.")
            out[b, positions] = vision_embeds[b]
        return out
```

文本中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `<image>`占位词元会被真实图像嵌入替换, isto é o mesmo que LLaVA、Qwen-VL 和 InternVL.

### 第 3 步: calcular CMER(Passo 3: cálculo CMER)

Uma espécie de transporte de carga.

```python
import torch.nn.functional as F


def cross_modal_error_rate(image_emb, text_emb, text_confidence, sim_threshold=0.25, conf_threshold=0.8):
    """
    image_emb, text_emb: embeddings of image and generated text (normalised internally)
    text_confidence:     mean per-token probability in [0, 1]
    Returns:             fraction of high-confidence outputs with low image-text alignment
    """
    image_emb = F.normalize(image_emb, dim=-1)
    text_emb = F.normalize(text_emb, dim=-1)
    sim = (image_emb * text_emb).sum(dim=-1)        # cosine similarity
    high_conf_low_sim = (text_confidence > conf_threshold) & (sim < sim_threshold)
    return high_conf_low_sim.float().mean().item()
```

Para a CMER como KPI de produção, por ponto de pontuação, tipo de dica e controle de cliente separado.

### 第 4 步:可运行的玩具 VLM 分类器(Passo 4: Classificador VLM de brinquedos (executável))

演示投影器可训练──输入模拟的ViT特征,通过一个微型LLM 风格词元预测类别──

```python
class ToyVLM(nn.Module):
    def __init__(self, vit_dim=32, llm_dim=64, num_classes=5):
        super().__init__()
        self.projector = Projector(vit_dim, llm_dim, hidden=64)
        self.head = nn.Linear(llm_dim, num_classes)

    def forward(self, vision_tokens):
        projected = self.projector(vision_tokens)
        pooled = projected.mean(dim=1)
        return self.head(pooled)
```

Em características sintéticas e categorias, não são capazes de se adaptar a até 200 passos, o suficiente para demonstrar o modelo de projector eficaz.

## 实际应用(Use It)

O grupo de produção de 2026 utiliza o VLM de três formas:

- **托管 API（Hosted API）**O programa de desenvolvimento de tecnologia de telecomunicações (OEM) é um dos principais instrumentos de desenvolvimento de tecnologia de telecomunicações.
- **开源自托管（Open-source Self-host）**Por aqui .`transformers`和 `vllm`部署 Qwen3-VL 或 InternVL3.5── controle completo, mas o período de entrada anterior é maior──
- **领域微调（Domain Fine-tuning）**:carga Qwen2.5-VL-7B ou LLaVA-1.6-7B, em 5.00050.000 个自定义样本上使用LoRA,通过 `vllm`Ou `TGI`提供服务──

```python
from transformers import AutoProcessor, AutoModelForVision2Seq
import torch
from PIL import Image

model_id = "Qwen/Qwen3-VL-8B-Instruct"
processor = AutoProcessor.from_pretrained(model_id)
model = AutoModelForVision2Seq.from_pretrained(model_id, torch_dtype=torch.bfloat16, device_map="auto")

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": Image.open("plot.png")},
        {"type": "text", "text": "What does this chart show?"},
    ],
}]
inputs = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to("cuda")
generated = model.generate(**inputs, max_new_tokens=256)
answer = processor.decode(generated[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
```

`apply_chat_template`Esconde-se .`<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(Enviá-lo)

本课产出:

- `outputs/prompt-vlm-selector.md`De acordo com a taxa de precisão, a duração e o orçamento, escolha Qwen3-VL, a InternVL3.5, a LLaVA-Next ou a API.
- `outputs/skill-cmer-monitor.md`O código de monitoramento de VLM 端点, contendo o cross-modelo error rate, os dados de cada ponto e o valor de aviso, são gerados.

## 练习(Exercícios)

1. **（简单）**Em VLM aberto arbitrário, executar três dicas para cinco imagens separadas:  é o que é?  número de objetos  descreve o cenário ── artificial irá avaliar cada resposta como correta  parte correta ou existência de ilusão, calculada inicialmente classe CMER proporção────
2. **（中等）**Utilize metas áreas 500 张带描述的图像,以 LoRA(排为 16)
3. **（困难）**A VLM                                                                                                                                                                                                                                                              

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| ViT-MLP-LLM | “VLM 模式” | 视觉编码器、投影器与语言模型，2026 年所有 VLM 的组成 |
| 投影器（Projector） | “桥梁” | 将视觉词元映射到 LLM 嵌入空间的 2–4 层 MLP 或 Q-former |
| DeepStack | “Qwen3-VL 特征技巧” | 堆叠多层次 ViT 特征，而非仅使用最后一层 |
| 图像词元（Image Token） | “<image> 占位符” | 文本流中的特殊词元，由投影后的视觉嵌入替换 |
| 跨模态错误率（Cross-Modal Error Rate，CMER） | “幻觉 KPI” | 当文本置信度高、图文相似度低时升高 |
| 视觉智能体（Visual Agent） | “会点击的 VLM” | 通过工具调用操作 GUI 的 VLM，涵盖 OSWorld、移动端与网页 |
| Q-former | “固定数量词元桥梁” | BLIP-2 风格投影器，生成固定数量的视觉查询词元 |
| 对齐 / 预训练 / 指令微调（Alignment / Pre-training / Instruction Tuning） | “三个阶段” | 标准 VLM 训练流水线 |

## 延伸阅读(Ler mais)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
