# 综合实践 12:视频理解流水线(Video Nghĩa thông tin đường ống dẫn,场景、问答与搜索)

> Twelve Labs sẽ Marengo + Pegasus  sản phẩm hóa,VideoDB  giao tiếp với các kênh video                                                                                                                                                                                                                                                   

**Type:** Capstone
**Languages:** Python (pipeline), TypeScript (UI, pipeline scaffold)
**Prerequisites:** 阶段 4（计算机视觉，CV）、阶段 6（语音）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P4 · P6 · P7 · P11 · P12 · P17
**Time:** 30 小时

## 问题(vấn đề)

Trong năm 2026, câu hỏi dài video là vấn đề đa hình thức tiêu thụ nhất trong băng thông rộng. Gemini 2.5 Pro có thể được đọc trực tiếp trong hai giờ, nhưng cần phải lấy 100 video trong một thời gian dài để xem xét các nội dung, vẫn cần các chỉ dẫn cấp độ.

评估采用公开基准(ActivityNet-QA、Next-GQA), tái tạo tự xây dựng 100 查询集合──计数和动作类问题上的幻觉是已知棘手失败类;本综合实践明确测量它──

## 概念(Concept)

摄取时三条流水线并行运行。**场景分割（Scene Segmentation）**Sẽ cắt đoạn phim thành cảnh tượng.**VLM 描述生成（VLM Captioning）**Để mô tả mỗi cảnh,并从关键(Keyframe) được 嵌入.**自动语音识别对齐（Automatic Speech Recognition Alignment，ASR Alignment）**生成词级时间──三路数据按 (scene_id, 时间范围) 连接──每个场景在 Qdrant 多向量索引中获得三类向量:描述嵌入、关键嵌入、转录嵌入──

查询时,自然语言问题同时检索三类向量;结果用倒数排名融合(Reciprocal Rank Fusion,RRF) 合并;TimeLens 风格的时序定位适配器(Adapter) 在排名最高的场景内细化 (start, end) 窗口──VLM 综合生成器──Gemini 2.5 Pro 或 Qwen3-VL-Max) 接收查询──排名靠前的输场景和剪,带引用时间和预览的答案──

Phân tích quan trọng. Các vấn đề về số lượng, chẳng hạn như có bao nhiêu người vào phòng, cũng như các vấn đề về động tác, chẳng hạn như liệu đầu tiên đầu bếp có bước vào lại không, không thể tin cậy.

## 架构(Kiến trúc)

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

- 场景分割:TransNetV2(202426年最先进水平) hoặc PySceneDetect
- ASR: Thông qua nhanh hơn thì thầm 运行 Whisper-v3-turbo,带词级时间
- VLM 描述 máy phát và câu trả lời:Gemini 2.5 Pro、Qwen3-VL-Max hoặc Molmo 2
- 时序定位: trong TimeLens-100K trên tập luyện của bộ điều chỉnh, hoặc VideoITG
- 索引:Qdrant 多向量支持(描述 /  / 转录)
- 界面:Next.js 15,带 HTML5 视频播放器和场景缩略图
- 评估:ActivityNet-QA、Next-GQA、 tự xây dựng 100 bài viết 标注集
- 幻觉基准:带人工标签的计数与动作类子集

```figure
cf-scene-index
```

## 动手实现(Construit It)

1. **摄取遍历器（Ingest Walker）。** chấp nhận URL YouTube hoặc bản địa MP4── cần thời gian để lấy mẫu đến 720p──持久保存 `{video_id, file_path}`

2. **场景分割（Scene Segmentation）。**运行 TransNetV2 hoặc PySceneDetect, tạo `[{scene_id, start_ms, end_ms, keyframe_path}]`❖ mục tiêu 100 小时, khoảng 6000 8000 个场景──

3. **语音识别处理（ASR Pass）。**Đối với các kênh truyền hình Whisper-v3-turbo,导出词级时间,切成逐场景转录片段──

4. **VLM 描述生成（VLM Captioning）。**Đối với mỗi trường hợp, để tạo mô tả và cài đặt:

5. **多向量索引（Multi-Vector Index）。**Qdrant 集合含三个命名向量──载荷(Payload):`{video_id, scene_id, start_ms, end_ms, keyframe_url}`

