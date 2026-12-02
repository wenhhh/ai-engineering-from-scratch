# 综合实践 12:视频理解流水线(Video Compreensão do Pipeline,场景、问答与搜索)

> Doze Laboratórios vão Marengo + Pegasus  productalisation,VideoDB  delivered face à face de vídeos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

**Type:** Capstone
**Languages:** Python (pipeline), TypeScript (UI, pipeline scaffold)
**Prerequisites:** 阶段 4（计算机视觉，CV）、阶段 6（语音）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P4 · P6 · P7 · P11 · P12 · P17
**Time:** 30 小时

## 问题(Problema)

Em 2026 em escala, o longo vídeo é o mais consumido de banda larga de vários modelos de problema. Gemini 2.5 Pro pode ser originalmente lido em duas horas de vídeo, mas deve ser 100 horas de vídeo capturado em um conteúdo de consulta, ainda precisa de cenário de referência.

评估采用公开基准(ActivityNet-QA、NeXT-GQA),再加自建100查询集合──计数和动作类问题上的幻觉是已知的棘手失败类;本综合实践明确测量它──

## 概念(Concept)

摄取时三条流水线并行运行──**场景分割（Scene Segmentation）**Vai cortar o vídeo para o cenário.**VLM 描述生成（VLM Captioning）**Para cada cenário gerado descrição, é de um keyframe (quadro) é inserido.**自动语音识别对齐（Automatic Speech Recognition Alignment，ASR Alignment）**生成词级时间──三路数据按 (scene_id, 时间范围) 连接──每个场景在 Qdrant多向量索引中获得三类向量:描述嵌入、关键嵌入、转录嵌入──

查询时,自然语言问题同时检索三类向量;结果用倒数排名融合(Reciprocal Rank Fusion,RRF) 合并;TimeLens 风格的时序定位适配器(Adaptor) 在排名最高的场景内细化 (start, end) 窗口──VLM 综合生成器──Gemini 2.5 Pro 或 Qwen3-VL-Max) 接收查询──排名靠前的输场景和剪,带引用时间和预览的答案──

A medição de visão é importante. As questões de contabilidade, como o número de pessoas que entram na sala, bem como as questões de movimento, como se o cozinheiro é o primeiro a entrar novamente, são indispensáveis.

## Arquitetura

```
视频文件 / URL
      |
      v
PySceneDetect / TransNetV2（场景分割）
      |
      +--- 逐场景关键帧 --- VLM 描述 + 帧嵌入
      |                            (Gemini 2.5 Pro / Qwen3-VL-Max / Molmo 2)
      |
      +--- 音轨 --- Whisper-v3-turbo ASR + 词级时间戳
      |
      v
多向量 Qdrant：{caption_emb, keyframe_emb, transcript_emb}
      |
查询：
  同时对三类向量做稠密查询 -> RRF 合并 -> 前 k 个场景
      |
      v
TimeLens / VideoITG 时序定位（在场景内细化 start/end）
      |
      v
VLM 综合生成：查询 + 前列场景 + 帧预览
      |
      v
答案 + (start, end) 时间戳 + 帧缩略图 + 引用
```

## 技术(Stack)

- 场景分割:TransNetV2(202426 anos mais avançado nível) ou PySceneDetect
- ASR: através de mais rápido-murmurmurando 运行 Murmurando-v3-turbo,带词级时间
- VLM 描述生成器与问答器:Gemini 2.5 Pro、Qwen3-VL-Max 或 Molmo 2
- 时序定位: em TimeLens-100K 上训练的适配器, ou VideoITG
- 索引:Qdrant 多向量支持 (quantidade de dados)
- 界面:Next.js 15,带 HTML5 视频播放器和场景缩略图
- 评估:ActivityNet-QA、NeXT-GQA、autoconstruir 100 temas
- 幻觉基准: com tags artificiais

```figure
cf-scene-index
```

## 动手实现(Construir)

1. **摄取遍历器（Ingest Walker）。** aceitar URL do YouTube ou MP4 local ∞ necessária ∞ redução de 720p ∞`{video_id, file_path}`- Não.

2. **场景分割（Scene Segmentation）。**运行 TransNetV2 ou PySceneDetect, gerado `[{scene_id, start_ms, end_ms, keyframe_path}]`△ objetivo 100 小时, cerca de 6000 8000 个场景──

3. **语音识别处理（ASR Pass）。**Sobre o seu perfil de vídeo, ele disse que o seu perfil de vídeo foi alterado.

4. **VLM 描述生成（VLM Captioning）。**Para cada cenário, em chave e breve descrição Modelo de configuração Gemini 2.5 Pro ou Qwen3-VL-Max.

