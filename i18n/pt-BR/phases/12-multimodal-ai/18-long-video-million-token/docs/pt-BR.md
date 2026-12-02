# 百万词元上下文中的长视频理解(Compreensão de vídeo em milhões de idiomas)

> 1 小时、24 FPS 4K vídeo através de blocos de imagem dividido e embutidos, produzirá cerca de 6 milhões de palavras. 2 小时播客节目的转录文本有约30,000个词. 一部完整的蓝光长片,即使采用强集缩,也有数十万个词. Google's Gemini 1.5 (Março de 2024) lançou esta era com 1.000.000.000 de palavras.

**Type:** Build
**Languages:** Python（标准库，大海捞针模拟器 + 智能体式检索路由器）, TypeScript
**Prerequisites:** 阶段 12 · 17（视频时间词元）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 計算不同率和池化配置 下长视频的视觉词元总数──
- 解释四条扩展路径:直接扩大上下文(Gemini 1.5)、环形注意力(LWM)、词元压缩(LongVILA / Video-XL)、智能体式检索(VideoAgent)。
- Em Precisação e Tarda em comparação com o original em vídeo.
- Por 30 minutos de vídeo design grande mar pesca agulhas teste,并测量特定分钟位置的召回率──

## 问题(O problema)

采用Qwen2.5-VL 大小的图像块,在384 原生分辨率下,单约有729个词元──使用3x3 池化后,每为81个词元──30 分钟片段按1 FPS 采样 = 1800  = 145,800 个词元──2025年开放 VLM 勉强可以处理──若为2 FPS,则有291,600个词元,只有最大的下文才能容纳──

2 小时电影在 1 FPS 下有 583k个词元──它超越了大多数2026年开放模型的范围,需要双子座2.5 Pro或更强的池化──

A partir disso surgiu um caminho de expansão.

## 概念(O conceito)

### 路径 1:直接扩大上下文(Path 1: contexto bruto (Gemini 1.5, Claude Opus))

Usar mais hardware para resolver problemas.

Gemini 1.5 Pro  lançamento                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

工程实现:带储层次结构 (局部 + 全局 + 稀疏) 定制注意力实现,加上混合专家 (MOE) 专家路由,以提高长上下文效率──完整细节未公开,也未开源──

### 路径 2:环形注意力(Path 2: Atenção ao anel (LWM, LongVILA))

O ciclo de atenção será distribuído em longos sequências em todos os circuitos do dispositivo, cada dispositivo guardando um bloco. Cada dispositivo, de acordo com o modelo de ciclo, irá enviar um bloco para o próximo dispositivo, o cálculo local concentra a atenção, assim, alcançar a atenção do ciclo inteiro.

