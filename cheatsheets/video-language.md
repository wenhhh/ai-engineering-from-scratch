---
id: video-language
title: 视频语言模型与长视频理解
code: VV
subtitle: 抽帧采样、控制词元预算、时间位置编码、时序事件定位，以及带时间戳的长视频检索问答。
hue: 320
sources: phases/12-multimodal-ai/17-video-language-temporal-grounding, phases/12-multimodal-ai/18-long-video-million-token, phases/04-computer-vision/12-video-understanding, phases/19-capstone-projects/12-video-understanding-pipeline
source_hash: b41049970024c78a
---

## 场景索引流水线（毕业项目）
type: architecture
from: phases/19-capstone-projects/12-video-understanding-pipeline/docs/en.md

```arch
node | video | 1,1 | 视频文件 | URL 或本地 MP4 | client
node | scene | 2,1 | 场景切分 | TransNetV2/PySceneDetect | process
node | cap | 3,1 | VLM 描述 | 字幕 + 帧向量 | model
node | index | 4,1 | 多向量 Qdrant | 三组具名向量 | store
node | asr | 3,2 | ASR 语音转写 | Whisper-v3-turbo | model
node | query | 1,3 | 用户问题 | 自然语言 | client
node | rrf | 2,3 | RRF 融合 | top-k=5 场景 | process
node | ground | 3,3 | 时序定位 | 精修起止时间 | process
node | synth | 4,3 | VLM 综合回答 | 答案 + 时间戳 | model
edge | video | scene |
edge | scene | cap | 关键帧
edge | scene | asr | 音轨
edge | cap | index |
edge | asr | index |
edge | query | rrf |
edge | index | rrf | 三路检索
edge | rrf | ground | 榜首场景
edge | ground | synth | 时间窗口
```

## 视频 VLM 架构对比
type: comparison
span: 2
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/docs/en.md, phases/12-multimodal-ai/17-video-language-temporal-grounding/code/main.py

| 维度 | Video-LLaMA | Video-LLaVA | Qwen2.5-VL |
|---|---|---|---|
| 抽帧方式 | 2 FPS 16 帧片段 | 固定 8 帧 | 动态 FPS |
| 压缩器 | 视频 Q-former，32 个查询 | MLP 投影 | 逐词元时间对齐 M-RoPE |
| 时间位置 | 一维时间 RoPE | 可学习时间嵌入 | 绝对时间戳 `(t, h, w)` |
| 特点 | 含 ImageBind 音频分支 | 图像与视频共享编码器 | 2025 年最强开源视频模型 |
| 回答“何时发生” | 仅答“在片段开头” | 限于 8–16 帧系统 | 精确到“在 4.2 秒处” |
| 主要短板 | 片段长度固定死板 | 不支持长视频 | 原文未列明显短板 |

## 长视频四条技术路线
type: comparison
span: 2
from: phases/12-multimodal-ai/18-long-video-million-token/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/code/main.py

| 维度 | 暴力全上下文 | 环形注意力（Ring） | 词元压缩 | 智能体检索 |
|---|---|---|---|---|
| 代表模型 | Gemini 1.5、Gemini 2.5 Pro | LWM、LongVILA | Video-XL、LongVA | VideoAgent |
| 核心机制 | 全量词元单次前向通过 | 序列分块在多卡间轮转 | 每片段浓缩为少量摘要词元 | LLM 主动调工具检索片段 |
| 计算代价 | 消耗数百万词元 | 随上下文线性扩展 | 极低上下文占用 | 仅编码相关少数片段 |
| 主要短板 | 闭源、非开源可控 | 必须跨多张 GPU 分布式部署 | 容易丢失精确细节帧 | 受限于检索召回质量 |
| 适用场景 | 1 小时以上通用问答 | 15–60 分钟视频 | 15–60 分钟视频 | 1 小时以上精准定位提问 |

## VideoAgent 检索循环
type: flow
from: phases/12-multimodal-ai/18-long-video-million-token/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/code/main.py

1. **LLM**: 读取用户提出的视频问题。
2. **LLM**: 调用 `find_clips(keyword='<word>')` 检索相关时间片段。
3. **Tool**: 返回匹配的候选片段起止时间戳。
4. **VLM**: 仅编码 3 段 30 秒片段（总计约 7,290 个词元）。
5. **LLM**: 综合生成带时间戳的答案，或继续发起追问检索。

