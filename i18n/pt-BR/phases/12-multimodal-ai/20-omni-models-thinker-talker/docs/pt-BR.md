# 全模态模型:Qwen2.5-Omni 与思考器-发声器拆分(Omni Modelos: Qwen2.5-Omni e o Pensador-Falar Split)

> GPT-4o em 2024 apresentação de produto de maio é por isso que tem subversão, não por causa do modelo de fundo, mas porque o modelo é de forma: você via interface de voz, o modelo vê imagens de vídeo, e não até 250ms dentro de um aberto de resposta.

**Type:** Build
**Languages:** Python（标准库，流式流水线延迟模拟器 + 语音活动检测循环）, TypeScript
**Prerequisites:** 阶段 12 · 19（音频大语言模型），阶段 12 · 16（任意模态互转）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- Será o que fazer para que o processo de processamento seja eficaz?
- 逐组件计算对话交互的首音频字节时间 (TTFAB) orçamento
- Descrição de um pensador interno TMRoPE em posição em tempo em linha entre visão, som e texto.
- 列出两种实时对话模式半双工与全双工,并解释语音活动检测(VAD)

## 问题(O problema)

O assistente de voz tem de fazer muitas coisas rapidamente.

1. 听用户──实时语音词元化,通过语音活动检测(VAD) julgar usuário何时说完──
2. Foto: 2 a 4 FPS, entrada, transmissão em pensador
3. 思考──以对话史为条件组织响应──
4. Há um número de usuários que estão em contato com o seu usuário.

Cada passo aumenta o atraso. O requisito de experiência de diálogo sempre retarda < 500ms; abaixo deste valor, o usuário não mais percebe atraso.

Cada componente precisa de tratamento em linha.

## 概念(O conceito)

### 思考器与发声器 (pensador e falante)

Qwen2.5 Omni:

- 思考器:7B-80B 文本生成变换器──接收交错的文本 + 图像 + 音频词元,输出表示要说什么的文本词元──
- 发声器:较小的语音生成变换器(200M-1B) ・・・接收思考器的文本输出词元及近来的语音上下文词元,输出离散语音词元(残差向量量化(Restaur-VQ)索引) ・・・
- 语音解码器:流式波形解码器(SNAC、MoVQGAN 系列),实时将语音词元转换为音频采样。

Esta separação é importante. O pensador deve ser grande o suficiente para fornecer uma boa raciocínio. O vocalista pode ser menor, porque seu trabalho é local: transformar o texto em palavras-chave.

两者并行运行:

1. 思考器输出文本词元 $t_i$- Não.
2. 发声器接收 $t_i$(通過流式方式),输出语音词元 $s_i, s_{i+1}, \ldots, s_{i+k}$- Não.
3. 语音解码器随随随处理语音词元,并输出音频采样──
4. Quando o pensador processar até o texto$t_{i+3}$O aparelho de som já está a funcionar.$t_0, \ldots, t_{i+2}$À frente de um rádio.

### TMRoPE: segundo o tempo em várias posições (TMRoPE  posições multimodal alinhadas com o tempo)

思考器 precisa integrar imagens (por exemplo, em 4 FPS até) 音频( por 50 segundos 到达) e diálogo histórico texto。

TMRoPE para cada palavra distribuir absolutamente tempo──视觉词元在 t=2.3s,音频词元在 t=2.32s, usuário diz停的文本词元在 t=2.35s──旋转位置编码(RoPE) por tempo旋转注意力, modelo vai vê-los acontecer ao mesmo tempo──

É assim que ele diz que você está bem em ter uma infraestrutura de criação: o modelo vai ter o vídeo e o vídeo como um mesmo conceito.

### 流式语音合成(Síntese de fala em streaming)

语音词元必须流式输出──Mini-Omni(Xie 和 Wu,2024) propôs语言模型能够听说,说,并同时以流式方式思考: pensador输出词元与发音机输出词元交错在同一序列中── pensador uma vez determinado o próximo texto,发音机就立即启动──没有批次边界──

Moshi(Défossez 等人,2024 年 10 月) é a implementação aberta mais rápida. A única A100 上 TTFAB é 160ms. A estrutura é uma única câmara de conversão 7B, em troca de saída de texto e palavras-chave, utilizando o seu próprio interior.

### VAD 与轮流发言(VAD e turnos)

语音活动检测在输入侧运行── há dois modos:

