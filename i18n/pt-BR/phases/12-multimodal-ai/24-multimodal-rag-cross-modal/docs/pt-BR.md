# 多模态检索增强生成与跨模态检索(Multimodal RAG e Cross-Modal Retrieval)

> 视觉原生文档检索增强生成(RAG) é apenas uma parte. Produzir vários modelos RAG 更广,跨文本、图像、音频和视频检索, apoiar planejamento de viagem. 帮我找到一个安静的有自然光的纯素早餐店) 医疗分诊.  Esta foto e estes lápis são responsáveis por quaisquer doenças. 电商.   找自拍的穿搭相似而有我的尺寸的服装) 和现场服务.  结合了这段动机声音和零件照片诊断) 等工作流.

**Type:** Build
**Languages:** Python（标准库，带融合的跨模态检索器 + 有据生成器）, TypeScript
**Prerequisites:** 阶段 12 · 23（ColPali），阶段 11（RAG 基础）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 设计跨模态检索:文本 → 图像、图像 → 文本、音频 → 视频等──
- Comparar três estratégias de integração:
-                                                                                                                                                                                                                                                               
- 列出 2025 年三篇 经典多模态 RAG 综述及其子问题分类──

## 问题(O problema)

单模态 RAG 已是成熟模式:嵌入查询、嵌入分块、检索、填入大语言模型(LLM) ――多模态 RAG 需要:

1. Muitos controles (cada modelo precisa estar em um espaço de integração)
2. 融合不同模态的检索结果──
3. 跨模态引用来源的生成依据关联──
4. 覆盖跨模态信号的评估指标──

A análise geral de 2025 foi apresentada na mesma categoria.

## 概念(O conceito)

### 跨模态检索(Retrieval cross-modal)

给定模态 A 的查询,检索模态 B 的文档──有三种模式:

1. Compartilhar em espaço em conjunto: CLIP 和 CLAP 在共享空间产生文本 + 图像 / 文本 + 音频嵌入──跨模态余弦相似度可直接使用──仅限 CLIP 训过的配对──

2. 逐模态编码器 + 转换──文本编码器 + 图像编码器 + 在空间之间映射的小型转换模块──包括 Gupta 等人的 Sen2Sen 和其他 2024 年设计──灵活,但增加复杂性──

3. 将视觉语言模型(VLM) como codificador. Use VLM 隐藏状态作为检索表示.

选择:文本 + 图像用 CLIP / SigLIP 2;文本 + 音频用 CLAP; pursuit前沿跨模态质量时用 VLM 隐藏状态──

### 融合策略(estratégias de fusão)

Requisito de 10 resultados: 5 imagens, 3 episódios de texto, 2 episódios de vídeo, como combinar?

分数融合 (最便宜) ⋅ Cada modelo tem seu próprio pesquisador, cada um retorna a sua própria porcentagem.

基于注意力融合──拼接所有检索项,让小型注意力网络赋权──需要训练──

MoE 融合──门控网络路由到模态专属专家── diferentes tipos de consulta adotando diferentes rotas; problemas visuais dando imagens com maior peso──

O método de produção é: 分数融合,略偏向查询的主导模态── se o teste A/B mostra um benefício claro em seu campo, re-aprecia-se para o MoE──

### 生成依据关联(Generação de aterragem)

O LLM 应引用支每个主张的检索项──对多模态:

- 文本来源: 标准引用 `[1]`- Não.
- 图像来源:`[img 3]`, com um breve resumo.
- 音频:`[audio 2 at 0:34]`- Não.

Utilize com base em dados relacionados geradores de treinamento: cada um dos objetivos do treinamento são marcados por índice de origem.

### 2025 年综述 (Os inquéritos de 2025)

Abootorabi 等人(arXiv:2502.08826,以任意模态提问(Ask in Any Modality) ):多模态 RAG 分类──覆盖检索、融合、生成──覆盖面最广──

Mei 等人(arXiv:2504.08748,多模态 RAG 综述(A Survey of Multimodal RAG) ):侧重子任务基准和故障模式──对评估设计有用──

Zhao 等人(arXiv:2503.18016): face向视觉的综述──对 ColPali 系列工作介绍较强──

阅读三者可了解 Até 2025, o melhor nível tecnológico da primavera é o mesmo.

### MuRAG:奠基论文 ((MuRAG  o documento fundacional)

MuRAG(Chen 等人,2022) é o primeiro multi-modelo RAG.

