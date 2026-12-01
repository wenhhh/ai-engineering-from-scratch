# 图表索引

> 本手册全部图表按顺序排列，每条对应其图注所提出的核心论断。

每行均链接到对应图表，其中的论断即各个 figure 块的 `claim:` 字段。图中的实测数据来自我们在 [Mac 上](manuals/sglang-101/capture/out)或 [GPU 上](manuals/sglang-101/capture/gpu)的运行记录，各节正文会链接所用文件；来自一线工程报告的数据则会注明报告出处。配色遵循卷首说明的调色板约定：

- 蓝色（blue）表示 SGLang 服务端进程：TokenizerManager、调度器与 Detokenizer
- 紫色（violet）表示模型及其前向传播：算子内核、注意力后端与 CUDA graph
- 绿色（green）表示 KV 缓存：池槽位、基数树节点与已缓存 token
- 梅红（plum）表示模型计算：prefill 与 decode 步骤
- 橄榄绿（olive）表示客户端与网络
- 靛蓝（indigo）表示数据流与消息：ZMQ 消息与流式输出的 token
- 琥珀（amber）表示生命周期状态：例如请求状态或调度器阶段
- 青绿（teal）表示持久化状态：主机内存、存储层与磁盘权重
- 玫瑰红（rose）表示故障：显存不足、回退、中止或崩溃
- 灰色（grey）表示 SGLang 外部环境：操作系统、其他程序与 GPU 驱动

```figure-index
```

Sources: front.md 与 sections/ 下各文件的 figure 块；manual.json（palette）。