- 半双工(Half-duplex): usuário diz,模型听;模型说, usuário听──通过 VAD 静音检测(约200ms)
- O modelo pode dar resposta à sua composição e/ou a sua interrupção.

Qwen2.5 Omni 默认支持半双工,通过静音值轮流发言──全双工需要应用层处理──

### Qwen3-Omni(2025 年 11 月)

É a última versão. Adopta Qwen3-80B 思考器、 maior altavozador e melhorado TMRoPE-v2──延迟接近GPT-4o 的250ms──权重开放──在OmniBench 上与Gemini 2.0 Live 具备竞争力──

### O orçamento de atraso da produção

典型流式交互:

- 麦克风 -> 音频词元:40-80ms。
- 预填充(提示词 + 历史):7B 时 100-200ms,70B 时多得多──
- 首个思考器文本词元:40ms──
- 发声器处理首个文本词元:20ms。
- 首批语音词元确定:40ms。
- O restante é de 30 minutos.
- 语音波形解码: 50-80ms──

总 TTFAB:7B 时 320-490ms,70B 时 600-900ms。质量前沿通常意味着70B+,因此存在前沿模型延迟差距──

### 词元速率计算(Matemática da taxa de toques)

16kHz 语音、50 Hz 基础语音词元 significa que por segundo a saída precisa de 50 语音词元。发声器必须输出 ≥50 tok/s 才能跟上。 Em H100, típico LLM 吞吐量为 30-80 tok/s,小型(200-300M)发声器足够快;7B 发声器则会落后。

É por isso que existem pequenos e especiais, e não o modelo principal.

```figure
l5-thinker-talker
```

## 动手使用(Use It)

`code/main.py`- Não .

- Usar palavras-chave de saída de velocidade de saída de pensador-computador de água-fluxo.
- Para a configuração do modelo de tamanho e de qualidade de produção, calcula-se o TTFAB.
- 演示基于 VAD 静音值的半双工轮流发言──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-omni-streaming-budget.md`△ dado determinado tempo de produtos de voz objetos TTFAB 和功能集合(视觉输入、双语、全双工), escolher Qwen2.5Omni、Qwen3-Omni、Moshi ou Mini-Omni,并确定思考器/发音器规模──

## 练习(Exercícios)

1. 目標 TTFAB 为300ms──采用7B 思考器和300M 发声器,写出每个组件的延迟──

2. Qwen2.5-Omni Utilize TMRoPE。 para usuário em t=1s  começar a falar、摄像头 em t=1.2s 捕捉到手势的提示词,描述模型看的内容──

3. O modelo de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação de formação

4. 阅读Moshi 论文第 4 节──descrever o modo de separação do seu coração, bem como por que ele evitou a separação do pensador-emotor.

5. 計算吞吐量预算: Para seguir a camada básica de 50 palavras por segundo de 16 kHz 语音, o emitente deve produzir palavras muito rápido?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 思考器（Thinker） | “推理大脑” | 生成要说的内容的大型文本生成变换器 |
| 发声器（Talker） | “生成语音的嘴” | 根据思考器文本生成离散语音词元的小型变换器 |
| TTFAB | “延迟预算” | 首音频字节时间：从用户说话结束到首个音频采样输出 |
| TMRoPE | “时间对齐 RoPE” | 在视觉、音频、文本间使用绝对时间戳的位置编码 |
| 半双工（Half-duplex） | “轮流发言” | 用户与模型交替；VAD 静音检测用户是否说完 |
| 全双工（Full-duplex） | “同时” | 模型可同时说和听；能给出回应性附和 |
| 内心独白（Inner monologue） | “Moshi 分离” | 思考流与发声流交错的单模型设计 |

## 延伸阅读(Ler mais)

- [Xu 等人：Qwen2.5-Omni（arXiv:2503.20215）](https://arxiv.org/abs/2503.20215)
- [Qwen 团队：Qwen3-Omni（arXiv:2509.17765）](https://arxiv.org/html/2509.17765v1)
- [Xie 与 Wu：Mini-Omni（arXiv:2408.16725）](https://arxiv.org/abs/2408.16725)
- [Défossez 等人：Moshi（arXiv:2410.00037）](https://arxiv.org/abs/2410.00037)
- [Zeng 等人：GLM-4-Voice（arXiv:2412.02612）](https://arxiv.org/abs/2412.02612)