## 词元预算计算
type: concepts
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/code/main.py

- **预算公式**: `tokens(duration_s, fps, per_frame)` 等于时长 × FPS × 每帧词元数。
- **原始开销**: 30 FPS、每帧 196 词元下，1 分钟视频即达 35.2 万词元。
- **3x3 池化**: 每帧压缩至 64 词元；1 FPS 下 5 分钟仅需 19,200 词元。
- **384 原生**: 原生约每帧 729 词元，经 3x3 池化后降至 81 词元。
- **30 分钟视频**: 1 FPS × 81 词元为 145,800 词元；2 FPS 则达 291,600。
- **2 小时视频**: 1 FPS × 81 词元约需 58.3 万词元。
- **按需检索**: 仅取 3 段各 30 秒片段约 `3 * 30 * 81 + 200` 词元，省去 99% 开销。

## 视觉侧视频模型家族
type: concepts
from: phases/04-computer-vision/12-video-understanding/docs/en.md

- **2D + 池化**: 逐帧过 2D CNN 后沿时间平均，无法建模时序运动。
- **3D 卷积**: 在 `(T, H, W)` 上滑动卷积核，代表有 C3D、I3D、SlowFast。
- **I3D 权重膨胀**: 将 2D 卷积核沿时间轴复制，3x3 变为 3x3x3。
- **(2+1)D**: 先做 2D 空间卷积再接 1D 时间卷积，参数更省。
- **联合注意力**: 在 `(t, h, w)` 上做全局自注意力，复杂度随 `T*H*W` 平方增长。
- **分离注意力**: 每个块内部先后串联时间注意力与空间注意力。
- **因子分解注意力**: 时间注意力与空间注意力在相邻层之间交替放置。

## 代码中的核心函数
type: task-table
span: 2
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/code/main.py, phases/04-computer-vision/12-video-understanding/code/main.py, phases/19-capstone-projects/12-video-understanding-pipeline/code/main.py

| 任务 | 代码 |
|---|---|
| 均匀抽取时间点 | `uniform_sample(duration, n)` |
| 基于运动强度动态抽帧 | `dynamic_sample(motion, fps_cap=4, total_budget=32)` |
| 评估时序定位准确率 | `evaluate_grounding(predictions, ground_truth, tol_iou=0.3)` |
| 计算时间区间交并比 | `iou(a_start, a_end, b_start, b_end)` |
| 均匀抽取视频帧索引 | `sample_uniform(num_frames_total, T)` |
| 随机抽取连续时间窗 | `sample_dense(num_frames_total, T, rng=None)` |
| 将 2D 卷积核膨胀为 3D | `inflate_2d_to_3d(conv2d, time_kernel=3)` |
| 三路命名向量联合检索 | `multi_vector_search(query, scenes, k=5)` |

## 采样、定位与卷积膨胀
type: annotated-code
lang: python
span: 2
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/code/main.py, phases/04-computer-vision/12-video-understanding/code/main.py

```python
uni = uniform_sample(duration, 8)                          # 采样步长 * (i + 0.5)
dyn = dynamic_sample(motion, fps_cap=4, total_budget=12)   # 每秒抽帧限制在 1 至 fps_cap
result = evaluate_grounding(predictions, ground)           # IoU >= tol_iou 记为命中
result["recall"]                                           # 命中数占真实事件总数比例
model = FramePool(num_classes=10, pretrained=False)        # 逐帧 ResNet-18 后沿 T 平均
c3d = inflate_2d_to_3d(c2d, time_kernel=3)                 # 沿时间复制并除以 time_kernel
c21 = Conv2Plus1D(3, 16)                                   # 空间卷积 -> BN -> ReLU -> 时间卷积
```

## 运行毕业项目流水线
type: command-table
from: phases/19-capstone-projects/12-video-understanding-pipeline/code/main.py, phases/19-capstone-projects/12-video-understanding-pipeline/code/ts/README.md, phases/19-capstone-projects/12-video-understanding-pipeline/code/ts/src/server.ts, phases/19-capstone-projects/12-video-understanding-pipeline/code/ts/src/types.ts