LWM ((Liu 等人,2024) adotou este método para treinar 1M 词元上下文模型── cada dispositivo de memória com o seu segmento de grandeza de expansão, portanto, aumentar o dispositivo de grandeza linearmente expandido sobre a seguinte.

LongVILA(arXiv:2408.10188) vai usar este modelo para VLM──1400 视频、每 192 个词元 = 268k 上下文, usando 8 路并行的环形注意力训练──

### 路径 3:词元压缩(Path 3: Compressão de tokens (Video-XL, LongVA))

Preparação de um processo de compressão em LLM antes de ver a sequência.

Video-XL(arXiv:2409.14485) usar vídeo resumo de palavras: cada um contendo N                                                                                                                                                                                                                                                  

LongVA 通過长上下文迁移技術將 LLM 上下文將從200k 擴展至2M──先在长上下文文文上訓練,再通過共享表示迁移至长上下文视频──

O modelo geralmente sabe o que aconteceu, mas às vezes deixa de ser preciso.

### 路径 4:智能体式检索(Path 4: Recuperação agencial (VideoAgent))

Não vai enviar o vídeo completo para o LLM, mas o vídeo será transformado em um banco de dados, usando o LLM para consultá-lo.

VideoAgente ((arXiv:2403.10517):

1. LLM 阅读问题──
2. LLM Peça ferramentas de pesquisa para encontrar o filme
3. 工具返回匹配片段的时间──
4. LLM  através de VLM 阅读这些片段──
5. LLM  organização de respostas, ou emissão de inquérito posterior.

É assim que o LLM como modelo de inteligência é aplicado em longos vídeos.

### O valor de referência da agulha em um manto de feno)

标准长上下文测试: em cada posição do vídeo, coloque um visual ou um marcador de texto único, e apresente uma pergunta que precisa ser lembrada para responder.

Indicador:不同视频长度和标记位置 下 Recall@k。

Gemini 2.5 Pro obteve >99% 召回率──開啟 72B 模型(Qwen2.5-VL-72B、InternVL3-78B) em 30 minutos, cerca de 85-90%, mais de 60 minutos depois de descer──

Em 2+ horas de vídeo, o VideoAgent pode ser igual ou superior ao modelo original, pois, desde que a ferramenta seja boa o suficiente, o exame pode encontrar a raiz.

### 选择哪条路径(Qual caminho escolher)

对于要求前沿准确率的15 分钟片段:开放 72B + 原生上下文通常可行──选择 Qwen2.5-VL-72B──

对于30分钟至1小时内容:开放方案使用LongVILA或Video-XL;闭源方案使用Gemini 2.5 Pro──质量门很重要,前沿要求应选闭源──

对于2+ 小时内容:使用视频Agent或类似检索模式──也可以先压缩成较小块的摘要,再输入分层摘要──

### Modelo de produção de 2026

 Praticamente, a produção de vídeos é feita através de um mix de programas:

1. Para todo o vídeo execução 动态 率采样 + 强池化( obtém 100k 词元全局表示)
2. Entregue ao 72B VLM.
3. Se o usuário apresentar uma pergunta, para resumo para o índice executar um teste inteligente.

Ele combina o tratamento direto do texto para compreensão geral com o exame de detalhes locais.

```figure
mm-video-token-budget
```

## 动手使用(Use It)

`code/main.py`- Não .

- 計算 率與池化配置下, de 1 分鐘到3 小時視频的词元预算──
- 模拟大海捞针测试: 插入标记,提出问题,计算召回率──
- 包含智能体式检索路由模拟器,选择具体片段送进下游 VLM。

运行预算表,体会规模差距──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-long-video-strategy-planner.md` Dado o tempo e a complexidade de consulta, ele escolhe entre a expansão direta do texto e a compressão e a procura de inteligência, e calcula o esperado atraso e a qualidade.

## 练习(Exercícios)

1. 45 minutos de discurso, 1 FPS, por 1  81 词元── o número total de palavras é quanto?

2. Design Big Sea Claw Test: em primeira minutos inserir o marcador?

3. Em 1 小时视频上比较直接使用上下文的 Qwen2.5-VL-72B(80k 上下文) Com VideoAgent(Claude 3.5 + 检索) ・・・

4. O tempo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo de execução do processo

5. 阅读双子座 1.5 第 5 节 大海捞针测试――论文 Há alguma descoberta sobre a taxa de convocação entre 1M e 10M 词元边界?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接扩大上下文（Brute context） | “只是更多词元” | 将 LLM 上下文扩展到数百万词元，一次处理所有内容 |
| 环形注意力（Ring attention） | “LWM 式并行” | 每台设备保存分块并轮转的分布式注意力模式 |
| 词元压缩（Token compression） | “摘要词元” | 在 LLM 前通过可学习压缩器减少每片段的词元 |
| 大海捞针（Needle-in-haystack） | “NIH 测试” | 在随机位置插入独特标记，测试时要求模型回忆 |
| 智能体式检索（Agentic retrieval） | “LLM 作为查询规划器” | LLM 请求检索工具查找相关片段，通过 VLM 阅读并组织答案 |
| VideoAgent | “视频检索模式” | 典型的智能体式检索设计：问题 -> 工具 -> 片段 -> 答案 |

## 延伸阅读(Ler mais)

- [Gemini 团队：Gemini 1.5（arXiv:2403.05530）](https://arxiv.org/abs/2403.05530)
- [Liu 等人：LWM / RingAttention（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Xue 等人：LongVILA（arXiv:2408.10188）](https://arxiv.org/abs/2408.10188)
- [Shu 等人：Video-XL（arXiv:2409.14485）](https://arxiv.org/abs/2409.14485)
- [Wang 等人：VideoAgent（arXiv:2403.10517）](https://arxiv.org/abs/2403.10517)