6. **查询（Query）。**Các vấn đề ngôn ngữ tự nhiên phát triển 3 lần 密查询, sử dụng倒数排名融合合并, giữ cho top-k=5 场景──

7. **时序定位（Temporal Grounding）。**Trong danh sách topmost场景运行 TimeLens 风格适配器, trong场景细化 (luật, kết thúc) 窗口

8. **VLM 综合生成（VLM Synth）。**Để hỏi, trước 3 个场景片段 (图像或短片) 转录调用 Gemini 2.5 Pro.`(video_id, start_ms, end_ms)`

9. **评估（Eval）。**运行 ActivityNet-QA 和 NeXT-GQA, xây dựng 100 查询自定义集合──报告总体准确率与个类别明细:计数、动作、描述──

## 实际应用( Sử dụng nó)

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

## 交付成果(Ship It)

`outputs/skill-video-qa.md`Đặt URL YouTube hoặc video, lưu thông đường dẫn đường dẫn cảnh, và sử dụng thời gian để trả lời câu hỏi.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 时序定位交并比（Intersection-over-Union，IoU） | 留出定位集上的交并比 |
| 20 | 问答准确率 | NeXT-GQA 与自建 100 查询集合 |
| 20 | 摄取吞吐量 | 每美元处理的视频小时数 |
| 20 | 界面与引用用户体验（UX） | 时间戳链接、缩略图条、跳转到帧 |
| 15 | 幻觉率 | 分别报告计数与动作类准确率 |
| **100** | | |

## 练习(Các bài tập)

1. Mô tả giai đoạn sản xuất sẽ được chuyển đổi thành Qwen3-VL-Max.

2. Để phân tích các trường hợp, hãy đơn giản hóa thành một khối lượng quy mô (Pooled Vector), thay vì nhiều khối lượng.

3. 构建严格计数模式:综合生成器提取每个被计数实例及其时间,用户点击验证――测量用户验证是否减少幻觉――

4. Đối với tiêu thụ chi phí làm chuẩn bị: So sánh số giờ mỗi USD của 3 loại VLM, chọn điểm trung bình tốt nhất.

5. 增加区分说话人转录:对音频运行 pyannote 说话人分离(Speaker Diarization),嵌入对说话人转录――演示Alice对 X说了什么?查询――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 场景分割（Scene Segmentation） | “镜头检测（Shot Detection）” | 在镜头边界将视频切成场景 |
| 多向量索引（Multi-Vector Index） | “描述 + 帧 + 转录” | Qdrant 集合为每种表示设置命名向量 |
| 时序定位（Temporal Grounding） | “究竟何时发生” | 细化查询答案对应的 (start, end) 窗口 |
| 帧嵌入（Frame Embedding） | “视觉表示” | 关键帧的向量嵌入，用于场景视觉相似度 |
| 倒数排名融合（Reciprocal Rank Fusion，RRF） | “倒数排名融合” | 合并多个排序列表的策略，经典混合检索技巧 |
| 计数幻觉（Counting Hallucination） | “数错” | VLM 回答“多少个 X”问题的已知失败模式 |
| ActivityNet-QA | “视频问答基准” | 长视频问答准确率基准 |

## 延伸阅读(Vì tiếp tục đọc)

- [AI2 Molmo 2](https://allenai.org/blog/molmo2): mở VLM  kiểm tra điểm
- [TimeLens（CVPR 2026）](https://github.com/TencentARC/TimeLens): quy mô lớn
- [Gemini 视频长上下文](https://deepmind.google/technologies/gemini):托管参考
- [VideoDB](https://videodb.io): video tăng lên edit sửa đổi xem API 参考
- [Twelve Labs Marengo + Pegasus](https://www.twelvelabs.io): Kinh doanh
- [TransNetV2](https://github.com/soCzech/TransNetV2): trường hợp phân chia mô hình
- [PySceneDetect](https://github.com/Breakthrough/PySceneDetect): Chương trình mở rộng
- [ActivityNet-QA](https://arxiv.org/abs/1906.02467): tham khảo đánh giá cơ sở