### 生产旅行规划器示例 (Exemplo de planejador de viagens de produção)

Help me find a quiet, has natural light, pure, morning dining shop.

- Não.

1. 分解查询──安静 → 音频/评论关键词;纯素早餐 → 菜单项;自然光 → 图像特征──
2. 逐模态检索:
   - Em comentários, fazer o texto: 纯素早餐,环境安静──
   - Em fotos do restaurante, fazer um retorno de imagem:
   - Em ambiente som filmagem em fazer o registro de som: 低分贝,无音乐──
3. 融合分数── cada restaurante tem uma combinação de números──
4. Antes de começar, o programa de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televisão de televis do país de televis do país de televisão de televis do país de televisão de televis do país de televisão de televis do país de televisão de televis do norte de América do norte de América.

O que é muito superior ao texto RAG. Todos os modelos são complementados apenas com sinais que o texto deixou de ser usado.

### 智能体式多模态 RAG(Agente multimoda RAG)

Do jump: Se a primeira consulta não retornar a resposta de alta confiança, LLM irá modificar a consulta e voltar a procurar.

- 检索初始前 10 个结果 → LLM 提出太了, 选 <40 dB → 再次检索──
- 检索图像 → LLM 发现一张含菜单 → 检索菜单文本 → 回答──

Aumenta a complexidade, mas pode tratar de uma única consulta que não pode ser tratada.

### 评估(Evaluation)

跨模态评估 ainda não está maduro.

- Cada tipo de recall@k。
- Precision rate of results of fusion 后前 k 个结果的准确率──
- O processo de avaliação de desempenho é um processo de avaliação de desempenho.
- 任务专属指标(完成的预订、发生的购买)

没有标准基准覆盖所有模态──多数论文在领域专属任务上评估──

```figure
contrastive-matrix
```

## 动手使用(Use It)

`code/main.py`- Não .

- O que é o "conjunto de alimentos" (conjunto de alimentos)
- Utilização de configuração de poder de re-construção
- 输出带引用最终答案的生成器──
- 置信度较低时改写查询的简单智能体循环──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-multimodal-rag-designer.md` fornecer especificações de produtos, design de detectores, de fusão, de geradores e de avaliação do processo de consulta multimodal.

## 练习(Exercícios)

1. 提出医疗分诊多模态 RAG:查询 = 伤处照片 + 文本症状── quais são os modelos de quais são os modelos de consulta?

2. A divisão de fuso é simplesmente um aumento de poder e.

3. 阅读 Aboutorabi 等人的分类(第 3 节) ・・・三种经典子问题是什么? Como mapear até o produto que você escolheu?

4. Por exemplo, a rede de viagens de viagens de vários modos RAG  design evaluation规格── quais são os indicadores que cobrem imagens de chamada de volta, de chamada de volta e de correção completa?

5. O RG tem um atraso na volta e volta por cada vez.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 跨模态检索（Cross-modal retrieval） | “用一种模态查询，检索另一种” | 文本查询检索图像；图像查询检索文本；需要共享空间或转换器 |
| 分数融合（Score fusion） | “合并分数” | 对逐模态检索分数加权求和；最简单的融合 |
| MoE 融合（MoE fusion） | “按模态路由的专家” | 门控网络为每个查询选择信任哪种模态的分数 |
| 有据生成（Grounded generation） | “引用来源” | 答案中的每个主张都标注来源索引 |
| MuRAG | “首个多模态 RAG” | 奠定多模态 RAG 模式的 2022 年论文 |
| 智能体式多跳（Agentic multi-hop） | “改写并重试” | 首轮置信度较低时，LLM 重新查询检索器 |

## 延伸阅读(Ler mais)

- [Abootorabi 等人：以任意模态提问（Ask in Any Modality，arXiv:2502.08826）](https://arxiv.org/abs/2502.08826)
- [Mei 等人：多模态 RAG 综述（A Survey of Multimodal RAG，arXiv:2504.08748）](https://arxiv.org/abs/2504.08748)
- [Zhao 等人：视觉 RAG 综述（Vision RAG Survey，arXiv:2503.18016）](https://arxiv.org/abs/2503.18016)
- [Chen 等人：MuRAG（arXiv:2210.02928）](https://arxiv.org/abs/2210.02928)
- [Liu 等人：REACT（arXiv:2301.10382）](https://arxiv.org/abs/2301.10382)
