# Qwen-VL família与动态率视频(Qwen-VL Família e Dinâmica-FPS Video)

> Qwen-VL Família inclui Qwen-VL(2023)、Qwen2-VL(2024)、Qwen2.5-VL(2025)、Qwen3-VL(2025), é o modelo de linguagem visual aberta mais influente de 2026 ̇ Cada geração tomou uma escolha de arquitetura decisiva, outros membros do ecossistema aberta em 12 meses seguiram: através do M-RoPE ̇ alcançar a resolução do ecossistema original ̇ alcançar o tempo absoluto para a taxa de mudança de tempo ̇ atenção das janelas no ViT, bem como o formato de saída de inteligência estruturada ̇ Até o Qwen3-VL ̇, o programa está estável: receber o código de entrada de 2D-Ro-ViT com alta largura de entrada, através do MLP ̇ OESPE ̇ adaptar o código de entrada de imagens para o QPE ̇ um grande formato de linguagem ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇

**Type:** Learn
**Languages:** Python, TypeScript（标准库，M-RoPE 编码器 + 动态 FPS 采样器）
**Prerequisites:** 阶段 12 · 06（分块打包，Patch-n'-pack）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 計算 M-RoPE's three axis rotation ((( tempo、 altitude、 largura), explicação por que os três eixos são inexistentes.
- Por fim, o número de palavras que são utilizadas para o teste de eventos é o número de palavras que são utilizadas para o teste de eventos.
- 按顺序说出Qwen-VL's Four Generation Upgrades及各自带来的能力──
- 接入 Qwen2.5 VL 式 JSON 智能体输出格式, de VLM 回答中解析结构化工具调用──

## 问题(O problema)

Qwen-VL 于 2023 年 8 月发布,直接回应 LLaVA-1.5 和 BLIP-2──Qwen 团队针对三个缺口:分辨率、视频、结构化输出──

Resolução:LLaVA-1.5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

视频:Video-LLaMA 堆叠逐编码器,再送进LLM── é adequado para um curta-metragem, mas não é adequado para o eixo de tempo em si próprio.

Strukturizado output:LLaVA 输出自由文本,而智能体需要 JSON──Qwen-VL 使用显式 JSON 输出格式训练,包括作为文本的边界框坐标──

Qwen-VL Cada geração se expandiu em uma dessas três direções.

## 概念(O conceito)

### Qwen-VL(2023 年 8 月)

Primeiro uso de primeira geração OpenCLIP ViT-bigG/14 编码器(2.5B 参数) 兼容 LLama's Q-Former(1 步、256 查询)

- 448x448 de resolução, então aberto VLM nível mais avançado no meio.
- Segundo o site oficial da empresa, o grupo de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa em pesquisa em pesquisa de pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa
- Desde o início, adotou o chinês + inglês em vários idiomas.

O primeiro é o primeiro, que foi lançado em outubro de 2015.

### Qwen2-VL(2024 年 9 月):M-RoPE 与原生分辨率(Qwen2-VL (september 2024)  M-RoPE e resolução nativa)

Qwen2-VL Utilizando original vivo 编码器取代固定分辨率 + Q-Former 系统── principais variações:

- Origem de vida: Resolução: ViT  aceitar H、W 可被 28 整除的任意图像(图像块 14,空间合并 2 倍) ・1120x672 图像(40x24 合并图像块) gerar 960 个视觉词元──无需缩放、分块或缩略图──
- M-RoPE (多模态 RoPE) 』, cada palavra em movimento (t, h, w), em vez de um formato.
- MLP 投影器── eliminar Q-Former,对合并后的图像块词元使用两层 MLP──
- 动态 FPS 视频──默认按1-2 FPS 采样,但模型接受任意数──

Resultado:Qwen2-VL-7B em vários modelos alcançou o GPT-4o 水平, e a DocVQA superou-o 94.5 para 88.4)

### Qwen2.5-VL(2025 年 2 月):动态 FPS + 绝对时间(Qwen2.5-VL (Fevereiro 2025)  FPS dinâmico + tempo absoluto)

Qwen2.5 VL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

- 位置 ID 中的绝对时间 (绝对时间)                                                                                                                                                                                                                                                         
- 动态 FPS──缓慢画面使用 1 FPS,动作使用 4+ FPS──由用户或训练者选择,M-RoPE 随之适配──
- ViT 窗口注意力 (Pantena atenção) 』空间注意力限制在窗内 (Pantena atenção) 』块内局部), para aumentar a produção; cada cada divisão executar a atenção da sala inteira。
- 显式 JSON 输出格式──使用工具调用数据训练:{\" ferramenta\": \"clique\", \"cords\": [380, 220]}──开箱即可用于智能体──
- MRoPE-v2 缩放──位置随最大输入尺寸缩放,使10分钟视频不会超出频率范围──

基准方面:Qwen2.5-VL-72B 在多数视频基准上超过GPT-4o,在文档上达到Gemini 2.0 水平,并创下开放模型GUI 依关联最佳水平(ScreenSpot 准确率 84%,GPT-4o 为 38%)

### Qwen3-VL(2025 年 11 月)

Qwen3-VL é um aumento de nível de integração e não de reconstrução: maior rede LLM 骨干网络 (Qwen3-72B) 、 maior treinamento dados 、 melhor OCR, bem como o modelo de pensamento Qwen3  que trouxe mais fortes raciocínios.

A conclusão do esquema é: até 2025, a estrutura Qwen-VL está estabilizada.

### M-RoPE 的数学形式(M-RoPE matematicamente)

经典 RoPE 使用成对坐标,按位置 `m`旋转维度为 `d`            `q`- Não .

```math
\begin{aligned}
q_{\text{rot}}[2i] &= q[2i] \cos(m \theta_i) - q[2i+1] \sin(m \theta_i) \\
q_{\text{rot}}[2i+1] &= q[2i] \sin(m \theta_i) + q[2i+1] \cos(m \theta_i) \\
\theta_i &= 10000^{-2i/d}
\end{aligned}
```

M-RoPE vai esconder dimensões divididas em três secções.`d = 96`, tempo, altura, largura de cada um distribuir 32 dimensões. Cada divisão de acordo com a sua própria posição de rotação.`R_t(5)`- Não.`R_h(10)`- Não.`R_w(20)`- Não.

文本词元使用 `t = text_index, h = 0, w = 0`(或某种归一化选择) manter兼容; vídeos使用 `t = frame_time, h = row, w = col`;单张图像使用 `t = 0`- Não.

优势是相同的位置编码无需分支代码或不同位置表,就能处理文本、图像和视频──

### 动态 FPS 采样逻辑(Lógica de amostragem dinâmica-FPS)

给定时长为 `T`秒的视频,以及目标词元预算 `B`- Não .

1. 计算可承担的最大FPS:`fps_max = B / (T * tokens_per_frame)`- Não.
2. De`{1, 2, 4, 8}`选择满足  escolher o que é preciso`fps <= fps_max`O objetivo é o FPS.
3. Se o movimento é maior (ou o usuário é mais exigente), escolha mais FPS; se o movimento é menor, escolha mais baixo.
4. Para determinar o FPS 均采样, baseado em cada 以秒单位时间设置其M-RoPE 时间 ID──

Qwen2.5-VL em treinamento ocultamente aprender essa lógica;`fps`参数控制──60 秒动作片段,4 FPS, por  81 词元 = 19440 词元,32k 上下文可以容纳──

### 结构化智能体输出(output agente estruturado)

Qwen2.5 VL de inteligência corpo treinamento especificamente dirigido a ferramentas estruturadas:

```
{
  "tool": "mouse_click",
  "coords": [1024, 512],
  "button": "left",
  "modifier": null
}
```

解析是确定性的:对模型输出执行 JSON.parse──相比之下,自由文本点击 (1024, 512)需要正则表达式和歧义处理──该转变使Qwen2.5VL的ScreenSpot 分数从Qwen2-VL的 55% 跃升至84%.──

```figure
mm-mrope-axes
```

## 实际应用(Use It)

`code/main.py`实现:

- Para mistura de texto, imagem e vídeo, a sequência de pacotes calcula a posição M-RoPE.
- 动态 FPS 采样器:给定 (durada, orçamento, nível de movimento), seleccionar FPS 并输出时间──
- 玩具 Qwen2.5-VL JSON 输出解析器,处理带坐标字段的工具调用答──

运行它,再把 5 分钟视频的固定 FPS 换成动态 FPS,体会差异──

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-qwen-vl-pipeline-designer.md`△ dado determinado vídeo tarefa ((monitoring、智能体、动作识别、无障碍), ele produz Qwen2.5VL 配置(预算、FPS 策略、窗口注意力标志、智能体输出模式) e atraso estimativa。

## 练习(Exercícios)

1. Para calcular a posição (t=3, h=5, w=7) do bloco de imagem, usando a dimensão oculta 48( por secção 16, base para a tensão de 10000) M-RoPE 旋转──给出每区段前三对坐标的旋转角──

2. 10 minutos de segurança de vídeo em 1 FPS.

3. Por 30 segundos 网球回合、30 segundos食谱演示、30 segundos UI 智能体录像选择 FPS──根据动态 FPS 逻辑分别说明理由──

4. Qwen2.5VL  completamente eliminar Q-Former──Why Simple MLP em 2025 válido, e em 2023 não?

5. Para fazer isso, você deve usar o código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| M-RoPE | “多模态 RoPE” | 三维旋转位置嵌入，在隐藏维度中划分时间、高度、宽度区段 |
| 动态 FPS（Dynamic FPS） | “智能采样” | 根据运动、时长和词元预算逐视频选择帧采样率 |
| 绝对时间编码（Absolute time encoding） | “时间对齐的 M-RoPE” | 根据每帧的时间戳设置时间位置 ID，让模型看到实际秒数而非帧索引，且不增加额外词元 |
| 窗口注意力（Window attention） | “局部注意力” | 将空间自注意力限制在小窗口以提速，定期加入全局注意力 |
| 结构化智能体输出（Structured agent output） | “JSON 模式” | 通过训练数据监督，让 VLM 输出包含坐标和工具名的可解析 JSON |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 逐请求控制参数，限制总像素数，从而限制词元数 |
| 依据关联（Grounding） | “指出它” | 将边界框坐标作为文本词元输出，从 Qwen-VL v1 起使用 |

## 延伸阅读(Ler mais)

- [Bai 等人：Qwen-VL（arXiv:2308.12966）](https://arxiv.org/abs/2308.12966)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Qwen 团队：Qwen3-VL（arXiv:2511.21631）](https://arxiv.org/abs/2511.21631)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