| 命令或接口 | 作用 |
|---|---|
| `python main.py` | 索引演示：RRF 融合检索并输出精确定位窗口 |
| `npm run typecheck` | 对 TypeScript 前端与服务半区做类型检查 |
| `npm test` | 运行作业状态与存储单元测试 |
| `npm start` | 运行自终止示例演示 |
| `npm run serve` | 在 `:8123` 端口启动 HTTP 服务 |
| `GET /jobs` | 以 JSON 格式列出全部任务摘要 |
| `GET /job/:id` | 返回阶段时间线，未知 ID 返回 404 |
| 流水线阶段 | 依次为 `chunk`、`embed`、`index`、`qa` |

## 默认参数
type: defaults
span: 1
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/code/main.py, phases/12-multimodal-ai/17-video-language-temporal-grounding/docs/en.md, phases/04-computer-vision/12-video-understanding/code/main.py, phases/04-computer-vision/12-video-understanding/docs/en.md, phases/19-capstone-projects/12-video-understanding-pipeline/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `fps_cap` | 4 | 每秒最大抽帧上限 |
| `total_budget` | 32 | 动态采样总帧数预算 |
| `tol_iou` | 0.3 | 判定时序定位命中的 IoU 阈值 |
| `time_kernel` | 3 | 3D 膨胀的时间核深度 |
| RRF 平滑常数 | 60 | 按 `1.0 / (60 + rank + 1)` 累加倒数排名 |
| 检索 `k` | 5 | RRF 融合后保留的榜首场景数 |
| 片段帧数 T | 8 | 亦常取 16、32 或 64 |

## 故障排查
type: troubleshooting
span: 2
from: phases/04-computer-vision/12-video-understanding/docs/en.md, phases/12-multimodal-ai/17-video-language-temporal-grounding/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/docs/en.md, phases/19-capstone-projects/12-video-understanding-pipeline/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| “开门”与“关门”判定无差异 | 时间平均池化丢失先后顺序 | 改用 3D 卷积或 Transformer 时序模型 |
| 强运动动作类别接近随机猜测 | 仅凭单帧外观特征无法分辨 | 改训 R(2+1)D，不要用 FramePool |
| 膨胀后的模型 BatchNorm 崩溃 | 时间维求和放大了激活方差 | 膨胀后的权重除以 `time_kernel` |
| 联合时空注意力耗时暴涨 | 复杂度与 `T*H*W` 成平方关系 | 改用时空分离注意力（Divided attention） |
| 均匀抽帧漏掉关键瞬间动作 | 动作峰值刚好落在采样间隔内 | 启用带最大帧数上限的动态 FPS |
| 模型只答得出“在片段开头” | 缺少绝对时间位置信息 | 使用时间对齐 M-RoPE 并要求输出 JSON |
| 2 小时视频上下文直接溢出 | 1 FPS 即高达 58.3 万词元 | 加大空间池化力度或改用 VideoAgent |
| “多少个 X”计数题频繁答错 | 视觉计数产生幻觉 | 将计数准确率作为独立指标单独评估 |

## 常见问答
type: qa
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/docs/en.md, phases/04-computer-vision/12-video-understanding/docs/en.md, phases/19-capstone-projects/12-video-understanding-pipeline/docs/en.md

- **时间对齐 M-RoPE 额外提供了什么能力？** 为每个词元绑定绝对时间戳，天然适配不均匀的动态抽帧间隔。
- **时序定位推荐哪种输出格式？** 带起止时间与事件字段的结构化 JSON。
- **空间池化通常选多大？** 多数理解任务选 3x3 双线性池化；智能体高细节工作流选 6x6。
- **15 分钟视频选哪条路线？** 选用具备原生大上下文的开源 72B 模型。
- **2 小时以上超长视频怎么处理？** 采用 VideoAgent 智能体检索或分层摘要。
- **片段准确率 78%、视频准确率 82% 说明什么？** 模型主要靠测试时多片段平均集成（Test-time averaging）提分。
- **为什么每个场景要建三个独立向量？** 压扁成一个融合向量会导致检索召回率明显退化。

## 评测基准
type: concepts
from: phases/12-multimodal-ai/17-video-language-temporal-grounding/docs/en.md, phases/12-multimodal-ai/18-long-video-million-token/docs/en.md

- **VideoMME**: 涵盖短、中、长视频的综合基准，超过 2,500 条样本。
- **TempCompass**: 专门考察“之前 / 之后”等事件时序先后关系问题。
- **EgoSchema**: 侧重长程规划的第一人称视角长视频理解基准。
- **大海捞针（Needle-in-a-haystack）**: 在长视频随机位置插入标记帧，用 `Recall@k` 评分。