5. **多向量索引（Multi-Vector Index）。**Qdrant 集合含三个命名向量──载荷(Payload):`{video_id, scene_id, start_ms, end_ms, keyframe_url}`- Não.

6. **查询（Query）。**Naturelanguageproblem发起三次密查询, use倒数排名融合合并, reservar top-k=5 场景──

7. **时序定位（Temporal Grounding）。**Em seu ranking, o TimeLens 风格适配器, em seu ranking, é o primeiro a ser lançado no mercado de televisão.

8. **VLM 综合生成（VLM Synth）。**Em consulta, 3 个场景片段(图像或短片) 转录调用Gemini 2.5 Pro.`(video_id, start_ms, end_ms)`- Não.

9. **评估（Eval）。**运行 ActivityNet-QA 和 NeXT-GQA, construir 100 查询自定义集合──报告总体准确率与个别明细:计数、动作、描述──

## 实际应用(Use It)

```
$ video-qa ask --url=https://youtube.com/watch?v=X "how many cars pass the intersection in the first minute?"
[scene]    23 scenes detected
[asr]      transcript complete, 4m12s
[index]    69 vectors written (23 scenes x 3)
[query]    top scene: scene 3 [01:32-01:54], confidence 0.84
[ground]   refined window: [00:12-00:58]
[synth]    gemini 2.5 pro, 1.4s
answer:    5 cars pass the intersection between 00:12 and 00:58.
citations: [scene 3: 00:12-00:58]
          [frame preview at 00:14, 00:27, 00:44, 00:51, 00:57]
```

## 交付成果(Enviá-lo)

`outputs/skill-video-qa.md`É um dos principais pontos de interesse do mundo.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 时序定位交并比（Intersection-over-Union，IoU） | 留出定位集上的交并比 |
| 20 | 问答准确率 | NeXT-GQA 与自建 100 查询集合 |
| 20 | 摄取吞吐量 | 每美元处理的视频小时数 |
| 20 | 界面与引用用户体验（UX） | 时间戳链接、缩略图条、跳转到帧 |
| 15 | 幻觉率 | 分别报告计数与动作类准确率 |
| **100** | | |

## 练习(Exercícios)

1. 描述生成阶段将 Gemini 2.5 Pro 换为 Qwen3-VL-Max──在人工评分的50场景样本上报告描述质量差值──

2. A partir de agora, o sistema de medição de dados pode ser usado para a análise de dados.

3. 构建严格计数模式:综合生成器提取每个被计数实例及其时间,用户点击验证――测量用户验证是否减少幻觉――

4. Para fazer um teste de base de custo de consumo: comparar três tipos de VLM por USD, escolher o melhor ponto de venda.

5. 增加区分说话人转录:对音频运行 pyannote 说话人分离(Speaker Diarization),嵌入对说话人转录――演示Alice对 X 说了什么?查询――

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 场景分割（Scene Segmentation） | “镜头检测（Shot Detection）” | 在镜头边界将视频切成场景 |
| 多向量索引（Multi-Vector Index） | “描述 + 帧 + 转录” | Qdrant 集合为每种表示设置命名向量 |
| 时序定位（Temporal Grounding） | “究竟何时发生” | 细化查询答案对应的 (start, end) 窗口 |
| 帧嵌入（Frame Embedding） | “视觉表示” | 关键帧的向量嵌入，用于场景视觉相似度 |
| 倒数排名融合（Reciprocal Rank Fusion，RRF） | “倒数排名融合” | 合并多个排序列表的策略，经典混合检索技巧 |
| 计数幻觉（Counting Hallucination） | “数错” | VLM 回答“多少个 X”问题的已知失败模式 |
| ActivityNet-QA | “视频问答基准” | 长视频问答准确率基准 |

## 延伸阅读(Ler mais)

- [AI2 Molmo 2](https://allenai.org/blog/molmo2): VLM 检查点
- [TimeLens（CVPR 2026）](https://github.com/TencentARC/TimeLens): grande escala
- [Gemini 视频长上下文](https://deepmind.google/technologies/gemini)Referência:
- [VideoDB](https://videodb.io): Vídeo aumentado editado
- [Twelve Labs Marengo + Pegasus](https://www.twelvelabs.io): Referência comercial
- [TransNetV2](https://github.com/soCzech/TransNetV2): scena separação modelo
- [PySceneDetect](https://github.com/Breakthrough/PySceneDetect)O programa de apoio é:
- [ActivityNet-QA](https://arxiv.org/abs/1906.02467): referência avaliação
