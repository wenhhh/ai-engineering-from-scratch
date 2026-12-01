# 文档与图示理解(Conhecimento de documentos e diagramas)

> 文档不是照片──PDF、科学论文、发票或手写表单单具有布局、表格、图示、脚注、页眉和语义结构,普通图像理解无法捕获这些内容──视觉语言模型(VLM) 之前的技术是流水线:Tesseract 光学字符识别(OCR) + LayoutLMv3 + 表格提取启发式规则──VLM 潮流直接输出结构化标签的免它:Donut(2022) 、Nougat(2023) 、DocLLM(2023) ⋅ Até 2026 ano, a prática da frente é que 将页面图像以 2576px 原生分辨率输入 Claude Opus 4.7,解构标签随之而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而.

**Type:** Build
**Languages:** Python（标准库，布局感知文档解析器骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 5（自然语言处理）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 解释文档 AI's三个时代:OCR 流水线、免OCR、VLM 原生──
- 描述 LayoutLMv3 的三种输入流:文本、布局(边界框)、图像块,以及统一掩码──
- Compare Donut(免 OCR,图像 → 标记)、Nougat(科学论文 → LaTeX)、DocLLM(布局感知生成式)、PaliGemma 2(VLM 原生)。
- Para novos trabalhos (en: 发票,科学论文,手写表单,中文收据)

## 问题(O problema)

 Entender este PDF é mais difícil do que parecer.

- 文本内容(90% 的信号)
- 布局(页眉、脚注、侧、双格式)
- 表格(行、列、合并单元格)
- 图片与图片──
- Escrevi-o em vários números.
- 字体与排版 (字体与排版)

O OCR original apenas exporta texto, perde o resto de informações.

## 概念(O conceito)

### 时代 1:OCR 流水线,2021 年前(Era 1  OCR pipeline (antes de 2021))

经典技术:

1. PDF → Cada página de imagens
2. Tesseract (ou OCR comercial) 提取文本及逐词边界框
3. 布局分析器识别块 (Bloco de análise)
4. 表格 结构识别器解析表格──
5. 领域规则 + 正则表达式提取字段──

 Aplicação para textos impressos claros                                                                                                                                                                                                                                                         

### TrOCR(2021)

TrOCR(Li 等人,arXiv:2109.10282) Usado em síntese com imagens de texto real treinado em transformador codificador-descodificador, substituindo Tesseract 经典的卷积神经网络与连接时序分类(CNN-CTC) estrutura。 em escrita manual e em várias línguas textbook 上明确胜出──仍然流水线;;先检测器,再 TrOCR,再布局), mas os passos de OCR foram significativamente melhorados。

### 时代 2:免 OCR,2022-2023 年(Era 2  OCR-free (2022-2023))

Primeiro grupo de modelos de OCR propôs: totalmente saltar de inspecção, diretamente mapear imagens de imagens para o resultado estruturado.

Não é o que eu quero dizer.
- 编码器-解码器变换器,编码器为Swin-B──
- 表单理解输出 JSON,摘要输出 Markdown,也可输出任何任务专属模式──
- Não há OCR, não há análise, não há teste.

Não é o que se passa?
- 专门在科学论文上训练──
- 输出 LaTeX / Marcação
- 处理公式、多布局、图片──
- Cada arXiv 解析器都会调用模型──

Estes são modelos especiais, não modelos gerais.

### LayoutLMv3(2022)

É outra linha. O layout é o seguinte:

- 三种输入流:OCR 文本词元、逐词元二维边界框、图像块──
- Para três modalidades de uso combinado de esconde-se o objetivo de treinamento:
- A primeira é a primeira, que é a primeira.

LayoutLMv3 é baseado em OCR de arquivo compreensão 峰──擅长表单和发票──需要上游 OCR──在标准化文档基准上获得VLM出现前最佳准确率──

### DocLLM(2023)

