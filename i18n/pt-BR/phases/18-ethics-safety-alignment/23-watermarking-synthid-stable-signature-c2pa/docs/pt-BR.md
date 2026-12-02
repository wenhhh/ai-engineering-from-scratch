# 水印(marcação de água)  SynthID、Signature Stable、C2PA

> O sistema de rastreamento de origem de conteúdo gerado pela AI em 2026 foi criado pelo Google DeepMind em agosto de 2023. O sistema de rastreamento de origem de conteúdo gerado pela AI em 2026 foi lançado pela Google. O sistema de rastreamento de origem de conteúdo gerado pela AI em 2026 foi lançado pela Google DeepMind em agosto de 2024. O sistema de rastreamento de conteúdo gerado pela AI em 2026 foi lançado pela Gemini 3 Pro em novembro de 2024. O sistema de rastreamento de conteúdo gerado pela AI em 2026 foi lançado pela Gemini 3 Pro em novembro de 2025. O sistema de rastreamento de conteúdo gerado pela AI em 2026 foi lançado pela Gemini 3 Pro. O sistema de rastreamento de conteúdo gerado pela AI em 2026 foi lançado pela Google. O sistema de rastreamento de conteúdo gerado pela Google DeepMind em agosto de 2023 foi lançado pela Gemini + Veo. O sistema de rastreamento de conteúdo gerado pela Gemini + Veo. O sistema de ferramentas gerado pela Gemini + Veo. O sistema de ferramenta gerado pela Gemini 3 Pro em outubro de 2024 foi lançado pela Gemini 3 Pro em novembro de 2025. O sistema de rastreamento de conteúdo gerado pela Gemini 3 Pro. O sistema de dados gerado pela Gemini 3 Pro foi lançado pela Gemini 3 Pro. O sistema de rastreamento de conteúdo gerado por Geminado por Geminado por Geminado por Gemin 3 Pro. O sistema de conteúdo gerado por Geminado em 2026 foi lançado pela Gemini 3 Pro. O sistema de conteúdo gerado por Gemini 3 Pro foi lançado em agosto de 2026 em agosto de 2024. O sistema de 2026 foi lançado pela Google DeepMind em agosto de 2023 para imprimir de imagens e videogames de imagens e vídeo e vídeo em formato de imagens em formato de imagens em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem

**Type:** Build
**Languages:** Python, TypeScript (stdlib, token-watermark embed + detect)
**Prerequisites:** 阶段 10 · 04（采样（sampling））、阶段 01 · 09（信息论（information theory））
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 说明词元级水印(Token-Level Watermarking,SynthID-text 风格), bem como o mecanismo pelo qual ele pode ser verificado―
- Explicar a assinatura estável, bem como o ataque de 2024 para a sua remoção.
- 陈述C2PA's role, bem como por que é associado à água.
- Explicar as limitações fundamentais: sinal dependente do modelo, face à roubáscidade do tempo de reescrever, bem como manter o ataque de significado.

## 问题(O problema)

20232024 ano, profundidade falsificação (deepfakes) com a IA produzido conteúdo em grande escala para entrar em política e consumo cenário. A água imprensa foi apresentada como fonte técnica sinal: em produção de marcado de conteúdo, depois de reexame.

## 核心概念 (O conceito)

### 文本水印(Texto Marcação de água,SynthID-texto 风格)

O mecanismo que Kirchenbauer e outros propuseram em 2023 para ser produzido pelo Google é o seguinte:

1. Em cada passo de resolução, para os primeiros K 个词元 se faz hash, será o expressão falsa arbitrariamente dividido em 绿色和红色集合.
2. Para logitos do conjunto verde, adicionando δ, fazendo a amostra se desviar para o conjunto verde.
3. O número de palavras verdes no texto em inglês será maior do que o esperado em qualquer situação.

检测时,重新对每一个前进行哈希,统计生成文本中的绿色词元,并计算 z 分数(Z-Score) ――有水印文本的 z 分数 >0,人类文本则 ~0──

Sua natureza inclui:
- 读者难以察觉,因为 δ 足够小,质量损失很轻微──
- 掌握词表划分函数即可检测──
- Não resiste ao seu erro.

SynthID-text 于2024 年 10 月通过 Google's Responsible GenAI Toolkit 开源──

### Sinatura estável (图像) (Stable Signature)

Fernandez e outros autores do ICCV 2023 论文 通过微调潜在扩散解码器,使每张生成图像都嵌在潜在表征中固定二进制消息――检测时,使用神经解码器从潜在表征解码――对剪切后仅剩10% 内容图像,在 FPR<1e-6 时,检出率 >90%――

A assinatura estável de maio de 2024 não está estável (arXiv:2405.07145) indica que o micro-moduleador pode manter a qualidade da imagem e simultaneamente remover a impressão de água.

### SynthID 统一检测器(2025 年 11 月)

Com o lançamento do Tesourador de Multimédia Gemini 3 Pro, através de uma API de leitura de texto, imagens, áudio e vídeo, o SynthID sinal unificou o recurso de rastreamento de origem do Google.

### C2PA

内容来源与真实性联盟 (Coalition for Content Provenance and Authenticity) elaborou a adoção de signos de código-fonte, capaz de revelar mudanças em dados, ver C2PA 2.2 说明文档(2025);; C2PA 清单(Manifest) declaração de origem de registro, incluindo quem criou, quando criou e passou por mudanças, e usando a assinatura de chave do criador;;

É um "computador de água".
- Os dados podem ser desligados, mas a impressão não é fácil de desligar.
- O seu conteúdo é rico, pode conter uma cadeia de fontes completa;
- C2PA depende da adoção da plataforma;

Google em Busca, Anúncios e Relações Sobre esta imagem

### 局限(Limitações)

- **依赖特定模型（Model-Specific）。**SynthID para ativar o modelo de SynthID para gerar conteúdo adicione-se a água. Não é ativado o conteúdo gerado pelo modelo de SynthID não terá essa água, portanto, não há sinais de SynthID para não provar o conteúdo real.
- **改写（Paraphrase）。**文本水印不能在保持语义的改写后保留──
- **变换攻击（Transformation Attacks）。**ArXiv:2508.20228(2025) demonstrou manter ataques de significado, capaz de destruir o texto e muitas imagens de água-impressão.
- **微调移除（Fine-Tune Removal）。**De acordo com a assinatura estável não está estável, os micro-moduos gerados podem ser transferidos para a assinatura.

### 欧盟人工智能法案第 50 条(Lei da UE sobre IA Artigo 50)

O Código de Transparência (Code de Transparência) foi publicado em 12 de 2025, em 2 de março de 2026, segundo o documento.[欧盟委员会状态页面](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content)O código ainda é um projecto, o horário pode mudar, o que exige a adopção de medidas técnicas acima mencionadas.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

Seção 2223                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

```figure
an-watermark-greenlist
```

## 动手使用(Use It)

`code/main.py`Construir um brinquedo texto de água. 词元是整数 0.N-1;带水印的采样偏向哈希定义的绿色集合――检测机计算绿色词元的 z 分数―― você pode observar a situação de exame no texto de 1000 词元, ver como modificar o texto para danificar o sinal, e medir a taxa de erro no texto humano―

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-provenance-audit.md` A Comissão Europeia, em nome da Comissão Europeia, propõe que a Comissão adopte um programa de investigação e de investigação sobre a utilização de tecnologias de informação e de informação, que visa a melhorar a qualidade de vida dos consumidores e a qualidade de vida dos consumidores.

## 练习(Exercícios)

1. 运行 `code/main.py` Relatório de 1000 palavras geradas por textos e de textos escritos por humanos, e determina 95% de taxa de erro de informação abaixo do valor de confiança ♦

2. 实现 um reescrever ataque, substituir 30% dos palavras para o mesmo significado, então re-medir z 分数──

3. 阅读 Kirchenbauer 等人 2023 论文第 6节中关于鲁棒性内容──为什么改写会使文本水印失效,而图像水印经受剪裁?

4. Design a adopção de SynthID-text + C2PA 元データ的部署──descrever a cadeia de origem que o consumidor vê,并分別指出各组件的一种失效模式──

5. O resultado da assinatura estável não está estável indica que a micro-modularidade removerá imagens de água.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| SynthID | “Google 的水印” | 跨模态来源信号，覆盖文本、图像、音频和视频 |
| 词元水印（Token Watermark） | “Kirchenbauer 式” | 通过有偏采样嵌入的文本水印，可用绿色词元 z 分数检测 |
| Stable Signature | “图像水印” | 通过微调解码器嵌入的水印，发表于 ICCV 2023 |
| C2PA | “元数据标准” | 采用密码学签名、能够显露篡改的来源元数据 |
| 改写鲁棒性（Paraphrase Robustness） | “换种说法会不会破坏它” | 文本水印的一项性质，目前仍有限 |
| 微调移除（Fine-Tune Removal） | “对抗性去水印” | 通过微调解码器移除图像水印的攻击 |
| 跨模态检测器（Cross-Modal Detector） | “统一 SynthID” | 2025 年 11 月推出的跨模态统一 API |

## 延伸阅读(Ler mais)

- [Kirchenbauer 等 —《大语言模型的水印》（ICML 2023，arXiv:2301.10226）](https://arxiv.org/abs/2301.10226) 词元水印机
- [Fernandez 等 — Stable Signature（ICCV 2023，arXiv:2303.15435）](https://arxiv.org/abs/2303.15435) 图像水印论文
- [《Stable Signature 并不稳定》（arXiv:2405.07145）](https://arxiv.org/abs/2405.07145) 移除攻击
- [Google DeepMind — SynthID](https://deepmind.google/models/synthid/) 跨模态水印
- [C2PA 2.2 说明文档（2025）](https://c2pa.org/specifications/specifications/2.2/explainer/Explainer.html) 元数据标准