DocLLM(Wang 等人,arXiv:2401.00908, emitiu em 23 de dezembro de 2023, portanto, o número é de LayoutLM (LayoutLM) é um formato de produção próximo de:

### 时代 3:VLM 原生,2024 年起(Era 3  VLM-nativo (2024+))

Em 2024, o VLM  já está suficientemente bom, capaz de substituir completamente o fluxo de água  vai inserir imagens de página completa em alta resolução no VLM, apresentar questões, obter respostas

- LLaVA-NeXT 336 分块任意分辨率 (任意分辨率)
- Qwen2.5-VL 动态分辨率原生处理 2048+ 像素。
- Claude Opus 4.7 支持 2576px 文档。
- PaliGemma 2(2024 年 12 月) é uma série de treinamentos de escrita e escrita em língua inglesa.

A diferença entre o VLM original e o OCR 流水线 rapidamente diminuiu. Até 2026, o VLM original está vencendo nos seguintes aspectos:

- 场景文字(手写 + 印刷,混合文字系统)。
- 带合并单元格的复杂表格──
- 嵌入文中数学公式──
- 带文本标注的图片──

O OCR 流水线 ainda está em:

- Grande quantidade de trabalho de limpeza, por página atrasada é importante.
- 流水线可靠性 (contabilidade de falhas de segurança)
-  requisitos auditiveis OCR  saída de ambiente de supervisão

### Claude 4.7 / GPT-5 前沿 ((A fronteira Claude 4.7 / GPT-5)

Em 2576 像素原生输入下,前沿 VLM 文档理解准确率接近人类──2026 早期基准数字:

- DocVQA:Claude 4.7 约95.1,PaliGemma 2 约88.4,Nougat 约77.3,流水线 LayoutLMv3 约83──
- ChartQA:Cláude 4.7 约 92.2,GPT-4V 约 78──
- VisualMRC:Claude 4.7 约 94。

A diferença entre o modelo de origem fechada e o modelo de linguagem baseada na sua resolução é muito grande.

### Matemática e resultados de LaTeX)

O estudo científico precisa de fórmulas precisas para o LaTeX 输出──Nougat para este efeito recebeu treinamento.

对于2026年的科学论文流水线:先用Nougat 处理 PDF,再用VLM 处理难页──

### Handwriting (Escrita à mão)

Esta é a mais difícil sub-tarefa. Em impressão e escrita manual, o custo da OCR 流水线 ainda é superior ao VLM.

### 2026 年配方(2026 receita)

 para novos projetos de IA:

- Masselha de imprensa em grande escala:LayoutLMv3 + 规则, custo-eficácia alta
- 混合文档(科学 + 手写 + 表单):VLM 原生(PaliGemma 2 或 Qwen2.5-VL) 』
- 完整 arXiv 摄取:Nougat 处理数学,VLM 处理图片──
- 监管场景: OCR 流水线 + VLM 验证器进行交叉核对──

```figure
mm-doc-layout
```

## 动手使用(Use It)

`code/main.py`- Não .

- 简化的布局感知分词器:给定(文本、边界框) 对,生成 LayoutLMv3 风格输入。
- Donut 风格任务模式生成器:表单的 JSON 模板──
- Comparar OCR 流水线、Donut、Nougat 和 VLM original

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-document-ai-stack-picker.md` fornecer documentos sobre os projetos de IA (sede, dimensão, qualidade, supervisão), entre o modelo de OCR e o modelo de VLM

## 练习(Exercícios)

1. 项目每天处理10M 张发票―― qual técnica 能在不损失准确率的情况下最小化每页成本?

2. Por que o layoutLMv3 é melhor em um simples questionário do que o CLIP VLM, mas é mais fraco no cenário?

3. Nougat 生成 LaTeX── propôs um teste de VLM original de saída em LaTeX, bem como um caso de Nougat 胜出的──

4. 阅读 PaliGemma 2 论文(Google,2024) ―― Comparado com PaliGemma 1, quais dados de treinamento-chave foram adicionados para melhorar a precisão dos documentos?

5. 设计满足监管要求的混合方案:OCR 流水线为主,VLM 为辅进行交叉核对.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OCR 流水线（OCR pipeline） | “Tesseract 风格” | 分阶段技术栈：检测 -> OCR -> 布局 -> 规则；确定性强，但脆弱 |
| 免 OCR（OCR-free） | “Donut 风格” | 跳过显式 OCR、直接从图像到输出的单个变换器模型 |
| 布局感知（Layout-aware） | “LayoutLM” | 输入包含逐词元边界框坐标；跨模态统一掩码 |
| VLM 原生（VLM-native） | “前沿 VLM” | 直接将高分辨率页面图像输入 Claude/GPT/Qwen VLM；无流水线 |
| DocVQA | “文档基准” | 文档视觉问答标准；被引用最多的分数 |
| 标记输出（Markup output） | “LaTeX / MD” | 用结构化输出格式替代自由文本，使下游自动化成为可能 |

## 延伸阅读(Ler mais)

- [Li 等人：TrOCR（arXiv:2109.10282）](https://arxiv.org/abs/2109.10282)
- [Blecher 等人：Nougat（arXiv:2308.13418）](https://arxiv.org/abs/2308.13418)
- [Huang 等人：LayoutLMv3（arXiv:2204.08387）](https://arxiv.org/abs/2204.08387)
- [Kim 等人：Donut（arXiv:2111.15664）](https://arxiv.org/abs/2111.15664)
- [Wang 等人：DocLLM（arXiv:2401.00908）](https://arxiv.org/abs/2401.00908)
